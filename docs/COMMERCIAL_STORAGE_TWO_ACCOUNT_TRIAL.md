# Almacenamiento real v1: ensayo de dos cuentas — issue #40

Cierre observado posterior PR51, según el propietario: **remotev1-00014-vog/ad46**,
tras el ensayo exclusivo de D; controles cerrados y uso conservado.
[Identidad completa, evidencia y límites](COMMERCIAL_ASYNC_SAVE.md). Las identidades
y precondiciones de los ensayos anteriores se conservan; no se repiten pruebas
ni operaciones de almacenamiento en este cierre documental.

Base `b49c6082fc3c9cfda93e60352436952bea929b53` (PR39 fusionada). **Issue40 / PR41:
ensayo real completado y cerrado satisfactoriamente, según el propietario**, sobre
`77d27aa1243a3186843964631687e7225dcecd7c`. Evidencia al final de esta guía.
Codex no realizó esas operaciones ni las repite: esta actualización es solo
documental. El planificador público sigue desconectado del almacenamiento remoto.

La identidad cerrada al concluir el ensayo posterior PR43 fue
**`remotev1-00005-wag`**, build `aadeaa64-196a-42e4-82e1-bc3c72a2919d`, mismo
hash de código cerrado. [Identidad completa y límites de evidencia de PR43](COMMERCIAL_CONNECTED_PLANNER.md).
Posteriormente, el propietario confirmó el cierre observado al concluir PR45:
**`remotev1-00008-mex`**, con código corregido ad46e174 y rollback/observación7/7.
[Identidades completas, aceptación puntual y límites de PR45](COMMERCIAL_PREMIUM_ACCEPTANCE.md).
El cierre histórico observado de PR47 fue: **`remotev1-00010-nav`**,
código corregido ad46e174 y rollback/inspección 7/7, según el propietario.
[Identidad completa y límites del ensayo](COMMERCIAL_PRIVATE_BETA.md).
00006 se conserva como base inicial del ensayo Premium; las precondiciones de
código no se actualizan aquí. Otro ensayo deberá contemplar foto persistida,
concesión revocada y uso acumulado, sin reset/borrado.
La tabla y los resultados siguientes conservan el cierre propio de PR41; no se
presentan como observaciones de la revisión vigente ni como pruebas del nuevo Planner.

### Identidad operativa cerrada tras PR41 — histórica

| Dato confirmado por el propietario | Valor |
| --- | --- |
| Proyecto / función / región | fullhouse-staging / remoteV1 / us-central1 |
| Hash de código de la release cerrada | `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af` |
| Nueva revisión cerrada | `remotev1-00003-nul` |
| Nuevo build cerrado | `85bb2dbe-bfe0-48d8-8d8a-70054e22465c` |
| Digest cerrado | `sha256:24d524d93da0935e5b054f4e8d2c22d25003280c8ecf6fe6ed7e6d31083c1a8c` |
| Reversión / verificación posterior | 7/7 verificadas en cada operación |

Es el mismo hash de código cerrado conocido, **otra identidad operativa** respecto
de PR35. Los IDs y la evidencia histórica de PR35/37/39 no se sustituyen ni se
presentan como inspecciones de esta revisión. No se cambian las constantes de
los verificadores por esta actualización; una siguiente entrega debe revisar su
base esperada antes de reutilizar guardas fijadas a la revisión histórica.

El propietario confirmó control general y accesos A/B deshabilitados, con uso
conservado. Hosting normal se republicó con 13 archivos sin laboratorio; curl/cmp
confirmaron que la antigua URL devuelve el index normal. No hay una nueva
autorización de activación ni indicación de repetir el ensayo.

Recuperación: el checkpoint remoto `acd813a60d742079ada950ee69bd18b84c3b6eda`
contenía 21 rutas; se conservaron los cambios posteriores, tres archivos nuevos
y tres documentos existentes adicionales, **27 rutas distintas frente a main**,
en `8cdfdcc`. El recuento inicial de 24 omitía esos tres documentos, no trabajo.
Ningún avance se reconstruyó o
descartó. No quedaron procesos de pruebas activos; los Chromium restantes estaban
terminados. El primer 5/5 de emuladores se atribuye a acd813a; la revalidación
posterior de 77d27aa y el ensayo real se registran por separado al final.

## Arquitectura y contrato mínimo

- Reutiliza contrato, snapshots inmutables, fotos, CAS, recibos y restauración v1
  de `remote/`, y política/medios de `remote-staging/`. No hay v2 ni nuevo backend
  comercial. `trial/storage-entry.cjs` sustituye **solo index.cjs en el artefacto
  optativo**, con `remoteEnabled:true`, dos UID exactos y caducidad de dos horas.
  El index/settings habituales y la release cerrada conocida permanecen intactos.
- `storage-trial-release.cjs` prepara un directorio distinto e ignorado. El plan
  público contiene hashes/IDs sintéticos, nunca UID. Los UID están únicamente en
  el fichero privado local del dueño y las variables del artefacto (modo 0600).
  El ejecutor exige acción autorizada, planHash y, para deploy/rollback, releaseHash.
- No relaja `deployClosed` ni Firebase CLI. La nueva ruta actualiza exclusivamente
  `remoteV1` ACTIVE de staging con Node22/SDK592, builder/runtime dedicados,
  repositorio y bucket de fuentes conocidos; no usa Compute predeterminado,
  `--allow-unauthenticated`, IAM set-policy, borrado o reintento automático.
- La verificación afectada usa Function/Run/Build/Artifact Registry y ZIP de la
  generación exacta: siete controles agrupados, seis GET acotadas, hashes de
  todos los archivos, imagen/revisión/identidades/env/capacidad. Reutiliza formas
  legítimas PR35 (fuente administrada, mapa build-id, máximo efectivo y variables
  de plataforma); no audita todos los servicios o roles otra vez. No es una
  atestación firmada ni una compilación reproducible.
- `storage-trial-controls.cjs`: exige cuentas remotas vacías, sin objetos,
  subcolecciones, documentos de usuario, controles de acceso o entitlements
  existentes. Comprueba Auth de ambas cuentas antes de preparar controles.
  Si encuentra datos/controles, incluso deshabilitados, **se detiene**: no los
  adopta, sustituye, borra o reinicia para completar el ensayo.
- Crea en una TX `stagingControl/remoteV1` y dos `stagingAccess/{uid}` inicialmente
  deshabilitados, vinculados a trialId, hashes de UID y vencimiento. Abrir/cerrar
  preserva todos los campos y contadores. La comprobación del control participa
  también en la **transacción final de publicación**, además de admisión y cuotas.
  Una pausa ya confirmada impide un commit posterior que leyó controles anteriores.
  Puede haber objetos inmutables huérfanos de uploads iniciados antes del cierre:
  Storage y Firestore no comparten TX. No se promete cero bytes inmediatamente,
  no se publica una revisión parcial y no se borra el objeto automáticamente.
- Auth ausente, correo sin verificar, app incorrecta o UID fuera del par son
  rechazados antes de clientes de datos. No se crea una tercera cuenta real.
  El acceso B deshabilitado permite probar autorización con la segunda cuenta.
- Solo acepta un corpus nuevo fijado por trialId/slot, ≤16 KiB/solicitud. Si
  aparecen datos ajenos después del preflight, bloquea lectura/publicación, sin
  reemplazarlos. No hay campo de importación de respaldos personales ni lectura
  de `fullhouse-v01`, alias o metas locales.

### Cliente y recuperación

Página separada `storage-trial/index.html`, excluida de los builds ordinarios.
Reutiliza Auth/Fraud Defense de PR39, `stagingWorkspace`, `RemoteSession` y
`DurableWorkStore`: confirmado/pendiente separados, identidad estable, digest y
recibo comprobados, conflictos sin mezclar y restauración como revisión nueva.
La API existente se expone al harness para pruebas explícitas; no cambia el
comportamiento del adaptador cuando no recibe opciones de ensayo.

Cada trial/UID tiene una base IndexedDB de laboratorio independiente de las bases
anteriores. Las credenciales Auth son en memoria; el SDK App Check no accede a
IndexedDB en esa ventana. Solo la referencia nativa reservada se pasa al almacén
de candidatos, tras validar la cuenta. No se persisten JWT ni contraseñas.
Los paquetes pendientes **privados** incluyen UID/proyecto/base/operationId y
scope: no subirlos a Git ni compartirlos por chat. El informe seguro no contiene
UID/correos/tokens/respaldos. La ampliación interna opcional `scope` mantiene los
journals v1 ordinarios anteriores compatibles y exige el scope exacto para trials;
no cambia el formato de respaldo ni el contrato remoto v1.

Un candidato solo sobrevive si IndexedDB confirmó su TX. Denegación/cuota bloquean
el envío; RAM se puede perder al cerrar. No hay sincronización del outbox entre
navegadores: otro perfil lee el servidor; el paquete privado permite recuperación
explícita con el mismo UID y trial. Cerrar sesión no reasigna ni borra pendientes.
Los tokens no se imprimen; no exportar HAR/DevTools. Cerrar el perfil al terminar.
No se añaden logs propios de UID; las identidades sí forman parte de las rutas
privadas de datos y pueden aparecer en los registros administrados de Google.

## Autorizaciones independientes antes de operaciones reales

Esta sección conserva los bloques de autorización del ensayo ya completado.
**No ejecutarlos de nuevo por esta actualización.** Cualquier nueva operación
requiere consentimiento independiente; no se heredan las autorizaciones usadas.
El dueño debía aprobar:

1. Lectura de preflight de los dos UID existentes y recursos afectados.
2. Creación **deshabilitada** de tres documentos de control, si todo está vacío.
3. Deploy de la release específica con hash completo aprobado, manteniendo los
   controles cerrados. Es un nuevo build/actualización real de Functions.
4. Publicación temporal **solo Hosting staging** y apertura de lectura A/B denegada.
5. Apertura de escrituras de ambos UID y acciones sintéticas del ensayo.
6. Pausa, cierre total, actualización a release cerrada conocida y retirada de
   la página. Debe autorizarse también este bloque de cierre, sin borrar datos.

No hereda autorización de PR39. No se requieren cambios de cuentas, proveedores,
reglas, facturación, IAM o cliente público por este diseño.

### Permisos del operador frente al runtime

El runtime conserva los cuatro permisos Firestore y dos Storage ya comprobados:
no necesita listados/borrado. El **operador** necesita, para su preflight de datos:
`firebaseauth.users.get`, `datastore.entities.get/list` y `storage.objects.list`
en el bucket; para crear/cambiar controles, `datastore.entities.create/update` y
acceso a la base. Usa el OAuth temporal de su propia sesión gcloud en RAM, **sin
impersonación**, JSON de servicio o fallback ADC. El grant temporal de IAM probe
permanece retirado. No se presupone que el operador tenga todos esos permisos.
Ante 403, detenerse y revisar solo el permiso/recurso afectado; no dar Owner/Editor.

Deploy conserva los permisos/identidades ya preparados: update/get/sourceCodeSet,
serviceusage.services.use, actAs de builder/runtime y subida al bucket de fuentes,
junto a las identidades administradas vigentes. No repite la auditoría completa
ni asigna roles. Un error de build/permisos no autoriza cambiar builder o ampliar IAM.

## Cloud Shell: procedimiento histórico, no repetir

El propietario ya completó los emuladores sobre el commit final y el ensayo real.
Los comandos siguientes son referencia del procedimiento, no trabajo pendiente.
Hay datos/controles de ensayo conservados: no iniciar otro trial mediante reset,
sobrescritura o borrado. La integración del Planner requiere una entrega separada.

Usar el commit final revisado de esta rama. No hacer pull/cambiar código durante
un trial activo. Backend/operaciones necesitan Node22; instalación/compilación web,
Node24. Codex no ejecutó los comandos reales de las secciones posteriores; el
propietario confirmó las operaciones indicadas en la evidencia de cierre.

```sh
cd ~/fullhouse
git fetch origin
git switch feat/commercial-two-account-storage-trial
git pull --ff-only
git rev-parse HEAD
nvm use 24.22.1
if [ ! -d node_modules ]; then npm ci; fi
# Referencia: esta suite ya fue aprobada por el propietario sobre 77d27aa.
nvm use 22.23.5
if [ ! -d remote/node_modules ]; then npm ci --prefix remote --engine-strict; fi
npm run test:storage-trial:emulator
```

Los emuladores usan únicamente `demo-fullhouse-remote` y loopback, sin credenciales
reales. El propietario aprobó los cinco casos tanto sobre **acd813a** como después
sobre **77d27aa**; son evidencias distintas, registradas abajo. No volver a ejecutar
emuladores, regresiones, Chromium, startup ni auditorías previas sin un cambio que
las afecte y autorización correspondiente. Instalar dependencias solo si faltan; lockfiles sin
cambios. Instalar `remote/` con Node22 si aún no está disponible; no usar Node22
para reinstalar las dependencias raíz que requieren Node24.
Si una versión de Node falta tras reiniciar Cloud Shell, instalar personalmente
esa versión fijada con `nvm install 24.22.1` o `nvm install 22.23.5` antes de usarla.
La condición de revalidar los emuladores del commit final **quedó satisfecha por
el propietario**; no se le atribuye automáticamente el 5/5 del checkpoint antiguo.
Si la descarga falla, conservar el error, no usar Firebase real como sustituto.

Preparar el archivo privado sin sobrescribir uno existente:

```sh
node <<'NODE'
const fs=require('node:fs'),crypto=require('node:crypto'),createdAtMs=Date.now();
fs.writeFileSync('staging/storage-trial.local.json',JSON.stringify({version:1,trialId:crypto.randomUUID(),createdAtMs,expiresAtMs:createdAtMs+7200000,uids:['PASTE_A','PASTE_B']},null,2),{flag:'wx',mode:0o600});
NODE
```

Editar **solo localmente en Cloud Shell Editor** los dos UID de Auth Console,
en orden A/B. No pegar UID o correos en terminal, commits, chat o logs. Deben ser
las dos cuentas existentes, verificadas y sin datos remotos. Los placeholders no
son aceptados. Reutilizar el `staging/firebase-config.local.json` Web público ya
existente; no cambiar Firebase/Fraud Defense ni copiar credenciales en archivos.

```sh
nvm use 24.22.1
npm run plan:storage-trial
npm run build:storage-trial-page
```

Compartir **solo el plan público** para revisar planHash/releaseHash/fechas y args.
No hay hash universal: depende de los UID privados, ventana, código y ruta local.
Los builders rehúsan sobrescribir artefactos distintos. Conservar cualquier
artefacto previo; no regenerar y aprobar automáticamente un hash diferente.
La ventana empieza en createdAtMs; si vence antes de activar, parar y acordar
otro plan. Una vez creados controles/datos, **no reusar estas cuentas para un
nuevo trial mediante borrado/reset**: requiere un contrato explícito adicional.

## Comandos reales por bloque — referencia de las autorizaciones anteriores

gcloud **592.0.0**, perfil de operador en `fullhouse-staging`. No leer/exportar
tokens manualmente. Completar los literales revisados; no calcular la aprobación
con una sustitución de comandos. El comando establece permiso para **una acción**:

```sh
nvm use 22.23.5
export FULLHOUSE_APPROVED_STORAGE_PLAN=PEGAR_PLANHASH_LITERAL_APROBADO
export FULLHOUSE_APPROVED_STORAGE_RELEASE=PEGAR_RELEASEHASH_LITERAL_APROBADO
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:preflight node scripts/storage-trial-ops.cjs --preflight
```

Éxito esperado: `preflight-empty-two-accounts`. Lee las dos cuentas, metadatos de
colecciones/objetos, nunca metas locales o contenido de otros usuarios. Controles
existentes, cuenta deshabilitada/no verificada o acceso ilegible detienen el flujo.

Con aprobación del bloque correspondiente:

```sh
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:create-controls node scripts/storage-trial-ops.cjs --create-controls
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:deploy node scripts/storage-trial-ops.cjs --deploy
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:inspect node scripts/storage-trial-ops.cjs --inspect > /tmp/fullhouse-storage-observed.json
```

Exigir `trial-deployed-controls-closed`, luego `verified:true` y siete controles
correctos. Un deploy interrumpido **puede existir**: usar inspect autorizado,
no repetir deploy, no eliminar la función. Los controles siguen cerrados.

### Publicación aislada (autorización de Hosting)

```sh
nvm use 24.22.1
npm run build:staging
mkdir dist-staging/storage-trial
cp dist-storage-trial-page/index.html dist-storage-trial-page/storage-config.js dist-storage-trial-page/storage-trial.js dist-staging/storage-trial/
npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
```

Revisar el build completo antes de publicar: esto republica staging, no GitHub
Pages, reglas o Functions. Página pública sin ejecución automática ni secretos:
`https://fullhouse-staging.web.app/storage-trial/index.html`. No usar preview/local
como sustituto de origen autorizado o App Check real.

## Procedimiento real completado: dos cuentas, perfiles separados

Cada perfil pega `/tmp/fullhouse-storage-observed.json`, planHash, site key pública
ya usada en PR39, slot A/B y sus propios UID/correo/contraseña. Las credenciales
solo se introducen en el formulario. No hay registro de usuarios ni importación.
Conservar evidencia segura por perfil; paquetes pendientes son privados.

1. **Lectura A y B deshabilitado:** autorizar/ejecutar `--open-read` (comando abajo).
   Conectar A: cuenta vacía confirmada. Conectar B: apertura denegada; pulsar
   «Comprobar cuenta B deshabilitada». No se crea un tercer usuario.
2. **Abrir escrituras:** autorizar/ejecutar `--open-write`. Recargar/reconectar B.
   Conectar A y marcar «Descartar localmente el próximo acuse» antes de guardar
   primera revisión. Debe quedar pendiente durable, no confirmada por la UI.
3. **Recarga/recibo:** recargar A, reconectar y comprobar mismo operationId.
   «Inspeccionar recibo y reintentar» confirma por recibo, sin duplicar revisión.
   Esto simula pérdida local de la respuesta real, no un fallo del servidor.
4. **Dos sesiones:** abrir otro perfil/navegador A2 y leer la primera revisión.
   A1 guarda segunda; A2 prepara candidato concurrente 1 contra su base antigua.
   Debe quedar `conflict` con candidato durable, sin sobrescribir. Exportar su
   paquete privado si procede; no resolver automáticamente ni elegir el más nuevo.
5. B guarda primera y segunda. En **ambas cuentas** ejecutar aislamiento (revisión,
   recibo y restore ajenos), Auth ausente, UID inyectado, idempotencia y reutilización
   del ID con contenido distinto. Las negativas comprueban también cabeza/hash
   propios antes/después; contadores/reservas de admisión pueden cambiar legítimamente.
6. En A1 restaurar primera, con confirmación: nueva revisión/recibo, primer contenido
   exacto y segunda revisión todavía consultable. «Leer primera y segunda» verifica
   hashes y hechos. Un perfil nuevo lee del servidor sin importar journals locales.
7. Opcional en ambas: «Nueva foto Free» debe denegarse sin cambiar cabeza/hash.
   No conceder Premium. La prueba positiva Premium/foto privada queda **pendiente**;
   no se da por comprobada a partir de JSON privado o del ensayo IAM anterior.
8. Autorizar `--pause`; comprobar save rechazado manteniendo read/inspect. Resolver
   acuses inciertos por inspect o exportar el pendiente antes del cierre total.
9. Autorizar `--close`; comprobar read/inspect denegados, sin borrar datos/uso.
   No repetir botones ante resultados inesperados; conservar informe y candidatos.

Cada transición se ejecuta explícitamente, solo tras su autorización:

```sh
nvm use 22.23.5
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:open-read node scripts/storage-trial-ops.cjs --open-read
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:open-write node scripts/storage-trial-ops.cjs --open-write
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:pause node scripts/storage-trial-ops.cjs --pause
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:close node scripts/storage-trial-ops.cjs --close
```

No pegar todo el bloque como ejecución masiva: alternar cada acción con los pasos
de navegador correspondientes. Sin UID enviados en el comando ni opciones libres.
Un control B deshabilitado prueba autorización de acceso; un tercer UID fuera de
allowlist solo está cubierto sintéticamente. Auth ausente debe ser **401** con
App Check válido en la release activa, ya no el 503 enmascarado del backend cerrado.
Comprobar resultados de datos/recibos, no declarar aislamiento solo por HTTP.

## Cierre, rollback y recuperación

La pausa/cierre están disponibles aun después del vencimiento o con Function
incierta, sin depender de un contenedor saludable; no reinician contadores.
A las dos horas la función sigue pudiendo arrancar, pero rechaza nuevas solicitudes
antes de acceder a datos. No mata una ejecución ya iniciada; el cierre confirmado
del documento de control es la barrera transaccional de publicación. No se
autoriza extender la ventana automáticamente.
Tras vencimiento/cierre, un pendiente se conserva y exporta; el dueño puede
inspeccionar su **ruta conocida de recibo** en Firestore Console, sin compartir UID
o respaldo. Recuperación por API posterior exige autorización específica.

Con controles completamente cerrados y autorización de rollback, establecer el
hash conocido de la release cerrada y ejecutar una actualización explícita:

```sh
export FULLHOUSE_APPROVED_STORAGE_RELEASE=1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:rollback node scripts/storage-trial-ops.cjs --rollback
env -u GOOGLE_APPLICATION_CREDENTIALS FULLHOUSE_AUTHORIZE_STORAGE_TRIAL=fullhouse-staging:verify-closed node scripts/storage-trial-ops.cjs --verify-closed
```

Exigir `known-closed-release-verified`. Es un segundo build/deploy, no un rollback
transparente del esquema. Si hay FAILED/metadata no verificable, se bloquea el
reemplazo y se conservan controles cerrados; no borrar/recrear ni repetir deploy.
La nueva revisión cerrada puede tener otro build/revisionId; no ejecutar de nuevo
PR35/37/39 contra IDs históricos como si fueran la revisión actual.

Retirar la página mediante publicación normal de Hosting autorizada:

```sh
nvm use 24.22.1
npm run build:staging
test ! -d dist-staging/storage-trial
npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
unset FULLHOUSE_APPROVED_STORAGE_PLAN FULLHOUSE_APPROVED_STORAGE_RELEASE FULLHOUSE_AUTHORIZE_STORAGE_TRIAL
```

Verificar retirada como en PR39: antigua URL debe devolver index normal (fallback),
no harness. Cerrar sesión/perfiles, conservar las dos cuentas, datos y recibos.
No eliminar revisiones, fotos, objetos huérfanos o archivos de recuperación
automáticamente. Si el script queda bloqueado por código/artefacto alterado,
**no saltar el hash**: cierre de emergencia autorizado en Console, cambiando solo
`enabled:false`, `writesEnabled:false` del control identificado y `enabled:false`
de sus dos accesos, preservando los demás campos. Revisar después sin auto-retry.

## Límites y previsión económica

- Dos horas, exactamente dos UID. Máximo 8 operaciones distintas por cuenta
  (incluye reservas de negativas/conflictos), 60 RPC/min y 120 RPC/día por UID.
  Si cruza medianoche UTC pueden admitirse hasta **480 RPC** entre ambas cuentas
  durante la ventana; totalOperations no se reinicia al cambiar de día.
- Snapshot de ensayo real <1 KiB, solicitud máxima 16 KiB y hasta 16 identidades
  de operación entre ambas cuentas. Cada restore reserva conservadoramente 17 MiB,
  incluso si se rechaza: 48 MiB lógicos por UID permiten restore ajeno negativo y
  propio sin relajar el contrato general v1 de 8 MiB. No es espacio cobrado real.
- Lecturas de datos limitadas a 1 MiB/día/UID (hasta 4 MiB entre ambas si cruza
  medianoche). Página: 64 POST por carga, sin retries automáticos del harness;
  SDK/Firestore pueden reintentar transacciones/red internamente. Una recarga
  no elimina las cuotas de servidor ni concede autorización nueva.
- Previsión de consumo: dos builds (abrir y volver a cerrar), un deploy temporal
  y uno normal de Hosting, <480 RPC admitidas y pocos KiB de snapshots. Para
  presupuestar, usar **10 minutos de Build como escenario**, no medición, y sumar
  almacenamiento de imágenes de contenedor/fuentes/logs e invocación CPU/memoria.
  Costo estimable: `minutosBuild × tarifaBuild + GB-mesAR × tarifaAR +
  CPU/GB-segundos + solicitudes + lecturas/escriturasFirestore + Storage/egreso +
  evaluacionesFraudDefense`. Revisiones y contadores requieren múltiples lecturas
  por RPC; las negativas también pueden consumir cuota y generar costes.
- No se certifica un monto USD: la consulta de precios oficiales de Cloud Build
  devolvió 403 desde este entorno. Revisar tarifa real/máquina Build y crédito
  disponible en Console antes de autorizar; no inventar coste cero, límite duro
  o promesa de quedar dentro de los ~100 MXN mensuales del staging. La escala del
  dataset se limita a KiB; Build/Run/Artifact Registry pueden dominar el coste.
  [Build](https://cloud.google.com/build/pricing),
  [Run](https://cloud.google.com/run/pricing),
  [Firestore](https://cloud.google.com/firestore/pricing),
  [AR](https://cloud.google.com/artifact-registry/pricing),
  [Fraud Defense](https://cloud.google.com/recaptcha/pricing).
- maxInstances=1/concurrency=1 y expiración no son topes financieros ni bloquean
  todo abuso del endpoint público. No se cambian IAM, facturación o alertas.

## Verificación y preparación para la siguiente etapa

| Ejecutado por Codex | Resultado |
| --- | --- |
| `test:storage-trial`, Node24.22.1 | 19/19 aprobadas, cero fallos/omitidas/TODO |
| Mismos 19 casos + startup Functions Framework, Node22.23.5 | 21/21 aprobadas; dos son arranque/guardia específicos, no 40 casos distintos |
| Cliente/staging/durable afectados | 45/45 aprobadas, cero fallos/omitidas/TODO |
| Chromium con SDK Web e IndexedDB nativa, tráfico completamente interceptado | Tres perfiles, viewports 1280/390; pérdida de acuse/recarga, sesión obsoleta, aislamiento bidireccional, restore, Free, pausa/cierre y originales locales conservados |
| `check:remote-client`, builds de artefacto/página, plan offline | Aprobados; plan probado sin sockets/CLI/fetch, sin credenciales reales |

Son pruebas simuladas/locales, no confirmación de Firebase real. El fixture inicial
de navegador omitía `auth_time`, necesario para `getIdTokenResult` del SDK; se
completó el JWT sintético, sin rebajar comprobaciones. Se corrigió también la
tipificación del generador de ID para aceptar el contrato v1 existente (string
validado), conservando UUID por defecto. La primera invocación de emuladores
detectó una sanitización que eliminaba su propia ruta de caché; se corrigió sin
cambiar puertos/proyecto ni habilitar fallback.

El intento anterior de Codex con caché local correcta falló al descargar
`cloud-firestore-emulator-v1.22.0.jar`; no arrancaron las pruebas. Se conserva
ese resultado histórico separado del 5/5 posterior informado por el propietario.
No se volvió a intentar la descarga: no existe el JAR en el entorno recuperado
y su host sigue fuera de los destinos habilitados. No se presentan pruebas con
puertos simulados como si fueran Firestore/Storage emulados.
La prueba opcional Chromium requiere Playwright ya disponible en el entorno:
`npm run test:storage-trial:browser`; no se añade dependencia al repositorio.

### Primera evidencia de emuladores del propietario: checkpoint acd813a

Ejecución desde Google Cloud Shell proporcionada por el propietario al retomar
la tarea, **no realizada por Codex**:

- Commit: `acd813a60d742079ada950ee69bd18b84c3b6eda`.
- Node **22.23.5**; comando **`npm run test:storage-trial:emulator`**.
- Proyecto ficticio **`demo-fullhouse-remote`**; Authentication, Firestore y Storage
  iniciados correctamente. Firestore Emulator **v1.22.0**, edición **Standard**;
  Storage Rules Runtime **v1.1.3**.
- **5/5 aprobadas**, cero fallos, cancelaciones, omisiones o TODO, **salida 0**.
  Emuladores detenidos correctamente. No se informó duración; no se inventa.

| Caso ejecutado por el propietario | Resultado |
| --- | --- |
| Emulated Auth, two accounts, immutable Storage snapshots and Firestore receipts confirm exact hashes | Aprobado |
| Bidirectional remote scope, missing identity and owner injection are rejected without replacing heads | Aprobado |
| Two data transactions race on the same base: one publication, no duplicate identity | Aprobado |
| Real emulated TX rollback and lost response preserve retriable receipt; restore retains later snapshots | Aprobado |
| Free denial, transactional pause and total close keep data/usage rather than deleting them | Aprobado |

Ese resultado demuestra el flujo contra **servicios emulados** en ese commit.
Por sí solo no demuestra IAM, Auth/App Check reales en la release activa,
autorización de los dos UID reales, persistencia de staging, costes o aislamiento
real. La revalidación final y la evidencia real posteriores están separadas abajo.

### Aplicabilidad de pruebas y verificación focalizada de la recuperación

- Las **45 regresiones** conservan validez: `remote-client/` no cambió después
  de acd813a. No se repitieron. Los **19/19 Node24**, **21/21 Node22** y el flujo
  Chromium de tres perfiles se conservaron desde la ejecución anterior; cubrieron
  las guardas de corpus, la equivalencia proyecto ID/número y la exigencia de los
  siete controles antes de iniciar la página. No se reejecutaron suites completas.
- Lo último que faltaba verificar era el endurecimiento de la configuración
  privada y de los archivos/directorios de artefacto. Se amplió la regresión
  existente para un archivo de variables enlazado y se ejecutó **solo ese caso**:
  **1/1 Node24.22.1 y el mismo 1/1 Node22.23.5**, cero fallos/canceladas/omitidas/TODO.
  Incluye fechas de tipo incorrecto, mutación de artefacto y autorización/hash.
  Al editar la prueba se corrigió una declaración local duplicada; no se modificó
  el runtime para hacerla pasar ni se ocultó el error bajo BUG-05.
- El **5/5 de emuladores pertenece a acd813a**. El runtime posterior añade bloqueo
  de contenido/recibos ajenos y lectura de la base antes de save/restore. Aunque
  contrato, servicio v1, TX, controles, runner y archivo de cinco tests siguen
  iguales, sus rutas sí atraviesan ese wrapper modificado. Por eso se solicitó
  revalidar sobre el commit final; el propietario confirmó después **5/5 sobre
  77d27aa**, sin extrapolar el resultado del checkpoint.

Se revisaron además diferencias, enlaces y archivos protegidos, sin solicitar
credenciales ni ejecutar auditorías, despliegues o peticiones a servicios reales.

### Evidencia final y ensayo real confirmados por el propietario — PR41

**Informe del propietario**, no ejecución ni inspección independiente de Codex.
Commit probado: `77d27aa1243a3186843964631687e7225dcecd7c`.

- Emuladores finales: **5/5 aprobadas**, Node **22.23.5**, **salida 0**.
  Se conserva separado el detalle de versiones/counters informado antes para acd813a;
  no se inventan duración o campos no proporcionados para la revalidación final.
- Preflight real: **10/10 controles verificados**, dos cuentas remotas inicialmente
  vacías. Creación de controles deshabilitados y deploy experimental satisfactorios.
- Trial ID: `55c0d8f4-3906-47b4-a88c-2af7368dfef4`.
- Plan hash: `3d577963b255ed5e8c89ac230c5bf7bd8edb50149f0019fbfdf96f45b9f9850d`.
- Release experimental: `4b5632cc84ca51233aec0430c23d1fd79a675a135b7f693e50da7c4d96b207c3`.
- Revisión experimental: `remotev1-00002-yen`.
- Build experimental: `e439201c-a88e-4905-af93-b1df349e4c2e`.
- **7/7 controles** verificados tanto en deploy como en inspección.

| Comprobación real informada por el propietario | Resultado |
| --- | --- |
| A autorizada y B denegada mientras su acceso estaba deshabilitado | Verificado |
| Dos revisiones guardadas y confirmadas en cada cuenta | Verificado |
| A: recibo recuperado tras simulación de pérdida de acuse y recarga reportadas | Verificado; pérdida simulada en el cliente, no fallo real atribuido al servidor |
| A2: lectura de primera revisión; conflicto posterior, candidato durable conservado y exportado privadamente | Verificado |
| A y B: aislamiento bidireccional, Auth ausente con App Check válido y UID inyectado | Verificado |
| A y B: idempotencia y rechazo de reutilización indebida de identificadores | Verificado |
| A: restauración de primera como revisión nueva, conservando segunda | Verificado |
| A3: lectura independiente de la revisión restaurada y su misma huella | Verificado |
| Fotografía nueva Free rechazada en ambas cuentas | Verificado; no es prueba positiva Premium |
| Pausa de escrituras y cierre total, en Cloud Shell y pruebas A1 | Verificado |

Hash original/restaurado, comprobado también por A3:
`8c75032416c557764af0389b9fff6d916aabb8af3104644ab77d357154d815d9`.
No se incorporan respaldos, paquetes privados, UID, correos o credenciales.
La evidencia de persistencia/aislamiento se apoya en lecturas, recibos y hashes
reportados; no se deduce únicamente de códigos HTTP.

### Cierre real confirmado por el propietario

- Control general y ambos accesos de ensayo **deshabilitados**, uso conservado.
- Reversión al hash cerrado
  `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`:
  revisión **`remotev1-00003-nul`**, build
  **`85bb2dbe-bfe0-48d8-8d8a-70054e22465c`**, digest
  **`sha256:24d524d93da0935e5b054f4e8d2c22d25003280c8ecf6fe6ed7e6d31083c1a8c`**.
- Reversión **7/7**, verificación posterior **7/7**. Esta es la nueva identidad
  cerrada registrada al inicio, no la revisión histórica de PR35.
- Hosting normal republicado con **13 archivos, sin laboratorio**. La antigua URL
  devuelve el `index.html` habitual, comprobado mediante **curl y cmp**.

La actualización actual solo comprueba el diff documental y conserva los resultados
anteriores de Codex. No repite pruebas, auditorías, peticiones, compilaciones o
deploys ni cambia código, dependencias, configuración, IAM, controles o datos.

Las PR35/37/39 siguen como evidencia histórica: no se repitieron sus auditorías o
ensayos reales. Los seis TODO anteriores y BUG-05 público no se declaran resueltos.
Al concluir PR41, **16 avisos moderados raíz** seguían pendientes de revisión precomercial separada;
dependencias y lockfiles intactos, sin npm audit/fix. Firefox, WebKit y teléfonos
físicos no probados. Chromium con viewport móvil no equivale a Android/iPhone.

El ensayo queda completado y cerrado con el alcance de estas dos cuentas y corpus
sintético. Al cerrar PR41 quedaba pendiente conectar el Planner; el ensayo posterior
PR43 ya concluyó, con lagunas explícitas de evidencia en su guía. **Al concluir PR43 seguían pendientes
la fotografía Premium positiva, la prueba real de un tercer UID fuera de la allowlist
(solo sintética) y la revisión de los 16 avisos moderados raíz.** Los límites de capacidad/abuso,
privacidad/retención/borrado y paridad/UX siguen sujetos a sus revisiones específicas.
PR45 comprobó posteriormente Premium positivo y tercer UID real, además de la
aceptación puntual del Planner. Es evidencia nueva del propietario; los resultados
originales PR41/43 y sus límites se conservan. La revisión selectiva dejó13 moderados
de desarrollo y pin temporal tar, sin nueva auditoría en este cierre documental.
El planificador público continúa local; conectar el almacenamiento validado y
una beta limitada requiere una nueva entrega y autorización, no reabrir este ensayo.
