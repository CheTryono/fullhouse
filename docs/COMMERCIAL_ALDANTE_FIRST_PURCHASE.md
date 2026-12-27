# Aldante · primera compra segura y ensayo FIRST-01

## Base y aceptación comunicada

PR #80 se fusionó en `61f86b4ab3cf6c626a37402dfccc690b201b2427`. El propietario
confirmó 5/5 pruebas de Firestore Emulator sobre el commit publicado
`5bec6f87750b057d3ccbaf33a99de7edb04400cb`, Node 22.23.5, npm 10.9.9,
Firebase CLI 15.38.1, Java 21 y salida 0. Esa evidencia corresponde a PR #80.
REN-01 y FIN-02 siguen definitivamente retirados. Codex no repitió sus
operaciones ni accedió a sus archivos privados.

## Alternativas en Stripe Endive

| Alternativa | Corte del backend y riesgo de cobro | Consentimiento, método, Portal y recuperación |
| --- | --- | --- |
| A. Checkout suscripción, pausa posterior | Stripe puede crear una suscripción capaz de renovar antes de que llegue la pausa. Una caída antes, durante o después de Checkout deja esa carrera. REN-01 acreditó borradores después de la pausa y el pago de una factura retenida. | Conserva la experiencia original, Portal y facturas recurrentes. El aviso y el control de emisión siguen expuestos al intervalo inicial. Operaciones repetidas exigen verificar sesión y suscripción originales. Sigue bloqueada. |
| B. Checkout pago individual, preparación posterior | Antes y durante Checkout solo existe el pago inicial solicitado por el usuario. Si cae el backend después, la sesión no deja una suscripción autónoma. Preparar una recurrencia más adelante abre un problema independiente. | Checkout puede autenticar el pago inicial. `setup_future_usage:off_session` permite preparar el método con autorización específica. El cargo inicial concede un período exacto tras reconciliación. Portal no tendría una suscripción que cancelar por esta compra. |
| C. Suscripción directa manual | `collection_method:send_invoice` y `days_until_due` están disponibles al crear la suscripción. `auto_advance:false` es un control de factura. No se ha acreditado la conducta de la primera factura que Stripe genera, ni que el modo manual excluya cualquier cobro. | Cambiaría el flujo a pago periódico por factura y requiere aprobación del vencimiento y consentimiento. Portal y SCA deben probarse. Conserva entidades compatibles con el motor pausado si alguna configuración llega a acreditarse. |
| D. Subscription Schedules | Los tipos admiten `collection_method` en fases y ajustes de factura. No exponen `pause_collection` en la fase. Si una fase activa cobro automático, Stripe puede activarla sin que Aldante esté disponible. | Añade estados, transiciones y efectos sobre Portal, cancelación y prorrateo. Mantener bloqueado hasta acreditar el estado de cada fase y su factura. |
| E. Facturación individual por ciclo | Mientras no exista suscripción ni otro programador Stripe capaz de cobrar, el backend caído no genera un nuevo pedido. Una factura o intento ya emitidos requieren control y conciliación propios. | Permite evaluar cobro off-session después de aviso y mandato; si se requiere autenticación, recuperar con intervención del usuario y mismo intento. Requiere controles de emisión, idempotencia, CFDI y Portal alternativo. |

El SDK instalado es Stripe 23.3.0 con API `2026-11-18.endive`. El fixture
TypeScript comprueba los parámetros de Checkout, alta, factura y Schedules.
La consulta web directa a Stripe falló (HTTP 000, curl 56). No se confirmó
el comportamiento de Stripe en esta PR.
[Checkout](https://docs.stripe.com/api/checkout/sessions/create?api-version=2026-11-18.endive) ·
[Subscription Schedules](https://docs.stripe.com/api/subscription_schedules/create?api-version=2026-11-18.endive) ·
[Preparar pagos futuros](https://docs.stripe.com/payments/setup-intents)

## Candidata seleccionada

**B para la primera compra y evaluación posterior de E.** Checkout en
`mode:payment` usa un precio independiente de pago único por 99 MXN, con
factura y tarjeta. No crea suscripción y no configura un programa de cobros.
La experiencia de futuros cargos automáticos es una propuesta condicionada
a aviso, consentimiento independiente, reglas de autenticación y aceptación
externa. Mantener manual como alternativa, sin adoptarla unilateralmente.

- La orden firmada fija proyecto, cuenta, Customer, UID, producto, precio,
  versión legal, ventana y período exacto. La conservación de la tarjeta
  requiere opción explícita y huella adicional de consentimiento. Ningún
  método se considera mandato por el hecho de estar guardado.
- Reservar antes de abrir Checkout y recuperar por el mismo ID de operación
  y metadata. Conectar factura, Invoice Payment, intent y cargo por lectura.
  La ausencia de webhook no impide reconciliar. Intent en curso o falta de
  evidencia no crea acceso ni autoriza reintento. Un período pagado se
  acredita una vez y se conserva aunque falle la planificación posterior.
- Cancelar registra un veto antes de preparar recurrencia. Una sesión de
  pago ya abierta puede haberse completado. Expirarla exige una orden
  firmada de alcance exacto y conserva estado pendiente ante pérdida de
  respuesta. Si el pago ya ocurrió, conciliarlo y preservar el período
  adquirido. La firma de planificación posterior registra solo el próximo
  límite elegible, nunca ordena otro cobro del período comprado.
- `initialPaidPeriods` alimenta Mi cuenta mediante el servicio de
  membresía existente. Reembolso total o disputa perdida acreditados
  impiden mostrar Premium. Una disputa ambigua exige revisión. El motor
  protegido de PR #80 conserva sus reglas para facturas de suscripción
  retenidas. **La planificación nueva no lo llama ni crea una suscripción
  o factura real.** Las Functions cerradas tampoco exponen el flujo FIRST.
- Se mantiene la separación de avisos, scheduler, cancelación, recibos y
  acceso. El adaptador FIRST solo admite una configuración Sandbox exacta
  y clave restringida, con reintentos SDK deshabilitados. Permisos, proveedor
  de correo y scheduler permanecen sin configurar. No hay atomicidad Stripe
  más Firestore y toda escritura de resultado incierto conserva su bloqueo.

## FIRST-01 · ensayo externo mínimo futuro

Proponer **un Customer sintético**, **máximo un pago confirmado de 99 MXN**
y **un límite de ciclo simulado**. Usar Sandbox independiente y ventana
máxima propuesta de 48 horas reales, fijada y aprobada antes de operar.
Si el reloj no afecta Checkout de pago único, registrar esa limitación y
usar una ventana de observación acordada. No reutilizar REN-01 ni FIN-02.
Un caso negativo previo puede usar la misma cuenta y sesión sin pagar,
si se preserva su inventario y no se emite una segunda sesión sin resolución.

1. **Preparación:** aprobar identidad exacta Sandbox, versión Endive, precio
   único inclusivo, facturas, Customer, dos cláusulas de consentimiento y
   evidencia a conservar. Usar credencial restringida separada de
   observación y otra para la mutación concreta de Checkout. Autorizar por
   separado cualquier expiración de sesión. Revisar privilegios exactos en
   Dashboard y mantener claves fuera de repositorio y salida.
2. **Primer pago:** tras autorización independiente, reservar una orden
   privada. Abrir Checkout `mode:payment` con la clave original y verificar
   en Stripe que `subscription=null`. Probar autenticación reforzada
   cuando se requiera. Si no hay pago confirmado, no abrir otra sesión.
3. **Caída y recepción:** detener webhook, worker y scheduler inmediatamente
   tras creación. Completar el único pago autorizado desde Checkout. Recuperar
   por lectura y confirmar una factura, el Invoice Payment, el intent, un
   cargo y un único período de acceso. Repetir la lectura y reproducir eventos
   duplicados o atrasados en la aceptación sin duplicar efectos.
4. **Límite siguiente:** sin preparar nada, comprobar a través del inventario
   que no existe suscripción, schedule, nueva factura, nuevo PaymentIntent
   ni nuevo cargo. Capturar estados antes y después del límite simulado. La
   ausencia de un cargo durante la ventana complementa la comprobación de
   ausencia de recursos capaces de iniciarlo.
5. **Cancelación:** comprobar veto antes de abrir primera sesión y tras
   pago antes de planear recurrencia. Si se autorizó expiración y el pago
   ya se inició, readback antes de cualquier acción. Ningún cargo adicional
   ni reversión automática de un pago conciliado.
6. **Retirada:** con autorización propia, cerrar acceso y expirar solo
   sesiones abiertas exactas cuando proceda. Inventariar recursos y
   evidencia, preservar pago e historial y retirar credenciales y webhook
   experimentales. No destruir fuentes. Cerrar si aparecen otra sesión,
   factura, intento, suscripción o un estado ambiguo.

Aceptar FIRST-01 solo si se demuestra pago exacto aislado, recuperación sin
webhook, un período y ausencia de mecanismo recurrente autónomo. Esto no
acepta el futuro cargo individual off-session. El siguiente ensayo debe
acreditar aviso, autorización, SCA, reintentos, worker caído y revocación
antes de habilitar una renovación real.

## Revisión agrupada

- **Producto:** confirmar compra inicial autónoma, alcance y fechas del
  período, experiencia de cancelación y propuesta de renovación posterior.
  Portal no sustituye la baja de un catálogo de cargos individuales.
- **Consentimiento y privacidad:** textos versionados para compra, conservación
  de método, renovación, avisos y revocación. Aprobar contactos, retención,
  soporte y ARCO. No aprobar condiciones en nombre del propietario.
- **Facturación y fiscal:** validar clasificación, IVA, CFDI, facturas de
  un pago y próximos ciclos, identidad y domicilio. Definir devoluciones,
  disputas y manejo de SCA o de un pago tardío por separado.
- **Aceptación operativa:** aprobar FIRST-01, aceptar después el flujo
  recurrente, correo autenticado y observabilidad de discrepancias. Live,
  secretos, admisiones y publicación legal requieren autorizaciones propias.

Para revisión local usar el [emulador loopback](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local)
en `demo-aldante-live`. La suite ampliada espera **6/6** en el commit de PR
#81 y usa proveedores simulados. Conservar el candidato cerrado durante
la revisión y hasta que todas las aceptaciones estén aprobadas.
