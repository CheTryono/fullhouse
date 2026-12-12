# Stripe Sandbox · preparación comercial v1

> Referencia histórica de PR56. El candidato funcional posterior de PR57 está
> implementado y se documenta en [COMMERCIAL_FINANCIAL_STAGING.md](COMMERCIAL_FINANCIAL_STAGING.md),
> con [resultados y pendientes](COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).
> Las propuestas y el estado inicial que siguen no son una autorización vigente.

Base: PR55 fusionada, `8ebec2cf045eb3424b7531cb9c9b99a3c36e435b`.
Rama: `feat/commercial-stripe-sandbox-v1`. Preparación local más inspecciones de
configuración reales comunicadas por el propietario sobre `94426d4`.
**Inspección de configuración aceptada; integración financiera y despliegue todavía
no autorizados.** No hubo ejecución autenticada de Codex.

La aceptación del propietario14/15 de PR55 corresponde a la simulación anterior.
No se suma a las pruebas de esta entrega. `remotev1-00014-vog` sigue siendo la
observación histórica cerrada; no se ha vuelto a inspeccionar ni repinado ningún
plan histórico. A/B/C/D/MAIL-1 y las copias, reservas y candidatos existentes se
conservan; E no se recrea. El ZIP594dad0 continúa retirado, sin ejecutarlo ni
reconstruir una distribución descargable en esta tarea.

Resultados: [pruebas previas de Codex y aceptación real del propietario](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md).
El propietario confirmó conciliación fiscal neta, precio inclusivo, Portal y solo
tarjeta; conserva la incertidumbre original sin reconstrucción histórica completa.
[Siguiente ensayo integrado propuesto](COMMERCIAL_FINANCIAL_STAGING_PLAN.md):
secretos/IAM, endpoints, Mi cuenta y dos cuentas nuevas; ninguna activación implícita.

## Qué está implementado

Se reutiliza `billing/service.cjs`, su adaptador oficial, identidad por UID,
relación Customer, operaciones idempotentes, lease con epoch y derecho compartido
`billingEntitlements`. No se incorpora otro motor, historial v2 ni un proveedor de
correo. Tampoco se cambia el runtime o almacenamiento del Planner.

- `billing/index.cjs`: dos Functions v2 HTTP independientes preparadas:
  `billingV1` y `billingWebhookV1`. Node22, `us-central1`, CPU `gcf_gen1`,
  512MiB, min0/max1 **por función**, concurrencia1, timeout120s. Son nombres y
  cuentas propuestas, **no recursos existentes comprobados**.
- Usuario: `POST {data:{method,input}}`, respuesta `{result}` o error saneado.
  Métodos `status`, `checkout`, `portal`, `reconcile`. Origen único
  `https://fullhouse-staging.web.app`, Auth verificado por Admin con comprobación
  de revocación, proyecto/emisor/UID y correo verificado; App Check del appId
  fijado. Límite16KiB. CORS no sustituye la autenticación. OPTIONS no opera datos.
- Webhook: POST independiente, sin Auth/App Check de navegador; requiere firma
  Stripe del **Buffer original**, tolerancia300s, límite256KiB, API exacta,
  `livemode:false` y sin cuenta Connect. Configuración/Customer canónicos,
  recibo por eventId/hash, rechazo de cuerpo diferente, duplicados y conciliación
  de estado actual ante eventos desordenados. Errores no publican respuestas del
  proveedor, cabeceras, firmas ni secretos. No hay reintentos automáticos de
  comandos del cliente; Stripe puede repetir una entrega fallida con el mismo ID.
- `commercial/subscription-sandbox.ts`: puerto financiero aislado, credenciales
  en RAM, comprobación de cuenta antes/después de obtener credenciales y responder,
  timeout30s, sin redirects/cache ni dependencia del Planner/IndexedDB. **No está
  importado por Hosting ni conectado aún al panel de Mi cuenta**. La futura
  conexión deberá presentar el consentimiento aprobado; no se activa la UI
  simulada como si fuera Stripe real.
- El preparador genera un artefacto cerrado autocontenido con la licencia del SDK: Stripe23.3.0 incluido
  desde su paquete ya fijado; Admin14.5.1/Functions7.4.0 conservan **exactamente**
  `remote/package.json` y su lock de Node22. No cambia ninguna dependencia/lock.
  El artefacto está ignorado por Git y fuera de Hosting.

`deploymentAuthorized:false`, `secretMountAuthorized:false`, `enabled:false`,
`clientEnabled:false`, allowlist vacía. No se montan secretos al arrancar cerrado;
no se inicializa Admin ni Stripe al rechazar la solicitud cerrada. El arranque
acepta `FIREBASE_CONFIG` explícito sin presumir `GCLOUD_PROJECT`; rechaza proyecto
contradictorio, emuladores, debug App Check, TLS desactivado y loaders/inspectores
inseguros. El preparador **solo produce artefactos cerrados**, sin comando deploy.
Una release habilitada necesita revisión y autorización independientes, con nuevo
manifiesto completo; este hash no la autoriza.

## Recursos verificados por la lectura comunicada por el propietario

| Dato del servidor | Valor |
| --- | --- |
| Entorno | Fullhouse sandbox |
| Producto | `prod_VmqjeSaj3zZ9iI` |
| Precio | `price_1UlH2DJZxBh02Pkh8B1zKm9x` |
| Portal | `bpc_1UlHJ7JZxBh02Pkh2ukoe1ie` |
| Precio comercial aprobado | 9900 unidades menores, MXN, mensual, una unidad |
| Retorno | `https://fullhouse-staging.web.app/` |
| Account ID | `acct_1Ukyj3JZxBh02Pkh`, confirmado y válido en la lectura del propietario |

Producto/precio/Portal están en configuración del servidor, no en el bundle Web.
Account ID permanece en configuración local ignorada; el default versionado sigue
en `null`. La aceptación no lo inserta en una configuración habilitada.
No son credenciales. El cliente no puede indicar precio, moneda, UID, suscripción,
Customer o derecho Premium. Solo se admiten claves `sk_test_` o `rk_test_` en RAM;
`sk_live_`/`rk_live_` y objetos live se rechazan.

El propietario informó primera lectura sobre ea29224: cuenta/producto y precio
previo superados; bloqueo fiscal sin escribir, Portal/métodos aún no verificados.
La clave temporal expiró según su informe. [Actualización condicional de
tax_behavior preparada por separado](COMMERCIAL_STRIPE_PRICE_TAX.md), con plan
y consentimiento nuevos; no relaja este inspector ni habilita Checkout.

Actualización posterior autorizada por el propietario sobre c826576: POST fiscal
intentado, resultado incierto por huellas; Workbench mostró inclusive y datos
principales correctos, sin probar toda la expansión. [Diagnóstico de conciliación,
Portal y métodos en una lectura](COMMERCIAL_STRIPE_TAX_RECONCILIATION.md) preparado
por separado y ejecutado después por el propietario con el plan807f2f37: primera
lectura con métodos adicionales, corrección manual en Dashboard y segunda lectura
aprobada. Conciliación MXN específica; causa histórica sin reconstrucción completa.
Claves temporales expiradas según el propietario; ningún POST adicional autorizado.

### Contrato de configuración y requisitos pendientes

Los puntos 1–3 fueron verificados por el propietario durante la lectura final;
se conserva el contrato para impedir diferencias futuras. Los puntos 4–5 siguen
pendientes y no quedan acreditados por esa lectura.

1. Confirmar el **Account ID exacto del Sandbox** seleccionado. No dar por
   equivalente el nombre visual del entorno o el ID de otra cuenta.
2. Producto activo; precio recurrente fijo mensual/licensed/per_unit,9900MXN,
   sin descuentos/trial/cantidades alternativas. La intención aprobada es precio
   final con impuestos aplicables incluidos, **sin validación fiscal definitiva**.
   El verificador de nuevas ventas exige `tax_behavior:inclusive`. Si el precio
   actual tiene `unspecified`/`exclusive`, se detiene: decisión fiscal y revisión
   de la configuración/recurso del precio, sin modificarlo automáticamente ni
   cambiar el ID por otro desde el navegador. Checkout no activa Automatic Tax.
   Esta configuración por sí sola no calcula, declara ni acredita obligaciones fiscales.
3. Portal activo, test y del ID exacto: cancelación `at_period_end`, prorrateo
   `none`; cambio de método de pago e historial de facturas habilitados; cambio
   de suscripción, pausa y datos del Customer deshabilitados. Retorno por defecto
   exactamente el aprobado. Verificar su configuración de métodos: tarjeta
   habilitada; otros métodos deshabilitados (Apple/Google Pay pueden representar
   tarjetas). Si usa configuración predeterminada, debe ser única y verificable.
   Configuración ausente/ambigua queda bloqueada; no se inventa un ID adicional.
4. Información empresarial, soporte, privacidad y **URL pública de condiciones**
   aprobadas antes de Checkout. Se solicita el checkbox alojado de términos de
   Stripe, además del consentimiento registrado por Fullhouse. No se presume
   que exista ya una URL legal válida ni que el checkbox pruebe cumplimiento legal.
5. Revisar en Billing/Emails/Subscriptions, según la interfaz disponible: recibos
   de pago, aviso de renovación **7 días antes**, fallos y confirmación de
   cancelación. La lectura de producto/precio/portal **no verifica esas opciones
   ni entrega de correos**. Confirmar compatibilidad y recepción en buzón controlado
   antes de prometerlas. Si Stripe no cubre un aviso obligatorio en este entorno,
   queda pendiente un emisor/scheduler propio revisado; no se contrata otro aquí.

Se conservan SDK **23.3.0** y API **2026-11-18.endive**; la versión se contrastó
con `stripe-node/v23.3.0/src/apiVersion.ts` oficial y los tipos distribuidos del
SDK. Las pruebas usan el SDK real con transporte interceptado, sin salir a Stripe.
Los tipos acreditan `InvoicePayments`, sus filtros, Refund/Dispute,
PaymentMethodConfigurations y Portal/Checkout. Charge no tiene un campo invoice
utilizable en esta API: se resuelve Charge → PaymentIntent → InvoicePayments →
Invoice. No se usa una relación supuesta del formato antiguo.

Referencias oficiales para la revisión del propietario:
[versión fijada](https://github.com/stripe/stripe-node/blob/v23.3.0/src/apiVersion.ts),
[webhooks](https://docs.stripe.com/webhooks/signature),
[Checkout](https://docs.stripe.com/payments/checkout/build-subscriptions),
[Portal](https://docs.stripe.com/customer-management),
[InvoicePayments](https://docs.stripe.com/api/invoice-payment/list),
[refunds](https://docs.stripe.com/refunds),
[notificaciones](https://docs.stripe.com/billing/revenue-recovery/customer-emails).
`docs.stripe.com` devolvió403 al acceso de este entorno; no se presenta como
lectura confirmada de esas páginas ni verificación actual del Dashboard. Sí se
consultó el repositorio oficial y los contratos del SDK fijado. La configuración
de cuenta/producto/precio/Portal/métodos quedó verificada por el propietario en
la lectura final. Los requisitos legales y la configuración/entrega de correos
no se deducen de esa aceptación.

## Contrato financiero y separación de permisos

`billing/commercial-policy.cjs` fija99MXN mensuales, Gratis3 metas/5 rutinas/10
pasos y Premium50/50/100. No agrega cuotas comerciales de guardados. Fotografías,
ventanas de historial, exportación y recuperación mantienen su política vigente.

Cada Checkout Sandbox exige `{operationId,consent:{accepted:true,policyHash}}`.
El hash debe corresponder al contrato comercial del servidor; se registra versión,
importe, moneda, periodicidad, fecha del servidor y binding pseudónimo por cuenta
junto a la operación. Rechaza consentimientos viejos, precio enviado por cliente
u operación con otro comando. No se guarda IP, tarjeta, contraseña ni email en
este registro. El binding es **pseudónimo, no anónimo**. La demostración histórica
conserva su protocolo; los fingerprints de comandos previos no se modifican.

| Evidencia canónica | Decisión |
| --- | --- |
| Pago pendiente/rechazado | No concede ni amplía Premium |
| Factura pagada íntegra del precio aprobado | Acredita solo su intervalo; llegada del navegador desde Checkout no es prueba de pago |
| Cancelación de renovación | Conserva beneficios ya pagados hasta su fin; portal permite cancelar sin penalización. No equivale a resolver la terminación inmediata legal |
| Reembolsos parciales exitosos | Suma por cargo/factura; conserva servicio contratado mientras no equivalgan al total |
| Total acumulado del período acreditado | Finaliza esos beneficios; marca revisión y resolución expresa de futuras renovaciones. **No cancela/reembolsa dinero automáticamente** |
| Reembolso de período anterior | No retira automáticamente un período posterior correctamente pagado |
| Disputa de factura acreditada vigente | Suspensión temporal/revisión; resolución favorable solo restaura tiempo todavía acreditado |
| Disputa histórica | Revisión individual; no suspensión global de otros períodos pagados |
| Información pendiente, incoherente o inventario incompleto | Revisión/bloqueo sin nueva ampliación; conserva solo crédito anterior verificable, nunca resucita una suspensión por falta de evidencia |
| Impago de factura siguiente | No extiende el período anterior. Se reconsulta también la factura anteriormente acreditada, incluidos sus reembolsos/disputas |

Las listas están acotadas:20 suscripciones,20 reembolsos por cargo,20 disputas y5
facturas por suscripción para conciliar los períodos pertinentes. Si el proveedor
indica más páginas, no se acepta un inventario parcial: requiere revisión. No es
un diseño para historiales financieros ilimitados. No hay `refunds.create`,
`subscriptions.cancel` o actualización monetaria automática.

`billingControl/sandbox` exige version1, mode:test y booleanos `enabled`,
`checkoutEnabled`, `managementEnabled`, `webhookEnabled`. Ausente/falso bloquea.
`billingAccess/{uid}` exige version1, enabled:true, synthetic:true y UID en la
allowlist de servidor, máximo dos **cuentas nuevas para el futuro ensayo**.
Nunca reutilizar A/B/C/D/MAIL-1 ni recrear E.

- Checkout exige además admisión y escritura de datos autorizadas; no las concede.
- Portal/status/reconcile de una relación propia existente pueden seguir
  disponibles con almacenamiento pausado/cerrado o miembro de datos deshabilitado,
  si la gestión financiera se autoriza expresamente. Portal no crea un Customer
  para fabricar esa relación. La cuenta ajena no puede administrarla.
- Verificar una nueva venta valida producto/precio/portal. Gestionar el portal
  no exige que el precio siga disponible para nuevas ventas; conciliar/webhooks
  no dependen de disponibilidad del Portal. Siempre se comprueba cuenta/mode y
  evidencia canónica de la suscripción. Un cierre financiero real sí bloquea.
- El webhook de cuenta conocida puede actualizar el derecho sin readmitir ni
  modificar controles, reservas, uso, datos, fotografías, revisiones o candidatos.
  Un derecho previo ajeno a esta relación requiere handoff explícito, no sobrescritura.
- Pausar el servicio de datos no implica una suspensión administrativa financiera.
  Desactivar también `billingAccess` debe ser decisión expresa, para no impedir
  cancelar o resolver legítimamente obligaciones. La custodia/baja comercial
  completa y las obligaciones después de eliminar una cuenta siguen pendientes.

## Avisos: contrato preparado, sin envío real

El ledger reciente acotado a24 entradas guarda contratación/pago, cambios de
beneficios, pago pendiente, cancelación, reembolso y evento de próxima factura.
Los recibos de webhook con identidad/hash estables y estado de procesamiento conservan separadamente la evidencia asociada
al evento; incluyen hashes/IDs y estados mínimos, no el payload original con PII.
La operación de Checkout conserva el consentimiento. El ledger reciente no es
un archivo financiero integral ni prueba de notificación.

Todas las entradas tienen `delivery:not-confirmed`. `invoice.upcoming` es un
**evento del proveedor**, no prueba de programación exactamente7d ni entrega.
Stripe Checkout/Portal gestionan pantallas de pago/cancelación; Checkout puede recoger el correo de facturación y asignarlo al Customer si faltaba, según el contrato del SDK. No se usa ese correo como identidad Fullhouse ni se copia a los recibos; debe comprobarse el buzón de ensayo elegido por el propietario.
 las opciones de
correo del proveedor y sus efectos se deben verificar. Reembolsos, cambios de
beneficios y terminación inmediata necesitan comunicación explícita si el
proveedor no los cubre. No se ejecuta scheduler, envío propio o correo real aquí.
Pendientes: aviso verificable7d, confirmación inmediata de cancelación/contratación,
fallo, beneficios/reembolso, evidencia de entrega y plazos/custodia legal.

## Documentos privados, IAM y secretos propuestos

Las reglas actuales ya niegan al cliente todas las colecciones financieras;
no se añade un permiso Web. Admin accede por IAM y el gateway deriva el UID de
Auth. Un error de cliente no permite inyectar propietario o privilegios.

| Colección | Uso privado |
| --- | --- |
| billingAccounts/{uid} | Binding/Customer, lease/epoch, estado canónico, ledger reciente |
| billingAccounts/{uid}/operations/{operationId} | Comando, fingerprint, consentimiento/fecha del servidor |
| billingCustomers/{customerId} | Relación única a UID/binding |
| billingEntitlements/{uid} | Formato compartido existente; actualiza solo la relación propia |
| billingWebhookReceipts/{eventId} | Hash, estado y evidencia mínima de aviso; sin payload/PII |
| billingControl/sandbox y billingAccess/{uid} | Cierres financieros y admisión sintética financiera, exclusivamente servidor |

`billing/iam-proposal.json` es **propuesta, no comando aplicado**:
- Dos SAs dedicadas propuestas: `fullhouse-billing-user` y
  `fullhouse-billing-webhook` en fullhouse-staging. Ambas necesitan
  `datastore.databases.get`, `datastore.entities.get/create/update`.
  Sin list/query/delete; rutas deterministas. Estos permisos no aíslan
  colecciones: el alcance IAM de Firestore es más amplio que estos documentos.
  Mantener reglas Web deny-all y código confiable con rutas cerradas. Revisar
  asignación mínima en el proyecto/base autorizada antes del ensayo.
- Solo la SA de usuario necesita además **`firebaseauth.users.get`** para la
  comprobación de revocación de Admin Auth. App Check se verifica con las claves
  del servicio; no se usa consumo/replay de tokens ni un rol amplio de App Check.
- Secret Manager: `FULLHOUSE_STRIPE_SANDBOX_KEY` para ambas SAs;
  `FULLHOUSE_STRIPE_SANDBOX_WEBHOOK` **solo** para webhook. Accessor en cada secreto,
  nunca global; sin crear, listar, exportar o subir claves al repositorio.
  Preferir clave restringida test con permisos de lectura para la inspección;
  para el runtime, lectura Account/Product/Price/Portal/PaymentMethodConfigurations,
  Customers, Subscriptions, Invoices/InvoicePayments, PaymentIntents, Charges,
  Refunds y Disputes, más creación Customer/Checkout/Portal. Esta es la propuesta
  compartida existente; la [fase siguiente](COMMERCIAL_FINANCIAL_STAGING_PLAN.md)
  propone separar la clave de usuario de la clave de conciliación solo lectura,
  con un cambio focalizado previo y permisos específicos para cada una. Si la
  interfaz de Stripe no permite esa granularidad, revisar expresamente; no pedir acceso live
  ni elevar a clave amplia como solución automática. Nunca permiso de reembolso
  o cancelación por API para este ejecutor.
- Desplegador: actAs sobre cada nueva SA y los permisos de despliegue ya revisados
  para Functions v2, Run y builder dedicado; no Token Creator, Owner/Editor,
  Storage de usuarios o Auth write. No se toca IAM del runtime de datos.
  Reutilización **propuesta**, no comprobación nueva: builder
  `fullhouse-remote-build@fullhouse-staging.iam.gserviceaccount.com`, repositorio
  `fullhouse-remote-functions` us-central1, fuentes
  `fullhouse-staging-build-sources-664973716762`. Mantener selección explícita;
  no permitir el ejecutor Compute/Editor. No se incluye un runner deploy nuevo.

Los secretos no existen por obra de esta entrega ni se solicitan al propietario.
La futura creación, acceso temporal para inspección y montaje requieren cada uno
consentimiento. No montar secretos en una función cerrada; el proveedor puede
acceder a secretos declarados durante el arranque aunque el código no los lea.
Las identidades administradas de Build/Run/Functions conservan sus roles previos;
no se conceden permisos nuevos por suposición.

## Comandos que sí se pueden ejecutar ahora: solo local/offline

Con dependencias ya instaladas y Node24 para TypeScript:

```sh
npm run check:billing
npm run test:billing:sandbox
npm run build:billing:sandbox
npm run inspect:billing:sandbox
```

El último comando **sin argumentos** no lee credenciales ni hace red.
El build crea `dist-stripe-sandbox/functions` y `plan.json`; el hash no autoriza
ninguna operación. Para una instalación nueva: usar Node24 para `npm ci
--ignore-scripts`; `npm ci --prefix billing --ignore-scripts` conserva el SDK
fijado. Backend: Node22 para `npm ci --prefix remote --ignore-scripts
--engine-strict`. No aprobar scripts de instalación indiscriminadamente ni
usar audit-fix. Los avisos y compatibilidad de tooling permanecen pendientes.

Con Node22 (root instalado previamente con Node24):

```sh
node --test tests/stripe-sandbox.test.cjs tests/subscription-stability.test.cjs
npm run test:billing:sandbox:startup
```

Framework solo se conecta a loopback y prueba los **dos endpoints empaquetados
cerrados**, sin `GCLOUD_PROJECT`, usando el `FIREBASE_CONFIG` de staging y sin
credenciales. Emulación de Auth/Firestore/Storage real, navegador, Windows,
recepción de correos y suscripción financiera integrada **no probados por Codex
en esta entrega**. Las lecturas reales posteriores del propietario se registran
por separado; no se ejecutó Checkout o webhook real. No se repiten ensayos de
infraestructura o UX anteriores.

## Primera lectura: procedimiento histórico ya ejecutado por el propietario

Procedimiento exacto de Cloud Shell, clave restringida, carga oculta y retirada:
[COMMERCIAL_STRIPE_FIRST_READ.md](COMMERCIAL_STRIPE_FIRST_READ.md). El propietario
confirmó el Account ID y ejecutó las lecturas con autorización independiente.
Los comandos siguientes se conservan como referencia histórica; no repetirlos
para el cierre ni reutilizar sus planes o claves. La aceptación final está en
el informe de resultados.

1. Propietario confirma Account ID. Preparar localmente el archivo ignorado
   `billing/sandbox.local.json` con **solo** `{"stripeAccountId":"acct_ID_CONFIRMADO"}`.
   No incluir claves, contraseñas, UIDs o tokens; no subirlo a Git.
2. Regenerar build y plan desde el commit revisado. Generar el plan privado de
   lectura que vincula **Account ID y hash del artefacto/configuración**:

   ```sh
   npm run build:billing:sandbox
   npm run inspect:billing:sandbox -- --plan
   ```

3. Revisar `dist-stripe-sandbox/inspection-plan.json` y aprobar su hash completo.
   Cualquier cambio de cuenta/configuración exige plan y aprobación nuevos.
4. **Solo tras autorización para la lectura autenticada y acceso al secreto**:
   cargar una clave test restringida en RAM mediante el mecanismo privado
   aprobado; no pasarla en argumentos/historial, pegarla en ChatGPT, registrarla
   ni escribirla en archivos. El ejecutor no acepta claves de producción.
   Con la variable `FULLHOUSE_STRIPE_INSPECTION_KEY` ya cargada privadamente:

   ```sh
   FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION=fullhouse-staging \
     npm run inspect:billing:sandbox -- --run --approved-plan HASH_COMPLETO_DEL_PLAN_DE_LECTURA
   unset FULLHOUSE_STRIPE_INSPECTION_KEY FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION
   ```

   No ejecutar ahora. Solo retrieve/list de configuración; ninguna escritura
   Stripe o Firebase. El informe publica booleanos, no respuestas con PII ni
   secretos. No configura Dashboard ni verifica correos. Si se detiene, revisar
   configuración concreta por el propietario sin publicar la respuesta sensible;
   no modificar automáticamente producto/precio/portal o permisos.

## Siguiente etapa: propuesta agrupada, sin autorización de ejecución

La inspección de configuración ya está aceptada. El
[plan financiero de Staging](COMMERCIAL_FINANCIAL_STAGING_PLAN.md) distingue el
código reutilizable de las adaptaciones pendientes y agrupa secretos/IAM,
despliegue, ensayo integrado y cierre. Conserva autorizaciones independientes,
dos cuentas nuevas, admisión de datos separada y defaults cerrados. Este cierre
no genera un candidato desplegable ni reutiliza planes anteriores.

## Cierre, conciliación y reversión

Ante resultado incierto: conservar operationId/eventId/recibo, consultar estado
canónico y conciliar con cuenta/mode/propietario verificados; no crear otra
suscripción ni hacer un reembolso especulativo. Una operación fuera de la ventana
idempotente23h o una lease incierta requiere revisión; las mutaciones no se
repiten automáticamente ni se fabrican IDs para saltar un bloqueo.
Checkout Sandbox usa vencimiento estable de1h desde su preparación, con margen
sobre el mínimo oficial de30min. Tras recibir un ID se conserva y consulta su
estado canónico antes de entregar el enlace, incluso ante respuestas cacheadas de
idempotencia o errores de lectura. La ventana técnica23h no alarga Checkout;
una sesión ya terminada exige conciliación y un nuevo intento explícito.

Cerrar primero nuevas contrataciones (`checkoutEnabled:false`). Las suscripciones
ya existentes, renovaciones, sesiones Checkout/Portal emitidas y obligaciones
financieras **no cesan por cerrar Fullhouse**: requieren revisión individual en
Stripe y consentimiento para cancelar/reembolsar. Conservar temporalmente gestión
y conciliación/webhooks si se autorizan y son necesarios. Después de resolver el
estado financiero, cerrar los demás controles y el cliente, retirar IAM temporal,
retirar/mantener versiones de secretos según la política de recuperación, y
verificar cierres sin borrar evidencia. Un webhook no entregado necesita posterior
conciliación; cerrar su endpoint puede dejar derechos antiguos hasta su vencimiento.

Rollback: release **cerrada de billing por su propio manifiesto nuevo**, sin
reutilizar el hash o artefacto de remoteV1. No borrar cuentas, historial o derechos
para ocultar una discrepancia. No tocar observación00014-vog ni cambiar sus hashes.
No se crean secretos, permisos o recursos por publicar esta PR. El cierre/reversión
real requerirá autorización y comprobación independiente del propietario.

## Costes y bloqueos para apertura comercial

Dos funciones max1/min0 no significan límite monetario: son hasta dos instancias,
incluso con llamadas no autorizadas; considerar invocaciones/CPU/RAM, salida a
Stripe/JWKS, consultas y transacciones Firestore, logs, Secret Manager, builds e
imágenes de Artifact Registry. Stripe Billing/tarifas de pago y fiscalidad se
confirman en la cuenta/país antes de live; Sandbox no mueve dinero real pero GCP
puede facturar su ejecución. No se promete coste cero ni se extiende el presupuesto
de staging sin autorización.20 peticiones/min/UID, payloads acotados, tiempo límite,
max1 y recibos reducen abuso, **no son un tope de gasto**; no hay polling nuevo ni
una cuota de guardados comerciales. Una transacción de estado lee4 o6 documentos;
Checkout/conciliación añade varias TX y lecturas Stripe, no una única llamada.

Pendientes indispensables: Account ID/API, configuración portal/métodos/tax y
condiciones, correo/renovación7d/entrega, secretos/IAM, release/activación autorizada,
conexión UI consentida y aceptación real de pagos Sandbox. No se afirma validez
fiscal/legal mexicana final. Custodia/baja y evidencias financieras, privacidad,
soporte, tooling/tar, UX aplazada PR53/55, BUG05 y seis TODO históricos continúan.
No hay admisión comercial externa, live, impuestos automatizados o eliminación de datos.
