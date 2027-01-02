# Bootstrap 03 · aceptación Gen2 cerrada

El propietario confirmó los seis despliegues cerrados. La [intervención agrupada posterior](COMMERCIAL_ALDANTE_POST_DEPLOYMENT.md) consolida la evidencia y prepara la primera aceptación privada.

El propietario confirmó la correlación del digest de Storage. La [preparación preventiva](COMMERCIAL_ALDANTE_PREVENTIVE_SOURCES.md) separa Receiver, Finance User y la aceptación interna aún pendiente.

El propietario confirmó la recuperación de `aldante-planner-storage-v1`. IAM M quedó 1/1, con aplicación y lectura independiente satisfactorias. La Function quedó `ACTIVE` y el build `3895079c-7150-43c7-8896-0854cc95a58d` terminó en `SUCCESS` con el builder dedicado. La generación administrada `1798668629699456` contiene bytes idénticos al ZIP autorizado. La revisión `aldante-planner-storage-v1-00001-puf` tiene el 100 % del tráfico, ingreso interno, runtime correcto, concurrencia 1, memoria 256M, timeout 30 y cero secretos. Digest comunicado: `sha256:b06d665257c7fbd8a0fd92e327a4e8f1f389122e98d663224f7c5ceb25f982c5`.

El propietario observó `results.images` y `resolvedStorageSource` nulos en Cloud Build. La política directa de Cloud Run no contiene concesiones públicas ni invocadores explícitos. Quedan pendientes la correlación del digest desde Artifact Registry y la prueba interna. Custodiar `bootstrap03-data-service-recovery.5t5LAd`, `bootstrap03-data-recovery-operation.w9n1xP` y `bootstrap03-data-acceptance.KMrdfV`.

## 1 · correlacionar digest y build en Cloud Shell

La cadena esperada es Function → build y revisión activa → digest resuelto de Cloud Run → recurso DockerImage en Artifact Registry. La generación administrada y sus bytes se verifican por separado. Las omisiones del build se conservan como tales. Si la fuente resuelta falta también en Function, el verificador exige un `storageSource` explícito con la misma generación. Un dato contradictorio deja el control pendiente. El resultado acredita correlación de metadatos y bytes, con atestación firmada SLSA fuera de este alcance. [Cloud Build GetBuild](https://github.com/googleapis/googleapis/blob/master/google/devtools/cloudbuild/v1/cloudbuild.proto) · [Artifact Registry GetDockerImage](https://github.com/googleapis/googleapis/blob/master/google/devtools/artifactregistry/v1/service.proto)

Ejecutar con Node 24.22.1, commit revisado, operador de lectura existente y carpeta privada fuera del checkout. Para otro destino usar los datos obtenidos de su expediente autorizado en `expected.json`, manteniendo el repositorio y el proyecto exactos. El bloque usa los valores comunicados para Storage por defecto. Para cualquiera de los otros cinco destinos, fijar `EXPECTED_JSON` al archivo privado con `target`, `buildId`, `revision`, `digest`, `generation` y `zipSha256` observados y revisados.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-data-provenance.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  if [[ -n ${EXPECTED_JSON:-} ]]; then
    install -m 0600 "$EXPECTED_JSON" "$out/expected.json"
  else
    cat > "$out/expected.json" <<'JSON'
{"target":"storage","buildId":"3895079c-7150-43c7-8896-0854cc95a58d","revision":"aldante-planner-storage-v1-00001-puf","digest":"sha256:b06d665257c7fbd8a0fd92e327a4e8f1f389122e98d663224f7c5ceb25f982c5","generation":"1798668629699456","zipSha256":"d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904"}
JSON
  fi
  target=$(jq -er .target "$out/expected.json")
  region=us-central1
  if [[ $target == storage ]]; then
    project=aldante-data id=aldante-planner-storage-v1
  else
    selected=$(node scripts/aldante-closed-acceptance.cjs remaining | jq -ec --arg target "$target" '.[]|select(.target==$target)')
    project=$(jq -er .project <<< "$selected")
    id=$(jq -er .functionId <<< "$selected")
  fi
  case "$project" in
    aldante-data) number=540357680294 ;;
    aldante-finance) number=159565677119 ;;
    *) exit 2 ;;
  esac
  revision=$(jq -er .revision "$out/expected.json")
  generation=$(jq -er .generation "$out/expected.json")
  digest=$(jq -er .digest "$out/expected.json")
  build=$(jq -er .buildId "$out/expected.json")
  [[ $revision == "$id"-* && $revision =~ ^[a-z0-9-]+$ ]]
  [[ $generation =~ ^[1-9][0-9]{0,23}$ && $digest =~ ^sha256:[a-f0-9]{64}$ ]]
  [[ $build =~ ^[a-f0-9-]{36}$ ]]
  base="projects/$project/locations/$region"
  token=$(gcloud auth print-access-token)
  test -n "$token"
  get() {
    printf 'Authorization: Bearer %s\n' "$token" |
      curl --silent --show-error --fail --max-time 60 --header @- "$1" > "$2"
  }
  get "https://cloudfunctions.googleapis.com/v2/$base/functions/$id" "$out/fn.json"
  get "https://cloudbuild.googleapis.com/v1/$base/builds/$build" "$out/build.json"
  gcloud run services describe "$id" --project="$project" --region="$region" --format=json > "$out/service.json"
  gcloud run revisions describe "$revision" --project="$project" --region="$region" --format=json > "$out/revision.json"
  gcloud run services get-iam-policy "$id" --project="$project" --region="$region" --format=json > "$out/policy.json"
  prefix="$region-docker.pkg.dev/$project/aldante-functions/"
  uri=$(jq -er '.status.imageDigest' "$out/revision.json")
  [[ $uri == "$prefix"*@"$digest" ]]
  image=$(jq -nr --arg name "${uri#"$prefix"}" '$name|@uri')
  get "https://artifactregistry.googleapis.com/v1/$base/repositories/aldante-functions/dockerImages/$image" "$out/image.json"
  object=$(jq -nr --arg name "$id/function-source.zip" '$name|@uri')
  source="https://storage.googleapis.com/storage/v1/b/gcf-v2-sources-$number-$region/o/$object"
  get "$source?generation=$generation" "$out/object.json"
  get "$source?generation=$generation&alt=media" "$out/source.zip"
  unset token
  get_fresh_function() {
    gcloud functions describe "$id" --gen2 --project="$project" --region="$region" --format=json
  }
  get_fresh_function > "$out/fn-after.json"
  # Comparar la identidad de Function y revisión servida tras las lecturas.
  jq -e --slurpfile prior "$out/fn.json" '
    [.name,.state,.updateTime,.buildConfig.build,.serviceConfig.revision] ==
    ($prior[0]|[.name,.state,.updateTime,.buildConfig.build,.serviceConfig.revision])
  ' "$out/fn-after.json" >/dev/null
  gcloud run services describe "$id" --project="$project" --region="$region" --format=json > "$out/service-after.json"
  jq -e --slurpfile prior "$out/service.json" '
    [.metadata.generation,.status.observedGeneration,.status.traffic] ==
    ($prior[0]|[.metadata.generation,.status.observedGeneration,.status.traffic])
  ' "$out/service-after.json" >/dev/null
  result=0
  node scripts/aldante-closed-acceptance.cjs assess "$out" > "$out/result.json" || result=$?
  (cd "$out"; sha256sum ./*.json source.zip > SHA256SUMS)
  cat "$out/result.json"
  exit "$result"
)
```

Si Artifact Registry devuelve 404 sobre la ruta codificada, conservar la petición y comprobar la URI exacta con `gcloud artifacts docker images describe "$uri" --project=aldante-data --format=json` dentro de un expediente nuevo. No sustituir por un tag o por una coincidencia del nombre del repositorio. Si se quiere una atestación de build, consultar los metadatos de procedencia disponibles para el mismo digest usando permisos de lectura ya concedidos. Una atestación no disponible o una respuesta 403 queda pendiente.

## 2 · inventario de la vía interna y prueba de cierre

Agrupar la lectura de la política directa anterior con jerarquía, políticas heredadas y cualquier evidencia disponible de deny/PAB. Revisar solo los candidatos ya existentes. Un rol de runtime o de build por sí solo no acredita invocación. La política directa vacía no descarta un permiso heredado. [Permisos de Cloud Run](https://cloud.google.com/run/docs/reference/iam/roles)

```bash
(
  set -euo pipefail
  umask 077
  out=$(mktemp -d "${ALDANTE_PRIVATE:?}/bootstrap03-internal-invoker.XXXXXX")
  project=aldante-data region=us-central1 id=aldante-planner-storage-v1
  gcloud projects get-ancestors "$project" --format=json > "$out/ancestors.json"
  gcloud projects get-iam-policy "$project" --format=json > "$out/project-iam.json"
  gcloud iam service-accounts list --project="$project" --format=json > "$out/accounts.json"
  gcloud run services get-iam-policy "$id" --project="$project" --region="$region" --format=json > "$out/run-iam.json"
  gcloud policy-troubleshoot iam "//run.googleapis.com/projects/$project/locations/$region/services/$id" \
    --principal-email="${EXISTING_INVOKER_EMAIL:?}" --permission=run.routes.invoke --format=json > "$out/invoker.json"
  (cd "$out"; sha256sum ./*.json > SHA256SUMS)
)
```

Si Troubleshooter no concluye, contrastar bindings efectivos en los ancestros disponibles y usar `testIamPermissions` de Cloud Run para `run.routes.invoke` **desde el candidato real**, si ya dispone de un token válido y una red autorizada. La respuesta del operador de Cloud Shell no sustituye la del candidato. Si falta acceso a alguna política, registrar el alcance no verificado. Comprobar también que el origen existente realmente cumple las reglas de ingreso interno. Un servicio en el mismo proyecto o Cloud Shell no acredita por sí solo una ruta interna. Registrar identidad numérica, origen y ruta de red, URL observada del servicio, audiencia exacta y revisión. No crear VM, job, conector, identidad o permiso para esta intervención. [Cloud Run testIamPermissions](https://github.com/googleapis/googleapis/blob/master/google/cloud/run/v2/service.proto) · [Ingreso interno](https://cloud.google.com/run/docs/securing/ingress)

Tras autorización independiente de invocación y desde el origen interno revisado, obtener un ID token de la identidad ya aprobada para la audiencia exacta de la URL observada. Este ejemplo es para un origen ya habilitado que usa su propia identidad por metadata. Exigir HTTPS, host `run.app` y coincidencia literal con la URL incluida en el expediente de autorización. No usar `--impersonate-service-account` si no existe esa autorización.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  url=${APPROVED_INTERNAL_RUN_URL:?}
  [[ $url =~ ^https://[a-z0-9-]+\.run\.app$ ]]
  out=$(mktemp -d "${PRIVATE_PROBE_DIR:?}/live-closed.XXXXXX")
  identity=$(curl -fsS --max-time 10 -H 'Metadata-Flavor: Google' \
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/email')
  test "$identity" = "${APPROVED_RUNTIME_CALLER:?}"
  aud=$(jq -nr --arg v "$url" '$v|@uri')
  token=$(curl -fsS --max-time 10 -H 'Metadata-Flavor: Google' \
    "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=$aud")
  test -n "$token"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 25 --header @- --output "$out/body.json" \
      --write-out '%{http_code}\n' "$url" > "$out/http.txt"
  unset token
  test "$(cat "$out/http.txt")" = 503
  jq -e '. == {"error":"LIVE_CLOSED"}' "$out/body.json" >/dev/null
  printf 'LIVE_CLOSED verificado: %s\n' "$out"
)
```

Cotejar la revisión antes y después con el expediente del paso 1 y observar el registro de solicitud de esa revisión si ya hay acceso de lectura autorizado. Un 503 genérico o un 401/403 quedan inconclusos para el handler. Si el origen o la identidad no están disponibles, mantener pendiente la prueba sin abrir ingreso público.

## 3 · preparar juntos los cinco destinos restantes

Generar localmente la lista cerrada con `node scripts/aldante-closed-acceptance.cjs remaining`. Incluye proyecto, región, Function ID, export JavaScript, builder, bucket administrado esperable, nombre de objeto propuesto y condición exacta. La ruta propuesta sigue el patrón observado en Datos y requiere confirmación por destino. Usar las fichas de fuente dedicada ya verificadas para preparar los cinco cuerpos Gen2. Para cada uno, confirmar existencia y política del bucket administrado, UBLA, rol concedible de solo lectura y si ya existe un binding suficiente para el builder. Verificar también repositorio, permisos de despliegue y generación del ZIP autorizado.

El siguiente inventario solo lee el bucket administrado y su política v3, el rol personalizado y el repositorio una vez por proyecto. Para cada Function lee el destino exacto. Mantener los estados HTTP junto a los cuerpos y tratar un 403 o fallo de transporte como pendiente. Usar el mismo checkout revisado y la cuenta autorizada para lectura.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-five-managed-sources.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  node scripts/aldante-closed-acceptance.cjs remaining > "$out/targets.json"
  token=$(gcloud auth print-access-token)
  test -n "$token"
  read_api() {
    printf 'Authorization: Bearer %s\n' "$token" |
      curl --silent --show-error --max-time 30 --header @- --output "$out/$1.json" \
        --write-out '%{http_code}\n' "$2" > "$out/$1.http"
  }
  for project in aldante-data aldante-finance; do
    bucket=$(jq -er --arg p "$project" '[.[]|select(.project==$p)|.managedBucket]|unique|.[0]' "$out/targets.json")
    read_api "$project-bucket" "https://storage.googleapis.com/storage/v1/b/$bucket"
    read_api "$project-policy" "https://storage.googleapis.com/storage/v1/b/$bucket/iam?optionsRequestedPolicyVersion=3"
    read_api "$project-role" "https://iam.googleapis.com/v1/projects/$project/roles/AldanteBootstrap03Source"
    read_api "$project-repo" "https://artifactregistry.googleapis.com/v1/projects/$project/locations/us-central1/repositories/aldante-functions"
  done
  jq -r '.[]|[.project,.functionId]|@tsv' "$out/targets.json" |
    while IFS=$'\t' read -r project id; do
      read_api "$id" "https://cloudfunctions.googleapis.com/v2/projects/$project/locations/us-central1/functions/$id"
    done
  unset token
  (cd "$out"; sha256sum ./*.json ./*.http > SHA256SUMS)
)
```

Cuando el bucket y el patrón estén acreditados, revisar **antes del build** si el builder ya cubre el nombre exacto. Ante carencia real, solicitar por separado un plan IAM que condicione `storage.objects.get` al objeto exacto; una condición por nombre puede quedar preparada antes de que exista el objeto. Exigir evidencia del patrón, etag, rol existente y ausencia del destino para autorizar esa variante preventiva. El ejecutor M actual exige un destino en `FAILED` y no aplica un plan preventivo. Si falta el bucket, la ruta es incierta o el acceso no se puede verificar, dejar ese destino pendiente. No lanzar builds para provocar la creación de recursos ni conceder lectura a todo el bucket o a un prefijo. En Finanzas, resolver primero un destino, comprobar la ruta real y reutilizar esa evidencia para preparar los otros tres.

Cada destino requiere sus propios recibos de despliegue y aceptación. Aplicar después los pasos 1 y 2 al build, revisión, digest, fuente e identidad observados para ese destino. Evaluar cambios de IAM, despliegues e invocaciones con autorizaciones independientes. Mantener cerrado el ingreso público y Live.
