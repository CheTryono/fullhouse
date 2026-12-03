# Actividades, archivos y eliminación · issue #48

Implementación opt-in, desactivada. Base `da78665737b00600502a1fd8dd586ef84bb5cdc6`.
No es autorización para borrar, desplegar, admitir usuarios o modificar IAM.

## Evidencia posterior del propietario, commit 5ace02b

El propietario ejecutó en Cloud Shell el commit
`5ace02bbe490e21d1ab6bcabc78cb908f761d62a`: Node 24.22.1, emuladores
Auth/Firestore/Storage **3/3 aprobados**, cero fallos/omisiones/TODO, salida 0.
Compactación/archivo, recibos, concurrencia y eliminación reanudable con aislamiento
comprobados. No es una ejecución de Codex ni evidencia de Firebase real.
Node 22.23.5: plan offline correcto,
`f4555d2fc81b4ca3cddf0be57b213c7e05d9dd05f668f67f9a68ae0633023b03`;
base 00010-nav y controles desactivados. Se conserva como evidencia histórica:
**no autoriza el código o los planes posteriores modificados**.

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
JSON local sin importar al Planner. Cada fuente mantiene su respaldo v1 exacto y puede descargarse desde el selector
de fuentes. El rango filtra el HTML; el JSON conserva sus fuentes completas.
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

Resultados locales de Codex, con datos sintéticos; **ninguna ejecución Firebase real**:

| Comprobación focalizada | Resultado |
| --- | --- |
| `test:lifecycle`, Node 24.22.1 | 20/20, cero fallos/omitidas/TODO |
| Misma suite, Node 22.23.5 | 20/20, cero fallos/omitidas/TODO |
| Functions Framework nuevo perfil, Node 22 | 3/3: cerrado sin clientes de datos, Auth/App Check sintéticos y proyecto contradictorio |
| Regresiones de sesión, diario durable e informes | 31/31 |
| Regresiones de plan/build beta afectadas | 3/3 |
| `check:remote-client` | Aprobado; se corrigió la iteración de NodeList conforme al tsconfig vigente |
| Compilación cerrada | Artefacto de 21 archivos y página cerrada correctos; sin argumentos ejecutables de despliegue |
| Chromium escritorio/viewport móvil | 1280 y 390; navegación de confirmados, edición bloqueada, paquete/ID/base/hash conservados y vuelta al candidato; cero errores JS, red interceptada |
| `test:lifecycle:emulator` | Bloqueado **antes de sus 3 casos**: falló descarga de Firestore Emulator 1.22.0. No se atribuyen aprobaciones de PR47 a este código |

El SDK Storage fijado también se ensayó offline interceptando su transporte antes
de autenticación/red: `File` con `preconditionOpts.ifGenerationMatch` genera la
petición DELETE condicionada. No es prueba de IAM real. Los fallos iniciales de
fixtures/compilación se corrigieron; no quedan fallos en las suites locales citadas.
Firefox, WebKit y teléfonos físicos no probados. No se repitieron suite general,
auditorías de infraestructura ni ensayos Auth/App Check reales anteriores.

### Medición observada y límite comercial

`npm run measure:lifecycle`, Node 24, puertos en memoria: ocho revisiones sintéticas
**muy pequeñas, sin fotos**, checkpoints antiguos. Bytes vivos 1.552 → 1.459;
objetos retirados 1.552 bytes, archivo conservado 1.342, cabeza nueva 117; crédito
neto 93 bytes. Preparación 26,38 ms y ejecución 44,13 ms en una observación.
Heap 6.585.672 → 8.275.144 bytes, sin GC: **no demuestra reducción de memoria**,
latencia de Firebase, ahorro facturado, carga diaria o rendimiento móvil.

Escenario **estimado, no medido**: 200 publicaciones/día de 50 KiB son unos
9,77 MiB/día de snapshots antes de archivos/fotos, unas 6.000 revisiones/30 días y
73.000/365. Supera 500 fuentes por operación y las reservas 32/128 MiB sin una
estrategia por lotes/compactación suficiente. Las reservas duplicadas de fotos
siguen siendo conservadoras; el crédito no inventa ahorro de bytes inexistente.
**Bloqueo de beta externa:** esta medición pequeña no demuestra capacidad razonable
para 30/365 días. Hacen falta lotes y medición representativa, sin elevar límites
ni retirar la última copia para aparentar capacidad.

## Procedimiento del propietario

### Ahora: solo Cloud Shell, sin proyectos reales

Conservar cualquier modificación local. No reset/clean. Las dependencias no cambian;
si ya están instaladas no es necesario repetir su instalación ni npm audit.

```sh
cd ~/fullhouse
git status --short
git fetch origin
git switch --detach origin/feat/commercial-retention-lifecycle-v1
nvm use 24
npm run test:lifecycle:emulator
# Comunicar commit, Node, pass/fail/skip y salida. No usar fallback real.
nvm use 22
npm run plan:lifecycle
```

El segundo comando de npm solo imprime un plan genérico sin red, UID ni contenido.
No es un plan de eliminación de cuenta, ni autoriza `--run` o despliegues. Planes
por UID contienen datos privados: deben custodiarse fuera de Git, con permiso 0600.
No compartir respaldos, contraseñas, tokens o el cuerpo de esos planes.

### Después: ensayo real único, todavía bloqueado

**No ejecutar esta fase con la entrega actual.** Requiere terminar y revisar el
transporte acotado y superar los emuladores. Consentimientos independientes para
cada escritura de control, despliegue, derecho temporal y toda eliminación física.

| Paso | Acción y lugar | Resultado esperado / evidencia segura |
| --- | --- | --- |
| 1 | Aprobar zona, ventana activa, checkpoint diario de siete días, gracia y custodia; revisar permisos mínimos del ejecutor | Política explícita y decisiones registradas; nada aplicado automáticamente |
| 2 | Verificación dirigida de base 00010 y transición de controles existentes, sin inicializar | A/B/C, tres admisiones, reservas, recibos y uso intactos; estado/hash esperado. No repetir auditorías históricas |
| 3 | Aprobar nuevo artefacto/hash y desplegar solo candidato cerrado; crear D/E nuevos y sintéticos cuando se autorice | Gateway compatible único, Node 22, límites previos; planificador habitual de Hosting no cambiado por defecto |
| 4 | Abrir exclusivamente D/E, preparar corpus pequeño antiguo/actual/futuro, notas y foto propia, guardar desde Planner | Recibos/huellas, independencia E; D con candidato pendiente permite navegar y exportar confirmados sin cambiar paquete |
| 5 | Exportar HTML/JSON y fuente v1; abrir sin Internet; consultar rango e importar archivo solo en visor | Fuentes/huellas exactas y fotografía visible, sin modificar Planner/candidato; descarga no certifica custodia |
| 6 | Aprobar plan por UID/hash y cada eliminación; archivar, compactar y medir antes/después | Ventana activa correcta, progreso/activos/futuras intactos; recibos antiguos siguen confirmándose; crédito solo con ausencia/generaciones comprobadas; soft-delete separado |
| 7 | Reautenticar D, solicitar eliminación ofreciendo exportación; revisar manifiesto, autorizar ejecución únicamente de D | Tombstone, progreso reanudable, Auth al final; cero objetos/documentos conocidos de D; E/A/B/C intactos. Plaza liberada solo tras prueba final |
| 8 | Pausar/cerrar y revertir a código cerrado corregido bajo autorización aparte | Datos restantes/uso conservados. No prometer rollback de bytes eliminados: solo archivo verificado/política; registrar nueva identidad cerrada observada |

Reportar estados, conteos, hashes y tamaños; no contenido ni credenciales. La API
original mantiene compatibilidad de recibos mientras el archivo esté custodiado.
Los clientes antiguos no conocen el protocolo de mantenimiento: no pueden volver a
ser escritores activos. Un fallo conserva el bloqueo y obliga a inspeccionar, no
permite reinicios ni reintentos automáticos.
