# PR49 · aceptación de retención y custodia D/E

**Cierre posterior PR50:** el propietario confirmó sobre15eec4e la eliminación local
y remota del inventario vivo conocido de E y Auth, protección de las otras cuentas,
Hosting habitual y retirada de cinco grants;00012-baf conservado.
[Evidencia y límites](COMMERCIAL_ACCOUNT_ERASURE.md). Las menciones a E pendiente
en este documento describen el estado histórico de PR49, no el cierre actual.
No se acredita eliminación de copias del proveedor ni se autorizan externos.


**Todo cerrado por defecto. Ninguna operación real realizada por Codex.** Este
procedimiento requiere autorización independiente para IAM, crear D/E, desplegar,
publicar Hosting, admitir/activar, conceder Premium, avisar y eliminar físicamente.
No habilita externos, pagos, historial v2 ni cambios del Planner público.
Sustituye los bloqueos de implementación del checkpoint3fb1b21 en la [guía histórica](COMMERCIAL_LIFECYCLE.md).

## Cierre posterior del ensayo

**Propietario: c417aaee,3/3 emuladores y ensayo D/E realizados.**
[Cierre real,00012-baf y aceptación local sin borrar E](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md).
Los pasos de activación y planes que siguen conservan el procedimiento histórico;
**no hay que repetirlo** para aceptar esta corrección local. Los tres emuladores de
custodia ya no están pendientes. Retirada definitiva/custodia de última copia y
eliminación E siguen sin completarse; no se autorizan por este cierre.

**Aceptación local posterior completada por el propietario sobre7c4e67a:**
preparación y exportación E verificadas en Staging,9 copias/una base/0 bytes
fotográficos locales; JSON v1 verificado8 IDB+1 localStorage. Hosting habitual
restaurado13 archivos y HTML comparado. Backend cerrado/00012-baf conservados.
Eliminación efectiva no ejecutada. Los procedimientos siguientes son referencias;
no repetir activaciones, emuladores ni publicaciones para este cierre documental.

## Evidencia y alcance

Propietario en `3fb1b2196e022ef21aa0c448b0997aaa677cfeb2`: Node24.22.1,
`test:lifecycle:batches:emulator`3/3, cero fallos, salida0. Node22.23.5:
planes offline correctos, lifecycle
`22131d8d3a4289067823d0590639aa1d7b47f6c1f7930ffa1c02230c266efc4b`, ejecutor
`56501bca6db97defc60d3939a2d4005f4243211fe970e4be1e0f56438eb5a9b5`.
Base00010-nav, sin operaciones reales. Evidencia del propietario, no de Codex.
Los hashes son históricos: **no autorizan esta versión modificada**.

- Ventana activa Gratis30/Premium365; metas, rutinas, progreso actual y futuras
  protegidos. No cuota comercial de guardados. La presión4MiB u8 publicaciones es
  una **señal técnica de mantenimiento**, no un rechazo por número de guardados.
- Checkpoints técnicos siete días. Archivo técnico recuperable durante esos siete
  días y, después de aviso explícito, al menos treinta adicionales. Tiempo por sí
  solo no elimina: exige custodia leída/verificada, política por UID, nuevo plan,
  ausencia de reservas inciertas, pines/leases protegidos y consentimiento físico.
- El downgrade conserva gracia30 días y exige fecha/procedencia verificadas, como
  antes. No se reduce silenciosamente el historial ni se eliminan fotos al revocar.
  Tras aplicar la política, texto de historia conservada en gracia no consume la
  cuota de texto **activo**: esta se calcula en la misma TX, con tier/política del
  servidor. El documento completo se conserva; tamaño físico/8MiB y demás cuotas
  siguen vigentes. Exceso de texto actual sigue rechazado.
- Exportación paginada: hasta16 fuentes por tramo, presupuesto8MiB de snapshots+
  imágenes únicas, expansión32MiB. Partes gzip de256KiB, hashes/cursor/frontera de
  secuencia. Las fotos se transportan una vez por tramo, en sus posiciones originales.
  HTML offline y JSON verificable; respaldo v1 exacto por fuente. No hay fusión de
  versiones contradictorias ni importación automática. Se puede avanzar por encima
  de500 revisiones sin reunir la cuenta entera en una respuesta. Huecos por fuentes
  técnicas ya retiradas se declaran: fin del cursor no significa que no haya huecos.
- Archivo y aviso son técnicos, distintos de los días de actividades del usuario.
  Retirar una revisión técnica no altera la cabeza activa. Sus versiones intermedias
  dejan de ser restaurables desde el servidor; la copia privada se consulta offline
  y permite descargar v1 para recuperación explícita. No se reconstruye historia
  v1 que ya faltaba ni se cambian IDs, fotos, marcas, notas o progreso actuales.

## Recibos y pendientes después de retirar una fuente

Fotos y sus índices se conservan en esta ruta técnica, incluso sin referencias
activas; no se cambia implícitamente su política física. Solo la eliminación propia
completa por UID aprobada puede retirarlas aquí.

Los documentos v1 de operaciones/revisiones y sus hashes se conservan. No se
confirma un recibo retirado desde metadatos únicamente: `inspect/read` informan
fuente retirada; `verifyCandidate` requiere **el candidato v1 completo del cliente**,
valida datos/fotos, reconstruye snapshot y requestHash y los coteja con el recibo
original y la prueba de retirada. No publica, sube fotos ni consume otra reserva.
La sesión opt-in usa esta vía tras ese rechazo específico y mantiene el mismo
ID/base/paquete. Un candidato distinto, otro UID o corrupción permanecen bloqueados.
Los paquetes v1 anteriores no cambian de formato. Clientes anteriores pueden
necesitar abrirse en la variante actual para esa conciliación; no se los declara
compatibles con la recuperación nueva sin actualizar código.

Reserva remota sin recibo o lease incierta **bloquea la retirada**, sin expirarla
por reloj. Candidatos no enviados de otros navegadores son desconocidos al servidor:
su paquete local contiene candidato y base. Una restauración no confirmada cuya
fuente ya no exista puede necesitar exportación/recuperación explícita desde ese
paquete o la custodia; no se transforma automáticamente en un guardado nuevo.
No se garantiza supervivencia a borrar datos del navegador o perder todos los dispositivos.

## Medición nueva, sin aumentar capacidades

[Modelo de presión y gracia](../tests/measurements/lifecycle-pressure-grace-node24.json),
Node24.22.1, codec real, mismo corpus sintético de200 guardados/día,10 actividades,
notas y dos progresos/día. Premium: PNG128×128 semanal; conserva53 fotos al bajar
al plan Gratis. Solo se repitieron los escenarios de365 días que excedían límites,
con31 días adicionales para observar el downgrade Premium.

| Caso | Físico final | Pico vivo estimado | Archivo en nube | Sobrecoste de gracia30d | Pico con soft-delete estimado |
| --- | ---: | ---: | ---: | ---: | ---: |
| Gratis365d |4.898.632 B |6.066.209 B |4.274.488 B |3.530.434 B |146.646.217 B |
| Premium365d +31d downgrade |20.067.415 B |26.020.279 B |10.288.373 B |6.118.038 B |1.932.328.236 B |

Picos vivos por debajo de32/128MiB **en el modelo condicionado a custodia y
mantenimiento puntuales**. Antes: Gratis36541.904.085 B finales y pico49.626.659;
Premium36573.076.495 finales y pico164.888.228. No son comparaciones de latencia:
el nuevo caso Premium incluye el descenso y su gracia. No se afirma ahorro RAM.

Se ejecutó CDC/gzip para73.000/79.200 snapshots; duración75,34/595,70s local.
No es duración de un lote. Manifiestos/cabezas adicionales de compactación,
Firestore (recibos, reservas, índices/jobs), red, CPU y factura quedan fuera del
modelo. Soft-delete7d se modela según la configuración comunicada anteriormente;
no se reinspeccionó ni cambió el bucket. Borrar objetos vivos no elimina esas copias
ni garantiza reducción inmediata de factura. Toda reserva se reconcilia aparte;
crédito/débito no reinicia uso histórico.

[Medición de un tramo tardío](../tests/measurements/lifecycle-segment-cost-node24.json):
5 fuentes/53 fotos,22.049.100 B v1 expandidos; gzip2.778.192 B,11 partes,3.704.256 B
base64. Las mismas fuentes con fotos repetidas ocuparon13.384.714 B gzip. Es una
medición sintética del codec, no de HTTP/Firebase. Extrapolar200 fuentes de ese
mismo tamaño serían148.170.240 B/UID, sin headers: bajo256MiB/UID/día, pero20
cuentas simultáneas superarían2GiB globales/día. No se elevan esos límites.

**Límites comerciales reales:** estas cifras no certifican365 días para todos los
patrones, fotos grandes/diarias, ni el presupuesto de staging. Exportar todos los
snapshots técnicos, inventariar metadatos y coordinar mantenimiento exige trabajo/
transferencia. El ejecutor exige cierre global y consentimiento por plan: no hay
scheduler ni cierre automático cada ocho guardados. Un ensayo D/E pequeño valida
integridad; no demuestra una operación económica con20 usuarios de carga extrema.
No prometer ese servicio antes de medir llamadas/latencia/costes con el patrón real.
Si no hay custodia o mantenimiento aprobados, conservar fuentes y detener escrituras
al agotar capacidad; no inventar espacio ni incrementar cuotas para ocultarlo.

## Custodia, tombstones y límites del proveedor

1. Descarga + SHA-256 prueban integridad del archivo observado, **no custodia futura,
   autenticidad contra código malicioso ni existencia de otra copia permanente**.
   Releer JSON y reconstruir fotos/fuentes antes de registrar aviso; custodiar fuera
   de Git, cifrado/protegido por el propietario y preferiblemente en dos medios.
2. Aceptar expresamente finalidad, destinatario, plazo y responsabilidad de esa
   custodia. Retirada técnica posterior no implica obligación ni garantía de guardar
   para siempre todas sus copias externas. Perderlas puede impedir consultar una
   versión técnica antigua; un recibo no recrea sus datos sin candidato/copia.
3. Propuesta: siete días de checkpoints, aviso/gracia30d para archivo/downgrade;
   no hay TTL. Aviso visible en el estado del plan, vencimiento real del servidor.
   El vencimiento solo permite preparar un plan, nunca ejecuta un borrado.
4. Conservar recibos/IDs mínimos mientras se acepten reintentos antiguos; hash de UID
   tras eliminar una cuenta evita resurrección. Estos hashes/IDs son seudónimos,
   no anonimización. Plazo/finalidad legal de prueba mínima y registro detallado
   requieren aprobación de privacidad; no se introduce una purga ni plazo inventado.
   Avisos/jobs globales nuevos conservan hash de UID, no su UID en claro o contenidos.
5. Soft-delete, posibles versiones/copias/retenciones del proveedor, logs, otros
   perfiles y exportaciones no se borran a distancia por este protocolo. Prueba
   mínima de eliminación certifica solo el inventario vivo conocido y Auth, no
   destrucción forense ni todas las copias del proveedor.

## Ahora: una comprobación demo y preparación offline

```sh
cd ~/fullhouse
git status --short
git fetch origin
git switch --detach origin/feat/commercial-retention-lifecycle-v1
nvm use 24
npm run test:lifecycle:custody:emulator
nvm use 22
npm run plan:lifecycle
npm run plan:lifecycle:maintenance
npm run plan:lifecycle:iam
npm run plan:lifecycle:trial
```

Solo el primer comando npm usa emuladores `demo-fullhouse-remote`. El intento de
Codex falló descargando Firestore1.22.0 antes de los tres casos nuevos. El propietario
ya confirmó3/3 en c417aaee; este comando queda solo como referencia, sin repetición
necesaria por la corrección local. No repetir los tres paginados aprobados por el propietario ni usar
Firebase real como fallback. Los otros comandos son offline. No repetir la
medición costosa por cambios documentales.

## Preparación privada D/E y diff IAM exacto, todavía sin aplicar

Crear primero identificadores **locales**, no cuentas Firebase:

```sh
umask 077
node <<'JS'
const fs=require('node:fs'),{randomUUID}=require('node:crypto');
const uids=[0,1].map(()=> 'lifecycle_trial_'+randomUUID().replaceAll('-',''));
fs.writeFileSync('staging/lifecycle-trial.local.json',JSON.stringify({version:1,uids,wireTransferAccounting:false}),{mode:0o600,flag:'wx'});
fs.writeFileSync('/tmp/fullhouse-DE-uids.json',JSON.stringify(uids),{mode:0o600,flag:'wx'});
JS
# Solo propuesta; auth list consulta la sesión local, no concede permisos.
export FH_OPERATOR_ACCOUNT=$(gcloud auth list --filter=status:ACTIVE --format='value(account)')
node scripts/lifecycle-iam-diff.cjs --uids-file /tmp/fullhouse-DE-uids.json \
  --operator "user:$FH_OPERATOR_ACCOUNT" --out /tmp/fullhouse-lifecycle-iam
npm run plan:lifecycle:trial > /tmp/fullhouse-lifecycle-plan.json
```

Revisar que la identidad activa sea la operadora autorizada, no un service account.
Archivos existentes no se
sobrescriben: conservarlos y elegir una salida nueva o revisarlos expresamente.
No publicar configuraciones/UIDs/copias privadas en la PR.

El generador escribe roles JSON, `commands.txt` con **argv exactos** y `revoke.txt`;
**no ejecuta gcloud**. Revisar existencia/asignaciones concretas antes de aplicarlo,
sin repetir auditoría de infraestructura. Cada grupo requiere autorización propia:

| Diferencia propuesta | Alcance |
| --- | --- |
| Identidad nueva fullhouse-maintenance | Solo ensayo; no runtime/build |
| Rol datos |6 permisos Firestore get/list/create/update/delete/database get, proyecto staging |
| Rol Auth |get/update/delete, proyecto staging, sin create para mantenimiento |
| Rol listado |storage.objects.list, solo bucket staging |
| Rol objetos |get/create/delete, condición exacta de prefijos D/ y E/; no A/B/C |
| Impersonación temporal |getAccessToken sobre esa identidad, solo operador aprobado |
| Lectura adicional runtime, **solo si falta** |Rol separado datastore.entities.list; rol histórico de4 permisos sin modificar; runtime sin delete y sin listado Storage |

No Owner/Editor, JSON de claves o permisos nuevos al builder. Firestore/Auth y el
listado no están aislados por UID mediante IAM; herramienta/allowlist/manifiesto
hacen esa separación. No presentar eso como una garantía IAM por cuenta.
Retirar solo los grants introducidos en este ensayo, sin tocar asignaciones previas.
No ejecutar todo `commands.txt`/`revoke.txt` como un script sin revisar cada grupo.

D/E necesitan UID personalizado. Firebase Console genera otro UID: no sustituirlo
por uno parecido. Tras **autorización separada de creación Auth**, el operador puede
usar su sesión gcloud ya autorizada con Admin SDK, sin contraseñas ni claves JSON.
Preparar `staging/lifecycle-accounts.local.json` privado con dos correos de ensayo
controlados y sus UID D/E; el alta debe limitarse exactamente a esos dos UID, sin
sobrescribir cuentas existentes. Si falta `firebaseauth.users.create`, solicitar
solo ese permiso temporal al operador, nunca al runtime/ejecutor de mantenimiento.
No usar Owner/Editor. Después usar recuperación/verificación de correo de la UI;
contraseñas y tokens se introducen solo en el navegador, no en archivos/comandos.

## Ensayo real único, por fases y autorizaciones independientes

**Bloqueado hasta superar emuladores y aprobar lo anterior.** No usar A/B/C como
cuentas de trabajo. Conservar exportaciones/planes privados; no resetear contadores.

1. **Antes de tocar el ensayo:** guardar una lista privada0600 con los tres UID A/B/C
   en `/tmp/fullhouse-ABC-uids.json`. Autorizar solo su lectura dirigida:

   ```sh
   export FULLHOUSE_AUTHORIZE_PROTECTED_READ=fullhouse-staging
   export FULLHOUSE_APPROVED_PROTECTED_UIDS=$(node -p 'require("./lifecycle/archive.cjs").stateHash(require("/tmp/fullhouse-ABC-uids.json"))')
   node scripts/lifecycle-protected.cjs --run --uids-file /tmp/fullhouse-ABC-uids.json \
     --out /tmp/fullhouse-ABC-before.json
   ```

   Resultado: `protected-accounts-recorded`. Lee cabezas/recibos/reservas/ledger y
   generaciones/tamaños oficiales del listado, más identidad/estado básico Auth;
   no descarga notas/fotos. Si faltan metadatos/permisos, STOPPED, no «sin datos».
2. **Revisar el plan candidato.** Contiene hashes nuevos, builder/runtime/bucket de
   fuentes/Artifact Registry originales, Node22 y base00010. Solo D/E quedan en
   `trialUidHashes`; A/B/C se rechazan antes de leases/contadores aunque el control
   general se abra. Defaults de main siguen false. El wrapper reutiliza despliegue/
   verificador/administración anteriores; no repetir auditorías ya aprobadas.
3. **Despliegue separado**, solo después de aprobar plan/release completos:

   ```sh
   export FULLHOUSE_APPROVED_LIFECYCLE_TRIAL_PLAN='PLAN_HASH_NUEVO_COMPLETO'
   export FULLHOUSE_APPROVED_LIFECYCLE_TRIAL_RELEASE='RELEASE_HASH_NUEVO_COMPLETO'
   export FULLHOUSE_AUTHORIZE_LIFECYCLE_TRIAL='fullhouse-staging:inspect-base'
   node scripts/lifecycle-trial-ops.cjs --inspect-base
   # Autorización adicional de despliegue, no implícita en la inspección.
   export FULLHOUSE_BETA_SYNTHETIC_POLICY_APPROVED=1
   export FULLHOUSE_AUTHORIZE_LIFECYCLE_DEPLOY=fullhouse-staging
   export FULLHOUSE_AUTHORIZE_LIFECYCLE_TRIAL='fullhouse-staging:deploy'
   node scripts/lifecycle-trial-ops.cjs --deploy
   ```

   Esperar siete controles verificados. Si falla, conservar estado: sin reintento,
   borrado o rollback automático. No cambiar la identidad00010 para que coincida.
4. **Admisión/apertura separadas:** reutilizar comandos administrativos v1 privados,
   con ID estable, hash de comando y estado actual. No `initialize`. Para cada uno:
   admissions, admit D, admit E, open-read, open-write. Los comandos admit/revoke
   fuera de D/E se rechazan antes de autenticar al operador. Ejemplo de ejecución,
   tras escribir/revisar `staging/private-beta-command.local.json`0600:

   ```sh
   # Conservar el comando anterior antes de sustituirlo expresamente.
   export FULLHOUSE_APPROVED_BETA_COMMAND=$(node -p 'require("./scripts/storage-trial-release.cjs").hash(require("./scripts/remote-staging-recovery.cjs").canonical(require("./staging/private-beta-command.local.json")))')
   export FULLHOUSE_APPROVED_BETA_STATE='HASH_ACTUAL_REVISADO'
   export FULLHOUSE_AUTHORIZE_LIFECYCLE_TRIAL='fullhouse-staging:admit'
   node scripts/lifecycle-trial-ops.cjs --admit
   ```

   `admissions` no usa comando. Las demás usan `{action,uid,operationId}`; uid:null
   para controles generales. El resultado devuelve nuevo stateHash; no adivinarlo
   ni reintentar con otro ID si el acuse es incierto. A/B/C conservan sus miembros,
   reservas y presupuestos; no se las revoca para simular aislamiento.
5. **Hosting independiente:** construir página opt-in con `build-private-beta-page`
   (`enabled:true,lifecycle:true`, siteKey pública ya verificada) en salida nueva y
   publicar solo `firebase.private-beta.json`/fullhouse-staging tras autorización
   propia. No modificar GitHub Pages. No introducir hashes técnicos en la UI.
6. **D/E desde el Planner:** crear meta/rutina/calendario/progreso, notas antiguas,
   actuales/futuras. Foto pequeña propia solo con Premium temporal autorizado.
   Observar confirmado/huella, recarga, candidato tras pérdida de respuesta, lectura
   confirmada y separación E. Con A/B/C comprobar rechazo sin cambiar sus datos.
   Descargar siguiente tramo JSON+HTML, abrir HTML offline, releer JSON en el visor
   y descargar v1 exacto de una fuente; comunicar hashes/conteos, nunca contenido.
7. **Mantenimiento por bytes:** conservar primero el estado confirmado. Pausar/cerrar
   con comandos/IDs/estado revisados; rollback a código cerrado ad46 e inspección
   bajo consentimiento propio. Registrar la nueva revisión real cerrada (la revisión
   será distinta, no es «00010 otra vez»). En el ejecutor aprobar ese archivo de
   observación mediante `--closed-baseline`/FULLHOUSE_APPROVED_MAINTENANCE_BASE.
   Preparar compactación D con [comandos existentes](COMMERCIAL_LIFECYCLE.md#procedimiento-único-de-aceptación).
   start/step/status por plan. Verificar cuerpo/huellas/recibos, física+reservas,
   ventana30/365, progreso/futuras/fotos y E intactos. No declarar ahorro de factura.
8. **Custodia/aviso:** política de D aprobada por separado en `users/D/lifecycle/policy`:
   version1, approved:true, zona IANA, retirementApproved:true, technicalDays:7,
   archiveGraceDays:30. Usar el mismo tramo privado exportado anteriormente, releído/verificado, sin
   mezclarlo con fuentes nuevas o la cabeza actual. Conservar una cabeza posterior. **No puede
   avisarse retirada de una fuente protegida por los siete días iniciales/pin/cabeza.**
   La inspección inicial devuelve accountCreationHash: conservarlo para autorizar
   expresamente el mismo D sintético al continuar después de siete días.

   ```sh
   export MAINT_UID='UID_D_EXACTO'
   export MAINT_UID_HASH=$(node -p 'require("./remote/contract.cjs").hash(process.env.MAINT_UID)')
   export FULLHOUSE_APPROVED_MAINTENANCE_UID="$MAINT_UID_HASH"
   export FULLHOUSE_SYNTHETIC_DATA_APPROVED="$MAINT_UID_HASH"
   export FULLHOUSE_APPROVED_SYNTHETIC_ACCOUNT_CREATION='HASH_CREACION_OBSERVADO'
   export FULLHOUSE_APPROVED_CUSTODY_HASH='MANIFEST_HASH_DEL_TRAMO_RELEIDO'
   export FULLHOUSE_ACKNOWLEDGE_LAST_COPY_RISK="$MAINT_UID_HASH:$FULLHOUSE_APPROVED_CUSTODY_HASH"
   export FULLHOUSE_AUTHORIZE_MAINTENANCE=fullhouse-staging:notice
   node scripts/lifecycle-maintenance.cjs --notice --uid "$MAINT_UID" \
     --operation-id 'ID_AVISO_ESTABLE_16a80' --custody-file /tmp/tramo-D.json \
     --closed-baseline /tmp/closed-approved.json --out /tmp/notice-D.json
   ```

   JSON descargado debe estar0600. El aviso retorna notBeforeMs; el plan/UI muestra
   aviso pendiente cuando vuelva a consultarse el candidato autorizado. Reabrir/
   desplegar de nuevo requiere otra autorización. Un envío de aviso operativo al
   usuario no se simula: comprobarlo en la interfaz y registrar su recepción.
9. **Gracia:** en ese mismo ensayo inmediato comprobar STOPPED antes de fecha. No
   adelantar relojes ni reescribir timestamps para fingir treinta días reales.
   Emuladores prueban vencimiento/suspensión/reanudación. La aceptación física de
   retirada técnica real debe esperar al plazo; no bloquea probar ahora compactación
   con archivo conservado o eliminación propia de una cuenta descartable.
10. **Retirada técnica posterior**, solo tras el plazo y autorización física nueva:

    ```sh
    export FULLHOUSE_AUTHORIZE_MAINTENANCE=fullhouse-staging:preview-retire
    node scripts/lifecycle-maintenance.cjs --preview-retire --uid "$MAINT_UID" \
      --operation-id 'ID_RETIRADA_NUEVO_16a80' --notice-id 'ID_AVISO_ESTABLE_16a80' \
      --custody-file /tmp/tramo-D.json --closed-baseline /tmp/closed-approved.json \
      --out /tmp/retire-D.json
    # Revisar alcance y aprobar hashes nuevos, nunca los del plan de compactación.
    export FULLHOUSE_APPROVED_MAINTENANCE_PLAN='HASH_RETIRADA_COMPLETO'
    export FULLHOUSE_APPROVED_MAINTENANCE_TOOL='HASH_EJECUTOR_ACTUAL'
    export FULLHOUSE_AUTHORIZE_PHYSICAL_DELETION="$MAINT_UID_HASH:$FULLHOUSE_APPROVED_MAINTENANCE_PLAN"
    export FULLHOUSE_AUTHORIZE_MAINTENANCE=fullhouse-staging:start
    node scripts/lifecycle-maintenance.cjs --start --plan-file /tmp/retire-D.json --custody-file /tmp/tramo-D.json
    export FULLHOUSE_AUTHORIZE_MAINTENANCE=fullhouse-staging:step
    node scripts/lifecycle-maintenance.cjs --step --plan-file /tmp/retire-D.json --custody-file /tmp/tramo-D.json
    ```

    Un lote por comando; inspeccionar status con mismo plan/custodia. Reserva sin
    recibo, lease, pin, cambio de cabeza/índice/política o copia ausente bloquean.
    Compartidos y todas las fotos/originales/índices de fotos siguen protegidos: esta
    ruta retira payloads técnicos, no hace GC de imágenes. La eliminación propia
    completa por UID es una operación distinta. Solo reconciliación comprobada
    libera capacidad.
    Una copia local no demuestra permanencia futura: aprobar ese riesgo explícitamente.
11. **Eliminar E completa**, si se autoriza: salir/entrar de nuevo para reauth<5min,
    elegir copia verificada o renuncia y pulsar «Solicitar eliminación de mi cuenta
    de ensayo». Confirmar en el modal: registra solo la solicitud, con ID durable
    estable, sin eliminar ahora. Comunicar ese ID al operador; luego
    cerrar y usar preview-delete/start/step del ejecutor, nunca un UID histórico.
    Solicitud <24h permite continuar esa misma cuenta sintética aunque tenga más
    de siete días de antigüedad. Auth al final; comprobar vacío vivo/plaza/ledger.
    No se presenta como destrucción de soft-delete/copias del proveedor. Borrado
    local E separado y consentido, otras pestañas cerradas. D y A/B/C intactos.
12. **Cierre/reversión:** pause y close con sus hashes/IDs; rollback e inspect-closed
    a ad46 con autorización independiente, sin reabrir clientes antiguos. Restaurar
    Hosting habitual con firebase.staging.json y comprobar retirada de la página.
    Retirar grants temporales efectivamente introducidos/variables de autorización.

    ```sh
    node scripts/lifecycle-protected.cjs --run --uids-file /tmp/fullhouse-ABC-uids.json \
      --before /tmp/fullhouse-ABC-before.json --out /tmp/fullhouse-ABC-after.json
    ```

    Exigir `protected-accounts-unchanged`. La prueba cubre los metadatos observados,
    no una auditoría universal. Conservar el informe seguro con conteos/hashes,
    controles cerrados, identidades operativas nuevas y alcance exacto de cada prueba.

## Decisiones indispensables antes de ejecutar

- Aprobar custodia, aviso efectivo, siete días/checkpoints y gracia30; lectura/exportación
  tras downgrade, plazo legal de pruebas mínimas/tombstones y copias del proveedor.
- Aprobar D/E exactas, IAM mínimo/retirada y cada acción real por separado. No aceptar
  los planes históricos como consentimiento nuevo.
- Elegir si ensayar `wireTransferAccounting:true` (cuotas numéricas iguales) en config
  privada: defaultfalse conserva el contador conservador. Sin ese cambio aprobado,
  lecturas internas repetidas de fotos grandes pueden alcanzar256MiB antes del uso
  cotidiano modelado. El hash de release/plan cambia al elegirlo.
- Validar coste operativo con D/E antes de prometer 10–20 usuarios intensivos. No se
  aumenta capacidad, se automatizan retiradas o se garantiza un techo de facturación.

Pagos/suscripciones, textos legales/soporte,13 avisos moderados dev, pin tar, BUG05
y seis TODO siguen pendientes. No se repitieron auditorías de infraestructura o
pruebas reales históricas. No Firefox/WebKit/teléfonos físicos probados aquí.

### Comandos complementarios del propietario (solo tras su autorización)

**Custodia durable:** `/tmp` es transitorio. Antes de un start conservar JSON de
tramos, avisos y planes en una carpeta privada fuera del repo y otra copia externa
aprobada. Ejemplo de preparación local, sin nube:

```sh
export FH_PRIVATE_DIR="$HOME/fullhouse-private-pr49"
mkdir -p "$FH_PRIVATE_DIR"
chmod 700 "$FH_PRIVATE_DIR"
# Copiar con nombres nuevos; no sobrescribir una versión anterior.
cp -n /tmp/tramo-D.json "$FH_PRIVATE_DIR/tramo-D.json"
chmod 600 "$FH_PRIVATE_DIR/tramo-D.json"
```

Conservar también la configuración D/E y los correos de ensayo privados,
sin contraseñas ni tokens. Usar esas rutas persistentes en `--custody-file`, `--plan-file` y `--out` cuando
empiece la fase física. Perder un manifiesto después de un lote obliga a parar y
recuperar su copia exacta; no genera un ID nuevo ni libera el bloqueo a ciegas.
Cloud Shell/home y dos archivos en el mismo disco tampoco acreditan custodia eterna.

**Creación Auth D/E:** el archivo privado de correos contiene exactamente
`{"emails":["ALIAS_D_CONTROLADO","ALIAS_E_CONTROLADO"]}` con direcciones válidas.
No contiene contraseñas. Este comando crea cuentas reales si se autoriza; no se
ha ejecutado por Codex. Si una cuenta ya existe o hay error, se detiene sin borrarla,
reutilizarla ni intentar de nuevo automáticamente.

```sh
export FULLHOUSE_AUTHORIZE_SYNTHETIC_AUTH_CREATE=fullhouse-staging
node <<'JS'
(async()=>{
 const fs=require('node:fs'),M=require('./scripts/lifecycle-maintenance.cjs');
 if(process.env.FULLHOUSE_AUTHORIZE_SYNTHETIC_AUTH_CREATE!=='fullhouse-staging'||process.versions.node.split('.')[0]!=='22')throw Error('No autorizado');
 const cfg=require('./scripts/lifecycle-trial-ops.cjs').config('staging/lifecycle-trial.local.json');
 const f='staging/lifecycle-accounts.local.json',st=fs.lstatSync(f);
 if(!st.isFile()||st.isSymbolicLink()||st.size>2048||(st.mode&0o077))throw Error('Archivo no privado');
 const {emails}=JSON.parse(fs.readFileSync(f));
 if(!Array.isArray(emails)||emails.length!==2||emails.some(e=>typeof e!=='string'||!/^\S+@\S+\.\S+$/.test(e)))throw Error('Correos no válidos');
 const {token}=require('./scripts/storage-trial-ops.cjs').operator(process.env),ports=M.clients({token,expires:Date.now()+300000});
 try{for(let i=0;i<2;i++){await ports.authAdmin.createUser({uid:cfg.uids[i],email:emails[i],emailVerified:false});console.log(JSON.stringify({status:'synthetic-account-created',uidHash:require('./remote/contract.cjs').hash(cfg.uids[i])}));}}
 finally{await ports.close();}
})().catch(()=>{console.error('STOPPED: inspeccionar las dos identidades sin reintento/borrado automático; no compartir correos, contraseñas ni tokens.');process.exitCode=2;});
JS
unset FULLHOUSE_AUTHORIZE_SYNTHETIC_AUTH_CREATE
```

Si falta creación Auth, detener: ese permiso no aparece en el rol de mantenimiento
porque no lo necesita. El propietario puede crear una concesión temporal exclusiva
`firebaseauth.users.create` a su identidad operadora, revisarla y retirarla después;
no es motivo para ampliar a Owner/Editor o modificar el runtime.

**Hosting opt-in**, construcción local previa (no publica):

```sh
nvm use 24
# Preparar staging/lifecycle-public.local.json0600 con {"siteKey":"CLAVE_PUBLICA_REAL"}.
node <<'JS'
const fs=require('node:fs'),{buildPage}=require('./scripts/build-private-beta-page.cjs');
const {siteKey}=JSON.parse(fs.readFileSync('staging/lifecycle-public.local.json'));
buildPage({out:'dist-lifecycle-page',enabled:true,lifecycle:true,siteKey}).then(()=>{
 const c=JSON.parse(fs.readFileSync('firebase.private-beta.json'));c.hosting.public=require('node:path').resolve('dist-lifecycle-page');
 fs.writeFileSync('staging/lifecycle-hosting.local.json',JSON.stringify(c),{mode:0o600,flag:'wx'});
}).catch(()=>{console.error('STOPPED: conservar salida anterior; no publicar');process.exitCode=2;});
JS
# Solo bajo autorización independiente de Hosting:
npx firebase deploy --project fullhouse-staging --config staging/lifecycle-hosting.local.json --only hosting
```

El generador fija public a la ruta absoluta del `dist-lifecycle-page` construido,
porque Firebase resuelve rutas desde el archivo config. Revisar esa ruta antes
de autorizar: no apuntar a otro directorio ni GitHub Pages.
Tras el ensayo, reconstruir Hosting normal en salida limpia revisada y publicar
exclusivamente `firebase.staging.json` con autorización aparte.

**Base posterior al rollback** (el comando rollback requiere los consentimientos
indicados, root cerrado y hash ad46; no ejecutarlo como inspección):

```sh
nvm use 22
export FULLHOUSE_AUTHORIZE_LIFECYCLE_TRIAL=fullhouse-staging:rollback
export FULLHOUSE_APPROVED_LIFECYCLE_TRIAL_RELEASE=ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15
node scripts/lifecycle-trial-ops.cjs --rollback > "$FH_PRIVATE_DIR/closed-approved.json"
export FULLHOUSE_APPROVED_MAINTENANCE_BASE=$(node -p 'const r=require(process.env.FH_PRIVATE_DIR+"/closed-approved.json"),b=require("./scripts/lifecycle-release.cjs");require("./lifecycle/archive.cjs").stateHash(Object.fromEntries(Object.keys(b.IDENTITY).map(k=>[k,r[k]])))')
```

Verificar `beta-closed-observed`, siete controles y código ad46, conservar nueva
revisión/build/digest/fingerprint. Luego pasar ese archivo a `--closed-baseline`.
Esto aprueba una identidad nueva del mismo código cerrado; no falsea00010.
Para volver al candidato, reaprobar el hash de candidato, no dejar ad46 como hash
del despliegue nuevo. Retirar variables de autorización al terminar cada ventana.

## Resultado local de esta entrega

Codex, datos sintéticos:47/47 en Node24.22.1 y47/47 en Node22.23.5 (incluyen16
casos nuevos), cero fallos/omisiones/TODO. Tras los últimos cambios de retirada,
se repitieron solo los16 afectados:16/16 en ambas versiones, sin fallos. En este
cierre documental no se repitieron pruebas. Regresiones cliente/durabilidad/beta49/49;
tras el ajuste de medida de texto, custodia+beta35/35, con solapamiento. Framework
Node22/arranque3/3; TypeScript y compilación web cerrada11 archivos aprobados.
Chromium1280/390: tramos con foto offline, solicitud propia durable sin eliminación,
confirmados/candidato y borrado local; cero errores JavaScript, tráfico interceptado.

Tres emuladores de custodia: intento de Codex histórico fallido y **3/3 posteriores
confirmados por el propietario enc417aaee**. El intento local
falló descargando Firestore1.22.0 antes de ejecutarlos. El3/3 del propietario en
3fb1b21 corresponde al perfil paginado anterior. No se sustituyen ambas evidencias,
no se declaran IAM/SDK reales aprobados por pruebas en memoria y no se repiten
los ensayos reales anteriores. La aceptación D/E del propietario y sus límites se registran al inicio; no se
atribuye a Codex ni acredita eliminación E o retirada de últimas copias.

Planes genéricos históricos del cierre c417aaee, offline sin UID ni autorización
de operaciones (no autorizan la versión cliente modificada):
`674fdbc335b34a17f7eac8345748f9dd837236958b55d3a08ee4e78682685ee6`;
hash de herramienta `a83f420ac08a57f8bb94027d00d8cb217c2fafe3770417f5a6649a3ca785dced`.
El plan/release concreto del ensayo se genera **después** de elegir D/E y la
política de transferencia; estos hashes genéricos no sustituyen su aprobación.
