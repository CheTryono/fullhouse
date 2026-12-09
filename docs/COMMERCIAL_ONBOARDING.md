> Aceptación posterior de Auth/correos PR54: propietario16/16 sobrebc90202,
> ambos correos recibidos y espacio local conservado; Hosting publicado por el
> propietario, sin abrir el backend. [Resultados reales y límites](COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md).
> No convierte la aceptación visual parcial de PR53 en aprobación de sus tareas aplazadas.

> PR53 fusionada en main d8823c8. El cierre y las aceptaciones siguientes se
> conservan como evidencia histórica, con mejoras aplazadas. El ensayo actual de
> correos sigue [COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md](COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md),
> sin activar el backend ni reabrir el trabajo visual.

# Primera experiencia comercial de Fullhouse · PR53

Base185fc5ddbf23361ba52c348473aba5b07a69d3e6; rama
`feat/commercial-onboarding-v1`. Revisión de722aeaa: bienvenida central, nueve áreas de guía, cuenta organizada
y superficies efectivas. Cierre documental sobre `03b4dc6666a4c78f5dcc23aa835ed70a100f4a39`: aceptación
parcial **8/15** del propietario, con mejoras aplazadas. PR en borrador, lista para su
revisión/fusión por el propietario; sin merge ni activaciones realizados.

## Variantes y límites

| Variante | Qué hace |
| --- | --- |
| Staging habitual | Formularios con el SDK Auth existente,13 archivos públicos, datos locales por cuenta. Sin conexión a remoteV1. Sin configuración falla de forma cerrada. |
| Beta comercial opt-in (`onboarding:true`) | Reutiliza App Check, admisión, almacenamiento, candidatos durables, confirmación, conflictos y recuperación existentes. `enabled:false` por defecto; constructor y ensayos anteriores conservan su variante anterior. |
| Distribución de demostración | Solo loopback, proyecto ficticio demo-fullhouse-onboarding, sin SDK Firebase ni solicitudes externas, CSP connect-src none. Datos y preferencias en RAM por cuenta ficticia: recargar los descarta. No consulta fullhouse-v01. |

Sin testimonios, compra, precios prometidos ni admisión desde el navegador. Las
cinco paletas, logo e iconos pertenecen a Fullhouse. Gratis/Premium muestran los
límites existentes, no almacenamiento ilimitado:3/50 metas,5/50 rutinas,10/100 pasos
por rutina y30/365 días previstos;100 imágenes únicas no equivalen a100 fotos de
cualquier tamaño. El respaldo v1 sigue limitado a8 MiB. Sin cambios de cuotas,
retención, medios, derechos ni políticas de datos.

## Cuenta dentro del Planner

Una sesión verificada no basta para mostrar la experiencia completa: se espera a
que el puerto existente autorice y monte el Planner. En remoto esto sigue dependiendo
de admisión/carga y sus controles; no se salta un error para abrir ejemplos.
Mientras no pueda abrirse, se conserva la pantalla de acceso y recuperación.

Después del montaje, el iframe ocupa el100% de la ventana útil. La presentación,
selector comercial y barras externas desaparecen. Mi cuenta, el estado de guardado
y el acceso desde un formulario abren un diálogo que contiene **los mismos nodos y
manejadores** de acceso, cambio de contraseña, cierre protegido y recuperación.
La cuenta también ofrece ir a Ajustes mediante `canNavigate` y `route`.

Mi cuenta agrupa Acceso y seguridad, Tus preferencias y Guardado y recuperación,
con encabezado, X superior y Volver al Planner. Escape y un clic iniciado/terminado
fuera del diálogo cierran solo su presentación; los controles y valores no se recrean.
Una confirmación protegida conserva su propio control de cierre. Un formulario
con cambios sin enviar bloquea el acceso a Cuenta y conserva su borrador. Este caso
se verifica aparte de un candidato remoto pendiente con el formulario ya cerrado: allí
se permite acceder a recuperación y cancelar el cierre sin alterar el paquete durable.

No se copia la lógica de cierre ni se cambia cuándo se permite salir. Cuando una
acción solicita confirmación al Planner, se cierra antes el diálogo de cuenta y
se delega en su `askConfirm` original; cancelar conserva el trabajo. Los mensajes
siguen disponibles y el botón indica «Requiere atención» para error/conflicto.

Si el iframe queda inerte por una recuperación, no se retira ese bloqueo para abrir
Cuenta: un acceso del contenedor ocupa su lugar visual en el encabezado. También
permite volver desde la consulta de confirmados. No es una barra comercial nueva ni
una autorización para editar; ejecuta el mismo manejador de cuenta. La consulta de
solo lectura conserva candidato y preferencias, y no escribe al consultar.

La capacidad de presentación es efímera, solo para el iframe de una sesión activa.
Se comprueba otra vez el ámbito al utilizarla y se retiran puentes/observadores al
cerrar o cambiar de cuenta. El Planner público sin sesión no obtiene esta capacidad
ni un menú de cuenta. No se alteran contratos remotos ni motores de datos.

## Guía flotante: aprender con los controles reales

La primera bienvenida se muestra centrada **solo después de un registro nuevo
confirmado en esa sesión**. El indicador se consume una vez; ni la falta de
preferencias, ni un acceso de cuenta existente prueban que sea nueva. Comenzar la
guía abre el recorrido flotante; Omitir lo cierra. Se puede recuperar desde Guía paso
a paso, en la barra lateral. No se crea contenido ni se abren formularios automáticamente.

Nueve pasos independientes: Inicio, Mi día, Metas, Rutinas, Horario, Calendario,
Progreso, Mi cuenta y Ajustes. Cada uno ofrece navegar a su sección, explica su uso
y resalta el control real correspondiente cuando está disponible. Las menciones
de controles aparecen en cursiva; Anterior/Continuar mantienen posiciones estables,
con Omitir/Minimizar separados de la acción del paso.

Los signos `?` muestran el contenido original de `helpBody` para el área o formulario.
La guía introductoria y esta ayuda comparten un único panel. El cálculo de posición
protege navegación, controles, formularios y confirmaciones. Si no cabe la ayuda
específica junto al formulario, **el mismo panel se presenta en un diálogo accesible**,
con Volver al formulario; no desaparece ni descarta el contenido introducido. Escape
cierra la ayuda sin cerrar el editor. La guía general puede minimizarse cuando no cabe;
se conserva el acceso para reabrirla. No se promete detectar cada elemento arbitrario.

Las preferencias conservan la clave `fullhouse-commercial-welcome-v1`, el ámbito
proyecto/UID y los campos version1/step/open. La extensión de presentación añade
tourVersion2, stepId, completed y welcomed; no cambia Data ni el respaldo. Los cinco
pasos anteriores se corresponden con Inicio/Metas/Rutinas/Horario/Progreso y conservan
su estado abierto/cerrado. Una guía terminada no se reinicia en una recarga; las
preferencias desconocidas o inaccesibles nunca demuestran una cuenta nueva.

## Apariencia y legibilidad

Antes del acceso permanece el selector de presentación. Una vez dentro, **Ajustes
es la única fuente de apariencia**: cinco paletas y switch «Aplicar la paleta a toda
la interfaz». Activado incluye fondos/paneles; desactivado usa superficies neutras
con acentos de la paleta. Se conservan la paleta ya elegida y los fondos anteriores
cuando no existe la preferencia nueva; no se resetea ningún ajuste existente.

La clave nueva fullhouse-palette-surfaces-v1 utiliza plannerStorage: prefijo local
por proyecto/UID o prefijo de preferencias de beta, ambos ya incluidos en
recuperación/eliminación. No se guarda en Data ni en el respaldo. Si falla la escritura,
se conserva el modo anterior y se informa, sin afirmar que quedó persistido.
En el Planner público funciona con su almacenamiento local existente.

Diagnóstico reproducido sobre722aeaa: el fondo de `.main` era transparente y
heredaba visualmente la superficie del contenedor; cuatro paletas claras variaban
muy poco y mantenían tarjetas blancas. Medianoche sí presentaba una diferencia
amplia. No se atribuye a todas las paletas una ausencia absoluta de cambio. Ahora
`.main` pinta su fondo y el modo completo aporta fondos y paneles distinguibles;
el modo neutro conserva superficies neutras y acentos. La propagación a Cuenta y
guía lee los colores efectivos del contenedor, sin otro selector autenticado.
Las pruebas comparan los colores calculados de fondo/panel y un píxel de una zona
libre de sombras y controles, además de generar las diez capturas comparativas.

Cuenta, guía y mensajes toman los colores del Planner; la consulta de confirmados
puede recibir esa apariencia de la misma sesión sin escribir preferencias. Se ajustan
acentos de contraste, texto secundario, bordes de controles y gráficos; sin cambiar
valores, etiquetas de estados ni significados. Las pruebas miden pares representativos
texto/superficie, secundario/superficie y botón/fondo: no es una auditoría WCAG completa.

Presentación con traslación/escala al entrar las tarjetas en pantalla,
fondo decorativo lento y movimiento visual de progreso ficticio. No cambian números
ni estadísticas. CSS y IntersectionObserver nativos; contenido disponible sin animación,
movimiento reducido estático y decoración detenida al abrir el Planner. Las
comprobaciones sintéticas anteriores observaron tarjetas reveladas con opacidad
conservada. **El propietario sigue observando la desaparición momentánea de «Metas
con dirección» al desplazarse rápido; no se declara resuelta.** Aquellas comprobaciones
no cubren completamente las condiciones de su observación.
La entrada al Planner tiene una transición breve, desactivada con movimiento reducido.
La navegación superior usa tipografía de sistema más legible (17 px escritorio,
16 px móvil). Sin dependencias,
fuentes externas, telemetría o cambios a informes/calendario/metas/rutinas generales.

## Acceso y recuperación

Se mantienen gestores de contraseñas, etiquetas, mostrar/ocultar y confirmación,
longitud8–128 sin normalizar ni truncar. Firebase decide requisitos y resultados.
SDK solicita español; pedir un correo no demuestra su entrega. No se enumeran cuentas
ni se guardan contraseñas/códigos como borradores o logs. Códigos retirados de la URL,
checkActionCode por tipo antes de aplicar y sin seguir continueUrl.

Enlaces agotados ofrecen solicitar otro o volver al acceso, sin una comprobación
redundante. Conexión/resultado desconocido permite reintentar sin afirmar que caducó.
«Demasiados intentos. Espera unos minutos y vuelve a intentarlo» no promete un plazo
exacto, no reintenta automáticamente ni elimina la restricción al cambiar de pantalla.
No se añade cambio de dirección ni recoverEmail. Las tres vistas de correo son modelos,
no correos enviados ni una promesa de que Firebase admita copiar todo su HTML.

## Evidencia del propietario (separada de Codex)

- Sobre500a0b026e71f986f7c090f2ece4ff3616050fbb: aceptación funcional favorable en
  Windows, Node22.14.0 y Chrome de registro, acceso, bienvenida, Planner,
  recuperación interactiva y tres correos. Sin recuento ni versión de Chrome.
- Segunda aceptación sobre79451049198fb9cf46bd5d26c25321e8190b32d0: **10/14**
  comprobaciones aprobadas y **lanzador de Windows funcionando**. Registro, acceso,
  navegación, bienvenida, protección al salir y recuperación favorables. Observaciones
  sobre animación, tipografía, espacio de formularios y demasiados intentos; nuevas
  solicitudes de cuenta integrada, guía flotante y apariencia compartida.
- Tercera aceptación, sobre la distribución de722aeaa: **14/18** comprobaciones
  aprobadas según el propietario. Solicitó mejorar tipografía/animación, bienvenida
  central, Cuenta, recorrido por áreas, ayuda dentro de formularios y fondos de paleta;
  observó favorablemente el bloqueo de Cuenta durante determinadas ediciones. No se
  inventa el resultado individual de los cuatro casos restantes ni su causa.
- Cierre sobre `03b4dc6666a4c78f5dcc23aa835ed70a100f4a39`: **8/15** comprobaciones
  aprobadas, según el propietario. Acepta continuar hacia la comercialización
  aplazando mejoras visuales; los casos restantes no se presentan como aprobados.
  No se dispone del desglose individual para atribuirles otro resultado. El parpadeo
  de «Metas con dirección» sigue abierto.
- Esta aceptación es evidencia del propietario, no una ejecución de Codex; tampoco
  acredita Firebase real, correo entregado o persistencia remota nuevos.

## Diseño y funcionalidades pendientes, aplazados por el propietario

- Hacer más notoria la transición de entrada al Planner e incorporar una pantalla de carga agradable.
- Mejorar los tamaños y las familias tipográficas.
- Utilizar las tonalidades actuales del modo completo como modalidad predeterminada y aplicar fondos de colores sólidos al activar «Aplicar a toda la interfaz».
- Mencionar Mi cuenta al final de la guía introductoria.
- Rediseñar visualmente Mi cuenta.
- Retirar los accesos mediante iconos de ajustes dentro de las ventanas de edición, preservando las protecciones y las vías necesarias de recuperación.
- Corregir la desaparición momentánea de la tarjeta «Metas con dirección» durante el desplazamiento rápido.

Son trabajo futuro, no correcciones incluidas en este cierre. Se conserva el
comportamiento actual de paletas, guía y accesos hasta una implementación posterior.
La aceptación parcial permite continuar la preparación comercial; no autoriza
admitir usuarios externos, cobrar, desplegar ni activar el backend.

## Verificaciones focalizadas de Codex (evidencia anterior)

No se repitieron pruebas, compilaciones, auditorías ni ensayos en este cierre. Los
resultados siguientes pertenecen a la implementación anterior, conservada sin cambios.

- Node24.22.1: **52/52**, cero fallos/omisiones/TODO:21 onboarding/presentación,
  8 Auth,4 Planner por cuenta,16 async-save y3 planes/build. Incluye geometría,
  preferencias, fallo de capacidad, revocación de ámbito y consulta de solo lectura.
- **194/194 regresiones públicas**, incluidas guardas históricas, guardado y límites
  ya existentes. Las últimas modificaciones de marcado/CSS no cambian esos métodos.
  No se declara BUG05 resuelto ni se retiran los seis TODO históricos de otras suites.
- TypeScript/app.js sincronizados (`npm run check`), Auth y cliente remoto aprobados;
  builds de demostración, Staging13 archivos y beta cerrada comprobados.
- Chromium156.0.8078.79:1280×900,1440×900,1920×900 y390×844. Ventana completa
  con guía abierta/cerrada; objetivos no cubiertos; navegación a secciones y uso manual
  de botones; formulario/confirmación, cuenta/cierre protegido y ayuda contextual
  realmente pulsable, con diálogo alternativo cuando no cabe. Primera bienvenida
  central y acceso existente sin bienvenida repetida, nueve pasos independientes,
  cierre de Cuenta con X/Escape/fuera sin perder valores. Diez combinaciones por
  tamaño, colores calculados y píxel renderizado (40 muestras RGB coinciden
  exactamente), contraste representativo,
  persistencia al volver a la cuenta y separación; originales v1 intactos.
  Movimiento normal/reducido, cambio de píxeles en animación sin cambiar contenido,
  comprobaciones de opacidad durante desplazamiento rápido y entrada animada al Planner;
  no demuestran resuelto el parpadeo observado después por el propietario;
  navegación offline y Planner público independiente con guardado/recarga.
- Beta comercial simulada: tres perfiles1280/390, SDK Web/Planner reales, IndexedDB
  nativo y **todo el tráfico interceptado**. Recuperación accesible con iframe inerte,
  cuotas, conflicto, recibo/acuse perdido, Premium ficticio, restauración y descargas.
  Consulta de confirmados y vuelta al candidato conservan contenido y uso. Con
  formulario cerrado, cancelar el cierre de sesión conserva exactamente el paquete
  pendiente exportado y no altera el contador de operaciones.
- Auth/Hosting emulados demo-fullhouse-auth: dos recorridos1280/390, registro,
  verificación, código usado/de tipo incorrecto, contraseña nueva/anterior, red fallida,
  borrador protegido y A/B. Preferencias de A se conservan tras recarga; B empieza
  con sus ajustes independientes. Sin proyecto real ni entrega de correos.
- Evidencia anterior de Codex conservada en el JSON:42/42 sobre500a0b0 y43/43 en
  revisión7945104, y49/49 en92824b6/722aeaa, con sus capturas/artefactos vinculados a esos commits, sin sumar
  pasadas como casos únicos adicionales.

```sh
npm run check
npm run check:auth
npm run check:remote-client
node --test tests/commercial-onboarding.test.cjs tests/auth-unit.test.cjs tests/auth-planner.test.cjs tests/async-save.test.cjs tests/private-beta-ops.test.cjs
npm run test:regression
FULLHOUSE_ONBOARDING_SCREENSHOTS=/tmp/fullhouse-onboarding-captures npm run test:onboarding:browser
FULLHOUSE_ONBOARDING_BROWSER=1 node tests/browser/private-beta.cjs
npm run test:auth:emulator
```

Sin suites generales, auditorías históricas, nuevas dependencias o servicios reales.
Firefox, WebKit, teléfonos físicos y rendimiento móvil real no probados. El viewport
móvil no acredita Android/iPhone. Caducidad y restricciones se ensayan sintéticamente,
sin demostrar TTL ni tiempos reales de desbloqueo. Launcher sin cambios respecto
al aceptado en Windows; Codex no ejecutó Windows nativo. El ZIP se extrajo en una
carpeta temporal y su serve.cjs sirvió el HTML exacto en loopback con Node24.

## Distribución y aceptación breve

[ZIP, capturas y huella del paquete](../examples/onboarding/README.md).
Con Node22 o24 instalado en Windows: Extraer todo, entrar en la carpeta y abrir
**Iniciar Fullhouse.cmd**. Mantener la consola abierta y visitar
**http://127.0.0.1:5173/**. Alternativa en PowerShell: `node .\serve.cjs`.
Ctrl+C detiene. No abrir index.html directamente; no requiere npm ni Internet.
Usar solo direcciones @example.test y claves inventadas. Recargar pierde la demo.

| Acción | Dónde mirar / resultado esperado | Qué comunicar |
| --- | --- | --- |
| Recorrer presentación y reducir movimiento en Windows | Tarjetas/fondo/progreso con movimiento discreto; versión estática legible con movimiento reducido | Ancho, preferencia y observación |
| Registrar y simular verificación en controles de demo | Antes de verificar no hay Planner; después bienvenida central con Comenzar/Omitir. Entrada posterior de cuenta existente sin repetirla | Resultado de ambas fases |
| Abrir guía y pasar por las nueve áreas, separando Horario y Calendario | Guía flotante, Anterior/Continuar estables, botón real destacado; no abre formulario sola | Sección y observación |
| Abrir el formulario real, escribir y pulsar ? | Ayuda al lado si cabe; si no, diálogo con Volver al formulario. Escape conserva borrador y editor | Ancho y resultado |
| Escribir en Crear meta y tratar de abrir Cuenta; cerrar el formulario explícitamente y volver a Cuenta | Cuenta bloqueada durante la edición. Después X/Escape/fuera cierran solo Cuenta y conservan valores | Bloqueo/cierre/valores |
| Mi cuenta → Apariencia y ajustes; probar cinco paletas con switch sí/no | Planner/guía/cuenta coordinados; sin selector externo. Volver a la misma cuenta conserva ajustes en la misma demo | Paletas y observación de contraste |
| Abrir otra cuenta ficticia y volver | Preferencias y datos separados. Una recarga completa de la demo los descarta por diseño | Separación observada |
| Escenario Demasiados intentos / enlace vencido | Mensaje breve sin éxito ficticio; solicitar otro enlace cuando esté agotado | Texto/acciones observados |

Para construir desde código con Node24 y dependencias existentes, elegir carpeta
nueva para conservar distribuciones previas:

```sh
npm run build:onboarding -- --out /tmp/fullhouse-onboarding-review
node scripts/serve-commercial-onboarding.cjs /tmp/fullhouse-onboarding-review
```

## Configuración manual futura de correos

El ensayo posterior a la fusión de PR53 se prepara en
[la guía de aceptación real](COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md): proveedor
integrado y controlador nativo, previa inspección de la URL actual. Las opciones
históricas de manejador propio siguientes no autorizan cambiarlo en este ensayo.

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

## Restricciones y siguiente paso

Observación cerrada remotev1-00014-vog y precondiciones históricas intactas.
Defaults de backend/cliente/admisión cerrados; datos, cuotas, recibos y uso sin cambios.
No despliegues, IAM, pagos, importaciones, migraciones o operaciones Firebase reales.

El propietario autorizó cambios acotados a app.tsx/app.js y estilos en esta revisión:
solo presentación de cuenta, preferencias y puntos de guía. No se cambia Data,
respaldos v1, motores históricos/calendario ni contratos de persistencia. Se añaden
planner-chrome.ts y tour-position.ts al control de hashes; app.js, estilos y bootstrap
ya estaban cubiertos. Los cambios posteriores también invalidan planes futuros hasta regeneración/aprobación independiente;
no se alteran hashes históricos ni se reutilizan autorizaciones.

Pendientes: diseño y funcionalidades aplazados arriba, publicación/ensayo comercial
autorizados por separado, configuración y entrega de correo reales, privacidad/condiciones/soporte,
pagos/suscripciones, custodia/costes,13 moderados/pin tar y BUG05/seis TODO.
No se autoriza la apertura a usuarios externos ni se declara listo para cobrar.
