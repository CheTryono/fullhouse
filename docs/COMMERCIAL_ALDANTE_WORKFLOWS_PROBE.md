# Aldante · aceptación interna por Workflows

Aceptación y retirada completadas por el propietario. Conservar este procedimiento como referencia. Los [bloqueos de recuperación y primera compra](COMMERCIAL_ALDANTE_FIRST_REVENUE.md) son la siguiente etapa.

El propietario informó HTTP 200 en Auth, Google y App Check en `aldante-launch-candidate.eEVG99`. En Datos están habilitados Google y Email/Password, el registro público está deshabilitado y la política de contraseña impone 8–4096 caracteres. App Check Enterprise está registrado, con clave de sitio configurada y TTL 3600 s. Compute Engine sigue deshabilitado y las identidades y Jobs de sonda aún no existen. Quedan pendientes las pruebas con sesiones reales, App Check negativo, revocación y vinculación al candidato web autorizado. No repetir la lectura de configuración ya acreditada.

**Vía preferente:** dos Workflows temporales en `us-central1`, uno por proyecto, con OIDC y la URL predeterminada observada `run.app` de cada servicio del mismo proyecto. Google Cloud documenta Workflows como origen aceptado por Cloud Run con ingreso interno en esas condiciones. El acceso directo de Codex a las páginas oficiales devolvió 403. La compatibilidad se basa en la documentación indicada por el propietario y sigue pendiente de ejecución real. No se necesita habilitar Compute, crear red o subir imagen. La alternativa de Jobs queda en reserva si las restricciones del proyecto impiden Workflows. [Ingreso de Cloud Run](https://cloud.google.com/run/docs/securing/ingress) · [Peticiones OIDC con Workflows](https://cloud.google.com/workflows/docs/authenticate-from-workflow)

## 1 · continuar el inventario y preparar ambos Workflows

El propietario confirmó que el expediente `aldante-workflows-probe.vIH3nb` se detuvo con código 4 al filtrar la URL de Storage `https://aldante-planner-storage-v1-yqcha7oz6q-uc.a.run.app`. La revisión esperada recibe todo el tráfico, mantiene ingreso interno y carece de concesiones públicas directas. Las APIs de Workflows siguen deshabilitadas en ambos proyectos. Las dos identidades propuestas devolvieron `NOT_FOUND`. No hubo mutaciones.

En Cloud Shell, fijar `PARTIAL_PROBE_DIR` a la ruta de ese expediente en custodia privada. El bloque guarda un expediente nuevo y revalida los archivos crudos de Storage con el mismo validador del generador. Reutiliza las lecturas conservadas de API, identidad y Workflow, y consulta los destinos que falten. Omitir `PARTIAL_PROBE_DIR` solo para un inventario nuevo. Si el estado cambió desde la lectura original, consultar únicamente los recursos afectados antes de solicitar autorizaciones.

Para estos servicios de `us-central1` se admiten los hosts predeterminados `SERVICIO-NÚMERO.us-central1.run.app` y `SERVICIO-HASH-uc.a.run.app`. Ambos se vinculan al servicio exacto y a la URL literal observada. El generador no permite rutas, puertos, credenciales, parámetros o dominios arbitrarios. [URLs de Cloud Run](https://cloud.google.com/run/docs/triggering/https-request)

Ejecutar con Node 24.22.1 y el commit revisado. El bloque lee revisión, tráfico y URI de Cloud Run y guarda políticas IAM privadas. Si no se acredita ingreso interno, revisión única lista y ausencia de acceso público directo, detenerse. Las comprobaciones de herencia, deny y PAB siguen separadas. Un error de lectura de API, identidad o Workflow queda registrado con su código para revisión. No tratar 403 como ausencia.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  prior=
  if [[ -n ${PARTIAL_PROBE_DIR:-} ]]; then
    prior=$(realpath -e -- "$PARTIAL_PROBE_DIR")
    test "$(basename "$prior")" = aldante-workflows-probe.vIH3nb
    case "$prior/" in "$(pwd -P)/"*) exit 2 ;; esac
  fi
  out=$(mktemp -d "$private/aldante-workflows-probe.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  read_cli() {
    local label=$1 rc=0
    shift
    "$@" > "$label.json" 2> "$label.stderr" || rc=$?
    printf '%s\n' "$rc" > "$label.exit"
  }
  for p in aldante-data aldante-finance; do
    mkdir "$out/$p"
    (
      cd "$out/$p"
      from_prior() {
        local label=$1
        [[ -n $prior && -f "$prior/$p/$label.exit" && -f "$prior/$p/$label.json" && -f "$prior/$p/$label.stderr" ]] &&
          cp -- "$prior/$p/$label."{exit,json,stderr} .
      }
      from_prior apis || read_cli apis gcloud services list --enabled --project="$p" --format=json
      from_prior principal || read_cli principal gcloud iam service-accounts describe "aldante-closed-probe@$p.iam.gserviceaccount.com" --project="$p" --format=json
      from_prior workflow || read_cli workflow gcloud workflows describe aldante-closed-probe --project="$p" --location=us-central1 --format=json
    )
  done
  {
    printf 'aldante-data\tstorage\taldante-planner-storage-v1\n'
    node scripts/aldante-closed-acceptance.cjs remaining | jq -r '.[]|[.project,.target,.functionId]|@tsv'
  } | while IFS=$'\t' read -r p target service; do
    dir="$out/$p"
    if [[ -n $prior && -s "$prior/$p/$target.run.json" && -s "$prior/$p/$target.iam.json" ]]; then
      cp -- "$prior/$p/$target."{run,iam}.json "$dir/"
    else
      gcloud run services describe "$service" --project="$p" --region=us-central1 --format=json > "$dir/$target.run.json"
      gcloud run services get-iam-policy "$service" --project="$p" --region=us-central1 --format=json > "$dir/$target.iam.json"
    fi
    node scripts/aldante-workflows-probe.cjs target "$p" "$target" \
      "$dir/$target.run.json" "$dir/$target.iam.json" > "$dir/$target.target.json"
  done
  for p in aldante-data aldante-finance; do
    dir="$out/$p"
    jq -s 'map({key:.role,value:.url})|from_entries' "$dir/"*.target.json > "$dir/urls.json"
    node scripts/aldante-workflows-probe.cjs "$p" "$dir/urls.json" "$dir/plan.json"
    jq '.source' "$dir/plan.json" > "$dir/workflow-source.json"
    (cd "$dir"; sha256sum ./*.json ./*.exit ./*.stderr > SHA256SUMS)
  done
)
```

Presentar por proyecto el hash de `workflow-source.json`, identidades, URLs, revisiones, los etags y el delta exacto de IAM. El generador no acepta URLs en tiempo de ejecución ni comparte identidades entre proyectos. Cada solicitud usa una audiencia OIDC igual a su URL y una sola llamada HTTP sin política de reintentos. Un 503 solo cuenta si el cuerpo es un objeto con exactamente `error: LIVE_CLOSED`. El resultado contiene únicamente rol, estado y resultado, más el ID de ejecución. El éxito técnico del Workflow no prueba las seis respuestas: validar expresamente sus resultados.

## 2 · aprovisionamiento, IAM y ejecución por separado

Fijar `PROBE_PLAN_DIR` y `APPROVED_PROBE_PROJECT` al expediente por proyecto. Revisar el commit y las huellas del expediente en todas las intervenciones. Cada bloque mutante se ejecuta únicamente con su autorización independiente. Antes de crear, confirmar ausencia exacta de los recursos e inventariar permisos efectivos del operador. Si las APIs ya están habilitadas, omitir su habilitación. No conceder permisos de creación o ejecución al runtime. Revisar `actAs` del desplegador y `workflows.executions.create` del operador por separado.

```bash
# Solo tras autorización separada de las APIs que falten.
gcloud services enable workflows.googleapis.com workflowexecutions.googleapis.com --project="${APPROVED_PROBE_PROJECT:?}"
```

```bash
# Solo tras autorización separada de identidad y ausencia verificada.
project=${APPROVED_PROBE_PROJECT:?}
case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
gcloud iam service-accounts create aldante-closed-probe --project="$project"
gcloud iam service-accounts describe "aldante-closed-probe@$project.iam.gserviceaccount.com" --project="$project" --format=json
```

```bash
# Solo tras autorización separada de IAM y cotejo de los etags frescos.
(
  set -euo pipefail
  project=${APPROVED_PROBE_PROJECT:?}
  dir=${PROBE_PLAN_DIR:?}
  (cd "$dir"; sha256sum -c SHA256SUMS)
  case "$project" in
    aldante-data) services=(aldante-planner-storage-v1 aldante-entitlement-receiver-v1) ;;
    aldante-finance) services=(aldante-billing-live-v1 aldante-billing-live-webhook-v1 aldante-commercial-reconcile-v1 aldante-entitlement-publisher-v1) ;;
    *) exit 2 ;;
  esac
  for service in "${services[@]}"; do
    gcloud run services add-iam-policy-binding "$service" --project="$project" --region=us-central1 \
      --member="serviceAccount:aldante-closed-probe@$project.iam.gserviceaccount.com" --role=roles/run.invoker --condition=None
  done
)
```

Al cotejar etags entre REST y gcloud, comparar los bytes decodificados. Base64 estándar y Base64URL pueden representar los mismos bytes. Normalizar alfabeto y padding para la **comparación**. Conservar el valor original de la lectura del proveedor para cualquier precondición de escritura. Comparar también los bindings y condiciones. Un etag distinto bloquea el cambio. Para una retirada, cotejar el conjunto de concesiones esperado con la política actual y asociar el etag a cada snapshot. Una escritura legítima puede producir un etag nuevo.

```bash
python3 - "${LEFT_ETAG:?}" "${RIGHT_ETAG:?}" <<'PYTHON'
import base64, binascii, re, sys
def decode(value):
    if not re.fullmatch(r"[A-Za-z0-9+/_-]+={0,2}", value):
        raise ValueError("invalid Base64")
    raw = value.rstrip("=")
    return base64.b64decode(raw + "=" * (-len(raw) % 4), altchars=b"-_", validate=True)
try:
    left, right = map(decode, sys.argv[1:])
except (ValueError, binascii.Error):
    raise SystemExit(2)
raise SystemExit(0 if left == right else 1)
PYTHON
```

Aplicar solo los vínculos nuevos del delta revisado. Conservar recibo de cada uno y comparar la política posterior, preservando otras concesiones. No otorgar `run.invoker` a nivel de proyecto. Si hay cambios concurrentes o se pierde la respuesta, leer el servicio exacto y conciliar antes de continuar.

```bash
# Solo con autorización de despliegue del Workflow, sin ejecutarlo.
(
  set -euo pipefail
  project=${APPROVED_PROBE_PROJECT:?}
  case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
  dir=${PROBE_PLAN_DIR:?}
  (cd "$dir"; sha256sum -c SHA256SUMS)
  jq -e --arg p "$project" '.project==$p and .authorized==false' "$dir/plan.json" >/dev/null
  test "$(sha256sum "$dir/workflow-source.json" | cut -d' ' -f1)" = "${APPROVED_WORKFLOW_SOURCE_SHA:?}"
  gcloud workflows deploy aldante-closed-probe --project="$project" --location=us-central1 \
    --service-account="aldante-closed-probe@$project.iam.gserviceaccount.com" \
    --source="$dir/workflow-source.json" --call-log-level=log-none
)
```

```bash
# Solo tras autorización de invocación y cotejo de revisión y fuente del Workflow desplegado.
gcloud workflows run aldante-closed-probe --project="${APPROVED_PROBE_PROJECT:?}" --location=us-central1 --format=json
```

Ejecutar una vez por proyecto y guardar el JSON privado. Si se pierde el acuse, usar `gcloud workflows executions list aldante-closed-probe --project="$project" --location=us-central1` y conciliar. No ejecutar otra sonda para rellenar huecos sin revisar el estado. El coste corresponde a dos ejecuciones cortas y sus logs, según pasos facturables y cuota libre vigente. No hay cómputo/red dedicados. [Precios de Workflows](https://cloud.google.com/workflows/pricing)

## 3 · verificar revisión y retirar

La sonda añade el marcador `aldante-closed-probe/<executionId>/<rol>` al User-Agent. Workflows puede añadir identificadores del agente. Comparar el marcador como token completo, conservando mayúsculas y minúsculas, sin exigir igualdad de todo el encabezado. Con el resultado guardado en `WORKFLOW_RESULT_JSON`, confirmar la ventana y la revisión de Workflow. Obtener en Cloud Logging la coincidencia de ese marcador y comprobar que la revisión del servicio coincide con la ficha antes y después. Si Cloud Run no conserva el marcador o los logs no se pueden consultar, mantener pendiente la fila. El cuerpo no se guarda en los logs de Workflows.

```bash
(
  set -euo pipefail
  umask 077
  project=${APPROVED_PROBE_PROJECT:?}
  case "$project" in aldante-data) expected=2 ;; aldante-finance) expected=4 ;; *) exit 2 ;; esac
  result=${WORKFLOW_RESULT_JSON:?}
  dir=${PROBE_PLAN_DIR:?}
  out=$(mktemp -d "$dir/verification.XXXXXX")
  jq -e --argjson n "$expected" '.state=="SUCCEEDED" and
    (.result|fromjson|.results|length==$n and all(.[];.http==503 and .closed==true))' "$result" >/dev/null
  execution=$(jq -er '.result|fromjson|.executionId|select(test("^[a-zA-Z0-9_-]+$"))' "$result")
  for target in "$dir/"*.target.json; do
    role=$(jq -er .role "$target")
    service=$(jq -er .service "$target")
    revision=$(jq -er .revision "$target")
    [[ $role =~ ^[a-z]+$ && $service =~ ^[a-z0-9-]+$ && $revision =~ ^[a-z0-9-]+$ ]]
    jq -e --arg role "$role" '.result|fromjson|[.results[]|select(.role==$role and .http==503 and .closed)]|length==1' "$result" >/dev/null
    gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=\"$service\" AND httpRequest.userAgent:\"aldante-closed-probe/$execution/$role\"" \
      --project="$project" --freshness=1d --limit=10 --format=json > "$out/$role.log.json"
    marker="aldante-closed-probe/$execution/$role"
    jq -e --arg revision "$revision" --arg marker "$marker" '
      map(select((.httpRequest.userAgent // "" | [scan("[A-Za-z0-9_/-]+")]) | index($marker)!=null))
      | length==1 and .[0].resource.labels.revision_name==$revision and .[0].httpRequest.status==503
    ' "$out/$role.log.json" >/dev/null
    gcloud run services describe "$service" --region=us-central1 --project="$project" --format=json > "$out/$role.after.json"
    jq -e --arg revision "$revision" '.status.latestReadyRevisionName==$revision and (.status.traffic|length==1 and .[0].percent==100 and .[0].revisionName==$revision)' "$out/$role.after.json" >/dev/null
  done
  (cd "$out"; sha256sum ./*.json > SHA256SUMS)
  printf 'Verificación privada %s\n' "$out"
)
```

Tras aprobación de retirada, confirmar que no queden ejecuciones activas, archivar resultados y huellas, y retirar únicamente recursos y permisos creados en esta intervención:

```bash
project=${APPROVED_PROBE_PROJECT:?}
case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
gcloud workflows executions list aldante-closed-probe --project="$project" --location=us-central1 --format=json
# Tras revisar inactividad y autorización de retirada:
gcloud workflows delete aldante-closed-probe --project="$project" --location=us-central1
# Repetir solo por vínculo creado, cotejado en el recibo de ese servicio.
binding=${APPROVED_CREATED_PROBE_BINDING:?}
case "$project:$binding" in
  aldante-data:aldante-planner-storage-v1|aldante-data:aldante-entitlement-receiver-v1|\
  aldante-finance:aldante-billing-live-v1|aldante-finance:aldante-billing-live-webhook-v1|\
  aldante-finance:aldante-commercial-reconcile-v1|aldante-finance:aldante-entitlement-publisher-v1) ;;
  *) exit 2 ;;
esac
gcloud run services remove-iam-policy-binding "$binding" --project="$project" --region=us-central1 \
  --member="serviceAccount:aldante-closed-probe@$project.iam.gserviceaccount.com" --role=roles/run.invoker --condition=None
gcloud iam service-accounts delete "aldante-closed-probe@$project.iam.gserviceaccount.com" --project="$project"
```

Conservar los servicios intactos y dejar las APIs habilitadas hasta una revisión independiente de dependencias.

## Paralelo · Firestore y aceptación comercial

Completar por proyecto el archivo de costes y correr `node scripts/aldante-launch-estimate.cjs "$PRIVATE_COST_INPUT"` antes de aprobar PITR, backup diario de siete días y restauración aislada. Reutilizar [los comandos separados de Firestore](COMMERCIAL_ALDANTE_LAUNCH_INTERVENTIONS.md#firestore--propuesta-para-aprobar-por-base). En paralelo preparar las pruebas privadas de Auth/App Check y la conectividad de Storage, User y Webhook bajo la [guía del candidato comercial](COMMERCIAL_ALDANTE_LAUNCH_CANDIDATE.md#4--conectividad-mínima-y-compra-individual). La sonda 503 no autoriza cambiar ingreso, montar secretos, abrir Live ni cobrar. La compra individual exige además aprobación fiscal y legal, webhooks, conciliación e idempotencia acreditados y recurrencia bloqueada.
