# Primera experiencia comercial de Fullhouse

Base `185fc5ddbf23361ba52c348473aba5b07a69d3e6` (PR52 fusionada).
Rama `feat/commercial-onboarding-v1`. Presentación, acceso y bienvenida; sin
rediseño del Planner, pagos ni nuevas funciones de almacenamiento.

## Qué se entrega y dónde funciona

| Variante | Comportamiento |
| --- | --- |
| `build:staging` | Nueva presentación y formularios con el SDK Auth existente. Conserva los **13 archivos públicos** y el almacenamiento local por cuenta; no conecta `remoteV1`. Sin configuración no ofrece formularios operativos ni abre datos. |
| `buildPage({onboarding:true})` de `build-private-beta-page.cjs` | Misma experiencia sobre el cliente de beta, App Check y persistencia existentes. `enabled:false` por defecto. El constructor habitual y los ensayos anteriores conservan su variante anterior por defecto. No hay selector Premium ni admisión desde el navegador. |
| `build:onboarding` | Demostración independiente, sin SDK Firebase, claves, sesión real o peticiones externas. Solo loopback, `demo-fullhouse-onboarding`, datos ficticios en memoria y CSP `connect-src 'none'`. No abre espacios reales ni consulta `fullhouse-v01`. Recargar descarta únicamente la demostración. |

Presentación con las cinco paletas, logo e iconos existentes; su selector no
sustituye las preferencias de apariencia del Planner. Ejemplos sintéticos
legibles de metas, rutinas, día y notas. No testimonios, precios, resultados
prometidos, compra o acceso externo. Las tarjetas Gratis/Premium leen los límites
de `beta/settings.json`:3/50 metas activas,5/50 rutinas,10/100 pasos y30/365 días
previstos. Las fotos Premium conservan sus límites existentes:100 imágenes únicas
no equivalen a100 fotos de cualquier tamaño; el respaldo completo sigue limitado a
8 MiB. Retención manual y límites técnicos no se presentan como almacenamiento ilimitado.

## Acceso, correos y protección del trabajo

`auth/experience.ts` comparte formularios con etiquetas visibles, gestores de
contraseñas, mostrar/ocultar, confirmación de contraseña y estados de procesamiento.
Registro pide8–128 caracteres sin normalizar ni truncar; Firebase decide si también
se cumplen las reglas del proyecto. Se mantienen sesión por pestaña, verificación
de correo, mensajes sin enumerar cuentas y errores controlados, sin mostrar detalles
del servicio. Los éxitos requieren respuesta del SDK; solicitar un correo no prueba
su entrega. Si una respuesta se pierde, no se afirma que la acción no ocurrió.

Cambiar contraseña se ofrece mediante el **enlace de restablecimiento existente**;
no se añade una vía sin reautenticación. Se comprueba el código antes de mostrar el
formulario. Para verificar correo, `checkActionCode` exige `VERIFY_EMAIL` antes de
aplicar el código: otro tipo de acción no se consume como si verificara un correo.
Enlaces incompletos, desconocidos, usados o vencidos muestran explicación y regreso
al acceso. No se sigue `continueUrl`; los códigos se retiran de la URL al cargar,
se mantienen solo en RAM y no se registran. Contraseñas no se guardan como borrador.
No se implementa cambio de dirección de correo ni su reversión desde esta interfaz.

`auth/staging.ts` reutiliza `createWorkspaceManager`. La beta reutiliza
`startPlannerWorkspace` y su **mismo cierre protegido**, recibos, IndexedDB,
conflictos y recuperación; solo se delega la presentación del login con
`authManaged:true`. Restauración, eliminación y cambios de cuenta no eluden sus
guardas. No hay fusiones o migraciones nuevas. La cuenta no verificada no monta
Planner. Una sesión inesperada mantiene los borradores aislados como antes.

La bienvenida es opcional y no guarda entidades. Sus botones abren acciones reales
(`openGoal`, `openRoutine`, `openEvent`, `route`) que requieren el guardado explícito
normal. Se puede continuar, omitir y reabrir. La ausencia de preferencias locales
**no demuestra una cuenta nueva**: solo el registro confirmado en esa sesión permite
abrirla inicialmente; para cuentas existentes se ofrece el botón sin abrirla sola.
Preferencias separadas por proyecto/UID mediante `accountStorage`, dentro del
prefijo que ya reconoce la eliminación local. No hay cambios al tutorial del Planner
público. Durante un diálogo del iframe se ocultan temporalmente paneles auxiliares
para conservar espacio; la cuenta y el cierre protegido siguen accesibles.

## Probar la distribución local, sin Firebase

Node24 y las dependencias existentes para construir; sin dependencias nuevas:

```sh
npm run build:onboarding -- --out /tmp/fullhouse-onboarding-review
node scripts/serve-commercial-onboarding.cjs /tmp/fullhouse-onboarding-review
```

Elegir una carpeta nueva: el constructor conserva las anteriores. Abrir
`http://127.0.0.1:5173`; Ctrl+C detiene el servidor. No publicar este laboratorio.
La distribución descargable también incluye `serve.cjs` y `LEEME.txt`: descomprimir,
entrar en la carpeta y ejecutar **`node serve.cjs`**, sin npm ni Internet (Node22/24).
Los tres HTML de `emails/` se pueden abrir directamente como vistas previas.
La aplicación navegable requiere el servidor loopback, no doble clic en index.html.

### Aceptación breve del propietario

Solo direcciones inventadas `@example.test` y contraseñas sin valor real.

| Acción | Dónde mirar / resultado esperado | Qué comunicar |
| --- | --- | --- |
| Recorrer presentación en PC y ventana estrecha; elegir las cinco paletas | Mensaje, ejemplos y planes legibles; sin desplazamiento horizontal | Navegador/ancho y observación visual |
| «Comenzar gratis», completar dos contraseñas diferentes y después iguales | Explicación del desacuerdo; después «Verifica tu correo», sin Planner | Mensajes y resultado, sin contraseña |
| «Ya verifiqué» antes de simular el enlace | Sigue bloqueado | Bloqueo confirmado |
| Abrir «Controles de demostración», simular enlace confirmado y volver a comprobar | Bienvenida opcional y Planner vacío para el registro nuevo | Bienvenida visible, sin contenido creado automáticamente |
| Continuar, crear formulario de meta, escribir y tratar de cerrar sesión | Conserva el borrador y rechaza la salida; descartar solo con confirmación | Resultado del bloqueo |
| Omitir/reabrir guía; salir y entrar como `a@example.test` | Cuenta de demostración existente, con datos ficticios; no abre bienvenida por falta de preferencia | Cuenta separada / guía opcional |
| Escenario «Fallo de conexión»; recuperar acceso; revisar enlace vencido | Error claro, envío descrito como solicitud y enlace inválido sin éxito ficticio | Estado observado |
| Consultar verificación, recuperación y aviso de cambio de correo | Vistas previas españolas, botones ilustrativos; no se entrega ningún correo | Claridad de los textos |

La salida JSON de las pruebas automatizadas y el informe seguro existente de la
beta contienen estados y resultados, no contraseñas, códigos, UID o contenido de
respaldos. La demostración no certifica Auth, App Check o guardado de servidor.

## Configuración manual futura de correos

**No se modificó Firebase ni se enviaron correos reales.** Después de revisar y
autorizar por separado la publicación del cliente:

1. En Authentication de **fullhouse-staging**, revisar proveedor Email/Password,
   política de contraseña y protección contra enumeración; conservar dominios
   autorizados e invitaciones. No abrir admisiones por publicar la presentación.
2. En Authentication → Templates, revisar español, nombre Fullhouse, asunto,
   remitente y los campos que la consola permita editar. El SDK solicita idioma
   `es`; esto no verifica la entrega ni garantiza qué personalización permite cada
   plantilla. Usar como propuesta los textos de `commercial/emails.cjs`.
3. Firebase genera los enlaces reales. Los nombres de variables y campos permitidos
   dependen de la plantilla; **no pegar las vistas HTML completas** como si Firebase
   admitiera automáticamente su CSS, logo o botones. La marca visual exacta y correo
   arbitrario requerirían infraestructura de envío adicional, fuera de esta PR.
4. Si se aprueba usar el manejador propio, la URL de acción debe corresponder a la
   página publicada que soporte `verifyEmail`/`resetPassword` (por ejemplo la raíz
   habitual de Staging). No dirigir `recoverEmail`/reversión del cambio de correo a
   este cliente: conservar el manejador Firebase compatible. Si la configuración
   comparte una única URL y no puede separar esas acciones, mantener el manejador
   nativo hasta resolverlo expresamente.
5. En la ventana real autorizada, con cuentas ficticias: comprobar entrega/spam,
   idioma, enlaces utilizados/vencidos y regreso al acceso, sin compartir códigos.
   El aviso de cambio de correo es una **previsualización propuesta**, no una nueva
   operación de Fullhouse ni una notificación enviada en esta entrega.

## Verificaciones focalizadas de Codex

- Node24.22.1: **42/42** —11 de onboarding,8 de aislamiento/errores Auth,4 de
  Planner por cuenta,16 de guardado asíncrono y3 de controles/build de beta.
  Sin fallos/omisiones/TODO. Las11 nuevas se repiten tras empaquetar el servidor
  local para comprobar la distribución final; no son once casos adicionales.
- TypeScript Auth y cliente remoto aprobados. Construcciones de demostración,
  Staging cerrado sin configuración y variante beta cerrada aprobadas.
- Chromium sintético: dos recorridos1440/390, cinco paletas, teclado, registro,
  errores, verificación, contraseñas, bienvenida, aislamiento, espera de restauración
  inicial de sesión y bloqueo de salida
  con formulario pendiente. Sin llamadas reales. Capturas en `examples/onboarding`.
- Variante comercial conectada: tres perfiles1280/390, SDK Web y Planner reales,
  IndexedDB nativo y **todo el tráfico interceptado**; guardado, cuota, pérdida de
  respuesta/recarga/recibo, aislamiento, Premium sintético, restauración, descargas,
  comprobación segura y regreso de acciones. No demuestra servicios reales.
- SDK Auth contra emuladores `demo-fullhouse-auth`: dos recorridos1280/390,
  registro/verificación/aplicación, códigos usados y de otro tipo rechazados sin
  consumir el restablecimiento, separación A/B, recarga, contraseña nueva/anterior,
  red fallida y cierre con borrador protegido. Sin proyecto real ni entrega de correo.
- El driver de beta esperaba el encabezado de informe anterior a PR52: se actualizó
  al encabezado exacto actual, sin retirar las comprobaciones de CSP, fotos o datos.
- Sin suites generales, auditorías de infraestructura, nuevas dependencias, cambios
  de locks ni operaciones de servicios reales. Firefox, WebKit y teléfonos físicos
  no probados; viewport móvil de Chromium no acredita Android/iPhone real.

Comandos focalizados:

```sh
npm run check:auth
npm run check:remote-client
node --test tests/commercial-onboarding.test.cjs tests/auth-unit.test.cjs tests/auth-planner.test.cjs tests/async-save.test.cjs tests/private-beta-ops.test.cjs
FULLHOUSE_ONBOARDING_SCREENSHOTS=/tmp/fullhouse-onboarding-captures npm run test:onboarding:browser
FULLHOUSE_ONBOARDING_BROWSER=1 node tests/browser/private-beta.cjs
npm run test:auth:emulator
```

## Restricciones y siguiente paso

Observación cerrada **remotev1-00014-vog**, identidades/precondiciones históricas,
configuración desplegada, IAM y defaults de admisión/backend/cliente intactos.
Ninguna nueva autorización, reset de uso, migración o pago. No se modifica
`app.tsx`, `app.js`, Pages, reglas, contratos, dependencia o lockfile.
Los seis archivos nuevos compartidos por la variante beta se incluyen en los
controles del constructor de planes para que no escapen a la aprobación por hash;
cualquier plan futuro debe regenerarse y revisarse. No se reutilizan autorizaciones
ni se ajustan identidades de releases cerradas para hacer coincidir código nuevo.

Pendientes: aceptación visual del propietario, configuración/entrega real de
correos de esta interfaz, publicación y ensayo real autorizados por separado;
privacidad/condiciones/contacto de soporte definitivos, pagos/suscripciones,
custodia/costes,13 avisos moderados y pin tar, BUG05/seis TODO. No se declara la
beta abierta ni el producto listo para cobrar. Una revisión aprobada permite
preparar la publicación del cliente; no autoriza activar usuarios o backend.
