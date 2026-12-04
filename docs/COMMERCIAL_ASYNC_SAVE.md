# Guardado continuo del Planner v1 · beta privada

Base `d5a170e5202e09d44cd59fe589d4ba731c8626b1` (PR50 fusionada).
Rama `feat/commercial-async-save-v1`. Implementación solo cliente, optativa al
construir el workspace de beta. La publicación habitual local y los defaults
cerrados permanecen intactos. No habilita usuarios externos.

## Cierre real de PR51 comunicado por el propietario

**Ensayo completado sobre `57f4259c44641fa1dffe7dbbe1708607fbca3970`.**
La evidencia siguiente fue proporcionada por el propietario; no corresponde a
solicitudes, pruebas o verificaciones remotas nuevas de Codex. Este cierre solo
actualiza documentación y la descripción de la PR. Las pruebas locales y
simuladas previas de Codex se conservan separadas al final.

### Preparación y resultado funcional

| Comprobación del propietario | Resultado comunicado |
| --- | --- |
| Cloud Shell | `test:async-save`, **16/16 aprobadas**, Node24.22.1; son pruebas cliente, no una nueva suite de emuladores |
| Alcance real | Exclusivamente la cuenta sintética D, sin readmisiones ni reinicio de cuotas |
| Red lenta | Ediciones consecutivas sin bloqueo de la interfaz; persistencia verificada tras recarga |
| Simulación offline de Chrome | **No acreditó desconexión de las escrituras**: los respaldos local y remoto coincidieron íntegramente |
| Desconexión física posterior | Sí produjo candidato pendiente y copia durable; no se confunde con la simulación anterior |
| Secuencia y recuperación | Candidato inmutable, edición posterior en cola, huella de confirmado, recuperación tras recarga y sincronización verificados |
| Conflicto entre dos pestañas | Primera copia durable; segunda conservada en memoria y exportada, sin sobrescritura. Ambas exportaciones verificadas privadamente; primera rama reconciliada |
| Informe final del cliente | `phase: confirmed`, `syncState: saved`, `asyncSaves: true`, `durable: durable`, `hasPending: false` |

No se afirma que la segunda rama se fusionara o sincronizara automáticamente.
La pérdida de acuse conserva su cobertura sintética previa; la evidencia de este
ensayo no se presenta como una nueva prueba real de pérdida de acuse. El informe
final sigue siendo una observación cliente, sin ampliar su alcance a una
certificación independiente ni a todos los navegadores o dispositivos.

**Mejora visual pendiente:** durante la desconexión, el texto de detalle podía
seguir diciendo «Protegiendo cambios» aunque IndexedDB ya hubiese confirmado la
copia. Debe alinearse el detalle con el estado durable comprobado; este cierre no
corrige código ni convierte esa inconsistencia de texto en pérdida de datos.
Una copia local confirmada sigue sin equivaler a una confirmación remota.

### Identificadores del ensayo y cierre de controles

| Dato del propietario | Valor |
| --- | --- |
| Plan del ensayo | `8ce3788f846bb698f041834bb34e1d063ce9dbb064c83c7c8afddf0a8c7b02a5` |
| Release del ensayo | `4c6d8945e3a58be8d6bcab52bef300ddb7bf6fedc093ebb1a6838efe3e962fb4` |
| Revisión temporal | `remotev1-00013-div` |
| Cierre de controles confirmado | `0a982742ca9ac3f79954ceb5a963998a74871f1c40c9bd34161634c57bf7d0ea` |
| Estado final | `enabled:false`, `writesEnabled:false`, `admissionsEnabled:false`, `admitted:4`, `usagePreserved:true` |

El recuento de admisiones y el uso se conservan: no implica cuatro cuentas
habilitadas ni nuevas admisiones. No se publican UID, respaldos, exportaciones,
contenido de datos o configuraciones privadas.

### Nueva identidad cerrada observada después de PR51

| Campo | Evidencia del propietario |
| --- | --- |
| Revisión | `remotev1-00014-vog` |
| Build ID | `4146d125-b63d-4d23-adf1-7de251c5dd0f` |
| Digest | `sha256:d0913d4c2999d91675230e58e97a1585949eb919dc2cf00b06dc9f983bc55cef` |
| Fingerprint | `bd52bdf5d3da7e5a4521f06a12f7c8b4b61a8e3aa6252078984c0d4f93462879` |
| Release cerrada | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |

El propietario comunicó rollback e inspección independiente con siete controles
aprobados; Hosting habitual restaurado y comparado byte a byte; la única
asignación temporal IAM de listado fue retirada y su ausencia verificada.
Codex no repite esas operaciones ni las atribuye a sus pruebas anteriores.

**00014-vog es el cierre observado comunicado, no una modificación de los pines
del repositorio.** La base00012-baf del ensayo y las identidades PR35/41/43/45/47/49/50
se conservan como historia; las precondiciones fijadas en código permanecen
intactas. Cualquier futura operación requiere revisión de la nueva base, planes
nuevos y autorización independiente; estos hashes no son consentimientos reutilizables.

El cierre funcional no autoriza usuarios externos ni resuelve privacidad,
custodia/soft-delete/copias del proveedor, costes, pagos/suscripciones, soporte,
informes/UX amplios, 13 avisos moderados de desarrollo, pin temporal de tar,
BUG05 o seis TODO históricos. No se afirma ahorro de facturación ni durabilidad
física absoluta. La PR permanece en borrador para revisión y fusión del propietario.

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

Los resultados previos de Codex se conservan al final y el ensayo real del
propietario se registra al inicio. Estos comandos quedan como referencia: no se
repiten pruebas, emuladores ni auditorías en este cierre documental. BUG05, seis
TODO históricos, 13 avisos moderados de desarrollo y el pin temporal de tar
permanecen pendientes.

## Procedimiento original de aceptación — ya ejecutado por el propietario

El recorrido siguiente es histórico: no autoriza repetir operaciones ni reutilizar
planes o consentimientos. El cierre posterior observado es00014-vog, documentado
al inicio. En el procedimiento original, la base operativa era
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

## Pruebas previas de implementación (Codex, sin repetir en este cierre)

- Node24.22.1: 16 pruebas nuevas y 60 regresiones focalizadas del cliente, almacén
  durable, integración y beta: aprobadas. Node22.23.5: 16 nuevas aprobadas.
- Chromium con Planner real y puertos sintéticos: escritorios1280 y viewport390,
  dos pestañas por perfil, pico de una petición de publicación simultánea y cero
  errores JavaScript. Flujos de la suite anterior beta: tres perfiles aprobados,
  incluidas Auth/App Check simuladas, Premium, restauración y datos locales intactos.
- `npm run check` y `npm run check:remote-client`: aprobados; TypeScript y app.js
  coinciden sin escribirlos. Builds optativos cerrados y activos solo sintéticos
  preparados por las suites, sin publicación ni cambio de configuración desplegada.
- Durante la implementación de Codex no se ejecutaron servicios reales,
  emuladores, suites generales ni auditorías históricas. El ensayo real posterior
  del propietario está separado al inicio; no se atribuye a estas pruebas.
- En este cierre documental Codex solo revisa el diff y los metadatos Git/PR;
  no repite pruebas, compilaciones, auditorías, despliegues ni solicitudes Firebase.
