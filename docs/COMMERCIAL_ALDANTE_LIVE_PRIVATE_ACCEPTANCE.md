# Aldante · integración comercial para aceptación privada

## Base y evidencia

PR #77 quedó fusionada en `b07f7b92b107febcdc33eee14e59e2ec85990a2c`.
El propietario confirmó **2/2** pruebas integradas de Firestore Emulator 1.22.0
sobre `26973a6c49c5737dbdb1cf69b6ac3011bbe130d6`, Node 22.23.5, cero fallos,
salida 0 y emulador detenido. Esta ejecución pertenece al propietario.
FIN-02 queda cerrado y retirado. La prueba local de PR #78 utiliza proveedores
simulados. El resultado de PR #77 sigue siendo evidencia del commit probado.

## Renovación preventiva

El modelo vigente sigue siendo Premium mensual de **$99 MXN**, como importe
final propuesto. Objetivo de siete días naturales en Ciudad de México y mínimo
operativo provisional de cinco. Aceptación del proveedor de correo no equivale
a entrega. Baja de renovación sin penalización, conservando Premium pagado.
Terminación inmediata y devoluciones conservan su proceso separado.

| Alternativa | Ventaja | Coste o limitación |
| --- | --- | --- |
| Suscripción de cobro automático y cancelación preventiva | Conserva el flujo esperado | Un trabajador caído o tardío puede dejar correr el cobro. Una cancelación observada no descarta factura finalizada, PaymentIntent o reintento en curso. Sigue bloqueada. |
| Factura de cobro manual con avance deshabilitado desde origen | Puede dejar el ciclo sin cobro automático mientras falte entrega | Podría requerir otra experiencia de pago, consentimiento, recordatorios y atención. Stripe debe demostrar el comportamiento exacto de creación y finalización en Endive. |
| Autorización explícita por ciclo tras el aviso | El cargo queda condicionado a una acción verificable antes del intento | Requiere rediseñar la autorización del ciclo y comprobar impacto en Checkout, Portal, autenticación adicional y continuidad. |

El candidato verifica una representación preventiva de factura **en borrador,
sin avance automático, sin intento y sin PaymentIntent** de $99 MXN. Una firma
por operación, la entrega acreditada y una reserva transaccional son necesarias
para marcarla para revisión. No se ejecuta ningún cobro con esa reserva.
Una factura abierta, finalizada, intentada o con intent debe entrar en
conciliación. Ante worker caído la garantía debe existir en Stripe de origen.
No hay liberación fuera de la ventana ni reactivación automática. No se ha
elegido una alternativa comercial. La fábrica Live devuelve 503 a Checkout
mientras la capacidad externa siga sin acreditar, incluso si se enciende el
control de datos por error.

## Avisos, cobros inciertos y Mi cuenta

- La recepción Resend autentica Svix sobre el cuerpo original. Puede registrar
  evidencia anterior al acuse. El operador solo recupera un envío incierto
  si existe correlación canónica con el ID de idempotencia. Si Resend o el
  registro de transporte no proporciona correlación suficiente, se conserva
  el reclamo. Un HTTP 2xx o una coincidencia de destinatario no bastan.
- La cola y el reclamo en Firestore se conservan. Los informes acotados muestran
  vencidos, reclamados e incidencias de entrega. Programar un disparador
  autenticado separado y alertar también si desaparece el heartbeat. No
  reencolar automáticamente envíos inciertos. La recuperación confirma antes
  el estado y opera sobre el intento original.
- Preparar remitente en dominio verificado, registros DNS del proveedor,
  credenciales separadas de envío y firma, HTTPS, auditoría del evento y
  pruebas de demora, rebote, pérdida de acuse y rotación. No enviar correos
  en esta entrega. Con 10–20 cuentas mensuales, planificar inicialmente
  decenas de envíos al mes más pruebas y reintentos. Confirmar precios y
  límites vigentes de Resend, dominio, Scheduler, Functions y logs antes de
  contratar. Medir operaciones por tick y retención de evidencia antes de
  fijar un presupuesto. No se verificaron tarifas del proveedor.
- El conector de Mi cuenta reutiliza el puerto de Auth del Planner y solicita
  App Check. Cancela peticiones al cambiar de sesión. Presenta únicamente el
  plan confirmado, fecha, vigencia o cancelación. Comprueba retornos HTTPS de
  Checkout y Portal y conserva el ID de operación en la sesión activa.
  La compilación cerrada y el Planner histórico siguen sin conexión Live.
  Falta el entrypoint comercial aprobado y validar continuidad del ID tras
  recarga para la aceptación de pagos.
- El operador puede recuperar una cancelación incierta mediante la lectura
  canónica del mismo Customer y suscripción, usando el ID original sin
  repetir la escritura. El retiro de un Checkout pagado requiere que la
  suscripción esté finalizada, inventario coherente sin efectos en curso y
  aprobación firmada del estado exacto. Conserva el recibo anterior y solo
  libera la reserva para que una nueva contratación tenga su propio ID.
  Las devoluciones y la terminación siguen gated por política, firma y rol
  separado. Conservar datos, recibos y evidencia de disputas.

## Preflight del entorno futuro

1. El propietario aprueba proyecto Firebase/GCP distinto de Staging, aplicación
   web, origen, catálogo Live, precio inclusivo, cuenta y configuración Portal.
   Verificar cuenta Customer y firma de webhook en cada ámbito. No reutilizar
   recursos de FIN-02.
2. Preparar identidades independientes de usuario, conciliación, renovación,
   liquidación y correo. La conciliación conserva solo lectura. Fijar
   versiones numéricas de secretos por responsabilidad y validar permisos
   mínimos por recurso, incluido acceso limitado de correo. Conservar
   secretos fuera del repo y registros. Verificar origen y App Check.
3. Antes de autorizar despliegue, fijar el proyecto manualmente y revisar los
   dos manifiestos cerrados. No apuntar a `fullhouse-staging`. El artefacto
   cerrado es también el objetivo de rollback, con 503 y sin secretos. El
   revertido del código no revoca cargos o eventos ya iniciados en Stripe.
4. Aceptación privada y apertura pública requieren firmas distintas. La
   aceptación verifica integración con cuentas sintéticas y métricas de
   aislamiento. Para abrir, exigir evidencia externa de prevención, envío
   autenticado, scheduler y cierre de emergencia. Mantener vía autenticada
   de cancelación aun con Checkout o admisiones cerradas.
5. Si el resultado es incierto, bloquear nuevos intentos, preservar ID,
   ver inventarios de Stripe por referencia exacta antes de resolver,
   observar factura e intent en curso, revisar vencidos y reclamos en
   Firestore. Autorizar por separado cualquier medida Stripe, revocación o
   restauración. No volver a solicitar un cobro para comprobar el estado.

### Verificación local reproducible

```sh
node --test tests/aldante-live*.test.cjs tests/aldante-launch-readiness.test.cjs
npm run check
node_modules/.bin/tsc --noEmit --strict --target es2022 --moduleResolution bundler --module esnext --skipLibCheck commercial/live/planner-account.ts
candidate="$(mktemp -d)/functions"
node scripts/build-aldante-live.cjs --out "$candidate"
```

Con el artefacto revisado y solo bajo autorización futura, la inspección tras
un despliegue cerrado deberá comparar proyecto, nombre, región, cuenta de
servicio, artefacto y montajes cero por cada función:

```sh
gcloud functions describe aldanteBillingLiveV1 --gen2 --region us-central1 --project "$ALDANTE_LIVE_PROJECT"
gcloud functions describe aldanteBillingLiveWebhookV1 --gen2 --region us-central1 --project "$ALDANTE_LIVE_PROJECT"
```

La preparación de un despliegue cerrado futuro debe fijar el ZIP o directorio
revisado por huella, el repositorio Docker y el bucket de fuentes privados.
Usar un ejecutor de build dedicado, una identidad runtime distinta por función
y transporte privado. Ejemplo para revisión, tras aprobación independiente
del artefacto, del operador y del proyecto:

```sh
gcloud functions deploy aldanteBillingLiveV1 --gen2 --region us-central1 \
  --project "$ALDANTE_LIVE_PROJECT" --runtime nodejs22 --entry-point aldanteBillingLiveV1 \
  --source "$ALDANTE_CLOSED_ARTIFACT" --service-account "$ALDANTE_LIVE_USER_ACCOUNT" \
  --build-service-account "$ALDANTE_LIVE_BUILDER" --docker-repository "$ALDANTE_LIVE_DOCKER" \
  --stage-bucket "$ALDANTE_LIVE_SOURCE_BUCKET" --no-allow-unauthenticated \
  --min-instances 0 --max-instances 1 --memory 256MiB --timeout 30s --concurrency 1
```

Para el webhook cerrado, preparar una autorización distinta con función y
entry point `aldanteBillingLiveWebhookV1` y su cuenta runtime. Inspeccionar
cada resultado antes de continuar. Una operación incierta se concilia
por lectura antes de repetirla. La revisión seca no crea recursos y este
comando no fue ejecutado ni aceptado contra Google Cloud.

No ejecutar comandos operativos en esta revisión. Para probar nuevamente
Firestore, usar [el comando loopback de PR #77](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local).
La evidencia externa de Stripe deberá venir de un ensayo posterior e
independiente, con factura en borrador y finalizada, intent en curso, retry,
worker caído, resultados inciertos y baja de renovación.

## Decisiones que siguen pendientes

- **Producto y Stripe:** elegir mecanismo de renovación, autorizar los efectos
  en consentimiento y Portal y aprobar recuperación y cierre de emergencia.
- **Correo y operación:** aprobar proveedor, remitente, dominio, responsable,
  retención y objetivos de alertas. Acreditar firma y correlación de entrega.
- **Jurídico, fiscal y soporte:** validar IVA, CFDI, identidad y domicilio
  desde ficha privada existente, procedimiento ARCO y tratamiento de baja,
  devoluciones, disputas e incidencias. Revisar los cinco textos exactos antes
  de cualquier publicación. No incorporar datos personales al repo.

El 1 de enero de 2027 es una fecha objetivo condicionada a estas barreras.

## Evaluación provisional de facturación manual

El propietario eligió evaluar primero esta modalidad como decisión de
ingeniería. Sigue pendiente una decisión comercial y de consentimiento.
La propuesta incluye la contratación inicial y todos los ciclos posteriores.

### Contrato de Endive

El SDK instalado y bloqueado es Stripe 23.3.0 con
`ApiVersion = 2026-11-18.endive`. Compilar
`tests/aldante-manual-invoicing-types.ts` verifica los siguientes límites:

| Recurso | Campos verificados en el SDK | Implicación |
| --- | --- | --- |
| Suscripción directa, creación | `collection_method: send_invoice`, `days_until_due`, `billing_mode.type: flexible` | No admite `auto_advance`. Puede constar activa aun si su primera factura no está pagada. El estado activo no concede Premium por sí solo. |
| Checkout, `subscription_data` | Admite `billing_mode`. Los tipos rechazan `collection_method` y `auto_advance`. | No usar Checkout actual para afirmar que nace una suscripción manual. La primera alta debe probarse por una ruta distinta antes de elegirla. |
| Factura, creación o modificación | `auto_advance:false`, `collection_method:send_invoice`. La creación permite `days_until_due`. Existe `automatically_finalizes_at`. | Una factura creada explícitamente con estos controles no demuestra la configuración de las generadas por una suscripción. Verificar el objeto que efectivamente nace y ausencia de finalización programada. |
| Finalización de factura | `auto_advance:false` es un parámetro de la acción de finalización. | Finalizada y en borrador son estados diferentes. Desactivar avance después no revierte intentos ya iniciados. |
| Invoice Payments | Inventario por `invoice`, con paginación | Comprobar asociaciones e intents canónicos. Si el inventario está incompleto o tiene entradas, mantener revisión. |

En este entorno la consulta HTTP a las páginas oficiales no se completó
(`curl` devolvió código 56 y HTTP 000). Las firmas y comentarios del SDK
instalado respaldan la comprobación de tipos. La revisión directa de la
documentación versionada y la prueba del comportamiento de API quedan para
la aceptación independiente. [Suscripciones](https://docs.stripe.com/api/subscriptions/create?api-version=2026-11-18.endive) ·
[Facturas](https://docs.stripe.com/api/invoices/create?api-version=2026-11-18.endive) ·
[Finalización](https://docs.stripe.com/api/invoices/finalize?api-version=2026-11-18.endive) ·
[Checkout](https://docs.stripe.com/api/checkout/sessions/create?api-version=2026-11-18.endive)

`manual-invoicing.cjs` construye datos para el ensayo y comprueba una
observación Sandbox de borrador manual, sin finalización programada, intentos
ni Invoice Payments asociados. No llama a Stripe. La posibilidad de establecer
ese invariante **desde el nacimiento de cada factura** es un criterio de
aceptación. Detener una factura en un webhook después de su creación dejaría
una carrera y no es prueba de protección.

### Matriz de aceptación externa futura

Usar recursos sintéticos y una autorización separada. Preservar cuenta, IDs,
versión y tiempos de eventos. Registrar IDs y estados sanitizados, sin datos
de pago ni contenido de usuarios.

| Caso | Evidencia exigida y condición de parada |
| --- | --- |
| Primera alta sin autorización de cobro | Crear suscripción manual de prueba. Inspeccionar primera factura, avance, programación y pagos incluso antes de arrancar cualquier worker. Sin intento ni Premium hasta pago canónico. Si la factura se envía o finaliza fuera del flujo aprobado, detener el ensayo. |
| Renovación siguiente, worker apagado | Atravesar el cambio de período con worker y callbacks fuera de servicio. Demostrar que no aparecen reintentos ni cobros en Stripe ni se confirma un nuevo período pagado. Cualquier avance no previsto bloquea adopción. |
| Borrador con y sin entrega acreditada | Conservar estado y probar duplicados, rebote y entrega tardía. Solo la entrega oportuna puede permitir una revisión firmada. Aceptación de Resend por sí sola carece de efecto. |
| Factura finalizada, PaymentIntent existente o reintento programado | Inventariar factura, Invoice Payments, intent, cargos y reintentos. El candidato debe bloquear toda liberación automática. Una bandera local o un update de factura posterior no acreditan que el cobro se detuvo. |
| Resultado incierto | Simular pérdida de acuse, reinicio y observaciones contradictorias. Volver a leer por el ID original. Ningún POST sustituto, pago retroactivo, reactivación ni cierre de recibo por ausencia de evidencia. |
| Acción posterior expresamente autorizada | Verificar cuenta, importe, ventana, evidencia, consentimiento y que la forma exacta de cobro coincida con la decisión comercial. Comparar la relación factura/intent/cargo y conceder un único período confirmado. El candidato actual solo reserva para revisión. |

El pago manual implicaría que el cliente abre la factura y paga en cada
período. Hay que definir fecha de vencimiento, mensajes, impago, interrupción
y recuperación de Premium y reflejarlos antes de aceptar el consentimiento.
Para conservar la renovación automática original, evaluar una autorización
Stripe que permita iniciar el cobro **solo después** de la entrega y de las
condiciones aprobadas, con autenticación adicional cuando proceda y garantías
contra carreras y reintentos. No hay aceptación técnica ni comercial de esa
opción. Live queda cerrado.

### Durabilidad y conciliación

Mi cuenta reserva el ID en IndexedDB antes de enviar, con una transacción
por proyecto, UID y acción. Checkout conserva además la huella legal que
acompaña la operación. Cambiar de sesión aborta la llamada y no transfiere
el ID. El registro no guarda tokens ni URLs de Stripe. Un Checkout conserva
su ID tras navegar y se retira cuando existe resultado terminal en servidor.
Correlación de liquidaciones: recuperar el efecto de terminación en la
suscripción original o el reembolso exacto en la factura y cargo canónicos.
El reembolso nuevo lleva metadata con la clave de operación. Un reembolso
anterior sin esa atribución, un estado pendiente, una factura que ya no se
pueda comprobar o varias coincidencias mantienen la reserva para revisión.
La terminación canónica acredita el efecto y no qué actor lo causó.

Las pruebas de Firestore ahora tienen tres casos. Para Cloud Shell, seguir la
[configuración temporal de loopback](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local)
desde el commit actualizado. Se esperan **3/3** y salida 0, con proveedores
simulados. El nuevo caso comprueba recuperación de liquidación y reserva
preventiva concurrentes. El 2/2 anterior del propietario corresponde a PR #77.
