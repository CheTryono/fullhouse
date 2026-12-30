# Datos · recuperación del primer Gen2 cerrado

El propietario comunicó que `aldante-planner-storage-v1` quedó en `FAILED`. Verificó la copia administrada de 107954 bytes, idéntica al ZIP autorizado, en `gcf-v2-sources-540357680294-us-central1/aldante-planner-storage-v1/function-source.zip`, generación `1798667051801232`, SHA-256 `d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904`. También confirmó que `AldanteBootstrap03Source`, con solo `storage.objects.get`, es concedible sobre ese bucket. Conservar intactos los expedientes `bootstrap03-data-build-diagnosis.4bnv0z` y `bootstrap03-managed-source.fOH3sc`. Esta evidencia fue comunicada por el propietario.

## 1 · preparar IAM y el cuerpo de recuperación juntos

El grupo M reutiliza inventario, revisión, firma Ed25519, etag y journal de Bootstrap 03 con un dominio de autorización nuevo. Prepara una sola operación IAM sobre el bucket administrado. Relee el rol existente, el builder por Unique ID, el recurso Gen2 fallido y los bytes de la generación exacta. Exige acceso uniforme al bucket para la condición y registra la configuración vigente de prevención de acceso público. No cambia esos controles. El permiso se condiciona por nombre de objeto, por lo que alcanza las generaciones de ese mismo nombre y no fija la generación que leerá el build. La solicitud Gen2 fija esa generación por separado.

Ejecutar con Node 24.22.1, checkout limpio del commit revisado, cuenta activa ya aprobada para las lecturas y `ALDANTE_PRIVATE` apuntando a un directorio existente fuera de Git. Este bloque consulta y genera archivos privados. No firma ni aplica.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_DEPLOYER:?}"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-data-gen2-recovery.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  cat > "$out/managed.json" <<'JSON'
{"group":"M","target":"storage","generation":"1798667051801232","sha256":"d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904","size":107954}
JSON
  tool=scripts/aldante-bootstrap03.cjs
  node "$tool" inventory "$out/managed.json" "$out/iam-inventory.json"
  sha=$(sha256sum "$out/iam-inventory.json" | cut -d' ' -f1)
  node "$tool" prepare "$out/managed.json" "$out/iam-inventory.json" "$sha" "$out/iam-plan.json"
  node "$tool" review "$out/managed.json" "$out/iam-inventory.json" "$sha" "$out/iam-plan.json" > "$out/iam-review.json"
  gcloud functions describe aldante-planner-storage-v1 --gen2 --region=us-central1 --project=aldante-data \
    --format=json > "$out/failed-function.json"
  gcloud storage cat 'gs://gcf-v2-sources-540357680294-us-central1/aldante-planner-storage-v1/function-source.zip#1798667051801232' \
    > "$out/source.zip"
  node scripts/aldante-gen2-recovery.cjs prepare "$out/managed.json" "$out/failed-function.json" "$out/source.zip" "$out/recovery.json"
  jq '.body' "$out/recovery.json" > "$out/patch-body.json"
  (cd "$out"; sha256sum managed.json iam-inventory.json iam-plan.json iam-review.json \
    failed-function.json source.zip recovery.json patch-body.json > SHA256SUMS)
)
```

Revisar que el delta se limite a `aldante-builder@aldante-data.iam.gserviceaccount.com`, al rol de lectura y a la condición de igualdad sobre el nombre del objeto. Sin UBLA, si el rol difiere, si existe una concesión incompatible o cambia el estado previo, detenerse. Solicitar la aprobación del hash completo del plan IAM. La aprobación anterior de A no habilita M.

## 2 · autorización IAM independiente

Después de la conformidad del propietario, usar un expediente nuevo de evidencias para los recibos de aplicación y verificación, conservando el plan original. Ejecutar con la cuenta de IAM autorizada. Si hubo pérdida de respuesta, consultar `status` con el mismo journal. No borrar ni mover el directorio `.attempts` para provocar un nuevo intento.

```bash
(
  set -euo pipefail
  umask 077
  dir=${RECOVERY_DIR:?}
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_IAM_OPERATOR:?}"
  (cd "$dir"; sha256sum -c SHA256SUMS)
  audit=$(mktemp -d "$dir/iam-execution.XXXXXX")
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

Aprobar el SHA-256 de `recovery.json` y del cuerpo `patch-body.json`, la identidad del desplegador y una intervención exclusiva sobre la Function. Verificar primero el recibo IAM 1/1 y su PlanHash. La API Gen2 documenta PATCH sobre el recurso existente con máscara `buildConfig.source`. La solicitud apunta al objeto administrado y a la generación verificada, sin subir ZIP, seleccionar `latest`, cambiar el entry point ni modificar ingreso, secretos o runtime. El contrato consultado no expone un etag para este PATCH. El cotejo de estado fresco y la intervención exclusiva reducen la carrera, pero no proporcionan compare-and-set en el servidor. Si hay otro operador o una operación en curso, detenerse. [Contrato oficial Functions v2](https://github.com/googleapis/googleapis/blob/master/google/cloud/functions/v2/functions.proto)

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
  jq -e --arg hash "$(jq -er .planHash "$dir/iam-plan.json")" \
    '.planHash==$hash and .status=="bootstrap03-verified" and .confirmed==1 and .total==1' \
    "${IAM_STATUS_RECEIPT:?}" >/dev/null
  fresh=$(mktemp -d "$dir/fresh.XXXXXX")
  gcloud functions describe aldante-planner-storage-v1 --gen2 --region=us-central1 --project=aldante-data \
    --format=json > "$fresh/function.json"
  gcloud storage cat 'gs://gcf-v2-sources-540357680294-us-central1/aldante-planner-storage-v1/function-source.zip#1798667051801232' \
    > "$fresh/source.zip"
  node scripts/aldante-gen2-recovery.cjs check "$dir/managed.json" "$fresh/function.json" "$fresh/source.zip" "$dir/recovery.json"
  jq '.body' "$dir/recovery.json" | cmp - "$dir/patch-body.json"
  name=$(jq -er .name "$dir/patch-body.json")
  test "$name" = projects/aldante-data/locations/us-central1/functions/aldante-planner-storage-v1
  token=$(gcloud auth print-access-token)
  test -n "$token"
  mkdir "$dir/patch.attempt"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 60 --header @- --request PATCH \
      --header 'Content-Type: application/json' --data-binary "@$dir/patch-body.json" \
      --output "$dir/patch.attempt/operation.json" --write-out '%{http_code}\n' \
      "https://cloudfunctions.googleapis.com/v2/$name?updateMask=buildConfig.source" > "$dir/patch.attempt/http.txt"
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
- Para `receiver` en Datos y `user`, `webhook`, `worker` y `publisher` en Finanzas, incorporar la fuente administrada al expediente de cada destino. Confirmar bucket por proyecto, builder, nombre exacto, generación y equivalencia con su ZIP aprobado. Si la copia no existe, mantener el permiso diferido y evaluar el primer despliegue cerrado mediante su propia autorización y diagnóstico. No preconceder acceso al bucket completo ni a prefijos supuestos. Si el destino queda en `FAILED` y se confirma esta misma dependencia, preparar M con `target`, `generation`, `sha256` y `size` del destino. Aplicar y verificar cada política antes de preparar la siguiente en el mismo bucket, porque su etag cambia. Los cinco destinos conservan sus autorizaciones Gen2 independientes.
