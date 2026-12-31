"""Run once from an approved internal Cloud Run Job, using its own identity."""
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request

META = "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/"
TARGETS = {
    "aldante-data": {"storage", "receiver"},
    "aldante-finance": {"user", "webhook", "worker", "publisher"},
}


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_args, **_kwargs):
        return None


def request(url, headers):
    client = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    try:
        response = client.open(urllib.request.Request(url, headers=headers), timeout=12)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.read(8193)


def validated_targets(project, rows):
    if not isinstance(rows, dict) or set(rows) != TARGETS.get(project):
        raise ValueError("invalid target scope")
    if any(not isinstance(url, str) or not re.fullmatch(r"https://[a-z0-9-]+\.run\.app", url)
           for url in rows.values()) or len(set(rows.values())) != len(rows):
        raise ValueError("invalid endpoint")
    return rows


def probe(project, principal, rows, fetch=request):
    rows = validated_targets(project, rows)
    if principal != f"aldante-closed-probe@{project}.iam.gserviceaccount.com":
        raise ValueError("invalid principal scope")
    headers = {"Metadata-Flavor": "Google"}
    status, body = fetch(META + "email", headers)
    if status != 200 or body.decode().strip() != principal:
        raise ValueError("runtime identity differs")
    results = []
    for role, url in rows.items():
        result = {"target": role, "http": None, "closed": False}
        try:
            status, token = fetch(META + "identity?audience=" + urllib.parse.quote(url, safe=""), headers)
            if status != 200 or not re.fullmatch(rb"[A-Za-z0-9_.-]{100,8192}", token):
                raise ValueError("token unavailable")
            status, body = fetch(url, {"Authorization": "Bearer " + token.decode("ascii")})
            result["http"] = status
            result["closed"] = status == 503 and json.loads(body) == {"error": "LIVE_CLOSED"}
        except (ValueError, OSError):
            result["closed"] = False
        results.append(result)
    return results


def main():
    try:
        results = probe(os.environ["ALDANTE_PROBE_PROJECT"], os.environ["ALDANTE_PROBE_PRINCIPAL"],
                        json.loads(os.environ["ALDANTE_PROBE_TARGETS"]))
    except (ValueError, OSError, KeyError):
        print(json.dumps({"status": "probe-preconditions-failed"}))
        return 1
    print(json.dumps({"results": results}))
    return 0 if all(row["closed"] for row in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
