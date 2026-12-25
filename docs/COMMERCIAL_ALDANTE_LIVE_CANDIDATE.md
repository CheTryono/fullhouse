# Aldante · candidato financiero Live cerrado

## Construcción local

Desde Node 22 y con las herramientas del repositorio instaladas:

```sh
candidate="$(mktemp -d)/functions"
node scripts/build-aldante-live.cjs --out "$candidate"
cd "$candidate"
npm ci --ignore-scripts
node -e 'console.log(Object.keys(require("./index.cjs")))'
```

La compilación emite huellas de los archivos y une los locks existentes de
Firebase Admin/Functions y Stripe. Repetir en otra carpeta permite comparar
los bytes. El paquete exporta dos Functions privadas y de capacidad acotada.
Ambas responden 503. No cargan credenciales y no tienen montajes de secretos.
Es también el artefacto seco de reversión. El módulo `candidate.cjs` contiene la
conexión de servicios, separada del entrypoint cerrado. Ninguna variable
de entorno convierte el artefacto en una release abierta.

## Cobertura del primer candidato

La [revisión funcional](#revisión-funcional-de-pr77) actualiza los pendientes iniciales.

- Las fábricas Live validan proyecto, aplicación, identidad y catálogo. La
  ruta de usuario exige Auth revocación incluida, App Check, origen exacto,
  membresía y cuota transaccional. Stripe usa Endive y credenciales restringidas
  Live por responsabilidad. La credencial de conciliación carece de interfaz
  de escritura.
- Las operaciones usan un espacio de Firestore separado, relación Customer
  bidireccional, clave por cuenta y reserva antes del efecto. Una respuesta
  incierta conserva el bloqueo y el recibo pendiente. La recuperación
  administrativa de Checkout incierto todavía necesita inventariar sesiones y
  cobros antes de resolver ese bloqueo en una transacción independiente.
- Los eventos con Customer directo se verifican con firma de cuerpo original,
  versión, modo, cuenta Live y relación persistida. Los avisos duplicados no
  cambian derechos. Un cuerpo distinto con el mismo ID se rechaza. Una lectura
  canónica cuyo estado local haya avanzado se rechaza para nueva conciliación.
  Eventos sin Customer directo, incluidas ciertas disputas y reembolsos,
  requieren aún resolver la relación mediante el cargo canónico antes de
  habilitar un webhook desplegado.
- El motor acredita factura y cargo del período, conserva acceso ante
  reembolso parcial acreditado y separa reembolso total, disputa y revisión.
  La cancelación de renovación se confirma volviendo a leer la suscripción
  y conserva el período acreditado; Endive admite tanto fecha programada
  como bandera de fin de período. No se exponen mutaciones de reembolso,
  terminación inmediata ni borrado.
- Las autorizaciones Ed25519 prueban posesión de una clave fijada por el
  ejecutor, con plazo corto, acción, identidad, release, estado y uso único.
  La operación de control no se publica. Falta el circuito operativo de
  custodia, rotación, revocación y cierre con un aprobador real.
- Las reglas propuestas bloquean todo acceso directo al proyecto financiero
  aislado. Admin necesita lectura de Auth para la ruta de usuario, acceso a su
  base separada y acceso a cada versión de secreto estrictamente necesaria.
  Las reglas de cliente no limitan Admin. Antes de conectar un runtime se
  deben revisar sus permisos efectivos y el perímetro de datos.

## Renovación y correo

Resend es un candidato para volumen inicial bajo. Antes de adoptarlo, confirmar
precio vigente, identidad de remitente, política de datos y capacidad de
acreditar entregas. El adaptador de prueba usa idempotencia de envío y valida
firma Svix en los bytes originales. El worker persiste el intento antes del
envío, separa aceptación, entrega y rebote, y conserva un envío incierto para
conciliación. Evidencia recibida antes de registrar Message ID se rechaza para
reentrega o conciliación. Quedan pendientes programador durable, identidad de
ejecución, confirmación de entrega externa y conciliación de respuestas perdidas.

Ante falta de evidencia, el worker solicita a Stripe cancelar la próxima
renovación y relee la suscripción. Conserva el resultado como
`subscription-stop-observed`, con `invoiceRaceUnverified:true`. Un worker
caído o tardío puede perder la carrera con Stripe. La API de cancelación
observada en simulación no acredita que no exista factura o cobro en curso.
**La apertura permanece bloqueada** hasta demostrar un mecanismo preventivo
con verificación de factura, PaymentIntent, tiempo de seguridad y modo seguro
ante worker caído. No reactivar ni producir cargos retroactivos.

## Documentos, soporte y decisión de salida

Los [documentos v3](legal-v3/README.md) y la
[matriz Live](COMMERCIAL_ALDANTE_LIVE_FOUNDATION.md#matriz-documental-live)
siguen siendo la referencia privada. Mantener versión y fuentes de FIN-02.
Para una edición comercial faltan nombre y domicilio confirmados desde la
ficha privada, validación de impuestos y CFDI, tratamiento de terminación
inmediata y devoluciones, procedimientos ARCO, retención y canales de soporte.
Aprobar los textos exactos antes de publicar. No enviar datos privados por PR.

Procedimiento propuesto: recibir solicitudes en el buzón aprobado, verificar
identidad por el procedimiento que apruebe el propietario, registrar alcance y
responsable, conciliar evidencia canónica y confirmar por el mismo canal seguro.
Para cobro incierto, detener aperturas y nuevas renovaciones por un medio
verificado en Stripe, preservar los identificadores y conciliar antes de
reintentar. El rollback cerrado no cancela suscripciones en Stripe.

Antes de la aceptación Live quedan el cableado y compilación de **Mi cuenta**,
la revisión exacta de los [borradores comerciales](COMMERCIAL_ALDANTE_LIVE_LEGAL_DRAFTS.md) con la ficha privada,
la prueba con emulador de persistencia real, la recuperación administrativa,
los recibos de salida y el ensayo del mecanismo de protección contra
renovaciones. No reabrir FIN-02. La fecha de lanzamiento depende de esta
aceptación y de las decisiones jurídicas y fiscales.

## Revisión funcional de PR77

- La ejecución de bloqueo de renovación usa una identidad distinta
  (`aldante-billing-renewal` en el proyecto Live) y una aprobación Ed25519
  de uso único vinculada al aviso, Customer, plazo y estado. La aprobación también fija el período que debe coincidir con la lectura canónica antes y después de la escritura. La clave
  restringida de conciliación sigue siendo de lectura. El operador de
  renovación necesita lectura de cuenta, Customer y suscripción, y escritura
  de suscripción. No recibe capacidad de crear Checkout ni reembolsos.
  El operador de liquidación tiene una identidad diferente para terminación y
  devolución bajo política aprobada y firma específica.
- `subscription-stop-observed` acredita solo la lectura posterior de la
  cancelación. Conserva `invoiceRaceUnverified:true`. Antes de abrir, probar
  el bloqueo preventivo ante factura en borrador o finalizada, PaymentIntent ya
  iniciado, tarea no ejecutada y recuperación del operador. Una tarea vencida
  o un resultado incierto no habilitan cobros ni reactivan nada.
- La recuperación administrativa busca el identificador de la operación
  original en Checkout. Solo libera una reserva por sesión expirada sin pago
  tras inventarios completos y vacíos de facturas, suscripciones e intents
  desde el intento. Una sesión abierta recupera su recibo y conserva su
  identidad. Un resultado ausente o contradictorio mantiene la reserva. Las
  devoluciones y disputas pueden resolver Customer a través de su cargo
  canónico, con revisión de coherencia. Una observación ambigua no extiende la
  vigencia de derechos ni revoca el período ya acreditado por sí sola.
- Los eventos de correo autenticados pueden permanecer en la bandeja de
  entrada hasta que se confirme su Message ID. Los duplicados son inocuos.
  Evidencia contradictoria requiere revisión. El scheduler local persiste
  cola y reclamo, y deja en revisión cualquier efecto incierto. Quedan por
  aprobar y configurar el disparador, monitorización de vencidas y el
  mecanismo anterior a facturación.
- El panel aislado se genera con
  `node scripts/build-aldante-live-account.cjs --out CARPETA_NUEVA`. La
  compilación cerrada no toma credenciales ni contiene URL financiera.
  La conexión del panel a una sesión real del Planner queda pendiente de la
  configuración Live aprobada. El cliente histórico conserva su ruta.
- El test del emulador está en
  `tests/emulator/aldante-live-firestore.test.cjs`. Arrancar exclusivamente
  un Firestore Emulator local para el proyecto `demo-aldante-live` y ejecutar
  `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node --test tests/emulator/aldante-live-firestore.test.cjs`.
  Usa una guarda de loopback y un proyecto ficticio fijado. En este entorno
  la CLI no pudo descargar el JAR 1.22.0. La prueba queda pendiente, separada
  de la simulación transaccional en memoria.

## Cierre técnico y aceptación local

La prueba carga los exports públicos de Firebase Admin mediante
`createRequire` anclado a `remote/package.json`. Es el mismo SDK que instala
el lock existente. La ruta relativa a `node_modules/firebase-admin/app` no
atraviesa el mapa de exports del paquete.

Desde la raíz del checkout revisado en Cloud Shell, con Node 22.23.5, Firebase
CLI 15.37.0 y el JAR 1.22.0 ya disponible:

```sh
npm ci --prefix remote --engine-strict --ignore-scripts
live_test_tmp="$(mktemp -d)"
cp commercial/live/firestore.rules commercial/live/firestore.indexes.json "$live_test_tmp/"
cat > "$live_test_tmp/firebase.json" <<'JSON'
{
  "firestore": {"rules": "firestore.rules", "indexes": "firestore.indexes.json"},
  "emulators": {"firestore": {"host": "127.0.0.1", "port": 8080},
                "ui": {"enabled": false}, "singleProjectMode": true}
}
JSON
firebase emulators:exec --only firestore --project demo-aldante-live \
  --config "$live_test_tmp/firebase.json" \
  'node --test tests/emulator/aldante-live-firestore.test.cjs'
```

Se esperan dos pruebas aprobadas y salida 0. El test exige loopback y fija el
proyecto ficticio. Comprueba el adaptador Firestore con contención, CAS, un
recibo lógico por evento o autorización, recuperación de Checkout, una única
ejecución del job y evidencia de correo anterior al acuse. Los proveedores
Stripe y Resend están simulados. Un guard de contexto comprueba que sus
efectos sucedan fuera de los callbacks transaccionales. Un fallo de descarga
del JAR en el entorno de Codex impidió ejecutar esta prueba aquí.

La cancelación de renovación usa un bloqueo propio por Customer vinculado y
un presupuesto separado. Requiere identidad verificada en el controlador y
confirmación expresa. Una reserva Checkout pendiente sigue intacta. El
control específico `cancelRenewal` permite mantener esa vía habilitada para
clientes existentes aunque se cierren nuevas contrataciones, admisiones o
gestión general. Una cancelación sin resultado confirmado mantiene su propio
bloqueo para conciliación. No reintentar con otro ID.

La aceptación privada requiere gestión y verificación de eventos aprobadas,
con recibo firmado de la release y la identidad. No necesita apertura pública,
Checkout ni acreditación comercial de la entrega de avisos. La apertura
pública exige ese recibo previo de la misma release, evidencia operacional,
prevención de renovaciones verificada y una firma separada. Checkout y
admisiones tienen sus controles propios y dependen de esa apertura. Cada firma
queda vinculada al estado observado de su propia transición. El ejecutor
verifica las transiciones antecedentes en el estado persistido.

Revisión de privilegios: consulta de Stripe, cancelación de renovación y
liquidación conservan interfaces y credenciales separadas. La ruta de usuario
puede solicitar cancelación de su propio Customer y no tiene las mutaciones
del operador de liquidación. Conservación del acceso a cancelación ante
cierre significa conservar únicamente esa capacidad y sus lecturas. Las
identidades, el acceso real a secretos y los roles por recurso aún requieren
aprobación y verificación independiente.

### Condición de salida para Live

Evaluar como diseño alternativo una renovación **sin cobro automático por
defecto** en el proveedor. Por ejemplo, un ciclo con factura de cobro manual
o una autorización de cobro separada y emitida únicamente tras evidencia
válida de aviso. Acreditar qué configuración Stripe garantiza el bloqueo
antes de finalizar la factura, qué ocurre con reintentos, suscripciones
ya configuradas, PaymentIntents en curso y worker caído. Un cambio de
experiencia o de consentimiento requiere decisión expresa del propietario.
El candidato conserva el modelo comercial existente y la apertura bloqueada.
También quedan por acreditar entrega externa autenticada de Resend,
scheduler y monitorización, sesión de Mi cuenta en el Planner y revisiones
jurídica, fiscal y operativa.
