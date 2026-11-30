# Ensayo de Auth y App Check válidos con remoteV1 cerrado — issue #38

Base `bd00f105c0609b646fee407dbe2c9a0377e6f3c0` (PR37 fusionada). **PR39: ensayo
real completado y página temporal retirada, según confirmación del propietario
del 30 de noviembre de 2026**, con alcance de backend cerrado. Evidencia abajo.
Codex no utilizó credenciales ni realizó solicitudes reales. Esta actualización
solo registra resultados; no repite pruebas, auditorías, compilaciones o despliegues.
No se activa guardado ni se concede una nueva autorización de ensayo.

## Implementación y límites

- `trial/`: página de ensayo independiente, sin Planner ni APIs save/restore.
  Usa el SDK Web ya fijado y el validador de configuración/errores de `auth/`.
  No reutiliza `connectFirebase`, porque su persistencia de sesión no corresponde
  a este ensayo: `initializeAuth` recibe **inMemoryPersistence desde el inicio**.
- App Check: **ReCaptchaEnterpriseProvider** real; no CustomProvider, debug,
  emulador ni tokens copiados del operador. `getToken` obtiene el token del SDK;
  no se ofrece ningún campo para pegar JWT. Auto-refresh App Check desactivado.
- El SDK fijado escribe normalmente tokens App Check en IndexedDB. Antes de
  inicializarlo, esta página deshabilita el acceso a IndexedDB **solo en su ventana**;
  falla si no puede hacerlo. No abre, limpia ni modifica bases existentes. Los
  tokens Auth/App Check solo permanecen en memoria del SDK/flujo; signOut y
  deleteApp al terminar, inputs vacíos e informe sin UID, correo, contraseña o JWT.
  No se garantiza borrado físico de RAM, ausencia de extensiones maliciosas ni
  control de cookies/almacenamiento internos de Google reCAPTCHA. Usar un perfil
  nuevo, sin extensiones, y cerrarlo al finalizar; no grabar DevTools, HAR o consola.
- `probe-remote-staging-valid.cjs`: plan offline por defecto. Las únicas rutas de
  red CLI son observaciones de lectura autorizadas antes/después, reutilizando
  `metadata` del runner PR37 (solo se exportó esa utilidad; no ejecuta sus casos).
  Ese export cambia el hash de un nuevo plan PR37; su ensayo anterior y hash son
  evidencia histórica del commit probado, no una autorización para volver a correrlo.
  Comprueba los mismos diez controles de cierre/identidad/revisión/capacidad,
  con tres GET antes y tres después; no descarga ZIP ni audita IAM/build/AR otra vez.
- El preflight público vincula plan SHA-256, UUID de ensayo, destino observado,
  fingerprint de configuración y validez de **15 minutos**. La página exige ese
  ticket, el hash exacto del artefacto y consentimiento explícito. Cloud Shell
  valida luego el informe y el fingerprint posterior antes de declarar el ensayo.
  Son archivos de evidencia de un operador de confianza, **no certificados
  firmados ni atestación del navegador**; modificarlos invalida la evidencia.
  La ventana entre observaciones no es una transacción ni detecta todo cambio
  transitorio. No sustituye revisión de código ni controles de persistencia.

El bundle queda en `dist-auth-trial/`, ignorado por Git. Los builds ordinarios
de staging y GitHub Pages **no lo incluyen**. No se han modificado `app.tsx`,
`app.js`, backend, settings, cliente remoto, reglas, dependencias ni workflows.
La release desplegada conserva su SHA-256 aprobado
`1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`.
`remoteEnabled:false`, `FULLHOUSE_REMOTE_STAGING_ENABLED=0`, UIDs vacíos,
cliente remoto deshabilitado y `appCheckSiteKey:null` del cliente permanecen intactos.
La site key se introduce únicamente en la página aislada, no activa el cliente.

## Plan fijo y significado de cada resultado

Cinco POST, en orden, al destino observado del mismo servicio `remoteV1`, con
`{"data":{"method":"read","input":{"revisionId":null}}}`. Solo esos headers
de credenciales de ensayo; `credentials:omit`, sin redirecciones, sin reintentos,
10 s por POST, respuesta máxima 8 KiB. Se detiene en el primer resultado inesperado,
cambio de sesión o vencimiento. No permite URL, método o payload libres.
Los SDK de Auth/reCAPTCHA/App Check tienen su propio protocolo y posibles
reintentos internos; el límite de cinco se refiere exclusivamente al endpoint.

| Caso | HTTP / RPC esperado | Evidencia y límite |
| --- | --- | --- |
| Auth válido + App Check válido | 503 / UNAVAILABLE | SDK acepta ambos y llega a la guardia cerrada; no es lectura o guardado exitoso |
| Auth deliberadamente inválido + App Check válido | 401 / UNAUTHENTICATED | Rechazo de Auth aislado de App Check |
| Auth válido + App Check ausente | 401 / UNAUTHENTICATED | Exigencia de App Check para el callable |
| Auth válido + App Check deliberadamente inválido | 401 / UNAUTHENTICATED | Rechazo de App Check aislado de Auth |
| Auth ausente + App Check válido | **503 / UNAVAILABLE** | Cierre anterior a identity; **no demuestra exigencia independiente de Auth ausente** |

El SDK Auth emite credenciales email/password para el UID ficticio esperado y
correo verificado. Se comprueban localmente issuer, audience, sujeto y vigencia
de los JWT, sin imprimirlos. App Check exige la app oficial, issuer de su número
de proyecto y audience del proyecto (número adicional de ese mismo proyecto
permitido). Esto es comprobación de claims, **no verificación criptográfica local**.
La emisión real por el proveedor y aceptación/rechazo del SDK desplegado son
evidencias diferentes, comprobadas dentro del alcance del ensayo del propietario
registrado abajo; las comprobaciones locales de claims no sustituyen esa evidencia.

El resultado final `closed-auth-appcheck-confirmed` requiere los cinco resultados
y metadata posterior igual a la anterior. HTTP no demuestra ausencia de escrituras,
aislamiento entre UID, autorización de datos, correo verificado en el handler
abierto, ni recuperación/restauración. El backend cerrado puede ocultar validadores
internos; las pruebas sintéticas/código previas son evidencia separada.

## Autorizaciones y configuración del ensayo (referencia)

El propietario confirmó Fraud Defense (antes reCAPTCHA Enterprise) configurado,
ambos dominios de staging autorizados y reutilización de una cuenta de ensayo.
Los pasos siguientes conservan el procedimiento del ensayo ya completado;
**no deben repetirse por esta actualización documental**. Para otro ensayo,
solicitar autorización independiente
para: (1) configuración/proveedor o cuenta si faltan; (2) publicación temporal
de la página en Hosting staging; (3) ensayo de emisión y cinco POST/seis GET.
No concede permiso para Functions, IAM, reglas, allowlist, datos ni activación.

1. Firebase Console → proyecto **fullhouse-staging**, app Web
   `1:664973716762:web:c8407ddc2d0dc3ef8090a3`. Revisar App Check → app Web →
   **Fraud Defense/reCAPTCHA Enterprise**. Configuración confirmada por el
   propietario para este ensayo; Codex no realizó una inspección independiente.
2. Si ya existe: copiar únicamente la **site key pública** correspondiente.
   Verificar en Google Cloud reCAPTCHA que sea clave Web basada en puntuación,
   del proyecto correcto, con los dominios exactos `fullhouse-staging.web.app`
   y `fullhouse-staging.firebaseapp.com` (sin protocolo ni rutas). Si falta
   registro, dominio o proveedor: detenerse y autorizar ese cambio explícitamente.
   No añadir localhost, dominios wildcard, claves secretas, debug tokens ni
   modificar la protección del backend. No activar otros servicios de App Check.
3. Auth → Email/Password y dominios autorizados del staging. Con autorización,
   crear/usar **una cuenta ficticia controlada**, con buzón de ensayo del dueño;
   completar verificación de correo usando la interfaz existente y cerrar sesión.
   Conservar UID desde Auth Console; no usar cuenta de cliente, custom token ni
   marcar verificado mediante un bypass. La página de ensayo no registra cuentas
   ni envía correos. No colocar contraseñas/JWT en Cloud Shell, archivos o chat.
4. Costes: emisión de reCAPTCHA Enterprise/App Check, acceso de Auth, Hosting,
   invocaciones/cold starts/logs de la función cerrada y lectura de metadata.
   Cinco POST pueden causar consumo aunque respondan 401/503. Revisar cuota/precio
   de evaluación y facturación existentes antes de autorizar. No se promete coste
   cero ni límite financiero; no se amplían servicios o planes en esta entrega.

Referencias oficiales para revisión del propietario:
[proveedor Enterprise](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider),
[callable/App Check](https://firebase.google.com/docs/app-check/cloud-functions),
[persistencia Auth](https://firebase.google.com/docs/auth/web/auth-state-persistence),
[precios reCAPTCHA](https://cloud.google.com/recaptcha/pricing).
La documentación web de Firebase respondió 403 desde este entorno; la adaptación
se contrastó con el SDK fijado instalado (proveedor, caché y verificador Admin),
no con una consulta exitosa de configuración/precios del proyecto real.

## Procedimiento reproducible (referencia del ensayo completado)

**No repetir estos comandos por esta actualización.** Se conservan para revisión
y reproducción futura con autorización nueva; no volver a publicar la página
retirada ni renovar el ensayo automáticamente.

### Preparación local sin servicios reales

Desde la rama/commit aprobado, en Cloud Shell. `nvm use` puede fallar tras reinicio;
instalar las versiones si hace falta. Las instalaciones no ejecutan el ensayo.

```sh
cd ~/fullhouse
git fetch origin
git switch test/commercial-valid-auth-appcheck
git pull --ff-only
nvm install 24.22.1
nvm use 24.22.1
npm ci
npm run test:remote-staging:valid
npm run probe:remote-staging:valid -- --plan
```

Revisar `planHash` y los cinco casos; conservar el hash **literal** aprobado.
Hash de esta implementación:
`60a02a100cf4f029b19a2502515fc44a18abb1dba841d7cb6dce53bc5d5fb010`.
No copiar automáticamente un hash recién calculado a una autorización. Si cambia
el código, regenerar y revisar el plan. El plan no contacta gcloud ni servicios.
Reutiliza el archivo ignorado `staging/firebase-config.local.json` oficial
(`{"firebase":{...}}`), nunca credenciales privadas. Si falta, preparar solo esa
configuración Web pública conforme a [Auth staging](COMMERCIAL_AUTH_STAGING.md).

```sh
npm run build:auth-trial
```

El builder rehúsa sobrescribir un `dist-auth-trial/` existente; conservarlo o
retirarlo explícitamente tras revisión antes de reconstruir. Verificar que su
`trial-config.js` contiene solo configuración pública y el mismo hash del plan.

### Publicar la página, solo con autorización específica

No existe publicación automática. Necesita servirse bajo un origen ya admitido;
file://, localhost y los dominios de preview no están autorizados. Si se aprueba
publicación temporal en staging, conservar el canal/release de Hosting anterior
para reversión. Este comando republica el sitio staging completo: revisar primero
el build normal y sus recursos; no usarlo si hay cambios públicos ajenos pendientes.

```sh
npm run build:staging
mkdir dist-staging/auth-trial
cp dist-auth-trial/index.html dist-auth-trial/trial.js dist-auth-trial/trial-config.js dist-staging/auth-trial/
npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
```

**Codex no ejecutó estos comandos.** El propietario confirmó la publicación
temporal y posterior reconstrucción/publicación normal, detalladas abajo.
Una reproducción futura autorizaría únicamente Hosting, sin actualizar Functions
ni configuración del cliente remoto. La página de ensayo sería pública, pero sin
secretos ni ejecución automática; requiere autorización antes de usarla. URL histórica:
`https://fullhouse-staging.web.app/auth-trial/index.html`.

### Ensayo real, solo con autorización independiente y hash revisado

Cloud Shell con gcloud 592.0.0, cuenta operadora ya autorizada y proyecto activo
correcto. No requiere nuevos roles, impersonación, claves JSON o Firebase tokens.
Si no hay sesión de operador, autenticar personalmente mediante el flujo normal;
no enviarla al navegador. Usar Node22 para observaciones, no para instalar raíz.

```sh
nvm install 22.23.5
nvm use 22.23.5
export FULLHOUSE_AUTHORIZE_VALID_PROBE=fullhouse-staging
export FULLHOUSE_APPROVED_VALID_PLAN=PEGAR_EL_SHA256_LITERAL_REVISADO
TRIAL_RUN_ID=$(node -p "require('node:crypto').randomUUID()")
env -u GOOGLE_APPLICATION_CREDENTIALS node scripts/probe-remote-staging-valid.cjs --before "$TRIAL_RUN_ID" > /tmp/fullhouse-auth-before.json
cat /tmp/fullhouse-auth-before.json
```

Continuar solo con código 0 y `status:preflight-verified`, diez checks verificados.
Abrir un perfil de navegador limpio en la URL anterior. Pegar **el preflight público**
de `/tmp/fullhouse-auth-before.json` (nunca un token), hash aprobado, site key pública,
UID ficticio, correo y contraseña en el formulario. Confirmar consentimiento y
ejecutar una sola vez. No usar la sesión del planificador ni introducir datos de uso.
La página comprueba que el hash coincide con su bundle, que el ticket está vigente,
y hace los cinco POST. Detenerse ante cualquier discrepancia; no reintentar.

Descargar el informe seguro y subirlo a Cloud Shell (sin exportar HAR/DevTools).
Realizar el postflight **dentro de los 15 minutos desde preflight**:

```sh
env -u GOOGLE_APPLICATION_CREDENTIALS node scripts/probe-remote-staging-valid.cjs --after /tmp/fullhouse-closed-auth-report.json
unset FULLHOUSE_AUTHORIZE_VALID_PROBE FULLHOUSE_APPROVED_VALID_PLAN
```

La ruta del archivo debe coincidir con la elegida al subirlo. Éxito únicamente con
`closed-auth-appcheck-confirmed`, `unchanged:true`, cinco casos y diez controles
posteriores correctos. Compartir solo informe seguro, commit, versiones y hash.
Vencimiento, fallo de red o error de emisión no autorizan renovar el ticket ni
repetir solicitudes automáticamente; revisar y acordar una nueva ejecución.
Si falla antes del informe, conservar el Run ID y comunicar la etapa alcanzada,
sin credenciales. Nunca convertir un 503 en éxito de almacenamiento.

## Limpieza y reversión

Cerrar la pestaña/perfil; signOut/deleteApp se intentan siempre, incluso en fallos.
Una recarga empieza sin sesión de este harness. No borrar datos existentes del
origen para limpiar la prueba. El propietario puede deshabilitar o eliminar
**solo la cuenta ficticia identificada**, con autorización separada, tras revisar
la evidencia; no hay borrado automático. Revocar refresh tokens de esa cuenta
es una opción manual si hay duda; un ID token ya emitido puede vivir hasta vencer.
Sin datos de planificación introducidos, no se genera migración ni recibo de datos
por esta operación autorizada; la evidencia HTTP no certifica por sí sola ausencia
de escrituras. No limpiar Firestore/Storage como parte de esta entrega.

Para retirar la página, autorizar Hosting aparte: reconstruir el staging normal
(`npm run build:staging`, que excluye trial) y publicar solo Hosting, o restaurar
la release de Hosting anterior. Confirmar que el path ya no sirve el harness.
No revertir Functions ni desactivar controles de Auth/App Check.

## Pruebas locales anteriores ejecutadas por Codex

| Verificación ejecutada por Codex | Resultado |
| --- | --- |
| Suite enfocada `test:remote-staging:valid`, Node24.22.1 | 11/11 aprobadas, cero fallos/omitidas/TODO |
| Misma suite con Node22.23.5 | 11/11 aprobadas, cero fallos/omitidas/TODO; no 22 casos distintos |
| Chromium con SDK Web real e interceptación total | Dos viewports: 1280 y 390 px; cinco POST y un exchange **simulados** por viewport, sin errores JS, memoria/recarga y teclado comprobados |
| Build de página | Esbuild, configuración Web pública sintética, archivos separados de staging; sin despliegue |
| Plan offline | Determinista con sockets/fetch/CLI prohibidos; sin credenciales |
| `npm run check:auth`, sintaxis de módulos nuevos, diff de archivos protegidos | Aprobados; sin cambios de código público/configuración/lockfiles |

Las pruebas usan JWT y respuestas fabricados, **no credenciales ni App Check real**.
El browser test inicialmente necesitó completar sus fixtures de `accounts:lookup`
y render de Enterprise; detectó además un exchange innecesario al forzar refresh
de Auth después de activar App Check. Se reutiliza ahora el ID token recién emitido
al iniciar sesión (el SDK lo renueva si hace falta), manteniendo checks de vigencia.
No se eliminaron escenarios ni se rebajaron expectativas para aprobar.
Chromium desktop con viewport de 390 px **no es un Android/iPhone físico**.
Firefox, WebKit y dispositivos físicos no se probaron. La prueba opcional de
navegador requiere Playwright ya disponible y Chromium; no añade dependencias:
`npm run test:remote-staging:valid:browser`.

Estas ejecuciones locales no equivalen a Firebase emulado ni ensayo operativo.
Sus resultados se conservan y no se repiten en esta actualización. Los seis TODO previos y el BUG-05 público
no se declaran resueltos. Los **16 avisos moderados raíz** (cero reportados en
backend por el propietario) siguen pendientes de revisión precomercial separada;
no se actualizan dependencias ni se ejecuta npm audit.

## Ensayo real confirmado por el propietario — 30 de noviembre de 2026

Evidencia proporcionada por el propietario desde Cloud Shell y el navegador para
**PR39**, no una ejecución realizada o repetida por Codex:

- Commit probado: `93e09f3525b21c4fdfccd59cd1270bd809aa52da`.
- Node **24.22.1** para compilación/pruebas locales; Node **22.23.5** para
  observaciones remotas. Locales **11/11 aprobadas, cero fallos**.
- Compilaciones `auth-trial` y staging correctas; plan offline verificado.
- Hash del plan:
  `60a02a100cf4f029b19a2502515fc44a18abb1dba841d7cb6dce53bc5d5fb010`.
- Fraud Defense (antes reCAPTCHA Enterprise) ya configurado; los dos dominios
  staging autorizados. Se reutilizó **una de las dos cuentas de ensayo existentes**.
- Run ID: `89fd220c-d645-432f-9813-d5b06b536e0c`.
- Preflight **`preflight-verified`**; postflight **`closed-auth-appcheck-confirmed`**.
- **Diez controles previos y diez posteriores verificados**, seis consultas de
  metadata con HTTP **200**, **`unchanged:true`**.

| Caso real | HTTP | RPC | expected |
| --- | --- | --- | --- |
| valid-both | 503 | UNAVAILABLE | true |
| invalid-auth-valid-app | 401 | UNAUTHENTICATED | true |
| valid-auth-missing-app | 401 | UNAUTHENTICATED | true |
| valid-auth-invalid-app | 401 | UNAUTHENTICATED | true |
| missing-auth-valid-app | 503 | UNAVAILABLE | true |

Se conservaron **`remoteEnabled:false`**, **`clientEnabled:false`** y
**`userActivationAuthorized:false`**. No se añaden credenciales, UID, correos,
logs o valores de entorno no proporcionados.

### Publicación y retirada confirmadas por el propietario

- Publicación temporal de Hosting correcta: **16 archivos**.
- Reconstrucción/publicación normal de staging correcta: **13 archivos**;
  sin directorio `auth-trial` en la compilación normal.
- Comprobación con **curl y cmp**: la antigua URL del ensayo devuelve el
  `index.html` habitual. **Página de ensayo retirada correctamente**; no se
  interpreta ese fallback de Hosting como una página de ensayo todavía disponible.
- Variables temporales de autorización eliminadas. **Las dos cuentas existentes
  se conservan** para la siguiente etapa; no se ha solicitado eliminarlas.

### Alcance aprobado y pendientes

Este ensayo acredita los cinco resultados esperados con credenciales reales
en el servicio cerrado, la estabilidad observada de metadata y la retirada
comunicada. **No demuestra autorización de datos, aislamiento remoto entre
cuentas, ausencia de escrituras a partir de HTTP, exigencia independiente de
Auth ausente, guardado ni restauración.** El 503 de `missing-auth-valid-app`
sigue explicado por el cierre anterior a la validación interna de identidad.

**PR39 lista para fusionarse con este alcance**, sujeta a revisión del propietario;
no autoriza activación, nuevas solicitudes, merge o despliegue por Codex. Esta
actualización solo revisa documentación/diff, sin nuevas pruebas locales/remotas,
auditorías, compilaciones, despliegues ni cambios de código/configuración.
La revisión precomercial de **16 avisos moderados raíz** permanece pendiente.

Siguiente etapa, con autorización y cambios revisables independientes: habilitación
limitada exclusivamente a **las dos cuentas de ensayo existentes**, comprobando
guardado, lectura, aislamiento, CAS/concurrencia y restauración. El planificador
público continuará desconectado hasta superar esas comprobaciones; esta entrega
no activa el backend, allowlist, controles de datos ni cliente remoto.
