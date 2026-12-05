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
Los códigos que el SDK declara inválidos o vencidos (incluidos los ya utilizados)
ofrecen solicitar un enlace nuevo o volver al acceso, sin una comprobación redundante.
Un fallo de conexión o resultado desconocido permite volver a comprobar, sin afirmar
que el enlace está agotado. Demasiados intentos conserva la restricción del servicio;
cambiar de pantalla no la elimina. No se sigue `continueUrl`; los códigos se retiran de la URL al cargar,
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
prefijo que ya reconoce la eliminación local. Se conservan la clave y los campos
`version:1`, `step` y `open`; no se copian preferencias entre cuentas.

La guía ocupa una columna lateral en escritorio y una franja minimizable en móvil.
Anterior y Continuar reservan siempre el mismo espacio; Omitir queda arriba a la
derecha y las acciones del paso tienen su propia zona. El Planner conserva el espacio
principal. La guía existente y los botones `?` del iframe comercial abren este mismo
panel, reutilizando su contenido contextual; no muestran dos tutoriales a la vez.
Se puede consultar ayuda mientras se conserva abierto un formulario. En móvil, abrir
un formulario minimiza la bienvenida; una confirmación la aparta para dejar accesible
el consentimiento. La ayuda se puede reabrir sin cerrar el borrador. Las adaptaciones
de métodos y estilos pertenecen solo al iframe de la sesión y se retiran al cerrarla;
no se modifica el tutorial del Planner público.

Cuenta y controles auxiliares compactos; recuperación e incidencias siguen disponibles
en su desplegable. Los estados de error/conflicto conservan un resumen visible fuera
del desplegable, sin convertir durabilidad local en confirmación remota. Los mensajes
de salida y cambio de cuenta explican cómo conservar el trabajo y mantienen las mismas
guardas. Animaciones discretas de presentación, desactivadas con `prefers-reduced-motion`.

## Probar la distribución local, sin Firebase

Node24 y las dependencias existentes para construir; sin dependencias nuevas:

```sh
npm run build:onboarding -- --out /tmp/fullhouse-onboarding-review
node scripts/serve-commercial-onboarding.cjs /tmp/fullhouse-onboarding-review
```

Elegir una carpeta nueva: el constructor conserva las anteriores. Abrir
`http://127.0.0.1:5173`; Ctrl+C detiene el servidor. No publicar este laboratorio.
La distribución descargable también incluye `serve.cjs`, `LEEME.txt` e
`Iniciar Fullhouse.cmd`, sin npm ni Internet (Node22/24).
Los tres HTML de `emails/` se pueden abrir directamente como vistas previas.
La aplicación navegable requiere el servidor loopback, no doble clic en index.html.

### Windows

1. Descargar el ZIP actualizado y elegir **Extraer todo**; entrar en la carpeta extraída.
2. Con Node22 o24 instalado, abrir `Iniciar Fullhouse.cmd`. El lanzador usa únicamente
   `node` y el `serve.cjs` incluido; no instala paquetes ni abre servicios externos.
3. Mantener la consola abierta y visitar **http://127.0.0.1:5173/** en Chrome.
4. Como alternativa, abrir PowerShell en esa carpeta y ejecutar `node .\serve.cjs`.
   Ctrl+C detiene el servidor. Si el puerto está ocupado, detener la demostración
   anterior; no abrir el HTML de la aplicación mediante doble clic.

El propietario verificó la distribución anterior con PowerShell y Node22.14.0.
El nuevo lanzador `.cmd` tiene comprobaciones de contenido automatizadas; su ejecución
en Windows y la nueva distribución visual quedan pendientes de aceptación del propietario.

### Aceptación breve del propietario

Solo direcciones inventadas `@example.test` y contraseñas sin valor real.

| Acción | Dónde mirar / resultado esperado | Qué comunicar |
| --- | --- | --- |
| Recorrer presentación en PC y ventana estrecha; elegir las cinco paletas | Mensaje, ejemplos y planes legibles; sin desplazamiento horizontal | Navegador/ancho y observación visual |
| «Comenzar gratis», completar dos contraseñas diferentes y después iguales | Explicación del desacuerdo; después «Verifica tu correo», sin Planner | Mensajes y resultado, sin contraseña |
| «Ya verifiqué» antes de simular el enlace | Sigue bloqueado | Bloqueo confirmado |
| Abrir «Controles de demostración», simular enlace confirmado y volver a comprobar | Bienvenida opcional y Planner vacío para el registro nuevo | Bienvenida visible, sin contenido creado automáticamente |
| Recorrer los cinco pasos en PC | Planner principal y guía lateral; Anterior/Continuar no saltan; Omitir arriba y acciones separadas | Ancho y observación visual |
| Crear formulario de meta, escribir, abrir `?` y tratar de cerrar sesión | Una sola ayuda, formulario conservado y salida rechazada; descartar solo con confirmación | Resultado de ayuda y bloqueo |
| En ventana estrecha, minimizar y reabrir guía; abrir formulario y confirmación | Formularios utilizables; confirmación accesible y guía apartada | Resultado y ancho |
| Omitir/reabrir guía; salir y entrar como `a@example.test` | Cuenta de demostración existente, con datos ficticios; no abre bienvenida por falta de preferencia | Cuenta separada / guía opcional |
| Escenarios «Fallo de conexión» y «Demasiados intentos»; volver a «Funcionamiento normal» explícitamente | Fallo simulado identificado, sin acceso ni envío falsamente confirmados | Estado observado |
| Revisar enlace vencido y solicitar otro | Explicación breve, nuevo enlace/regreso; sin volver a comprobar el código agotado | Opciones observadas |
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

## Evidencia del propietario sobre 500a0b0

Aceptación manual favorable de la **distribución local inicial** en Windows,
Node22.14.0 y Chrome: registro, acceso, bienvenida, Planner, recuperación interactiva
y los tres modelos de correo. El propietario señaló falta de altura útil, paneles
apilados, textos pequeños y confusión en determinados errores; esta revisión responde
a esas observaciones. No se proporcionó un recuento de casos ni versión de Chrome.
Esta evidencia no acredita entrega de correo, Firebase real ni persistencia remota.
La nueva presentación y el lanzador requieren una nueva aceptación visual.

## Verificaciones focalizadas de Codex

La evidencia inicial del commit500a0b0 se conserva a continuación; las siguientes
son ejecuciones nuevas sobre la revisión de interfaz, no resultados del propietario:

- Node24.22.1: **43/43**, sin fallos/omisiones/TODO:12 de onboarding (incluida
  clasificación de enlaces),8 Auth,4 Planner por cuenta,16 async-save y3 planes/build.
  TypeScript Auth/cliente remoto y construcciones cerradas aprobados.
- Chromium156.0.8078.79: cuatro recorridos **1280×900,1440×900,1920×900,390×844**.
  Cinco paletas, legibilidad, espacio del iframe, ausencia de desbordamiento horizontal
  o desplazamiento vertical del contenedor exterior al usar el Planner, navegación
  estable por los cinco pasos, teclado, ayuda única, borrador conservado, minimizar y
  reabrir en móvil. Pruebas sintéticas de cierre/cambio protegido, separación de
  cuentas y enlaces agotados, más dos escenarios de error transitorio/restricción.
  Movimiento reducido y animación normal verificados. Ninguna petición Firebase real.
- Repetidas las regresiones conectadas: **tres perfiles1280/390**, todo el tráfico
  de servicios interceptado; las mismas comprobaciones de guardado, conflicto, cuota,
  recibos, aislamiento, recuperación y descargas. El error de cuota sigue visible
  aunque los detalles estén plegados. SDK Auth/Hosting emulados: **dos recorridos
  1280/390 aprobados**, sin entrega real de correo ni proyecto real.
- Las últimas modificaciones de texto/tamaño no alteran el puerto SDK ni la
  persistencia; la pasada final de43 casos y los cuatro tamaños incluye esas
  modificaciones. No se repiten suites generales ni auditorías no afectadas.
- Capturas nuevas sintéticas en `examples/onboarding`; no se publica la captura
  del navegador personal del propietario. El contenido de `fullhouse-v01`, su alias
  y las preferencias del Planner permanecen separados.

### Evidencia inicial conservada (500a0b0)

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
controles del constructor de planes; esta revisión añade también `auth/workspace.ts`,
dependencia compartida de preferencias, para que no escape a la aprobación por hash;
cualquier plan futuro debe regenerarse y revisarse. No se reutilizan autorizaciones
ni se ajustan identidades de releases cerradas para hacer coincidir código nuevo.

Pendientes: aceptación visual del propietario, configuración/entrega real de
correos de esta interfaz, publicación y ensayo real autorizados por separado;
privacidad/condiciones/contacto de soporte definitivos, pagos/suscripciones,
custodia/costes,13 avisos moderados y pin tar, BUG05/seis TODO. No se declara la
beta abierta ni el producto listo para cobrar. Una revisión aprobada permite
preparar la publicación del cliente; no autoriza activar usuarios o backend.
