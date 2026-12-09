# Aceptación real de Auth y correos · Fullhouse Staging

Base `d8823c824184a6bc2532940f6dd2a864c8684e84` (PR53 fusionada), rama
`feat/commercial-real-auth-email-acceptance`. Cierre documental sobre
`bc902022b56dc4a1307a1d7c11d18df5d1515ca7`. **Aceptación real del propietario:16/16,
sin observaciones adicionales.** Codex no repite pruebas, compilaciones, auditorías
o despliegues en este cierre; las operaciones reales siguientes son del propietario.

## Resultados reales confirmados por el propietario

### Configuración y publicación

- Email/Password habilitado y ambos dominios de Staging autorizados.
- Proveedor integrado y controlador nativo conservados:
  `https://fullhouse-staging.firebaseapp.com/__/auth/action`.
- Español y nombre del remitente Fullhouse configurados. Firebase impide editar
  **asuntos y cuerpos de ambas plantillas**; se conservaron las nativas. No se
  aplicaron los textos/HTML ilustrativos como si fueran plantillas editables.
- Backend cerrado confirmado por el propietario, sin nuevas admisiones.
- Cloud Shell: Node24.22.1, Firebase Tools15.37.0, TypeScript aprobado,
  **12/12 Auth y4/4 inspector**,13 archivos públicos. No son nuevas pruebas de Codex.
- artifactHash: `a113e9d07545da39aad473ceb38ff39707e65a243313af7286981c881b72d5a9`.
- hostingConfigHash: `a2a389623ff9ea8503f29b03ccbb12079ae4573122765196178dfa686ee74d69`.
- Versión anterior de Hosting identificada: `663ff5`. El propietario autorizó
  explícitamente publicar solo Hosting; Firebase confirmó carga, finalización y
  publicación. Comparación byte a byte del HTML servido con el artefacto local aprobada.
  No se comunicó otro identificador de versión Hosting; no se inventa uno.

### Aceptación de MAIL-1:16/16

| N.º | Comprobación confirmada por el propietario | Resultado |
| --- | --- | --- |
| 1 | Registro completado. | Aprobada |
| 2 | Planner bloqueado antes de verificar el correo. | Aprobada |
| 3 | Correo de verificación recibido. | Aprobada |
| 4 | Correo en español y remitente identificable como Fullhouse. | Aprobada |
| 5 | Enlace de verificación funcional. | Aprobada |
| 6 | Acceso posterior a la verificación. | Aprobada |
| 7 | Bienvenida central mostrada. | Aprobada |
| 8 | Creación y guardado de la meta de prueba. | Aprobada |
| 9 | Solicitud de cambio de contraseña. | Aprobada |
| 10 | Correo de recuperación recibido. | Aprobada |
| 11 | Correo de recuperación en español. | Aprobada |
| 12 | Nueva contraseña establecida. | Aprobada |
| 13 | Contraseña anterior rechazada. | Aprobada |
| 14 | Acceso con la nueva contraseña. | Aprobada |
| 15 | Meta de prueba conservada. | Aprobada |
| 16 | Reutilización del enlace de recuperación rechazada. | Aprobada |

**Sin observaciones adicionales.** No se publican UID, buzón, contraseñas,
enlaces completos, códigos, tokens ni contenido de la meta. MAIL-1 y su espacio
se conservan; no se elimina la cuenta ni se solicita repetir el recorrido.

La aceptación acredita autenticación real, recepción de ambos correos y
conservación del espacio local. No acredita sincronización remota, entrega a todos
los proveedores, caducidad natural, cambio de dirección ni apertura comercial.
Tampoco se deducen comprobaciones adicionales de UID, navegadores/dispositivos,
reversión de Hosting o retirada de cuenta que no se hayan comunicado.

### Evidencia de Codex y revisión de herramientas, separadas

La preparación local previa conserva TypeScript,12/12 Auth,4/4 inspector y build13
archivos, más evidencia emulada anterior de PR53. Son ejecuciones anteriores,
no una recepción real de correo por Codex ni pruebas repetidas en este cierre.

Revisión focalizada anterior a publicar: propietario17 entradas (12 moderadas,
5 altas) y producción/omit-dev0; consulta posterior de Codex19 (14 moderadas,
5 altas). Se conservan ambas ejecuciones sin atribuir una causa no comprobada a
su diferencia. Las cinco altas son tar y cuatro padres que heredan sus avisos:
firebase-tools, superstatic, re2 y node-gyp. **El pin tar7.5.21 ya no está exento.**

La publicación se consideró aceptable solo para el artefacto estático propio,
configuración exacta, CLI instalado, sin instalación/rebuild ni extracción de
archivos ajenos. No se extiende a otros targets, CI genérico o entradas externas.
[Revisión y actualización compatible pendiente](COMMERCIAL_DEPENDENCY_REVIEW.md#revisión-focalizada-pr54).
La personalización avanzada de correos también queda pendiente.

Observación cerrada conservada: **remotev1-00014-vog**. No se ha autorizado apertura
comercial, nuevas admisiones o sincronización remota por este ensayo.

## Referencia histórica de preparación: no reejecutar en este cierre

Las instrucciones siguientes describen el procedimiento preparado. El registro
de aceptación es exclusivamente la tabla16/16 anterior; no se convierten todos
los resultados esperados de la guía en comprobaciones reales adicionales.

## Componentes reutilizados y límites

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

Codex no consultó esa configuración real; el propietario ya confirmó el proveedor
integrado, el controlador nativo indicado y las restricciones de edición.
Las instrucciones históricas que proponían usar la raíz como controlador propio
no son una instrucción para hacerlo ahora; esta aceptación conserva el nativo.

## 2. Plantillas en español, después de autorización del propietario

Usar el proveedor integrado, sin SMTP, DNS, dominio nuevo o servicio de envío.
El propietario confirmó el proveedor integrado para este ensayo. Ante una futura
configuración distinta, no extraer secretos ni cambiarla automáticamente; revisar
la diferencia antes de pedir autorización.
Antes de editar, conservar los valores anteriores **privadamente** para reversión.

| Campo | Configuración propuesta y límites |
| --- | --- |
| Idioma | Seleccionar Español para revisar/guardar las variantes que ofrezca Console. El SDK ya solicita `es`; verificar el idioma del mensaje recibido, no solo su vista previa. |
| Nombre del remitente | `Fullhouse`. Es un nombre visible, no una nueva dirección de envío. |
| Dirección/remitente y respuesta | Conservar la dirección integrada existente. No inventar un buzón de soporte ni editar el dominio; un Reply-To solo se cambia si el propietario ya dispone de él y lo aprueba. |
| Asunto de verificación | Nativo de Firebase en español; edición bloqueada según el propietario. Conservado sin personalizar. |
| Asunto de recuperación | Nativo de Firebase en español; edición bloqueada según el propietario. Conservado sin personalizar. |
| Cuerpo de verificación | Nativo en español, no editable en este ensayo. No intentar eludir la restricción mediante API. |
| Cuerpo de recuperación | Nativo en español, no editable en este ensayo. Variables/enlace oficiales conservados. |
| URL de acción | Conservar el controlador nativo **previamente inspeccionado**; no sustituirlo por el HTML comercial. |

**Propuestas históricas de texto, no aplicadas:** asuntos y cuerpos están bloqueados
en el Console observado. Personalización avanzada pendiente de una entrega futura;
no pegar estos textos o HTML para forzarla. Propuesta de verificación:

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
no fueron accesibles desde el entorno de preparación. Después, el propietario
confirmó en Console que ambos asuntos y cuerpos no son editables.

## 3. Procedimiento histórico de artefacto y publicación (ya realizado)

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

**Referencia, no repetir:** este procedimiento exigía autorización independiente
y explícita para Hosting, ya comunicada por el propietario. Para evitar una
instalación implícita, la revisión focalizada recomienda el CLI local instalado:

```sh
(
  set -e
  node scripts/check-auth-email-staging.cjs dist-staging > /tmp/fullhouse-auth-email-recheck.json
  cmp /tmp/fullhouse-auth-email-build.json /tmp/fullhouse-auth-email-recheck.json
  node ./node_modules/firebase-tools/lib/bin/firebase.js deploy --project fullhouse-staging --config firebase.staging.json --only hosting --non-interactive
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

## 4. Recorrido original de10 pasos (referencia; aceptación registrada en16 comprobaciones)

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
Este ensayo aceptado no autoriza usuarios externos, pagos o apertura de admisiones.
PR54 preparada para revisión y fusión por el propietario; sin merge de Codex.
