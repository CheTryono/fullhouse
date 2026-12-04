# Planner v1 conectado · issue #42

Último cierre observado comunicado por el propietario, PR51: **remotev1-00014-vog/ad46**.
[Ensayo de guardado continuo en D, identidad completa y límites](COMMERCIAL_ASYNC_SAVE.md).
El cierre histórico PR49 en00012 y [sus pruebas](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md),
las evidencias PR43/45/47/50 y las precondiciones del código se conservan; este
cierre documental no cambia pines ni autoriza operaciones o usuarios externos.


Ensayo posterior completado (issue44 / PR45):
[Premium y aceptación puntual](COMMERCIAL_PREMIUM_ACCEPTANCE.md). El propietario
confirmó foto/huellas, restore exacto, recuperación guiada antes de envío y tras
commit con acuse descartado deliberadamente, tercer UID real y negativas UI de
pausa/cierre. Es evidencia nueva con límites propios; no convierte las observaciones
parciales de PR43 en verificaciones retroactivas completas. Cierre observado
al concluir PR45 en 00008-mex con código corregido ad46e174;00006 fue la base inicial y sigue
en las precondiciones del código. Otro ensayo requiere revisar la nueva base,
foto persistida, grant revocado y uso acumulado; sin reset/borrado.
La identidad00005 y la evidencia siguientes conservan el cierre histórico de PR43.

Posteriormente, el propietario confirmó el ensayo PR47 cerrado en 00010-nav,
con rollback/inspección 7/7 y Hosting habitual restaurado. La pausa de ese ensayo
no demostró igualdad exacta del contenido previo después de recargar, por bloqueo
de navegación. No modifica la evidencia original PR43/45; [resultados y pendientes](COMMERCIAL_PRIVATE_BETA.md).
Los pines de código 00008/00006 siguen intactos hasta una adopción revisada futura.

Base `92a464678dd38bb7f1910d310df5c9809a3d917e`, PR41 fusionada. El propietario
comunicó la conclusión del ensayo real de issue42 / PR43 sobre el commit funcional
**`2a13b5b430e36085a8c8650cc01434086eed1310`**, seguido de su cierre operativo.
Los guardados desde Planner y la recuperación de un borrador se confirmaron;
la restauración y la supervivencia del candidato tras recarga tienen evidencia
parcial, detallada al final. No se equiparan con las pruebas locales de Codex.

**Actualización exclusivamente documental:** Codex no repite pruebas,
compilaciones, auditorías, solicitudes a servicios ni despliegues, ni cambia código,
dependencias, IAM, infraestructura, controles o datos. Pages y el Staging habitual
siguen locales; la página temporal conectada fue retirada por el propietario.
No se incorpora el motor histórico experimental v2 ni se autoriza una beta abierta.

## Identidad cerrada al concluir PR43, histórica — informe del propietario

| Dato | Valor |
| --- | --- |
| Proyecto / función / región | fullhouse-staging / remoteV1 / us-central1 |
| Código cerrado | `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af` |
| Nueva revisión cerrada | `remotev1-00005-wag` |
| Build | `aadeaa64-196a-42e4-82e1-bc3c72a2919d` |
| Digest | `sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612` |
| Reversión / verificación posterior | `rollback-verified` 7/7 y `closed-release-verified` 7/7 |

El hash de código coincide con el cierre anterior; revisión, build y digest son
nuevos. `remotev1-00003-nul` corresponde al cierre histórico de PR41, y PR35
conserva su evidencia original. Ninguno se presenta como inspección de esta revisión.
Accesos A/B y escrituras quedaron deshabilitados, con uso conservado, según el
propietario. Esto no afirma que se hayan deshabilitado o eliminado usuarios en Auth.

## Implementación y datos

- `remote-client/planner-workspace.ts` extrae la interfaz del laboratorio 3B/3B.2:
  usa el mismo Planner, `plannerPort`, `RemoteSession`, `DurableWorkStore` y
  `DraftCheckpoints`. El laboratorio demo sigue utilizando esa interfaz compartida.
- `connected.ts` añade consentimiento previo, proyecto/app/orígenes/endpoint
  fijados, correo verificado, Auth en memoria y Enterprise real sin debug.
  Reutiliza la allowlist de endpoints de PR39/41; el destino procede del JSON
  oficial de deploy/inspect, con siete controles únicos y plan/release/trial
  coincidentes, no de un campo URL libre. Ese informe copiado por el operador no
  es una firma criptográfica ni sustituye Auth/App Check del servidor.
  No inicia Auth/App Check ni abre datos de cuenta antes de la acción de conexión.
  Solo admite los hashes de los dos UID aprobados. El backend valida el UID real;
  los hashes públicos no son credenciales ni sustituyen la verificación de tokens.
- El iframe tiene vida separada por identidad. Se comprueban la identidad del
  proyecto y la sesión antes de abrir IDB, enviar y aceptar respuestas; las
  respuestas tardías no se muestran a la otra cuenta.
- Primer acceso: revisión remota íntegra o vacío **comprobado en servidor**.
  Un error mantiene la pantalla bloqueada, sin ejemplos, fallback local ni
  selección automática de candidatos divergentes.
- Diario/borradores/preferencias de esta variante: base
  `fullhouse-lab-connected-planner-v1`, prefijo
  `fullhouse-connected-planner:v1:fullhouse-staging:UID:`. Se conserva el scope
  entre ventanas de la misma variante para recuperar trabajo tras cierre.
  No se adoptan diarios de PR41 ni del espacio local de cuentas ordinario.
  Los paquetes nuevos exigen su scope exacto, además de proyecto/UID/base.
  Después de caducar todavía puede autenticarse la cuenta para exportar sus copias
  locales; se bloquean App Check y las llamadas de datos de ese plan vencido.
  Si se retira la página, acceder de nuevo a esas copias exige una variante
  autorizada; no se importan desde el acceso local normal.
- Se preservan `fullhouse-v01`, el alias, los espacios locales de cuentas, datos
  remotos, revisiones y recibos. No hay importación ni restablecimiento de ejemplos
  en esta variante. La exportación v1 y la restauración de una revisión propia
  como revisión nueva siguen disponibles con confirmación explícita.
- Las guardas de PR19 siguen en el Planner real: editar una rutina/programación
  registrada puede bloquearse, también con registros futuros. Se conserva el
  formulario y la opción de copia independiente. No se simula segmentación v2.

## Guardado, recuperación y límites

La interfaz diferencia **pendiente / confirmando / confirmado / error / conflicto**,
revisión confirmada y candidato. La copia local indica memoria/escribiendo/durable/error.
`stage` conserva el ID y la base; no se envía hasta `complete` de IndexedDB. El
recibo debe coincidir en operación, revisión, base, secuencia y hash. Perder la
respuesta no demuestra rollback: el mismo candidato inspecciona su recibo antes
de reintentar. CAS impide sustituir una cabeza de otro dispositivo.

Las nuevas mutaciones se bloquean durante un candidato. Se puede exportar v1 o
paquete pendiente privado, recuperar el paquete del mismo scope, archivar el
candidato al elegir explícitamente servidor y consultar/restaurar revisiones propias
por ID. No se añade una API para enumerar todo el historial. Los IDs de revisiones
se muestran en el panel y conviene conservarlos en la evidencia privada del ensayo.

Los borradores se agrupan durante 200 ms; «protegido» solo tras su TX. Al volver,
su aplicación es explícita y exige cuenta/base/hash/build/zona compatibles. Si no
coinciden, queda exportación/manual; no se reasignan notas. Las últimas teclas o
escrituras sin confirmar pueden perderse. IDB tampoco protege del borrado del sitio,
expulsión o fin de un perfil privado. No es una aplicación offline completa: una
sesión nueva necesita autenticar; abrir el planificador editable requiere consultar
el servidor. La exportación de copias locales propias no necesita abrir las
escrituras ni recibir una revisión remota nueva.

La salida voluntaria con trabajo requiere copia durable y confirmación; no se
envían automáticamente los candidatos recuperados. Las preferencias visuales son
locales a cuenta/variante, no sincronizadas. No se implementa resolución automática
de conflictos ni sincronización en tiempo real.

Gratis no ofrece nuevas fotos: se explica en la interfaz y se reutiliza la política
de derechos **servidor** para impedir inyección/restauración de imágenes nuevas.
Las imágenes ya confirmadas mantienen bytes y referencias; no se eliminan objetos.
Premium positivo y su interfaz de carga privada permanecen fuera de esta entrega.

## Perfil optativo del mismo backend

`trial/planner-runtime.cjs` reutiliza contrato/media/service/policy v1 y la barrera
transaccional de PR41. Acepta el texto sintético introducido en Planner en vez de
exigir el corpus fijo. No es otro backend ni cambia la API/versión del respaldo.
Solo se copia al artefacto privado si se solicita `profile: planner-v1`.

Propuesta de límites para **este ensayo**, sujeta a aprobar el plan:

| Límite | Valor |
| --- | --- |
| Cuentas / vigencia | Los mismos 2 UID / 2 horas |
| Respaldo / sobre HTTP | 256 KiB / 512 KiB |
| RPC por cuenta | 60/minuto, 240/día |
| Operaciones por cuenta | 24/día y 24 acumuladas, **incluido el uso anterior** |
| Reserva acumulada / descarga diaria | 64 MiB / 8 MiB por cuenta |
| Navegador | 120 llamadas de datos por apertura; sin sondeo automático |
| Functions | Node22, us-central1, 512 MiB, CPU gcf_gen1, min0/max1, concurrencia1, 60s |

Son presupuestos de ensayo, no cuotas comerciales nuevas. Se proponen 64 MiB frente
a los 48 de PR41 para conservar sus reservas de negativos/restauración y permitir
una restauración adicional de 17 MiB más los cambios de formularios. Sigue dentro
del máximo de staging ya definido; requiere aprobación del plan, no reinicia uso. Una restauración reserva
conservadoramente hasta 17 MiB según el contrato anterior: puede agotar los 64 MiB
antes que las 24 operaciones. Reintentos idempotentes no reservan otra operación;
fallos/conflictos sí pueden consumir admisión/reserva. Se mantiene el uso existente.

La pausa/cierre participan en las transacciones de datos; no se anuncia una fila
parcial como guardada. Una subida previa puede dejar un objeto huérfano privado;
no se elimina automáticamente. No se conceden derechos Premium ni permisos nuevos.

## Transición histórica desde PR41 y cierre inicial del ensayo

Identidad cerrada inicial aprobada por el propietario, **distinta de PR35**:

- Código `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`.
- Revisión `remotev1-00003-nul`, build `85bb2dbe-bfe0-48d8-8d8a-70054e22465c`.
- Digest `sha256:24d524d93da0935e5b054f4e8d2c22d25003280c8ecf6fe6ed7e6d31083c1a8c`.

El runner nuevo usa la inspección dirigida de siete controles de PR41 y fija esta
identidad para la transición/despliegue inicial. No repite los negativos ni la
auditoría IAM. El preflight consulta únicamente controles y cabezas existentes:
exige PR41 `55c0d8f4-3906-47b4-a88c-2af7368dfef4` cerrada, mismos UID/hashes,
uso válido y capacidad remanente. Informa los contadores restantes por cuenta;
`canStart` exige al menos once operaciones y reserva para diez cambios de 256 KiB
más una restauración de 17 MiB. Si no alcanza, la transición queda bloqueada para
revisión explícita de presupuesto, sin resetear contadores. No exige vaciar cuentas ni recrear controles.

El propietario aprueba la huella `stateHash` observada. Una sola TX relee controles,
uso y cabezas y compara la huella; cambia únicamente ID/vigencia del control y de
sus dos accesos, **manteniéndolos deshabilitados** y conservando campos/uso/
reservas/cabezas. Si cambió cualquier dato observado, se detiene. Cada fase exige
su consentimiento independiente y plan; deploy/rollback exigen además release SHA256.

Es una transición dirigida de una sola generación de ensayo. Si caduca después de
la transición, falla un deploy o la identidad operativa cambia, detenerse y revisar
el estado conservado; no crear otro plan para resetear/reemplazar controles.

## Procedimiento preparado para el ensayo concluido — referencia histórica

La secuencia siguiente se conserva para explicar el plan original, no para
repetir operaciones. El propietario ejecutó el ensayo y su cierre; la evidencia
al final especifica qué se confirmó y qué objetivos de esta secuencia no quedaron
plenamente demostrados. La suite de emuladores ya fue aprobada por el propietario.
No se solicita otra ejecución ni se autoriza activar usuarios generales.

**No reutilizar este procedimiento para reabrir el ensayo.** El runner conserva
la identidad inicial `remotev1-00003-nul` y la transición desde los controles de
PR41. Al concluir PR43 la revisión cerrada era `remotev1-00005-wag` y los controles
pertenecían al trial de PR43. El cierre posterior vigente de PR45 está enlazado
arriba. Las constantes y guardas no se modifican en esta actualización;
cualquier ensayo futuro requiere revisar esas precondiciones y autorización nueva,
sin resetear datos, cuotas o controles para hacerlas coincidir.

1. **Preparar offline** en Cloud Shell, con dependencias web instaladas en Node24
   y backend en Node22. La suite nueva de emuladores usa el CLI raíz con Node24.
   Usar Node24 también al compilar la página; cambiar a Node22 para los runners
   operativos. Copiar solo los dos UID de la configuración privada del
   ensayo anterior a `staging/connected-planner.local.json`. Formato idéntico:
   `{version:1,trialId:"UUID-v4-NUEVO",createdAtMs:...,expiresAtMs:...+7200000,uids:[A,B]}`.
   No subir el archivo, UID, paquetes, tokens ni contraseñas a Git/chat.

   ```sh
   npm run test:connected-planner:emulator
   npm run plan:connected-planner
   npm run build:connected-planner
   ```

   Sin archivo privado, el plan solo explica los requisitos, sin red. Con archivo,
   genera `dist-connected-planner-release/` y plan exacto; la página queda en
   `dist-connected-planner-page/`. Artefactos previos diferentes se conservan y
   bloquean, no se sobrescriben. Revisar plan/hash/release/caducidad e identidades
   dedicadas antes de pedir consentimiento de operaciones. El hash definitivo se
   genera en ese entorno a partir de código/configuración finales; no reutilizar
   los hashes de PR41 ni un plan sintético de tests.

2. **Autorizar preflight de lectura**, Node22, gcloud592, sesión personal del
   operador existente. No runtime impersonation ni claves JSON. Sustituir los
   valores completos revisados; esta es la forma de invocar **cada fase por separado**:

   ```sh
   FULLHOUSE_AUTHORIZE_CONNECTED_PLANNER=fullhouse-staging:preflight \
   FULLHOUSE_APPROVED_CONNECTED_PLAN=HASH_COMPLETO_DEL_PLAN \
   node scripts/connected-planner-ops.cjs --preflight
   ```

   Revisar `stateHash`, cabezas, cierre y capacidad. No continuar con resultado
   incierto o metadata denegada. Este paso no prueba bytes de las revisiones: la
   lectura posterior por cuenta verificará hash y compatibilidad antes de editar.

3. **Autorizar transición deshabilitada**: misma forma con acción `transition` y
   `--transition`, añadiendo `FULLHOUSE_APPROVED_CONNECTED_STATE=STATE_HASH_COMPLETO`.
   Luego **autorizar deploy** con acción `deploy`/`--deploy` y
   `FULLHOUSE_APPROVED_CONNECTED_RELEASE=RELEASE_HASH_COMPLETO`. Conserva builder,
   runtime, repo y fuentes dedicados; no solicita cambios IAM. Requiere siete
   comprobaciones posteriores. Sin reintento, eliminación o rollback automático.

4. **Autorizar publicación de la página aislada**: reconstruir Staging normal y
   copiar el directorio conectado a una subruta. Su raíz sigue siendo el acceso
   local habitual. No copiar otros laboratorios o la configuración privada:

   ```sh
   npm run build:staging
   cp -R dist-connected-planner-page dist-staging/connected-planner
   npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
   ```

   La ruta de ensayo es `https://fullhouse-staging.web.app/connected-planner/`.
   No abrir sin autorización de Auth/App Check/lectura. Copiar únicamente el JSON
   satisfactorio del `deploy` o `inspect` de este mismo plan (incluye planHash,
   releaseHash, trialId, siete controles y endpoint oficial). Introducir ese
   informe, plan y clave pública Enterprise, confirmar y acceder. Los dominios ya aprobados se reutilizan.
   No hay cuentas nuevas ni tokens debug.

5. **Autorizar `open-read`** y comprobar A lee su revisión previa íntegra; B sigue
   bloqueada por diseño. Autorizar después `open-write` para A/B. Verificar `inspect`
   con su consentimiento independiente si cambió el despliegue. Cada acción utiliza
   `FULLHOUSE_AUTHORIZE_CONNECTED_PLANNER=fullhouse-staging:ACCIÓN`, plan exacto y
   `node scripts/connected-planner-ops.cjs --ACCIÓN`.

6. **Ensayo de interfaz**, sin importar datos: conservar IDs/hashes actuales;
   crear/editar una meta, rutina sin registros y evento; registrar progreso/nota.
   Esperar confirmado entre acciones. Cerrar/reabrir A y comprobar continuidad;
   repetir lo mínimo con B sin ver datos de A. Dos navegadores de A sobre la misma
   base: guardar uno, obtener conflicto en el otro, exportar candidato y elegir
   servidor explícitamente. Con red bloqueada: candidato durable/exportable, recarga,
   mismo ID y recibo antes de retry. Recuperar un borrador de formulario. Restaurar
   una revisión propia como **nueva**, comprobar la posterior aún consultable y
   verificar huellas. No exceder capacidad ni interpretar rechazo como guardado.
   Nada en este paso autoriza prueba Premium ni cuentas adicionales.

7. **Autorizar pausa y cierre**, `pause` / `close`. Verificar lectura permitida en
   pausa y guardado rechazado; tras cierre se rechazan datos/recibos. Conservar
   candidatos, borradores, revisiones y uso. Ambas fases siguen disponibles tras
   caducidad aun con función incierta; no dependen de un contenedor sano.

8. **Autorizar rollback** cerrado con acción `rollback`, plan exacto y
   `FULLHOUSE_APPROVED_CONNECTED_RELEASE=1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`.
   Requiere controles cerrados y release de ensayo verificada. `--verify-closed`
   confirma siete controles con consentimiento propio; conservar los **nuevos**
   revisión/build/digest, no esperar los IDs anteriores a este deploy. Retirar la
   página reconstruyendo/publicando Staging normal sin copiar la subruta y comprobar
   el index normal en la URL antigua. Requiere autorización Hosting aparte.

Cada invocación vuelve a verificar SDK/proyecto/entorno y plan. Ante acuse de deploy
incierto no repetir: inspeccionar. No retirar IAM, objetos, datos, cuentas, cuotas,
reservas o controles como parte del cierre. El procedimiento no cambia Pages.

## Costes y aceptación comercial

Se reutilizan servicios existentes; no hay nuevos recursos o IAM. Hay costes
potenciales de compilación, imágenes de Artifact Registry, invocaciones, TX y
revisiones/descargas Storage, más tokens Enterprise. Límites y ventana reducen
uso, pero no son un techo monetario ni sustituyen las alertas del presupuesto
aprobado (~100 MXN/mes). No se estima ahorro o latencia sin medición real de esta
variante. Retención y huérfanos siguen consumiendo almacenamiento después del cierre.

Pendientes registrados al concluir PR43: cerrar las lagunas de evidencia real descritas abajo
(restauración exacta, candidato/acuse y denegaciones UI tras pausa/cierre),
Premium positivo/carga privada, tercer UID fuera de allowlist real (solo sintético),
triage de los **16 avisos moderados raíz**, cuotas de producto/abuso, privacidad,
retención/borrado, suscripciones y soporte. Firefox, WebKit y teléfonos físicos
no probados. Chromium móvil es viewport de escritorio. No se declara resuelto
BUG05 ni completadas las seis pruebas TODO históricas.

Actualización posterior PR45: Premium, tercer UID real, restore exacto,
recuperación guiada y negativas UI se comprobaron con evidencia nueva del
propietario; el acuse se descartó deliberadamente tras commit verificado.
La revisión selectiva dejó13 moderados dev y pin temporal tar. Los requisitos
comerciales generales siguen pendientes, como detalla la guía Premium enlazada.

## Evidencia local y sintética anterior de Codex

Checkpoint de implementación conservado en `a26f655`; el ajuste final difiere
App Check hasta una llamada de datos autorizada y se revalidó en Chromium. Codex ejecutó 13/13 casos nuevos en Node24
y los mismos 13/13 en Node22, 270 regresiones afectadas, subconjunto final35/35 y
11/11 del helper de credenciales. Chromium nuevo pasó en tres perfiles y cinco
paletas; regresiones 3B y 3B.2 con Auth emulado también pasaron. La suite nueva de
Auth/Firestore/Storage quedó bloqueada antes de ejecutar tres casos por descarga
del JAR. Ese intento no ejecutó casos ni produjo aprobaciones de Codex.

Las pruebas locales/sintéticas de Codex y su intento de emuladores se conservan
en `tests/README.md`. El bloqueo de descarga fue el resultado de Codex en esa
preparación; el propietario aprobó después los tres casos en Cloud Shell.
Los resultados reales de PR35/37/39/41 permanecen en sus informes originales y
no se repitieron. El ensayo real siguiente tiene autoría y límites propios.


## Ensayo real de PR43 — evidencia proporcionada por el propietario

Esta sección registra el informe del propietario sobre el commit funcional
`2a13b5b430e36085a8c8650cc01434086eed1310`. **Codex no ejecutó ni volvió a
comprobar estas operaciones.** No se incorporan credenciales, UID, respaldos o
paquetes de recuperación privados. No se infieren versiones o métricas no aportadas.

### Emuladores, preparación y despliegue

- Emuladores en Cloud Shell: **3/3 aprobados**, Node **24.22.1**, salida **0**.
  Evidencia separada del intento local bloqueado de Codex y de Firebase real.
- Preflight satisfactorio: **`canStart: true`**, cuentas cerradas y uso/revisiones
  anteriores conservados. No se exige vaciar las cuentas para explicar el resultado.
- Transición de controles deshabilitados confirmada, sin reiniciar cuotas ni
  eliminar datos.

| Identidad del ensayo | Valor proporcionado |
| --- | --- |
| Trial ID | `2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f` |
| Plan hash | `154ea3d5ed351e50746cc3337d851ad082b90033a4449c575d0c8d37295c1c4b` |
| Release de ensayo | `fe05da2bb9f43c95710a970e1dcd1b3b6c25333849c43c52e07f4096141b4f44` |
| Revisión | `remotev1-00004-fus` |
| Build | `38a62080-4284-426d-83af-51c3aa1765fc` |
| Digest | `sha256:8b1b24c376cef8dc937b000e699c1879c327dc5d557ed8ce97bdf148e14f40fd` |
| Despliegue | **7/7 verificado** |

### Resultados funcionales y alcance real de la evidencia

| Comprobación informada | Clasificación |
| --- | --- |
| Apertura inicial de lectura: A recibió su revisión anterior de PR41, B bloqueada | Confirmado por el propietario |
| Apertura de escrituras para ambas cuentas | Confirmado por el propietario |
| Guardados desde el Planner real con huella verificada; datos independientes A/B | Confirmado por el propietario; no se aportó un valor de hash para reproducir aquí |
| A2 cargó explícitamente servidor y la UI indicó conservar la copia de recuperación del candidato anterior | Confirmado como acción y mensaje de interfaz; no se extrapola a verificación independiente por hash de la copia |
| Recuperación de un borrador después de recargar | Confirmada por el propietario |
| Consulta y exportación de una revisión posterior | Realizadas, según el propietario |
| Restauración que pareció recuperar el contenido anterior | **Observación parcial**: sin certeza plena, igualdad exacta de huellas ni restauración integral demostradas |
| Supervivencia del candidato al recargar durante desconexión | **Observación parcial**: no acredita identidad estable del candidato ni pérdida real de acuse |

Últimas revisiones **observadas**, no una prueba de que fueran cabezas simultáneas
ni de cómo se originó cada una:

| Sesión | Revisión observada |
| --- | --- |
| A1 | `39906109-a1b7-47a1-8b0b-25199740a696` |
| A2 | `63784ced-5aa6-4e3a-b039-e9e2357a4e4a` |
| B | `9cc4b308-2368-4064-8e61-3aa27a978e5f` |

No se convierten estas observaciones en demostraciones de conflicto CAS,
idempotencia o recuperación por recibo desde esta interfaz. Su cobertura local,
simulada y de emuladores se conserva por separado. PR41 sí tiene su propia
evidencia real de recibos/restauración/huellas, pero no completa automáticamente
las lagunas del nuevo ensayo del Planner.

### Cierre operativo comunicado

- Reanudación de escrituras confirmada.
- **`pause-confirmed` y `close-confirmed`**: accesos de ambas cuentas finalmente
  deshabilitados, escrituras deshabilitadas y uso conservado. **No hay evidencia
  explícita suficiente del rechazo desde la interfaz después de pausa/cierre.**
  Confirmar controles no demuestra por sí solo esas denegaciones de la UI.
- **`rollback-verified` y `closed-release-verified`, 7/7 cada uno**, hacia el código
  cerrado `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`.
  Nueva revisión **`remotev1-00005-wag`**, build
  **`aadeaa64-196a-42e4-82e1-bc3c72a2919d`**, digest
  **`sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612`**.
- Hosting habitual de Staging restaurado con **13 archivos**, sin la página
  temporal conectada. Retirada comprobada por el propietario con **curl/cmp**:
  «Página de ensayo retirada correctamente».
- Autorizaciones temporales retiradas de Cloud Shell. No se infiere de ello
  una modificación de roles IAM.

El ensayo concluyó y quedó cerrado; no es una certificación completa de beta.
Al concluir PR43 permanecían pendientes las observaciones parciales y las denegaciones UI citadas,
**Premium positivo**, **tercer UID real fuera de allowlist** (solo sintético),
revisión precomercial de **16 avisos moderados raíz**, privacidad, cuotas/abuso,
retención/borrado, suscripciones y soporte. BUG05 y los **seis TODO históricos**
no se declaran resueltos. Esta actualización no modifica el plan, los hashes
funcionales ensayados ni las guardas para volver a operar: solo registra evidencia.
PR45 aporta después las comprobaciones puntuales descritas al inicio de esta guía;
no sustituye ni completa retroactivamente las observaciones originales de PR43.
