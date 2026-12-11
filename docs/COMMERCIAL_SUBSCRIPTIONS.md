# Suscripciones v1 · integración simulada y preparación de Sandbox

Base: PR54 fusionada en `b406bdf2984e2b45ec1e9425ab8ffc01170ac65b`.
Rama: `feat/commercial-subscriptions-v1`. **Implementación simulada aceptada funcionalmente por el propietario14/15
sobre8f2341c; bienvenida opcional y Stripe Sandbox pendientes.**

## Continuación tras fusión

PR55 fue fusionada en8ebec2c. La preparación actual de conexión con Stripe se
encuentra en [Stripe Sandbox v1](COMMERCIAL_STRIPE_SANDBOX.md): precio99MXN
aprobado, política financiera por período, endpoints/secretos/IAM preparados y
cerrados. Su evidencia local y limitaciones son independientes de esta aceptación
simulada histórica. La UI publicada y el backend de datos no se activan.

## Cierre funcional de PR55

El propietario comunicó **14/15 comprobaciones satisfactorias en Windows/Chrome**
sobre `8f2341c43a4454dbcccc22eadc5aaf4f673f243a`. Acceso, Premium simulado,
cinco minutos de estabilidad, pestañas, foto/guardado según su comprobación,
recarga, administración/cancelación, período pagado, regreso a Gratis sin recarga,
bloqueo de fotos nuevas, conservación de anteriores, edición/guardado y mejora
visual de administración aceptados. **Bienvenida opcional sin comprobar.**

Fases separadas del propietario:17/17 iniciales con observaciones;5/14 focalizadas
con bloqueos y nueve sin comprobar;14/15 finales de estabilidad. Ninguna fase
se suma a las pruebas automatizadas de Codex. No se atribuyen al propietario
hashes, recibos, informes o comprobaciones de almacenamiento no comunicados.

El propietario acepta avanzar con dos observaciones aplazadas: revisar el acceso
a administración después de volver a Gratis (suscripción activa, historial
financiero y resolución de pagos, sin impedir gestiones legítimas); ausencia de
bienvenida observada, cuya opción sigue sin aceptación manual definitiva.

Seguridad comunicada por el propietario: amenaza retirada de las permitidas,
protección en tiempo real activa, antivirus actualizado y examen completo sin
amenazas pendientes. VirusTotal: aproximadamente60 motores y cero detecciones,
**sin verificación independiente**. Examen sin conexión omitido por decisión del
propietario; clasificación oficial de Microsoft pendiente. No se certifica falso
positivo ni ausencia absoluta de malware. La investigación estática de Codex
permanece histórica y no se repite. El ZIP594dad0 sigue retirado; sin excepciones
ni desactivación de protecciones.

[Detalle de aceptación, seguimiento de seguridad y resultados](COMMERCIAL_SUBSCRIPTION_STABILITY.md).
ZIP ensayado sin reconstrucción:368359 bytes,20 archivos, SHA-256 histórico
`7a9535c65917150cfb2db41c661604a5a5a66d16212c9f45e6be94009606b072`.
[Distribución e instrucciones conservadas](../examples/subscriptions/README.md).
Las49/49 por Node22/24, TypeScript y Chromium prolongado son evidencia previa de
Codex; no se repitieron. La aceptación del propietario acredita uso de la demo en
Windows/Chrome, no Stripe Sandbox, endpoints reales, cobros o apertura comercial.
Backend observado `remotev1-00014-vog` y controles reales cerrados, intactos.

Las secciones siguientes conservan la evidencia histórica de las revisiones
anteriores. No sustituyen esta guía ni autorizan reutilizar el ZIP señalado o
hashes/planes de otras releases.00014-vog y defaults reales cerrados, intactos.

## Registro histórico: permisos y presentación tras e8d8dea

**Evidencia del propietario, separada:** pudo acceder en Windows/Chrome con la
corrección de rutas y comunicó **17/17 comprobaciones favorables**, con observaciones
y un fallo de permisos. Mi cuenta pasaba a Gratis, pero el Planner permitía añadir
fotos hasta recargar; aparecía trabajo pendiente y se podía seguir editando.
**No constituye aceptación definitiva.** No tenemos una inspección del servidor
original del propietario para afirmar qué fotos suyas llegaron a confirmarse.

**Reproducción de Codex antes de corregir:** sobre el ZIP exacto de e8d8dea, una
foto confirmada y una nueva después de terminar Premium: dos visibles, una en el
servidor. Este rechazó el segundo guardado con `permission-denied`; cabeza, huella
y foto anterior permanecieron idénticas. La interfaz quedó en `attention`.
La causa comprobada: `refresh()` de suscripciones actualizaba el panel, pero no
el caché independiente de permisos que consultaba el Planner. No era concesión
válida del servidor ni evidencia de que «Todo guardado» cubriera la foto nueva.

### Una vista de permisos y comprobaciones sensibles

- Un controlador por sesión publica conjuntamente plan de pagos y permisos del
  almacén, obtenidos del servidor simulado. Si difieren, fallan o pertenecen a una
  sesión anterior, no concede beneficios. Las respuestas invalidadas se descartan;
  solo hay una actualización de esa pareja en vuelo. No se cambian las reglas
  del backend ni el formato de derechos.
- Pago, cancelación, simulador y **Comprobar pago y plan** usan esa misma vista.
  Premium se conserva hasta el fin pagado después de cancelar la renovación;
  fin efectivo, reembolso o revocación bloquean fotos nuevas sin recargar.
- Cada foto consulta permisos antes de empezar, después de proteger el original
  y después de su lectura/procesamiento asíncrono, antes de añadirla. El guardado
  sigue validándose en servidor: una revocación posterior a la última consulta
  puede rechazar el candidato; no se transforma ese rechazo en éxito.
- Otras pestañas reciben únicamente una notificación para consultar sus propios
  permisos; ningún plan ni identidad enviados por el canal concede derechos.
  También se comprueba al recuperar foco/visibilidad y cada 15 segundos mientras
  la pestaña está visible. Otro perfil no comparte BroadcastChannel: depende de
  estas consultas y de las comprobaciones sensibles. No se promete actualización
  visual instantánea en una pestaña suspendida o sin red.
- La prueba detectó además una inconsistencia del reloj **solo del simulador**:
  renovar después de reembolsar debía avanzar al fin del período del proveedor,
  no al fin del derecho ya recortado. Se corrigió ese reloj, conservando las
  validaciones de pago y el límite técnico de consultas.

### Recuperar texto sin modificar el candidato rechazado

Fotografía visible en el Planner, original en IndexedDB, candidato protegido y
revisión confirmada son estados distintos. El informe seguro compara sus cantidades y
huellas; la recuperación consulta el recibo antes de separar el trabajo. El
informe no contiene imágenes, correo, UID o tokens. Los originales no
se eliminan al revocar Premium y las fotos anteriores siguen consultables.

Si un candidato con foto nueva ya quedó rechazado, los cambios siguientes siguen
protegidos detrás de ese candidato. No se vuelve a enviar otro contenido con su
ID/base/hash. En **Mi cuenta → Guardado y recuperación**:

1. Exportar la secuencia pendiente y los originales. Mantener abierto el servidor.
2. Pulsar **Preparar copia de texto y fotos confirmadas**. Se comprueba que no
   exista un recibo de la operación y que la base revisada siga siendo la actual.
3. Revisar cuántas referencias de fotos no están en esa revisión confirmada.
   Cancelar deja intacta la secuencia. **Crear y sincronizar copia** archiva primero
   toda la secuencia anterior y crea un candidato nuevo, con ID nuevo, para los
   cambios de texto y las fotos que sí están en la revisión confirmada actual.
4. Comprobar confirmación o atender el error. La secuencia original archivada y
   los originales siguen disponibles para exportación; no se declara su envío.

La selección es conservadora: no añade fotos que solo estén en otra revisión
histórica ni cambia su propietario. Base modificada, cuenta distinta, recibo
existente o candidato cambiado bloquean esta recuperación. Si cambia la cabeza
justo durante la operación, se conserva el archivo previo y se detiene la nueva
publicación; no se fusiona automáticamente. El botón exige estar fuera de un
formulario sin enviar y de cualquier otra operación protegida.

### Mi cuenta, pagos y bienvenida

Mi cuenta presenta identidad/plan y apartados plegables de Suscripciones, Acceso
y seguridad, Preferencias, Guardado y recuperación y Cerrar sesión. Se trasladan
los controles existentes con sus handlers y guardas; las superficies de seguridad
son uniformes. La regresión sin suscripciones detectó y corrigió la búsqueda del
botón de cierre después de separar su contenedor del documento. Las experiencias
sin pagos conservan seguridad, preferencias, recuperación y cierre protegido.

Suscripciones destaca Gratis/Premium, 99 MXN mensual experimental, límites 3/5/10
o 50/50/100 y fotos privadas. Las cuotas comerciales de guardados no aparecen en
la presentación; la política y la protección técnica siguen en el contrato.
Cancelación muestra su fecha de fin; Checkout y Portal locales tienen composición
adaptable, cinco paletas y ambos modos de superficies. Cancelar exige confirmar
la fecha pagada. Son simulaciones: las páginas reales posteriores serán de Stripe.
No hay un formulario propio de tarjetas ni un pago real.

**Ensayo de pagos → Probar primera bienvenida** permite ver la introducción de
la demo sin reescribir las preferencias existentes ni reproducirla en cada acceso.
No altera el Auth real de PR54. Las demás tareas visuales aplazadas se conservan.

### Evidencia nueva de Codex y límites

- 7/7 regresiones nuevas de permisos/recuperación, Node24.22.1 y22.23.5; junto a
  las cuatro del artefacto/lista pública: **11/11 por versión**.21 regresiones de
  onboarding aprobadas con Node24, incluida compilación Staging de13 archivos.
  TypeScript de Auth, remote-client y suscripciones aprobado.
- ZIP final extraído: Chromium con foto realmente confirmada en el servidor
  local; cancelación sin pérdida anticipada, expiración sin recarga, permisos
  retirados durante FileReader y durante una petición de guardado retenida;
  rechazo sin recibo/cambio de cabeza, original y candidato inmutables, texto en
  cola, cancelación y confirmación de recuperación con ID nuevo y archivo exacto
  del paquete anterior. Tres originales conservados, una foto confirmada y texto
  posterior confirmado. Dos pestañas de una cuenta y otra cuenta aislada.
- 20 combinaciones (cinco paletas × dos superficies × escritorio1440/móvil390)
  en Mi cuenta y Portal, Checkout en ambos anchos; informe seguro verificado y
  bienvenida de prueba sin modificar preferencias. Sin errores JS ni overflow
  horizontal. Dos recorridos de pago y diez escenarios de acceso del ZIP
  conservan las guardas anteriores, incluidos separadores Windows simulados.
- Componente compartido sin suscripciones: Chromium1440/390, seguridad,
  preferencias, recuperación, formulario sin enviar protegido, cierre y datos
  locales anteriores intactos. No equivale a Chrome/Windows o teléfono físico.

No se repitieron emuladores, auditorías de infraestructura, suites generales o
ensayos reales. El servicio de pagos, gateway, adaptador Stripe, backend de datos,
reglas, dependencias y locks no cambian en esta revisión. Las actualizaciones del
cliente y presentación invalidan futuras aprobaciones de artefactos/planes;
**no reutilizar hashes o autorizaciones de otras releases**. El backend observado
`remotev1-00014-vog`, sus pines históricos y los defaults cerrados siguen intactos.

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
En aquella corrección no cambiaron los módulos compartidos de sesión, almacén
y Planner. La revisión posterior de permisos descrita arriba adapta el puente
de interfaz de forma optativa, sin cambiar el protocolo de persistencia.

### Identidades históricas de ZIP conservadas

- 594dad0:365295 bytes,20 archivos; SHA-256
  `22026c80592296ae14462b56f85277d1dd951ec699b3bba28852690e528f5300`.
  **Señalado por Defender, retirado de aceptación; no ejecutar.** Solo lectura
  estática durante esta investigación, sin confirmarlo como falso positivo.
- e8d8dea:357202 bytes; SHA-256
  `8a5ddfa9fd3e04fe519814e273954252840de75f7c1b0a3ae6402ab54f3751d4`.
  Acceso Windows corregido, antes del arreglo de permisos; evidencia histórica.

La descarga e instrucciones vigentes están en la guía nueva enlazada arriba.
No atribuir las pruebas históricas siguientes al ZIP nuevo ni a Windows físico.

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

En la corrección e8d8dea se conservaron sin repetir las22 pruebas de negocio,
46 regresiones Auth/onboarding/beta y13 de remote-client de bb97516. La revisión
actual repite las21 de onboarding afectadas por la presentación; no atribuye
nuevas ejecuciones al resto de aquella evidencia. No se ejecutaron suites generales, emuladores,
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

### Nueva aceptación breve: permisos y presentación

Conservar/exportar trabajo de la versión anterior antes de detener su servidor en
RAM. Extraer el ZIP nuevo en otra carpeta, iniciar el lanzador y usar datos nuevos
completamente ficticios. No reutilizar el servidor anterior con otro contenido.
No borrar datos del navegador para resolver un conflicto: exportarlos primero.

| Hacer | Dónde mirar | Resultado a comunicar, sin datos personales |
| --- | --- | --- |
| Entrar, abrir Mi cuenta y obtener Premium con pago simulado | Suscripciones; ventana Checkout | Plan,99MXN experimental, tarjetas50/50/100, fondo completo y controles claros. No hay cobro |
| Crear una actividad y una foto pequeña; esperar confirmación y descargar comprobación segura | Planner → Mi cuenta → Guardado y recuperación | saved/sin pendiente, serverBytesVerified:true, hashes confirmado/servidor iguales y una referencia en servidor; no basta verla en pantalla |
| Administrar → cancelar; probar primero Conservar, después Confirmar cancelación | Portal y Suscripciones | Fecha de finalización exacta, Premium aún vigente, foto anterior conservada |
| Ensayo de pagos → Avanzar al final del período; volver al Planner sin recargar | Suscripciones y actividad | Gratis, nueva foto no disponible; foto anterior sigue visible. Editar texto y esperar confirmación |
| En otra pestaña, entrar en la misma cuenta; renovar y terminar período desde la primera | Suscripciones en ambas pestañas; Comprobar pago y plan | Beneficios restituidos/retirados después de la respuesta del servidor, sin recarga. La notificación no sustituye esa respuesta |
| En perfil distinto, entrar con b@example.test | Mi cuenta/Planner | Plan y datos propios; ninguna importación de A |
| Revisar apartados, cinco paletas/superficies, móvil y Probar primera bienvenida | Mi cuenta, Ajustes y ventanas de pago | Controles accesibles, cierre protegido, guía de prueba sin reiniciar preferencias |

La carrera exacta de foto en curso/revocación está automatizada con FileReader y
red retenidos; no es necesario forzarla manualmente. Si aparecen fotos pendientes,
usar el procedimiento consentido de recuperación anterior y comunicar solo
cantidades/estados/hashes del informe seguro, nunca exportaciones o fotos reales.
No se acredita una foto enviada por su apariencia ni una copia local como
confirmación remota. Esta aceptación sigue siendo local, sin Stripe Sandbox.

### Recorrido breve de aceptación local

| Hacer | Dónde mirar | Resultado y evidencia a comunicar |
| --- | --- | --- |
| Entrar como `a@example.test`, clave inventada >=8 caracteres | Mi cuenta → Suscripciones | Gratis, 3/5/10; precio experimental99MXN, sin cobro |
| Contratar y rechazar/dejar pendiente en la ventana nueva; volver y comprobar | Mi cuenta | No Premium; pendiente exige resolver esa misma sesión, no crear otra |
| Usar Continuar pago pendiente si quedó abierta y confirmar pago simulado; comprobar | Mi cuenta | Premium,50/50/100, fecha conocida y nuevas fotos sujetas a reglas existentes |
| Crear meta/rutina/actividad sintéticas, guardar y recargar; volver a entrar | Planner/guardado | Mismos datos del servidor local; candidato/recibo existentes protegen el trabajo |
| Administrar → cancelar al final; comprobar | Portal ficticio/Mi cuenta | Mantiene Premium hasta el final, datos intactos |
| Abrir Ensayo de pagos; avanzar y renovar, impago, disputa/resolución o reembolso | Mi cuenta | Estados de la tabla anterior; reloj compartido, ninguna tarjeta real |
| Avanzar al final del período y volver al Planner | Mi cuenta/Planner | Gratis; fotos anteriores consultables/exportables, nuevo texto permitido, nuevas fotos bloqueadas |
| Entrar con `b@example.test` en otro perfil | Planner/Mi cuenta | Espacio y plan distintos; no importar datos de A |
| Cerrar backend simulado y descargar comprobación segura | Mi cuenta → Guardado/recuperación | No nuevos enlaces ni acceso a datos; pagar nunca abre controles. Informe sin UID ni contenido |

Las [capturas](../examples/subscriptions/README.md) proceden de Chromium local.
El propietario comunicó17/17 favorables sobre e8d8dea, con el fallo y
observaciones documentados arriba. En aquella fase la aceptación del ZIP nuevo
estaba pendiente; la aceptación posterior14/15 se registra separadamente arriba.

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

Pendientes: bienvenida opcional, revisión de administración/historial/resolución
al volver a Gratis y clasificación oficial de Microsoft; Sandbox real, transporte
y pruebas de endpoints reales, entrega/reintentos del proveedor, custodia y baja
comercial, financiación/impuestos, documentación legal/privacidad/soporte, tooling
vulnerable/pin temporal tar, BUG05 y seis TODO históricos. Las siete mejoras de
PR53 permanecen: entrada/carga del Planner; tipografías; tonalidades y superficies
sólidas del modo completo; mención final de Mi cuenta; diseño de Mi cuenta;
retirada de iconos de ajustes preservando recuperación; parpadeo de «Metas con
dirección». La reorganización acotada de Mi cuenta en PR55 no cierra el rediseño general
aplazado ni las otras seis tareas.
