# Planner v1 conectado · issue #42

Base `92a464678dd38bb7f1910d310df5c9809a3d917e`, PR41 fusionada. Variante
optativa para las dos cuentas de ensayo existentes. **Sin activación, solicitudes
reales, despliegue, cambio de IAM/reglas o importación de datos en esta entrega.**
Pages, la compilación habitual de Staging y `app.tsx`/`app.js` siguen locales.
No se incorpora el motor histórico experimental v2.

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

## Transición desde PR41 y cierre conocido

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

## Procedimiento posterior — NO ejecutado por esta PR

Primero revisar/fusionar la entrega y completar la suite nueva de emuladores.
No autoriza activar usuarios generales. Usar únicamente las dos cuentas existentes
y datos sintéticos nuevos; los datos de PR41 permanecen y se leen como base.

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

Pendientes antes de beta: integración real en Staging todavía no ejecutada,
Premium positivo/carga privada, tercer UID fuera de allowlist real (solo sintético),
triage de los **16 avisos moderados raíz**, cuotas de producto/abuso, privacidad,
retención/borrado, suscripciones y soporte. Firefox, WebKit y teléfonos físicos
no probados. Chromium móvil es viewport de escritorio. No se declara resuelto
BUG05 ni completadas las seis pruebas TODO históricas.

## Evidencia de esta entrega

Checkpoint de implementación conservado en `a26f655`; el ajuste final difiere
App Check hasta una llamada de datos autorizada y se revalidó en Chromium. Codex ejecutó 13/13 casos nuevos en Node24
y los mismos 13/13 en Node22, 270 regresiones afectadas, subconjunto final35/35 y
11/11 del helper de credenciales. Chromium nuevo pasó en tres perfiles y cinco
paletas; regresiones 3B y 3B.2 con Auth emulado también pasaron. La suite nueva de
Auth/Firestore/Storage quedó bloqueada antes de ejecutar tres casos por descarga
del JAR. No se considera aprobada.

Las pruebas locales/sintéticas de Codex y el intento de emuladores se detallan
en `tests/README.md`. Los resultados reales de PR35/37/39/41 permanecen atribuidos
al propietario en sus informes originales; no certifican esta variante nueva y
no se repitieron. No se han ejecutado los pasos operativos anteriores.
