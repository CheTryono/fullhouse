# Guardado continuo del Planner v1 · beta privada

Base `d5a170e5202e09d44cd59fe589d4ba731c8626b1` (PR50 fusionada).
Rama `feat/commercial-async-save-v1`. Implementación solo cliente, optativa al
construir el workspace de beta. La publicación habitual local y los defaults
cerrados permanecen intactos. No habilita usuarios externos.

## Contrato acotado

Una acción ordinaria actualiza inmediatamente el Planner y solicita su protección
local. El usuario puede continuar completando tareas, creando actividades y
editando metas/rutinas sin esperar la respuesta remota. Las guardas históricas
PR19 se ejecutan como antes. La interfaz distingue:

| Estado | Garantía |
| --- | --- |
| Protegiendo cambios | La última edición sigue en memoria; IndexedDB aún no confirmó la transacción |
| Guardado en este dispositivo | La secuencia local completó la transacción; falta confirmación remota |
| Sincronizando | Se inspecciona/envía el candidato; se permiten nuevas acciones ordinarias |
| Todo guardado | Recibo con ID/base/secuencia/huella verificados y transición local confirmada |
| Requiere atención | Red, cuenta, permisos, capacidad, conflicto o coordinación: conservar y resolver explícitamente |

El aviso de la acción dice «Protegiendo cambios», nunca «Guardado remoto».
La comprobación segura de beta añade `syncState` y `asyncSaves`; sigue siendo una
observación cliente, sin UID, contenido, claves ni certificación independiente.

## Una secuencia durable y dos posiciones de trabajo

`RemoteSession` opta por `asyncSaves` únicamente desde `stagingWorkspace(...,
beta=true)`. Las sesiones anteriores conservan su protocolo. El servidor v1,
recibos, reglas, IAM, dependencias y formato de respaldo no cambian.

En `journals`, clave por alcance/proyecto/UID `async-work`, se conservan:

- La revisión confirmada con su huella.
- Un candidato reservado: ID, base, contenido y tipo inmutables. Su hash se
  calcula sobre esos mismos bytes y se verifica contra el recibo.
- El último snapshot posterior todavía no enviado. Sustituye exclusivamente a
  otro snapshot posterior: incluye el estado completo del Planner, sus registros,
  notas y evidencias. No se descartan del documento las acciones previas.

Las confirmaciones de recuperación/cierre pausan el envío programado; cancelar
conserva la copia y permite reintentar explícitamente. No cancelan peticiones
que ya recibió el servidor.

La forma local nueva es `fullhouse-async-work`, versión 1; no es un respaldo ni
una nueva versión de datos remotos. No hay un diario ilimitado de cada clic ni
promesa de una revisión técnica distinta por acción. Los cambios acumulados se
conservan en el snapshot completo; una acción posteriormente deshecha puede no
llegar a tener una revisión remota independiente.

Cada edición solicita protección inmediata. El primer envío se agrupa tras
400 ms sin otra acción; mientras hay una petición en curso se agrupan las
posteriores. Una vez verificado el recibo, se reserva el siguiente ID sobre su
revisión y se protege esa promoción antes de enviarla. Las respuestas antiguas
nunca recargan el Planner: su estado sigue siendo el trabajo más reciente.

`compareSequence` comprueba los bytes anteriores contra la fila **real** de una
transacción IndexedDB, con el mismo cercado por epoch de eliminación local.
No confía en la caché de una pestaña. Una transacción abortada conserva el estado
anterior en disco y el nuevo en memoria. El proceso serializa escrituras locales;
los snapshots que llegan durante una escritura se incluyen en la siguiente.

Web Locks coordina los envíos entre pestañas del mismo origen/UID. Sin esta API,
se conserva la copia local y se bloquea el envío con aviso. Una sola publicación
está en vuelo por cuenta en ese navegador/origen. Entre dispositivos u orígenes,
el CAS del servidor sigue siendo la autoridad: no se promete un bloqueo global.
Una petición ya recibida por el servidor puede continuar después de cerrar una
pestaña; recuperar usa el mismo ID y verifica su recibo antes de intentar enviarlo.

## Fallos y recuperación

- **Recarga o desconexión:** se recuperan candidato y snapshot posterior después
  de abrir IndexedDB. No se envían automáticamente al abrir: «Reintentar /
  inspeccionar recibo» comprueba el mismo ID antes de continuar la secuencia.
- **Acuse perdido:** se conserva el candidato exacto, incluida su base. Un recibo
  coincidente permite promover el snapshot posterior sin duplicar la publicación.
- **Fallo local tras confirmar remoto:** no se declara rollback. Se conserva la
  transición pendiente y se vuelve a proteger/inspeccionar, sin inventar un ID
  para un candidato enviado. Si se recarga, el estado durable anterior permite
  repetir la inspección del recibo.
- **Conflicto remoto:** se detiene el avance. «Exportar candidato v1» descarga el
  último estado de trabajo; «Exportar paquete pendiente» incluye los dos estados,
  base y operación. «Usar versión del servidor» requiere confirmación y conserva
  la secuencia completa en recuperación. Puede exportarse también ese paquete
  archivado para recuperarlo explícitamente después.
- **Conflicto local entre pestañas:** la pestaña perdedora conserva su RAM,
  bloquea nuevas ediciones/envíos y ofrece exportación. Exportar antes de recargar;
  se conserva la secuencia vencedora en IndexedDB. No se sobrescribe ni fusiona.
- **Cuota/permisos:** se pausa la sincronización. Los cambios posteriores pueden
  protegerse localmente si IndexedDB funciona; un reintento es explícito. Ante
  fallo de IndexedDB, se bloquean nuevas acciones para proteger la copia RAM y se
  ofrece exportación/reintento. Ninguna copia inaccesible se trata como inexistente.
- **Cuenta:** el envío y las respuestas comprueban la identidad original. Cerrar
  sesión durante una petición requiere esperar. Con trabajo local durable y sin
  petición, exige confirmar que se conservará para esa cuenta. Cambiar de UID
  nunca muestra ni envía el trabajo anterior bajo la identidad nueva.

Restaurar, importar respaldos, eliminar entidades, recuperar borradores y solicitar
eliminación de cuenta conservan barreras especiales. Se espera/resuelve la
secuencia antes de comenzar. Las notas/formularios abiertos mantienen sus
checkpoints existentes: la recuperación automática depende del contexto y, si
no coincide, requiere exportación/copia manual. No se mezclan borradores con
recibos ni se importan fuentes `fullhouse-v01` automáticamente.

Los paquetes v1 anteriores se recuperan con consentimiento, conservando su ID y
base. Si ya existen diarios antiguos en disco, la sesión sigue usando el protocolo
anterior hasta resolverlos y volver a abrir. No hay conversión automática de
paquetes históricos. Los conflictos con varias copias se bloquean conservándolas.

## Límites reales

- Cada respaldo mantiene el máximo de 8 MiB. La secuencia puede contener tres
  respaldos escapados y tiene techo de 52 MiB; no aumenta las cuotas del servidor.
- Se almacena un documento completo por snapshot, incluidas imágenes ya
  representadas en v1. La serialización/validación/hash siguen teniendo coste
  proporcional a su tamaño; no es un motor incremental de historial v2 ni un
  Worker. No se afirma reducción de memoria o ausencia total de pausas en cuentas
  grandes. La mejora elimina la espera bloqueante de red.
- «Protegiendo» deja una ventana RAM hasta `transaction.complete`. Ni cierres
  inmediatos antes de esa confirmación, borrado del sitio, fallo físico, expulsión
  del navegador o pérdida del perfil ofrecen durabilidad absoluta.
- No hay sincronización en segundo plano con la página cerrada, reintentos
  infinitos, fusiones automáticas o edición colaborativa entre pestañas.
- Se conservan límites técnicos/contadores/retención existentes. Agrupar puede
  reducir revisiones, pero no promete ahorro de facturación; soft-delete y copias
  del proveedor no cambian. No se ejecuta mantenimiento ni se eliminan copias.
- Firefox, WebKit y teléfonos físicos no probados. El viewport móvil de Chromium
  es una comprobación de interfaz en escritorio.

## Verificación reproducible, sin servicios reales

```sh
git fetch origin
git switch feat/commercial-async-save-v1
git pull --ff-only
nvm use 24
npm ci --ignore-scripts
npm run check:remote-client
npm run check
npm run test:async-save
npm run test:async-save:browser
node --test tests/remote-client.test.cjs tests/durable-work.test.cjs tests/connected-planner.test.cjs tests/private-beta*.test.cjs
# Después de instalar dependencias con Node24, compatibilidad del protocolo cliente:
nvm use 22
node --test tests/async-save.test.cjs
```

El navegador de la suite se encuentra en `/usr/bin/chromium` y Playwright debe
estar disponible en el entorno de pruebas, como en las suites anteriores. No se
instala ni modifica una dependencia del producto para ejecutar este ensayo.

Resultados de Codex y aceptación pendiente: véase el cierre de esta sección en
la PR. No se reejecutan emuladores ni auditorías de infraestructura porque el
contrato y el backend no cambiaron. BUG05, seis TODO históricos, 13 avisos
moderados de desarrollo y el pin temporal de tar permanecen pendientes.

## Aceptación posterior breve, por el propietario

Esta PR no autoriza operaciones reales. La base operativa continúa en
`remotev1-00012-baf`, build `ae4e3525-5284-44fb-bb8c-653ee10150af`, código
`ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
Se conservan las identidades anteriores y sus precondiciones. Los cambios del
cliente invalidan los hashes de planes anteriores: no reutilizar consentimientos.

1. Aprobar separadamente el plan actualizado del perfil lifecycle sobre00012, la
   ventana temporal, publicación cliente/backend si procede y apertura de lectura
   y escritura **solo** de una cuenta sintética existente autorizada, por ejemplo
   D. E fue eliminada en PR50: no reutilizar su UID, solicitud ni manifiesto.
   No inicializar, readmitir ni reiniciar cuotas de A/B/C/D. Los runners conservan
   sus controles existentes. Usar una salida nueva para los artefactos.
2. Tras esas autorizaciones, publicar la UI optativa mediante el constructor ya
   existente. El usuario entra con correo/contraseña; no introduce hashes ni claves.
   No reutilizar el procedimiento histórico beta cuya precondición es00008. El
   constructor/controlador lifecycle ya reconoce00012; su revisión operativa
   puntual es independiente de las auditorías históricas y no las repite.
3. Con red ralentizada en DevTools, crear una meta nueva; antes de que termine,
   editar una rutina nueva sin registros, crear una actividad y completarla.
   Observar el panel superior: «Protegiendo», copia local y sincronización;
   el Planner sigue operable. Esperar «Todo guardado» y recargar: deben permanecer
   las cuatro acciones, sin sustitución por el primer recibo.
4. Desconectar, realizar dos cambios y esperar copia local confirmada. Exportar
   el paquete pendiente, recargar, reconectar y pulsar reintento. Debe recuperarse
   la última edición. No confundir desconexión con prueba de acuse perdido; este
   último se cubre por simulación determinista, salvo ensayo expresamente aprobado.
5. Abrir otra pestaña de la misma cuenta y provocar dos ramas. Se espera una
   secuencia vencedora y atención/exportación de la otra, sin mezcla automática.
   Resolver explícitamente. Comprobar que restaurar/eliminar esperan la secuencia.
6. Descargar comprobación segura, comunicar commit, navegador, estados observados,
   resultado de la última edición tras recarga y conservación de ambas ramas.
   No compartir paquetes, tokens, UID ni fotografías en GitHub. Guardar copias
   de ensayo privadamente. Un fallo de capacidad no se provoca borrando el perfil:
   se reproduce localmente con la suite.
7. Pausar/cerrar con consentimiento separado y controles existentes, conservar
   datos/uso y restaurar Hosting habitual si se publicó UI temporal. La reversión
   de código del servidor requiere su autorización propia; no hay rollback ni
   purga automática. Retirar autorizaciones temporales como en la guía anterior.

Guías operativas conservadas: [lifecycle](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md),
[beta privada](COMMERCIAL_PRIVATE_BETA.md) y [eliminación E](COMMERCIAL_ACCOUNT_ERASURE.md).
Las mejoras amplias de informes/UX, privacidad/legal, costes, pagos, suscripciones
y soporte quedan fuera de esta entrega. Usuarios externos siguen bloqueados.

## Resultados de esta entrega (Codex)

- Node24.22.1: 16 pruebas nuevas y 60 regresiones focalizadas del cliente, almacén
  durable, integración y beta: aprobadas. Node22.23.5: 16 nuevas aprobadas.
- Chromium con Planner real y puertos sintéticos: escritorios1280 y viewport390,
  dos pestañas por perfil, pico de una petición de publicación simultánea y cero
  errores JavaScript. Flujos de la suite anterior beta: tres perfiles aprobados,
  incluidas Auth/App Check simuladas, Premium, restauración y datos locales intactos.
- `npm run check` y `npm run check:remote-client`: aprobados; TypeScript y app.js
  coinciden sin escribirlos. Builds optativos cerrados y activos solo sintéticos
  preparados por las suites, sin publicación ni cambio de configuración desplegada.
- No se ejecutaron servicios reales, emuladores, suites generales ni auditorías
  históricas en esta entrega. La evidencia previa del propietario se conserva y
  no se atribuye a estas pruebas de Codex.
