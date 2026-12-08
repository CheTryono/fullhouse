# Aceptación real de Auth y correos · Fullhouse Staging

Base `d8823c824184a6bc2532940f6dd2a864c8684e84` (PR53 fusionada), rama
`feat/commercial-real-auth-email-acceptance`. Preparación local; **ningún envío,
registro, consulta Firebase real, cambio de plantillas o despliegue ejecutado**.

## Lo que ya sirve y lo que falta comprobar

Se reutilizan `auth/firebase.ts`, `experience.ts`, `staging.ts`, `workspace.ts` y
el constructor habitual. No se cambian SDK, formularios, sesión, borradores o motores.
El único código añadido inspecciona archivos locales y genera un informe sin credenciales.

- El SDK solicita `es`, usa sesión por pestaña, envía verificación/restablecimiento
  con `handleCodeInApp:false` y `url:location.origin+'/'`.
- Esa `url` es la **continuación**, no la URL del controlador. Una URL de acción
  personalizada en Console puede seguir llevándose el enlace a otra página; `false`
  no fuerza por sí solo el controlador nativo.
- El Planner solo se monta para un usuario verificado. El espacio local se identifica
  por proyecto/UID; no lee ni importa automáticamente `fullhouse-v01` o su alias.
- El cliente habitual no carga el adaptador remoto. Sus datos siguen siendo locales
  al perfil/origen del navegador; esta prueba no acredita sincronización entre dispositivos.
- El registro de Fraud Defense y las exigencias Auth/App Check del backend se
  conservan. No se añade depuración, se cambia enforcement ni se repite su ensayo.
  El cliente Auth habitual no constituye una nueva prueba de App Check remoto.

| Evidencia | Qué demuestra |
| --- | --- |
| Solicitud del SDK aceptada | Firebase aceptó procesar la solicitud; no demuestra recepción ni llegada a spam. Recuperación conserva el mensaje genérico contra enumeración. |
| Emuladores | SDK/acciones/cuentas sintéticas; no envían correo. Se reutiliza la evidencia de PR53, sin repetirla. |
| Buzón del propietario | Recepción efectiva, idioma, identidad y enlace, pendientes de esta aceptación real. |

## 1. Inventario manual previo, sin guardar cambios

En Firebase Console seleccionar **fullhouse-staging**, nunca otro proyecto. Revisar:

1. Authentication → Sign-in method: Email/Password y política de contraseña existentes.
   No habilitar proveedores ni cambiar políticas como parte de una inspección.
2. Authentication → Settings → Authorized domains: `fullhouse-staging.web.app` y
   `fullhouse-staging.firebaseapp.com`. Usar **web.app** para todo el recorrido del
   Planner: cambiar de dominio cambia el espacio de almacenamiento local.
3. Authentication → Templates: comprobar el método de envío actual (integrado o
   SMTP, sin consultar secretos) y registrar privadamente idioma, nombre del remitente,
   asunto, cuerpo editable/no editable y **URL base de acción**, para verificación
   y restablecimiento. Sin correos personales, códigos o enlaces de mensajes en GitHub.
4. Controlador nativo esperado: `https://fullhouse-staging.firebaseapp.com/__/auth/action`
   o el equivalente reservado `/__/auth/action` del Hosting del mismo proyecto.
   Una raíz `/`, `auth-trial`, un dominio ajeno o una página de Fullhouse con
   `mode/oobCode` es un controlador personalizado, no esa ruta nativa.
5. **Si es distinto o no puede verificarse, detener la modificación de plantillas.**
   Comunicar solo protocolo/dominio/ruta. Primero explicar el destino actual y los
   tipos de acción que atiende; después pedir aprobación para cualquier cambio.
   No asumir que cambiar una plantilla no afecta otras: el esquema del servicio
   incluye un `sendEmail.callbackUri` compartido. No modificar la acción de cambio
   de dirección ni enviar su correo en esta entrega.

La configuración real de plantillas/controlador no se ha consultado desde Codex.
Las instrucciones históricas que proponían usar la raíz como controlador propio
no son una instrucción para hacerlo ahora; esta aceptación conserva el nativo.

## 2. Plantillas en español, después de autorización del propietario

Usar el proveedor integrado, sin SMTP, DNS, dominio nuevo o servicio de envío.
Su configuración real aún debe inspeccionarse: si aparece SMTP o un proveedor
distinto, no extraer secretos ni cambiarlo automáticamente; revisar la diferencia
antes de pedir autorización.
Antes de editar, conservar los valores anteriores **privadamente** para reversión.

| Campo | Configuración propuesta y límites |
| --- | --- |
| Idioma | Seleccionar Español para revisar/guardar las variantes que ofrezca Console. El SDK ya solicita `es`; verificar el idioma del mensaje recibido, no solo su vista previa. |
| Nombre del remitente | `Fullhouse`. Es un nombre visible, no una nueva dirección de envío. |
| Dirección/remitente y respuesta | Conservar la dirección integrada existente. No inventar un buzón de soporte ni editar el dominio; un Reply-To solo se cambia si el propietario ya dispone de él y lo aprueba. |
| Asunto de verificación | `Confirma tu correo en %APP_NAME%`, equivalente al título aprobado cuando el nombre del proyecto es Fullhouse. |
| Asunto de recuperación | `Recupera el acceso a %APP_NAME%`. |
| Cuerpo de verificación | Mantener la versión nativa española si Console bloquea su edición por protección contra abuso. No intentar forzarla mediante API. Si es editable, usar el texto aprobado, manteniendo las variables y el enlace oficial. |
| Cuerpo de recuperación | En el campo editable, usar el texto siguiente con `%LINK%`; conservar los marcadores existentes que la plantilla admita. |
| URL de acción | Conservar el controlador nativo **previamente inspeccionado**; no sustituirlo por el HTML comercial. |

Texto aprobado para verificación, únicamente en los campos realmente editables:

> Gracias por crear tu cuenta. Confirma tu correo para continuar. El acceso a la
> beta privada también requiere una invitación.
>
> %LINK%
>
> Si no creaste esta cuenta, puedes ignorar este correo.

Texto de recuperación:

> Recibimos una solicitud para cambiar tu contraseña. Utiliza el enlace para elegir
> una nueva.
>
> %LINK%
>
> Si no lo solicitaste, ignora este correo. Tu contraseña no cambiará por recibirlo.

El servicio documenta `%LINK%`, `%APP_NAME%`, `%EMAIL%`, `%DISPLAY_NAME%` y
`%NEW_EMAIL%` (este último para cambios de dirección, fuera del ensayo). Conservar
los marcadores oficiales **aplicables a cada plantilla**, sin sustituir `%LINK%`
por una URL manual ni introducir variables inventadas. `%APP_NAME%` corresponde
al nombre visible del proyecto Google Cloud, no necesariamente al nombre de la app
Web. Si no produce la identidad esperada, registrar la diferencia; un renombrado
del proyecto requiere decisión independiente, no se realiza automáticamente.

`commercial/emails.cjs` contiene propuestas de texto y **vistas HTML ilustrativas**.
Sus botones, logo, tarjetas, fuentes, CSS y `#preview-only` no son plantillas listas
para pegar en Firebase. El esquema API incluye asunto/cuerpo/formato y datos de
remitente, pero eso no implica que Console deje editar todos los campos de todas
las plantillas. Usar solo lo editable; no prometer el diseño exacto ni un botón
personalizado. El tercer modelo, cambio de dirección, permanece únicamente como vista previa.

Referencias: [controlador nativo/personalizado](https://firebase.google.com/docs/auth/custom-email-handler),
[envío y localización del SDK](https://firebase.google.com/docs/auth/web/manage-users),
[esquema oficial de plantillas y callback](https://github.com/googleapis/google-api-nodejs-client/blob/main/discovery/identitytoolkit-v2.json).
Se consultó el esquema público de Google en GitHub. Las páginas firebase.google.com
no fueron accesibles desde este entorno; la editabilidad efectiva debe observarse
en Console antes de cambiar nada.

## 3. Artefacto y publicación: comandos para Cloud Shell

La construcción usa Node24; el runtime remoto Node22 **no se modifica**. En un
checkout limpio de la rama y con `staging/firebase-config.local.json` existente:

```sh
cd ~/fullhouse
git status --short
git fetch origin
git switch feat/commercial-real-auth-email-acceptance
git pull --ff-only origin feat/commercial-real-auth-email-acceptance
nvm install 24.22.1
nvm use 24.22.1
npm ci --ignore-scripts --engine-strict
git check-ignore staging/firebase-config.local.json
npm run check:auth
npm run test:auth
node --test tests/commercial-auth-email.test.cjs
```

Si hay cambios previos, conservarlos antes de cambiar de rama. No usar reset/clean.
El archivo local debe contener únicamente `{ "firebase": { ... } }` con la
configuración Web oficial; nunca credenciales Admin ni `emulatorUrl`. Comparar
privadamente sus seis campos con Project settings → Your apps. La inspección
offline verifica proyecto, dominio, app, bucket, emisor y formato de apiKey;
no demuestra la validez de la apiKey contra Firebase. No subir el archivo local.

`build:staging` reemplaza `dist-staging`. Si hay una compilación anterior útil,
copiarla primero a una carpeta privada distinta; no usarla como respaldo de datos.
Registrar además la **release de Hosting actualmente publicada** desde Console
para poder revertirla: no asumir que es el main actual.

```sh
npm run build:staging
node scripts/check-auth-email-staging.cjs dist-staging > /tmp/fullhouse-auth-email-build.json
cat /tmp/fullhouse-auth-email-build.json
```

Esperado: `project:fullhouse-staging`, 13 archivos, `emulatorConfigured:false`,
`remoteEndpointInArtifact:false`, `repositoryDefaultsClosed:true`.
Guardar `artifactHash`, `hostingConfigHash` y commit aprobados para esta publicación. El informe no
autoriza deploy ni acredita la configuración real o recepción de correos. El código
compartido de ayuda puede mencionar `FULLHOUSE_PRIVATE_BETA`; eso no carga el
adaptador ni configura remoteV1. No publicar laboratorios o archivos de respaldo.

### Antes de autorizar Hosting

- Inspección del controlador/plantillas completada y, si procede, cambios aprobados.
- Identidad cerrada observada **remotev1-00014-vog** y controles existentes cerrados:
  `enabled:false`, `writesEnabled:false`, `admissionsEnabled:false`. Confirmar en
  Console, sin escribir ni consultar los datos de A/B/C/D; no recrear E. Si hay una
  diferencia, detenerse. El informe offline solo confirma defaults del repositorio.
- Fraud Defense/App Check conserva su registro, dominios y enforcement anteriores.
  No editar site keys, debug tokens o IAM. No hacer peticiones a remoteV1 para este ensayo.
- CLI autenticado personalmente para Hosting de **fullhouse-staging**, release
  anterior de Hosting identificada y artefacto/commit revisados. Si falta sesión,
  el propietario realiza `npx firebase login --no-localhost`; no comparte códigos o tokens.

**Solo después de autorización independiente y explícita para Hosting**, ejecutar:

```sh
(
  set -e
  node scripts/check-auth-email-staging.cjs dist-staging > /tmp/fullhouse-auth-email-recheck.json
  cmp /tmp/fullhouse-auth-email-build.json /tmp/fullhouse-auth-email-recheck.json
  npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
  curl --fail --silent --show-error https://fullhouse-staging.web.app/ -o /tmp/fullhouse-auth-email-live.html
  cmp dist-staging/index.html /tmp/fullhouse-auth-email-live.html
)
```

El bloque se detiene si cambia el artefacto respecto al informe aprobado o falla
un comando. Si cambió, revisar de nuevo y pedir nueva autorización; no sustituir
el informe aprobado para eludir la comparación. No ejecutar `test:auth:emulator`
entre la compilación real y el deploy: ese runner reutiliza dist-staging para demo.

No ejecutar deploy de Auth, Functions, Firestore o Storage. La sección `emulators`
del archivo no se inicia al publicar `--only hosting`. GitHub Pages no cambia.
En navegador, comprobar presentación, consola sin errores y ausencia de llamadas
a remoteV1, sin capturar HAR, tokens ni URLs de acción. No repetir la auditoría de infraestructura.

Las decisiones son independientes: (1) inspeccionar sin cambios la configuración
actual; (2) autorizar solo los ajustes de plantillas revisados, si hacen falta;
(3) autorizar Hosting para commit/artefacto concretos; (4) autorizar cuenta MAIL-1
y dos solicitudes de correo. Ninguna de ellas abre el almacenamiento remoto.
El proveedor integrado mantiene sus cuotas/restricciones; no se prometen entrega,
plazo de llegada o coste cero. No se habilitan servicios ni facturación nuevos.

## 4. Aceptación real breve, con autorización propia

Usar una **cuenta nueva**, identificada en el informe solo como `MAIL-1`, un buzón
real controlado por el propietario y un perfil nuevo del navegador. Ninguna cuenta
A/B/C/D/E. No admitirla en el backend: es una prueba de Auth y Planner **local**.
Mantener abierta la pestaña de registro y no recargarla antes de la verificación.

| Paso | Acción del propietario | Dónde observar / resultado esperado | Evidencia pública mínima |
| --- | --- | --- | --- |
| 1 | Registrar MAIL-1 una vez desde web.app | Firebase acepta el registro y aparece Verifica tu correo. | registro aceptado: sí/no |
| 2 | Antes de verificar, intentar entrar por los controles normales | No hay Planner ni datos de otras cuentas. | acceso previo bloqueado: sí/no |
| 3 | Abrir el primer correo en el buzón, revisar también spam | Recepción efectiva; español, identidad Fullhouse, dominio y ruta nativos previamente revisados. | recibido: sí/no; idioma/identidad/destino correctos: sí/no; nunca dirección o enlace |
| 4 | Abrir su enlace y verificar en el controlador nativo | Confirmación de Firebase. Volver a la pestaña original y pulsar Ya verifiqué mi correo. | verificación confirmada y retorno: sí/no |
| 5 | Comenzar u omitir la bienvenida | Entrada al espacio local nuevo. Guardar y cerrar una meta sintética breve como marcador. | bienvenida/entrada/marcador: sí/no |
| 6 | Guardar cualquier edición abierta y solicitar recuperación una vez, desde acceso o Cambiar contraseña | Mensaje de solicitud aceptada; no equivale a entrega. | solicitud aceptada: sí/no |
| 7 | Abrir el segundo correo y establecer una contraseña nueva en el controlador nativo | Recepción efectiva, idioma/identidad/enlace y confirmación de cambio. | recibido y cambio confirmado: sí/no |
| 8 | Cerrar sesión sin borradores y entrar una vez con la contraseña anterior, después con la nueva | La anterior se rechaza con error comprensible; la nueva permite entrar. | anterior rechazada/nueva aceptada: sí/no |
| 9 | Reabrir desde el correo original el enlace ya utilizado, en una página recién cargada | Firebase impide otro cambio; puede indicar usado, vencido o inválido de forma genérica. Una pantalla de éxito en caché no basta. | reutilización rechazada: sí/no; no probar caducidad artificial |
| 10 | Volver a web.app con la misma cuenta y perfil | Mismo UID comprobado privadamente y marcador local intacto; no se crea otro espacio ni se importan metas anteriores. | misma cuenta y marcador: sí/no |

La bienvenida central depende del registro confirmado **en la sesión de esa pestaña**.
Si se cierra/recarga antes, no se infiere que la cuenta es nueva: se puede abrir la
guía desde la barra lateral. Un enlace que abre otra pestaña no garantiza compartir
la sesión original (`browserSessionPersistence`). Por eso se vuelve a la pestaña
de registro y se comprueba allí la verificación.

No provocar límites ni alterar relojes/fechas. Si no llega un correo, registrar
solicitud aceptada/recepción pendiente, revisar spam y dirección privadamente;
no marcar éxito ni reenviar repetidamente. Si hay error transitorio, conservar
la observación y detener ese paso. No se prueba cambio de dirección, expiración
natural, MFA, admisión remota, sincronización ni entrega a todos los proveedores.

## 5. Cierre, reversión y evidencia

Al terminar, guardar/exportar solo el marcador sintético si se desea, cerrar sesión
y conservar la cuenta de ensayo hasta decidir su retirada por separado. No borrar
el perfil o su almacenamiento para aparentar un cierre correcto.

Si hay que revertir, **con autorización independiente**: Hosting → release previa
identificada → Roll back; comprobar el HTML esperado y que el cliente sigue local.
Restaurar únicamente los campos de plantilla que se hayan cambiado y se hayan
registrado privadamente, también con autorización. No desplegar una release vieja
de Functions ni reescribir sus hashes. Una reversión de Hosting no deshace correos
enviados, contraseñas cambiadas, cuentas ni datos locales. No elimina nada.

Informe del propietario: commit, artifactHash, navegador/versión, pasos1–10 con
sí/no/no comprobado, recepción de cada correo y observaciones sin datos personales.
No publicar UID, direcciones, contraseñas, enlaces completos, códigos, tokens,
capturas del buzón ni respaldos. Las evidencias de Codex se registran por separado
en [el informe de preparación](measurements/commercial-real-auth-email.json).

Se mantienen las [siete tareas visuales aplazadas](../ROADMAP.md#diseño-y-funcionalidades-aplazados-tras-la-aceptación-parcial-de-pr53),
incluido el parpadeo sin resolver, y los pendientes comerciales/dependencias anteriores.
Esta preparación no autoriza usuarios externos, pagos o apertura de admisiones.
