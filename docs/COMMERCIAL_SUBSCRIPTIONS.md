# Suscripciones v1 · integración simulada y preparación de Sandbox

Base: PR54 fusionada en `b406bdf2984e2b45ec1e9425ab8ffc01170ac65b`.
Rama: `feat/commercial-subscriptions-v1`. **Solo simulación local aceptada por
pruebas de Codex; Stripe Sandbox y aceptación del propietario pendientes.**

## Revisión de permisos y presentación posterior a e8d8dea — en curso

El propietario comunicó17/17 comprobaciones favorables en Windows, con
observaciones visuales y un fallo bloqueante de permisos. No es aceptación final.
La evidencia anterior de rutas Windows se conserva abajo.

Codex reprodujo sobre el ZIP de e8d8dea: Mi cuenta Gratis tras finalizar Premium,
dos fotos visibles, pero solo una confirmada. El servidor simulado rechazó el
nuevo guardado con permission-denied; cabeza/huella y foto anterior intactas. Esto
verifica la reproducción local, no inspecciona los datos originales del propietario.

Checkpoint de implementación: vista única de permisos confirmados, consultas
antes y después de preparar imágenes, recuperación consentida en copia independiente
y cambios de presentación.7/7 regresiones locales de permisos/recuperación y dos
recorridos de pago Chromium1440/390 aprobados. La nueva matriz de fotos, pestañas,
visualización y ZIP final se está completando; el ZIP publicado anteriormente no
contiene este checkpoint. Sin operaciones reales ni apertura del backend.

## Corrección de la demostración descargable tras bb97516

El propietario confirmó que el lanzador, servidor y acceso ficticio funcionaban
con Windows/Chrome, pero el Planner no aparecía y quedaba el aviso de invitación.
**No completó la aceptación de suscripciones.** Esta observación es distinta de
las pruebas automatizadas anteriores, que no cubrían las rutas nativas de Windows.

Codex conservó y extrajo el ZIP anterior, SHA-256
`679808176b9051665e70cb407e453524f2d305ae8d9a7ecb8da25bffcfc71656`.
Con clic normal, Chromium/Linux lo abrió en perfil normal y privado. Al ejecutar
**ese mismo ZIP intacto** con los separadores que produce Windows en
`path.relative`, se reprodujo exactamente el bloqueo: datos comprobados y «Todo
guardado», iframe cargado sin aplicación, aviso antiguo y ausencia de
`workspace-open`. React y ReactDOM recibían404; después aparecía `React is not
defined`. IndexedDB estaba disponible. No fue un fallo de verificación del correo,
cuota, CSP permisiva o de los servicios reales.

La causa es la validación estática del servidor local: esperaba
`vendor/react…` y Windows devuelve `vendor\react…`. La corrección normaliza ambos
separadores y usa una lista **exacta** de recursos públicos. Se conservan la
barrera del directorio, MIME, CSP, origen/Host, límites y autenticación. No se
sirven `serve.cjs`, configuración ni scripts vendor ajenos.

La demo ahora explica en el formulario que no hace falta registrar las cuentas
`@example.test`, que la verificación es automática y que no se envían correos.
Distingue apertura del almacén, comprobación de datos y carga del Planner. Retira
el aviso de invitación obsoleto y no muestra «Todo guardado» como sustituto de una
interfaz que no inició. Conserva las guardas de cierre: se quitó el aviso estático
redundante que provocaba cambios de presentación durante el vaciado de borradores;
no se ignora ningún fallo de copia local.

Ante IndexedDB ausente, denegado, bloqueado o sin capacidad: mensaje comprensible,
ningún fallback que sustituya datos, diagnóstico descargable sin UID/correos/tokens
y reintento en el mismo ámbito. Una apertura aún pendiente no se duplica. Si faltan
recursos, se permite recargar únicamente el iframe de la cuenta activa antes de
que haya un Planner registrado. Si ya inició parcialmente, se dirige a recuperación
en lugar de sustituirlo. Cambio de sesión invalida los mensajes y reintentos viejos.
Los módulos compartidos de sesión, almacén y Planner permanecen intactos.

### ZIP corregido y aceptación pendiente

[Descargar ZIP de la rama](../examples/subscriptions/Fullhouse-Subscriptions-v1.zip)
· [SHA-256](../examples/subscriptions/Fullhouse-Subscriptions-v1.zip.sha256)

- Archivo: `Fullhouse-Subscriptions-v1.zip`;20 archivos,357202 bytes.
- SHA-256: `8a5ddfa9fd3e04fe519814e273954252840de75f7c1b0a3ae6402ab54f3751d4`.
- Incluye `serve.cjs`, `Iniciar Fullhouse.cmd`, LEEME y licencias; sin instalación
  de paquetes, credenciales o conexión necesaria después de descargar.

Windows: conservar las copias anteriores. Si ya se hicieron cambios en el servidor
ficticio en memoria, exportarlos antes de detenerlo. Detener solo el servidor
anterior de la demo, extraer el ZIP completo en una carpeta nueva e iniciar el
lanzador. Alternativa en PowerShell: `node .\serve.cjs`. Abrir
`http://127.0.0.1:5173`; no borrar datos del navegador ni otras carpetas de Fullhouse.

1. En Chrome normal, entrar con `a@example.test` y una clave inventada. No registrar
   previamente ni esperar un correo.
2. Confirmar Planner visible a ventana completa y abrir Mi cuenta → Tu suscripción.
   Esperar Gratis y los controles de contratación simulada.
3. Repetir el acceso en incógnito. No equivale a exigir persistencia de IndexedDB
   después de cerrar todas las ventanas privadas.
4. Continuar el recorrido de pago simulado de abajo. Comunicar acceso, Mi cuenta y
   resultado del ensayo; si falla, descargar el diagnóstico de acceso sin enviar
   respaldos, contraseñas o datos personales. El diagnóstico no exporta bases
   inaccesibles ni acredita conservación permanente.

**Chrome sobre Windows físico está pendiente de nueva aceptación del propietario.**
No está disponible aquí. La evidencia nueva de Codex es Chromium156/Linux, perfiles
normal y privado, comportamiento de rutas Windows reproducido y Node22/24; no se
atribuye a una ejecución nativa de Windows.

### Comprobaciones focalizadas de esta corrección

- 4/4 Node24.22.1 y22.23.5: recursos con rutas POSIX/Windows, denegaciones,
  aislamiento del artefacto/almacén y ausencia de secretos/servicios reales.
- TypeScript de la demo aprobado y ZIP compilado, empaquetado y extraído.
- 10 escenarios Chromium **sobre el ZIP entregado**: acceso mediante botón normal,
  Planner visible/Mi cuenta/cierre, perfiles persistentes/privados,1920/1440/390px,
  rutas Windows simuladas, IndexedDB ausente/denegado/bloqueado/cuota, espera sin
  doble apertura/cambio de cuenta y fallo de recursos con reintento. También se
  comprobó reintentar para otra cuenta sin recargar el iframe antiguo. Copias de
  otra cuenta y `fullhouse-v01` intactas. Errores de recursos intencionales se
  distinguen de los recorridos positivos, que no tuvieron errores JS ni red externa.
- Dos recorridos de pago Chromium1440/390 repetidos desde ese mismo ZIP: rechazo,
  pendiente/continuación, Premium, Portal, cancelación, fin y comprobación segura.
- Node22: arranque de ese ZIP con rutas Windows simuladas, React/ReactDOM200 y
  archivos privados/ajenos404. No se debilitaron guardas para hacer pasar el cierre.

Las22 pruebas de negocio de pagos,46 regresiones Auth/onboarding/beta y13 de
remote-client de bb97516 se conservan como evidencia previa, **no se repitieron**:
sus componentes no cambiaron. No se ejecutaron suites generales, emuladores,
auditorías, Firebase/Stripe reales, deploy, IAM o admisiones.

Reproducir con Node24, Python3 y Chromium disponibles en el entorno de pruebas:

```bash
npm run check:billing
node --test tests/billing-demo-public.test.cjs tests/billing-artifact.test.cjs
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:billing:startup:browser
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:billing:browser
```

Sin `FULLHOUSE_BILLING_ZIP`, ambos runners compilan, empaquetan y extraen un ZIP
nuevo antes de ejecutarlo. Para generar otro archivo revisable, elegir salidas nuevas:

```bash
npm run build:billing-demo -- --out dist-subscriptions-access-review
python3 scripts/package-subscription-demo.py dist-subscriptions-access-review Fullhouse-Subscriptions-review.zip
```

Python solo se usa para empaquetado/pruebas, no es requisito del ZIP de Windows.
No hay nuevos paquetes npm. Una distribución modificada requiere su propio hash
y aceptación; no se reutiliza el ZIP defectuoso ni autorizaciones de despliegue.

## Qué puede probarse ahora

Mi cuenta permite consultar Gratis/Premium, precio experimental de **99 MXN/mes**,
estado de pago, final del período, contratar, comprobar y administrar/cancelar.
La demo utiliza el Planner real, `RemoteSession`, guardado asíncrono, IndexedDB,
recibos, exportación y recuperación existentes. El servidor local utiliza el
mismo verificador v1 de cuotas y medios privados; no replica sus reglas.

La experiencia publicada habitual no importa este cliente de pagos. Mi cuenta
solo mueve la sección opcional si un cliente aislado la proporciona. No se
modifican `app.tsx`, `app.js`, el SDK Firebase, los RPC de datos ni las reglas.
La demo posee base/prefijos nuevos `fullhouse-lab-billing-v1` y
`fullhouse-billing-demo:v1:`: no adopta candidatos de otros laboratorios,
Staging ni `fullhouse-v01`.

| Plan | Metas activas | Rutinas | Pasos por rutina | Nuevas fotos privadas | Ventana activa prevista |
| --- | ---: | ---: | ---: | --- | ---: |
| Gratis | 3 | 5 | 10 | No | 30 días |
| Premium | 50 | 50 | 100 | Sí, con cuotas existentes | 365 días |

Se conservan presupuestos, cuotas técnicas, límite v1 de 8 MiB y conservación
previa. **No hay cuotas comerciales de guardados diarios o mensuales.** Esta
entrega no recorta historial ni ejecuta mantenimiento, cobros o eliminación.

## Arquitectura y límites de confianza

- `billing/service.cjs`: lógica independiente del proveedor. Identidad Firebase,
  cliente del proveedor, estado comercial, derecho efectivo y admisión separados.
- `billing/stripe-adapter.cjs`: único adaptador real preparado, **no desplegado**.
  El servidor fija producto, precio, moneda, cantidad, configuración de Portal y
  URL de retorno. Solo un precio mensual MXN y tarjeta; sin descuentos ni pruebas.
- `billing/gateway.cjs`: verifica token Auth con revocación, proyecto/issuer,
  correo verificado y App Check de la aplicación exacta. Las funciones de
  verificación se inyectarán desde Firebase Admin en un futuro transporte.
  Origen exacto de Staging. `enabled` y `clientEnabled` cerrados por defecto.
- Webhook independiente: cuerpo **Buffer original**, firma del SDK, tolerancia
  de cinco minutos, API exacta, modo test y cuenta standalone. No acepta identidad
  de usuario como sustituto de la firma. No cambia Auth/App Check de `remoteV1`.
- No hay entrada de Functions, configuración de deploy ni inicialización Admin
  añadidas al backend vigente. El transporte HTTP/Firebase de estos nuevos
  endpoints y sus secretos todavía deben empaquetarse/revisarse antes de Sandbox.

El contrato de proveedor contiene `verifyConfiguration`, `createCustomer`,
`customer`, `createCheckout`, `checkout`, `portal`, `eventCustomer` y `snapshot`.
Otro proveedor podría implementar ese contrato; no se implementa ahora.

### Datos privados del servidor

| Ruta | Finalidad |
| --- | --- |
| `billingAccounts/{uid}` | Cliente único, estado comercial, período acreditado, lease con fencing, control técnico de consultas y sesión Checkout pendiente |
| `billingAccounts/{uid}/operations/{operationId}` | Comando estable y huella de sus parámetros seleccionados por servidor |
| `billingCustomers/{customerId}` | Relación inversa UID/cliente, exclusiva y transaccional |
| `billingWebhookReceipts/{eventId}` | Identidad/huella del cuerpo, recibido/aplicado/ignorado; sin cuerpo original ni firma |
| `billingEntitlements/{uid}` | **Formato existente de ocho campos**, origen `payments-backend`; no se amplía el contrato del Planner |

No se persisten tarjetas, contraseñas, correos de facturación, tokens Auth/App
Check, firmas o cuerpos de webhooks. UID/IDs del proveedor siguen siendo datos
personales seudónimos: acceso exclusivamente servidor; nunca deben exportarse
como informe público. Ningún cliente elige el UID destino de una operación.

Firestore conserva cierre al cliente. La futura identidad de pagos necesitará
leer controles y escribir sus documentos/derechos; no deberá escribir admisiones,
cuotas o datos del Planner. IAM de Firestore no proporciona aislamiento por
colección: revisar identidad separada y permisos de base antes de desplegar.
La eliminación por UID existente **aún no incluye estos nuevos documentos ni al
proveedor**: integrar custodia, bajas, recibos financieros y obligaciones legales
antes de permitir información comercial real. No se altera ese contrato aquí.

## Confirmación e identidad

Un lease de 180 s por UID, con contador/identificador y comprobación transaccional,
serializa creación y conciliación. No se mantienen transacciones abiertas durante
Stripe. Una respuesta que perdió el lease no publica beneficios. El cliente y
la sesión tienen claves idempotentes estables; una sesión abierta se reutiliza,
incluso si se solicita desde otra pestaña. Una suscripción activa/incompleta
impide crear otra automáticamente. Varias suscripciones o inventarios paginados
no completos bloquean la conciliación y requieren revisión.

Un comando no puede reutilizar su ID para Portal u otra configuración. Tras una
sesión terminada se exige un comando nuevo explícito. Ante respuesta incierta,
reintentar el mismo comando/conciliar; no generar clientes o suscripciones nuevas.
Las claves enviadas al proveedor se derivan de la cuenta y del comando; dos UID
con el mismo ID no comparten Checkout/Portal. Se comprueba además el propietario
de la sesión devuelta. La ventana conservadora es **23 horas**, inferior a las 24 horas de conservación
mínima documentada de claves idempotentes de Stripe. Fuera de ella se bloquea y
se exige inspección manual, sin reintentar a ciegas una clave ya retirada.

Checkout crea la relación en servidor y reserva la sesión. **La redirección no
concede Premium.** La conciliación consulta cliente, suscripción, factura, línea
mensual, InvoicePayment, PaymentIntent y Charge actuales. Exige tarjeta cobrada,
propiedad correcta, importe/moneda exactos y período verificable. Saldo, pagos
manuales, múltiples líneas, prorrateos, descuentos y cantidades distintas quedan
fuera de este primer contrato.

Los eventos firmados identifican qué cuenta conciliar; no aplican directamente
su contenido comercial ni su fecha como estado actual. Se vuelve a consultar
al proveedor bajo lease. Un recibo aplicado evita procesar el duplicado; mismo
ID con otro cuerpo se rechaza. Un fallo deja el evento reintentable y no devuelve
una confirmación de aplicación. El futuro transporte debe traducir fallos a
respuesta no-2xx y no registrar el error bruto del SDK. Los estados de Stripe
son eventualmente consistentes; no se promete una transacción distribuida con
Stripe ni orden de llegada. La conciliación manual usa las mismas comprobaciones.

No se sobrescribe un derecho previo de otro origen/revisión: un cliente de
ensayos históricos requiere handoff explícito, ajeno a esta entrega.

## Política de estados propuesta para aprobación

| Situación acreditada | Beneficios | Datos existentes |
| --- | --- | --- |
| Sin pago, pendiente, rechazado o Checkout abandonado | Gratis; no basta completar la pantalla | Se conservan |
| Primer pago mensual confirmado | Premium hasta el final del período pagado | Se conservan |
| Renovación confirmada | Nuevo período acreditado; sin duplicar suscripción | Se conservan |
| Cancelación al final del período | Premium hasta ese instante; no se usa `canceled_at` como fecha de retirada | Se conservan |
| Impago de la siguiente factura | No se amplía el plazo; mantiene solo el tiempo previamente acreditado | Lectura/exportación y texto según reglas existentes |
| Expiración o cancelación efectiva | Gratis al alcanzar el final; el verificador de derechos usa el reloj del servidor incluso sin nuevo webhook | No se borra nada |
| Reembolso total **o parcial del período vigente** | Se suspenden beneficios conservadoramente, sujeto a aprobación de política | Se conservan |
| Reembolso de un período antiguo | No revoca otro período posterior correctamente pagado | Se conservan |
| Disputa abierta o perdida, incluso anterior | Suspensión conservadora; resolución `won`/`warning_closed` permite recuperar tiempo aún pagado | Se conservan |

El derecho revocado conserva `tier: premium`, origen y fechas, con estado inactivo;
esto mantiene la distinción existente de anterior Premium y su gracia. Nunca se
crea ese derecho por un pago que no se acreditó. Bajar de plan no equivale a
eliminar la cuenta: se reutilizan las excepciones para conservar sobrecuotas
previas, referencias a fotos y guardado de texto, sin permitir nuevas imágenes
ni ampliar el exceso. La retención/gracia aprobada previamente no se ejecuta aquí.

**Pagar no admite cuentas ni abre el backend.** Un webhook puede actualizar el
derecho aunque la admisión esté suspendida; el Planner sigue cerrado. Checkout
y Portal nuevos requieren admisión, backend abierto y escrituras habilitadas.
Hay protección técnica de 20 solicitudes de pagos/minuto/UID; no afecta guardados
del Planner. Un enlace Checkout ya emitido y la renovación de Stripe no se anulan
por cerrar Fullhouse: la futura reversión financiera deberá contemplar expiración
de enlaces/cancelación explícita y conciliación, con autorización separada.

## Dependencia y documentación oficial

SDK **stripe 23.3.0**, API **2026-11-18.endive**, paquete servidor separado con
lock propio, Node 22/24 (SDK requiere >=20), cero dependencias transitivas runtime.
Instalación limpia `--ignore-scripts`; no scripts de instalación aprobados. Locks
raíz/remote y tar no cambiados. Auditoría focalizada del nuevo paquete: **0**.
No se repitió ni se declara corregida la auditoría de herramientas de PR54.

Referencias oficiales para la revisión posterior de Sandbox:

- [SDK fijado y versión de API](https://github.com/stripe/stripe-node/blob/v23.3.0/src/apiVersion.ts).
- [Tipos oficiales SDK: Checkout](https://github.com/stripe/stripe-node/tree/v23.3.0).
- [API Checkout](https://docs.stripe.com/api/checkout/sessions/create),
  [Portal](https://docs.stripe.com/api/customer_portal/sessions/create),
  [versionado](https://docs.stripe.com/api/versioning).
- [Firmas y webhooks](https://docs.stripe.com/webhooks),
  [idempotencia](https://docs.stripe.com/api/idempotent_requests),
  [cancelación](https://docs.stripe.com/billing/subscriptions/cancel),
  [Sandbox](https://docs.stripe.com/sandboxes).

Se consultaron también las instrucciones del README oficial del SDK sobre
versionado, raw-body y claves idempotentes. Se fija `maxNetworkRetries:0`; el
SDK documenta que aun así puede repetir una vez una conexión cerrada, con la
misma clave estable. No se confía en ese ajuste como garantía de no repetición.

El entorno bloqueó `docs.stripe.com` con HTTP403. Se verificaron la versión y las
formas de API en el SDK oficial fijado descargado de npm y el archivo oficial de
versión en GitHub: `cjs/resources/{InvoicePayments,Invoices,SubscriptionItems,
Checkout/Sessions,BillingPortal/Configurations}.d.ts`. No se afirma haber leído
páginas inaccesibles ni validado la API contra Sandbox. La revisión manual de esas
referencias y del Dashboard forma parte del siguiente paso, no se supone resuelta.

## Demostración local y Windows

Con Node24 para las herramientas del repositorio:

```bash
npm ci --ignore-scripts
npm ci --prefix billing --ignore-scripts --engine-strict
npm run check:billing
npm run test:billing
npm run plan:billing
npm run build:billing-demo -- --out dist-subscriptions-review
node dist-subscriptions-review/serve.cjs
```

Distribución anterior retirada de la aceptación: `Fullhouse-Subscriptions-v1-review.zip`,358440 bytes,
SHA-256 `679808176b9051665e70cb407e453524f2d305ae8d9a7ecb8da25bffcfc71656`.
Arranque de la distribución y rechazo HTTP de archivos servidor/configuración
comprobados con Node22.23.5 en Linux. El lanzador reutiliza el de PR53; Windows
físico no se ejecutó de nuevo en aquella preparación; el propietario reportó
después el bloqueo de entrada corregido al inicio de esta guía. Usar el ZIP nuevo.

La carpeta de salida debe ser nueva. No se lee configuración privada, no se hace
login de CLI ni hay una opción `--run`/deploy en el plan. `planHash` se regenera
ante cualquier cambio controlado; no es autorización de despliegue. Cambiar la
presentación altera futuros controles de artefactos: no reutilizar los hashes
aprobados en PR54 ni las autorizaciones de otros ensayos.

En Windows: extraer **todo** el ZIP en una carpeta nueva, instalar Node22 o24,
abrir una terminal nueva y ejecutar **Iniciar Fullhouse.cmd**. Alternativa en
PowerShell dentro de esa carpeta: `node .\serve.cjs`. Abrir
`http://127.0.0.1:5173`; mantener consola abierta, Ctrl+C para detener. No abrir
`index.html` directamente. No requiere npm ni Internet una vez descargado.

El servidor y los pagos son en memoria. Detenerlo pierde ese estado; IndexedDB
conserva candidatos y preferencias, y no se reconcilian contra otro servidor
reiniciado automáticamente. Exportar antes de detenerlo. Usar solo datos ficticios,
perfiles descartables y correos `@example.test`; las claves inventadas no se envían
al servidor. El reloj de facturación simulado es compartido y comienza en 2030.

### Recorrido breve de aceptación local

| Hacer | Dónde mirar | Resultado y evidencia a comunicar |
| --- | --- | --- |
| Entrar como `a@example.test`, clave inventada >=8 caracteres | Mi cuenta → Tu suscripción | Gratis, 3/5/10; precio experimental99MXN, sin cobro |
| Contratar y rechazar/dejar pendiente en la ventana nueva; volver y comprobar | Mi cuenta | No Premium; pendiente exige resolver esa misma sesión, no crear otra |
| Usar Continuar pago pendiente si quedó abierta y confirmar pago simulado; comprobar | Mi cuenta | Premium,50/50/100, fecha conocida y nuevas fotos sujetas a reglas existentes |
| Crear meta/rutina/actividad sintéticas, guardar y recargar; volver a entrar | Planner/guardado | Mismos datos del servidor local; candidato/recibo existentes protegen el trabajo |
| Administrar → cancelar al final; comprobar | Portal ficticio/Mi cuenta | Mantiene Premium hasta el final, datos intactos |
| Abrir Ensayo de pagos; avanzar y renovar, impago, disputa/resolución o reembolso | Mi cuenta | Estados de la tabla anterior; reloj compartido, ninguna tarjeta real |
| Avanzar al final del período y volver al Planner | Mi cuenta/Planner | Gratis; fotos anteriores consultables/exportables, nuevo texto permitido, nuevas fotos bloqueadas |
| Entrar con `b@example.test` en otro perfil | Planner/Mi cuenta | Espacio y plan distintos; no importar datos de A |
| Cerrar backend simulado y descargar comprobación segura | Mi cuenta → Guardado/recuperación | No nuevos enlaces ni acceso a datos; pagar nunca abre controles. Informe sin UID ni contenido |

Las [capturas](../examples/subscriptions/README.md) proceden de Chromium local.
No se atribuye esta aceptación al propietario todavía.

## Pasos posteriores para Stripe Sandbox, todavía no autorizados

1. **Aprobar política:**99MXN experimental, tratamiento de impuestos/precio final,
   reembolsos parciales/disputas, renovación/cancelación, soporte y custodia fiscal.
   Aprobar que la primera integración solo acepta tarjeta y una línea sin ajustes.
2. **Propietario en Dashboard, tras autorizar configuración:** crear un Sandbox
   independiente, un producto Premium y precio mensual9900 MXN; sin trial,
   promociones ni anualidad. Configurar Portal: solo métodos de pago/cancelación
   `at_period_end`, sin cambio de producto/plan, pausa, datos de cliente o descuentos.
   Obtener IDs de cuenta/producto/precio/Portal y fijarlos solo en servidor. No usar
   el Sandbox ni credenciales de otro producto. No se crean aquí estos recursos.
3. **Preparación de endpoints, PR/consentimiento separado:** inyectar Firestore de
   Staging (proyecto verificado), Firebase Admin `verifyIdToken(token,true)` y
   App Check `verifyToken`, con errores sanitizados. Empaquetar función de usuario
   y webhook separado (rawBody original, solo POST), CORS exacto y límites de
   capacidad/coste. Mantener sus defaults cerrados. Revisar IAM mínimo, reglas
   privadas de nuevos documentos, idempotencia efectiva y bajas por UID. No
   reutilizar ni modificar `remoteV1` para pagos sin un diseño aprobado.
4. **Secretos, consentimiento separado:** guardar la clave test y firma webhook
   en el gestor de secretos del servidor, nunca en JSON público, `.env` de Git,
   Cloud Shell publicado ni mensajes. El código actual **rechaza claves live**.
   Crear destino webhook Sandbox con API exacta/eventos de `TYPES` en service.cjs;
   no usar redirección de Checkout como notificación de pago.
5. **Autorizar publicación y ensayo por separado:** dos cuentas sintéticas nuevas,
   admisiones explícitas y presupuestos conservados; no utilizar ni modificar
   A/B/C/D/MAIL-1 ni recrear E. Ensayar primer pago, rechazo/pending, renovación,
   cancelación/expiración, firma inválida, duplicados/desorden, aislamiento y cierre.
   En Sandbox sí usar tarjetas de prueba oficiales, nunca tarjetas o datos reales.
   No se han probado envío/reintentos reales del proveedor ni el enlace Stripe.
6. **Cierre autorizado y verificación:** detener nuevos Checkout/Portal del cliente,
   resolver sesiones pendientes/renovaciones en Sandbox y conciliar; conservar
   recibos y candidatos. Revisar controles cerrados y datos/uso preservados. No
   borrar documentos ni recuperar espacio como parte de esta reversión.

Stripe Sandbox no acredita cobros reales, comisiones, impuestos, disputa real,
renovaciones operativas, protección bajo carga o cumplimiento legal. Functions,
Firestore, red y secretos pueden generar costes en una conexión futura; ningún
recurso ni gasto externo se ha activado en esta entrega. No se presupone una
comisión sin revisar país, método y contrato de Stripe antes de live.

## Evidencia y pendientes

Codex:22/22 pruebas de pagos con Node24.22.1 y22.23.5;46 regresiones focalizadas
Auth/onboarding/beta y13 del adaptador durable con Node24; TypeScript Auth,
remote-client y suscripciones aprobado. Compilación de demo y Staging habitual
13 archivos comprobada por la regresión. Chromium escritorio1440 y móvil390:
Checkout, Portal, cancelación, expiración, informe, sin desbordamiento horizontal,
sin solicitudes externas ni errores JS; `fullhouse-v01` intacto. Se usa SDK real
para firma y serialización HTTP con transporte interceptado: **no Stripe remoto**.

No se repitieron suites generales, emuladores, auditorías de infraestructura ni
ensayos reales previos: no se modificó el backend de datos ni sus reglas. No se
probaron Firefox, WebKit o teléfonos físicos. Ningún despliegue ni activación.

Se conserva la observación cerrada **remotev1-00014-vog**, releasead46e174…, sin
revalidarla remotamente ni cambiar pines históricos. PR54 aceptada16/16 por el
propietario permanece evidencia anterior, no aceptación de pagos.

Pendientes: aceptación visual/funcional del propietario, Sandbox real, transporte
y pruebas de endpoints reales, entrega/reintentos del proveedor, custodia y baja
comercial, financiación/impuestos, documentación legal/privacidad/soporte, tooling
vulnerable/pin temporal tar, BUG05 y seis TODO históricos. Las siete mejoras de
PR53 permanecen: entrada/carga del Planner; tipografías; tonalidades y superficies
sólidas del modo completo; mención final de Mi cuenta; diseño de Mi cuenta;
retirada de iconos de ajustes preservando recuperación; parpadeo de «Metas con
dirección». No se declara resuelto ninguno.
