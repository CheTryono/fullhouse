# Aldante · relay privado y secretos pendientes

El propietario confirmó Publisher activo con identidad dedicada, sin VPC, connector ni egress, Receiver interno con IAM directo vacío y Compute Engine y VPC Access deshabilitados en ambos proyectos. Confirmó la App Web de Finanzas `1:159565677119:web:11ed4fa3ba39d42a57ae8a` y cinco contenedores de secretos sin ninguna versión. Los resultados proceden de su expediente privado. El manifiesto real sigue bloqueado por las versiones vacías y los demás insumos que falten. No repetir el inventario general.

## Decisión de transporte

| Alternativa | Efecto operativo |
| --- | --- |
| Pub/Sub autenticado, tópico y push en Datos | Aísla el permiso de publicación al tópico y admite OIDC con cuenta push, reentregas y cola durable. El acuse de publicación solo acredita encolado. Para conservar la semántica de la outbox actual se necesitaría un acuse de Receiver de vuelta a Finanzas, o un contrato separado de entrega y reconciliación. |
| Workflows en Datos | Reutiliza el origen interno del mismo proyecto ya probado para la sonda. Devuelve la revisión que Receiver aceptó. Introduce un Workflow fijo y una identidad, sin VPC ni cola de acuses adicional. Factura pasos y conserva historial de ejecución, que debe tratarse como privado. |
| Shared VPC o PSC | Útiles si se aprueba una red privada para otros servicios. En este estado añaden aprovisionamiento, permisos y costes, con elegibilidad de ingress pendiente de verificar. |

**Elegido: Workflows en Datos.** Publisher firma el sobre como antes y usa su identidad de carga de trabajo para crear y leer la ejecución. El Workflow reenvía el sobre a la URL exacta de Receiver con OIDC, sin reintentos de la llamada y con una cuenta propia. Receiver comprueba sujeto, emisor, audiencia y firma Ed25519 del Publisher. La outbox conserva el nombre de ejecución y solo marca entrega cuando recibe la revisión exacta. Una lectura pendiente no crea otra ejecución. Un fallo terminal se mantiene pendiente de conciliación explícita. Si se pierde el acuse de creación antes de guardar su nombre, puede existir una ejecución adicional al recuperar la entrega. Receiver deduplica por revisión y sujeto. Una ejecución duplicada nunca constituye otro pago.

El Workflow recibe el sobre firmado como argumento. Mantener logs de llamadas desactivados y restringir lectura de historial, que puede contener datos técnicos de los derechos. Verificar el alcance de retención y acceso antes de aceptar esta vía comercial. No permitir que la solicitud especifique destino, audiencia ni clave. El manifiesto histórico conserva el transporte directo si no se selecciona relay.

## Preparar y revisar en Cloud Shell

Usar el commit revisado y la URL de Receiver del expediente anterior. No se necesita volver a inspeccionar las seis Functions.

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
  out=$(mktemp -d "$private/aldante-entitlement-relay.XXXXXX")
  node scripts/aldante-entitlement-relay.cjs "${PRIVATE_OBSERVED_ENDPOINTS:?}" "$out/relay-plan.json"
  jq '.source' "$out/relay-plan.json" > "$out/workflow-source.json"
  (cd "$out"; sha256sum relay-plan.json workflow-source.json > SHA256SUMS)
  printf 'Expediente privado %s\n' "$out"
)
```

Antes de autorizar cambios, verificar APIs de Workflows ya habilitadas, ausencia del nombre e identidad exactos y capacidad de aplicar condiciones de alcance a ejecución. Proponer al operador autorizado estos deltas:

- En Datos, cuenta `aldante-entitlement-relay` sin claves. Único permiso runtime nuevo: `roles/run.invoker` sobre `aldante-entitlement-receiver-v1`. Conservar ingress interno.
- En Datos, Publisher de Finanzas recibe solo `workflows.executions.create` y `workflows.executions.get` mediante rol personalizado, condicionado al Workflow exacto y sus ejecuciones. Verificar el recurso IAM que evalúa cada operación y el valor canónico de `resource.name` en el entorno. Si la condición no se puede acreditar o la API la rechaza, detenerse. No conceder `roles/workflows.invoker` global como alternativa.
- El desplegador revisado usa `actAs` sobre la cuenta de relay. No conceder al relay IAM sobre otros servicios, Firestore o Secret Manager. La clave privada de proyección sigue en Finanzas.

**Comandos futuros por autorización independiente.** Revalidar etags, permisos efectivos y políticas antes de IAM. La condición propuesta se aplica únicamente si se confirma su compatibilidad. Los bloques mutantes permanecen pendientes.

```bash
# Solo con autorización de creación de identidad.
gcloud iam service-accounts create aldante-entitlement-relay --project=aldante-data

# Solo con autorización de IAM para este servicio.
gcloud run services add-iam-policy-binding aldante-entitlement-receiver-v1 \
  --project=aldante-data --region=us-central1 \
  --member=serviceAccount:aldante-entitlement-relay@aldante-data.iam.gserviceaccount.com \
  --role=roles/run.invoker --condition=None

# Solo con autorización de rol y vínculo, y condición validada sobre el recurso real.
gcloud iam roles create AldanteEntitlementRelayCaller --project=aldante-data --stage=GA \
  --title='Aldante entitlement relay caller' --permissions=workflows.executions.create,workflows.executions.get
gcloud projects add-iam-policy-binding aldante-data \
  --member=serviceAccount:aldante-publisher@aldante-finance.iam.gserviceaccount.com \
  --role=projects/aldante-data/roles/AldanteEntitlementRelayCaller \
  --condition="title=aldante-entitlement-relay,expression=resource.name == 'projects/aldante-data/locations/us-central1/workflows/aldante-entitlement-relay' || resource.name.startsWith('projects/aldante-data/locations/us-central1/workflows/aldante-entitlement-relay/executions/')"
```

```bash
# Solo con autorización de despliegue del Workflow, sin ejecutarlo.
(
  set -euo pipefail
  dir=${APPROVED_RELAY_PLAN_DIR:?}
  (cd "$dir"; sha256sum -c SHA256SUMS)
  test "$(sha256sum "$dir/workflow-source.json" | cut -d' ' -f1)" = "${APPROVED_RELAY_SOURCE_SHA:?}"
  gcloud workflows deploy aldante-entitlement-relay --project=aldante-data --location=us-central1 \
    --service-account=aldante-entitlement-relay@aldante-data.iam.gserviceaccount.com \
    --source="$dir/workflow-source.json" --call-log-level=log-none
)
```

Añadir `subjects.relay` al ensamblaje privado únicamente con el Unique ID observado de esa cuenta. El manifiesto fija el Workflow exacto, un sujeto distinto de Publisher y Scheduler y el destino interno. Aceptar con Publisher y Receiver funcionales bajo autorizaciones de rol separadas. Probar sujeto/audiencia incorrectos, firma alterada, derecho ajeno, entrega pendiente, acuse perdido, revisión duplicada y un Workflow distinto denegado. Cotejar la revisión y logs sanitizados. Una ejecución terminal fallida requiere conciliar el outbox con la evidencia de Receiver antes de cualquier reintento.

## Cinco versiones de secretos

Usar credenciales separadas y restringidas para el catálogo exacto, y confirmar los nombres de permisos que muestre Stripe para Endive. Estos son los permisos mínimos por **operación del adaptador**. Si un recurso aparece agrupado en el Dashboard, verificar qué operaciones habilita y dejar cerrado si exige más privilegios que el alcance aprobado.

| Contenedor | Alcance |
| --- | --- |
| `ALDANTE_CUSTOMER` | Stripe Accounts lectura y Customers lectura/escritura para recuperar y crear el Customer vinculado. Consumer: User. |
| `ALDANTE_CHECKOUT` | Stripe Accounts, Customers, Products, Prices y Subscriptions en lectura. Checkout Sessions creación/escritura, limitada por el adaptador a la compra única. Sin permisos de escritura de suscripciones, facturas, Refunds o PaymentIntents. Consumer: User. |
| `ALDANTE_READ` | Stripe Accounts, Customers, Checkout Sessions y sus líneas, Invoices, Invoice Payments, PaymentIntents, Charges, Refunds, Disputes y Payment Methods en lectura. Añadir Subscription Schedules y Subscriptions en lectura solo al operador cuya inspección de ausencia las requiera. Sin expiración ni escritura financiera. Consumers: User, Webhook y Worker según el contrato. |
| `ALDANTE_WEBHOOK` | Secreto de firma del endpoint exacto y modo objetivo, no una clave API de Stripe. Consumer: Webhook. |
| `ALDANTE_ENTITLEMENT` | Clave privada Ed25519 de proyección cuya pública y huella ya están aprobadas. Consumer: Publisher. Receiver solo usa la clave pública. |

Cotejar el contrato de Stripe leído por el adaptador y las restricciones del proveedor antes de autorizar las claves. Si el procedimiento de retirada exige expirar una sesión, usar otro alcance aprobado. El proceso regular mantiene esta capacidad cerrada. Separar creación de claves, carga de versiones, lectura por runtimes y activación. Ninguna versión nueva se imprime, persiste en Git o comunica por chat.

```bash
# En Cloud Shell privada, solo tras autorización para una versión exacta.
(
  set -euo pipefail
  set +x
  case "${APPROVED_SECRET_NAME:?}" in ALDANTE_CUSTOMER|ALDANTE_CHECKOUT|ALDANTE_READ|ALDANTE_WEBHOOK) ;; *) exit 2 ;; esac
  IFS= read -rs -p 'Valor aprobado (oculto): ' value
  printf '\n' >&2
  test -n "$value"
  printf '%s' "$value" | gcloud secrets versions add "$APPROVED_SECRET_NAME" --project=aldante-finance --data-file=-
  unset value
)
```

Para proyección, cotejar primero la pública derivada mediante `openssl pkey -in "$APPROVED_PRIVATE_ED25519_FILE" -pubout -outform DER | sha256sum` en un equipo autorizado. Solo si coincide la huella y hay autorización de carga, usar `gcloud secrets versions add ALDANTE_ENTITLEMENT --project=aldante-finance --data-file="$APPROVED_PRIVATE_ED25519_FILE"`. Conservar el archivo privado según la custodia aprobada. Verificar luego solo metadata y nombres numerados. No montar secretos durante la preparación. IAM de lectura por secreto y runtime queda separado.

Con las versiones y el relay acreditados, preparar el [manifiesto cerrado](COMMERCIAL_ALDANTE_PRIVATE_IDENTITY.md#2--ensamblar-el-manifiesto-con-hechos-comprobados). En paralelo cerrar IVA, CFDI, documentos exactos, consentimiento, soporte y conciliación. La primera compra es una autorización independiente para 99 MXN y un período, con recurrencia bloqueada. [Checklist de primer ingreso](COMMERCIAL_ALDANTE_FIRST_REVENUE.md)
