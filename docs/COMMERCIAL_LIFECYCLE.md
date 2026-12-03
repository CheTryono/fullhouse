# Actividades, archivos y eliminación · issue #48

Implementación opt-in, desactivada. Base `da78665737b00600502a1fd8dd586ef84bb5cdc6`.
No es autorización para borrar, desplegar, admitir usuarios o modificar IAM.

## Contrato y alcance de esta entrega

- Retención **de la ventana activa**: Gratis 30 días, Premium 365. Zona IANA aprobada
  en servidor, día civil de la actividad, hoy y 29/364 anteriores incluidos.
  Futuras y claves dudosas se conservan. Metas/progreso actual, rutinas, relaciones
  y programaciones nunca caducan. No se inventa historia perdida de v1.
- `lifecycle/retention.cjs` calcula el delta explícito; `service.cjs` exige política,
  base y manifiesto coincidentes, consentimientos independientes y archivo íntegro
  antes de publicar la cabeza compactada mediante el servicio v1 existente.
- Downgrade: gracia de 30 días. Si falta procedencia de la fecha, se bloquea la poda.
  El derecho se verifica con `premium()` existente, nunca con un plan del navegador.
- **No hay TTL ni GC programado.** El archivo remoto sigue contando en capacidad y
  coste. No es una promesa de conservación ilimitada ni de caducidad física a 30/365.
  La retirada de la última copia permanece bloqueada hasta aprobar custodia externa
  y recuperación offline; una descarga o un hash no demuestran custodia durable.

## Archivo y compatibilidad

Un `.gz` inmutable contiene bytes originales, generaciones, SHA-256 y fuentes v1
por revisión. Lectura posterior y descompresión acotadas verifican el archivo antes
que cualquier eliminación. No se fusionan variantes de hechos ni se suman progresos.
Los conflictos quedan visibles en sus fuentes, no se elige por similitud o fecha.

`history-archive.ts` produce HTML offline sin scripts/red y JSON estructurado con
manifiesto, huellas y fuentes; acepta rango de fechas en la vista y consulta de un
JSON local sin importar al Planner. Cada fuente mantiene su respaldo v1 exacto.
No existe un único respaldo v1 de fuentes contradictorias: se conservan separados.
La cobertura son todas las revisiones **todavía disponibles**, con huecos explícitos;
no candidatos, otros dispositivos ni historia que v1 ya perdió. El usuario puede
custodiar estas descargas durante años sin depender del servicio.

`archiveHistory` y `archive` son lecturas autenticadas por UID/App Check, admisión,
RPC y presupuesto de transferencia; la cuota de escritura no impide exportar.
La interfaz de archivo remoto solo se incorpora si el build opt-in recibe
`lifecycle:true`. No forma parte del Hosting normal.

## Recibos, pines y capacidad

Los documentos v1 de revisiones y recibos no se alteran. Un puerto Storage adicional
resuelve los bytes originales desde el archivo cuando ya no están en su objeto
individual: `read`, `inspect` y un reintento antiguo conservan exactamente su huella,
identidad y resultado. Un ID reutilizado para otro comando sigue rechazado.
No se devuelve una confirmación puramente de metadatos en sustitución del respaldo.

Se protegen la cabeza, un checkpoint por día durante siete días y todos los pines
explícitos `users/UID/lifecyclePins/ID`. Siete días no es una TTL: otros recibos siguen
recuperables desde el archivo. Una lease persistida por petición bloquea mantenimiento
si hay operaciones activas o inciertas; **no se supone rollback por vencimiento**.
Un dispositivo offline conserva su paquete, puede inspeccionar el recibo o conciliar
contra la nueva base; no se conoce ni descarta su candidato automáticamente.

Solo se eliminan generaciones del manifiesto aprobado, tras comprobar sus bytes
archivados y excluir referencias activas/pines. Se verifica ausencia después de
cada eliminación, con progreso persistido y reanudación explícita. La cabeza cambia
por CAS; cualquier incertidumbre mantiene el bloqueo, sin reintento automático.

El crédito de capacidad es un ledger separado por UID, operación y global. Se
restan los bytes del archivo y de la cabeza nueva. Las reservas, uso acumulado,
recibos y contadores históricos **no se ponen a cero ni se reescriben**. La política
v1 usa la capacidad neta mediante un puerto transaccional; no se añaden cuotas
comerciales por número de guardados. Soft-delete/copias pueden seguir facturándose:
bytes vivos liberados no equivalen a ahorro de factura verificado.

## Eliminación de un UID

`deletion.cjs`: solicitud propia, correo verificado, autenticación de menos de cinco
minutos, consentimiento textual y exportación ofrecida (descargar o rechazar).
Plan de un único UID con inventario/generaciones/hash/base; aprobación física aparte.
Se fija tombstone, se bloquea la cuenta y se conserva la admisión hasta completar.
Se eliminan objetos y documentos conocidos de ese UID, con progreso/reintentos,
verificación y Auth al final. Solo después se libera su plaza/asignación. Otros UID,
controles compartidos y sus datos permanecen. No hay borrado masivo.

Incluye `users/UID`, reservas/uso de `privateBetaUsage/UID`, admisión, entitlement,
`stagingAccess/UID`, archivos, imágenes y Auth. Un tombstone con hash del UID y
prueba mínima de eliminación permanecen para impedir reaparición desde pendientes.
No se pueden borrar a distancia copias descargadas ni navegadores offline. La
política de esta prueba mínima y soft-delete requiere aprobación de privacidad.
No borrar A/B/C ni los datos de los ensayos previos.

## Consulta durante recuperación

«Consultar confirmados (solo lectura)» abre otra instancia del Planner con una
revisión confirmada conocida, huella verificada y guardado/importación bloqueados.
Puede ser anterior a la cabeza del servidor; no se presenta como lectura remota
actual si no se consultó. Navegar por metas/rutinas/calendario/progreso no sustituye
candidato, operación/base/hash, borradores ni su paquete durable. «Volver al candidato
y recuperación» recupera la instancia original. No se cambia el Planner público.

## Base operativa y barreras

Nuevo proveedor `scripts/lifecycle-release.cjs`: `remotev1-00010-nav`, build
`dc2a97e3-16f9-45f5-b9df-e074fbaf58c1`, digest
`sha256:f016289e004cfd7bbb430b6063cbe4a996b1f574bd9916caf47b444a6febe74c`,
fingerprint `d8b85be94799a0115dbd42a04c5bf414b484e44410faafd3b6809e54b68b13f6`,
código cerrado `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
Es evidencia previa del propietario; no una inspección nueva de Codex.

Proveedores históricos 00006/00008 intactos. El perfil `lifecycle-v1` tiene manifiesto
nuevo y variables propias; no reutiliza la aprobación ni plan de PR47. No inicializa
controles existentes: quedan las tres admisiones, datos, presupuestos y recibos.
`enabled`, `deploymentAuthorized`, `physicalDeletionAuthorized`,
`externalUsersAuthorized` permanecen `false`. Backend/clientes habituales cerrados.
`plan:lifecycle` no tiene `--run`, SDK Admin, red, deploy ni borrado real.

## Límites reales y decisiones antes de Firebase

- Inventarios hasta 2.000 objetos/documentos, 500 revisiones y 32 MiB de archivo
  descomprimido. Exceso o paginación incompleta bloquean la operación entera.
  Falta ejecución por lotes para cuentas mayores; no se aumenta el límite sin prueba.
- La compactación no promete que 30/365 días de cualquier corpus quepan. Hay que
  medir el patrón diario representativo, fotos y descarga antes de abrir externos.
- Archivos conservados y reservas conservadoras pueden agotar capacidad. La
  eliminación de última copia sigue bloqueada; decidir custodia/gracia y paginación.
- Aprobación pendiente de política de zona/downgrade, custodia/exportación y
  prueba mínima de eliminación. No se puede revertir un borrado sin copia verificada.
- **Sin transporte real de mantenimiento en esta PR.** Las operaciones están
  implementadas por puertos y emuladores; el runner real continúa plan-only.
  Antes del ensayo físico: aprobar transporte acotado, manifiesto/consentimientos
  y permisos del ejecutor, sin añadir borrado al runtime del Planner.
- La nueva recuperación por consultas requiere `datastore.entities.list`; el rol
  runtime histórico solo tiene get/create/update y databases.get. Proponer ese
  permiso de lectura adicional; no se aplica aquí. Las leases no requieren delete.
- Ejecutor de mantenimiento separado: get/list/create/update/delete de documentos;
  Storage get/create/list/delete y Auth get/update/delete para prueba sintética.
  `storage.objects.list` se evalúa a nivel bucket: no prometer que una condición de
  objeto limite el listado por prefijo. La eliminación debe condicionarse al prefijo
  del UID descartable, con manifiesto y revisión IAM aparte, sin Owner/Editor.
- Todos los accesos a datos durante mantenimiento deben pasar por el nuevo gateway;
  una revisión antigua abierta que ignore el bloqueo no está autorizada. Revertir
  solo a código cerrado, con tráfico verificado, sin abrir escritores antiguos.
- Privacidad, condiciones, pagos, suscripciones, soporte, 13 moderados dev, pin tar,
  BUG05 y seis TODO siguen pendientes. Sin nuevas dependencias ni historia v2.

## Verificación y siguiente paso

Resultados de Codex y procedimiento final se completan al cerrar esta PR.
