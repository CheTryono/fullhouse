# Aldante · aceptación de renovaciones antes de abrir Live

## Punto de partida

El propietario confirmó **3/3 pruebas de Firestore Emulator** en Cloud Shell
sobre PR #78, commit `f822b5207681991773fef8628d8f81ee09445113`. Node 22.23.5,
npm 10.9.9, instalación limpia de 206 paquetes, cero vulnerabilidades reportadas
por npm y salida 0. La fusión fue `ac27a1b2a48a3d334a393397fbf862c0375da1c9`.
Ese resultado corresponde a ese commit. FIN-02 permanece retirado.

## Preferencia y garantía por demostrar

Mantener la propuesta de **$99 MXN mensuales con renovación automática**, aviso
objetivo de siete días naturales y mínimo operativo de cinco en Ciudad de
México. La facturación manual sigue siendo una alternativa con aprobación
comercial separada. La PR no elige otra experiencia de pago.

| Opción | Contrato local contrastado con SDK Endive 23.3.0 | Garantía pendiente del proveedor |
| --- | --- | --- |
| Pausa persistente `keep_as_draft` | `pause_collection` está en actualización de suscripción y admite `resumes_at`; omitirlo en la solicitud de pausa y exigir `null` al releer. No es parámetro de creación. | La brecha entre primera compra y pausa, facturas anteriores y reintentos en curso requieren comprobación. El cambio de pausa no demuestra efectos sobre facturas anteriores. Mantener barrera antes de permitir una renovación. |
| Liberación de una única factura en borrador | `auto_advance:false` pertenece a factura. La prueba local exige que el borrador esté retenido, sin fecha programada ni Invoice Payments asociados. Una reserva firmada solo registra revisión. | Probar que la factura nace retenida con el worker apagado y que se puede liberar una única factura sin reanudar toda la suscripción. Determinar si finalización, pago de factura o Portal pueden saltar la retención. |
| `void` o `mark_uncollectible` | Son comportamientos distintos de pausa en el SDK. | Pueden cambiar recuperación de ingresos, documentos y experiencia. No seleccionados. |
| Facturación manual | `send_invoice` en alta directa. Checkout no admite el campo en `subscription_data`. | Validar primera factura, renovaciones, envío automático, avance y experiencia de pago. Requiere decisión comercial y consentimiento nuevos. |

Aldante verifica alcance, aviso, firma, concurrencia y recibos. Stripe debe
demostrar que no existe un camino automático al cargo cuando el backend esté
totalmente detenido. La preparación de parámetros no hace peticiones. La
documentación oficial no respondió desde el entorno de Codex (HTTP 000 y
`curl` 56). El SDK fijado se contrastó mediante tipos positivos y negativos.
El operador debe cotejar las referencias antes de autorizar el ensayo.
[Pausa](https://docs.stripe.com/billing/subscriptions/pause-payment) ·
[Actualización Endive](https://docs.stripe.com/api/subscriptions/update?api-version=2026-11-18.endive) ·
[Facturas](https://docs.stripe.com/api/invoices/update?api-version=2026-11-18.endive) ·
[Test Clocks](https://docs.stripe.com/billing/testing/test-clocks)

## Ensayo Sandbox independiente

Identificador propuesto **REN-01**. La primera autorización aprueba su
identidad y límites, sin reutilizar FIN-02. Preparar una ficha privada con
cuenta Stripe de Sandbox separada, proyecto y orígenes sintéticos, duración
máxima de 48 horas reales, dos cuentas Q/R y hasta dos ciclos mensuales
simulados. Conservar un catálogo exclusivo (producto, precio recurrente MXN
9900), Portal restringido, webhook temporal y cuenta de servicio de observación.
Usar tarjetas de prueba de Stripe y únicamente contenido ficticio.

1. **Inspección y creación por separado.** Comprobar en Dashboard el modo
   Sandbox y la identidad exacta antes de aprobar creación. Anotar IDs de
   producto, precio, Customers, Portal y webhook y evidencias sin datos
   personales. Fijar Endive en el webhook y en cada cliente. Una clave de
   inventario tiene solo lectura de Account, Products, Prices, Customers,
   Subscriptions, Invoices, Invoice Payments, PaymentIntents, Charges,
   Checkout Sessions, Disputes y Refunds según la evidencia necesaria.
   Usar identidades de escritura temporales separadas para recursos, pausa,
   facturas y Test Clocks. Confirmar los nombres y alcance de los permisos en
   Dashboard. No usar claves maestras ni guardar credenciales en Git.
2. **Relojes y cuentas.** Con autorización específica, crear dos Test Clocks
   y asociar cada Customer en su creación. SDK:
   `testHelpers.testClocks.create({frozen_time,name})`,
   `customers.create({test_clock})` y
   `testHelpers.testClocks.advance(id,{frozen_time})`. Esperar `ready`
   después de cada salto. Verificar por separado que Checkout acepta el
   Customer con reloj. Si lo rechaza, registrar esa incompatibilidad y
   separar la prueba de primera compra de la prueba de renovación de API.
   El tiempo del reloj no sustituye marcas de transporte de correo ni
   extiende autorizaciones reales.
3. **Abrir solo el ensayo.** Con aprobación distinta para primer pago
   sintético, configurar recibos y verificación Auth/App Check, habilitar
   únicamente Q/R y guardar un inventario de cuentas protegidas. Roles de
   webhook solo lectura Stripe, firma de webhook separada. Las mutaciones
   para Checkout, pausa o factura exigen aprobaciones por etapa y una
   protección y revisión del ID original. Mantener otras admisiones cerradas.
4. **Ejecutar y registrar la matriz siguiente.** Hacer un cambio a la vez.
   Si hay ambigüedad, detener nuevas acciones y leer por los IDs existentes.
   No recrear claves de operación o pedidos financieros para repetir un
   resultado perdido. Conservar evidencia de fuente, versión, momento,
   cuenta, código de salida, recibos y conciliación.
5. **Retirar con autorización específica.** Cerrar las entradas y preservar
   cancelación para clientes de ensayo cuando corresponda. Inventariar y
   conciliar sesiones, Customers, suscripciones, facturas, intents, cargos,
   disputas, recibos y alertas. Deshabilitar webhook, retirar acceso y revocar
   las claves temporales. Deshabilitar secretos y el disparador experimental.
   La retirada o terminación de recursos de ensayo requiere consentimiento
   propio. No borrar relojes sin revisar los efectos sobre sus recursos y
   preservación de evidencias. Publicar solo un resumen sanitizado del cierre.

| Prueba | Resultado exigido |
| --- | --- |
| Primera compra Q, R aislada | Consentimiento autenticado y pago canónico acreditado. Solo Q Premium. Verificar la brecha antes de la pausa, período y ausencia de otro cobro. |
| Aviso válido | Evidencia autenticada de entrega oportuna. Conservar borrador hasta autorizar la única liberación. Conciliar factura, intent y cargo una vez. |
| Ausente, tardío, rechazado o incierto | Mantener cero intentos adicionales. Recepción de webhook o aceptación Resend no habilitan pago. |
| Worker totalmente detenido | Detener scheduler, callback y administración. Avanzar reloj hasta la renovación y más allá del intervalo de retry. Leer en Stripe y verificar que no hubo cobro ni reintento. |
| Factura finalizada, intent previo o retry | Caso negativo controlado del Sandbox: detectar camino no retenido y suspender nuevas acciones. No presentar una pausa posterior como reversión del efecto. |
| Cancelación | Confirmar renovación cancelada, vigencia pagada intacta y acceso de R separado. Probar cierre de nuevas contrataciones con la vía de cancelación conservada. |
| Pérdida de acuse y desorden | Reconciliar el mismo ID con recibo y efecto canónico. Repetir la consulta y confirmar ausencia de POST sustituto, doble cargo o cobro retroactivo. |

## Aceptación de aplicación y correo

El candidato Planner usa el gestor auténtico de espacios por cuenta y su
iframe, Auth y App Check, más el panel financiero de PR #78. La variante
generada es cerrada y no contiene configuración Firebase. Mantiene espacios
locales por cuenta del Planner habitual. No concede sincronización cloud
nueva. El conector muestra confirmación del servidor y mantiene operaciones
en IndexedDB por proyecto, UID y acción. En aceptación futura probar acceso
válido, recarga, cuenta distinta, fallos de token, de IndexedDB y de red,
recuperación, móvil y navegación. No habilitar almacenamiento ni datos previos
por la mera conexión financiera.

La primera compra privada exige recibo previo de aceptación privada, miembro
sintético habilitado, consentimiento vigente y firma específica para el
proyecto, cuenta, operación y plazo. Consume una sola autorización y escribe
una reserva antes de usar el proveedor. La prueba local usa un proveedor
simulado. La fábrica Live no suministra un proveedor para esa vía. La futura
aceptación privada no requiere abrir admisiones públicas y su resultado por
sí solo no autoriza publicarlas ni concede Premium.

Para correo, aprobar en una operación separada remitente, dominio y buzón,
DNS, credencial limitada al envío y clave de verificación Svix, retención y
presupuesto. Probar aceptación, entrega con firma válida, firma inválida,
rebote, duplicado, contradicción y pérdida de acuse. El programador verifica
issuer, audiencia y principal, y escribe heartbeat. La monitorización debe
alertar por heartbeat ausente y trabajos vencidos o reclamados. Solo un fallo
de envío confirmado permite programar reintento bajo revisión exacta y dentro
de la ventana. Resend real y Cloud Scheduler siguen sin configurar.

## Infraestructura y decisiones para el propietario

| Decisión | Evidencia antes de aprobación |
| --- | --- |
| Renovación y primera compra | Modo preferido, comportamiento probado de Stripe en REN-01, consentimiento de la primera compra y renovación, tratamiento de demora o no entrega. Mantener pago manual como alternativa no adoptada. |
| Infraestructura e identidad | Proyecto comercial independiente, aplicación Auth/App Check, cuentas runtime aisladas, catálogo, secretos por versión, alcance de roles y cierre. Autorizaciones distintas para desplegar cerrado, aceptación privada y apertura pública. |
| Avisos y soporte | Remitente y dominio, presupuesto, contraste de entrega autenticada, scheduler, alertas y personal que atienda privacidad, incidencias y cancelaciones. |
| Fiscal e identidad pública | Validar clasificación, IVA, precio final de 99 MXN, CFDI, responsable y domicilio desde ficha privada. Ninguna de estas decisiones queda aprobada aquí. |
| Cinco documentos | Revisar en privado Términos y condiciones, Privacidad, Suscripciones y cancelación, Reembolsos y disputas, y Ayuda y soporte. Acordar ARCO, retención, baja inmediata, conservación del período, devoluciones, disputas y publicación de las versiones exactas. |

Para preparar el artefacto cerrado sin operar servicios:

```sh
work="$(mktemp -d)"
node scripts/build-aldante-live.cjs --out "$work/functions"
node scripts/build-aldante-live-planner.cjs --out "$work/planner"
```

Aplicar la [secuencia de inspección, rollback y permisos](COMMERCIAL_ALDANTE_LIVE_PRIVATE_ACCEPTANCE.md)
solo con autorización futura y proyecto exacto. Tras rollback verificar ambos
503, cero montajes, identidad de release y estado Stripe independiente del
código. Retirar montajes, callbacks y accesos temporales tras conciliar. Los
documentos exactos y datos privados permanecen fuera de Git.

El nuevo caso de Firestore cubre la compra privada y el reintento bajo
contención. Usar [la configuración loopback existente](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local):
se esperan 4/4 en el emulador sobre PR #79. No confundir ese resultado con
aceptación Stripe o Resend.

Orden de bloqueo: **aprobar REN-01 → demostrar garantía de Stripe →
aceptar correo y scheduler → probar sesión y compra privada real autorizada →
aprobar textos, impuestos y apertura**. El 1 de enero de 2027 sigue condicionado
a estos resultados.
