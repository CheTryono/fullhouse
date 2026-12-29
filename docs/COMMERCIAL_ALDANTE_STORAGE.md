# Aldante · almacenamiento comercial de Datos

## Alcance y evidencia

PR #90 se fusionó en `0725c96`. Codex reportó 218/218 en Node 22 y 24, TypeScript, Chromium, compilaciones repetibles y Functions cerradas sobre `0bf69798fdbdc2c74610fadf2ec52a53cf8de13b`. El propietario confirmó 1/1 del caso Firestore de vinculación, salida 0 y apagado ordenado. Esa evidencia corresponde a PR #90. FIRST-01, FIN-02 y REN-01 permanecen intactos.

El Planner comercial usa el backend de Datos para respaldos v1, recibos, historial técnico, restauraciones y fotografías privadas. Metas, submetas, rutinas, pasos, calendario, actividades y progreso forman parte del respaldo existente. No se importan automáticamente fuentes locales, de ensayos o de Staging. Las dos sesiones tienen funciones independientes: Datos controla el Planner y Finanzas controla Mi cuenta. Para Datos no se exige tener Premium ni mantener abierta la sesión de Finanzas. El acceso histórico Email/Password sigue disponible en su entorno anterior. La variante comercial usa Google según el candidato de PR #90. Una futura incorporación de Email/Password puede usar un acceso exclusivo para Datos o un proveedor de identidad compartido, previa revisión de vinculación y compatibilidad. No se duplican credenciales automáticamente.

La copia de trabajo conserva la revisión y su huella, la operación en vuelo y el candidato posterior. IndexedDB y Web Locks mantienen el aislamiento por proyecto y UID. Usa «Actualizar desde la nube» para recuperar desde otro dispositivo, o «Reintentar / inspeccionar recibo» si hay trabajo pendiente. Una edición concurrente se concilia explícitamente; no se mezcla trabajo ni cambia el ID enviado. Tras una pérdida de transporte el candidato se conserva. Si el mismo UID aún tiene sesión verificable y una copia confirmada en el dispositivo, puede recuperarla offline; un navegador nuevo necesita red para su primera lectura. No se afirma disponibilidad offline si el SDK necesita renovar la sesión o el navegador bloquea IndexedDB. Un fallo de autenticación no activa el fallback offline.

Paleta, superficies, horario y duración de sueño, unidad de duración y disposición de formularios se pueden transferir de manera explícita en Guardado y recuperación. Primero consultar la revisión; después elegir traerla al dispositivo o confirmar subir la selección local. Una modificación de otro dispositivo exige volver a consultar. Las preferencias locales sobreviven a un error de red; ayudas y otras opciones de dispositivo se mantienen locales. La copia traída se aplica al reabrir el Planner. La revocación de un vínculo o el vencimiento de Premium no retiran fotos, revisiones ni recibos anteriores. Los derechos firmados del UID permiten nuevas fotos dentro de la vigencia; nunca amplían el alcance de lectura.

## Preparación exacta, antes de autorizar el despliegue

Reutilizar el [manifiesto de PR #89](COMMERCIAL_ALDANTE_EXECUTION.md) y la [construcción de Hosting de PR #90](COMMERCIAL_ALDANTE_ACCEPTANCE.md). Tras confirmar el bucket y la cuenta del proyecto de Datos, añadir al manifiesto `storage:{bucket:"<proyecto-de-datos>.firebasestorage.app"}` o el nombre dedicado `<proyecto-de-datos>-planner`, además de `accounts.storage:"aldante-storage@<proyecto-de-datos>.iam.gserviceaccount.com"`. Mantener los controles cerrados y la huella Ed25519 de derechos ya aprobada. La modificación cambia la huella del manifiesto y exige nuevas autorizaciones afectadas. No reutilizar firmas anteriores. Comprobar que el bucket es privado, con acceso uniforme y prevención de acceso público, y que su número de proyecto coincide con Datos.

```sh
umask 077
root="$(mktemp -d)"
node scripts/build-aldante-live.cjs --out "$root/closed"
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_PRIVATE/manifest.json" --role storage
node scripts/build-aldante-live.cjs --out "$root/storage" --authorized-bundle "$ALDANTE_PRIVATE/storage.bundle.json"
node scripts/build-aldante-live-planner.cjs --out "$root/web" --approved-bundle "$ALDANTE_PRIVATE/hosting.bundle.json"
```

Las dos últimas operaciones requieren sus aprobaciones respectivas y solo escriben artefactos locales. Revisar las huellas del resultado y el SHA de las reglas antes de cualquier operación remota. Provisionar la cuenta de servicio `aldante-storage` **solo en Datos**. Necesita Auth de lectura para comprobar revocación, base Firestore de Datos con operaciones de lectura/escritura server-owned y el bucket exacto con lectura de metadata y objetos y creación de objetos. Evitar permisos de borrado o escritura en Finanzas. No monta secretos Stripe. Reutilizar reglas de Firestore con acceso directo denegado (`commercial/live/firestore.rules`) y Storage con acceso directo denegado (`remote/storage.rules`). El bucket se usa por Admin SDK y el runtime verifica su identidad antes de aceptar solicitudes.

Solo tras la aprobación independiente de despliegue, usar la receta de PR #89 con `ALDANTE_ENTRY=aldantePlannerStorageV1`, el artefacto `"$root/storage"`, proyecto de Datos y su runtime dedicado. Comprobar el endpoint primero cerrado. Para el navegador, el ingreso HTTP del endpoint requiere otra autorización; cada llamada sigue validando el origen, Firebase Auth (incluida revocación), App Check, la cuenta admitida y el control de apertura. El cliente solo apunta a `https://us-central1-<proyecto-de-datos>.cloudfunctions.net/aldantePlannerStorageV1`.

## Controles, aceptación y cierre

Crear cada orden administrativa en un JSON privado `{id,action,uid,expected}`, con ID durable propio, UID nulo salvo en `admit` y SHA-256 del estado anterior. Para inicializar, el estado esperado es el SHA-256 de los cuatro bytes `null`. Los siguientes comandos solo preparan el contexto o ejecutan una escritura con una firma distinta para cada transición:

```sh
node scripts/aldante-storage-control.cjs review "$ALDANTE_PRIVATE/manifest.json" "$ALDANTE_PRIVATE/storage-command.json"
node scripts/aldante-storage-control.cjs authorized "$ALDANTE_PRIVATE/manifest.json" \
 "$ALDANTE_PRIVATE/storage-command.json" "$ALDANTE_PRIVATE/storage.approval.json" "$ALDANTE_PRIVATE/owner-public.pem"
```

Preparar y aprobar por separado `initialize`, una orden `admit` por cada UID nuevo de ensayo, `open-read` y `open-write`. El recibo devuelve `stateHash` para el siguiente contexto. Ante pérdida de acuse, reusar el mismo ID y una firma válida para esa misma operación conforme al recibo. Si el estado no coincide, detenerse y reconstruir el alcance contra el estado observado. No abrir admisiones externas. Para cierre, usar `pause` (lectura sigue disponible) o `close` con autorizaciones independientes. Los controles no eliminan datos.

En la aceptación autorizada: verificar que Finanzas no autentica al endpoint, que un UID de Datos ajeno no puede consultar la revisión ni la foto, que se recupera desde un segundo navegador, y que el candidato y la copia de recuperación sobreviven a red interrumpida y dos revisiones concurrentes. Verificar el downgrade y la conservación de fotos y derechos previos; no reutilizar cuentas históricas. Abrir la sesión comercial desde Hosting autorizado solo después de verificar las reglas e identidades de Datos.

## Pruebas reproducibles

```sh
npm ci --ignore-scripts
npm ci --prefix remote --ignore-scripts
node --test tests/aldante-*.test.cjs tests/remote-client.test.cjs tests/async-save.test.cjs tests/private-beta.test.cjs tests/remote-unit.test.cjs
npm run check
npm run check:remote-client
# Playwright y Chromium instalados y accesibles:
node tests/browser/async-save.cjs
# Emuladores de loopback, proyecto demo-fullhouse-remote:
node scripts/test-storage-trial-emulators.cjs --commercial-data
```

La última orden solo selecciona el nuevo contrato de Firestore/Storage con Auth emulado y App Check simulado. Si el SDK reporta error de descarga, ejecutar después con los emuladores disponibles en Cloud Shell; no usar un proyecto conectado como alternativa.
