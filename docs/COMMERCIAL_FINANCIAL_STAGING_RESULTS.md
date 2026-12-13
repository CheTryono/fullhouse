# PR57 · resultados y límites del candidato financiero

Base main `d8ff752784472fabc9b37de471aaceb93b83cfdb`, PR56 fusionada verificada.
Checkpoint de recuperación publicado: `a275ab9`; corrección de enlaces legales
Premium: `a5b2104`; scopes/recibos: `1830317`; último ajuste de metadata Auth: `4f22849`. Rama `feat/commercial-financial-staging-v1`, PR57 en borrador.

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

## Evidencia de Codex: solo local y sintética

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
No existe aceptación remota del propietario para PR57.

## Próxima comprobación y bloqueos indispensables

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
