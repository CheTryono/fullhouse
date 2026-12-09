# Dependencias comerciales · revisión selectiva de PR45

## Paquete aislado de pagos · posterior a PR54

`billing/package.json` y su lock fijan Stripe23.3.0, Node22/24 y API2026-11-18.endive.
SDK servidor sin dependencias transitivas runtime. Instalación limpia con
`--ignore-scripts --engine-strict`; no scripts aprobados. Auditoría focalizada
Codex del paquete nuevo:0 vulnerabilidades. No se actualizaron locks raíz/remote,
no se repitió su auditoría ni se resolvieron sus avisos. El SDK no se incluye en
el bundle de navegador; la distribución local incluye solo su uso servidor y
licencia. No hay autorización para deploy ni para extrapolar la excepción de
Hosting estático de PR54. Ver COMMERCIAL_SUBSCRIPTIONS.md.

## Revisión focalizada PR54

Revisión anterior a la publicación de Hosting sobre
`bc902022b56dc4a1307a1d7c11d18df5d1515ca7`, documentada ahora sin repetir auditorías.

| Ejecución | Resultado comunicado/obtenido |
| --- | --- |
| Propietario, Cloud Shell |17 entradas:12 moderadas y5 altas |
| Posterior de Codex, revisión focalizada |19 entradas:14 moderadas y5 altas |
| Producción/omit-dev del propietario |0 vulnerabilidades detectadas |

No se equiparan esas ejecuciones ni se inventa la causa de sus diferencias.
Las cinco entradas altas corresponden a **tar y cuatro dependientes**:
firebase-tools15.37.0 → tar7.5.21, y firebase-tools → superstatic10.0.0 →
re2 1.27.2 → node-gyp13.1.0 → tar7.5.21. No son cinco defectos independientes.
El pin7.5.21 **ya no está exento** frente a los nuevos avisos de extracción,
enlaces, metadatos y agotamiento; las afirmaciones antiguas de exención de abajo
solo reflejan lo conocido entonces.

La revisión previa consideró razonable **exclusivamente** publicar los13 archivos
estáticos propios aprobados, con CLI instalado y configuración exacta, sin hooks,
frameworks/SSR, reconstrucción nativa ni entrada de archivos ajenos. Esa ruta usa
lectura/gzip del uploader y no extracción tar/node-gyp. Esto acota la exposición;
no corrige las vulnerabilidades ni se extiende a otros despliegues, CI genérico o
datos externos. El propietario autorizó y publicó solo Hosting, no el backend.

No se aplicó ninguna actualización. La revisión consultó CLI15.38.1, que aún
usaba tar7, y tar7.5.24, que no resolvía todo el conjunto. Tar8.1.5 cambia extract
a Promise, incompatible con el stream esperado por node-gyp13.1.0; no forzar un
override global ni un downgrade como solución. **Actualización compatible de
herramientas pendiente**, además de OpenTelemetry/glob/minimatch y el pin temporal.
Cero en omit-dev no certifica todo el artefacto, vendor/ o seguridad operacional.

[Ensayo16/16, autorización y límites](COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md).
Sin nueva auditoría, dependencias/locks modificados ni operaciones reales de Codex
al registrar este cierre documental. Las referencias PR45 y posteriores de abajo
se conservan como evidencia histórica.

Referencia observada posterior, PR51: **remotev1-00014-vog**, mismo código cerrado
corregido ad46e174. [Identidad completa y cierre comunicado por el propietario](COMMERCIAL_ASYNC_SAVE.md).
Sin nueva auditoría ni cambio de dependencias o lockfiles: continúan pendientes
13 avisos moderados de desarrollo y pin temporal de tar. Las bases y los resultados
anteriores se conservan; la observación no actualiza precondiciones del código.

Referencia posterior: el propietario cerró PR47 con el mismo código corregido
ad46e174 y identidad histórica observada **remotev1-00010-nav**, build
dc2a97e3-16f9-45f5-b9df-e074fbaf58c1; rollback/inspección 7/7 en cada operación.
[Identidad completa y evidencia](COMMERCIAL_PRIVATE_BETA.md). 00008 conserva el
cierre histórico de PR45 y la base inicial de PR47; los pines 00008/00006 no cambian
en este cierre documental. No hay nueva auditoría, instalación ni cambio de locks;
siguen 13 moderados dev y pin temporal tar. Los resultados siguientes son históricos.

## Cierre posterior del ensayo Premium, sin nueva auditoría

El propietario confirmó el ensayo real sobre01c91341cfe8d4e5d17a1ccb8095300c93466bc7,
trial505d657c-087d-4335-92ed-292c7be66b30, y su cierre: `rollback-verified` y
`closed-release-observed`, `verified:true`,7/7 en cada operación. Se conserva el
código corregido ad46e174…ffbe15, con nueva identidad cerrada observada al concluir PR45
**remotev1-00008-mex**, build d6d3daaa-88ba-4be1-ac52-609147ea6d6b,
digest539e9b88…49d6b y fingerprint f904a383…a575. Hosting habitual13 archivos
restaurado, página retirada curl/cmp y autorizaciones temporales retiradas.
[Identidades completas, aceptación funcional y límites de la evidencia del propietario](COMMERCIAL_PREMIUM_ACCEPTANCE.md).

00006 se conserva abajo como base inicial del ensayo y sigue fijada en el
proveedor/preflight de código. La próxima entrega deberá fijar00008 y considerar
foto persistida, concesión revocada y uso acumulado; no eliminar ni reiniciar para
hacer coincidir las precondiciones históricas. No se retargetea código aquí.
PR35/41/43/00005 se conservan; el lock vulnerable histórico nunca vuelve a ser
destino de rollback. Continúan **13 avisos moderados de desarrollo y pin temporal
tar7.5.21**: no se repite npm audit ni se actualizan dependencias en este cierre.

## Actualización posterior: ejecución real del propietario y handoff

**Evidencia del propietario sobre34f113f8256d63f7662de8048ed2c14f4a4d786f:**
instalación limpia `--ignore-scripts`, backend0 avisos, raíz13 moderados/0 altos/
0 críticos, emuladores Premium con locks corregidos3/3, cero fallos/salida0 y
plan offline correcto. Inspección `closed-patch-base-verified`7/7, controles
cerrados; despliegue `patched-closed-release-verified`7/7, `verified:true`,
`controlsUnchanged:true`, `premiumTrialStillBlocked:true` en el runner previo.
En ese momento la ventana Premium no había comenzado. Codex no repite ni se
atribuye esa ejecución.

| Base cerrada inicial del ensayo, histórica | Evidencia del propietario |
| --- | --- |
| Release | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |
| Plan usado en Cloud Shell, solo evidencia histórica | `6c37d2e99b6d99e22a50f5bef73370c4fbe073961152d85ba7189252dee0b550` |
| Revisión | `remotev1-00006-pex` |
| Build | `9bf53cfa-0ffd-4aa2-8313-3790aac60ed4` |
| Digest | `sha256:40924e1833944a3881af7091a972749cb1d1b18d151a0b510b9000422f9ae988` |
| Fingerprint | `26dcecc66e24a5289560e38995ce21959368b614adc3d85cf4c868d5bfdb59cc` |
| Endpoint | `https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1` |

**Handoff de Codex, exclusivamente local/sintético:** el proveedor
`approvedClosedRelease()` prepara/verifica el SHA completo corregido y once
archivos, UID vacíos y backend cerrado; nunca usa el lock histórico. El preflight
Premium exige00006/build/digest/fingerprint/endpoint exactos y siete controles
únicos. El rollback apunta al mismo código corregido: exige siete controles,
cierre y grant propio revocado/ausente, pero acepta la nueva identidad de revisión
que cree Google al redesplegar. Se retira la falta de base, no las autorizaciones
por acción/hash ni los límites/controles por defecto. Ese handoff no activó el ensayo.

Pruebas nuevas7/7 en Node24 y7/7 en Node22, más dos selecciones del puerto
Premium y dos del mecanismo cerrado previo. Se rechazan historia00005,
identidad desconocida/alterada, bytes distintos, checks incompletos y aprobación
de hash antiguo; interrupción sin reintento. Sin repetir emuladores/Chromium,
auditorías ni suites generales. Dependencias, backend desplegado, IAM, reglas,
Hosting, datos y cuotas sin cambios de Codex. Continúan13 moderados de tooling,
pin temporal tar7.5.21 y demás riesgos descritos abajo.

**No repetir el despliegue cerrado ya concluido.** El procedimiento antiguo al
final queda como historial, igual que la
[preparación privada, tercera cuenta e inventario Premium ya ejecutados](COMMERCIAL_PREMIUM_ACCEPTANCE.md#preparación-local-y-autorizaciones).
No reejecutarlos tras el cierre. Config/inventario/plan anteriores se conservan;
cualquier preparación nueva requiere revisión explícita, sin resetear el estado
remoto. Las identidades PR35/PR41/PR43/00005 permanecen en sus documentos y
proveedor histórico de lectura.

## Revisión original y procedimiento histórico (no volver a ejecutar)

Actualización sobre `9dcd1bf4cd68923cf3365574e9f7a72bb50f5c78`, misma rama/PR45.
No se ejecutaron solicitudes a Firebase real, despliegues, IAM, reglas ni datos.
La ventana Premium no está iniciada. Se mantienen Firebase Tools15.37.0, SDK Web
13.4.0, Admin14.5.1, Functions7.4.0 y runtime Node22. No se usó audit fix/force.

## Evidencia y comparación

**Propietario, Cloud Shell, commit9dcd1bf:** Node24.22.1,
`npm run test:premium-trial:emulator`, demo-fullhouse-remote, Auth/Firestore/Storage
emulados: **3/3, cero fallos, salida0**. Plan preliminar offline correcto.
No es ejecución de Codex, Firebase real ni aprobación de dependencias posteriores.

El propietario informó raíz19 (16 moderados,2 altos,1 crítico), backend1 alto.
Codex ejecutó de nuevo `npm explain`, `npm audit --json` y `npm audit --omit=dev
--json` antes/después. npm11.9.0 cuenta también vulnerabilidades heredadas por
padres; sus cifras no se sustituyen por las del propietario ni equivalen a CVEs
independientes. Backend limpio instalado con Node22.23.5/npm10.9.9; tooling raíz
con Node24.22.1/npm11.9.0. Consultas al registro público npm, sin credenciales.

Comandos reproducibles (audit completo sale1 mientras queden los moderados;
omit-dev y backend salen0, no se interpreta el primero como instalación fallida):

```sh
npm explain cross-spawn tar websocket-driver @opentelemetry/core glob minimatch uuid
npm audit
npm audit --omit=dev
npm --prefix remote explain websocket-driver
npm --prefix remote audit
npm --prefix remote audit --omit=dev
```

| Árbol auditado por Codex | Antes | Después |
| --- | --- | --- |
| Raíz completa | 32:17 moderados,9 altos,6 críticos | **13 moderados**,0 altos/0 críticos |
| Raíz `--omit=dev` | 5 altos | **0** |
| Backend completo / `--omit=dev` | 6 altos en cada consulta | **0** en ambas |

Antes hay siete paquetes origen con nueve GHSA; después tres paquetes origen con
cuatro GHSA y diez padres afectados (13 entradas npm). No se ocultan avisos por
omitir dev: se conserva la comparación completa. Audit no certifica el bundle,
vendor/ ni toda la imagen desplegada: en aquel momento00005 conservaba el lock
histórico; la actualización autorizada posterior es00006, descrita arriba. Framework/base image que
inyecte Google fuera del lock no están inspeccionados aquí.

## Cambios y aplicabilidad

| Dependencia / aviso | Ruta y exposición real | Decisión |
| --- | --- | --- |
| cross-spawn · [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | Tools→cross-spawn, MCP SDK, cross-env y glob→foreground-child; solo desarrollo. Inyección al ejecutar batch Windows, no el backend HTTP ni el navegador; este ensayo usa Linux/argumentos sin shell | **7.0.6→7.1.2**, parche actual dentro de rangos^7; mínimo corregido7.1.0 confirmado en npm. Sin override |
| websocket-driver · [GHSA-7487-9gcw-9w8w](https://github.com/advisories/GHSA-7487-9gcw-9w8w), [GHSA-v674-7268-hvqh](https://github.com/advisories/GHSA-v674-7268-hvqh) | Web SDK agregado→RTDB→faye-websocket; Admin→database-compat→RTDB→faye en backend. Agotamiento por fragmentos vacíos/datos tras cerrar. Fullhouse usa Auth/App Check/Firestore/Storage, no RTDB ni conexiones WebSocket a URL de usuario | **0.8.0→0.8.3** en ambos locks, dentro de >=0.5.1. Mínimo0.8.1 confirmado. Metafile del bundle no incluye RTDB/faye/driver; aun así se corrige la dependencia instalada. No implica parche ya desplegado |
| tar · [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) | Tools→tar y Tools→superstatic→re2→node-gyp→tar; solo dev. UnpackSync puede no terminar después de error. Backups v1 son JSON, nunca tar; App Hosting/extracción node-gyp no procesan archivos de clientes de Fullhouse | **Pin temporal7.5.21**, anterior a la regresión>=7.5.22. Se verificó que no está afectado por el audit actual. No se presenta como la corrección oficial8.0.0. Tar8 exige Node>=22 y `extract()` devuelve Promise, incompatible con pipeline de node-gyp; no se fuerza ese major. Tar7 mantiene CJS/streams y roundtrip/sync/error comprobados. Retirar pin cuando consumidores migren o exista backport compatible verificado |
| uuid · [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) | Framework→cloudevents8.3.2 y Tools→gaxios6.7.1→uuid9.0.1, solo dev. Fallo de límites en v3/v5/v6 con buffer proporcionado; consumidores inspeccionados llaman v4 sin buffer | Overrides **acotados a esos dos padres**, uuid11.1.1, con export CJS; probados CloudEvent/v4 y rechazo de buffer corto. No se impone a SDKs ajenos |
| @opentelemetry/core · [GHSA-8988-4f7v-96qf](https://github.com/advisories/GHSA-8988-4f7v-96qf) | Tools→PubSub5.3.1→core1.30.1, dev. Baggage no acotado; no se usa como procesador de cabeceras del Planner/HTTP remoto | **Pendiente**. Corrección>=2.8.0 cruza major de dependencia^1; no reemplazar globalmente el core. El core3.1.1 de Crashlytics agregado no está afectado ni importado por Fullhouse. Actualizar consumidor PubSub de forma compatible en seguimiento de tooling |
| glob · [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | Tools→glob10.5.0; archiver-utils/exegesis/rimraf. AbortSignal puede no detener recorrido. Solo patrones/árbol de repositorio del operador, no datos JSON del usuario | **Pendiente**. Corregido13.0.7 cruza major^10. No aceptar repositorios/patrones de terceros como entradas confiables; no forzar13 sobre CLI fijado sin validar sus consumidores |
| minimatch · [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | glob→minimatch9.x; amplificación de globparts/DoS, dev, sin patrones de usuarios | **Pendiente**. Primer arreglo11.0.1 cruza major; además no resuelve el aviso siguiente. Mantener acotados los archivos/patrones del ensayo |
| minimatch · [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | Misma instancia; escape no literal, dev | **Pendiente**. Requiere11.0.8 o posterior. No imponerlo sobre^9. Las instancias3/5/6 no están dentro del rango de estos avisos |

Los diez padres moderados restantes son: PubSub, archiver, archiver-utils,
exegesis, firebase-tools, gaxios7.1.3, gcp-metadata8.1.4, google-gax, rimraf y
zip-stream. Heredan uno de los tres paquetes anteriores; no son diez defectos
nuevos. No se recomienda el downgrade automático de Tools a13.11.2. Se acepta
solo el uso de tooling acotado sobre código propio para el ensayo; queda pendiente
su actualización compatible antes de generalizar herramientas a entradas ajenas.

## Instalación y pruebas

Instalaciones limpias (npm ci reconstruye node_modules, no conserva módulos
previos), **sin ejecutar scripts**:

```sh
nvm use 24
npm ci --ignore-scripts
nvm use 22
npm ci --prefix remote --ignore-scripts --engine-strict
```

Se revisaron los cuatro scripts raíz y los dos backend: `@firebase/util` puede
leer FIREBASE_WEBAPP_CONFIG, hacer fetch y generar defaults; no necesario con
configuración explícita. Protobufjs solo avisa sobre esquema de versiones.
Esbuild valida/obtiene binario: el optional binario del lock funcionó sin script.
RE2 descarga/compila código nativo con node-gyp y no se habilitó. No se añadieron
allowScripts/trust ni aprobaciones globales. Si falta el binario esbuild en otra
plataforma, detener y revisar solo ese instalador; no aprobar todos los paquetes.

Pruebas de Codex con locks nuevos:

- Seis regresiones de dependencias: versiones/rangos, tar CJS y extracción
  async/stream/sync/error, WebSocket tras cierre, UUID, bundle, histórico y gates
  de actualización cerrada. Se ejecutan también bajo Node22.
- 94/94 focalizadas de Premium, Planner conectado, verificación de release,
  negativos y auth válido (local/sintético, sin repetir infraestructura real).
- Node22:50/50 de backend, medios, seguridad y arranque Functions Framework,
  incluyendo negativos. Histórico y candidata se validan como identidades
  distintas, sin cambiar constantes para conseguir resultados verdes.
- 41/41 herramientas/gcloud/contrato previo y seguridad (incluye los seis nuevos;
  grupos superpuestos, no sumar como casos únicos). Los tests de rollback
  histórico ahora exigen bloqueo **antes de credenciales**; el camino positivo
  de actualización cerrada se comprueba por separado, sin eliminar el test.
- Chromium156: cuatro perfiles, viewport1280/390, IDB nativa, Planner/foto/restore/
  recuperación/aislamiento/pausa/cierre, cero erroresJS, tráfico interceptado.
- Check/app sincronizado, TS Auth/cliente y validador backend correctos; build
  habitual/optativo comprobados. CLI15.37.0 inicia con config de herramientas
  temporal y CI, sin pedir permisos sobre directorios de sistema.
- Emuladores de Codex con locks nuevos: descarga Firestore1.22.0 bloqueada;
  no ejecutados ni fallback real. Repetir los tres casos en Cloud Shell:
  `npm run test:premium-trial:emulator` (Node24). El 3/3 del propietario es del
  commit anterior, no se extrapola al nuevo backend/lock.

Firefox/WebKit y teléfonos físicos no probados. No se ejecuta una suite global
histórica no afectada; BUG05 y seis TODO permanecen abiertos.
Tampoco se probó Windows: el cambio cross-spawn se basa en el parche oficial y
compatibilidad de API/engines, con smoke Linux. Se detectó una carrera al lanzar
en paralelo grupos que comparten el stage del builder anterior; el nuevo test
dispone de checkout temporal aislado y los grupos de build se ejecutaron en
secuencia. No se atribuye ese fallo a BUG05 ni se relaja validación de hashes.

## Hashes, release cerrada y siguiente paso mínimo

El lock raíz forma parte de los controles de los planes de ensayo: **invalida
planHash/releaseHash anteriores**. El lock backend forma parte de los once archivos
del ZIP cerrado: cambia además su hash de código. No reutilizar inventarios,
artefactos o aprobaciones anteriores ni sustituir hashes esperados por valores
nuevos para que un preflight pase.

`security/closed-1e930e8a/` conserva el lock y manifiestos públicos originales,
anclados al SHA completo histórico. Solo se reconstruye evidencia de once archivos
para lectura/comparación, sin instalar ese lock ni devolver argumentos deploy.
Si cambia un byte histórico, falla. La identidad original sigue siendo:
`remotev1-00005-wag`, build `aadeaa64-196a-42e4-82e1-bc3c72a2919d`, digest
`sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612`.
Los verificadores históricos siguen verificando el código1e930e8a, no la candidata.

**Candidata cerrada al preparar34f113f** (ya desplegada después por el propietario):
`ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
Se mantiene en PR45 porque el cambio backend es un único parche transitivo y su
cadena de preparación/reversión debe revisarse junto con el ensayo. El gate de
deploy/rollback Premium quedó bloqueado hasta el handoff documentado arriba.
No se redistribuye automáticamente el lock vulnerable como reversión.

1. Propietario: repetir los tres emuladores sobre el **commit final nuevo**. No
   iniciar todavía la ventana ni conceder grant.
2. Generar **offline**, Node22, con checkout/ruta finales:

   ```sh
   npm run prepare:closed-dependencies
   ```

   Revisar releaseHash anterior, planHash completo (depende también de ruta y
   controles finales), los once archivos y argumentos. Min0/max1/concurrency1,
   builder/runtime/repositorio/fuentes fijados, remote=false, UID vacíos.
3. Después de autorización independiente de **solo lectura**, sesión gcloud592:

   ```sh
   FULLHOUSE_AUTHORIZE_CLOSED_DEPENDENCIES=fullhouse-staging:inspect-base \
   FULLHOUSE_APPROVED_CLOSED_DEPENDENCIES=ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15 \
   FULLHOUSE_APPROVED_CLOSED_DEPENDENCIES_PLAN=HASH_COMPLETO_DEL_PLAN_REVISADO \
   node scripts/closed-dependency-release.cjs --inspect-base
   ```

   Verifica solo la base00005/siete controles y control general PR43 cerrado.
   No repite auditoría IAM ni llama al endpoint de datos.
4. Solicitar autorización **distinta** para `deploy`/`--deploy`, mismos dos hashes.
   Relee base exacta/controles, actualiza solo código cerrado y verifica siete
   controles/ausencia de cambios de control. No concede IAM, no borra ni activa
   datos; conserva Node22/capacidad. No hay reintento automático. Ante respuesta
   incierta, solo `verify`/`--verify` bajo su autorización propia; nunca repetir
   deploy, eliminar función ni restaurar automáticamente dependencias vulnerables.
5. Comunicar el informe seguro, nuevo revisión/build/digest y siete controles.
   **Handoff revisable obligatorio antes de Premium:** fijar esa identidad y su
   hash como base/target de rollback seguro en el proveedor de release cerrada y
   `premium-trial-plan.CLOSED`; mantener la evidencia histórica independiente.
   Retirar el bloqueo solo al disponer de un target aprobado/verificable, no
   cambiando simplemente un booleano. Si falla la candidata, conservar controles
   cerrados y corregir adelante; otra recuperación requiere revisión independiente.
6. Recién entonces preparar inventario/plan Premium **nuevos**, aprobar sus hashes
   y seguir la guía guiada existente. No reutilizar plan preliminar del propietario.

El deploy cerrado adicional puede consumir Build/Run/Artifact Registry/logs;
no se autoriza por esta PR ni se promete gasto cero o límite duro de presupuesto.
Siguen pendientes privacidad, cuotas/abuso, retención/borrado, pagos y soporte.
