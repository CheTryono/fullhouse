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
   borrar la historia. El cambio futuro debe ligar atómicamente UID,
   cuenta Stripe, ID, huellas del candidato y de la evidencia, y estado
   esperado. Exigir ausencia de sesión, turno activo, candidato sustituto o
   cambios de derechos. Archivar el resultado y su recibo, impedir el
   reuso del ID original y liberar únicamente el pendiente conciliado.
   Después de verificar el recibo, retirar solo su comando durable local,
   conservando la exportación original. Esta PR mantiene el bloqueo y no
   incluye una operación para liberar o editar el candidato real.
5. Cualquier nuevo intento requiere consentimiento propio, nuevo ID,
   nueva autorización de la release y una ventana vigente. No trasladar
   consentimientos ni volver a usar la clave del 400 con un cuerpo cambiado.
   Si FIN-02 venció, limitar este procedimiento a conciliación y cierre.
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
