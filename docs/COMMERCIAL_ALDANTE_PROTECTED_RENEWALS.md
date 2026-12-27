# Aldante · renovaciones protegidas y cierre de REN-01

## Evidencia del propietario

El propietario acreditó, en Stripe Sandbox de Aldante REN-01 con
`2026-11-18.endive`, el producto Aldante Premium de 99 MXN mensuales y dos
Customers sintéticos Q y R en Test Clocks independientes. Checkout admitió
el Customer con reloj. La compra inicial de Q se concilió mediante
Subscription, Invoice, Invoice Payment, Payment Intent y Charge. R conservó
su inventario financiero vacío.

Tras el pago inicial se configuró `pause_collection.behavior=keep_as_draft`
sin `resumes_at`. La primera renovación nació como factura en borrador, con
`auto_advance=false`, sin finalización programada, intentos ni Invoice
Payments. Siguió retenida siete días simulados adicionales sin intervención
del backend. Se finalizó **esa factura** con `auto_advance=false`. La
finalización produjo un Invoice Payment abierto y un Payment Intent
`requires_confirmation`, sin cargo ni importe recibido. Su pago individual
reutilizó ese intent, se concilió un segundo cargo de 99 MXN y la pausa
persistió. La segunda renovación quedó retenida sin nuevos intents, Invoice
Payments ni cargos.

El propietario canceló mediante `cancel_at_period_end=true`. Stripe
devolvió simultáneamente `cancel_at` y esa bandera. Se preservaron la pausa,
las dos facturas pagadas y la retenida. En tiempo simulado, el último período
pagado terminó el **24 de febrero de 2027**. La suscripción siguió activa con
cancelación programada el **24 de marzo de 2027**. Aldante toma acceso del
período pagado acreditado, con independencia del estado activo o de esa fecha.

Q terminó con una suscripción, tres facturas, dos Payment Intents, dos cargos
y una sesión Checkout. R terminó sin movimientos. Total sintético de
**198 MXN**, cero cobros no autorizados detectados, cinco recibos
experimentales verificados y 319 JSON locales sometidos a integridad SHA-256.
La ventana se cerró y se conservaron los recursos históricos. El propietario
expiró cuatro credenciales temporales y confirmó su retirada mediante revisión
visual en Dashboard. La prueba HTTP 401 no se hizo porque los valores ya no
se conservaban. La clave estándar sigue disponible y su uso para REN-01 no
está autorizado. REN-01 y FIN-02 permanecen retirados.

Estos datos corresponden a la evidencia del propietario. Codex no accedió a
Cloud Shell privado, archivos de evidencia, IDs de proveedor ni credenciales,
y no repitió operaciones Stripe.

## Contrato del candidato

| Operación | Contrato revisado |
| --- | --- |
| Checkout Endive | Enviar `allowed_payment_method_types:['card']`. Verificar el método efectivo en la respuesta. Conservar la compatibilidad FIN-02. |
| Pausa | `keep_as_draft`, sin reanudación programada. El SDK ofrece esta opción en actualización de suscripción. Checkout no expone un parámetro para crear la suscripción ya pausada. |
| Finalización individual | `invoices.finalizeInvoice(invoiceId,{auto_advance:false},{idempotencyKey})`. La pausa global permanece activa. |
| Pago individual | `invoices.pay(invoiceId,{}, {idempotencyKey})` solo tras acreditar la identidad del Invoice Payment abierto y el intent preparatorio. El SDK declara `paid_out_of_band` opcional. Endive rechazó `false` en REN-01 y Aldante omite el campo. `true` registraría un pago fuera de Stripe y no debe usarse aquí. |
| Confirmación | Releer el mismo intent y verificar Invoice Payment pagado, importe, moneda, Customer y cargo de tarjeta. `requires_confirmation` sin cargo o importe recibido solo autoriza revisión de la siguiente fase. |
| Cancelación | Reconocer `cancel_at`, `cancel_at_period_end` o ambos. Conservar pausa, facturas y recibos. El candidato no liquida automáticamente un borrador retenido. |

Se contrastaron tipos del SDK Stripe 23.3.0 fijado en Endive, y pruebas locales
del contrato con proveedor simulado. El comportamiento externo acreditado
procede de REN-01. La consulta web directa a Stripe volvió sin respuesta HTTP
(código 56 de curl). Las referencias oficiales complementan la revisión futura.
[Checkout](https://docs.stripe.com/api/checkout/sessions/create?api-version=2026-11-18.endive) ·
[Finalización](https://docs.stripe.com/api/invoices/finalize?api-version=2026-11-18.endive) ·
[Pago](https://docs.stripe.com/api/invoices/pay?api-version=2026-11-18.endive) ·
[Invoice Payments](https://docs.stripe.com/api/invoice-payment?api-version=2026-11-18.endive)

## Motor y garantías

1. Resolver identidad, inventario acotado de facturas, período exacto, pausa,
   ausencia de cancelación, consentimiento y entrega verificable. Siete días
   naturales de objetivo y cinco como mínimo operativo provisional en Ciudad
   de México. Debe permanecer vigente el texto exacto del consentimiento.
2. Firmar y reservar **finalización** para la factura concreta. Guardar el
   recibo y estado pendiente antes de llamar al proveedor. Observar
   nuevamente Stripe y estado local antes del efecto.
3. Conciliar el intent preparatorio. Autorizar y reservar **pago** por
   separado, ligado al mismo intent. Si la respuesta se pierde, releer ese
   intent y su cargo. Las observaciones inciertas conservan la reserva. El
   motor no reemite un POST ni inventa otra clave.
4. La cancelación guarda un veto durable antes de solicitar el cambio remoto.
   Una autorización anterior puede quedar invalidada por ese veto. Una
   cancelación puede aún competir con un efecto ya enviado. Reconciliar
   canónicamente y conservar la evidencia. Stripe y Firestore carecen de
   atomicidad distribuida. El candidato no levanta el veto automáticamente.
5. Premium se deriva de facturas, cargos y períodos pagados. Si hay un
   borrador posterior, se puede consultar la factura ya acreditada y conservar
   el acceso hasta su verdadero fin. Una lectura ambigua no amplía la
   vigencia. Las devoluciones y disputas mantienen sus reglas de
   conciliación. Se conservan observaciones por factura, además del estado
   de cuenta. Mi cuenta diferencia cancelación, comprobación pendiente y
   membresía finalizada.

## Bloqueo desde la primera compra

REN-01 aplicó la pausa después del primer pago. Esto deja sin prueba la
protección atómica desde la creación. Una pausa inmediata desde webhook o
scheduler tiene una carrera antes de quedar observada. La variante manual
cambia el consentimiento y el flujo del usuario. Un primer período de cobro
único seguido de un alta separada podría reducir la exposición, pero exige
otro contrato comercial y acreditar la segunda alta. Ninguna alternativa se
adopta aquí. El motor está preparado con proveedor inyectado para pruebas,
y no hay ruta de pago de renovaciones conectada a las Functions. El
candidato exige evidencia externa y aprobación separada antes de habilitar
una primera compra real o reactivación.

## Aceptación de este commit

Regresiones en Node 22/24, tipos, compilación, artefacto cerrado y recorrido
Chromium de Mi cuenta. Las pruebas financieras simulan pausa, facturas e
intents. Para Firestore usar el [arranque local aislado](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local)
con su configuración temporal, `demo-aldante-live` y loopback. En este
commit se esperan **5/5** casos. El nuevo caso cubre la finalización
concurrente, la pérdida de acuse y la lectura canónica después de reiniciar
el motor. No usar Stripe, Resend ni Firebase remoto. Revisar el resultado
antes de fusionar el candidato cerrado.

Para el camino comercial, agrupar en una siguiente aceptación la protección
desde la creación, manejo de Checkout y confirmación de la primera vigencia.
La puesta en servicio requiere después aceptar pagos y avisos en entorno
aislado, decidir la operación ante carreras y reembolsos, aprobar textos,
validar IVA y CFDI y autorizar activaciones independientes. El 1 de enero de
2027 permanece condicionado a esos controles.
