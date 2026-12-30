# Datos · recuperación del primer Gen2 cerrado

El propietario confirmó la recuperación. Continuar con la [correlación del digest y la aceptación interna](COMMERCIAL_ALDANTE_CLOSED_ACCEPTANCE.md).

El propietario comunicó que `aldante-planner-storage-v1` quedó en `FAILED`. Verificó la copia administrada de 107954 bytes, idéntica al ZIP autorizado, en `gcf-v2-sources-540357680294-us-central1/aldante-planner-storage-v1/function-source.zip`, generación `1798667051801232`, SHA-256 `d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904`. También confirmó que `AldanteBootstrap03Source`, con solo `storage.objects.get`, es concedible sobre ese bucket. Conservar intactos los expedientes `bootstrap03-data-build-diagnosis.4bnv0z` y `bootstrap03-managed-source.fOH3sc`. Esta evidencia fue comunicada por el propietario.

## 1 · retomar los expedientes y preparar la recuperación

El propietario confirmó que Cloud Run nunca llegó a crearse. La Function sigue en `FAILED` y no trae `serviceConfig`. El primer generador se detuvo antes de producir el cuerpo de recuperación. El plan M sí quedó preparado, sin aplicar, con PlanHash `05c54090ceefb6d32cef7bc1fadab67081dca79f1992b8261ca492999cf39d8f`. El grupo M reutiliza la firma Ed25519, el etag y el journal de Bootstrap 03. Su permiso se condiciona por nombre de objeto y puede alcanzar otras generaciones de ese mismo nombre. La solicitud Gen2 fija la generación por separado.

El nuevo cuerpo reconstruye `serviceConfig` exclusivamente con el cuerpo original autorizado. Verifica primero su SHA-256 y su equivalencia con el contrato cerrado para el ZIP y rol exactos. Conserva la cuenta de ejecución `aldante-storage`, ingreso interno, 0 instancias mínimas, máximo de 1 instancia, concurrencia 1, memoria `256M`, 30 segundos, variables vacías y cero montajes de secretos. Esos valores están solicitados para la recuperación. Su estado real se comprueba después. Para `FAILED`, la API oficial documenta el PATCH y el `FieldMask` general, sin garantizar que esta transición concreta sea aceptada. Si el proveedor rechaza la máscara o el estado, conservar la respuesta y detenerse. [Contrato oficial de UpdateFunction](https://github.com/googleapis/googleapis/blob/master/google/cloud/functions/v2/functions.proto)

Ejecutar desde el commit revisado con Node 24.22.1. Fijar `IAM_M_DIR` al expediente privado `bootstrap03-data-gen2-recovery.DzljPA`, `ORIGINAL_CREATE_BODY` a `bootstrap03-data-create-review.FVfPPD/create-body.json` y `ALDANTE_PRIVATE` a un directorio existente fuera de Git. El bloque usa las lecturas y bytes ya conservados. No reinicia el inventario, firma ni aplica.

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
  iam=$(realpath -e -- "${IAM_M_DIR:?}")
  original=$(realpath -e -- "${ORIGINAL_CREATE_BODY:?}")
  test "$(basename "$iam")" = bootstrap03-data-gen2-recovery.DzljPA
  test "$(basename "$(dirname "$original")")/$(basename "$original")" = bootstrap03-data-create-review.FVfPPD/create-body.json
  original_sha=360480b0e688fad59ed94231f11cc767146b1f61c2f97e32730b9c938285446d
  test "$(sha256sum "$original" | cut -d' ' -f1)" = "$original_sha"
  test "$(jq -er .planHash "$iam/iam-plan.json")" = 05c54090ceefb6d32cef7bc1fadab67081dca79f1992b8261ca492999cf39d8f
  out=$(mktemp -d "$private/bootstrap03-data-service-recovery.XXXXXX")
  printf 'Expediente privado nuevo %s\n' "$out"
  sha=$(sha256sum "$iam/iam-inventory.json" | cut -d' ' -f1)
  node scripts/aldante-bootstrap03.cjs review "$iam/managed.json" "$iam/iam-inventory.json" "$sha" "$iam/iam-plan.json" > "$out/iam-review.json"
  cp -- "$iam/managed.json" "$iam/failed-function.json" "$iam/source.zip" "$out/"
  install -m 0600 "$original" "$out/original-create-body.json"
  chmod 0600 "$out/"*.json "$out/source.zip"
  node scripts/aldante-gen2-recovery.cjs prepare "$out/managed.json" "$out/failed-function.json" "$out/source.zip" \
    "$out/recovery.json" "$out/original-create-body.json" "$original_sha"
  jq '.body' "$out/recovery.json" > "$out/patch-body.json"
  (cd "$out"; sha256sum managed.json iam-review.json failed-function.json source.zip original-create-body.json \
    recovery.json patch-body.json > SHA256SUMS)
)
```

Fijar `RECOVERY_DIR` a la ruta nueva. Revisar el delta IAM original, el cuerpo PATCH y ambas huellas. El expediente previo puede carecer de `SHA256SUMS` porque se interrumpió antes de generarlo. Conservarlo íntegro. El nuevo manifiesto solo cubre los archivos del expediente nuevo.

## 2 · autorización IAM independiente

Después de la conformidad del propietario, usar un expediente nuevo de evidencias para los recibos de aplicación y verificación, conservando el plan original. Ejecutar con la cuenta de IAM autorizada. Si hubo pérdida de respuesta, consultar `status` con el mismo journal. No borrar ni mover el directorio `.attempts` para provocar un nuevo intento.

```bash
(
  set -euo pipefail
  umask 077
  dir=${IAM_M_DIR:?}
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_IAM_OPERATOR:?}"
  test "${APPROVED_IAM_PLAN_HASH:?}" = 05c54090ceefb6d32cef7bc1fadab67081dca79f1992b8261ca492999cf39d8f
  audit=$(mktemp -d "${RECOVERY_DIR:?}/iam-execution.XXXXXX")
  tool=scripts/aldante-bootstrap03.cjs
  sha=$(sha256sum "$dir/iam-inventory.json" | cut -d' ' -f1)
  args=("$dir/managed.json" "$dir/iam-inventory.json" "$sha" "$dir/iam-plan.json")
  node "$tool" sign "${args[@]}" "${APPROVED_IAM_PLAN_HASH:?}" "${OWNER_ED25519_PRIVATE:?}" "${OWNER_ED25519_PUBLIC:?}" "$audit/approval.json"
  node "$tool" apply "${args[@]}" "$audit/approval.json" "$OWNER_ED25519_PUBLIC" > "$audit/apply.json"
  node "$tool" status "${args[@]}" > "$audit/status.json"
  printf 'Recibos IAM %s\n' "$audit"
)
```

## 3 · autorización independiente del PATCH

Aprobar el SHA-256 de `recovery.json` y del cuerpo `patch-body.json`, la identidad del desplegador y una intervención exclusiva sobre la Function. Verificar primero el recibo IAM 1/1 y su PlanHash. La API Gen2 documenta PATCH sobre el recurso existente con máscara `buildConfig.source,serviceConfig`. La solicitud apunta al objeto administrado y a la generación verificada y restaura los controles cerrados del cuerpo original. Conserva el ZIP y el entry point. El contrato consultado no expone un etag para este PATCH. El cotejo de estado fresco y la intervención exclusiva reducen la carrera, pero no proporcionan compare-and-set en el servidor. Si hay otro operador o una operación en curso, detenerse. [Contrato oficial Functions v2](https://github.com/googleapis/googleapis/blob/master/google/cloud/functions/v2/functions.proto)

Ejecutar únicamente tras autorización expresa. `IAM_STATUS_RECEIPT` señala el `status.json` independiente del paso anterior. La reserva del directorio de intento es exclusiva en este expediente. Tras reservar, cualquier error obliga a reconciliar mediante GET de la operación o Function. No crear otro expediente para repetir el PATCH.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  dir=${RECOVERY_DIR:?}
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_DEPLOYER:?}"
  (cd "$dir"; sha256sum -c SHA256SUMS)
  test "$(sha256sum "$dir/recovery.json" | cut -d' ' -f1)" = "${APPROVED_RECOVERY_SHA:?}"
  test "$(sha256sum "$dir/patch-body.json" | cut -d' ' -f1)" = "${APPROVED_PATCH_BODY_SHA:?}"
  jq -e --arg hash "$(jq -er .planHash "${IAM_M_DIR:?}/iam-plan.json")" \
    '.planHash==$hash and .status=="bootstrap03-verified" and .confirmed==1 and .total==1' \
    "${IAM_STATUS_RECEIPT:?}" >/dev/null
  fresh=$(mktemp -d "$dir/fresh.XXXXXX")
  gcloud functions describe aldante-planner-storage-v1 --gen2 --region=us-central1 --project=aldante-data \
    --format=json > "$fresh/function.json"
  gcloud storage cat 'gs://gcf-v2-sources-540357680294-us-central1/aldante-planner-storage-v1/function-source.zip#1798667051801232' \
    > "$fresh/source.zip"
  node scripts/aldante-gen2-recovery.cjs check "$dir/managed.json" "$fresh/function.json" "$fresh/source.zip" "$dir/recovery.json" \
    "$dir/original-create-body.json" 360480b0e688fad59ed94231f11cc767146b1f61c2f97e32730b9c938285446d
  jq '.body' "$dir/recovery.json" | cmp - "$dir/patch-body.json"
  mask=$(jq -er '.updateMask | select(.=="buildConfig.source,serviceConfig")' "$dir/recovery.json")
  name=$(jq -er .name "$dir/patch-body.json")
  test "$name" = projects/aldante-data/locations/us-central1/functions/aldante-planner-storage-v1
  token=$(gcloud auth print-access-token)
  test -n "$token"
  mkdir "$dir/patch.attempt"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 60 --header @- --request PATCH \
      --header 'Content-Type: application/json' --data-binary "@$dir/patch-body.json" \
      --output "$dir/patch.attempt/operation.json" --write-out '%{http_code}\n' \
      "https://cloudfunctions.googleapis.com/v2/$name?updateMask=$mask" > "$dir/patch.attempt/http.txt"
  unset token
  grep -Ex '2[0-9]{2}' "$dir/patch.attempt/http.txt"
  jq -er '.name | select(test("^projects/aldante-data/locations/us-central1/operations/[A-Za-z0-9_-]+$"))' \
    "$dir/patch.attempt/operation.json"
)
```

## 4 · verificar antes de avanzar

- Consultar la operación existente y describir la Function. Exigir resultado exitoso, Function `ACTIVE`, revisión de tráfico observada y nombre de build. Una respuesta exitosa al PATCH solo acredita aceptación de la solicitud.
- Revisar el build y `buildConfig.sourceProvenance.resolvedStorageSource` frente al objeto y generación solicitados. Gen2 puede normalizar la fuente o crear otra copia. Si cambia bucket, nombre o generación, conservar ambos registros y volver a comprobar tamaño, SHA-256 y alcance exacto del vínculo antes de aceptar el resultado. Una nueva generación del mismo nombre puede estar cubierta por IAM, pero debe verificarse por bytes. Un nombre nuevo requiere otra revisión de IAM. Una actualización sin build nuevo tampoco acredita la recuperación.
- Correlacionar el builder efectivo del build, su repositorio y digest de imagen con el runtime de Cloud Run por Unique ID y la revisión servida. Confirmar ingreso interno, invocadores autorizados y cero secretos en Function y revisión, sin extraer valores. Desde un origen interno y una identidad de invocación ya autorizados, observar HTTP 503 con JSON `{"error":"LIVE_CLOSED"}`. Un 401/403 de perímetro deja el handler pendiente. No modificar ingreso ni invocadores para obtener el 503.
- Para `receiver` en Datos y `user`, `webhook`, `worker` y `publisher` en Finanzas, incorporar la fuente administrada al expediente de cada destino. Confirmar bucket por proyecto, builder, nombre exacto, generación y equivalencia con su ZIP aprobado. Si la copia no existe, mantener el permiso diferido y evaluar el primer despliegue cerrado mediante su propia autorización y diagnóstico. No preconceder acceso al bucket completo ni a prefijos supuestos. Si el destino queda en `FAILED` y se confirma esta misma dependencia, preparar M con `target`, `generation`, `sha256` y `size` del destino. Aplicar y verificar cada política antes de preparar la siguiente en el mismo bucket, porque su etag cambia. Si falta `serviceConfig`, aportar su propio cuerpo de creación cerrado y su SHA-256 previamente aprobado. Los cinco destinos conservan sus autorizaciones Gen2 independientes.
