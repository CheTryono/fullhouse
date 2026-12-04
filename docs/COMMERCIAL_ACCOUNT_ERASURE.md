# Aceptación de eliminación de la cuenta sintética E

Cierre posterior PR51 comunicado por el propietario: **remotev1-00014-vog/ad46**,
tras ensayar el guardado continuo exclusivamente con D.
[Identidad completa y evidencia](COMMERCIAL_ASYNC_SAVE.md). El cierre00012 y la
eliminación de E siguientes son históricos; E no se reutilizó. No se modifican
precondiciones, tombstones, datos ni autorizaciones mediante esta actualización.

Preparación original sobre main `918051b` (PR49 fusionada). **Defaults cerrados.** Codex no
ha efectuado operaciones Firebase reales, IAM, despliegues, renovaciones ni borrados
reales. Cada acción futura necesita autorización independiente; este cierre no
autoriza repetir el procedimiento ya realizado.

## Cierre real de aceptación comunicado por el propietario

**Aceptación completada sobre `15eec4e6dd4b77b0db85f82eab30761f9653ee64`.**
La evidencia siguiente pertenece al propietario, no a ejecuciones nuevas de Codex.
Este cierre solo actualiza documentación; no repite pruebas, compilaciones,
auditorías, despliegues, IAM, eliminaciones o solicitudes a servicios reales.

| Comprobación del propietario | Resultado comunicado |
| --- | --- |
| Emuladores sobre `81371c3` | **2/2 aprobados**, Node24.22.1; resuelve el pendiente posterior al fallo de descarga de Codex |
| Cliente corregido `15eec4e` | Comprobación segura con sesión autenticada, phase:error, remoteReady:false, plannerMounted:false; cancelación y aceptación positiva satisfactorias |
| Eliminación local | **local-account-erasure-confirmed**, remainingWorkRecords:0, verifiedEpochs:1, enumerationComplete:true |
| Ámbito local | `fullhouse-private-beta-v1`, dentro del perfil/origen y cuenta revisados |
| Plan local | `f6fb89eeab360aaec6f79f7e1d7856ddcc07803667a939ef839f4329d35a35c4` |
| Manifiesto remoto v3 | `9d62a1cd554ec6f8b5a3975fae726faaec18d843d602c8da575a04be138b1b60` |
| Inventario remoto | **4 objetos,2741 bytes,17 documentos,0 documentos globales adicionales** |
| Precondiciones | toolHash original conservado, solicitud vigente y precondiciones verificadas |
| Ejecución remota | objects → documents → verify → complete, con consentimientos independientes |
| Verificación independiente | **synthetic-E-erasure-verified**, objetos:0, documentos:0, authAbsent:true, protectedUnchanged:true |
| Evidencia conservada | Únicamente prueba técnica mínima y tombstone; no contenido de respaldos ni configuraciones privadas en este informe |
| Hosting | Habitual restaurado y comparado correctamente,13 archivos |
| Retirada IAM | **erasure-temporary-iam-revocation-verified**, cinco asignaciones retiradas; roles e identidad de mantenimiento conservados, runtime sin modificaciones |
| Backend cerrado | **remotev1-00012-baf**, conservado; sin nueva identidad de release |

Se acredita la eliminación efectiva **del inventario vivo conocido de E y Auth**,
con protección dirigida de A/B/C/D. El caso real no necesitó documentos globales
adicionales; no se generaliza ese inventario vacío a otras cuentas. El informe local
conserva un epoch técnico y su alcance no incluye otros perfiles, orígenes o dispositivos.
No acredita destrucción física absoluta de copias del proveedor, logs, soft-delete,
exportaciones o archivos custodiados fuera del sistema, ni ahorro de facturación.
Los hashes/tombstones son seudónimos, no anonimización; se mantienen las decisiones
legales de finalidad/plazo, custodia y retención pendientes.

La PR queda preparada para revisión y fusión del propietario; no se fusiona en este
cierre ni se autorizan usuarios externos o nuevas operaciones. Los procedimientos
de abajo se conservan como referencia de la aceptación realizada: **no repetirlos**
para cerrar la PR. La evidencia previa de Codex conserva sus commits, autoría y límites.

## Corrección del cliente durante la aceptación sobre81371c3 (historia)

**Evidencia del propietario:** el manifiesto remoto exclusivo de E se preparó y
el cliente temporal se publicó con backend cerrado en00012-baf. Inventario local:
9 copias/una base/0 bytes de originales; exportación correcta. En ese intento inicial la eliminación no
se ejecutó: no apareció confirmación, y «Descargar comprobación segura» no respondía.
No se añaden hashes de manifiesto ni resultados de borrado que no fueron comunicados.

Causas de integración: `confirm()` dependía de `lease.planner`, pero `session.ready`
podía seguir false tras el rechazo remoto; `safe-report` se registraba en onPlanner.
El parche cliente usa para eliminación local un `<dialog>` nativo en la página
principal, con título/descripción/cuenta/proyecto, foco inicial en Cancelar y Escape.
No monta el Planner para autorizar la acción. Revalida UID/proyecto/almacén antes y
después de confirmar; cambio de sesión cancela y exige revisar la cuenta. Falta de
consentimiento y cancelación tienen mensajes visibles. Si no puede abrir el diálogo,
se detiene en vez de asumir aceptación.

La comprobación segura se vincula a la sesión activa mediante onSession, también
en estado remoto error. Añade authenticatedSession/remoteReady/plannerMounted,
sin contenidos/UID/tokens. No descarga información de una sesión anterior al salir.
Es una observación del cliente, no una prueba independiente de autorización remota.

**toolHash antes y después, idéntico:**
`5b203405788bd1c67a465e4b4e2528c8a1379f2f2597f0801307273c4ad82276`.
No se modifican scripts del ejecutor, backend, configuración, IAM, dependencias,
solicitud, identidad cerrada o datos reales. El manifiesto no se invalida por este
parche cliente; no se vuelve a preparar por rutina. Sigue sujeto a sus hashes,
consentimientos, edad de solicitud, generación/estado y demás precondiciones: **hash
idéntico no renueva una autorización ni hace vigente una solicitud caducada**.
La compilación cliente y los planes que la incluyan sí pueden tener huellas nuevas;
no sustituir con ellas la release backend cerrada ni el hash del ejecutor.

Pruebas de Codex, sin Firebase real: reproducción previa sin diálogo en Chromium;
corregido en1280/390 con beta.ts y workspace reales, puertos de Auth/backend
sintéticos y toda la red interceptada. Se comprueban consentimientos, cancelación,
error sin Planner, informe seguro, cambio de sesión/ámbito, positivo, ausencia local,
informe final/logout y D/v1/alias preservados;0 errores JS. La regresión con Planner
montado también pasa en ambos tamaños. TypeScript y compilación beta cerrada
aprobados. No se repiten emuladores, suites generales o auditorías históricas.

### Procedimiento de aceptación cliente ya realizado (referencia)

1. Revisar este commit. Solo tras autorización de Hosting, reconstruir/publicar el
   cliente corregido usando una **salida nueva** y la configuración pública privada
   existente (procedimiento de publicación de PR49). Recargar los recursos del cliente
   en el mismo perfil, **sin borrar datos del sitio**. No desplegar Functions, renovar
   Premium, cambiar IAM, abrir escrituras ni ejecutar otro preview remoto.
2. En el mismo perfil/origen y cuenta E, el error remoto con backend cerrado es
   esperado. «Descargar comprobación segura» debe descargar el JSON con phase:error,
   remoteReady:false/plannerMounted:false si no montó el Planner. Sin datos privados.
3. Preparar otra vista previa **local** y exportar. Verificar el alcance actual;
   las nueve copias previas no autorizan un inventario distinto automáticamente.
   Marcar los dos consentimientos, abrir la confirmación en la página principal y
   cancelar/Escape primero. Esperado: mensaje de cancelación y copias conservadas.
4. Solo bajo autorización local independiente, repetir y confirmar positivamente.
   Esperado: comprobación posterior/remainingWorkRecords:0 en el alcance revisado,
   descarga `fullhouse-eliminacion-local-comprobacion.json` y cierre de sesión.
   Otro UID, v1 y alias conservados. Comunicar informes seguros/huellas/conteos,
   nunca el paquete de recuperación privado. Ante fallo, no declarar rollback total.
5. Conservar el manifiesto remoto original y la solicitud. Esta corrección **no
   ejecuta ni autoriza** su fase física. Retirar/restaurar Hosting bajo autorización
   separada; reanudar remoto solo con las precondiciones/consentimientos originales
   todavía válidos o el procedimiento de renovación ya descrito, sin editar fechas.

Verificación reproducible del parche (solo si se necesita repetirla):

```sh
npm run check:remote-client
node tests/browser/erasure-closed-client.cjs
node tests/browser/lifecycle.cjs
node -p 'require("./scripts/lifecycle-maintenance.cjs").toolHash()'
```

El último comando es offline y debe coincidir con el hash anterior. Chromium y
Playwright deben estar disponibles para los dos casos de navegador. Firefox/WebKit
y teléfonos físicos no se declaran probados por Codex. La aceptación real posterior
del propietario consta arriba; las pruebas sintéticas no se atribuyen a Staging real.

## Evidencia reutilizada y contrato

[PR49: evidencia del propietario](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md): parche
`7c4e67a`,9 copias E,8 IndexedDB+1 localStorage,0 bytes de originales fotográficos
locales; exportación privada v1 SHA-256
`409700fbf03b8b11cf1d4bcdc056e8533fa722f23909374e2fdc2995e250cac8`.
No demuestra que no existan fotos remotas ni custodia permanente. Al cerrar PR49, E
**todavía no se había eliminado**; su aceptación posterior completada consta arriba.
El inventario anterior no era consentimiento de borrado:
se prepara otro y se revisa cualquier diferencia antes de ejecutar.

El proveedor operativo adopta `remotev1-00012-baf`, build
`ae4e3525-5284-44fb-bb8c-653ee10150af`, digest
`sha256:7cda325934e85d0aba253765bec3abd1bb3f8f9b129f9bbbae692cbb02fc8d3a`,
fingerprint `76071f63219495ffc58a0c910f4414ac3c039a589f09eb784d83e76d25a62b29`,
código cerrado **ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15**.
00010 se conserva como `HISTORICAL_00010`; los proveedores PR35/41/43/45 no cambian.
Nuevos hashes/planes obligatorios: un plan/autorización anterior no se reutiliza.

- Runner separado `scripts/account-erasure.cjs`, Node22, offline por defecto.
  Configuración privada fija E y las cuatro cuentas protegidas A/B/C/D, todas distintas.
  No acepta compactación, admisión, UID alternativo, creación de cuenta ni deploy.
- Consentimiento de acción+configuración+base; para escribir/borrar, además plan,
  ejecutor, política mínima y riesgo de última copia. No se conceden permisos solos.
- Manifiesto técnico v3: objetos bajo `users/E/` con generación/tamaño; documentos y
  descendientes incluso con padres ausentes, reservas/uso/entitlements/admisión;
  solicitudes anteriores, avisos y jobs globales de E por filtros UID/UID-hash,
  con sus descendientes. Incluye archivos, chunks, fotos y revisiones/recibos.
- Los registros globales de otras cuentas no se eliminan. A/B/C/D se cotejan antes
  y después contra la base protegida sellada en el manifiesto. El control compartido
  solo ajusta plaza/asignación y crédito/débito de E; no reinicia contadores históricos.
- Tombstone/bloqueo impiden nuevos escritores participantes; leases inciertas bloquean.
  Lotes de32 objetos/documentos, CAS/hash, ausencia posterior y reanudación expresa
  con **mismo manifiesto/ID**. Auth se revoca/elimina al final, después de verificar datos.
- La vigencia de la solicitud (24h) se vuelve a comprobar al iniciar. Un job ya
  iniciado puede completarse después con su prueba/plan y consentimiento nuevo por
  paso; no se inventa otra solicitud cuando Auth ya pudo haberse eliminado.
- `--verify` es lectura independiente: datos vivos/solicitudes anteriores ausentes,
  Auth ausente, prueba/tombstone correctos y A/B/C/D sin diferencias. Un403/error no
  es ausencia. La guardia cubre los metadatos/objetos conocidos, no una auditoría universal.

**Prueba mínima aplicada en el ensayo sintético, según el propietario:** tombstone con
hash de UID/hash de operación/estado, proof acotado con hash del plan, fase/cursor,
conteos de bytes y momento de comprobación; agregados históricos imprescindibles para
conciliar presupuestos. Sin copia del contenido o UID en claro en esos documentos.
Los IDs/hashes siguen siendo seudónimos, no anonimización. Plazo legal/purga de esas
pruebas aún por aprobar; no hay TTL ni retención legal comercial inventada.
El plan privado contiene rutas/UID y debe custodiarse fuera de Git y `/tmp` para
reanudar; no se publica. El ejecutor elimina los jobs/solicitudes antiguos de E,
no conserva todos sus snapshots ni trazas detalladas indefinidamente.

## Preparación local/offline

No repetir compactación, auditoría o ensayos PR35/37/39/41/43/45/47/49.
Solo quedan dos casos nuevos de emuladores; no son los3/3 ya confirmados de PR49.

```sh
cd ~/fullhouse
git status --short
git fetch origin
git switch --detach origin/feat/commercial-account-erasure-acceptance
nvm use 24.22.1
npm run test:account-erasure:emulator
nvm use 22.23.5
npm run plan:account-erasure
npm run plan:account-erasure:iam
```

Si faltan versiones, instalar esas versiones con nvm. Dependencias según locks,
sin aprobar scripts indiscriminadamente. El runner de emuladores solo usa
`demo-fullhouse-remote`; ante fallo de descarga detener, sin fallback a servicios reales.

Crear una carpeta privada durable. Copiar allí el **archivo exportado verificado** y
la lista JSON de los UID A/B/C/D, en ese orden. No introducir contraseñas ni tokens.
Este ejemplo solo lee archivos locales y crea la configuración, no importa datos:

```sh
umask 077
export FH_ERASURE_PRIVATE="$HOME/fullhouse-erasure-E"
mkdir -p "$FH_ERASURE_PRIVATE"
chmod 700 "$FH_ERASURE_PRIVATE"
# Archivos privados0600: E-local-recovery.json y protected-ABCD.json.
node <<'JS'
const fs=require('node:fs'),{hash}=require('./remote/contract.cjs'),E=require('./scripts/account-erasure.cjs');
const folder=process.env.FH_ERASURE_PRIVATE,bytes=fs.readFileSync(folder+'/E-local-recovery.json');
if(hash(bytes)!==E.EXPORT)throw Error('No es la exportación ya verificada; conservar ambas y revisar');
const copy=JSON.parse(bytes),rows=copy.records.filter(x=>x.row.key.endsWith(':account-delete-request'));
if(copy.format!=='fullhouse-private-local-recovery'||copy.version!==1||copy.project!=='fullhouse-staging'||rows.length!==1)throw Error('No identificar otra cuenta automáticamente');
const prior=JSON.parse(rows[0].row.raw),protectedUids=JSON.parse(fs.readFileSync(folder+'/protected-ABCD.json'));
if(prior.uid!==copy.uid||prior.project!==copy.project)throw Error('Solicitud/cuenta no coinciden');
const value={version:1,targetUid:copy.uid,protectedUids,requestId:prior.operationId,exportSha256:E.EXPORT};
fs.writeFileSync(folder+'/erasure.local.json',JSON.stringify(value),{mode:0o600,flag:'wx'});
E.config(folder+'/erasure.local.json');
JS
export FH_ERASURE_CONFIG="$FH_ERASURE_PRIVATE/erasure.local.json"
export FULLHOUSE_APPROVED_ACCOUNT_ERASURE_CONFIG=$(node -p 'require("./lifecycle/archive.cjs").stateHash(require("./scripts/account-erasure.cjs").config(process.env.FH_ERASURE_CONFIG))')
export FULLHOUSE_APPROVED_ACCOUNT_ERASURE_BASE=$(node -p 'require("./lifecycle/archive.cjs").stateHash(require("./scripts/account-erasure-release.cjs").IDENTITY)')
```

Si falta la fila de solicitud, no adivinar su ID: usar el identificador confirmado
que conservó el propietario e inspeccionarlo antes. No sobrescribir configuraciones,
exportaciones o planes anteriores. La carpeta está fuera del repositorio; no subirla.

## IAM mínimo: propuesta sin aplicar

Reutilizar `fullhouse-maintenance@fullhouse-staging.iam.gserviceaccount.com` y roles
existentes `fullhouseLifecycleData` (6 permisos Firestore), `fullhouseLifecycleAuth`
(get/update/delete Auth), `fullhouseLifecycleList` (list bucket) y
`fullhouseLifecycleToken` (getAccessToken del operador sobre esa identidad).
No volver a crear la identidad ni modificar esos roles. Verificar sus definiciones
actuales de solo lectura, con consentimiento, antes de concederlos; si difieren, parar.

El rol histórico de objetos incluye `storage.objects.create`, innecesario aquí.
Se propone **solo si no existe**, previa autorización, `fullhouseErasureObjects`
con get/delete, condicionado al prefijo exacto de E. No altera el rol histórico.
Cinco bindings temporales, no seis: **ningún grant al runtime**, sin create/upload,
Owner/Editor o claves JSON. Firestore/Auth y listado de bucket tienen alcance mayor
que un UID; la herramienta/manifiesto limita mutaciones a E. No prometer aislamiento
por UID únicamente mediante IAM. La lista de A/B/C/D usa metadata, no descarga fotos.

```sh
export FH_ERASURE_OPERATOR=$(gcloud auth list --filter=status:ACTIVE --format='value(account)')
node scripts/account-erasure-iam.cjs --config "$FH_ERASURE_CONFIG" \
  --operator "user:$FH_ERASURE_OPERATOR" --out "$FH_ERASURE_PRIVATE/iam"
```

Esto genera `iam-diff.json`, `objects-role.json`, `commands.txt` y `revoke.txt`;
**no ejecuta gcloud**. El JSON incluye el comando exacto de creación del rol si falta.
Revisar y autorizar cada create/grant por separado. `commands.txt` contiene los cinco
comandos de concesión exactos; no ejecutarlo a ciegas. Tras aceptación retirar solo
esos bindings efectivamente añadidos, usando `revoke.txt` (misma condición exacta).
No borrar recursos ni roles reutilizados para «restaurar» IAM.

## Procedimiento de aceptación real realizado (referencia histórica)

No ejecutar de nuevo. En el ensayo, E y sus copias se conservaron hasta cada
consentimiento concreto; la eliminación completada y sus límites constan arriba.

### 1. Inspeccionar la solicitud y las cuentas protegidas (lectura)

Con Node22, sesión operadora gcloud ya autorizada (sin ADC/key/depuración/emuladores):

```sh
export FULLHOUSE_AUTHORIZE_ACCOUNT_ERASURE=fullhouse-staging:inspect-request
node scripts/account-erasure.cjs --inspect-request --config "$FH_ERASURE_CONFIG"
```

Esperar `request-current`, `request-expired` o `request-missing` con canPrepare,
fecha original/vencimiento y huella protegida. Contradicciones/permisos fallan,
no se convierten en «ausente». No modifica ni renueva fechas o solicitudes.

### 2. Solo si caducó o falta: reconfirmar con Auth reciente

Requiere autorización propia para una ventana E-only mediante el transporte existente,
y para Hosting/Auth. No hace falta renovar Premium ni abrir escrituras de datos.

- Conservar la configuración PR49 antes de preparar otra. En
  `staging/lifecycle-trial.local.json`0600 usar exactamente
  `{"version":1,"uids":["UID_E_VERIFICADO"],"wireTransferAccounting":false}`.
  El candidato nuevo admite un solo UID y rechaza D/A/B/C antes de leases/contadores.
- Generar un **plan nuevo** con `npm run plan:lifecycle:trial`. Base00012, hashes nuevos,
  builder/runtime/repositorio/región/capacidad originales. No utilizar plan PR49.
- Reutilizar los pasos de autorización [del transporte](COMMERCIAL_LIFECYCLE_ACCEPTANCE.md):
  `--inspect-base`, `--deploy` y, con su estado/hash/ID administrativo propios,
  **solo `--open-read`**. No admissions/admit/open-write ni resets. E ya está admitida.
  `writesEnabled:false` permanece; la ventana permite únicamente el acceso necesario
  para pedir la eliminación. El scope E-only impide usarla para D/A/B/C.
- En la página corregida, E sale y vuelve a entrar (autenticación<5min), confirma
  exportación y pulsa **«Reconfirmar eliminación con una solicitud nueva»** solo
  después de inspeccionar la anterior. La anterior se archiva localmente intacta;
  nueva operación durable antes de enviar. Si hay un candidato pendiente, exportarlo
  y conciliarlo con las herramientas existentes; la reconfirmación se bloquea, no
  lo descarta. Reintento por el mismo ID si se pierde
  respuesta. Renovar un token por sí solo no reautentica: salir/entrar con contraseña.
  El servidor vigente exige Auth reciente y asigna la fecha original.
  Si la fila local no existe, usar la solicitud normal con consentimiento nuevo.
- Conservar el ID confirmado nuevo en una **nueva configuración privada** y aprobar
  su hash. No alterar la solicitud antigua, auth_time o requestedAtMs. Ante acuse
  incierto inspeccionar el recibo antes de otra reconfirmación.
- Cerrar y hacer rollback autorizado al código cerrado ad46 e inspección existente;
  restaurar Hosting habitual bajo autorización separada. El rollback tendrá otra
  revisión, **no será00012 de nuevo**. Guardar su observación oficial privada0600.

Para continuar tras ese cierre nuevo, aprobar su identidad exacta por separado:

```sh
export FULLHOUSE_APPROVED_ACCOUNT_ERASURE_BASE=$(node -p 'const r=require(process.env.FH_ERASURE_PRIVATE+"/closed-observed.json"),R=require("./scripts/account-erasure-release.cjs");require("./lifecycle/archive.cjs").stateHash(Object.fromEntries(Object.keys(R.IDENTITY).map(k=>[k,r[k]])))')
# Añadir --base-file "$FH_ERASURE_PRIVATE/closed-observed.json" a inspect-request/preview.
```

Solo se acepta código cerrado ad46 y siete controles verificados por inspección real.
El fichero y la aprobación no omiten esa comprobación. El manifiesto nuevo liga esa
observación; no se cambia automáticamente el pin00012 ni se reutiliza una autorización.
Este ramal es innecesario si la solicitud sigue vigente: no desplegar por rutina.

### 3. Manifiesto remoto y eliminación local (consentimientos separados)

```sh
export FULLHOUSE_AUTHORIZE_ACCOUNT_ERASURE=fullhouse-staging:preview
node scripts/account-erasure.cjs --preview --config "$FH_ERASURE_CONFIG" \
  --out "$FH_ERASURE_PRIVATE/manifest-E.json"
```

Si hubo cierre nuevo, añadir `--base-file` como arriba. Revisar UID-hash, alcance,
objetos/documentos/globales, raíz protegida A/B/C/D y versión3; solicitar el permiso
físico solo para ese manifiesto. Los nombres/rutas quedan privados. Una reserva o
lease incierta debe conciliarse; no se expira por reloj para poder borrar.

**Local E:** usar el cliente corregido en el mismo perfil/origen, revalidar inventario
y exportar el estado actual (puede diferir de las9 copias antiguas tras reconfirmar).
Solo bajo autorización local propia: cerrar otras pestañas, confirmar copia o renuncia,
marcar ambos consentimientos y confirmar **«Eliminar copias locales revisadas»**.
Se releen stores/localStorage; solo epoch de protección puede quedar en bases revisadas.
Descarga `fullhouse-eliminacion-local-comprobacion.json`: uidHash/planHash, alcance,
remainingWorkRecords:0 y epochs verificados. Alcance parcial nunca equivale a todos
los perfiles. Otra cuenta, v1 y alias conservados; cierre de sesión al terminar.
Si falla, no declarar completo ni reintentar eliminaciones automáticamente.

Hacer la eliminación local antes de retirar Auth remoto evita necesitar iniciar sesión
con E ya eliminada. Conservar solicitud/configuración/manifiesto fuera del navegador.
No volver a crear E para comprobar el borrado; futuras capturas/candidatos no resucitan
el UID cuando los runtimes participantes consultan su tombstone. No activar clientes
antiguos que omitan esa comprobación.

### 4. Eliminar remotamente y comprobar (autorizar cada lote)

Revisar el manifiesto, aprobar prueba mínima/retención y riesgo de última copia;
el respaldo local con0 bytes de fotos **no prueba una copia íntegra del servidor**.
E es sintética/descartable: el propietario debe aceptar la pérdida de su contenido
o custodiar también sus exportaciones remotas. No se reutiliza el consentimiento
para retirar archivos de D o últimas copias de usuarios reales.

```sh
export FULLHOUSE_APPROVED_MAINTENANCE_PLAN=$(node -p 'require(process.env.FH_ERASURE_PRIVATE+"/manifest-E.json").planHash')
export FULLHOUSE_APPROVED_MAINTENANCE_TOOL=$(node -p 'require(process.env.FH_ERASURE_PRIVATE+"/manifest-E.json").toolHash')
export FULLHOUSE_APPROVED_ERASURE_RETENTION=$(node -p 'require("./lifecycle/archive.cjs").stateHash(require("./scripts/account-erasure.cjs").POLICY)')
export FH_ERASURE_UID_HASH=$(node -p 'require("./remote/contract.cjs").hash(require("./scripts/account-erasure.cjs").config(process.env.FH_ERASURE_CONFIG).targetUid)')
export FULLHOUSE_ERASURE_LAST_COPY_CONSENT="$FH_ERASURE_UID_HASH:$FULLHOUSE_APPROVED_MAINTENANCE_PLAN"
export FULLHOUSE_AUTHORIZE_PHYSICAL_DELETION="$FH_ERASURE_UID_HASH:$FULLHOUSE_APPROVED_MAINTENANCE_PLAN"
export FULLHOUSE_AUTHORIZE_ACCOUNT_ERASURE=fullhouse-staging:start
node scripts/account-erasure.cjs --start --config "$FH_ERASURE_CONFIG" --plan-file "$FH_ERASURE_PRIVATE/manifest-E.json"
# Cada step es otro consentimiento, un solo lote, sin bucle/reintento automático:
export FULLHOUSE_AUTHORIZE_ACCOUNT_ERASURE=fullhouse-staging:step
node scripts/account-erasure.cjs --step --config "$FH_ERASURE_CONFIG" --plan-file "$FH_ERASURE_PRIVATE/manifest-E.json"
```

Esperar phase/complete y autorizar manualmente el siguiente lote. Mantener mismo plan.
Si se pierde respuesta, ejecutar `--status` con autorización `fullhouse-staging:status`,
no generar otro ID. STOPPED puede significar cambios ya confirmados, no rollback.
Al completar, lectura independiente:

```sh
export FULLHOUSE_AUTHORIZE_ACCOUNT_ERASURE=fullhouse-staging:verify
node scripts/account-erasure.cjs --verify --config "$FH_ERASURE_CONFIG" --plan-file "$FH_ERASURE_PRIVATE/manifest-E.json"
```

Esperado `synthetic-E-erasure-verified`, objetos/documentos0, Auth ausente y
protectedUnchanged:true. Comunicar solo hashes/conteos/estado, no archivos privados.
Retirar cinco bindings realmente añadidos, autorizaciones de entorno y cualquier
página temporal; conservar backend/control cerrados. No hay rollback automático
de datos borrados. Recuperación solo desde copias que el propietario haya custodiado.

## Límites y pruebas

Soft-delete7d observado anteriormente, copias/versiones/retenciones del proveedor,
logs, exportaciones y otros dispositivos pueden seguir existiendo/facturándose.
La prueba acredita inventario vivo conocido+Auth, no destrucción forense absoluta,
custodia permanente ni ahorro de factura. No se inspeccionaron esas políticas ahora.
Los registros globales necesitan una raíz con UID/UID-hash verificable; no se borran
huérfanos desconocidos o datos de otras cuentas para simular limpieza completa.
Un caso no atribuible requiere revisión, no una búsqueda destructiva global.

Codex: conjunto focalizado75/75 en Node24.22.1 y75/75 en Node22.23.5; los casos nuevos adicionales y el endurecimiento final se verificaron después en el
subconjunto afectado:40/40 por Node (incluye11 del fichero nuevo). Los conteos
se solapan, no son pruebas únicas acumulables.
Chromium1280/390 con core real: reconfirmación/ID previo conservado y reporte posterior
al borrado local sintético;0 errores JS, red interceptada. TypeScript aprobado.
Dos casos SDK/emuladores nuevos preparados; intento detenido por descarga fallida de
Firestore1.22.0 antes de ejecutarlos. **Posteriormente2/2 aprobados por el
propietario sobre81371c3, Node24.22.1**, como consta arriba. No se atribuyen a Codex
ni se sustituyen por evidencia PR49; no se usó un fallback real para estos tests.
No suites generales, compactaciones/ensayos históricos repetidos. Firefox/WebKit/teléfonos físicos no probados.

Aceptación E y retirada de sus cinco grants completadas según el propietario.
Pendientes: privacidad/plazo de prueba mínima, UX/guardado asíncrono, informes históricos, correo español, pagos/soporte,
13 avisos moderados dev/pin tar, costes, BUG05 y seis TODO. Usuarios externos bloqueados.
