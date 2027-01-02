# Aldante · Pub/Sub privado, catálogo y secretos

El propietario confirmó recursos, IAM y agentes. Continuar con el [preflight del candidato y las suscripciones](COMMERCIAL_ALDANTE_PUBSUB_PREFLIGHT.md).

El propietario señaló que Workflows concede roles a nivel de proyecto y que Workflows no figura entre los servicios con atributos de recurso para condiciones IAM. Este alcance exacto sigue sin acreditarse. Se retira el ejecutor de Workflows del candidato comercial y se descarta aplicar el plan anterior. Los dos Workflows históricos de sonda ya retirados siguen siendo evidencia del cierre interno. [Acceso a Workflows](https://cloud.google.com/workflows/docs/access-control) · [Servicios compatibles con condiciones por recurso](https://cloud.google.com/iam/docs/conditions-resource-attributes)

## Alcance elegido

Usar Pub/Sub push autenticado, con el tópico y la suscripción de cada tramo en el proyecto del destino interno. Cada identidad de push invoca únicamente su servicio Cloud Run, mediante la URL predeterminada observada `run.app`. Pub/Sub del mismo proyecto es una ruta documentada para ingreso interno con esa URL. Su aceptación real se verifica antes de habilitar el transporte. No se requiere Shared VPC, PSC ni apertura pública de Receiver. [Ingreso interno de Cloud Run](https://cloud.google.com/run/docs/securing/ingress) · [Push autenticado de Pub/Sub](https://cloud.google.com/pubsub/docs/authenticate-push-subscriptions)

| Tramo | Quién publica y dónde | Quién invoca |
| --- | --- | --- |
| Proyección | Publisher de Finanzas, solo en `aldante-data/aldante-entitlement-projections`. | `aldante-projection-push@aldante-data.iam.gserviceaccount.com`, solo Receiver en Datos. |
| Confirmación | Receiver de Datos, solo en `aldante-finance/aldante-entitlement-confirmations`. | `aldante-confirmation-push@aldante-finance.iam.gserviceaccount.com`, solo Publisher en Finanzas, ruta `/entitlement-ack`. |

Publisher conserva su firma Ed25519. Receiver verifica OIDC, suscripción exacta, firma, sujeto y alcance. Persiste la revisión antes de publicar la confirmación. Si falla la publicación del acuse, una redelivery de la misma proyección repite el acuse sin duplicar el derecho. La confirmación coteja OIDC, suscripción, release, UID, binding y revisión exacta. El mensaje lleva IDs técnicos, sin datos de pago ni credenciales. Revisar retención, métricas y accesos a los dos tópicos.

La outbox distingue pendiente de publicación, encolado y entregado. El broker aceptado no acredita aplicación. Una publicación incierta puede redeliver el mismo sobre; la revisión y la firma protegen el efecto. Conservar retención de siete días, alertas de antigüedad y un procedimiento autorizado de recuperación antes de expirar la ventana. Una fila encolada sin confirmación queda abierta a conciliación. No marcarla manualmente entregada a partir del ID de mensaje. Revisar filas antiguas pendientes antes de seleccionar Pub/Sub: el nuevo selector usa `publishPending` en nuevas proyecciones individuales, y no migra silenciosamente filas históricas.

## Preparar y aprobar por etapas

Para cada tramo, fijar las variables con la fila de la tabla de arriba. `PROJECT` es el proyecto de destino. `TOPIC` y `SUBSCRIPTION` son los nombres sin prefijo. La suscripción termina en `-push` según el tópico. `PUBLISHER_EMAIL` identifica la cuenta dedicada del otro proyecto. `SERVICE` es `aldante-entitlement-receiver-v1` o `aldante-entitlement-publisher-v1`. `RUN_URL` es la URL raíz **observada** del servicio. `PUSH_ENDPOINT` es la raíz de Receiver o la raíz de Publisher más `/entitlement-ack`. `PUSH_ACCOUNT_ID` es `aldante-projection-push` o `aldante-confirmation-push`. Revisar los recursos como un conjunto y separar aprobaciones de identidad, recursos, IAM, configuración push y aceptación.

```bash
# Inventario de solo lectura, con la cuenta autorizada actual.
gcloud services list --enabled --project="${PROJECT:?}" --filter='config.name:pubsub.googleapis.com'
gcloud pubsub topics describe "${TOPIC:?}" --project="$PROJECT"
gcloud pubsub subscriptions describe "${SUBSCRIPTION:?}" --project="$PROJECT"
gcloud iam service-accounts describe "${PUSH_ACCOUNT_ID:?}@$PROJECT.iam.gserviceaccount.com" --project="$PROJECT"
gcloud run services get-iam-policy "${SERVICE:?}" --project="$PROJECT" --region=us-central1 --format=json
```

Un 403 deja el estado pendiente. No tratarlo como ausencia. Antes de la aplicación, conservar políticas vigentes y etags y verificar la identidad numérica. Para un recurso existente, cotejar la configuración exacta y detenerse ante discrepancias. Los siguientes comandos ilustran el delta exclusivamente tras autorización de cada bloque:

```bash
# Tras autorización de recursos faltantes.
gcloud pubsub topics create "$TOPIC" --project="$PROJECT"
gcloud iam service-accounts create "$PUSH_ACCOUNT_ID" --project="$PROJECT"

# Tras autorización independiente de los vínculos exactos.
push="$PUSH_ACCOUNT_ID@$PROJECT.iam.gserviceaccount.com"
gcloud pubsub topics add-iam-policy-binding "$TOPIC" --project="$PROJECT" \
  --member="serviceAccount:${PUBLISHER_EMAIL:?}" --role=roles/pubsub.publisher
gcloud run services add-iam-policy-binding "$SERVICE" --project="$PROJECT" --region=us-central1 \
  --member="serviceAccount:$push" --role=roles/run.invoker --condition=None
```

Revisar si el agente de servicio de Pub/Sub ya puede emitir el token OIDC. Cualquier permiso adicional de generación de token, cuando la configuración del proveedor lo requiera, se concede únicamente sobre esa cuenta push. El operador de suscripción necesita `actAs` sobre esa identidad, sin claves. No otorgar permisos a nivel de proyecto. Crear la suscripción después de aprobar el destino y verificar el nuevo candidato cerrado. Antes de permitir publicaciones, debe existir la suscripción de cada tramo.

```bash
# Tras aprobación independiente de la suscripción push exacta.
gcloud pubsub subscriptions create "$SUBSCRIPTION" --project="$PROJECT" --topic="$TOPIC" \
  --push-endpoint="${PUSH_ENDPOINT:?}" --push-auth-service-account="$push" \
  --push-auth-token-audience="${RUN_URL:?}" --ack-deadline=30 \
  --message-retention-duration=7d --expiration-period=never
```

El ensamblador privado selecciona Pub/Sub solo con `subjects.projection` y `subjects.confirmation`, los Unique IDs verificados de ambas cuentas push. Conservar `subjects.publisher` y `subjects.scheduler`. El artefacto cerrado no cambia hasta firmar y desplegar el candidato por rol. Probar OIDC incorrecto y suscripción ajena, publicación sin acuse, confirmación atrasada e idéntica y aislamiento. Cotejar los dos saltos, revisiones y métricas antes de habilitar cualquier envío comercial.

## Catálogo objetivo de Stripe Live

En el Dashboard, el propietario verifica en modo Live la cuenta aprobada, datos públicos, moneda, URL de términos y privacidad, nombre y soporte. Revisar Terms y Privacy antes de Checkout. Si ya existe el producto, cotejarlo y conservar su identidad. Si hace falta crearlo, solicitar autorización propia de catálogo. Confirmar con el responsable fiscal el precio final y tratamiento de IVA antes de crear o seleccionar el precio. La ficha objetivo lleva un precio activo `one_time` de 9900 unidades menores MXN, tratamiento fiscal aprobado e inclusivo según la oferta confirmada, sin intervalo recurrente. Archivar la evidencia del producto y precio exactos en privado. Si una propiedad irreversible difiere, detenerse y revisar la autorización para otro precio.

El candidato usa Checkout `payment`, solo tarjeta, sin reutilización del medio de pago y sin crear suscripciones o schedules. Antes de habilitar el primer cobro, verificar términos, factura, idempotencia, conciliación canónica y cierre. La aceptación previa en Sandbox no acredita Live.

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

Con las versiones y el transporte Pub/Sub acreditados, preparar el [manifiesto cerrado](COMMERCIAL_ALDANTE_PRIVATE_IDENTITY.md#2--ensamblar-el-manifiesto-con-hechos-comprobados). En paralelo cerrar IVA, CFDI, documentos exactos, consentimiento, soporte y conciliación. La primera compra es una autorización independiente para 99 MXN y un período, con recurrencia bloqueada. [Checklist de primer ingreso](COMMERCIAL_ALDANTE_FIRST_REVENUE.md)
