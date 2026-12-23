# Aldante · FIN-02, Checkout Endive y recuperación del 400

El propietario reportó que Stripe Sandbox rechazó `POST /v1/checkout/sessions`
con HTTP 400 al recibir `payment_method_types` en API `2026-11-18.endive`.
También reportó que el resultado quedó asociado al intento idempotente.
Esta PR conserva esa evidencia. El 400 de Stripe se reproduce localmente
con el SDK y un transporte simulado, sin solicitudes autenticadas.

## Alcance de la corrección

Checkout envía `allowed_payment_method_types: ['card']`. Ese campo filtra
los métodos dinámicamente elegibles. La respuesta del proveedor tiene que
acreditar `payment_method_types: ['card']` antes de entregar un enlace o
reutilizar una sesión. Si Stripe devuelve además una lista explícita de métodos
permitidos, también debe ser exactamente tarjeta. Un filtro aceptado por la API
sin tarjeta efectiva, una respuesta incompleta o un método adicional detienen
el flujo. La comprobación de factura, intento y cargo de tarjeta se conserva
antes de otorgar Premium.

Las operaciones nuevas guardan el contrato del cuerpo enviado antes del POST.
Un pendiente sin esa marca puede corresponder a una solicitud anterior;
se bloquea antes de consultar Stripe tanto con el ID previo como con otro.
Para una solicitud del contrato actual, una pérdida de acuse sigue ligada al
mismo ID y cuerpo dentro de la ventana idempotente. Un HTTP 400 recibido se
marca para revisión si puede confirmarse esa escritura. Si falla la escritura
del marcador, conservar el resultado como incierto. No intentar de nuevo para
comprobar si quedó almacenado. El SDK sigue con cero reintentos de red.

## Revisión de compatibilidad

Revisados el changelog, los recursos y los tipos del SDK 23.3.0 instalado
para `2026-11-18.endive`, así como sus llamadas en el adaptador, la firma
del webhook y las herramientas de inspección fiscal. La documentación pública
de Stripe devolvió HTTP 403 del túnel durante esta revisión.

| Superficie | Resultado de la revisión local |
| --- | --- |
| Checkout | El SDK elimina `payment_method_types` de los parámetros de creación y conserva ese campo en el objeto de respuesta. La nueva lista de creación se serializa con el SDK real en el test sin red. |
| PaymentIntent y SetupIntent | Endive también retira el campo anterior de determinadas mutaciones de estos recursos. Aldante solo consulta PaymentIntent y no llama a SetupIntent. |
| Portal, clientes, catálogo y métodos | Se conservan el acceso v1 compatible del SDK y los parámetros vigentes de creación de cliente y Portal. Las lecturas y las comprobaciones de cuenta, modo, precio y configuración permanecen estrictas. |
| Suscripción, períodos, facturas y reembolsos | Se mantienen períodos por ítem, vínculos de factura mediante `parent.subscription_details`, líneas mediante `pricing.price_details` e InvoicePayments para localizar el cargo. El adaptador no envía parámetros de actualización o reanudación de suscripciones ni de creación de facturas. El cambio de tipo de `card.mandate` no afecta al método de tarjeta comprobado, que usa `payment_method_details.type`. |
| Webhook | Se conserva la verificación de firma sobre el cuerpo original y la versión exacta del evento. La revisión no acredita la entrega de eventos ni su versión efectiva en Sandbox. |

La revisión no identificó otro cambio obligatorio en las llamadas ejercitadas.
La confirmación del catálogo, Portal, métodos efectivos y ciclo de pago con
credenciales Sandbox sigue siendo una aceptación independiente.

## Conciliar FIN-02 antes de otro intento

1. Preservar el comando durable del navegador, su recibo y el estado del
   candidato en Firestore. Registrar por canal privado el ID original, la UID,
   el cliente Stripe vinculado, el instante, el Request ID del 400 y, si está
   disponible, la clave que figura en Workbench. El servidor deriva la clave como
   `checkout_` seguido del SHA-256 de `binding + ':' + operationId`.
   Preservar los planes, recibos, respuestas y hashes de FIN-02. Mantener
   Checkout cerrado durante la conciliación. No reenviar el POST para comprobar
   si el 400 está cacheado o si la clave expiró.
2. Con autorización independiente de lectura, cotejar Workbench en la misma
   cuenta Sandbox, método, ruta, versión, clave y resultado. Revisar el
   historial de solicitudes de esa clave y el inventario completo del cliente
   alrededor del intento: sesiones abiertas, completadas o expiradas,
   suscripciones, facturas, pagos y eventos relacionados. Verificar el vínculo
   y el modo de los objetos y contrastarlos con operaciones y recibos de
   Aldante. Un 400 aislado, una página incompleta o una ausencia por permisos
   insuficientes no bastan para declarar que el intento no tuvo efecto.
3. Si existe una sesión o movimiento, conservar el mismo ID y revisar su
   procedencia. Una sesión atribuible debe comprobarse por lectura, con
   cliente, modo, precio, moneda, estado y método efectivo coherentes.
   No crear otra. Si hubo un pago, conciliar mediante los mecanismos
   autorizados y el cálculo de derechos ya existente. Ante divergencia
   o evidencia incompleta, conservar el bloqueo y escalar la revisión.
4. Solo tras demostrar rechazo sin efecto, aprobar una conciliación
   administrativa específica que retire ese pendiente como fallido sin
   borrar la historia. La herramienta liga atómicamente UID,
   cuenta Stripe, ID, huellas del candidato y de la evidencia, y estado
   esperado. Exigir ausencia de sesión, turno activo, candidato sustituto o
   cambios de derechos. Archivar el resultado y su recibo, impedir el
   reuso del ID original y liberar únicamente el pendiente conciliado.
   Después de verificar el recibo, conservar la exportación y el perfil original.
   Podrá usarse otro perfil con la misma cuenta para un intento autorizado.
5. Cualquier nuevo intento requiere consentimiento propio, nuevo ID,
   nueva autorización de la release y una ventana vigente. No trasladar
   consentimientos ni volver a usar la clave del 400 con un cuerpo cambiado.
   Si FIN-02 venció, limitar este procedimiento a la inspección y al cierre.
   No cambiar fechas, resetear cuotas ni recrear las cuentas para continuar.

## Preparar la actualización

Revisar esta PR y registrar el SHA de la corrección. Cambiaron fuentes protegidas
y bytes financieros empaquetados. Conservar intactos los planes y releases
anteriores y preparar, solo cuando se autorice, candidatos nuevos en otras
rutas desde el commit integrado. Si el propietario decide usar el tiempo
restante de FIN-02, conservar exactamente su alcance, cuentas, inicio y fin.
Verificar las nuevas huellas y obtener sus autorizaciones independientes.
La corrección del adaptador forma parte de los dos artefactos financieros.
En una actualización autorizada, verificar ambos 7/7 y mantener Checkout
cerrado hasta conciliar el pendiente y aprobar cualquier intento nuevo.
Para reversión, usar el procedimiento cerrado con su propio consentimiento.

La prueba real posterior debe confirmar el método retornado, el enlace Sandbox,
el recibo, los derechos derivados del servidor y el aislamiento de la otra
cuenta. Esta entrega no despliega ni consulta Stripe o Firebase de forma operativa.

## Secuencia operativa preparada para FIN-02

Este bloque queda para el operador tras revisión y las autorizaciones que
correspondan. Si la ventana original expiró, detenerse. El ejecutor admite
inspección posterior y el cierre conserva su vía habitual. No se autoriza
reanudar FIN-02, alargar su ventana ni iniciar otro ensayo por esta guía.
Usar los mismos UID, cliente Stripe y versiones numéricas de los secretos.
Si una clave original se revocó o su versión se deshabilitó, detenerse y
comunicarlo. El procedimiento no la sustituye ni la rehabilita.

**1. Preparar y cerrar.** En el commit integrado revisado, conservar el plan,
configuración y selección originales. Si corresponde, renovar únicamente las
aprobaciones técnicas de las mismas páginas v3 que están ligadas a las fuentes.
Un cambio de contenido o de configuración bloquea la continuidad. Usar una
carpeta privada nueva fuera de Git:

```bash
nvm use 22.23.5
umask 077
read -r -p 'Plan FIN-02 original conservado: ' FIN_ORIGINAL
read -r -p 'Configuración FIN-02 original: ' FIN_CONFIG
read -r -p 'Selección privada v3 del candidato corregido: ' FIN_SELECTION
read -r -p 'Carpeta privada nueva para la corrección: ' FIN_DIR
FIN_OPS=scripts/financial-staging-ops.cjs
FIN_PATCH="$FIN_DIR/plan.private.json"
node "$FIN_OPS" --plan --config "$FIN_CONFIG" --selection "$FIN_SELECTION" --out "$FIN_DIR"
node "$FIN_OPS" --verify-saved --saved-plan "$FIN_PATCH" --config "$FIN_CONFIG" \
  --selection "$FIN_SELECTION" --original-plan "$FIN_ORIGINAL"
```

Exigir `sameTrial:true`. Revisar los hashes completos de ambos planes y la
release corregida, sin copiar estos valores sobre aprobaciones previas.


**2. Revisar destinos y actualizar las dos Functions.** Los valores
`FIN_ORIGINAL_OK`, `FIN_PATCH_OK` y `FIN_RELEASE_OK` son las huellas aprobadas
por el propietario. Introducirlas explícitamente. Esta función de shell
agrupa rutas y forma las solicitudes de consentimiento por acción:

```bash
read -r -p 'Hash completo aprobado del plan original: ' FIN_ORIGINAL_OK
read -r -p 'Hash completo aprobado del plan corregido: ' FIN_PATCH_OK
read -r -p 'Hash completo aprobado de la release corregida: ' FIN_RELEASE_OK
fin_action() {
  local action="$1"
  shift
  env FULLHOUSE_AUTHORIZE_FINANCIAL="fullhouse-staging:$action" \
    FULLHOUSE_APPROVED_FINANCIAL_PLAN="$FIN_PATCH_OK" \
    FULLHOUSE_APPROVED_FINANCIAL_ORIGINAL_PLAN="$FIN_ORIGINAL_OK" \
    node "$FIN_OPS" "--$action" --saved-plan "$FIN_PATCH" --config "$FIN_CONFIG" \
    --selection "$FIN_SELECTION" --original-plan "$FIN_ORIGINAL" "$@"
}
```

Con autorización de lectura, usar `fin_action inspect-controls`. Si los controles
siguen abiertos, preparar un comando `close` con un ID administrativo y el estado
actual observados. Ejecutar solo con su aprobación independiente:

```bash
fin_action inspect-controls
read -r -p 'Comando privado autorizado de cierre financiero: ' FIN_CLOSE
read -r -p 'Hash completo autorizado del comando de cierre: ' FIN_CLOSE_OK
FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_CLOSE_OK" fin_action close --command "$FIN_CLOSE"
```

Omitir el comando de cierre si ya está verificado. Deben quedar cerradas las
cuatro banderas y los dos accesos FIN. Confirmar que ha terminado el último
intento y que no hay turno activo. Dejar las dos sesiones de datos inactivas
durante la conciliación para evitar cambios de estado después de aprobar su huella. Recopilar la evidencia de Workbench con
finanzas cerradas. Conservar datos y mantener las admisiones externas cerradas.

Con consentimiento de lectura para cada destino:

```bash
fin_action describe-user
fin_action describe-webhook
```

Revisar y aprobar independientemente los dos `targetHash`, los despliegues
de cada función y el montaje de sus versiones de secretos ya existentes.
Exportar las aprobaciones solo para la llamada correspondiente:

```bash
read -r -p 'Destino billingV1 aprobado: ' FIN_USER_TARGET_OK
read -r -p 'Destino billingWebhookV1 aprobado: ' FIN_HOOK_TARGET_OK
FULLHOUSE_APPROVED_FINANCIAL_TARGET="$FIN_USER_TARGET_OK" \
FULLHOUSE_APPROVED_FINANCIAL_RELEASE="$FIN_RELEASE_OK" \
FULLHOUSE_AUTHORIZE_SECRET_MOUNTS="$FIN_RELEASE_OK" fin_action deploy-user &&
FULLHOUSE_APPROVED_FINANCIAL_TARGET="$FIN_HOOK_TARGET_OK" \
FULLHOUSE_APPROVED_FINANCIAL_RELEASE="$FIN_RELEASE_OK" \
FULLHOUSE_AUTHORIZE_SECRET_MOUNTS="$FIN_RELEASE_OK" fin_action deploy-webhook
```

Confirmar `verified:true` y siete controles verificados en cada resultado.
Si alguno queda incompleto o incierto, detenerse y usar las lecturas
`inspect-user` y `inspect-webhook` con sus autorizaciones antes de decidir.
No repetir despliegues automáticamente. Mantener finanzas cerradas.

**3. Inspeccionar y retirar el intento rechazado.** En un archivo privado
nuevo modo 600, preparar este comando con valores reales cotejados en
privado. El `inventoryHash` es SHA-256 de la evidencia privada completa.
`observedAtMs` es el instante real de la lectura en Unix milisegundos.
La declaración de inventario completo es del propietario. El ejecutor
valida su vínculo y sus huellas y no consulta a Stripe.

```json
{
  "action": "retire-rejected-checkout",
  "originalPlanHash": "<hash completo del plan FIN-02 original>",
  "uid": "<UID de ensayo propietario del intento>",
  "operationId": "<ID original del Checkout rechazado>",
  "expectedStateHash": "0000000000000000000000000000000000000000000000000000000000000000",
  "evidence": {
    "disposition": "sandbox-inventory-complete-no-effect",
    "httpStatus": 400,
    "parameter": "payment_method_types",
    "requestId": "<Request ID original de Stripe>",
    "customerId": "<cliente Stripe verificado>",
    "idempotencyKey": "<clave vinculada al ID original>",
    "stripeAccountId": "<cuenta Sandbox confirmada>",
    "inventoryHash": "<SHA-256 de la evidencia privada>",
    "observedAtMs": 0
  }
}
```

Calcular la huella canónica del comando sin imprimir sus valores:

```bash
read -r -p 'Ruta del comando privado de conciliación: ' FIN_COMMAND
fin_command_hash() {
  node -e 'const P=require("./scripts/financial-staging-plan.cjs"),G=require("./commercial/legal-publication.cjs"),L=require("./scripts/legal-publication-review.cjs");console.log(P.hash(P.canonical(G.privateJSON(L.privatePath(process.argv[1])))))' "$1"
}
fin_command_hash "$FIN_COMMAND"
read -r -p 'Hash aprobado para la lectura: ' FIN_READ_CMD_OK
FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_READ_CMD_OK" \
  fin_action inspect-checkout-recovery --command "$FIN_COMMAND"
```

Requerir `eligible:true`. Completar `expectedStateHash` con esa huella y
cotejar el nuevo hash del comando con el propietario. Mantener los archivos
y la evidencia de forma privada. Autorizar la escritura solo después de
obtener esa aprobación independiente:

```bash
fin_command_hash "$FIN_COMMAND"
read -r -p 'Hash del comando definitivo aprobado para retiro: ' FIN_RETIRE_CMD_OK
FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_RETIRE_CMD_OK" \
  fin_action retire-rejected-checkout --command "$FIN_COMMAND"
```

Esperado `rejected-checkout-retired` con `receiptHash`. La transacción solo
archiva el candidato en `billingAccounts/<uid>/checkoutRecoveries/<operationId>`
y libera el puntero a esa sesión pendiente. El documento de operación y su
consentimiento se conservan. Si no llega el acuse, consultar
`inspect-checkout-recovery` con nueva autorización de lectura y **el mismo
archivo definitivo**. Exigir `receiptConfirmed:true` y
`originalOperationRetired:true`. Si no hay recibo, dejar el resultado en
revisión. El servidor rechaza el ID retirado antes de llamar al proveedor.

**4. Retomar solo dentro de la ventana original.** Conservar la exportación
y el perfil que contiene el comando viejo. Después de confirmar el recibo,
usar un perfil de ensayo separado para evitar que el diario del navegador
vuelva a proponer el ID retirado. Acceder con la misma cuenta. Verificar desde
la otra cuenta que los datos y derechos siguen aislados. Usar los comandos
normales con el plan corregido, estado observado, nuevo consentimiento
independiente por acción y hash completo de cada comando:

```bash
fin_action inspect-controls
read -r -p 'Comando privado aprobado para gestión: ' FIN_MANAGE
read -r -p 'Hash completo aprobado para gestión: ' FIN_MANAGE_OK
FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_MANAGE_OK" fin_action open-management --command "$FIN_MANAGE"
fin_action inspect-controls
read -r -p 'Comando privado aprobado para Checkout: ' FIN_CHECKOUT
read -r -p 'Hash completo aprobado para Checkout: ' FIN_CHECKOUT_OK
FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_CHECKOUT_OK" fin_action open-checkout --command "$FIN_CHECKOUT"
```

Gestión abre también webhooks y los dos accesos financieros. Las aperturas
repiten la verificación 7/7 de ambas funciones. Solo entonces autorizar un
intento nuevo desde la interfaz con un nuevo consentimiento y un ID nuevo
para ese intento. Mantener preparados `close`, las recuperaciones cerradas
y la retirada posterior de permisos bajo sus consentimientos propios.
