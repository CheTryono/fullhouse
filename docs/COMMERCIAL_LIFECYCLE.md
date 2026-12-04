# Actividades, archivos y eliminación · issue #48 / PR #49

**Cierre posterior PR50:** el propietario confirmó sobre15eec4e la eliminación local
y remota del inventario vivo conocido de E y Auth, protección de las otras cuentas,
Hosting habitual y retirada de cinco grants;00012-baf conservado.
[Evidencia y límites](COMMERCIAL_ACCOUNT_ERASURE.md). Las menciones a E pendiente
en este documento describen el estado histórico de PR49, no el cierre actual.
No se acredita eliminación de copias del proveedor ni se autorizan externos.


Implementación opt-in, **cerrada por defecto**. Base de la PR: main
`da78665737b00600502a1fd8dd586ef84bb5cdc6`. No autoriza desplegar, abrir cuentas,
modificar IAM ni ejecutar mantenimiento real. `app.tsx`, `app.js`, GitHub Pages,
reglas y dependencias no cambian; no se incorpora historial v2.

## Cierre real comunicado por el propietario

El ensayo sobre `c417aaeee65a4c9f9d319e4c82c5cf39a8e3c173` ya concluyó:
3/3 emuladores de custodia, compactación D y reconstrucción/recibos/foto,
A/B/C intactas y cierre observado **remotev1-00012-baf/ad46**.
E conserva cuenta y copias: solicitud confirmada, eliminación local/remota pendiente.
[Resultados completos, causa de IndexedDB y aceptación local verificada](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md).
La retirada de originales redundantes no acredita retirada de últimas copias.
Esta actualización no ejecuta operaciones reales ni cambia los pines históricos00010.

El propietario verificó después el parche **7c4e67a** en Staging: inventario E en
el mismo perfil,9 copias/una base/0 bytes de originales fotográficos locales;
exportación JSON v1 con8 registros IndexedDB+1 localStorage y SHA-256 documentado.
Hosting habitual13 archivos/HTML comparado; backend cerrado y00012-baf intactos.
**Preparación/exportación verificadas; eliminación efectiva local/remota pendiente.**
No se repite el procedimiento de aceptación ni se amplía su evidencia a restauración.

## Continuación de producto y ensayo D/E

La entrega actual incorpora exportación por tramos, señal de presión4MiB/8
publicaciones (sin cuota de guardados), custodia/aviso30d y retirada técnica
explícita con checkpoints7d, recibos comprobados usando candidatos completos,
solicitud propia durable y aislamiento de D/E en el candidato. **No se ha ejecutado
ninguna operación real por Codex.** La evidencia posterior del propietario está
arriba. Los detalles de este checkpoint y los límites originales
se conservan abajo como historia de3fb1b21; el contrato y procedimiento vigentes
están en [aceptación D/E](COMMERCIAL_LIFECYCLE_ACCEPTANCE.md).

El propietario aprobó los tres emuladores paginados en3fb1b21 (evidencia más abajo).
Los tres casos adicionales de custodia fallaron al descargarse localmente;
el propietario confirmó posteriormente3/3 sobrec417aaee. No se repiten aquí.
Planes/hashes nuevos requieren aprobación nueva; no reutilizar22131d8d/56501bca.

## Recuperación y evidencia conservada

Se recuperaron íntegramente `6c1a39a` y los doce archivos pendientes. Tras revisar
fuentes y ausencia de credenciales, configuraciones privadas y respaldos personales,
se publicó `28d8d9e51369ad1c528b583f597a88dddd746a26` tanto en esta rama como en
**`backup/pr49-recovery-6c1a39a`**. Ese respaldo no se mueve ni se fusiona.
Checkpoint posterior `61ebc2e`: lotes, ejecutor separado y borrado local. Sin reset,
clean o force push.

**Ejecución del propietario**, Cloud Shell, commit
`5ace02bbe490e21d1ab6bcabc78cb908f761d62a`: Node24.22.1, Auth/Firestore/Storage
emulados, **3/3 aprobados**, cero fallos/omisiones/TODO, salida0. Compactación con
archivo, recibos, concurrencia, eliminación reanudable y aislamiento comprobados.
Node22.23.5: plan offline correcto,
`f4555d2fc81b4ca3cddf0be57b213c7e05d9dd05f668f67f9a68ae0633023b03`;
00010-nav y controles cerrados. **No es ejecución de Codex, Firebase real ni
aprobación del código/planes posteriores.** No repetir esos tres casos sin cambios.

Base cerrada adoptada por el proveedor `lifecycle-release.cjs`:
`remotev1-00010-nav`, build `dc2a97e3-16f9-45f5-b9df-e074fbaf58c1`, código
`ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
Las identidades históricas de PR35/41/43/45 se conservan. Una nueva revisión cerrada
requiere observar/aprobar su identidad completa; no se cambia un hash para hacerla
coincidir ni se reinician controles, reservas o admisiones.

## Evidencia posterior del propietario, commit 3fb1b21

El propietario comprobó `3fb1b2196e022ef21aa0c448b0997aaa677cfeb2` en Cloud Shell:
Node24.22.1, `test:lifecycle:batches:emulator` **3/3 aprobados**, cero fallos,
salida0. Node22.23.5, ambos planes offline correctos: lifecycle
`22131d8d3a4289067823d0590639aa1d7b47f6c1f7930ffa1c02230c266efc4b`, ejecutor
`56501bca6db97defc60d3939a2d4005f4243211fe970e4be1e0f56438eb5a9b5`.
Base cerrada00010-nav; ninguna operación real. No es una ejecución de Codex.
Estos hashes y aprobaciones corresponden a ese código: las modificaciones nuevas
requieren planes/hashes nuevos y no heredan autorización real.

## Retención y compatibilidad

Ventana **activa** Gratis30/Premium365 días: zona IANA aprobada, día civil de la
actividad, hoy y29/364 anteriores. Metas/progreso actual, rutinas, relaciones,
programaciones, futuras y etiquetas dudosas se conservan. No se inventa historia
perdida en v1. Gracia de downgrade propuesta30 días; falta de procedencia bloquea
compactación. El derecho viene del backend, no del navegador.

Guardar texto hoy no borra hechos vencidos que sigan intactos en la cabeza; el
mantenimiento los archiva explícitamente. Una importación/restauración que altere o
reintroduzca hechos fuera de ventana se bloquea conservando la fuente. No se poda
silenciosamente al guardar. Recibos, IDs, reservas y candidatos v1 siguen compatibles.

**No hay TTL, GC ni retirada de última copia.** La ventana activa no significa que
los archivos remotos desaparezcan al día30/365: siguen siendo datos custodiados,
ocupan capacidad y pueden facturarse. La política actual no sostiene indefinidamente
cualquier frecuencia de guardado; véanse las mediciones y bloqueos más abajo.

## Lotes y recuperación de capacidad

- `pages.cjs`: inventario Storage/Firestore ordenado en páginas de64, raíces y
  generaciones verificadas. No rechaza por superar2.000 objetos o500 revisiones.
- `chunks.cjs`/`chunk-store.cjs`: fragmentación determinista de bytes originales
  (1–8KiB), SHA-256 y gzip. Deduplicación por UID; manifiestos inmutables de hasta
  1MiB expandido, índice directo por objeto y verificación por el lector de recibos.
  No fusiona hechos ni cambia la serialización original. Un hash no acredita
  autenticidad frente a código malicioso ni custodia de una copia externa.
- `batches.cjs`: vista previa con cabeza, controles, política/derecho, inventario,
  recibos/revisiones, pines y reservas; manifiesto privado <=128MiB. Esta vista
  previa sigue recorriendo la cuenta y mantiene el manifiesto en memoria; no es
  complejidad constante ni un inventario infinito. Excederlo bloquea sin plan parcial.
- Cada paso archiva hasta16 objetos y8MiB de entrada (un objeto individual puede
  alcanzar su límite v1), publica una cabeza v1 por CAS, retira generaciones
  verificadas y finalmente reconcilia. Publicación con ID estable derivado del UID,
  operación y cabeza. Se rechazan colisiones incluso en reservas/objetos huérfanos.
- Cuenta bloqueada durante mantenimiento; lease incierta no caduca por reloj.
  Comprobar cabeza, política/derecho y pines antes de retirar. Cabeza activa,
  checkpoint diario de siete días y pines explícitos conservan originales/fotos.
  El resto sigue recuperable desde fragmentos; fuentes huérfanas no confirmadas
  se conservan. Un fallo mantiene bloqueo y job; reanudación expresa del mismo plan.
- Reconciliación real de objetos vivos, originales protegidos, archivos y reservas
  no confirmadas. Ledger separado: crédito si el físico es menor que la reserva,
  **débito** si el archivo cuesta más. No se declara espacio por solo copiar/borrar
  referencias. Acuse perdido después del ledger no duplica crédito.
- Uso histórico y contadores no se reinician. Solo nuevas cuentas sin presupuesto
  legado reservan una foto inmutable una vez, tras verificarla; reintentos conservan
  bytes/fingerprint de la reserva anterior. A/B mantienen sus techos brutos históricos.

Soft-delete, versiones protegidas del proveedor, Firestore (recibos, reservas,
índices, jobs) y logs se contabilizan aparte de los bytes vivos de GCS. **El crédito
no demuestra ahorro facturado**. No se midió ni modificó retención del proveedor.

## Archivo descargable y consultas

El archivo gzip original de PR49 sigue legible junto al formato por fragmentos.
`read`/`inspect` recuperan exactamente cada snapshot/foto original; no confirman un
recibo solo por metadatos. El cliente ofrece HTML offline sin scripts/red, JSON con
fuentes/huellas y v1 por fuente; selector de rango filtra la vista, no reescribe JSON.
El visor local no importa al Planner ni fusiona fuentes contradictorias.

**Límite pendiente:** la descarga combinada `archiveHistory` mantiene500 fuentes /
32MiB y respuesta8MiB. Una cuenta grande puede consultar una revisión concreta por
su ID/recibo vía índice, pero no exportar sus73.000 revisiones en una sola respuesta.
Exceso bloquea, sin presentar historia parcial como completa. Este trabajo elimina
el bloqueo del inventario de mantenimiento; no elimina ese límite del visor.

«Consultar confirmados (solo lectura)» abre otra instancia del Planner con huella
verificada. Permite navegar sin reemplazar candidato/ID/base/hash/borradores. Puede
mostrar una revisión conocida anterior al servidor; no afirma actualidad sin leerlo.

## Eliminación de cuenta y copias locales

`erase-batches.cjs` requiere solicitud propia confirmada por el backend (Auth reciente
<5min al solicitar, correo verificado, exportación ofrecida y consentimiento textual).
El ejecutor exige solicitud de menos de24h, manifiesto y consentimiento físico aparte.
Solo UID sintético nuevo en esta entrega. Incluye descendientes bajo documentos
padre inexistentes; no usa una consulta que omita esos descendientes.

Tombstone/bloqueo antes de retirar; pasos de32 objetos o32 documentos, generación/
hash exactos. Revalida vacío antes de retirar Auth; verifica Auth y solo entonces
libera plaza/capacidad reconciliada. Incluye users/UID, reservas/uso, admisión,
entitlement, stagingAccess, archivos/fotos. Otros UID y contadores globales históricos
se conservan. La enumeración recursiva de documentos usa `listDocuments()` y puede
costar muchas lecturas/referencias en cuentas grandes; los pasos de retirada sí son
acotados. Auth ya retirada y respuesta perdida no impiden consultar/reanudar el job.

Quedan hash de UID/tombstone y prueba mínima del job, fuera del árbol retirado.
No se prometen eliminación forense, retirada de soft-delete, logs o copias del
proveedor. Para compacción, los índices por revisión permanecen mientras deban
recuperarse recibos. No se retira esa última copia.

`local-erasure.ts` ofrece vista previa, exportación privada <=48MiB, confirmación de
copia/renuncia y cierre de otras pestañas. Retira solo las filas comerciales de ese
proyecto/UID y las claves locales de cuenta reconocidas. Conserva otra cuenta,
`fullhouse-v01`, alias, orígenes ajenos y bases de historial v2. Hash de fotos y CAS
comprobados dentro de TX; una época mínima bloquea instancias antiguas participantes.

No existe TX entre varias bases IndexedDB/localStorage: un fallo informa alcance
parcial y exige inventariar/confirmar otra vez. Sin `indexedDB.databases()` solo se
certifica la base actual. Cerrar pestañas antiguas no participantes es obligatorio.
Otros dispositivos, perfiles, exportaciones y copias offline **no se borran a distancia**.
El paquete exportado no tiene importación automática; conservarlo privadamente.

## Ejecutor separado y permisos

`scripts/lifecycle-maintenance.cjs` no se despliega como endpoint del Planner. Sin
argumentos/`--plan`: solo hashes/metadatos locales, sin Admin SDK/red. Acciones:
`preview`, `preview-delete`, `status`, `start`, `step`; no despliega, crea cuentas,
modifica IAM ni reintenta automáticamente. `status` solo lee progreso.

Requiere Node22, proyecto/bucket fijos, UID `lifecycle_trial_UUIDsinGuiones` nuevo
(<7d al iniciar), admisión sintética sin presupuestos legado y controles globales
cerrados. Manifiesto privado0600 vincula herramienta, UID, operación y release.
Cada llamada usa token de900s, en RAM, de la identidad dedicada propuesta
`fullhouse-maintenance@fullhouse-staging.iam.gserviceaccount.com`. Sin claves JSON,
ADC fallback, emuladores cruzados o depuración insegura. Cambio de release/tráfico
bloquea. No usar el runtime del Planner para eliminar.

[Propuesta IAM no aplicada](../lifecycle/maintenance-iam.proposal.json):
Firestore get/list/create/update/delete y database get; Auth get/update/delete;
Storage list en bucket y get/create/delete **solo prefijo del UID sintético aprobado**;
operador getAccessToken solo sobre esa cuenta. No Owner/Editor. Listado de bucket
y Firestore/Auth no quedan aislados por UID mediante esos permisos: la herramienta
los limita, IAM por sí solo no ofrece esa garantía. Identidad/rol temporal requieren
aprobación explícita; retirar impersonación y concesiones del ensayo después.

## Mediciones representativas y decisiones de capacidad

[JSON agregado reproducible](../tests/measurements/lifecycle-horizons-node24.json),
`tests/diagnostics/lifecycle-horizons.cjs`, Node24.22.1. **Modelo de almacenamiento**:
codec CDC/gzip ejecutado en cada snapshot, formato contrastado con packer v1 cada
día; no es ensayo de carga Firebase, latencia móvil, factura ni memoria medida.
200 guardados/día,10 actividades/día,2 progresos, nota/revisión diaria; Premium una
PNG sintética128×128 (~65KiB dataURL) por semana; Gratis sin fotos nuevas.
Mantenimiento modelado cada100 publicaciones y siete checkpoints diarios.

| Horizonte / plan | Revisiones | Cabeza / checkpoints / medios | Archivo fragmentos / manifiestos | Físico final / pico estimado | Reserva producto |
| --- | ---: | ---: | ---: | ---: | ---: |
| 30d Gratis | 6.000 | 77.948 / 493.304 / 0 B | 2.728.505 / 611.919 B | 3.911.676 / 11.611.084 B | 32MiB: encaja en el modelo |
| 30d Premium | 6.000 | 79.285 / 501.323 / 329.210 B | 3.477.575 / 641.480 B | 5.028.873 / 12.859.398 B | 128MiB: encaja en el modelo |
| 365d Gratis | 73.000 | 78.018 / 546.126 / 0 B | 32.618.760 / 8.661.181 B | 41.904.085 / 49.626.659 B | **32MiB: no encaja** |
| 365d Premium | 73.000 | 927.639 / 6.439.485 / 3.489.626 B | 42.004.576 / 20.215.169 B | 73.076.495 / 164.888.228 B | **128MiB: pico no encaja** |

Snapshots brutos: 251MB/255MB (30d),5,48GB/34,06GB (365d). Reserva nueva acumulada
Premium365:34,07GB frente a161,78GB con fotos repetidas; son contadores acumulados,
no espacio vivo ni autorización de ese volumen. El ledger solo compensa después de
conciliar objetos reales; el modelo no otorga créditos ni elimina nada real.
La parte estimada de payload Firestore (solo parte de recibos/revisiones) es
4,92MB/60MB; **excluye índices, reservas, jobs y costes de lecturas**. Los manifiestos
se agrupan de16 en el modelo; límite de bytes/reintentos, cabezas adicionales de
compactación, documentos de índice y jobs pueden aumentar el sobrecoste real.
Duración local del cálculo:4,31/4,13/77,70/512,15s, respectivamente. No es duración de
un lote: el cálculo recorre6.000/73.000 revisiones. No hay reducción de RAM demostrada.

Máximo respaldo del modelo:78KB Gratis y4,41MB Premium365, bajo8MiB.53 fotos/3,49MB:
no representa fotos grandes ni diarias.365 fotos únicas rebasan el límite vigente100;
las fotos embebidas consumen el respaldo8MiB aunque exista cuota de medios mayor.
No se promete almacenamiento ilimitado ni se aumentan cuotas.

**Ajustes propuestos, no activados:**

1. Mantener32/128MiB y techo global3GiB. Antes de elevarlos, ensayar mantenimiento
   por presión de bytes (p.ej.4MiB nuevos, máximo8 publicaciones de snapshots grandes)
   en lugar de esperar100. Reduciría el pico, no el archivo que sigue creciendo.
   Necesita programación operativa y medición nueva; no hay scheduler en esta PR.
2. Acordar custodia/exportación por tramos y plazo del historial técnico para poder
   retirar última copia posteriormente con consentimiento y recuperación probada.
   Gratis30 días de actividades no hace sostenible guardar todos los snapshots
   técnicos para siempre. Hasta resolverlo, **beta externa sigue bloqueada**.
3. `wireTransferAccounting:false` conserva contabilidad conservadora existente.
   Propuesta opt-in de cobrar payload remoto en vez de releer fotos internamente,
   con los mismos límites256MiB/UID/día y2GiB globales/día. Requiere aprobación y
   prueba dirigida; no debe activarse por cambiar cuotas. Sin ello, fotos repetidas
   pueden agotar el cortacircuito aunque el almacenamiento final quepa.

Costes sin nueva auditoría de precios: fotos/archivos/soft-delete en GCS, documentos,
índices y lectura de inventarios/recibos, egreso y ejecuciones.20×200 publicaciones/día
son4.000/día, hasta120.000/mes antes de recibos/RPC/mantenimiento. Si se intentaran
2GiB/día de salida serían60GiB/mes: el presupuesto no es un techo de gasto. Aplicar
precios vigentes/alertas existentes antes de abrir; esta medición no certifica5USD.

## Pruebas focalizadas y límites de la evidencia

- Codex antes del corte:20/20 Node24 y20/20 Node22, Framework3/3, regresiones31+3,
  compilación cerrada21 archivos y Chromium1280/390. Evidencia histórica conservada.
- Recuperación: tres pruebas nuevas iniciales de lotes aprobadas; después ampliadas
  a9 (bytes UTF8/hash, reanudación, >2.000 objetos/520 revisiones, borrado UID,
  reservas/fotos, corrupción/colisión, acuse de crédito, débitos y retención/transferencia).
- Suite afectada `lifecycle*.test.cjs` + `durable-work.test.cjs`:48/48 Node24.22.1 y
  48/48 Node22.23.5 en el checkpoint de endurecimiento. Casos añadidos después:
  13/13 de lotes/ejecutor finales tanto en Node24.22.1 como en Node22.23.5; se solapan con la suite anterior.
- Borrado local3/3 (fake-indexeddb), ejecutor4/4 con puertos y transporte de tokens
  sintéticos. No son evidencia IAM efectiva. TypeScript del cliente aprobado.
- Chromium1280/390: navegación de confirmados y exportación/borrado local por cuenta,
  otra cuenta y v1 público conservados, cero errores JS y red interceptada. No repetido
  después de cambios exclusivos del ejecutor/lotes.
- **Tres casos nuevos `test:lifecycle:batches:emulator` pendientes:** intento local
  detenido antes de ejecutarlos por fallo descargando Firestore Emulator1.22.0.
  No se sustituyen por las aprobaciones anteriores del propietario.

No se repitieron suite general, auditorías de infraestructura, ensayos reales,
emuladores antiguos o Chromium no afectado. No Firefox/WebKit/teléfono físico.
BUG05, seis TODO,13 moderados dev y pin temporal tar siguen pendientes; sin cambio
de dependencias ni nueva auditoría npm.

## Procedimiento único de aceptación

### Ahora: demo/offline, ninguna operación real

Conservar cambios locales; no reset/clean. Dependencias sin cambios; no reinstalar
ni repetir auditorías si ya están listas.

```sh
cd ~/fullhouse
git status --short
git fetch origin
git switch --detach origin/feat/commercial-retention-lifecycle-v1
nvm use 24
npm run test:lifecycle:batches:emulator
nvm use 22
npm run plan:lifecycle
npm run plan:lifecycle:maintenance
```

Comunicar commit/Node, tres resultados nuevos y salida; ambos planes deben indicar
sin red/defaults cerrados. Los hashes de5ace y otros planes antiguos no autorizan
esta versión. No usar servicios reales si falla un emulador.

### Después: autorización independiente, solo D/E nuevos y descartables

**Bloqueado hasta superar esos emuladores y aprobar decisiones de la sección siguiente.**

| Paso | Acción autorizada del propietario | Observar y comunicar |
| --- | --- | --- |
| 1 | Aprobar custodia, zona/gracia, manifiesto/release y diff mínimo IAM del ejecutor; crear solo su identidad/grants temporales | Hashes, nombres y permisos aprobados; nunca tokens/claves. A/B/C intactos |
| 2 | Desplegar candidato opt-in y página bajo autorización separada; crear/admitir D/E sintéticos con UID `lifecycle_trial_UUIDsinGuiones` | Backend/version nueva y hashes; cuentas históricas/counters sin reset. No usar runners antiguos para otra release |
| 3 | En D/E, crear unas revisiones con notas, una foto propia y fechas antiguas/actuales/futuras. Comprobar candidato y confirmados | Exportar fuentes/HTML/JSON/v1; comunicar huellas/conteos, no contenido. E independiente |
| 4 | Cerrar controles; observar nueva identidad cerrada aprobada; preparar plan privado para D | Vista previa/hash, inventario y bytes; no retiradas. Consentimiento físico solo después de revisar |
| 5 | `start`, luego un `step` cada vez, inspeccionar `status`; simular interrupción y reanudar mismo plan | Archivo legible, recibos/huellas originales, cabeza compactada, bytes/crédito/débito; E intacta. No declarar ahorro facturado |
| 6 | Reabrir solo lo autorizado para pedir eliminación propia de D con reauth/exportación; cerrar; preparar y aprobar `preview-delete` | Solicitud <24h, manifiesto/UID exactos; cada fase observada, Auth al final. Prueba mínima, plaza/bytes reconciliados |
| 7 | En navegador D exportar/confirmar borrado local con otras pestañas cerradas | Candidato/borradores/fotos D retirados en ese perfil; E y v1 locales intactos. No afirmar borrado de otros perfiles |
| 8 | Pausar/cerrar; revertir a código cerrado corregido bajo autorización separada; retirar grants temporales | Nueva identidad observada y flags cerrados. No rollback de datos eliminados; conservar manifiesto/prueba mínima según política |

El ejecutor no crea datos, admisiones, política de retención ni solicitud propia.
Prepararlos explícitamente en el ensayo autorizado; no importa datos preexistentes.
No es un runner de despliegue. Una identidad cerrada posterior00010 debe proceder
del inspector existente y aprobarse completa como archivo0600, mismo código ad46;
`--closed-baseline` no permite aprobar código distinto. No repetir auditorías históricas.

Comandos del ejecutor **solo después de autorización** y de esos requisitos:

```sh
# Node22; usar únicamente UID nuevo y sintético. Planes fuera de Git, nunca compartirlos.
export MAINT_UID='lifecycle_trial_REEMPLAZARpor32hex'
export MAINT_UID_HASH=$(node -p 'require("./remote/contract.cjs").hash(process.env.MAINT_UID)')
export FULLHOUSE_APPROVED_MAINTENANCE_UID="$MAINT_UID_HASH"
export FULLHOUSE_SYNTHETIC_DATA_APPROVED="$MAINT_UID_HASH"
export FULLHOUSE_AUTHORIZE_MAINTENANCE='fullhouse-staging:preview'
node scripts/lifecycle-maintenance.cjs --preview --uid "$MAINT_UID" \
  --operation-id 'REEMPLAZAR_ID_estable_16a80' --out /tmp/maintenance-D.json
# Si corresponde: --closed-baseline /tmp/closed-approved.json, con
# FULLHOUSE_APPROVED_MAINTENANCE_BASE aprobado sobre la identidad completa observada.

# Revisar salida segura y manifiesto privado; copiar exactamente los hashes aprobados.
export FULLHOUSE_APPROVED_MAINTENANCE_PLAN='HASH_COMPLETO_APROBADO'
export FULLHOUSE_APPROVED_MAINTENANCE_TOOL='HASH_HERRAMIENTA_APROBADO'
export FULLHOUSE_AUTHORIZE_PHYSICAL_DELETION="$MAINT_UID_HASH:$FULLHOUSE_APPROVED_MAINTENANCE_PLAN"
export FULLHOUSE_AUTHORIZE_MAINTENANCE='fullhouse-staging:start'
node scripts/lifecycle-maintenance.cjs --start --plan-file /tmp/maintenance-D.json
export FULLHOUSE_AUTHORIZE_MAINTENANCE='fullhouse-staging:step'
node scripts/lifecycle-maintenance.cjs --step --plan-file /tmp/maintenance-D.json
# Una sola fase/lote por comando, no un bucle automático.
export FULLHOUSE_AUTHORIZE_MAINTENANCE='fullhouse-staging:status'
node scripts/lifecycle-maintenance.cjs --status --plan-file /tmp/maintenance-D.json
```

Para eliminación: tras solicitud propia reciente y controles cerrados, cambiar
`preview` a `preview-delete`, ID al de la solicitud y archivo a uno **nuevo**;
volver a aprobar sus hashes antes de `start/step`. No reutilizar consentimientos de
compactación. Si STOPPED, no generar otro ID/plan ni suponer rollback: inspeccionar
`status` con mismo manifiesto. Al final retirar variables `FULLHOUSE_*` de autorización
y permisos temporales, conservar solo evidencia privada mínima acordada.

## Decisiones pendientes que realmente requieren aprobación

1. Custodia y plazo de archivos originales, aviso/gracia de downgrade30 días,
   checkpoints7d, recuperación offline y criterio para retirar la última copia:
   **bloqueada** hasta un contrato y recuperación probados, sin eliminación automática.
2. Retención mínima de tombstone/job (finalidad de evitar resurrección vs privacidad),
   soft-delete/backup/logs del proveedor y tratamiento de exportaciones. Propuesta:
   tombstone hash mientras sean válidos candidatos antiguos; plazo de prueba detallada
   por fijar. No se decide ni aplica irreversiblemente aquí.
3. Identidad y permisos de mantenimiento/impersonación temporales; alcance de lectura
   project/bucket documentado. Solo nuevos UID sintéticos, nunca A/B/C.
4. Cadencia por presión de bytes y eventual contabilidad de transferencia opt-in;
   no subir cuotas ni contar snapshots eternamente como una solución sostenible.

Estado para externos: **bloqueado** por sostenibilidad/archivo por tramos y política
de última copia/privacidad, además de emuladores nuevos y aceptación sintética del
ejecutor aún pendientes. Pagos/suscripciones/soporte permanecen fuera de esta PR.
