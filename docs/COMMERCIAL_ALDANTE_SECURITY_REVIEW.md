# Aldante · revisión de dependencias y límites de lanzamiento

## Base y evidencia

Al iniciar PR #92, `origin/main` apuntaba a `0725c96` y GitHub todavía mostraba PR #91 abierta en borrador. Cuando GitHub confirmó la fusión de PR #91, se trasladó el cambio a `9cd22d4`, el nuevo `origin/main`. La revisión de almacenamiento usa el commit validado `7252ca8f3308be1f2dcb53d24a2ce7aa37589084`.

Para ese commit, Codex reportó 135/135 por versión de Node, TypeScript, Chromium y tres Functions 503 sin secretos. El propietario confirmó 1/1 del caso «commercial data scope preserves its own emulated revisions and preferences on write pause», salida 0 y parada ordenada de Auth, Firestore y Storage. También informó 206 paquetes y cero avisos en remote, y 763 paquetes con 16 avisos en raíz (1 bajo, 12 moderados, 3 altos) al instalar con Node 22.23.5. Esa instalación raíz generó EBADENGINE. Los resultados siguientes pertenecen a otra consulta del registro de npm; el recuento incorpora metadatos que pueden cambiar entre ejecuciones.

## Auditoría reproducida y cambio aplicado

| Árbol | Antes | Después | Alcance |
| --- | ---: | ---: | --- |
| Raíz completo, Node 24.22.1 | 22 (3 bajos, 14 moderados, 5 altos) | 7 moderados, 0 altos/críticos | Herramientas de desarrollo, empaquetado y emulación |
| Raíz `--omit=dev`, Node 24.22.1 | — | 0 | SDK de aplicación |
| `remote`, Node 22.23.5 | 0 | 0 | Runtime de Functions |
| `billing`, Node 22.23.5 | 0 | 0 | SDK Stripe de ejecución |

Se reemplaza Firebase Tools 15.37.0 por **16.0.1**, que declara tar 8 y glob 14 para sus rutas directas y actualiza dependencias de emulación. Se retira el override global vulnerable de tar 7.5.21. El lock selecciona **tar 8.2.3**, usado por el CLI y node-gyp 13.2.0 con las APIs de archivo e iterador nuevas. Se actualiza Hono dentro de su major a **4.13.28**. Se mantienen los locks de `remote` y `billing`, el SDK del navegador y el runtime Node 22. El CLI tampoco acredita el builder dedicado: el transporte Firebase para Functions sigue rechazado. Ninguna auditoría autoriza publicar Hosting, Functions o nuevos artefactos.

### Qué cuenta npm

| Componentes iniciales | Fase y exposición | Resultado |
| --- | --- | --- |
| **firebase-tools** directo de desarrollo; **superstatic**, **re2**, **node-gyp**, **tar** transitivos | Emulación/Hosting y preparación o instalación nativa. tar exige que la herramienta procese un archivo problemático; el navegador y los handlers desplegables no importan esta herramienta. | Corrección compatible con la actualización coordinada de consumidores. No se fuerza tar 8 sobre consumidores de la API antigua. |
| **@google-cloud/pubsub**, **@opentelemetry/core** | Transitivos del CLI. Core vulnerable si procesa un encabezado W3C Baggage no acotado en la ruta afectada. | El Pub/Sub del CLI actualizado resuelve Core 2.12.2. El lock remoto se audita de forma separada. |
| **google-gax**, **google-auth-library**, **gcp-metadata**, **gaxios**, **rimraf** | En el informe inicial, arrastran la cadena glob del Pub/Sub/CLI. Un nombre presente también en producción no demuestra que esa copia concreta sea vulnerable. | Ya no arrastran los avisos en la consulta final. |
| **hono**, **@hono/node-server**, **@modelcontextprotocol/sdk** | Transitivos del CLI de desarrollo. El aviso propio requiere el adaptador AWS Lambda de Hono en la ruta afectada; Aldante no usa ese adaptador en sus Functions. | Hono 4.13.28 elimina el aviso y su propagación. |
| **glob**, **minimatch**, **archiver-utils**, **archiver**, **zip-stream**, **exegesis**, **firebase-tools** | Siete entradas moderadas residuales. Las dos rutas del CLI que conservan glob 10 son archivos ZIP (archiver/archiver-utils o zip-stream/archiver-utils) y OpenAPI (exegesis). | glob 10.5.0 y minimatch 9.0.9 permanecen en esos rangos. No hay parche para glob dentro de ^10; archiver-utils 5.0.2 y exegesis 4.3.0 siguen declarando ^10. Sustituir el major de glob/minimatch bajo esos padres no se consideró compatible sin su propia aceptación. |

Los artefactos comerciales se construyen con el SDK de cliente en el bundle web y los locks remotos/de facturación en Functions. Firebase Tools y sus módulos de archivo y emulación quedan en el árbol dev raíz. No se debe abrir un servidor local de emulación o MCP a redes ajenas al ensayo, ni procesar patrones, OpenAPI o archivos externos con este CLI. Usar solo fuentes propias y revisar las versiones del registro npm antes de una publicación autorizada.

### Avisos propios en la primera consulta

- `@opentelemetry/core` · OpenTelemetry Core: Unbounded memory allocation in W3C Baggage propagation · corregido en el árbol consultado. [GHSA-8988-4f7v-96qf](https://github.com/advisories/GHSA-8988-4f7v-96qf)
- `glob` · Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal · residual en el CLI. [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)
- `hono` · Hono: AWS Lambda adapters put the `Host` header into the request URL without a check, leading to path confusion behind an Application Load Balancer · corregido en el árbol consultado. [GHSA-fchq-xxfc-3c5m](https://github.com/advisories/GHSA-fchq-xxfc-3c5m)
- `minimatch` · minimatch has potential denial of service via globparts amplification · residual en el CLI. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)
- `minimatch` · minimatch: minimatch.escape() output matches more or less than the literal input · residual en el CLI. [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)
- `tar` · node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check) · corregido en el árbol consultado. [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4)
- `tar` · node-tar: Symlink linkpath containment bypass via entry paths ending in '/.' · corregido en el árbol consultado. [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73)
- `tar` · node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential · corregido en el árbol consultado. [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg)
- `tar` · node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory · corregido en el árbol consultado. [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5)
- `tar` · node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain · corregido en el árbol consultado. [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6)
- `tar` · node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5) · corregido en el árbol consultado. [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339)
- `tar` · node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes · corregido en el árbol consultado. [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh)
- `tar` · node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection · corregido en el árbol consultado. [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x)
- `tar` · node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies · corregido en el árbol consultado. [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27)
- `tar` · node-tar: ReadEntry pending PAX size reapplication permits metadata-body file smuggling  · corregido en el árbol consultado. [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p)
- `tar` · node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows) · corregido en el árbol consultado. [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m)
- `tar` · node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation · corregido en el árbol consultado. [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv)
- `tar` · node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping · corregido en el árbol consultado. [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp)
- `tar` · node-tar: Non-finite PAX size (Infinity) bypasses validation, causing extraction entry loss and an uncaught exception when re-packing · corregido en el árbol consultado. [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp)
- `tar` · node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill · corregido en el árbol consultado. [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9)
- `tar` · node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound · corregido en el árbol consultado. [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x)
- `tar` · node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing uncatchable heap-exhaustion DoS · corregido en el árbol consultado. [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r)
- `tar` · node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation causing uncatchable OOM DoS · corregido en el árbol consultado. [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325)
- `tar` · node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio · corregido en el árbol consultado. [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f)

## Qué cambió en los artefactos y qué se conserva

Cambian el lock raíz, la identidad del CLI y las huellas de planes que incluyan esos bytes. Rehacer futuras preparaciones offline y aprobarlas expresamente. Los planes, hashes y autorizaciones históricos siguen vinculados a sus bytes originales. Se detectó que el lector histórico intentaba reconstruir `media.cjs` desde el árbol actual. Usa ahora una copia de la fuente antigua que coincide byte a byte con el hash ya fijado. La comprobación de la release cerrada aprobada sigue rechazando los bytes comerciales que difieren; no se reetiqueta un candidato nuevo como rollback histórico.

## Cloud Shell y versiones

Desde el commit exacto, con nvm ya disponible y las versiones instaladas, no instalar la raíz con Node 22:

```sh
nvm use 24.22.1
node --version
npm ci --engine-strict --ignore-scripts
npm audit
npm audit --omit=dev
npm run check
npm run check:remote-client
node --test tests/commercial-dependencies.test.cjs tests/commercial-build.test.cjs
node scripts/build-aldante-live-planner.cjs --out "$(mktemp -d)/planner"
nvm exec 22.23.5 npm ci --prefix remote --engine-strict --ignore-scripts
nvm exec 22.23.5 npm audit --prefix remote
nvm exec 22.23.5 npm ci --prefix billing --engine-strict --ignore-scripts
nvm exec 22.23.5 npm audit --prefix billing
nvm exec 22.23.5 node scripts/build-aldante-live.cjs --out "$(mktemp -d)/functions"
```

Firebase Tools 16 requiere JDK 25 para los emuladores. Con un JDK 25 instalado, seleccionar su ruta en Cloud Shell y ejecutar:

```sh
nvm use 24.22.1
export JAVA_HOME=/ruta/al/jdk-25
export PATH="$JAVA_HOME/bin:$PATH"
java -version
node scripts/test-storage-trial-emulators.cjs --commercial-data
```

 El runner usa proyecto ficticio y loopback. Mantener iguales los locks revisados y el binario del CLI; cambiar la versión de instalación de la raíz no cambia la versión runtime Node 22 de Functions. La facturación admite 22 y 24. Los scripts de instalación quedaron deshabilitados. Si falta un binario nativo, diagnosticar esa dependencia y revisar su script antes de autorizarlo; no reinstalar el árbol habilitando todos los scripts.

## Almacenamiento del commit validado de PR #91

| Límite | Gratis | Premium | Decisión |
| --- | ---: | ---: | --- |
| Metas activas / totales | 3 / 30 | 50 / 300 | Política comercial heredada |
| Rutinas / pasos por rutina / eventos | 5 / 10 / 200 | 50 / 100 / 1000 | Política comercial heredada; los pasos incluyen alternativas |
| Texto del producto | 256 KiB | 1 MiB | Política heredada adicional a los límites técnicos |
| Reserva acumulada por cuenta | 32 MiB | 128 MiB | Capacidad provisional, medida conservadora, no cuota mensual |
| Ventana de actividad declarada | 30 días | 365 días | Informativa: en el candidato comercial `enforced:false` |
| Fotos nuevas | Denegadas | Hasta 600.000 bytes por imagen de origen, 100 huellas, 200 referencias y 50 MiB de fotos | Capacidad y protección operativa; conservar referencias y fotos anteriores tras el descenso |

La admisión está limitada a **20** cuentas con una reserva de **128 MiB** por cuenta y presupuesto global de **3 GiB**. La orden administrativa de admitir requiere que el almacenamiento esté cerrado; no existe alta continua. El guardarraíl técnico es de 2.000 operaciones/día por cuenta y 10.000 globales/día. Cada cuenta tiene 240 RPC/min, 12.000 RPC/día y 256 MiB diarios de descarga; límites globales de 600 RPC/min, 60.000 RPC/día y 2 GiB diarios. Se cuenta el mes pero no se limita por él. El respaldo v1 se limita a 8 MiB de entrada y 9 MiB de instantánea. Las revisiones y sus recibos son inmutables; el historial pagina hasta 20 revisiones por consulta. El candidato comercial no activa retención o limpieza automática.

La reserva contabiliza nuevamente la instantánea y referencias de fotos en nuevas publicaciones. Una sucesión de 200 respaldos de 64 KiB por día acumula 12,5 MiB diarios, antes de fotos: el límite provisional puede bloquear escritura en unos 2,6 días Gratis y 10,2 días Premium. Si al perder Premium una cuenta conserva más reserva que el límite Gratis, lectura y exportación siguen disponibles dentro del límite de transferencia, pero las escrituras pueden quedar bloqueadas aunque el usuario solo edite texto. No se borran datos ni reinician contadores. **Bloqueo real para abrir a uso habitual:** aprobar si el presupuesto recién medido es aceptable y definir una vía de compactación y reconciliación para la edición que conserve contenido. Medir un uso piloto con respaldos y fotos típicos antes de aumentar cuotas. La admisión en lote con el servicio cerrado sirve para la aceptación controlada; confirmar el proceso operativo de incorporación antes de abrir a altas frecuentes.

La sincronización usa la revisión verificada, ID estable, recibo y compare-and-set; ofrece actualizar desde la nube y conserva la secuencia ante conflictos o pérdida de acuse. La copia confirmada offline exige mismo UID, caché íntegra y una sesión verificable; la primera lectura de otro navegador requiere red. Si no se puede renovar Auth o abrir IndexedDB, la recuperación puede necesitar volver a conectar. Las preferencias se sincronizan explícitamente por revisión. Premium y su revocación afectan autorización y límites, nunca propiedad ni borrado. Las comprobaciones con dispositivos físicos, identidades y permisos reales, además del comportamiento al agotar la capacidad, siguen pendientes.

## Acceso y decisiones restantes

Google usa dos sesiones con el mismo sujeto de Google comprobado; Email/Password permanece en el entorno histórico. Mantenerlo allí evita una migración en el lanzamiento, pero exige cuenta de Google para esta variante. Se puede añadir Email/Password por etapas:

- **Solo Datos.** Autenticar con Email/Password únicamente en Datos y ofrecer un Planner separado de Finanzas. Menor esfuerzo. La compra Premium requiere resolver el vínculo por otra modalidad explícita.
- **Un solo emisor Auth.** Un proyecto de identidad emite la sesión; Finanzas y Datos verifican el mismo emisor y hacen aislamiento por UID y recursos. Evita duplicar registros, con cambios en verificación, App Check y reglas, migración de identidades, revisión IAM y aceptación de aislamiento. No fusionar cuentas solo por correo.
- **Intercambio explícito de identidad.** Un servicio controlado verifica una sesión primaria, mapea el UID y emite una segunda sesión con token personalizado y pruebas independientes de posesión. Mayor esfuerzo: permisos de firma y revocación, protección contra reutilización, recuperación de vínculos, separación de proyectos y aprobación del procedimiento migratorio. No compartir credenciales entre proyectos.

Quedan la aceptación de infraestructura y los presupuestos del Planner, la aceptación externa con dos cuentas, y los pendientes de Stripe, privacidad, CFDI, documentos y soporte. Los siete moderados del CLI impiden declarar el árbol completamente limpio, pero no aparecen en el árbol de producción auditado. No hubo despliegues ni aprovisionamiento. FIRST-01, FIN-02 y REN-01 permanecen intactos.

## Verificación de esta rama

- Codex ejecutó 99/99 regresiones focalizadas en cada versión de Node (22.23.5 y 24.22.1), y comprobó la reproducibilidad byte a byte del paquete de Functions entre ambas versiones y del cliente web en Node 24.
- Chromium aprobó los recorridos sintéticos de sesión y pago a 390 y 1440 px.
- El emulador comercial arrancó su secuencia de inicialización con JDK 25, pero el CLI no pudo descargar el JAR de Firestore 1.23.0. No se ejecutó el caso comercial con la nueva herramienta. El 1/1 anterior corresponde al propietario y a las herramientas de PR #91.
