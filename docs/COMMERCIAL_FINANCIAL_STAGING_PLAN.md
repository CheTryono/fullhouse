# Primera suscripción integrada en Staging · propuesta operativa

> Referencia histórica de PR56. El candidato funcional posterior de PR57 está
> implementado y se documenta en [COMMERCIAL_FINANCIAL_STAGING.md](COMMERCIAL_FINANCIAL_STAGING.md),
> con [resultados y pendientes](COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).
> Las propuestas y el estado inicial que siguen no son una autorización vigente.

## Estado y alcance

**Propuesta para la siguiente entrega; no autoriza ninguna operación real.**
PR56 cierra la inspección de configuración de Stripe Sandbox sobre `94426d4`,
según la [evidencia del propietario](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md).
Precio, Portal, métodos y conciliación neta quedaron aceptados. No se han
comprobado una suscripción integrada, estos endpoints desplegados ni sus permisos
efectivos. No repetir la inspección ni reutilizar claves, planes o aprobaciones.

Destinos exclusivos: `fullhouse-staging`, región `us-central1`, Stripe Sandbox
`acct_1Ukyj3JZxBh02Pkh`, producto `prod_VmqjeSaj3zZ9iI`, precio
`price_1UlH2DJZxBh02Pkh8B1zKm9x`, Portal `bpc_1UlHJ7JZxBh02Pkh2ukoe1ie`.
Precio final de ensayo: **99 MXN mensuales**, una unidad, tarjeta, sin trial,
descuento, prorrateo ni activación de Stripe Tax. `tax_behavior:inclusive` no
acredita por sí solo cumplimiento fiscal, cálculo, declaración o facturación legal.

El backend de datos `remotev1-00014-vog` sigue como observación histórica cerrada,
sin inspección nueva. No se sustituye su identidad ni se altera su historial.
A/B/C/D/MAIL-1 permanecen protegidas; no recrear E. Las nuevas cuentas se llaman
**FIN-1 y FIN-2** en la guía; sus futuros UID y buzones controlados son privados.
Ninguna cuenta, credencial o recurso se crea mediante este documento.

## Qué se reutiliza y qué falta implementar

| Disponible en PR56 | Adaptación focalizada pendiente antes de operar |
| --- | --- |
| Motor `billing/service.cjs`, adaptador oficial Stripe23.3.0/API2026-11-18.endive, política99MXN/mes y derechos v1 | Preparador/runner de candidato desplegable con manifiesto completo, aprobaciones independientes y verificación posterior. El build actual solo admite **cerrados**; no basta cambiar un flag o editar el bundle |
| `billingV1` y `billingWebhookV1`, Node22, controles de identidad y firma | Despliegue explícito por gcloud con builder/runtime/repositorio/fuentes fijados; no hay comando financiero listo para ejecutar en PR56 |
| Dos runtime SA propuestas y Secret Manager previsto | Separar claves Stripe por responsabilidad y revisar `sandbox.json`, `index.cjs`, validadores y propuesta IAM en la siguiente entrega. Hoy ambos endpoints referencian `FULLHOUSE_STRIPE_SANDBOX_KEY`; la separación **todavía no existe** |
| Puerto `commercial/subscription-sandbox.ts`, sin credenciales persistidas ni dependencia del Planner | Conectarlo a Mi cuenta con consentimiento de la política vigente y estados reales. No está importado por el Hosting habitual; la UI simulada no demuestra esa integración |
| Admisión de beta, almacén/recibos/cola durable y medios privados | Admitir solo FIN-1/FIN-2 con autorización expresa, conservar cuentas/uso/reservas anteriores y comprobar la dependencia de Checkout con datos autorizados |

Mantener los defaults versionados `deploymentAuthorized:false`,
`secretMountAuthorized:false`, `enabled:false`, `clientEnabled:false`,
`testUIDs:[]`; `stripeAccountId:null` en la configuración pública del repositorio.
Una variante de ensayo usará los identificadores aprobados en un artefacto privado
revisado, con **hashes nuevos**. El plan de lectura `807f2f37…` no autoriza esa variante.

## Bloque 1 · una entrega de integración lista para revisar

Tras el merge de PR56 **por el propietario**, preparar una única entrega acotada
con las adaptaciones anteriores y pruebas focalizadas: selección de identidad,
secretos/allowlist/hash incorrectos, controles cerrados, Auth/App Check, firma,
idempotencia y conexión real de Mi cuenta sin tocar las garantías del Planner.
Reutilizar los ensayos previos de datos; no reiniciar auditorías de infraestructura.

El manifiesto debe fijar commit, hashes de fuente/lock/artefacto, cuenta Stripe,
API, producto/precio/Portal, dos UID privados, destinos, variables esperadas,
capacidad, identidades y **versiones concretas** de secretos, sin contener sus
valores. Revisar también la variante financiera cerrada de recuperación.
No usar el hash cerrado de `remoteV1` como si fuera un artefacto de billing.

Antes del primer Checkout, aprobar:

- Identidad del proveedor, contacto y canal de soporte. Publicar URLs reales
  accesibles de condiciones, privacidad y ayuda: por ejemplo rutas `/terms`,
  `/privacy`, `/support` de Staging **aún por implementar/publicar**, no enlaces
  que hoy se dan por existentes. Registrar las URLs efectivas y configurar las
  admitidas por Stripe en el perfil de la cuenta/Checkout/Portal.
- Texto de renovación automática, precio final, periodicidad, momento del cobro,
  cancelación al final del período pagado, reembolsos/impagos y destino de datos
  al perder Premium. Confirmar obligaciones aplicables en México, impuestos y
  comprobantes con el responsable correspondiente. No declarar validación legal
  o fiscal completa mientras la política del servidor la marca pendiente.
- Consentimiento visible en Mi cuenta y checkbox de términos de Stripe alojado.
  El servidor exige `{operationId,consent:{accepted:true,policyHash}}` y registra
  versión/importe/fecha/binding; no acepta UID, precio ni Premium del navegador.
- Configuración de recibos, avisos de renovación7d, impago y cancelación y cómo
  comprobar recepción en un buzón de ensayo. Una opción activada o
  `invoice.upcoming` **no acredita envío, entrega ni plazo exacto de siete días**.
  Si el proveedor no cubre un aviso necesario, documentar el bloqueo y decidir
  un emisor revisado; no simular la recepción ni prometerlo para usuarios reales.

**Aceptación:** diff pequeño y candidato reproducible, dos identidades nuevas
fijadas privadamente, política/URLs aprobadas y plan de recuperación revisado.
Sin autorización de recursos, claves, deploy o pagos implícita en esa revisión.

## Bloque 2 · preparar recursos y desplegar con controles administrativos cerrados

Estas operaciones se agrupan en una ventana, pero cada concesión IAM, creación de
secreto, registro del webhook y despliegue necesita consentimiento independiente
previo. El propietario no debe pegar secretos en el chat ni en comandos/historial.

### Secretos y permisos Stripe

Propuesta de nombres para la próxima implementación, todavía sin recursos:

| Secreto | Responsabilidad y permisos mínimos propuestos |
| --- | --- |
| `FULLHOUSE_STRIPE_SANDBOX_USER_KEY` | Clave restringida Sandbox de usuario. Read: Accounts, Products, Prices, Customer Portal/configuración, Payment Method Configurations y las lecturas de conciliación de la fila siguiente. Permisos necesarios para **crear** Customers, Checkout Sessions y Customer Portal Sessions |
| `FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY` | Clave restringida Sandbox **solo Read** del webhook: Accounts, Customers, Checkout Sessions, Subscriptions, Invoices/InvoicePayments, PaymentIntents, Charges, Refunds, Disputes. Sin creación de Customer/Checkout/Portal |
| `FULLHOUSE_STRIPE_SANDBOX_WEBHOOK` | Secreto de firma exclusivo del endpoint Dashboard aprobado; no una clave API ni el secreto de Stripe CLI |

La granularidad y las etiquetas exactas dependen de la interfaz de claves de
Stripe: mapear estas operaciones a sus permisos ofrecidos, sin inventar casillas.
Write de Customers/Checkout/Customer Portal puede autorizar más que la creación
usada por el código; revisar ese alcance y no atribuir granularidad inexistente.
No pedir escritura de Products/Prices, Subscriptions, Refunds, Disputes o Tax.
Events Read corresponde al diagnóstico de operador ya cerrado, **no** es necesario
para el runtime: este recibe el evento firmado y consulta recursos canónicos.
Si una lectura anidada exige otro permiso, detener y justificar el diff, sin
sustituir automáticamente la clave por una amplia. Separación condicionada a la
adaptación de código de la próxima entrega, no al uso de dos claves con el código actual.

Claves duraderas por función, rotables: guardar valores mediante entrada privada
aprobada directamente en Secret Manager, sin archivos de credenciales, logs o
repositorio. Montar versiones numéricas aprobadas; documentar rotación y revocación
sin perder el secreto de firma mientras sigan pendientes entregas legítimas.
Nunca reutilizar las claves temporales expiradas del diagnóstico/escritor.

### Identidades y diff IAM mínimo propuesto

| Identidad / alcance | Permisos previstos |
| --- | --- |
| `fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com` | Firestore: `datastore.databases.get`, `datastore.entities.get`, `datastore.entities.create`, `datastore.entities.update`; Auth: `firebaseauth.users.get` para comprobar revocación; `roles/secretmanager.secretAccessor` **solo** sobre el secreto USER |
| `fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com` | Los mismos cuatro permisos Firestore; Secret Accessor solo sobre RECONCILE y WEBHOOK. Sin Auth write/read ni acceso a Storage |
| Operador/desplegador | `iam.serviceAccounts.actAs` sobre estas dos SA, permisos mínimos de Functions v2/Run y uso de servicios para desplegar; creación/versionado de secretos solo durante la preparación autorizada. Reutilizar permisos ya verificados y revisar únicamente el diff nuevo |
| Builder dedicado existente | `fullhouse-remote-build@fullhouse-staging.iam.gserviceaccount.com`; reutilizar el repositorio Docker `fullhouse-remote-functions` de `us-central1` y bucket privado `fullhouse-staging-build-sources-664973716762`, con selección explícita. No usar Compute/Editor ni conceder acceso a datos de usuarios o secretos financieros al builder |

Firestore IAM no separa estas colecciones: documentar su alcance real de base y
mantener código con rutas deterministas/UID derivado, cliente deny-all y runtime
confiable. No Storage, list/delete, Auth write, Owner/Editor, Token Creator ni claves
JSON para los runtimes. Las identidades administradas de Functions/Run/Build
conservan su papel; no añadirles Secret Accessor u otros permisos por suposición.
Si el despliegue requiere un permiso faltante, mostrar ese diff y pedir aprobación.

Los endpoints requieren invocación pública **de transporte**: el navegador usa
Firebase Auth/App Check y Stripe usa su firma. Cualquier binding público debe
limitarse a esos dos servicios y aprobarse expresamente; nunca abrir Firestore,
Storage ni dar por validada la identidad mediante CORS o Run IAM.

### Orden dentro de la ventana autorizada

1. Aprobar hash del candidato, secretos/versiones, diff IAM e identidades. Crear
   exclusivamente los recursos financieros nuevos autorizados y sus asignaciones;
   no modificar IAM de `remoteV1` ni las cuentas protegidas.
2. Registrar en **ese Sandbox** el destino previsto
   `https://us-central1-fullhouse-staging.cloudfunctions.net/billingWebhookV1`,
   API `2026-11-18.endive`, con los tipos aceptados del listado inferior. Conservarlo
   deshabilitado mientras se prepara su secreto y despliegue. Si Dashboard no
   permite preparar un destino deshabilitado antes de tener endpoint, usar primero
   la variante cerrada sin secretos y aprobar ese deploy por separado; no inventar
   un secreto de firma ni activar cobros para completar el arranque.
3. Aprobar por separado cada deploy de `billingV1` y `billingWebhookV1` con runtime
   SA propia, builder/repositorio/fuentes explícitos, Node22/us-central1,512MiB,
   CPU `gcf_gen1`, min0/max1, concurrencia1 y timeout120s. No hay comandos de deploy
   financiero ejecutables en PR56: la siguiente entrega deberá generar los
   argumentos exactos y el hash aprobado, evitando copias manuales incompletas.
4. Para comprobar Auth/App Check, usar una variante que active los validadores y
   monte los secretos aprobados, con `billingControl/sandbox` y `billingAccess`
   **cerrados**. El código completamente cerrado responde antes de verificar tokens
   y no demuestra exigencia independiente de Auth/App Check. Verificar fuente,
   identidades, capacidad, referencias de secretos y estado de los nuevos servicios;
   no repetir la auditoría global de PR35.

Tipos aceptados por `billing/service.cjs`: `checkout.session.completed`,
`checkout.session.expired`, `checkout.session.async_payment_succeeded`,
`checkout.session.async_payment_failed`; `customer.subscription.created`,
`customer.subscription.updated`, `customer.subscription.deleted`; `invoice.paid`,
`invoice.payment_failed`, `invoice.payment_action_required`, `invoice.voided`,
`invoice.marked_uncollectible`, `invoice.upcoming`; `refund.created`,
`refund.updated`, `refund.failed`, `charge.refunded`; `charge.dispute.created`,
`charge.dispute.updated`, `charge.dispute.closed`. No registrar todos los eventos
ni `price.updated` para el runtime solo porque se utilizó en la conciliación fiscal.

**Aceptación:** dos endpoints correctos, controles cerrados y respuestas esperadas;
Auth válido/App Check válido llega al bloqueo administrativo, mientras cada token
ausente, inválido, revocado o de otro proyecto/app se rechaza en su capa pertinente.
Correo no verificado y UID inyectado también rechazados. Webhook sin firma/válida
alterada se rechaza sin crear recibos. No publicar tokens ni payloads para demostrarlo.

## Bloque 3 · un ensayo integrado con FIN-1/FIN-2 y cierre comprobado

### Admisión y apertura separadas

Crear ambas cuentas sintéticas con buzones controlados, verificar correo y obtener
App Check real. Admitirlas expresamente en el sistema de datos y financiero, sin
readmitir A/B/C/D/MAIL-1 ni recrear E. Reservas y contadores se agregan según la
política aprobada, **sin reiniciar** uso, recibos, presupuestos o datos anteriores.
Conservar una comparación protegida previa/posterior de las cuentas históricas;
no publicar UID, documentos o contenido.

Controles financieros distintos de los de almacenamiento:
`billingControl/sandbox` (`version:1`, `mode:test`, `enabled`, `checkoutEnabled`,
`managementEnabled`, `webhookEnabled`) y `billingAccess/{uid}` (`version:1`,
`enabled`, `synthetic`). La allowlist del artefacto admite solo los dos UID nuevos.
El sistema de datos conserva `privateBeta/control` y `privateBetaMembers/{uid}`.
Una compra **no admite** cuentas ni habilita almacenamiento por sí misma.

**Dependencia actual importante:** Checkout exige admisión y datos autorizados
(`privateBeta/control.enabled` y `writesEnabled`, miembro admitido). Además,
`remoteV1` observado está cerrado. Para el ensayo integrado de beneficios reales
hay que aprobar expresamente el candidato de datos ya existente, su deploy,
control y admisiones **solo FIN-1/FIN-2**, manteniendo inaccesibles los miembros
históricos. Preparar su cierre propio con nueva identidad observada. No falsear
los controles de datos para pasar Checkout mientras el servicio sigue cerrado,
ni convertir la activación financiera en una apertura general del Planner.

### Recorrido y evidencia mínima

| Acción del propietario | Resultado que debe observar y comunicar |
| --- | --- |
| Iniciar FIN-1/FIN-2 desde Mi cuenta; comprobar protecciones independientes con el runner autorizado | Gratis inicial, separación entre sesiones y rechazo de UID ajeno/Auth/App Check; panel financiero no depende de que el Planner/IndexedDB esté montado |
| FIN-1 acepta la política y abre Checkout, una sola operación estable | Card Sandbox,99MXN/mes, términos/renovación claros. Retorno sin pago o rechazado no concede Premium. Nunca registrar tarjeta ni URL de sesión |
| Completar un pago **de prueba** autorizado y esperar confirmación del servidor | Evento firmado y estado canónico actual coincidentes, recibo y derecho `billingEntitlements` de source payments-backend. El redirect del navegador no concede beneficios |
| Perder deliberadamente una respuesta/repetir el mismo comando y reenviar el mismo evento en herramientas Sandbox autorizadas | Recuperación por IDs originales; no segundo Checkout/Customer por reintento, sin duplicar recibo/derecho. Alterar el comando con el mismo ID se rechaza; ante incertidumbre consultar antes de reintentar |
| FIN-1 guarda una foto Premium; FIN-2 permanece Gratis | Guardado confirmado y lectura privada propios; FIN-2 no accede a la fotografía ni añade una nueva. No modificar datos históricos para comprobarlo |
| Abrir Customer Portal con FIN-1 y cancelar renovación al final del período | Gestión de su propio Customer; Premium sigue hasta el fin pagado. FIN-2 no administra la suscripción ajena. Con datos pausados, gestión financiera legítima sigue disponible |
| Revisar duplicados/desorden y retorno a Gratis por estado Sandbox verificable | Estado canónico domina al orden del evento; no amplía por impago. Texto sigue editable y fotografías previas conservadas. No alterar fechas del servidor para simular vencimiento ni dar por probado un vencimiento no observado |
| Consultar configuración de avisos y revisar buzón | Registrar por separado opciones activadas, eventos observados y **correos efectivamente recibidos**. No trasladar la aceptación MAIL-1 de Auth a correos financieros |

No es necesario repetir todo el corpus de reembolsos/disputas de pruebas locales
para llegar a la primera suscripción. El ejecutor no hace esos cambios de dinero;
si se añade un caso de Dashboard Sandbox debe aprobarse expresamente y conservar
la vinculación de factura/período. Las comprobaciones no realizadas siguen pendientes.

Informe automático seguro propuesto: run ID, commit/hash, etapas, códigos de
respuesta, idempotencia/aislamiento, booleanos de recibo/derecho/controles y
comparación protegida. Sin correos, UID publicados, tarjetas, tokens, firmas,
secretos, URLs Checkout/Portal o payloads. Distinguir inferencia cliente,
verificación de servidor y observación manual; ningún éxito sustituye otra capa.

### Cierre y recuperación de la misma ventana

1. Cerrar **nuevos Checkout** (`checkoutEnabled:false`); inspeccionar operaciones
   inciertas y recuperar con el mismo ID/recibos/estado canónico, sin doble cobro.
2. Resolver suscripciones y sesiones de prueba pendientes mediante gestiones
   autorizadas. Cerrar Fullhouse **no cancela** renovaciones/sesiones ya emitidas.
   Mantener temporalmente gestión y webhook si hacen falta para conciliarlas;
   esa ventana y su alcance también deben quedar aprobados.
3. Cerrar controles financieros por UID y general; deshabilitar destino Stripe
   después de resolver entregas pendientes. Restaurar el candidato financiero
   cerrado aprobado, desmontar referencias de secretos y verificar ambos
   endpoints. No reutilizar una release de `remoteV1` para restaurar billing.
4. Cerrar datos/admisiones de FIN-1/FIN-2 mediante el mecanismo ya existente y su
   autorización separada; restaurar Hosting habitual si hubo candidato temporal.
   Comparar A/B/C/D/MAIL-1 y E protegido antes/después y conservar uso/recibos.
5. Retirar solo asignaciones temporales; revocar las claves de ensayo una vez que
   no haya conciliación pendiente y deshabilitar versiones de secretos según el
   plan de rotación aprobado. No destruir inmediatamente la evidencia ni borrar
   datos, Customers, revisiones o tombstones. Verificar el cierre sin valores sensibles.

Ante fallo de deploy, permiso insuficiente, firma, inventario o respuesta perdida:
parar la etapa, conservar journal y candidato, diagnosticar solo lo afectado.
No reintentar pagos, ampliar IAM, eliminar/recrear recursos o marcar éxito de forma
automática. La reversión de código no revierte transacciones ya aceptadas en Stripe.

## Consumo, costes y decisiones pendientes

Límites existentes propuestos:20 peticiones/minuto/UID, lease3min, horizonte de
idempotencia23h y expiración estable de Checkout1h. SDK timeout15s sin reintento
monetario automático; cuerpo usuario16KiB y webhook256KiB. Inventarios acotados20,
hasta5 facturas pertinentes por suscripción: el exceso exige revisión, no aceptación
parcial. Ninguno es una cuota comercial de guardados ni un límite duro de gasto.

Dos Functions min0/max1 pueden consumir dos instancias simultáneas más builds.
Costes potenciales: Functions/Run CPU/RAM/solicitudes, Firestore/recibos/transacciones,
accesos y versiones Secret Manager, compilación, Artifact Registry/fuentes/logs,
red y verificaciones de App Check/Fraud Defense. Sandbox no mueve dinero real,
pero Google Cloud sí puede facturar. Mantener el presupuesto/alertas de Staging ya
aprobados; no prometer que100MXN o5USD sean topes garantizados. Registrar consumo
antes/después y alertas/error rates; sin nueva auditoría de precios en este cierre.
No registrar cuerpos de webhook, cabeceras de autenticación, secreto o PII en logs.

Referencias para la ejecución futura, no evidencia de inspección nueva:
[claves restringidas](https://docs.stripe.com/keys),
[webhook y firma](https://docs.stripe.com/webhooks/signature),
[Checkout de suscripciones](https://docs.stripe.com/payments/checkout/build-subscriptions),
[Portal](https://docs.stripe.com/customer-management),
[avisos](https://docs.stripe.com/billing/revenue-recovery/customer-emails),
[Secret Manager en Functions](https://firebase.google.com/docs/functions/config-env#secret_parameters).

**Siguiente acción mínima:** el propietario revisa y fusiona PR56 si la acepta.
Después autoriza una sola entrega de integración focalizada (candidato/secretos
separados/runner/Mi cuenta) y confirma FIN-1/FIN-2, textos/URLs legales, permisos y
presupuesto. Solo con su manifiesto final se solicitarán las autorizaciones
independientes de recursos/IAM, cada despliegue, apertura y pago Sandbox. Hasta
entonces no hay credenciales que solicitar ni comandos de mutación que ejecutar.

Para lanzamiento siguen pendientes privacidad/custodia/baja comercial, soporte,
fiscalidad, avisos/entrega, tooling/tar, las siete tareas visuales de PR53,
bienvenida opcional y gestión desde Gratis de PR55, UX, BUG05 y seis TODO históricos.
Este plan no autoriza live, usuarios externos, cambios de precio/Portal/métodos,
renovaciones Premium manuales ni nuevas políticas de retención.
