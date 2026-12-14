# PR57 · resultados y límites del candidato financiero

Base main `d8ff752784472fabc9b37de471aaceb93b83cfdb`, PR56 fusionada verificada.
Checkpoint de recuperación publicado: `a275ab9`; corrección de enlaces legales
Premium: `a5b2104`; scopes/recibos: `1830317`; último ajuste de metadata Auth: `4f22849`. Rama `feat/commercial-financial-staging-v1`, PR57 en borrador.

## Cierre de aceptación local del propietario sobre c3030b2

El propietario comunicó **6/6 comprobaciones de fluidez aprobadas** sobre
`c3030b21477839511658e25dac889dc1fc93f6a4`. Se consideran completadas las
aceptaciones locales requeridas para PR57. Es evidencia del propietario,
separada de las pruebas automatizadas y sintéticas de Codex.

| Comprobación local | Resultado comunicado por el propietario |
| --- | --- |
| Pantalla inicial | Carga sin destello de la presentación |
| Cambios ordinarios de pestaña | Obtener Premium permanece estable |
| Contratación | Nuevo diseño del modal aceptado |
| Consulta de documentos durante más de 35 segundos | Consentimiento conservado al regresar |
| Regreso de Checkout sin pagar | Conserva Free y el nombre Obtener Premium |
| Reactivación de renovación | Conserva el período pagado, sin anunciar un nuevo pago |

El propietario acepta la desactivación temporal de Obtener Premium al regresar
de Checkout mientras se comprueba el resultado de la operación. No se confunde
esa comprobación con una pérdida de disponibilidad por cambios ordinarios de pestaña.

También observó que la paleta seleccionada persiste entre versiones ZIP aunque
se reinicie el servidor RAM. La revisión comunicada de las preferencias por
entorno, proyecto y UID es compatible con la persistencia local del navegador;
la observación por sí sola no demuestra un fallo de aislamiento. Este cierre no
añade una prueba de aislamiento ni una nueva inspección del código.

Por decisión del propietario quedan para la etapa general de diseño el
perfeccionamiento visual de la carga, las mejoras estéticas del modal Premium
y un mayor énfasis del consentimiento y de la explicación de cuándo está
disponible Continuar al pago. No se implementan en este cierre.

Se conservan por separado la aceptación inicial **12/12 sobre 11b8b7a**, la
refinada **12/12 sobre 19c43a3**, los emuladores finales **3/3 sobre 19c43a3** y
las ejecuciones previas de Codex descritas abajo, incluidos los seis TODO históricos.
No se suman estas fases como una suite nueva ni se repiten pruebas o compilaciones.

**Candidato aceptado localmente y listo para revisión y merge del propietario.**
La PR permanece en borrador. La siguiente etapa es la preparación legal y
operativa del primer ensayo integrado FIN-1/FIN-2, siguiendo los bloques A/B/C de
[la guía existente](COMMERCIAL_FINANCIAL_STAGING.md#procedimiento-único-del-propietario).
La aceptación local no acredita Stripe Sandbox o Firebase integrados, capacidad
real del Portal, entrega de avisos ni aprobación jurídica. Los defaults y la
observación cerrada `remotev1-00014-vog` se conservan; no hay autorización de
recursos, secretos, IAM, despliegues, admisiones, activaciones o pagos.

## Aceptación refinada del propietario sobre19c43a3

Cloud Shell sobre19c43a3018cea427161d21796bd846a549e94ca6, rama actualizada
por fast-forward y Node24.22.1: check:billing y check:remote-client aprobados;
Auth, Firestore1.22.0 y Storage1.1.3, solo demo-fullhouse-remote. Suite
financial-staging:emulator **3/3**, cero fallos/omisiones, salida0,
12337.355286ms y cierre correcto. Ejecución comunicada por el propietario,
no una nueva ejecución de Codex.

Aceptación personal de la versión refinada: **12/12**. Incluye modal,
consentimiento/retorno de documentos, Checkout sin pago, sesión restaurada,
Premium, cancelación/reactivación simulada, cinco documentos, aislamiento y
paletas. El contenido y diseño de los cinco documentos fueron aceptados
favorablemente; siguen siendo provisionales, sin aprobación jurídica definitiva.

Se registran aparte las observaciones de refresco que interrumpe la oferta,
consentimiento/botón, presentación del modal, destello durante restauración y
mensajes de membresía/reactivación. La aceptación funcional no las da por resueltas
ni acredita servicios integrados reales. La nueva revisión es solo cliente:
backend y contrato emulado conservan la aceptación3/3 sobre19c43a3; los planes
deberán regenerarse por cambios de fuente/commit, sin heredar autorizaciones.

## Aceptación del propietario sobre11b8b7a, previa al refinamiento

Cloud Shell confirmó rama/commit, Node24.22.1/npm11.19.1 y
Node22.23.5/npm10.9.9; instalación con locks, check:billing y
check:remote-client aprobados. Auth, Firestore1.22.0 y Storage1.1.3,
exclusivamente demo-fullhouse-remote: **3/3**, cero fallos/omisiones, salida0,
5350.382864ms y cierre correcto. Casos: Auth emulado independiente de App Check
sintético/inyección/controles; evento firmado duplicado y Premium con TX emuladas,
fotografía privada/Free aislados; gestión con datos pausados y cierre idempotente
con cabezas/uso/recibos conservados. Ejecución del propietario, no de Codex.

Auditoría comunicada durante esa instalación: raíz15 (12 moderadas,3 altas),
billing0 y remote0. Sin actualización de dependencias ni audit fix.

Demo aceptado personalmente **12/12 recorridos**: acceso Free, presentación
Premium, documentos, bloqueo sin consentimiento, pago simulado tras aceptar,
regreso sin pagar/Free, pago/Premium, Premium tras recarga y nuevo acceso,
fotografías ficticias persistentes, documentos con Premium, cancelación conservando
período y segunda cuenta Free. Es aceptación funcional local, con incidencias
posteriores de actualización, sesión y contratación; no acredita servicios reales.

El refinamiento modifica el contrato de presentación financiera y los textos.
La aceptación3/3 permanece vinculada a11b8b7a; la suite final deberá repetirse
por el propietario en Cloud Shell. No se hereda su aprobación a código nuevo.

## Evidencia previa de Codex, conservada (antes del refinamiento)

| Ejecución | Resultado / alcance |
| --- | --- |
| Node24.22.1, suite focalizada |53/53 en la ejecución conservada; módulo final16/16 tras dos guardas adicionales. Son14 casos solapados, no69 distintos |
| Node22.23.5, focalizadas más arranque empaquetado |57/57 en la ejecución conservada; módulo final16/16 tras las guardas. Los cuatro arranques no afectados se conservan: Functions Framework; endpoints reales empaquetados, HTTP **solo loopback**, claves sintéticas efímeras y ninguna API de Stripe autenticada |
| `npm run check` | TypeScript y app.js sincronizados, sin escribir ni cambiar app.tsx/app.js |
| `npm run check:billing`, `npm run check:remote-client` | TypeScript comercial/cliente remoto y sintaxis aprobados; comprobación posterior del cambio de estado Auth incluida |
| Regresión general Node24.22.1, `npm test` |1082 casos:1076 aprobados,0 fallos,6 TODO históricos. No se declara BUG05 público resuelto |
| Chromium Linux,1440×960 y390×844 | Acceso normal al Planner/Mi cuenta, consentimiento, pérdida de respuesta y recarga con el mismo comando/ID, Free hasta confirmación del servidor simulado, Premium, Portal/cancelación y conservación del período pagado; enlaces legales tras contratar, visibilidad del panel con cinco valores de tema, salida y fullhouse-v01 conservado. Cero errores JS o solicitudes externas en esos recorridos |
| Chromium, estado Auth aislado | Misma instancia de User pasa de no verificada a verificada: panel financiero aparece aun sin Planner y con respuesta remota de error simulada. Logout limpia el ámbito visible; cero solicitudes externas |
| Preparación offline | Variantes trial/cerrada y cliente generados con UID/siteKey **sintéticos** y configuración Web pública oficial. Fuente/locks vinculados, recuperación sin secretos, scope de datos FIN-1/FIN-2 y base00014. Es muestra local, no un plan aprobado de recursos reales |
| Emuladores Auth/Firestore/Storage | **Pendientes**: descarga de Firestore1.22.0 bloqueada por CONNECT HTTP403; los tres casos no llegaron a ejecutarse. Sin fallback al proyecto real ni elusión de red |

Las ejecuciones Node22/24 se solapan; el módulo final tiene16 casos,14 ya presentes
en las ejecuciones53/57 y dos añadidos (recibo/ámbito y base local de demo). El registro de4/4 anterior al límite
se conserva, pero se verificó de nuevo el arranque afectado por la validación de
catálogo añadida. No se repitieron auditorías de infraestructura ni inspecciones
reales de PR35/37/39/41/45/47/49/50/51/54/56.

El ensayo Chromium usa servidor en memoria y SDK Stripe para firmas sintéticas,
no Checkout/Customer Portal alojados por Stripe. La comprobación de paletas es de visibilidad, no una revisión exhaustiva de
contraste o aceptación visual del propietario. La comprobación de estado Auth
usa un puerto Auth y fetch interceptados: no acredita Fraud Defense o Firebase
Auth reales en estos endpoints. Windows/Chrome, Firefox, WebKit y móviles físicos
no se han probado para PR57;390px es emulación de tamaño, no rendimiento móvil.

## Incidencias encontradas y corregidas

- Los enlaces legales estaban dentro del bloque ocultado al llegar a Premium;
  ahora continúan accesibles sin mostrar de nuevo el checkbox de contratación.
- Un fallo de red del demo llegaba como texto técnico de fetch; la acción
  financiera comunica incertidumbre y conservación del ID, sin prometer rollback.
- Un recibo administrativo queda vinculado a configuración/pareja de UID y su
  resultado se distingue del estado observado actual. Cambiar el ámbito o recuperar
  un cierre anterior no afirma un cierre vigente. La demo usa una base distinta
  de PR55 y no adopta sus candidatos o preferencias.
- El observador de Auth solo comparaba el objeto User; ahora también observa
  emailVerified para no perder la transición de verificación sobre la misma instancia.
- Primera regresión general:1072 aprobados,2 fallos,6 TODO. Uno era una expectativa
  heredada de lifecycle que pedía00010 aunque su proveedor ya fijaba00012 en main;
  el test verifica ahora00012 y conserva/rechaza explícitamente la identidad histórica.
  El otro construía un plan fiscal con fuentes nuevas y lo hacía pasar por aa07;
  la fixture positiva se aisló en memoria con ancla sintética y **se añadió rechazo
  del plan regenerado por el ejecutor de producción**. No se cambió el escritor,
  el diagnóstico, sus constantes, los registros del propietario o sus hashes reales.
  Los15 casos fiscales y el caso lifecycle afectado pasaron; luego la general quedó
  en1074/0/6. Tras las dos regresiones nuevas y los ajustes finales se ejecutó
  de nuevo:1076 aprobados,0 fallos,6 TODO (1082). No se eliminaron, omitieron ni relajaron pruebas para ocultar fallos.

La última validación de metadata de alta Auth (UID exacto, booleanos y fecha
finita posterior a la preparación) se comprobó después con16/16 del módulo en
Node22/24; no se repitió la general por este endurecimiento acotado. Los cuatro
arranques empaquetados y el resto de componentes no cambiaron.

## Evidencia del propietario preservada, sin ampliarla

La aceptación PR56 de precio inclusivo, Portal y solo Cards se conserva en
[su informe](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md), junto al resultado incierto
original, conciliación neta y límites de reconstrucción histórica. Sus claves
expiraron según su confirmación. Codex no volvió a usarlas ni ejecutó otra lectura.

La observación cerrada de datos sigue siendo `remotev1-00014-vog`, release
`ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
No se reemplazan las identidades PR35/41/43/45/47/49/50/51 ni se afirma una nueva
verificación operativa. FIN-1/FIN-2 no se crearon; A/B/C/D/MAIL-1 y E no se tocaron.
No existe aceptación integrada de Stripe/Firebase reales del propietario para PR57.
Los emuladores y el demo posteriores sobre11b8b7a se registran arriba por separado.

## Bloqueos registrados antes de la aceptación19c43a3 (historia)

1. Revisar la implementación y borradores comerciales. Aportar responsable,
   contactos/fiscalidad/URLs y aprobarlos antes de habilitar Checkout. No hay
   condiciones comerciales definitivas ni usuarios externos autorizados.
2. Cloud Shell: con Node24.22.1 y las dependencias del lock,
   `npm run test:financial-staging:emulator`. Deben pasar los tres casos contra
   demo-fullhouse-remote; después generar planes finales con Node22.23.5, IDs
   nuevos y versiones concretas. No aprobar hashes del ejemplo sintético local.
3. Aprobar separadamente credenciales restringidas, Secret Manager, mínimo IAM,
   cada deploy, binding de transporte, Hosting y admisiones de FIN-1/FIN-2. Seguir
   [el único procedimiento de aceptación/cierre](COMMERCIAL_FINANCIAL_STAGING.md).

No están probados: permisos efectivos de nuevas SA/claves, metadatos reales de
estas funciones y secretos, invocación real, webhook Dashboard, suscripción/pago
Sandbox, entrega de avisos financieros ni gestión real de derechos/almacén en esa
integración. Los validadores pueden detenerse ante metadata inesperada; no se
ampliarán permisos o equivalencias por suposición.

El presupuesto/alertas no son un techo de gasto; faltan costes operativos medidos,
retención legal/financiera, privacidad/custodia/baja, soporte y revisión compatible
de tooling/tar. No se actualizaron dependencias o locks ni se ejecutó npm audit.
Se conservan UX aplazada PR53/55, bienvenida opcional sin aceptación, BUG05/seis
TODO y retirada del ZIP594dad0; ninguna distribución se certifica libre de malware.

## Refinamiento de19c43a3 posterior a11b8b7a (evidencia histórica)

Checkpoints publicados:75c16ca (caché/estados/modal/sesión ficticia),092dd0e
(documentos v2, contrato y regresiones),b9694ee (guardas antes del envío, foco y
aviso de sesión visible sin Planner tras reinicio). El commit final aparece en el historial
de la rama y en la PR; los planes anteriores no autorizan los bytes nuevos.

- Reproducción de Codex en la distribución anterior: compra inicialmente habilitada,
  deshabilitada tras31s/foco/alternar casilla; recarga vuelve al acceso. No se
  utilizó un servicio real para reproducirlo.
- Caché financiera compartida por el ciclo de vida real/demo: foco, visibilidad,
  comprobación periódica30s y canal UID/proyecto, mínimo5s automático y backoff60s.
  No acepta una respuesta anterior a una invalidación. En el demo, las consultas
  de presentación de permisos reutilizan esa vista para evitar duplicaciones;
  el permiso efectivo de fotografías sigue siendo del almacén.
- Estado de contratación acreditado por servidor: Customer sin suscripción no
  presenta gestión; Checkout abierto se continúa; suscripción pendiente se gestiona;
  historial terminado conserva gestión y permite contratar cuando procede.
  Una suscripción conocida que desaparece de la consulta queda en atención.
- Revisión modal sin casilla anticipada, consentimiento vacío y versionado; abrir,
  cerrar, leer o marcar no prepara Customer/Checkout/comando. Se vuelve a verificar
  vigencia, cuenta y condiciones tras proteger el comando, antes del envío. Un
  intento incierto conserva ID/condiciones y no se sustituye al cambiar documentos.
- Sesión ficticia PR57 validada en servidor RAM al recargar, separada de PR55 y de
  otras cuentas. No contraseñas o credenciales Firebase/Stripe persistidas. Logout
  revoca el acceso; reiniciar el servidor exige reautenticarse sin borrar IndexedDB.
  sessionStorage puede heredarse al duplicar una pestaña; no equivale a otro perfil.
  La política real de Firebase Auth no se cambió.
- Reactivación simulada conserva suscripción, factura, período y fechas. El
  candidato real únicamente abre el Portal existente y vuelve a consultar al
  servidor: capacidad efectiva de reactivación Sandbox **pendiente**, sin cambios
  de configuración, permisos o nuevos métodos monetarios.
- Cinco borradores sandbox-terms-v2, actualizados12dic2026: introducción, resumen,
  índice, secciones, ejemplos y decisiones del responsable. Contactos reales no
  inventados; borrador o hash legal distinto sigue bloqueando Checkout en servidor.

### Pruebas nuevas de Codex (locales y sintéticas)

| Comprobación | Resultado y límite |
| --- | --- |
| Node24.22.1, `test:financial-staging` |62/62, cero fallos. Incluye7 regresiones nuevas; las cifras previas se solapan |
| Node22.23.5, focalizadas y arranque empaquetado |66/66:62 casos más4 Functions Framework en loopback. Sin API autenticada |
| General Node24, `npm test` |1089 casos,1083 aprobados,0 fallos,6 TODO históricos. Ajustes finales del demo/modal después de esta general cubiertos por checks, navegador y ZIP focalizados |
| `check`, `check:billing`, `check:remote-client` | Aprobados; se conservan app.tsx/app.js, dependencias/locks y runtimes. package.json solo amplía comandos de pruebas |
| Chromium Linux1440×960 y390×844, demo | Modal/lectura >31s y regreso/alternar aceptación/refresco automático; abrir/cancelar sin comandos, mismo ID tras pérdida de respuesta/recarga, misma sesión Checkout, Premium solo tras servidor, cancelar/reactivar, documentos con ambos planes, cinco paletas reales, otra cuenta y logout. Cero errores JS/solicitudes externas |
| Candidato real con fetch/Auth/App Check sintéticos | Sin Planner: foco/periódico/canal de la misma cuenta, otra cuenta sin invalidación, backoff, plan visible pero no habilitado tras fallo. Misma instancia User verificada y logout conservados |
| Carrera antes del envío | Pausa en protección del intento: estado antiguo, documentos distintos o cuenta cambiada impiden enviar; contenido pendiente sin reescribir. Suscripción pendiente e historial terminado presentan las acciones distintas |
| ZIP final extraído, servidor Node22, Chromium1440/390 | Acceso normal, Planner, modal con foco inicial al título/teclado/cierre, cinco paletas y cinco documentos, recarga validada y reinicio RAM con aviso visible, bases locales presentes y fullhouse-v01 intacto. Read-back de26 archivos idénticos. Es Linux, no nueva aceptación Windows |
| Emuladores del contrato refinado19c43a3 | En ese checkpoint quedaron pendientes en Codex; el propietario los aprobó después3/3 sobre19c43a3, como se registra arriba. No se atribuye a Codex esa ejecución |

El recorrido intensivo encontró el límite técnico20 consultas/minuto antes de
la reactivación. Se mantuvo el rechazo y el backoff; no se aumentó ni reinició la
cuota. La suite deja pasar60s entre la fase de recuperación/recargas y el Portal.
Los primeros intentos también detectaron sincronización de tests (esperar la
navegación del popup y usar la acción Continuar contratación) y una comprobación
de paleta que cambiaba el body en lugar de la paleta del Planner; se corrigieron
los recorridos y se comprobó el color efectivo. No se relajaron las protecciones.

La distribución final y capturas están enlazadas desde la entrega; su checksum
solo acredita identidad de bytes, no certificación antivirus. ZIP594dad0 continúa
retirado; no se recomiendan excepciones. Microsoft/clasificación y tooling siguen
pendientes. Auditoría comunicada15/12moderadas/3altas, billing0/remote0 pertenece
al propietario y a11b8b7a; Codex no repitió audit ni modificó las dependencias.

No probados en esta revisión: Windows/Chrome físicos, Firefox/WebKit/teléfonos,
Stripe/Firebase integrados, capacidades reales del Portal, entrega de avisos,
configuración/secretos/IAM efectivos, costes de carga y obligaciones comerciales.
Defaults y00014-vog cerrados. Sin nuevas cuentas reales, claves, solicitudes
autenticadas, infraestructura, admisiones, pagos, despliegues o merge.

## Fluidez y presentación posterior a19c43a3 — solo cliente

Checkpoint inicialf6973f1; validación funcional7b52ed0 y cierre de presentación4b4c7b2a7569c490307c981f91a2bc91a5627290.
Se conserva la aceptación3/3/12/12 del propietario sobre19c43a3, con sus
observaciones separadas. La revisión local posterior quedó aceptada 6/6 sobre
c3030b2, como se registra arriba; las pruebas siguientes son las previas de Codex.

Reproducción local previa: al recuperar el foco una oferta reciente se
invalidaba/deshabilitaba, igual que Continuar al pago con casilla marcada.
En esa ejecución recuperó disponibilidad sin alternar la casilla: no se atribuye
una causa no demostrada al bloqueo persistente comunicado. La corrección separa
presentación y autorización y prueba explícitamente la recuperación automática.

- Foco ordinario sin descartar la confirmación; expiry30s, epoch, deduplicación,
  mínimo5s, backoff60s y límites20/min intactos. No aumenta consultas de datos
  vigentes. La oferta abre revisión; Checkout espera una comprobación vigente
  antes del comando durable y vuelve a validar al enviarlo. Cambios de cuenta,
  precio/política/textos/permisos y carreras siguen bloqueando.
- Casilla preservada si el contenido/cuenta no cambia; respuesta idéntica vuelve
  a habilitar sin alternarla. Incidencia real se explica también dentro del modal.
  Popup de preparación muestra comprobación, y cerrarlo antes del envío no
  inicia otro pago. Comandos inciertos mantienen contenido e identidad.
- Modal positivo, beneficios50/50/100, fotografías y ventana activa365 con
  condiciones. Nombre Obtener Premium aun con Checkout abierto; se reutiliza
  la misma sesión. Mi cuenta dice Membresía activa, no nuevo pago tras reactivar;
  el simulador confirma esa acción solo con respuesta/lectura del mismo período.
- Carga desde HTML, logotipo oficial, reducción de movimiento, sin mínimo
  artificial y recuperación acotada. Reutiliza config/CSS públicas, no una nueva
  ruta del servidor. Conexión fallida conserva sesión ficticia para reintento;
  inválida no se presenta como desconexión ni borra candidatos. Política real de
  Firebase Auth sin cambios. Candidato real preparado, sin ensayo real de su carga.

| Prueba focalizada de Codex | Resultado / alcance |
| --- | --- |
| Node24.22.1 y Node22.23.5 |12/12 en cada uno, cero fallos/omisiones. Incluye7 casos conservados y5 de fluidez/carga; primera iteración fue11/11 antes del caso de inventario de fuente. No sumar como casos independientes |
| check:billing y check:remote-client | Aprobados tras el cierre de cliente; dependencias/locks intactos |
| Chromium, límites cliente sintéticos | Foco/visibilidad repetidos sin consultas extra mientras está vigente; oferta antigua abre revisión, pago explícito espera respuesta, sin comando previo. Invalidación real bloquea; contenido idéntico recupera disponibilidad sin alternar. Documentos/política/precio/cuenta/offline bloquean, backoff y recuperación automática conservados |
| Chromium1440/390, demo completo | Documento31s y regreso sin alternar; modal/consentimiento, mismo ID y Checkout tras pérdida de respuesta/recarga, Premium, cancelación/reactivación, Membresía activa sin Pago confirmado, cuentas, logout y cinco paletas. Cero errores JS/solicitudes externas |
| Chromium, arranque | HTML ocultó presentación antes del bundle y mientras se retenía la respuesta de sesión. Sesión restaurada, conexión fallida/reintento con la misma capacidad, reinicio RAM/inválida, bases presentes/fullhouse-v01 intacto, movimiento reducido y explicación sin JS |
| Candidato financiero offline |19 archivos, carga en HTML y configuración existente, legalHash preservado, parámetros/UID/siteKey sintéticos. No es despliegue ni plan autorizado |
| ZIP extraído, servidor Node22.23.5 |26 archivos leídos y comparados;1440/390, carga inicial sin destello, modal/foco/teclado/cierre, cinco temas/documentos, sesión, reinicio RAM, bases presentes y fullhouse-v01 intacto. Las cinco páginas son idénticas a las de19c43a3 |
| Backend/emuladores | Sin archivos de servidor/contrato/reglas/permisos editados: se conserva3/3 del propietario sobre19c43a3. No se repiten emuladores, auditoría, Stripe o suite general |

Los registros de Codex están en /tmp/fullhouse-pr57-fluency*. La suite de Portal
mantiene su pausa de ventana tras la ráfaga de recuperación, sin resets. Se corrigió
una comprobación visual para medir el fondo compuesto por gradiente en vez del
color transparente; la explicación noscript se comprobó directamente porque el
motor de búsqueda de texto del navegador de pruebas la omite. El caso de cierre
espera que la ventana sea observada como cerrada antes de soltar la respuesta,
sin esperas arbitrarias ni omitir la guarda. Al verificar sin JS y con movimiento
reducido, el reset global impedía mostrar la recuperación temporizada: se limitó
la excepción a un cambio de visibilidad de duración cero, sin movimiento y sin
reactivar el giro. La rama se volvió a comprobar en Chromium. No se relajó ninguna
validación financiera o de identidad.

Sin nuevas solicitudes autenticadas, secretos, IAM, recursos, despliegues,
admisiones, pagos o merge. Docs v2, backend, Firebase Auth y defaults no cambiaron.
00014-vog/ad46 es observación histórica conservada, no una inspección nueva.
La fuente/commit y el Hosting sí cambian: regenerar planes/hashes y obtener su
aprobación antes de cualquier operación real. Aceptar los documentos como
borradores no completa responsable/contactos/obligaciones jurídicas o fiscales.

La revisión local del propietario está completada; el Portal Sandbox real y la
integración FIN-1/FIN-2 continúan pendientes, junto a la preparación legal y
operativa. No Firefox/WebKit, Chrome Windows nuevo o móviles físicos de Codex.
Se conservan las tres mejoras visuales PR57 aplazadas y las siete tareas amplias PR53 (el loader aquí es
solo del candidato financiero), UX PR55, privacidad/custodia/baja, soporte/avisos,
costes, tooling/tar/avisos npm previos, Microsoft/ZIP594dad0 retirado, BUG05 y seis TODO.
El checksum identifica el ZIP, no certifica antivirus o ausencia absoluta de malware.
