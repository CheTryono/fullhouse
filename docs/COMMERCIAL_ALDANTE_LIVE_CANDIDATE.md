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

## Cobertura y límites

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
