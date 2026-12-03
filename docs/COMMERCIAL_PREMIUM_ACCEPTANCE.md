# Ensayo Premium y aceptación puntual del Planner · issue44

> Entrega posterior issue46 / PR47: el propietario completó y cerró la
> [beta privada](COMMERCIAL_PRIVATE_BETA.md) en 00010-nav. El código conserva 00008
> como base inicial de ese ensayo y 00006 para Premium; no se cambian de destino aquí.
> Este informe y las precondiciones del ensayo PR45/00006 permanecen históricos;
> no se reutilizan para abrir la beta ni se reejecuta la secuencia archivada.

**Ensayo real completado y cerrado, según la evidencia del propietario**, sobre
el commit funcional `01c91341cfe8d4e5d17a1ccb8095300c93466bc7` de PR45.
Las comprobaciones funcionales específicas de esta entrega se dan por satisfechas;
esto no equivale a autorizar la publicación comercial. El Planner habitual sigue
local, el backend cerrado y la página temporal retirada. Sin historial v2 ni pagos.

Este cierre es exclusivamente documental: Codex no repite pruebas, auditorías,
compilaciones, solicitudes a servicios ni despliegues. No cambia código,
dependencias, precondiciones, controles, IAM, reglas, datos o Hosting.

## Evidencia real del propietario: ensayo y aceptación puntual

Los resultados siguientes fueron comunicados por el propietario y los informes
seguros fueron revisados por el propietario y ChatGPT. Son observaciones del
cliente y evidencia operativa comunicada, **no certificaciones independientes ni
informes firmados**, ni ejecuciones remotas realizadas por Codex.

| Identidad del ensayo ejecutado | Valor |
| --- | --- |
| Trial ID | `505d657c-087d-4335-92ed-292c7be66b30` |
| Plan hash | `2de339fe93419ac1c899a70b5939721eaaa28c57614fa3947ef1700f33ad9b60` |
| Inventory hash | `5b4bcff36c8782c77263bd1b72114454930480ac5f6f87446c74d40a6e6a5ed0` |
| Release de ensayo | `a17de36c8034addbe0e151611f57ce119a514646765be079b8485ed0330a93ab` |
| Revisión | `remotev1-00007-ful` |
| Build | `69d719a6-34ae-4da8-b4ab-b67405dac2b3` |
| Digest | `sha256:d5f62e4cc001620a6dc2d8ffab8166bac3a32c77267fd69c22b4dcf176ec6d89` |
| Fingerprint | `44e63897bc22a3e62486286811999a98e2936f39d564ee89c7c23aab2b440ef5` |

Inventario `canStart:true`, sin incidencias, cabezas y uso anteriores conservados.
A fue el slot Premium, con **siete operaciones disponibles antes** del ensayo;
B fue Gratis/restauración, con **diecinueve antes**. No son saldos posteriores ni
cuotas nuevas. Transición de controles cerrados confirmada; deploy e inspect
verificados **7/7** en cada operación.

| Comprobación funcional | Resultado comunicado por el propietario |
| --- | --- |
| Concesión temporal Premium | Concesión a A confirmada. |
| Apertura inicial de lectura | A recuperó su revisión anterior; B autenticada pero bloqueada. |
| Apertura de escrituras | Confirmada para A y B. |
| Fotografía Premium | Fotografía sintética guardada desde el Planner real. |
| Lectura independiente A/A2 | `photo-read.verified`, `sameHash:true`, misma revisión, respaldo y huellas. |
| Aislamiento y Gratis B | `photo-isolation.verified` / `not-found`; `new-photo-denied.verified` / `permission-denied`. |
| Revocación | `temporary-grant-revoked-or-absent`. No se ensayó expiración natural. |
| A sin Premium | `new-photo-denied.verified` y `downgraded-text.verified`; foto anterior conservada con idénticas huellas en una revisión nueva. |
| Restauración B | Restauración exacta como revisión nueva, `sameHash:true`, conservando la revisión posterior. |
| Recuperación antes del envío | `recovery-before-send.verified`, mismo ID/base/hash y commit confirmado; `noSecondSave:false`, coherente con recuperación que necesita envío. |
| Recuperación después del commit | `recovery-post-commit.verified`, mismo ID/base/hash, `serverCommitVerified:true`, `noSecondSave:true`, un despacho. |
| Tercera cuenta X | `outside-allowlist.verified` / `permission-denied`, con Auth/App Check reales según el recorrido. |
| Pausa y rechazo desde UI | `pause-confirmed`, lectura habilitada y escrituras deshabilitadas; `pause-denied.verified` / `unavailable`, respaldo anterior intacto. |
| Cierre y rechazo desde UI | `close-confirmed`, ambas cuentas y escrituras deshabilitadas, uso conservado; `closed-denied.verified` / `permission-denied`. |

Referencias y huellas de la evidencia, sin contenido ni credenciales:

| Dato | Valor |
| --- | --- |
| Revisión inicial con fotografía | `5d67acd7-07ab-45c0-a407-e410ab4472a4` |
| Photo hash | `d25420ddb1a4a662b4188f3c3b20381f795e3523dc6381e10c2f3f8b8a059f70` |
| Decoded hash | `07be7c8152602a9012084f2fa3cc5d7b074a891f3db2ff0ab1cb3dc2a93e30a3` |
| Revisión de texto tras revocar, con la foto conservada | `1d6c2105-3672-4074-9bdd-a372ce3f7e3f` |
| Nueva revisión restaurada de B | `d8a3b5c1-31a3-424e-b08d-b96239aa7c7c` |
| Hash de respaldo original y restaurado de B | `d975cee5a8a99fcfe08e5c708eb74de2041f35b5b69365beacdaea8ac06cac42` |
| Revisión posterior de B conservada | `8f3c7a46-ac8f-4e59-aa8b-c3ad56fd83c9` |
| Operación de recuperación antes de enviar | `6c7253ac-c0b3-4e69-9475-33b5b4b1c5ec` |
| Operación de recuperación después del commit | `10c42f52-9651-448f-b812-01e557c451b6` |

Límites de esta aceptación:

- `photo-candidate` permanece **parcial**; la lectura posterior y comparación de
  huellas sí están verificadas. No se inventa un hash de respaldo no comunicado.
- Las negativas Free, revocación y pausa registraron **dos despachos del mismo
  ID**. No equivalen a dos commits confirmados.
- El descarte del acuse fue deliberado **después de verificar un commit real**;
  no demuestra una desconexión accidental. La recuperación previa al envío y
  la posterior al commit son casos distintos, con los resultados de la tabla.
- Revocación real no significa expiración natural real comprobada. Tampoco se
  extrapola esta aceptación a usuarios abiertos, carga comercial o todos los
  navegadores/dispositivos. BUG05 y los seis TODO históricos siguen abiertos.

## Cierre operativo al concluir PR45, identidad histórica

El propietario confirmó `rollback-verified` y `closed-release-observed`, ambos
`verified:true`, **siete controles aprobados** en cada operación. Mismo código
cerrado corregido, nueva identidad de ejecución; no se reescribe la historia.

| Cierre observado tras el ensayo | Valor |
| --- | --- |
| Release cerrada corregida | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |
| Revisión cerrada observada al concluir PR45 | `remotev1-00008-mex` |
| Build | `d6d3daaa-88ba-4be1-ac52-609147ea6d6b` |
| Digest | `sha256:539e9b88ab8b1de785c06a3e066724de84a478aa6ecc529762500b402a049d6b` |
| Fingerprint | `f904a383683290c92bc8c5dda6f757d1e2055eef4bbcb58a5eca4255ab87a575` |
| Endpoint habitual conservado | `https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1` |

Ambas cuentas y escrituras quedaron deshabilitadas, con uso conservado; no se
afirma eliminación ni deshabilitación de usuarios en Authentication. Hosting
habitual restaurado con **13 archivos**; retirada de la página Premium comprobada
mediante `curl`/`cmp`. Autorizaciones temporales retiradas, según el propietario.

**No reejecutar la preparación archivada más abajo.** El proveedor de releases y
`premium-trial-plan.CLOSED` conservan `00006-pex` como base inicial del ensayo
ejecutado. Esta actualización documental no los retargetea a `00008-mex` ni
modifica las huellas o autorizaciones aprobadas. La próxima entrega deberá fijar
la nueva base verificable y revisar las precondiciones considerando la fotografía
ahora persistida, la concesión revocada y el uso acumulado. Ya no corresponde
suponer cabezas solo textuales, derechos ausentes o controles del trial de PR43.
No borrar imágenes, derechos, historia ni reiniciar cuotas para hacer coincidir
un preflight anterior. Cualquier nueva operación requiere revisión y autorización
independientes; este cierre no inicia otro ensayo.

## Historial: preparación, base inicial y procedimiento ejecutado

La preparación original partió de `ed1a551884d861e0e015d20a0b7ae61255995144`
(PR43 fusionada). Las secciones siguientes conservan el contrato y la secuencia
del ensayo ya concluido, **no instrucciones para volver a ejecutarlo**.

**Handoff previo al ensayo, completado en el repositorio.** El propietario confirmó sobre
`34f113f8256d63f7662de8048ed2c14f4a4d786f` la instalación limpia, backend0
avisos/raíz13 moderados, emuladores Premium3/3 y actualización cerrada7/7;
`verified:true`, `controlsUnchanged:true`, `premiumTrialStillBlocked:true` en
el procedimiento anterior. Codex no repite esas operaciones. Se fijó ahora
una base aprobada verificable y un destino de rollback corregido: el bloqueo
por falta de base se retira, **no se activan cuentas ni se autoriza el ensayo**.
Los consentimientos independientes, inventario/capacidad y plan nuevo siguen
siendo obligatorios. No reutilizar hashes o archivos de preparación anteriores.

## Alcance y base conservada

Reutiliza Planner v1, `plannerPort`, `RemoteSession`, `DurableWorkStore`,
`DraftCheckpoints`, política de medios/entitlements, CAS y recibos existentes.
El runner usa `approvedClosedRelease()` exclusivamente para Premium. Los
proveedores/identidades históricos de PR35/41/43 y la evidencia00005 permanecen
intactos, con el lock antiguo solo para comparación, nunca como rollback.

| Base cerrada inicial del ensayo, conservada como historia | Valor |
| --- | --- |
| Código cerrado y rollback | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |
| Revisión inicial exigida | `remotev1-00006-pex` |
| Build | `9bf53cfa-0ffd-4aa2-8313-3790aac60ed4` |
| Digest | `sha256:40924e1833944a3881af7091a972749cb1d1b18d151a0b510b9000422f9ae988` |
| Fingerprint inicial | `26dcecc66e24a5289560e38995ce21959368b614adc3d85cf4c868d5bfdb59cc` |
| Endpoint | `https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1` |
| Plan del despliegue cerrado anterior (solo evidencia) | `6c37d2e99b6d99e22a50f5bef73370c4fbe073961152d85ba7189252dee0b550` |
| Controles conservados, sin abrir ensayo | trial PR43 `2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f` |

El preflight exige esa identidad completa y siete controles únicos. Tras un
rollback exige de nuevo el código/env/once archivos corregidos y siete controles,
pero acepta la nueva revisión/build/digest verificados que genere Google Cloud;
no simula que se volvió a00006 ni al código histórico1e930e8a.

Se conservan cabezas, revisiones, objetos, cuotas, recibos, fuentes locales y
derechos ajenos. En este handoff los archivos `remote-staging/*`, `remote/*`, reglas, IAM,
Hosting/workflows y `app.tsx`/`app.js` no cambian. Solo el artefacto optativo
acepta fotos: **una imagen sintética fija desde el botón del Planner**, sin selector
de archivos personales. La UI habilitada para el slot Premium no acredita derecho:
el servidor lo comprueba, también dentro de la transacción final.

## Límites y capacidad antes de aprobar

- Dos UID existentes en allowlist, una ventana de dos horas. Una tercera cuenta
  ficticia verificada, creada solo por el propietario bajo autorización posterior,
  queda **fuera** de la allowlist, sin grant ni documento de acceso. Solo una
  lectura negativa con Auth/App Check real; no abre diario ni Planner.
- Un único grant del contrato existente: `staging-owner`, Premium, revisión = trial
  nuevo, para `premiumSlot`, máximo **una hora** desde `createdAtMs`, dentro del
  ensayo. Completar la foto antes de esa hora; no se prolonga automáticamente. No revive revocados ni sobrescribe derechos existentes/ajenos. Al
  finalizar se revoca explícitamente; no se borran imágenes ni uso.
- Por UID: 24 operaciones acumuladas y diarias, **64 MiB de reserva acumulada**,
  60 RPC/minuto, 240 RPC/día, 8 MiB de descarga/día. Min0/max1/concurrency1,
  Node22, 512 MiB y timeout60 conservados. No se elevan ni reinician límites.
- Subperfil más pequeño: respaldo64KiB, imagen data-URL4KiB, máximo16 referencias.
  El original PNG es minúsculo; el Planner lo procesa. Se compara la huella de los
  **bytes procesados y almacenados**, no se promete igualdad con el PNG original.
- Preflight lee once documentos de controles/cabezas/entitlements/inventario de
  medios/revisiones actuales. Exige cabezas textuales de hasta32KiB e inventario
  completo, ambos derechos ausentes. No descarga imágenes ni importa datos.
- Reserva conservadora de aceptación: `restoreSlot` necesita cinco operaciones,
  `premiumSlot` cuatro, y cada slot no Premium una negativa Free adicional.
  Restaurar reserva17MiB según contrato existente; las demás operaciones se
  presupuestan a128KiB cada una. Cada cuenta necesita además80 RPC y2MiB de descarga disponibles ese día;
  también se comprueba el saldo diario de operaciones.
  Si se usa B para restore y A para Premium: A4 operaciones/512KiB;
  B6 operaciones/17MiB+640KiB. La lectura real decide si cabe; no es capacidad
  concedida nueva. Reintentar el mismo ID no duplica reserva; negativas nuevas
  pueden consumirla. Evitar guardados extra fuera de la tabla.

`canStart:false` impide crear el plan final. Informar `issues` y `capacity`, sin
UID. Primero considerar intercambiar **explícitamente** los slots en configuración
y repetir solo el inventario autorizado. Si ninguna asignación cabe, detener:
proponer reducir el corpus/alcance bajo consentimiento separado, o un ensayo
posterior independiente. No borrar historia, aumentar64MiB ni resetear cuotas.

## Preparación local y autorizaciones

**Procedimiento histórico del ensayo completado: no reejecutar.** Las condiciones
iniciales descritas a continuación ya no representan el estado posterior al cierre.

El propietario ya aprobó los tres emuladores con los locks corregidos sobre
34f113f; este handoff no cambia backend, dependencias ni contratos de datos y no
requiere repetirlos, Chromium o auditorías. Sin operaciones reales en esta entrega.

En Cloud Shell, comprobar primero el árbol y actualizar solo el checkout de PR45:

```sh
cd ~/fullhouse
git status --short
# Si hay cambios locales: detener y conservarlos; no reset/clean.
git fetch origin
git switch --detach origin/feat/commercial-premium-acceptance-trial
nvm use 24
```

Dependencias existentes de34f113f siguen siendo válidas. Solo si faltan, usar
`npm ci --ignore-scripts` en Node24 y `npm ci --prefix remote --ignore-scripts
--engine-strict` en Node22. No actualizar versiones ni aprobar scripts globalmente.
Compilar la página con Node24.22.1; operaciones con Node22.23.5/gcloud592.

**Tercera cuenta, solo después de autorización del propietario y antes de fijar
las dos horas:** reutilizarla si ya existe; si falta, abrir Staging habitual
`https://fullhouse-staging.web.app/`, Registrar con un correo de ensayo controlado
capaz de recibir el enlace, enviar/abrir la verificación y comprobar correo
verificado. Cerrar sesión sin crear/importar metas. En Firebase Console → proyecto
`fullhouse-staging` → Authentication → Users, copiar su UID privadamente.
No se usan correos ficticios inaccesibles ni tokens debug, no se imprime contraseña
ni token. No añadir UID a allowlist, `stagingAccess`, grant, IAM ni documentos de
datos remotos. Su única llamada de datos posterior será la lectura negativa en
la página de ensayo, con Auth/App Check reales y autorización específica.
A/B siguen siendo las **dos cuentas anteriores, en el mismo orden**.

Si quedan archivos de preparación anteriores **sin haber ejecutado transición**,
conservarlos fuera del nuevo plan. Antes del ensayo, el propietario confirmó que
la ventana no había empezado y los controles PR43 seguían cerrados. El comando archivaba
solo configuración/inventario/artefactos ignorados; no toca IDB, fuentes v1 ni nube:

```sh
node <<'NODE'
const fs=require('node:fs'),path=require('node:path'),{randomUUID}=require('node:crypto');
const items=['staging/premium-trial.local.json','staging/premium-inventory.local.json',
  'dist-premium-trial-release','dist-premium-trial-page'].filter(p=>fs.existsSync(p));
if(items.length){
  const dest=path.join('.firebase','premium-preparation-'+randomUUID());
  fs.mkdirSync(dest,{recursive:true,mode:0o700});
  for(const file of items)fs.renameSync(file,path.join(dest,path.basename(file)));
  console.log('Preparación anterior conservada en '+dest+' (ignorado por Git).');
}
NODE
```

No usar ese reinicio de preparación si ya hubo transición/operación de ensayo:
conservar el trial y sus IDs para pausa/cierre/recuperación. No resetear cuotas.

**Justo antes del inventario**, introducir solo UID en la terminal privada; no
pegarlos en Git/chat. Este comando no hace red, no crea cuentas ni sobrescribe:

```sh
read -r -p 'UID A anterior: ' PREMIUM_UID_A
read -r -p 'UID B anterior: ' PREMIUM_UID_B
read -r -p 'UID tercero verificado, fuera de allowlist: ' PREMIUM_UID_X
FULLHOUSE_TRIAL_UID_A="$PREMIUM_UID_A" FULLHOUSE_TRIAL_UID_B="$PREMIUM_UID_B" \
FULLHOUSE_TRIAL_UID_X="$PREMIUM_UID_X" node <<'NODE'
const fs=require('node:fs'),{randomUUID}=require('node:crypto'),P=require('./scripts/premium-trial-plan.cjs');
if(fs.existsSync(P.CONFIG)||fs.existsSync(P.INVENTORY))throw Error('Conservar preparación existente antes de crear otra.');
const now=Date.now(),c={version:1,trialId:randomUUID(),createdAtMs:now,expiresAtMs:now+7200000,
 uids:[process.env.FULLHOUSE_TRIAL_UID_A,process.env.FULLHOUSE_TRIAL_UID_B],
 premiumSlot:'A',restoreSlot:'B',thirdUid:process.env.FULLHOUSE_TRIAL_UID_X};
P.config(c);fs.writeFileSync(P.CONFIG,JSON.stringify(c,null,2)+'\n',{mode:0o600,flag:'wx'});
console.log(JSON.stringify({trialId:c.trialId,expiresAt:new Date(c.expiresAtMs).toISOString()}));
NODE
unset PREMIUM_UID_A PREMIUM_UID_B PREMIUM_UID_X
```

La vigencia local comienza al generar esos timestamps; ninguna cuenta queda
habilitada. A=Premium/B=restore es una selección inicial explícita, no garantía
de capacidad. Si el inventario no cabe, revisar el saldo y cambiar solo roles
antes de cualquier transición, con nueva preparación/aprobación; nunca invertir
UID A/B, ampliar64MiB ni borrar datos. No reutilizar trial anterior.

1. **Plan offline de inventario**, sin red ni credenciales:

   ```sh
   nvm use 22
   npm run plan:premium-trial
   ```

   Sin configuración solo explica requisitos. Con ella muestra `inventoryHash`.
   Revisar destino/cierre y autorizar únicamente esta lectura (Node22/gcloud592):

   ```sh
   FULLHOUSE_AUTHORIZE_PREMIUM_TRIAL=fullhouse-staging:inventory \
   FULLHOUSE_APPROVED_PREMIUM_INVENTORY=HASH_COMPLETO_REVISADO \
   node scripts/premium-trial-ops.cjs --inventory
   ```

   Comprueba los siete controles oficiales ya reutilizados, **no una nueva
   auditoría IAM/infraestructura**. Si capacidad/base son verificables conserva
   `staging/premium-inventory.local.json` privado; no sobrescribe uno anterior.
   Si caduca o cambia el código/config, archivar ese archivo local bajo revisión
   explícita, repetir inventario y volver a aprobar; no borrar datos del servicio.

2. En los siguientes15min, generar/revisar el **plan final**:

   ```sh
   npm run plan:premium-trial
   nvm use 24
   npm run build:premium-trial
   ```

   Conservar `planHash`, `releaseHash`, `trialId`, caducidad y capacidad. El plan
   vincula la huella del estado inspeccionado, los roles y hash del tercer UID.
   No usar hashes sintéticos de tests. Artefactos diferentes se conservan y
   bloquean; no reconstruir sobre una release ya aprobada. Las rutas son
   `dist-premium-trial-release/` (privado) y `dist-premium-trial-page/` (público).

3. Cada acción restante usa **su propia autorización**, Node22:

   ```sh
   nvm use 22
   FULLHOUSE_AUTHORIZE_PREMIUM_TRIAL=fullhouse-staging:transition \
   FULLHOUSE_APPROVED_PREMIUM_PLAN=HASH_COMPLETO_PLAN_FINAL \
   node scripts/premium-trial-ops.cjs --transition
   ```

   Cambiar ambos `transition` únicamente por la acción autorizada en esta tabla.
   No ejecutar toda la tabla como bloque. Sin hash/acción/versión exactos no
   obtiene credenciales ni hace red.

| Orden / acción | Efecto y autorización adicional |
| --- | --- |
| `transition` | Relee estado/capacidad dentro de TX, compara huella/frescura; cambia solo trial/vigencia, controles todavía cerrados |
| `deploy` | Solo controles cerrados y release00006/fingerprint exactos; añadir `FULLHOUSE_APPROVED_PREMIUM_RELEASE=RELEASE_HASH_FINAL`; builder/runtime/repositorio/bucket dedicados, sin IAM ni reintentos |
| `inspect` | Lectura de los siete controles de **esta** release; guardar JSON seguro satisfactorio |
| `grant` | Único derecho temporal propio; solo con controles cerrados y release verificada; hacer después de deploy/inspect y antes de abrir |
| Hosting temporal | Autorización aparte, comandos siguientes; no abre controles |
| `open-read` | A puede leer, B todavía no; comprobar rápido sin intentar guardar |
| `open-write` | Ambas cuentas habilitadas para la tabla de aceptación, dentro de la ventana |
| `revoke` | Tras foto/aislamiento: revoca exclusivamente el grant exacto de este trial, sin borrado; no requiere función sana |
| `pause`, luego `close` | Cada fase independiente y después su prueba UI; disponibles tras caducidad, sin depender de contenedor sano |
| `rollback` | Solo cerrado y grant revocado/ausente; añadir `FULLHOUSE_APPROVED_PREMIUM_RELEASE=ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`; no elimina datos |
| `verify-closed` | Siete comprobaciones del código cerrado; conservar **nuevos** revisión/build/digest, no esperar00006 tras redeploy |

El operador reutiliza su sesión personal gcloud y permisos existentes; no hay
impersonación, ADC alternativo ni clavesJSON. Un error de deploy puede haber
publicado: detener e inspeccionar, nunca redeploy/rollback automático. Un resultado
incierto al conceder/revocar requiere inspección dirigida; no tocar derechos ajenos.

**Hosting, solo después de autorización específica**, Node24 y configuración Web
pública existente (no emuladores):

```sh
npm run build:staging
cp -R dist-premium-trial-page dist-staging/premium-trial
npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
```

Abrir `https://fullhouse-staging.web.app/premium-trial/`. Introducir hash del plan,
JSON oficial completo de `deploy`/`inspect` con siete controles aprobados y clave
pública Enterprise existente; marcar consentimiento. Auth permanece en memoria,
sin debug; volver a preparar/acceder después de cada recarga. La página normal no
importa este módulo. Sin configuración local no hay conexión automática.

## Un único recorrido manual, con resultado automático

Perfiles separados: P=cuenta `premiumSlot`; T=`restoreSlot`; P2=otro navegador o
perfil **de P**; X=tercera cuenta. Si P=T, completar primero restore/recuperación
textual y luego foto. Usar nombres sintéticos nuevos; no importar respaldos, editar
metas anteriores ni eliminar información. Esperar **Confirmado** entre guardados.
Los botones numerados están arriba del iframe, en «Ensayo guiado».

Cada paso muestra resultado y una entrada del informe. Si dice DETENIDO, no
repetir a ciegas. Exportar el informe seguro del perfil y conservar privadamente
el candidato si lo hay. `partial/armed` no son verificados. Los botones que crean
revisiones piden consentimiento con el modal del Planner; cerrar formularios sin
enviar solo después de proteger/exportar su borrador.

| Prueba / acción exacta | Dónde mirar / resultado esperado | Qué comunicar |
| --- | --- | --- |
| T: botón1 referencia textual; crear **una meta sintética nueva** y Guardar; botón2; botón3 y confirmar | Panel Confirmado; `restore-exact.verified`, `sameHash:true`; restaura como ID nuevo y comprueba por API que la posterior sigue intacta | Informe de T, referencias `text/later` y caso `restore-exact`; no copiar contenido |
| T: botón4, crear meta sintética y Guardar; esperar Error + copia durable; recargar, preparar y entrar con T; botón6 | Mismo candidato; `recovery-before-send` con ID/base/hash iguales y recibo final. Se cortó **antes de enviar save**, no demuestra commit previo | Informe T y, ante fallo, paquete privado (no publicarlo) |
| T: botón5; crear otra meta sintética y Guardar; esperar Error + durable; recargar/preparar/T; botón6 | `recovery-post-commit` con mismo ID/base/hash, recibo leído antes de retry, `serverCommitVerified:true`, `noSecondSave:true` | Informe T. **Descarte deliberado tras commit verificado**, no fallo accidental real de red |
| P: Calendario → Nuevo evento, título sintético; desmarcar «Ocurre durante todo el día», fecha **hoy**, Guardar evento; Mi día → «Adjuntar imagen sintética del ensayo» | Esperar `photo-candidate`, Confirmado; botón7 verifica lectura real del servidor y huellas | Exportar informe P con referencia segura de foto; no el respaldo/foto |
| P2: preparar/entrar con P, importar el informe seguro P en el selector del ensayo; botón7 | `photo-read.verified`, misma `decodedHash` (bytes de imagen procesada) y `photoHash` (dataURL) | Informe P2; comparación automática, no apreciación visual |
| Cuenta no Premium: importar referencia P; botón8, luego botón9 y confirmar | `photo-isolation`: not-found del servidor y foto ausente en respaldo propio. `new-photo-denied`: permission-denied real, cabeza intacta, recibo inexistente, candidato durable | Informe de la cuenta Gratis |
| Tras cada negativa con candidato | Exportar paquete pendiente **privadamente**; «Usar versión del servidor» → «Cargar versión» | Copia archivada conservada; Confirmado, sin borrar el candidato ni sobrescribir nube. Hacer esto antes de la siguiente escritura |
| Operador: autorizar `revoke`; P: botón9 | Nueva vinculación de imagen denegada por servidor, sin nueva revisión; archivar candidato como arriba | Salida de revoke e informe P; nunca borrar foto anterior |
| P: botón10 y confirmar | `downgraded-text.verified`: texto nuevo confirmado y **misma foto** leída/verificada en esa nueva revisión; lectura/exportación de revisiones antiguas sigue permitida | Informe P; la expiración también está cubierta localmente, no se afirma ensayada en real por revocación |
| X: entrar con cuenta verificada; botón «Tercer UID: una lectura negativa al servidor» | El Planner permanece bloqueado; descarga informe `outside-allowlist`, permission-denied **recibido del backend**, con Auth/App Check válido. No se crea almacén ni grant | Archivo seguro outside. Una tentativa por pestaña; ante incertidumbre detener, no reiniciar para repetir |
| Operador: `pause`; T: botón11 y confirmar | Lectura funciona; guardado unavailable, cabeza sin cambio/recibo nulo y candidato durable; `pause-denied.verified` | Salida pause e informe T; no equivale a solo observar controles |
| Operador: `close`; T: botón12, sin recargar | Read e inspect permission-denied explícitos; `closed-denied.verified` | Salida close e informe T final. Exportar también candidato privado antes de retirar página |

No hace falta copiar decenas de mensajes: comunicar **plan/trial, informes seguros
P/P2/T/X y salidas de revoke/pause/close/rollback/verify-closed**. No incluir UID,
correo, tokens, contraseñas, texto de notas, respaldos ni imágenes. Revisar los
informes antes de publicarlos. Son observaciones cliente sin firma: no autorizan
operaciones ni reemplazan la evidencia de ejecución del propietario.

Los reportes propios se guardan por UID/proyecto/trial en `drafts` existente; el
puntero de la pestaña está en sessionStorage y sobrevive a **recarga**, no se promete
recuperar automáticamente ese reporte al cerrar la pestaña. Exportarlo al terminar
cada bloque. Candidatos/originales usan IndexedDB con confirmación de TX, mismos
IDs/base/hash; no se adoptan diarios PR41/43. Sobreviven cierre ordinario si el
navegador conserva el origen/perfil; expulsión, borrado o modo privado pueden
perderlos. Los últimos teclados o TX sin completar no están garantizados. No se
guarda ni registra credencial en los reportes o diarios.

## Cierre y costes

No esperar la expiración como sustituto del cierre: exportar, revocar, pausar,
comprobar UI, cerrar, comprobar UI, rollback y verify-closed según tabla. Si una
fase falla, conservar todo y reportar el punto; pausa/cierre/revoke no exigen
función sana. Rollback no elimina trial/datos/uso y exige release conocida. Si el
estado remoto cambió de forma inesperada, detenerse sin sustituirlo.

Con autorización Hosting independiente, reconstruir/publicar solo Staging normal
(`npm run build:staging` y el deploy Hosting anterior, **sin cp**). Verificar13
archivos y ausencia de `premium-trial/`. Comprobar retirada:

```sh
curl -fsS https://fullhouse-staging.web.app/ -o /tmp/fullhouse-normal.html
curl -fsS https://fullhouse-staging.web.app/premium-trial/ -o /tmp/fullhouse-retired.html
cmp /tmp/fullhouse-normal.html /tmp/fullhouse-retired.html
```

Retirar variables temporales del shell, sin eliminar cuentas/grants ajenos/datos.
Conservar reportes/candidatos privadamente y la nueva identidad cerrada.

No se crean recursos: coste potencial de **dos builds** (ensayo/reversión), imágenes
Artifact Registry retenidas, Cloud Run/invocaciones/logs, cientos de lecturas/TX,
instantáneas inmutables de KiB, una foto pequeña, Hosting y Enterprise. La reserva
17MiB del restore es admisión conservadora, no una medición de transferencia.
No se certifica coste cero ni un total USD: Build/AR pueden dominar, y las alertas
del presupuesto aprobado (~100MXN) no limitan gasto. Revisar gasto existente en
Console antes de autorizar; este ensayo no amplía ese presupuesto.

## Pruebas previas de preparación y pendientes generales

Ejecutadas anteriormente por Codex, **locales/sintéticas, no repetidas en este cierre**:

- Node24.22.1 y Node22.23.5: **14/14** pruebas nuevas en cada versión; puertos
  simulados/fake-indexeddb, grants, límites, deriva/CAS, aislamiento, transacción,
  cierre, hash/restore, recepción incierta, scopes y builds/desconexión habitual.
- **59/59** regresiones focalizadas de Planner conectado, cliente, durabilidad y
  medios. No se repiten auditorías ni suites históricas completas.
- Chromium156, cuatro perfiles,1280/390px: Planner real, foto sintética, otra
  sesión/huella, restaura exacto, dos recargas/recibo, Free/revoke/tercer UID,
  pausa/cierre, informe seguro, originales locales, foco teclado; cero erroresJS.
  SDK/tráfico interceptados, IDB nativa; **no Firebase real ni teléfono físico**.
- `npm run check`, `npm run check:remote-client`, plan sin red y builds habitual/
  optativo verificados. App/JS sincronizados y bytes públicos sin cambios.
- Codex conservó sus bloqueos de descarga de Firestore, sin fallback real.
  **Propietario:**3/3 sobre9dcd1bf y **3/3 con locks corregidos sobre34f113f**,
  cero fallos/salida0, plan offline correcto e instalación limpia sin scripts.
  Actualización cerrada posterior7/7 y controles sin cambios, según el propietario.
  No se repiten esos ensayos en el handoff ni se atribuyen a Codex.
- Handoff de Codex: siete pruebas nuevas locales/sintéticas Node24/Node22 y
  selecciones focalizadas del runner/procedimiento previo; no Firebase real,
  emuladores, Chromium o suites generales repetidas.

Firefox/WebKit/dispositivos físicos no probados por Codex. La evidencia histórica
PR41/43 se conserva con su alcance original. Premium positivo, tercer UID real,
restore exacto, recuperación guiada/acuse deliberado y rechazos UI de pausa/cierre
quedaron comprobados posteriormente por el propietario, como se detalla arriba;
no se extrapolan pruebas simuladas ni se amplía retroactivamente la evidencia PR43.

Antes de beta: seguimiento de **13 entradas moderadas de tooling** tras la
revisión selectiva (el informe inicial era16), pin temporal de tar, privacidad,
cuotas comerciales, protección contra abuso, retención/borrado, suscripciones,
pagos, soporte y publicación comercial. BUG05 y los seis TODO históricos siguen
abiertos; no se declara activación comercial ni 4C. Se conserva el enfoque de
instrucciones guiadas por acción/resultado e informes seguros para próximas
entregas, con revisión humana y sin convertirlos en autorización automática.
