# FIN-02 · rechazo de Checkout por Terms of service

El propietario confirmó que Endive acepta el cuerpo corregido. El segundo
HTTP 400 corresponde a la URL de términos pendiente en **Public details**
de la cuenta Stripe Sandbox. La herramienta separada trabaja sobre el plan
corregido que ya está desplegado. Conserva también el plan previo a la corrección
y todos los artefactos y consentimientos originales.

La recuperación exige un candidato sin sesión, `requestContract:
endive-allowed-card-v1` y `reviewRequired:true`. Reutiliza la transacción
de PR71 y el mismo formato de recibo que ya reconoce el backend. Lee bajo
una sola transacción el estado esperado, ambas admisiones financieras cerradas,
la cuenta, el vínculo de cliente, la operación y los registros protegidos.
Archiva el candidato, crea el recibo y limpia únicamente su puntero. El
consentimiento y documento de operación se conservan. Hay un único intento
de transacción y el ID retirado queda bloqueado por la release ya desplegada.

## Preparación privada única

- Comprobar que queda tiempo en la ventana original y las credenciales Sandbox
  siguen vigentes. Si venció, usar únicamente inspección y cierre. Conservar
  el comando durable del navegador y su exportación.
- En un checkout independiente de esta herramienta, usar las rutas absolutas
  originales del **plan Endive desplegado**, su configuración y artefactos.
  Ejecutar cierre y aperturas únicamente desde el checkout operativo del plan
  desplegado. Conservar ese checkout y sus dependencias.
- Con la autorización del propietario, cerrar finanzas si siguen abiertas.
  Conservar las admisiones y datos. Dejar terminar los procesos en vuelo. Si
  Public details todavía falla, establecer en Stripe Dashboard **Sandbox** la
  URL exacta de términos que figura en el plan. Esta modificación de Dashboard
  requiere su propia autorización y queda fuera del ejecutor. Verificar en
  la misma revisión el aviso de privacidad, Portal, configuración de tarjeta,
  recibos y el endpoint de webhook con la versión y eventos aprobados.
- En Workbench cotejar el **segundo** Request ID, fecha, cuenta, cliente,
  clave de idempotencia, modo Test y rechazo de la URL, sin reenviar el POST.
  Conservar la evidencia privada y calcular su SHA-256. El inventario directo
  exige cero sesiones, suscripciones, facturas, PaymentIntents y cargos para ese
  cliente. Cualquier objeto o inventario que no pueda verificarse bloquea este
  caso acotado. Si hay movimientos, preservar el pendiente para revisión manual.

Crear dos archivos privados, modo 600. El comando mantiene los mismos campos
que [la recuperación anterior](COMMERCIAL_FIN02_CHECKOUT_ENDIVE.md#secuencia-operativa-preparada-para-fin-02),
con estas diferencias:

| Campo | Valor para este caso |
| --- | --- |
| `action` | `retire-rejected-checkout` |
| `originalPlanHash` | Hash del plan **Endive ya desplegado**, bajo el que ocurrió este rechazo |
| `operationId` y `uid` | ID de ese segundo intento y su propietario, sin generar otro |
| `expectedStateHash` | 64 ceros para lectura inicial, luego la huella observada |
| `evidence.parameter` | `public_details.terms_of_service_url`, identificador local del motivo revisado, sin inferir el campo `param` de Stripe |
| `evidence.requestId`, `customerId`, `stripeAccountId`, `idempotencyKey` | Valores exactos cotejados del intento Sandbox |
| `evidence.disposition`, `httpStatus` | `sandbox-inventory-complete-no-effect` y `400` |
| `evidence.inventoryHash`, `observedAtMs` | Huella de la evidencia privada y fecha real de observación en milisegundos |

El archivo Dashboard registra estas comprobaciones sin credenciales. Usar las
huellas de los seis HTML del manifiesto de Hosting **ya aprobado**, incluido el
`index.html`. No generar un nuevo Hosting.

```json
{
  "stripeAccountId": "<cuenta Sandbox del plan>",
  "mode": "test",
  "termsURL": "<URL exacta de términos en Public details>",
  "privacyURL": "<URL exacta de privacidad>",
  "webhookURL": "<URL exacta de billingWebhookV1>",
  "webhookEnabled": true,
  "webhookApiVersion": "2026-11-18.endive",
  "webhookEvents": ["<eventos que muestra el Dashboard>"],
  "checkoutPortalReviewComplete": true,
  "hostingSHA256": {
    "index": "<SHA-256 de index.html>",
    "terms": "<SHA-256 de terms/index.html>",
    "privacy": "<SHA-256 de privacy/index.html>",
    "subscriptions": "<SHA-256 de subscriptions/index.html>",
    "refunds": "<SHA-256 de refunds/index.html>",
    "support": "<SHA-256 de support/index.html>"
  }
}
```

## Bloque de lectura y retiro

Definir estas rutas de forma privada una sola vez en Cloud Shell. Usar Node
22 y la sesión gcloud de Staging existente. La credencial USER original
se introduce una vez en memoria para las lecturas del catálogo e inventario.
No se extrae desde Secret Manager ni se introduce en archivos o argumentos.
Evitar `set -x` y cualquier registro de credenciales.

```bash
nvm use 22.23.5
umask 077
TERMS_TOOL=scripts/fin02-terms-recovery.cjs
# Rutas absolutas locales ya definidas por el operador:
# FIN_DEPLOYED, FIN_CONFIG, FIN_COMMAND, FIN_DASHBOARD
node "$TERMS_TOOL" --plan "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
```

Aprobar el plan, la herramienta, el comando y la evidencia de Dashboard
para la lectura. Introducir las huellas completas aprobadas en las variables
del siguiente bloque. Reutilizar el mismo entorno privado entre las dos
fases. El prefijo de autorización cambia por acción.

```bash
export ALDANTE_APPROVED_FIN02_PLAN='<planHash aprobado>'
export ALDANTE_APPROVED_FIN02_TOOL='<toolHash aprobado>'
export ALDANTE_APPROVED_FIN02_COMMAND='<commandHash aprobado para leer>'
export ALDANTE_APPROVED_FIN02_DASHBOARD='<dashboardHash aprobado>'
IFS= read -rs -p 'Credencial USER Sandbox original: ' ALDANTE_FIN02_CATALOG_CREDENTIAL
printf '\n'
export ALDANTE_FIN02_CATALOG_CREDENTIAL
ALDANTE_AUTHORIZE_FIN02_TERMS=fullhouse-staging:inspect \
  node "$TERMS_TOOL" --inspect "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
```

Exigir `eligible:true` y `preflight.verified:true`. Resolver los resultados
fallidos juntos antes de pedir autorización de escritura. El informe comprueba
cuenta y capacidad de tarjeta, producto, precio fiscal, configuración por
defecto, Portal, inventario y bytes de Hosting. La URL en Public details y los
ajustes del webhook se cotejan contra la evidencia del Dashboard. Los permisos
efectivos de creación de Checkout y resultados de la elegibilidad dinámica
solo pueden confirmarse en un nuevo intento autorizado.

Copiar el `stateHash` observado al comando definitivo. Ejecutar `--plan`
de nuevo para obtener **solo** su huella actualizada y solicitar consentimiento
de retiro. Las demás huellas y la sesión se reutilizan.

```bash
node "$TERMS_TOOL" --plan "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
export ALDANTE_APPROVED_FIN02_COMMAND='<commandHash definitivo autorizado para retiro>'
ALDANTE_AUTHORIZE_FIN02_TERMS=fullhouse-staging:retire \
  node "$TERMS_TOOL" --retire "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
unset ALDANTE_FIN02_CATALOG_CREDENTIAL
```

El retiro repite los controles 7/7 y el inventario justo antes de la transacción.
Mantener finanzas cerradas y evitar operaciones concurrentes en Stripe durante
esa comprobación. Esperar `rejected-checkout-retired` y guardar `receiptHash`. Ante acuse
incierto, autorizar lectura del recibo con la **misma** huella definitiva y
archivo. Esta llamada utiliza solo Firestore en modo lectura.

```bash
ALDANTE_AUTHORIZE_FIN02_TERMS=fullhouse-staging:receipt \
  node "$TERMS_TOOL" --receipt "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND"
unset ALDANTE_APPROVED_FIN02_PLAN ALDANTE_APPROVED_FIN02_TOOL \
  ALDANTE_APPROVED_FIN02_COMMAND ALDANTE_APPROVED_FIN02_DASHBOARD
```

Exigir `receiptConfirmed:true` y `originalOperationRetired:true`. Un recibo
ausente deja la operación en revisión. Con la ventana todavía vigente,
retomar gestión y luego Checkout con aprobaciones separadas desde el
checkout del plan desplegado, siguiendo [los pasos de apertura y pago
Sandbox](COMMERCIAL_FIN02_CHECKOUT_ENDIVE.md#secuencia-operativa-preparada-para-fin-02).
Saltar toda preparación y despliegue de Functions de esa guía. Para el nuevo
intento, conservar el perfil y la exportación anteriores, y usar la misma
cuenta en otro perfil de prueba para evitar recuperar el ID retirado.
Registrar el pago, factura, webhook y Premium en el servidor y comprobar que
FIN-2 sigue en Gratis antes de ejecutar el cierre autorizado.
