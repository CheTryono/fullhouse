# Bootstrap 03 · fuentes administradas preventivas

Receiver ya fue desplegado y su procedencia quedó verificada por el propietario. Para Finanzas, la [ruta crítica F y G](COMMERCIAL_ALDANTE_FINANCE_GEN2.md) actualiza la propuesta de solo revisión que se documentó durante la fase previa.

El propietario confirmó `control-plane-correlated` para Storage, con salida 0 y sin contradicciones en `bootstrap03-data-provenance.3zyMVn`. El expediente `bootstrap03-five-managed-sources.g2PHf2` registró HTTP 200 para el bucket administrado, política, rol y repositorio de Datos. En Finanzas, el bucket administrado y su política respondieron 404, y el rol y repositorio 200. Las otras cinco Functions respondieron 404. Estos resultados fueron comunicados por el propietario.

El nombre observado es `gcf-v2-sources-540357680294-us-central1/aldante-planner-storage-v1/function-source.zip`. Los nombres de Receiver, User, Webhook, Worker y Publisher siguen siendo **previstos** hasta que la API devuelva la fuente efectiva de cada Function. Un vínculo IAM por nombre de objeto puede alcanzar varias generaciones de ese mismo nombre. La generación y los bytes que use cada build se verifican por separado.

## Datos · Receiver

El nuevo grupo P prepara un único vínculo de bucket para `aldante-builder@aldante-data.iam.gserviceaccount.com`, rol existente `projects/aldante-data/roles/AldanteBootstrap03Source` con solo `storage.objects.get`, y condición:

```text
resource.name == 'projects/_/buckets/gcf-v2-sources-540357680294-us-central1/objects/aldante-entitlement-receiver-v1/function-source.zip'
```

El plan exige acceso uniforme (UBLA), confirma el patrón a partir de Storage activo y la generación observada, y exige ausencia de la Function Receiver y del objeto previsto. Un 403 no cumple esas condiciones. Conserva el etag v3 del bucket, registra el etag y huella de la política de proyecto, y usa el journal durable de Bootstrap 03. Tolera el vínculo exacto de Storage ya aplicado. Frena vínculos incompatibles para el mismo rol y principal y no crea ni cambia el rol. El verificador no acredita acceso efectivo heredado: revisar el análisis de ancestros, condiciones, deny y límites de acceso antes de firmar. Si se acredita que el builder ya tiene el permiso suficiente dentro del alcance aprobado, omitir el nuevo vínculo.

### Una preparación de solo lectura para ambos proyectos

En Cloud Shell con Node 24.22.1, checkout limpio del commit revisado y cuenta de lectura autorizada. El bloque prepara Receiver y genera solo una propuesta para Finance User. No prepara Webhook, Worker ni Publisher para firma. El JSON de Finance es una propuesta de un vínculo, no una política aplicable.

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
  out=$(mktemp -d "$private/bootstrap03-preventive-sources.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  tool=scripts/aldante-bootstrap03.cjs
  printf '%s\n' '{"group":"P","target":"receiver"}' > "$out/receiver-input.json"
  node "$tool" inventory "$out/receiver-input.json" "$out/receiver-inventory.json"
  sha=$(sha256sum "$out/receiver-inventory.json" | cut -d' ' -f1)
  node "$tool" prepare "$out/receiver-input.json" "$out/receiver-inventory.json" "$sha" "$out/receiver-plan.json"
  node "$tool" review "$out/receiver-input.json" "$out/receiver-inventory.json" "$sha" "$out/receiver-plan.json" > "$out/receiver-review.json"
  node scripts/aldante-closed-acceptance.cjs remaining > "$out/targets.json"
  jq -e '.[]|select(.target=="user")|{reviewOnly:true,scope:"projects/aldante-finance",
    plannedObject:.observedPatternObject,binding:{role,members:["serviceAccount:"+.builder],
    condition:{title:"aldante-exact-managed-build-source",
    expression:("resource.type == \"storage.googleapis.com/Object\" && "+.candidateCondition)}}}' \
    "$out/targets.json" > "$out/finance-user-proposal.json"
  token=$(gcloud auth print-access-token)
  test -n "$token"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --fail --max-time 30 --header @- \
      --header 'Content-Type: application/json' --data-binary '{"options":{"requestedPolicyVersion":3}}' \
      'https://cloudresourcemanager.googleapis.com/v1/projects/aldante-finance:getIamPolicy' > "$out/finance-project-policy.json"
  unset token
  jq -e '.etag | strings | length > 0' "$out/finance-project-policy.json" >/dev/null
  for project in aldante-data aldante-finance; do
    gcloud projects get-ancestors "$project" --format=json > "$out/$project-ancestors.json"
    gcloud asset analyze-iam-policy --project="$project" \
      --identity="serviceAccount:aldante-builder@$project.iam.gserviceaccount.com" \
      --permissions=storage.objects.get --format=json > "$out/$project-inheritance.json"
  done
  (cd "$out"; sha256sum ./*.json > SHA256SUMS)
)
```

El análisis de políticas allow es auxiliar. Si Cloud Asset devuelve 403 o señala cobertura incompleta, guardar lo obtenido y comprobar las políticas de proyecto, carpeta y organización mediante lecturas ya autorizadas. Revisar grants directos, grupos, condiciones, ACL cuando procedan, deny y límites de acceso aplicables. La existencia de un vínculo de proyecto no demuestra que el objeto previsto exista o que su acceso efectivo esté resuelto. [Policy Analyzer](https://cloud.google.com/asset-inventory/docs/analyzing-iam-policy)

### Aplicación de Receiver solo con autorización independiente

Solicitar aprobación del PlanHash completo, después de comprobar la política heredada y las precondiciones. Usar el expediente original para conservar el journal junto al plan. El `status` independiente debe ocurrir antes de crear Receiver, porque el plan comprueba que sigue ausente.

```bash
(
  set -euo pipefail
  umask 077
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_IAM_OPERATOR:?}"
  dir=${PREVENTIVE_DIR:?}
  (cd "$dir"; sha256sum -c SHA256SUMS)
  receipt=$(mktemp -d "$dir/receiver-iam.XXXXXX")
  tool=scripts/aldante-bootstrap03.cjs
  sha=$(sha256sum "$dir/receiver-inventory.json" | cut -d' ' -f1)
  args=("$dir/receiver-input.json" "$dir/receiver-inventory.json" "$sha" "$dir/receiver-plan.json")
  node "$tool" sign "${args[@]}" "${APPROVED_RECEIVER_PLAN_HASH:?}" "${OWNER_ED25519_PRIVATE:?}" "${OWNER_ED25519_PUBLIC:?}" "$receipt/approval.json"
  node "$tool" apply "${args[@]}" "$receipt/approval.json" "$OWNER_ED25519_PUBLIC" > "$receipt/apply.json"
  node "$tool" status "${args[@]}" > "$receipt/status.json"
  printf 'Recibos IAM %s\n' "$receipt"
)
```

Si se pierde el acuse, consultar `status` con el mismo plan. Tras la comprobación 1/1, solicitar autorización separada de despliegue cerrado. Cotejar el nombre real producido, generación y ZIP. Si el proveedor usa otra ruta, detenerse y revisar un nuevo vínculo exacto.

## Finanzas · propuesta de proyecto para User

Conceptualmente, la política IAM de proyecto puede aportar permisos heredados a objetos de Storage. La API oficial de Storage documenta que con UBLA el acceso se controla por IAM de bucket o nivel superior. El contrato IAM define condiciones por recurso y la edición condicional exige política v3 y etag. La condición propuesta combina el tipo `storage.googleapis.com/Object` y el nombre exacto previsto `projects/_/buckets/gcf-v2-sources-159565677119-us-central1/objects/aldante-billing-live-v1/function-source.zip`. El único miembro sería el builder dedicado de Finanzas y el único rol, `AldanteBootstrap03Source`, con `storage.objects.get`. Las páginas de Google Cloud devolvieron 403 desde Codex; se contrastaron las definiciones oficiales de API. [Storage API y UBLA](https://github.com/googleapis/google-api-go-client/blob/main/storage/v1/storage-api.json) · [Contrato IAM](https://github.com/googleapis/googleapis/blob/master/google/iam/v1/policy.proto) · [Condiciones en Cloud Storage](https://cloud.google.com/storage/docs/access-control/iam#conditions)

**Bloqueo actual:** el bucket dio 404. No se puede verificar UBLA, ACL, prevención de acceso público, identidad numérica del bucket ni evaluación de la condición para ese objeto. Al faltar UBLA, las ACL podrían contribuir permisos independientes. La propuesta es deliberadamente de solo revisión y no se puede firmar con el ejecutor de Receiver. Antes de pedir autorización, confirmar con documentación del proveedor o soporte el mecanismo de aprovisionamiento previo del bucket administrado, quién lo crea y su configuración. `generateUploadUrl` documenta una ubicación de **carga** para la fuente. Por sí solo no garantiza que se prepare el bucket final de compilación ni que el builder lea de esa ubicación. Su uso también sería una operación independiente. [Funciones Gen2](https://github.com/googleapis/googleapis/blob/master/google/cloud/functions/v2/functions.proto)

Si aparece el bucket por una vía soportada y autorizada, comprobar proyecto y región, UBLA habilitado, prevención pública efectiva y ausencia de ACL en la ruta de acceso. Revisar IAM v3 de bucket y proyecto y permisos heredados con sus etags vigentes. Preferir el vínculo exacto en el bucket si está disponible y autorizado. Usar el de proyecto solo si se confirma que aplica a la operación y aporta un permiso necesario. Confirmar User de extremo a extremo antes de preparar en conjunto Webhook, Worker y Publisher con nombres exactos y un nuevo etag. Si no hay una vía soportada para verificar ese aprovisionamiento previo, mantener Finanzas pendiente y solicitar una decisión de arquitectura o soporte. Mantener la ruta actual cerrada y evitar un despliegue deliberadamente fallido.

## Invocación interna de Storage

El inventario de identidades existentes terminó, pero falta demostrar dos condiciones para la misma intervención: origen interno admitido por Cloud Run y `run.routes.invoke` efectivo para la identidad que emitirá el ID token. Reutilizar el inventario anterior. Seleccionar un par origen/principal, comprobar su ruta de red y revisar la política efectiva sobre el servicio exacto. Solo desde esa identidad y origen, y si está autorizada la lectura, cotejar `testIamPermissions` para `run.routes.invoke`. Guardar principal numérico, origen, audiencia, revisión y resultado sin tokens. Cloud Shell, pertenecer al mismo proyecto o figurar como runtime no acreditan esas condiciones. Si no hay un par verificable, la prueba HTTP queda pendiente. Tras autorización de invocación independiente, la [sonda de cierre existente](COMMERCIAL_ALDANTE_CLOSED_ACCEPTANCE.md#2--inventario-de-la-vía-interna-y-prueba-de-cierre) exige HTTP 503 y el JSON exacto `{"error":"LIVE_CLOSED"}`. No crear orígenes ni conceder acceso para esta fase.
