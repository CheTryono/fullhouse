# Bootstrap 03 · ruta crítica de Finance Gen2 cerrado

El propietario verificó Receiver en `bootstrap03-receiver-acceptance.3KTMve`. BUILD y SERVICE terminaron sin errores, la Function quedó `ACTIVE`, el ZIP administrado coincidió con el autorizado y el verificador devolvió `control-plane-correlated`, `failed: []`, salida 0. Siguen pendientes el invocador efectivo y la respuesta interna `503 LIVE_CLOSED`. Esta evidencia fue comunicada por el propietario.

## Qué se puede aprobar ahora

La [guía oficial de compilación de Google Cloud](https://docs.cloud.google.com/functions/docs/building), señalada por el propietario, contempla condiciones IAM de proyecto para las fuentes administradas. El acceso directo a esa página desde Codex devolvió 403 del proxy. Se contrastaron el contrato de actualización de políticas IAM v3 y la definición de UBLA en la API de Storage. [Contrato IAM](https://github.com/googleapis/googleapis/blob/master/google/iam/v1/policy.proto) · [Storage API](https://github.com/googleapis/google-api-go-client/blob/main/storage/v1/storage-api.json)

**Grupo F — Finance User.** Un vínculo de proyecto con el rol existente `AldanteBootstrap03Source` y solo `storage.objects.get`, para `aldante-builder@aldante-finance.iam.gserviceaccount.com`. La expresión exige el tipo `storage.googleapis.com/Object` y la igualdad con el nombre previsto `projects/_/buckets/gcf-v2-sources-159565677119-us-central1/objects/aldante-billing-live-v1/function-source.zip`. El ejecutor exige ausencia verificable de User y del bucket, comprueba los bytes de la fuente dedicada por generación, el repositorio, el rol existente y el Unique ID del builder. Conserva el etag y journal. Un 403 no equivale a ausencia.

El bucket administrado aún no existe según la evidencia del propietario. UBLA, ACL, procedencia y eficacia sobre el objeto real se comprueban después del build. La condición limita por nombre de objeto, que puede tener varias generaciones. El cuerpo Gen2 fija la generación de la fuente dedicada. Si el bucket ya aparece al preparar F, detenerse y revisar el vínculo exacto de bucket con su política vigente. Si la política heredada ya acredita el permiso dentro del alcance previsto, omitir la concesión redundante.

## 1 · una preparación de lectura para IAM y User

Cloud Shell, Node 24.22.1 y checkout limpio del commit revisado. `FINANCE_USER_SOURCE_JSON` indica bucket dedicado, objeto, generación como cadena y repositorio dedicado. `FINANCE_USER_ZIP_SHA` es el SHA-256 previamente autorizado de ese ZIP. Las rutas privadas quedan fuera de Git. El bloque no firma ni muta.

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
  out=$(mktemp -d "$private/bootstrap03-finance-user.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  source=${FINANCE_USER_SOURCE_JSON:?}
  zipsha=${FINANCE_USER_ZIP_SHA:?}
  jq -n --arg sha "$zipsha" --slurpfile s "$source" '{group:"F",sha256:$sha,source:$s[0]}' > "$out/input.json"
  node scripts/aldante-closed-function.cjs user "$source" "$zipsha" "$out/contract.json"
  jq '.request' "$out/contract.json" > "$out/create-body.json"
  tool=scripts/aldante-bootstrap03.cjs
  node "$tool" inventory "$out/input.json" "$out/inventory.json"
  sha=$(sha256sum "$out/inventory.json" | cut -d' ' -f1)
  node "$tool" prepare "$out/input.json" "$out/inventory.json" "$sha" "$out/plan.json"
  node "$tool" review "$out/input.json" "$out/inventory.json" "$sha" "$out/plan.json" > "$out/review.json"
  (cd "$out"; sha256sum input.json contract.json create-body.json inventory.json plan.json review.json > SHA256SUMS)
  jq -r '.planHash' "$out/plan.json"
  sha256sum "$out/create-body.json"
)
```

Cotejar las lecturas existentes de IAM heredado, deny y PAB. Completar solo lo que falte para el builder y los dos recursos de fuente de User. Revisar el delta de `review.json`, etag, proyecto, condición y rol. Un resultado de policy analysis inconcluso queda como tal. Solicitar por separado la aprobación del PlanHash completo.

## 2 · IAM autorizado, luego creación autorizada

El bloque siguiente vale para F y más adelante para G. `FIN_PLAN_DIR` señala el expediente revisado. Mantener el plan en su ruta original para conservar el directorio `.attempts`. Ejecutar solo tras autorización IAM. Debe terminar con comprobación independiente 1/1 antes de crear el destino. Si se pierde el acuse, utilizar `status` con los mismos argumentos.

```bash
(
  set -euo pipefail
  umask 077
  dir=${FIN_PLAN_DIR:?}
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_IAM_OPERATOR:?}"
  (cd "$dir"; sha256sum -c SHA256SUMS)
  tool=scripts/aldante-bootstrap03.cjs
  sha=$(sha256sum "$dir/inventory.json" | cut -d' ' -f1)
  args=("$dir/input.json" "$dir/inventory.json" "$sha" "$dir/plan.json")
  receipts=$(mktemp -d "$dir/iam-receipts.XXXXXX")
  printf 'Recibos privados %s\n' "$receipts"
  node "$tool" sign "${args[@]}" "${APPROVED_FIN_PLAN_HASH:?}" "${OWNER_ED25519_PRIVATE:?}" "${OWNER_ED25519_PUBLIC:?}" "$receipts/approval.json"
  node "$tool" apply "${args[@]}" "$receipts/approval.json" "$OWNER_ED25519_PUBLIC" > "$receipts/apply.json"
  node "$tool" status "${args[@]}" > "$receipts/status.json"
  jq -e --arg hash "$APPROVED_FIN_PLAN_HASH" '.planHash==$hash and .status=="bootstrap03-verified" and .total==1 and .confirmed==1' "$receipts/status.json"
)
```

Tras verificar IAM, solicitar autorización **independiente de creación** para `aldante-billing-live-v1`, el SHA-256 del cuerpo y la identidad del desplegador. Conservar la evidencia B de `actAs` y confirmar vigencia del operador para `create`, `get` y `actAs` sobre el builder y runtime User exactos. Los dos `testIamPermissions` de la [comprobación de Datos](COMMERCIAL_ALDANTE_DATA_GEN2_PREFLIGHT.md#cloud-shell--generar-y-comprobar-sin-crear) se reutilizan con proyecto `159565677119`, cuentas `aldante-builder` y `aldante-user` de `aldante-finance`. Si faltan, mantener la creación pendiente.

Con la autorización de creación y el recibo anterior, ejecutar una vez el bloque siguiente. Mantener la reserva del intento si se pierde la respuesta y conciliar por GET. El contrato exige ingreso interno y cero secretos. Si el destino ya existe o la API no confirma su ausencia, detenerse.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  dir=${FIN_PLAN_DIR:?}
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_DEPLOYER:?}"
  (cd "$dir"; sha256sum -c SHA256SUMS)
  test "$(sha256sum "$dir/create-body.json" | cut -d' ' -f1)" = "${APPROVED_CREATE_BODY_SHA:?}"
  hash=$(jq -er '.planHash | strings' "$dir/plan.json")
  jq -e --arg hash "$hash" '.planHash==$hash and .status=="bootstrap03-verified" and .total==1 and .confirmed==1' "${FIN_IAM_STATUS:?}" >/dev/null
  name=projects/aldante-finance/locations/us-central1/functions/aldante-billing-live-v1
  jq -e --arg name "$name" '.name==$name and .environment=="GEN_2" and
    .buildConfig.entryPoint=="aldanteBillingLiveV1" and .buildConfig.runtime=="nodejs22" and
    .serviceConfig.serviceAccountEmail=="aldante-user@aldante-finance.iam.gserviceaccount.com" and
    .serviceConfig.ingressSettings=="ALLOW_INTERNAL_ONLY" and .serviceConfig.secretEnvironmentVariables==[] and
    .serviceConfig.secretVolumes==[] and .serviceConfig.environmentVariables=={}' "$dir/create-body.json" >/dev/null
  token=$(gcloud auth print-access-token)
  test -n "$token"
  fresh=$(mktemp -d "$dir/create-preflight.XXXXXX")
  code=$(printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 30 --header @- --output "$fresh/target.json" \
      --write-out '%{http_code}' "https://cloudfunctions.googleapis.com/v2/$name")
  test "$code" = 404
  jq -e '.error.code==404 and .error.status=="NOT_FOUND"' "$fresh/target.json" >/dev/null
  mkdir "$dir/create.attempt"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 60 --header @- \
      --header 'Content-Type: application/json' --data-binary "@$dir/create-body.json" \
      --output "$dir/create.attempt/operation.json" --write-out '%{http_code}\n' \
      "https://cloudfunctions.googleapis.com/v2/${name%/functions/*}/functions?functionId=${name##*/}" > "$dir/create.attempt/http.txt"
  unset token
  grep -Ex '2[0-9]{2}' "$dir/create.attempt/http.txt"
  jq -er '.name | strings' "$dir/create.attempt/operation.json"
)
```

## 3 · un readback de User y preparación agrupada G

Esperar el resultado de la operación existente. Cotejar la fuente administrada devuelta en Function o Cloud Build con el nombre previsto, el proyecto, región y generación. Verificar tamaño y SHA-256 por esa generación. Comprobar en el bucket UBLA habilitado y prevención pública efectiva, y cotejar política v3 directa y heredada. UBLA desactiva la evaluación de ACL de objeto y bucket. Si UBLA está desactivado o sin verificar, mantener bloqueado G y revisar ACL como vía adicional de acceso. No cambiar UBLA ni ACL en este procedimiento. La [correlación existente](COMMERCIAL_ALDANTE_CLOSED_ACCEPTANCE.md#1--correlacionar-digest-y-build-en-cloud-shell) se reutiliza fijando `EXPECTED_JSON` al archivo privado de User con `target: "user"` y los valores observados. El propio bloque selecciona `aldante-finance` y `aldante-billing-live-v1`. Requerir `control-plane-correlated` sin contradicciones, revisión interna y cero secretos. La prueba de invocación 503 conserva su autorización independiente y exige una vía interna acreditada.

Solo después, `FIN_USER_ACCEPTANCE_DIR` debe contener `expected.json` y `result.json` de User. G agrega tres vínculos exactos en **una** actualización de política de bucket. Comprueba User activo con la ruta real y los bytes aprobados, UBLA y la ausencia verificable de los tres destinos y objetos previstos. Mantiene los tres IDs, hashes y generaciones de creación en contratos separados. Los comandos son de preparación y lectura.

```bash
(
  set -euo pipefail
  umask 077
  receipt=${FIN_USER_ACCEPTANCE_DIR:?}
  (cd "$receipt"; sha256sum -c SHA256SUMS)
  jq -e '.status=="control-plane-correlated" and .failed==[]' "$receipt/result.json" >/dev/null
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-finance-batch.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  jq -e 'select(.target=="user") | {group:"G",generation,sha256:.zipSha256}' "$receipt/expected.json" > "$out/input.json"
  for target in webhook worker publisher; do
    src="${FIN_REMAINING_INPUTS:?}/$target.source.json"
    sha=$(cat "$FIN_REMAINING_INPUTS/$target.sha256")
    node scripts/aldante-closed-function.cjs "$target" "$src" "$sha" "$out/$target.contract.json"
    jq '.request' "$out/$target.contract.json" > "$out/$target.body.json"
  done
  tool=scripts/aldante-bootstrap03.cjs
  node "$tool" inventory "$out/input.json" "$out/inventory.json"
  sha=$(sha256sum "$out/inventory.json" | cut -d' ' -f1)
  node "$tool" prepare "$out/input.json" "$out/inventory.json" "$sha" "$out/plan.json"
  node "$tool" review "$out/input.json" "$out/inventory.json" "$sha" "$out/plan.json" > "$out/review.json"
  (cd "$out"; sha256sum ./*.json > SHA256SUMS)
)
```

Cotejar el delta con permisos existentes para evitar concesiones redundantes. G conserva un PlanHash y autorización IAM propios. Tras verificarlo, solicitar autorizaciones de creación por destino, cotejar hash de cada cuerpo y ausencia reciente, y verificar los resultados con el mismo correlacionador. Si la ruta real de User difiere de la prevista, detener el lote. No sustituir la condición exacta por prefijos, ni montar secretos, abrir ingreso o reanudar ensayos financieros.
