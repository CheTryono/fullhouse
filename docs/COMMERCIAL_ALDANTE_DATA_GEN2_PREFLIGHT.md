# Datos · verificación final para crear la Function Gen2 cerrada

El [procedimiento de recuperación Gen2](COMMERCIAL_ALDANTE_GEN2_RECOVERY.md) sustituye la receta de creación para el destino existente en `FAILED`.

El propietario informó que `bootstrap03-data-preflight.7j0FB1` verificó la fuente, generación, SHA-256, identidades, políticas y repositorio. Policy Troubleshooter v3 devolvió HTTP 403. El permiso efectivo del operador se verifica por una vía separada en este bloque. Conservar el expediente anterior intacto.

## Identidad del destino

La API Gen2 define `CreateFunctionRequest.function_id` de 4 a 63 caracteres en minúsculas, dígitos y guiones. `buildConfig.entryPoint` identifica la exportación JavaScript y se declara explícitamente. Para Datos, el recurso es `projects/aldante-data/locations/us-central1/functions/aldante-planner-storage-v1`, con `functionId=aldante-planner-storage-v1` y `buildConfig.entryPoint=aldantePlannerStorageV1`. El JSON de creación tiene la forma `Function`. El identificador va en el query de `CreateFunction`. [Contrato oficial Functions v2](https://github.com/googleapis/googleapis/blob/master/google/cloud/functions/v2/functions.proto)

El generador aplica la separación también a los otros contratos cerrados, que siguen sujetos a autorizaciones individuales. Los ZIP, sus hashes, las exportaciones de `commercial/live/index.cjs` y el verificador del paquete conservan sus identificadores y bytes. El cliente comercial actual de `remote-client/staging.ts` usa la URL camelCase. Antes de probar el navegador contra el nuevo recurso, habrá que fijar el endpoint observado en un candidato web aprobado aparte. El 503 del despliegue cerrado se comprueba por un canal interno autorizado. No actualizar Hosting, URLs históricas, destinos OIDC ni invocadores como parte de esta creación.

## Cloud Shell · generar y comprobar sin crear

Usar Node 24.22.1. Fijar el commit completo revisado, el correo del desplegador ya aprobado, la ficha privada `CONFIRMED_SOURCE_JSON` con el bucket, objeto, generación y repositorio exactos, y el SHA-256 del ZIP confirmado en el expediente anterior. Revisar que los recibos vinculen ese ZIP con la generación y los Unique ID de builder y runtime. Este bloque no vuelve a descargar la fuente. Los dos `testIamPermissions` usan POST de lectura y prueban los permisos del llamador autenticado, no los del runtime o builder.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_DEPLOYER:?}"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-data-create-review.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  node scripts/aldante-closed-function.cjs storage "${CONFIRMED_SOURCE_JSON:?}" "${ZIP_SHA256:?}" "$out/contract.json"
  jq -e '
    .deploymentAuthorized == false and .functionId == "aldante-planner-storage-v1" and
    .request.name == "projects/aldante-data/locations/us-central1/functions/aldante-planner-storage-v1" and
    .request.buildConfig.entryPoint == "aldantePlannerStorageV1"
  ' "$out/contract.json" >/dev/null
  jq '.request' "$out/contract.json" > "$out/create-body.json"

  token=$(gcloud auth print-access-token)
  test -n "$token"
  read_api() {
    local label=$1 url=$2
    shift 2
    printf 'Authorization: Bearer %s\n' "$token" |
      curl --silent --show-error --max-time 60 --header @- \
        --output "$out/$label.json" --write-out '%{http_code}\n' "$@" "$url" > "$out/$label.http"
  }
  read_api project-permissions 'https://cloudresourcemanager.googleapis.com/v3/projects/540357680294:testIamPermissions' \
    --header 'Content-Type: application/json' \
    --data-binary '{"permissions":["cloudfunctions.functions.create","cloudfunctions.functions.get"]}'
  test "$(cat "$out/project-permissions.http")" = 200
  jq -e '.permissions | index("cloudfunctions.functions.create") != null and index("cloudfunctions.functions.get") != null' \
    "$out/project-permissions.json" >/dev/null

  for role in builder storage; do
    read_api "$role-actas" "https://iam.googleapis.com/v1/projects/aldante-data/serviceAccounts/aldante-$role@aldante-data.iam.gserviceaccount.com:testIamPermissions" \
      --header 'Content-Type: application/json' --data-binary '{"permissions":["iam.serviceAccounts.actAs"]}'
    test "$(cat "$out/$role-actas.http")" = 200
    jq -e '.permissions | index("iam.serviceAccounts.actAs") != null' "$out/$role-actas.json" >/dev/null
  done

  name=$(jq -er .name "$out/create-body.json")
  read_api target "https://cloudfunctions.googleapis.com/v2/$name"
  unset token
  test "$(cat "$out/target.http")" = 404
  jq -e '.error.code == 404 and .error.status == "NOT_FOUND"' "$out/target.json" >/dev/null
  (cd "$out"; sha256sum contract.json create-body.json *.http project-permissions.json \
    builder-actas.json storage-actas.json target.json > SHA256SUMS)
  sha256sum "$out/create-body.json"
)
```

Un 200 en el GET de la función indica que ya existe. Un 403, 404 sin `NOT_FOUND` verificable, permisos incompletos o un fallo de transporte dejan la creación pendiente. Inspeccionar el expediente y conservar las respuestas sin reintentar a ciegas. Los permisos probados no acreditan acceso del builder a la fuente, ni de los agentes administrados a la compilación. Usar la evidencia previa y comprobar la identidad efectiva, generación e imagen cuando se autorice el build. [Permisos de proyecto](https://github.com/googleapis/googleapis/blob/master/google/cloud/resourcemanager/v3/projects.proto) · [Permisos sobre cuentas de servicio](https://github.com/googleapis/googleapis/blob/master/google/iam/admin/v1/iam.proto)

Para solicitar autorización, adjuntar el nombre completo, principal, hash de `create-body.json`, generación y hash del ZIP, identidades dedicadas y recibo de ausencia. El cuerpo fija build por generación y repositorio, `nodejs22`, ingreso interno y cero secretos. Repetir solo la lectura final del destino y comprobar los mismos bytes inmediatamente antes de cualquier creación autorizada. Si el destino aparece o cambia el cuerpo, detenerse. Usar el [comando de creación separado](COMMERCIAL_ALDANTE_BOOTSTRAP_03_NEXT.md#functions-gen2-cerradas) solo después de la autorización específica. Si la respuesta se pierde, inspeccionar la operación o el recurso exacto antes de cualquier acción adicional.
