## Aldante · PR68, inspección de planes conservados por función

Codex **32/32 Node24.22.1 y mismos32/32 Node22.23.5**, cero fallos/cancelaciones/
omisiones/TODO: once casos del lector (seis nuevos) y21 regresiones de contratos e
inspección. Fixtures técnicos de estado mixto/cerrado, respuestas GET y ZIP; no
aceptación real o emuladores. Ambos7/7 históricos y recuperación/estado actual son
evidencia del propietario, separada de estos resultados y sin consulta nueva de Codex.

```sh
node --test tests/financial-readback.test.cjs tests/financial-inspector.test.cjs tests/financial-staging.test.cjs
node --check scripts/inspect-financial-staging-release.cjs
```

Rechaza planes cruzados/alterados/arbitrarios, hash impreso con cadena incompleta,
secretos montados en cerrado, identidad/ZIP/imagen/IAM contradictorios y consentimiento
de otra selección/versión. Conserva fuentes y fechas; no genera planes financieros,
IDs o aprobaciones reales. PR69 sigue intacta/en borrador y su pin anterior del lector
no se adapta automáticamente. [Guía y límites](../docs/COMMERCIAL_FINANCIAL_INSPECTOR.md).
No se repiten Chromium,44 regresiones compartidas o infraestructura no afectados.
Pruebas históricas70/70, BUG05 y seis TODO globales conservados.

## Aldante · edición pública de Staging

Codex53/53 Node24.22.1 y mismos53/53 Node22.23.5, cero fallos/omisiones/TODO;
Chromium126 controles en cinco HTML1280/390, navegación/índices/identidad y separación
pública/privada, sin solicitudes externas o errores JS. Cinco casos nuevos más
integración afectada y compatibilidad legal. Privados/v2 intactos; fixtures técnicos,
no aprobaciones del propietario. No se repiten emuladores o infraestructura intactos.

```sh
node --test tests/legal-staging-v3.test.cjs tests/financial-v3-integration.test.cjs tests/financial-legal-v3.test.cjs tests/legal-v3.test.cjs tests/legal-publication.test.cjs tests/financial-experience.test.cjs
node tests/browser/legal-staging-v3.cjs
```

[Resultados y límites](../docs/COMMERCIAL_STAGING_PUBLIC_LEGAL_RESULTS.md).
La evidencia del propietario18/18 corresponde al candidato privado de PR66, no
al HTML nuevo ni a operaciones de Codex. BUG05/seis TODO históricos siguen abiertos.

## Aldante · integración financiera v3 local

Codex:86/86 Node24.22.1 y mismos86/86 Node22.23.5, cero fallos/omisiones/TODO;
1/1 adicional Node22 para arrancar los dos endpoints empaquetados cerrados.
TypeScript comercial/cliente remoto aprobado. Chromium1440/390: Planner/Mi cuenta,
documentos v3, Checkout sin pagar, pago simulado, Portal cancela/reactiva sin nuevo
pago, dos cuentas aisladas y cierre de sesión, sin peticiones externas/errores JS.
No son Firebase/Stripe reales ni reglas emuladas. Cinco casos nuevos de integración
más45 de protección legal y36 regresiones; no se suman los casos de Node22/24.
Fixtures desechables, no aprobaciones del propietario. No se leyó revisión04.

Comandos y alcance: [informe integrado](../docs/COMMERCIAL_INTEGRATED_FIN_RESULTS.md).
Pruebas nuevas: `financial-v3-integration.test.cjs`, `financial-v3-flow.test.cjs`,
`runtime/financial-v3-startup.test.cjs` y `browser/financial-v3.cjs`.
V2/hash/contratos históricos y defaults cerrados; BUG05/seis TODO globales intactos.
La evidencia PR65 y del propietario que sigue abajo corresponde a sus commits.

# Cloud Shell, Node24.22.1, tras instalar remote con Node22 como indica la guía:

## Aldante · futura selección financiera v3 y diagnóstico de requisitos

Codex: **45/45 en Node24.22.1 y45/45 en Node22.23.5**, mismos casos focalizados,
cero fallos/cancelaciones/omisiones/TODO en la selección. Diez casos nuevos:
binding de metadatos sintéticos, rechazo de versiones/proyectos/booleans/aprobaciones
o hashes antiguos, v2 por defecto, gate anterior a lectura/escritura FIN,
diagnóstico sin privados por defecto y sin filtraciones al fallar, pendientes
Sandbox/live e inventario de los cinco textos. No se genera un plan positivo.

```sh
node --test tests/legal-publication.test.cjs tests/legal-v3.test.cjs tests/financial-legal-v3.test.cjs tests/financial-experience.test.cjs
node --check commercial/financial-legal-v3.cjs
node --check scripts/check-financial-legal-readiness.cjs
```

Sintaxis CommonJS comprobada en Node22/24. No se repite navegador: HTML/CSS/textos
aceptados visualmente no cambian. Las pruebas no inventan una identidad para
superar validaciones ni leen la ficha real; las aprobaciones de metadatos de
prueba no son aprobaciones del propietario. El cotejo privado positivo completo
queda para él. No se generaron FIN/48h/cuentas, artefactos o aprobaciones reales.
Guía y comandos de diagnóstico: [integración v3](../docs/COMMERCIAL_FINANCIAL_LEGAL_V3.md).
BUG05 y seis TODO históricos permanecen pendientes.

## Aldante · privacidad v3 con identificación única al final

Codex: **35/35 en Node24.22.1 y35/35 en Node22.23.5**, mismos casos focalizados,
cero fallos/cancelaciones/omisiones/TODO en la selección. Actualiza la presentación
del aviso y verifica nombre/domicilio una vez en cada documento, un correo por
documento, aviso con correo de privacidad en su apartado final, declaración fiscal
completa una vez en Términos y datos/hash de entrada intactos. Conserva las pruebas
de índices, puntuación, escape, enlaces, v2 y bloqueo de publicación.

```sh
node --test tests/legal-publication.test.cjs tests/legal-v3.test.cjs tests/financial-experience.test.cjs
node tests/browser/legal-v3.cjs
```

Chromium: **86 comprobaciones** en cinco HTML, ventanas1280/390px (no teléfono
físico), con navegación al apartado del responsable desde el índice. Respuestas
locales en memoria, red deshabilitada, cero solicitudes externas/errores JS.
Sin lectura de ficha real, aprobación o modificación de revisiones privadas.
No se repitió `file://`: la limitación previa del entorno sigue documentada y la
apertura directa de los HTML regenerados queda para el propietario. BUG05 y los
seis TODO históricos conservan su estado. No hay suites generales o remotas nuevas.

## Aldante · presentación de los cinco HTML legales v3

Codex: **34/34 en Node24.22.1 y34/34 en Node22.23.5**, mismos casos focalizados,
cero fallos/cancelaciones/omisiones/TODO en la selección. Tres regresiones nuevas:
inicio de Términos e identidad final/Privacidad inicial; una numeración por índice
con destinos conservados; puntuación de domicilios técnicos con/sin punto, negritas
y bytes/hash de entrada inmutables. V2 y la barrera siguen cubiertos.

```sh
node --test tests/legal-publication.test.cjs tests/legal-v3.test.cjs tests/financial-experience.test.cjs
node tests/browser/legal-v3.cjs
```

Chromium con ventanas de1280 y390px (ancho móvil, no teléfono físico):
**76 comprobaciones**, cinco documentos, índices
y enlaces pulsados, cero solicitudes externas/errores JS. Son HTML con cadenas técnicas
suministrados por interceptación local en memoria, con red deshabilitada; no una cuenta,
ficha o revisión del propietario. `file://` devolvió `ERR_BLOCKED_BY_ADMINISTRATOR`;
no se desactivó esa política ni se acredita apertura directa en este entorno.
La nueva revisión real y apertura local quedan para el propietario después de integrar.
No se repiten suites generales o de infraestructura. BUG05 y seis TODO históricos pendientes.

## Aldante · generador v3 privado, publicación desactivada

Codex: **31/31 en Node24.22.1 y31/31 en Node22.23.5**, mismos casos focalizados,
cero fallos/cancelaciones/omisiones/TODO en la selección. Incluye los veinte de
compatibilidad/barrera/experiencia y once del generador, navegación offline,
matriz de privacidad, escape, texto fiscal completo, coherencia de campos,
alteraciones de HTML/datos/textos/CSS, rutas privadas y bloqueo de publicación.
No se usa una identidad ficticia para aprobar una ficha: los positivos de HTML
y huellas son bytes técnicos. No se leyó una ficha real ni se ejecutó una revisión
privada completa con datos del propietario; esa aceptación queda para él.

```sh
node --test tests/legal-publication.test.cjs tests/legal-v3.test.cjs tests/financial-experience.test.cjs
node --check commercial/legal-content-v3.cjs
node --check scripts/legal-publication-review.cjs
```

Sintaxis CommonJS comprobada en ambos runtimes. No hay TypeScript, backend o
contratos financieros modificados que requieran recompilación/suite remota.
No se repiten suites generales, navegador o emuladores intactos. Evidencia local:
`/tmp/aldante-legal-v3-generator-node24.log` y `/tmp/aldante-legal-v3-generator-node22.log`.
Los seis TODO históricos y BUG05 siguen pendientes. [Guía privada](../docs/COMMERCIAL_LEGAL_PUBLICATION.md).

## Aldante · propuesta de cinco documentos legales v3

Solo Markdown, sin cambio de generador, versión activa o aprobaciones. Textos y
guía: [revisión v3](../docs/legal-v3/README.md). Codex ejecutó los mismos20 casos
de barrera/publicación y experiencia financiera en Node24.22.1 y22.23.5:
**20/20 por versión**, cero fallos, cancelaciones, omisiones o TODO en la selección.
Rechazo de pendientes, preservación de v2 y bloqueo antes de generar Hosting
continúan aprobados. La prueba no aprueba los textos ni verifica datos del responsable.
No hay nueva recepción de correo o operación de Firebase/Stripe acreditada por Codex.

```sh
node --test tests/legal-publication.test.cjs tests/financial-experience.test.cjs
```

No se reconstruyen artefactos o clientes ni se repiten compilaciones, emuladores,
navegador, suite general o ensayos remotos de componentes intactos. BUG05 y los seis
TODO históricos conservan su estado; los datos del buzón proceden del propietario.

## Aldante · barrera legal, v3 inactiva

Codex:20/20 en Node24.22.1 y20/20 en Node22.23.5, los mismos casos (13 nuevos y
7 de experiencia financiera conservada). Solo local, sin generar planes FIN.
Positivos de huellas/archivos con bytes técnicos, sin inventar datos de operador.
V2 intacta, v3 no activa y Hosting bloqueado antes de escribir; marcadores,
aprobaciones divergentes, cambios posteriores, UTF-8 inválido, enlaces, permisos
privados y separación de Git comprobados. No publicación real o positiva de v3.

```sh
node --test tests/legal-publication.test.cjs tests/financial-experience.test.cjs
node --check commercial/legal-publication.cjs
node --check scripts/legal-publication-review.cjs
node --check scripts/build-financial-staging-page.cjs
```

[Procedimiento privado y límites](../docs/COMMERCIAL_LEGAL_PUBLICATION.md).
Sin suite general, emuladores, Chromium o auditorías no afectadas repetidos.

## Aldante · transición de identidad pública

Codex, Node24.22.1: TypeScript público, Auth, cliente remoto y comercial aprobados;
263/263 pruebas focalizadas, incluidos los cuatro casos del inspector de Staging.
Se conservan los casos
de guardado/aislamiento, guardas v1, JSON originales, cinco paletas, correos sin
envío y compilación habitual de 13 archivos sin conexión a remoteV1.
Chromium comercial aprobado a1280/1440/1920/390px y financiero simulado a1440/390px;
guía, formularios, cinco paletas, aislamiento, consentimiento, recuperación y guardas
conservados. Sin errores JS/solicitudes externas. Incidencias resueltas y límites:
[transición de identidad](../docs/COMMERCIAL_ALDANTE_IDENTITY.md#verificación-local).
No son nuevos ensayos de Firebase/Stripe reales ni aceptación manual del propietario.
Los seis TODO históricos y BUG05 permanecen pendientes fuera de la suite focalizada.

## PR57 · aceptación local completada y pruebas de fluidez conservadas

Propietario: **6/6 sobre c3030b21477839511658e25dac889dc1fc93f6a4**,
carga sin destello, oferta estable en cambios de pestaña, modal, consentimiento
tras más de 35 segundos consultando documentos, regreso sin pagar conservando Free y
reactivación sin anunciar un nuevo pago ni perder el período pagado. Aceptación
local completada y separada de los resultados automatizados de Codex de abajo.
Se conservan la aceptación inicial 12/12 sobre 11b8b7a y la refinada 12/12 sobre19c43a3.
No es aceptación de Stripe Sandbox/Firebase integrados ni aprobación jurídica.
La pausa al volver de Checkout para comprobar su resultado es aceptada; tres
mejoras visuales quedan aplazadas en el roadmap. La persistencia local observada
de la paleta entre ZIP/reinicio RAM no se convierte en una prueba de aislamiento.
Este cierre documental no ejecuta pruebas, compila o reconstruye artefactos;
los comandos siguientes son referencias de reproducción, no nuevas ejecuciones.

Propietario:3/3 emuladores sobre19c43a3,12337.355286ms/Node24.22.1,
cero fallos/omisiones/salida0;12/12 demo y documentos favorables como borradores.
El servidor/contrato emulado no cambian en esta revisión: aceptación conservada.

Codex: `test:financial-fluency`12/12 en Node24.22.1 y Node22.23.5 (7 casos
conservados más5 nuevos; no sumar ejecuciones como independientes). Checks
billing/remote-client aprobados. Chromium1440/390 conserva consentimiento tras
31s/documentos sin alternar, foco estable, mismo ID/Checkout, cancelación/
reactivación/Membresía activa, documentos/cuentas/logout y cinco paletas.
Fixture cliente verifica edad/invalidación/error, comprobación antes del comando,
cuenta/precio/política/textos distintos, backoff y recuperación sin alternar.
Arranque: HTML previo al bundle, sesión retenida/conexión/reintento/inválida,
movimiento reducido, explicación sin JS y copias locales conservadas. ZIP leído
26/26 y arrancado con Node22; candidato financiero offline19 archivos con loader
sin nuevas rutas públicas. No Windows/servicio real nuevo de Codex.

```sh
npm run check:billing
npm run check:remote-client
npm run test:financial-fluency
# Requiere Chromium Linux instalado en /usr/bin/chromium:
npm run test:financial-fluency:browser
# Recorrido completo del demo financiero y capturas, si cambia ese flujo:
node tests/browser/financial-staging.cjs
```

No se repiten emuladores, general o infraestructura. La general previa1083/0/6
es evidencia de la iteración anterior, no una ejecución nueva de esta revisión.
Los seis TODO/BUG05 y los pendientes comerciales siguen identificados. Detalles:
[guía](../docs/COMMERCIAL_FINANCIAL_STAGING.md) y
[resultados](../docs/COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).


## PR57 · refinamiento19c43a3, evidencia histórica

Evidencia del propietario sobre11b8b7a:3/3 emuladores (Node24.22.1,
5350.382864ms, salida0) y12/12 recorridos demo; no aceptación integrada real.
Se conserva separada de las ejecuciones de Codex. El contrato refinado de
estados/renovación fue aprobado después por el propietario3/3 sobre19c43a3.
La revisión cliente posterior lo conserva sin nuevos cambios de servidor.

Codex: `test:financial-staging`62/62 Node24; mismos62 más4 arranques empaquetados
Node22:66/66. General1089 casos,1083 pass/0 fail/6 TODO; ajustes finales de
cliente/demo cubiertos después por checks, Chromium y ZIP focalizados.
`test:financial-staging:browser`:1440/390, lectura31s/retorno, modal/consentimiento,
recuperación mismo ID/sesión, Premium/cancelación/reactivación, cuentas, logout y
cinco paletas. Caso de candidato sin Planner (fetch interceptado) y carreras antes
del envío conservan las guardas. Cero solicitudes externas/errores JS en recorridos.
La fase Portal espera60s tras la ráfaga de recuperación: límite20/min intacto,
sin reset o bypass. ZIP final: read-back26 archivos, Node22/Chromium, foco inicial,
teclado, documentos y reinicio RAM sin eliminar copias. No Windows nuevo.

```sh
npm run check:billing
npm run check:remote-client
npm run test:financial-staging
npm run test:financial-staging:startup
npm run test:financial-staging:browser
npm run test:financial-staging:emulator
```

Los3/3 anteriores no se atribuyen al código modificado. No se repitieron Stripe
inspecciones, IAM/infraestructura ni servicios reales. Documentación completa:
[guía](../docs/COMMERCIAL_FINANCIAL_STAGING.md) y
[resultados](../docs/COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).

## PR57 · candidato financiero de Staging

Codex: Node24 focal53/53; Node22 focal más cuatro arranques Framework57/57,
solo loopback. Tras dos guardas adicionales, módulo final16/16 en ambos (14 casos
solapados con los anteriores). La general final ejecutó1082 casos:1076 aprobados,
0 fallos,6 TODO.
Chromium1440/390 aprobó Mi cuenta/consentimiento/pago simulado/Portal, pérdida de
respuesta y recarga con el mismo ID, cinco paletas y conservación de fullhouse-v01.
Escenario adicional Auth: mismo objeto verifica correo, sin Planner, backend de
error simulado y logout aislado. No son Firebase/Stripe autenticados o Windows.

Tres emuladores pendientes: descarga Firestore1.22.0 bloqueada HTTP403 antes de
correr los casos; no se elude ni se usa el proyecto real. Cloud Shell, Node24.22.1:
`npm run test:financial-staging:emulator`. No atribuir esta suite al propietario
hasta recibir resultados. [Resultados completos](../docs/COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).

```sh
npm run test:financial-staging
# Node22.23.5 con dependencias raíz ya instaladas en Node24:
npm run test:financial-staging:startup
# Chromium de escritorio, servicios simulados:
npm run test:financial-staging:browser
```

El test lifecycle ahora distingue base00012 e identidad histórica00010. La fixture
fiscal positiva usa un ancla sintética solo en memoria y verifica que producción
rechace un plan regenerado con fuentes nuevas; aa07 y los registros del propietario
permanecen intactos. No se eliminaron o relajaron pruebas para aprobar la general.
No repetir auditorías históricas o inspecciones autenticadas para este candidato.

## PR56 · cierre de inspección real, evidencia del propietario

Sobre94426d411f752d19af98aec81cc08a9a01c1b0b9, el propietario ejecutó dos
lecturas con el plan807f2f37: primera con métodos adicionales; tras su corrección
manual en Dashboard, segunda read-only-checks-confirmed/writes:false. Evento8/8,
Portal11/11 y métodos8/8; cuenta/producto/precio inclusivo y solo tarjeta válidos.
Conciliación neta MXN aprobada, original incierto y sus archivos conservados; sin
GET históricos ni ausencia de otros escritores demostrada. Claves expiradas según
el propietario. [Evidencia completa y límites](../docs/COMMERCIAL_STRIPE_SANDBOX_RESULTS.md).

Esto no es una ejecución autenticada de Codex ni una prueba de suscripción,
webhook, Auth/App Check financiero, derechos o entrega de correos. Se mantienen
los resultados locales anteriores, sin repetir pruebas, builds o auditorías en
este cierre. [Siguiente ensayo, pendiente de autorización](../docs/COMMERCIAL_FINANCIAL_STAGING_PLAN.md).

## Conciliación fiscal · pruebas locales previas

`node --test tests/stripe-tax-diagnostic.test.cjs`: Codex15/15 por Node24.22.1 y
Node22.23.5, sin fallos/omisiones/TODO. Solo simulaciones y SDK interceptado:
seis GET, cero POST; anclas originales, regla limitada, precio/producto/both,
logs incompletos, evento, casos negativos y resultados independientes Portal/PM.
No se repiten las14 pruebas del escritor o suites generales. Resultado real del
propietario sobre c826576 se conserva incierto; el diagnóstico posterior aprobó
el estado neto sin sobrescribir ese resultado. No es una prueba de Codex.
[Guía/plan nuevo y límites](../docs/COMMERCIAL_STRIPE_TAX_RECONCILIATION.md).


## Precio Sandbox · operación fiscal preparada

`node --test tests/stripe-price-tax.test.cjs`: Codex14/14 nuevas por Node24.22.1 y
Node22.23.5, sin fallos/omisiones/TODO. SDK real con transporte interceptado,
registros locales sintéticos; sin Stripe autenticado. Cubre transición exacta,
no-op/bloqueos, alcance, carreras, huellas, durabilidad, incertidumbre y recuperación
sin POST. No repite ni amplía la aceptación histórica de infraestructura o PR55.
[Plan, permisos y consentimientos](../docs/COMMERCIAL_STRIPE_PRICE_TAX.md).


## Stripe Sandbox v1 · preparación cerrada

Codex:46/46 en Node24.22.1 y48/48 en Node22.23.5 (los46 anteriores más2
arranques de endpoints empaquetados con Functions Framework/loopback). TypeScript,
bundle cerrado, plan offline y guardas de código/cuenta/hash aprobados.
`npm run test:billing:sandbox`; con Node22, añadir
`npm run test:billing:sandbox:startup`.

SDK23.3.0/API2026-11-18.endive con respuestas interceptadas y firmas locales;
Firestore en memoria, sin emuladores ni Stripe/Firebase real. No repetir por esta
entrega las auditorías o ensayos anteriores. No es aceptación monetaria real ni
prueba nueva de IAM/correos/navegador. BUG05/seis TODO conservados. Resultados y
límites: [COMMERCIAL_STRIPE_SANDBOX_RESULTS.md](../docs/COMMERCIAL_STRIPE_SANDBOX_RESULTS.md);
[procedimiento y autorizaciones](../docs/COMMERCIAL_STRIPE_SANDBOX.md).


## PR55 · cierre documental y aceptación del propietario14/15

Commit funcional ensayado:8f2341c43a4454dbcccc22eadc5aaf4f673f243a.
El propietario confirmó14/15 satisfactorias en Windows/Chrome; bienvenida opcional
sin comprobar. Foto y guardado según su comprobación, sin atribuir hashes, recibos,
informes técnicos o controles de almacenamiento no comunicados. Administración
al volver a Gratis y ausencia de bienvenida quedan como observaciones aplazadas.

Fases del propietario separadas:17/17 iniciales con observaciones;5/14 focalizadas
con bloqueos y nueve sin comprobar;14/15 finales. Las49/49 Node22/24 y los ensayos
Chromium siguientes son **ejecuciones previas de Codex**, no pruebas del propietario
ni nuevas ejecuciones de este cierre. No se repitieron suites, builds o escaneos.

Seguridad comunicada por el propietario: excepción retirada, protección en tiempo
real activa, antivirus actualizado y examen completo sin amenazas pendientes;
VirusTotal≈60 motores/0 detecciones no verificado independientemente, examen
sin conexión omitido y clasificación Microsoft pendiente. No se certifica falso
positivo ni ausencia absoluta de malware. ZIP594dad0 retirado; investigación
estática y sus límites conservados.00014-vog y controles reales cerrados intactos.
[Detalle y resultados](../docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md).

## PR55 · estabilidad y reapertura tras594dad0 (preparación histórica)

Evidencia del propietario en aquella fase: **5/14 favorable**, nueve sin comprobar. No aceptación
final. Alerta grave de Defender: ZIP22026c80…5300 solo inspeccionado estáticamente,
no ejecutado; no hay antivirus ni falso positivo confirmado. Ver la
[guía y límites](../docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md). El helper de navegador
rechaza ese archivo antes de extraerlo. Los ensayos nuevos usan fuentes revisadas.

- 49/49 por Node24.22.1 y22.23.5:7 nuevos de estabilidad,3 de inspección estática,
  más39 afectados de pagos/beta/permisos/artefacto. Validan espera, timeout,
  eventos consolidados, visualización sin concesión, permisos de datos separados,
  reloj monotónico, límites de ambos servicios, lease/ID y períodos pagados.
- TypeScript Auth/remote-client/suscripciones aprobado.
- Chromium: distribución nueva extraída y sesión de más de tres minutos reales,
  >20 consultas acumuladas sin avance financiero, foco/visibilidad/inactividad,
  foto confirmada, administración/cancelación, límite técnico y recuperación de
  ventana, recarga con finanzas limitadas, candidato intacto y confirmación tras
  reintento. Expiración sin recarga, aislamiento, reinicio independiente con copia
  exportada/archivada exactamente, cancelar sin mutación y abrir vacío consentido.
- Regresiones afectadas reutilizadas: permisos/recuperación y20 combinaciones
  visuales, dos pagos, diez accesos y cuenta sin suscripciones1440/390. El acceso
  sobre ZIP final también ejecutado con Node22 y rutas Windows simuladas.
- ZIP7a9535c6…b072:368359 bytes,20 archivos, comparación estática con fuentes20/20.
  Windows/Chrome físico, Firefox, WebKit, móviles físicos y antivirus no probados.

```sh
npm run test:subscriptions:stability
node --test tests/subscription-archive.test.cjs tests/subscription-stability.test.cjs tests/subscription-permissions.test.cjs tests/billing.test.cjs tests/private-beta.test.cjs tests/billing-artifact.test.cjs tests/billing-demo-public.test.cjs
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:subscriptions:stability:browser
```

El runner prolongado requiere varios minutos reales. `--restart-only` comprueba
solo reinicio; no acredita lo anterior. No repetir suites generales o auditorías
históricas. No confundir consultas recuperadas automáticamente con reenvío de
pagos/cancelaciones ni con reintento de un guardado cuyo recibo debe inspeccionarse.
Fuentes compartidas añaden puertos de reloj con defaults compatibles; no se
despliega el backend. La evidencia siguiente es histórica. BUG05 y seis TODO
conservados, sin cobros, servicios reales, cambios IAM o activaciones.

## PR55 · permisos, recuperación de fotos y presentación

**Propietario:**17/17 favorables en Windows sobre e8d8dea, con observaciones y
fallo de permisos; no aceptación final. **Codex antes de corregir:** sobre su ZIP
exacto, segunda foto visible tras fin de Premium rechazada por servidor simulado;
primera foto y cabeza intactas. No se inspeccionó el servidor del propietario.

```sh
npm run check:billing
npm run check:auth
npm run check:remote-client
node --test tests/subscription-permissions.test.cjs tests/billing-demo-public.test.cjs tests/billing-artifact.test.cjs
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:subscriptions:permissions:browser
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:billing:startup:browser
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:billing:browser
npm run test:account-sections:browser
```

Codex:11/11 focalizadas por Node24.22.1 y22.23.5;7 son nuevas de controlador y
recuperación: respuesta invalidada/tier contradictorio/offline/cuenta antigua,
recibo conocido/base/candidato cambiado, falta de consentimiento y carrera de
cabeza. No se cambia el paquete enviado; el ID de la copia nueva es distinto,
archivo anterior exacto, texto más reciente confirmado y originales intactos.
21 regresiones de onboarding con Node24 aprobadas (32/32 junto a las11), incluida
compilación Staging habitual de13 archivos. TypeScript aprobado.

Chromium sobre el ZIP final extraído: foto confirmada; cancelación con fecha y
Premium conservado; fin sin recarga; revocación durante FileReader y durante la
petición retenida; servidor rechaza sin recibo/cambio de cabeza; cola/candidato
inmutables y originales conservados; cancelación y aplicación explícita de copia
permitida. Dos pestañas, otra cuenta aislada, informe seguro con hashes/cantidades
verificados;20 combinaciones en Mi cuenta/Portal (cinco paletas × dos superficies
× dos anchos1440/390) y Checkout en ambos anchos; bienvenida de prueba no escribe
preferencias. Los diez escenarios de acceso ZIP y dos pagos se repitieron por
los cambios compartidos; acceso ZIP también ejecutado con Node22. Sin errores JS
inesperados, solicitudes externas o desbordamiento en sus verificaciones.

`account-sections.cjs` usa la demo de onboarding **sin suscripciones** en1440/390:
seguridad, preferencias, recuperación, cierre, formulario protegido y fullhouse-v01
intacto. Encontró la búsqueda del botón de cierre cuando su contenedor ya estaba
separado del documento; se captura antes de moverlo, conservando handler/guardas.
No equivale a Windows/Chrome físico, Firefox, WebKit o teléfono físico.

ZIP actual:365295 bytes,20 archivos; SHA-256
`22026c80592296ae14462b56f85277d1dd951ec699b3bba28852690e528f5300`.
Runners aceptan el ZIP exacto mediante FULLHOUSE_BILLING_ZIP y nunca consultan
Firebase/Stripe reales. Sin esa variable, construyen/empaquetan/extraen en carpeta
nueva; no sustituyen la evidencia de los bytes entregados. Python3 solo para tests;
la distribución final necesita únicamente Node22/24.

No se repitieron suites generales, emuladores o auditorías históricas. No se
actualizaron dependencias, backend de datos/pagos, reglas o precondiciones de
infraestructura. Cambios de presentación requieren planes/artefactos nuevos antes
de cualquier despliegue futuro. Backend observado00014-vog y defaults cerrados.
La evidencia anterior siguiente permanece histórica; la aceptación de permisos
y presentación de este ZIP está pendiente del propietario.

## PR55 · acceso a la distribución ZIP y corrección de rutas Windows

Registro histórico de e8d8dea. La evidencia y el ZIP nuevos se describen arriba.

El propietario reportó bloqueo del Planner en Windows sobrebb97516. La evidencia
previa22/22 de pagos no cubría este problema de distribución y no lo descarta.
Codex reprodujo el ZIP anterior intacto con separadores Windows y observó los404
de React/ReactDOM. Se preserva su hash y la atribución en la guía.

- `node --test tests/billing-demo-public.test.cjs tests/billing-artifact.test.cjs`:
  **4/4** con Node24.22.1 y22.23.5. Lista pública portable, recursos privados
  denegados, aislamiento y artefacto sin secretos/endpoints reales.
- `npm run check:billing`: aprobado. Sin cambios de dependencias/locks.
- `FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:billing:startup:browser`:
  **10 escenarios** sobre el ZIP entregado: botón normal, Planner/Mi cuenta visibles,
  perfiles normal/privado, rutas Windows simuladas, desktop/móvil, cierre protegido,
  IndexedDB ausente/denegado/bloqueado/cuota y reintento, espera/cambio de cuenta,
  recursos404/reintento del iframe correcto. fullhouse-v01 y copia de otro UID
  conservadas; diagnóstico sin datos. Errores intencionales separados de positivos.
- `FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:billing:browser`:
  dos recorridos de pago1440/390 repetidos con clic normal, desde ZIP extraído.
- Arranque Node22 sobre el ZIP exacto con rutas Windows: recursos200 y privados404.
  La política de pagos y las46+13 regresiones previas no se repitieron; no cambió
  ese código. Sin suites generales, infraestructura, emuladores u operaciones reales.

Los runners nuevos requieren Python3 para ZIP y Chromium en el entorno de pruebas.
El ZIP final para Windows solo necesita Node22/24; no necesita Python/npm/red.
El entorno de Codex es Linux: **Chrome/Windows físico pendiente de aceptación**.
Backend00014-vog sin cambios, PR en borrador; no se autoriza despliegue o cobro.

## Suscripciones v1 · pruebas locales focalizadas

Requiere instalación adicional aislada: `npm ci --prefix billing --ignore-scripts
--engine-strict` (Node22/24). No modifica locks raíz ni remote.

- `npm run test:billing`:22/22 Codex en Node24.22.1 y22.23.5. Servicio con puertos
  en memoria, política de datos real, SDK Stripe para firma y serialización HTTP
  interceptada. Pago/pendiente/impago/renovación/cancelación/fin/reembolso/disputa,
  IDs estables, eventos repetidos/desordenados, dos cuentas, cierre y cuotas,
  fotos/revisiones/notas conservadas; artefacto sin secretos ni endpoints reales.
- `npm run check:billing`, `check:auth`, `check:remote-client`: aprobados.
- `npm run test:billing:browser`: Chromium escritorio1440 y móvil390, Checkout y
  Portal simulados, cancelación, expiración, descarga y fullhouse-v01 intacto;
  sin errores JS, desbordamiento horizontal o solicitudes externas. No equivale
  a teléfono físico. Capturas en examples/subscriptions.
- Regresiones afectadas repetidas:46/46 (`auth-*`, commercial-onboarding,
  private-beta) y13/13 remote-client, Node24.22.1. Incluyen compilación Staging
  habitual de13 archivos. No se repitieron suites de infraestructura, emuladores
  ni ensayo real; no se declaran resultados nuevos de BUG05 o seis TODO.
- `npm run plan:billing`: plan offline; no permiso de ejecución. Nuevo paquete
  Stripe23.3.0 auditado sin avisos. Auditorías previas de tooling permanecen abiertas.

No es evidencia de Stripe Sandbox, cobro real, recepción remota de webhooks ni
concurrencia de Firestore real. Aceptación del propietario todavía pendiente.
Ver docs/COMMERCIAL_SUBSCRIPTIONS.md para Windows y pruebas posteriores.

## Auth y correos · PR54 aceptada16/16 por el propietario

Cierre sobrebc90202: el propietario confirmó16/16 reales, sin observaciones.
Recepción de verificación y recuperación en español, verificación/acceso/bienvenida,
contraseña anterior rechazada/nueva aceptada, enlace usado rechazado y meta local
conservada. Plantillas nativas con asuntos/cuerpos bloqueados, proveedor integrado
y controlador nativo confirmados. Hosting autorizado/publicado por el propietario
y HTML comparado byte a byte. Su Cloud Shell confirmó TS,12/12 Auth y4/4 inspector.
No se repite ninguna prueba, auditoría, build o despliegue en este cierre.

Evidencia **anterior de Codex**, separada: base d8823c8, Node24.22.1; ejecutó check:auth,12/12 pruebas Auth existentes
(aislamiento/UID, bloqueo previo a verificación, sesiones/borradores/revocación) y
4/4 del inspector de artefacto (proyecto/dominio/app/emulador, archivos privados,
endpoint remoto, configuración no exclusiva de Hosting y defaults abiertos rechazados).
Build local real configurado:13 recursos públicos de fullhouse-staging, sin conexión
a remoteV1. La inspección no consulta servicios ni demuestra entrega o validez del
controlador actual. Se conserva la evidencia emulada de PR53; no se repite.

```sh
npm run check:auth
npm run test:auth
node --test tests/commercial-auth-email.test.cjs
npm run build:staging
node scripts/check-auth-email-staging.cjs dist-staging
```

Comandos de referencia histórica, no una solicitud de repetición. No se acredita
sincronización remota, entrega a todos los proveedores, caducidad natural, cambio de
dirección ni apertura comercial. Revisión previa: propietario17 (12 moderadas/5 altas),
posterior Codex19 (14/5); producción propietario0. Tar7.5.21 ya no está exento;
excepción solo para el Hosting estático revisado. Sin cambios de código, locks o
artefactos en este cierre, ni eliminación de MAIL-1. Pendientes de diseño conservados. [Procedimiento](../docs/COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md) ·
[Resultado local](../docs/measurements/commercial-real-auth-email.json).

## Primera experiencia comercial v1 · cuenta, guía y apariencia integradas (PR53)

Cierre exclusivamente documental sobre `03b4dc6666a4c78f5dcc23aa835ed70a100f4a39`: el
propietario informa **8/15 aprobadas** y acepta avanzar con mejoras aplazadas. Los
casos restantes no se declaran aprobados. Las ejecuciones siguientes son anteriores;
no se repitieron pruebas ni compilaciones. El parpadeo de «Metas con dirección»
permanece pendiente: las aserciones sintéticas de opacidad no prueban su resolución.

- Codex, Node24.22.1:52/52, sin fallos/omisiones/TODO:21 onboarding/presentación,
  8 Auth,4 Planner por cuenta,16 async-save y3 controles/planes. Preferencias existentes,
  fallo de almacenamiento, ámbito revocado, recuperación/eliminación y geometría.
- 194/194 regresiones públicas. Se conservan los seis TODO históricos de otras suites
  y BUG05; no se declara resuelto ni se retiran casos para aprobar esta entrega.
- npm run check: TypeScript y app.js sincronizados; check:auth y check:remote-client
  aprobados. Builds cerrados de demo, Staging13 archivos y beta comprobados.
- test:onboarding:browser:1280×900/1440×900/1920×900/390×844, iframe a ventana
  completa sin barras comerciales, guía flotante abierta/cerrada, controles reales
  destacados y accionados manualmente, navegación, ayuda realmente pulsable junto
  al formulario o en un diálogo accesible cuando no cabe, confirmaciones y cierre protegido.
  Bienvenida central solo con registro nuevo, nueve pasos, adaptación de preferencias,
  X/Escape/fuera sin perder valores; guía general puede minimizarse ante falta de espacio.
  Diez combinaciones de apariencia por tamaño: colores calculados de main/panel y
  píxel PNG de fondo sin sombras; contrastes representativos4.5:1,
  preferencias y cuentas separadas, originales v1 intactos. Planner público sin cuenta
  conserva guardado y recarga; movimiento normal/reducido y píxeles animados sin
  alterar el contenido, aserciones acotadas de opacidad al desplazar y transición al
  Planner. No es una comprobación completa del parpadeo observado por el propietario.
  Capturas sintéticas, sin solicitudes a Firebase real.
- FULLHOUSE_ONBOARDING_BROWSER=1 node tests/browser/private-beta.cjs: tres perfiles,
  SDK/Planner e IndexedDB nativos, todo el tráfico de servicios interceptado. Mantiene
  acuse perdido/recarga/recibo, cuota/conflicto, aislamiento, Premium ficticio,
  restauración y descargas. Recuperación con iframe inerte y consulta de confirmados
  sin perder el candidato ni generar otra operación. Cancelar cierre con formulario
  cerrado conserva exactamente el paquete pendiente exportado y uso. No se relajan guardas.
- test:auth:emulator: dos recorridos1280/390, demo-fullhouse-auth con SDK real,
  Auth/Hosting emulados. Registro/verificación/código usado/tipo incorrecto,
  contraseña anterior/nueva, red fallida, borrador protegido y A/B. Paleta y modo
  de A conservados tras recarga; B empieza independiente. Sin entrega de correo
  o proyecto real. Drivers adaptados a abrir Mi cuenta, sin clics forzados.
- Evidencia del propietario separada: aceptación inicial favorable en Windows,
  Node22.14.0/Chrome sobre500a0b0; segunda aceptación10/14 sobre7945104,
  lanzador Windows funcionando; tercera aceptación14/18 sobre722aeaa y observaciones
  registradas. Cierre sobre03b4dc6:8/15 y mejoras aplazadas; sin declarar aprobados
  los casos restantes. [Tareas pendientes](../ROADMAP.md#diseño-y-funcionalidades-aplazados-tras-la-aceptación-parcial-de-pr53).
- Evidencia Codex anterior42/42,43/43 y49/49 conservada con sus commits en la guía/JSON;
  no se suma cada repetición como prueba nueva. Sin suites generales ni auditorías
  históricas repetidas. Firefox/WebKit/teléfonos físicos no probados; viewport móvil
  no acredita un dispositivo real. Contraste parcial, no auditoría WCAG completa.

[Guía y aceptación](../docs/COMMERCIAL_ONBOARDING.md) ·
[ZIP y capturas](../examples/onboarding/README.md) ·
[Resultados seguros](../docs/measurements/commercial-onboarding.json).
Backend observado00014-vog, defaults y precondiciones históricas intactos.

## Informes personales v1 · pruebas focalizadas

- `npm run test:history-reports`:20 pruebas. Deduplicación, versiones distintas,
  multiplicidad de avances, fuentes inmutables, fechas/zonas, estadísticas,
  referencias ausentes, pasos/alternativas, fotos raster, HTML hostil y consulta
  de informes antiguos. Incluye igualdad exacta de JSON/manifiestos/estadísticas
  con los datos del commit aceptado6a5cfbd, texto de usuario intacto, lenguaje
  generado sencillo, cinco temas/automático e impresión declarativa con CSP intacta.
- Regresiones afectadas: `tests/private-beta-activity-report.test.cjs` y
  `tests/lifecycle-client.test.cjs`:5/5. **Codex:25/25 por versión** en Node24.22.1
  y22.23.5, sin fallos, omisiones o TODO. TypeScript y ejemplos aprobados.
- `npm run test:history-reports:browser`: **ocho vistas**, dos informes
  ×1280/1440/1920/390. Barra lateral, tarjetas adaptables, fechas ordenadas,
  fotografías offline, navegación/teclado, cinco temas y automático claro/oscuro.
  En cada tema: impresión blanca independiente por defecto y con colores;
  controles ocultos, estadísticas y orden invariantes. Fuentes intactas, sin
  solicitudes externas. Capturas de pantalla/medios de impresión, no impresora física.
- HTML hostil sin ejecución y workspace con puertos sintéticos conserva
  Planner/candidato/ID/base/huella/IndexedDB/fuente local al consultar archivos.
- `file://` bloqueado por política del Chromium administrado: bytes HTML exactos
  comprobados sin red, sin modificar/eludir la política. Firefox, WebKit y teléfonos
  físicos no probados. Las capturas móviles son viewport de Chromium de escritorio.

**Evidencia anterior de Codex:**22/22 Node24/22 y tramo dirigido1/1 con más de500
revisiones. No se repite mantenimiento/tramos no afectados, infraestructura,
emuladores ni suites generales en esta revisión de presentación.

**Evidencia del propietario, separada:**10/10 sobre
`6a5cfbd36bfe1010897821228791792e80b30532`: apertura directa de ambos HTML,
índice, metas/avances, rutinas/pasos/alternativas, cronología, sin códigos molestos,
nota del paseo del5 sin duplicar, fotografías/diseño offline, impresión y ventana
estrecha.

**Aceptación visual final del propietario:**7/7 adicionales sobre
`eadebcb73d1e4bceb091885a62a18952c4cfc091`: lenguaje natural, espacio en PC,
navegación lateral, cinco temas, impresión blanca, impresión con colores del
tema y nuevos controles offline. Márgenes negros en impresión a color aceptados;
mejora estética aplazada. No son pruebas nuevas de Codex ni evidencia remota.
Este cierre es únicamente documental: no se repiten pruebas, compilaciones,
auditorías o despliegues. PR52 preparada para revisión y fusión del propietario,
conservada en borrador sin merge. Backend cerrado00014-vog y restricciones intactos.

[Guía y aceptación](../docs/COMMERCIAL_HISTORY_REPORT.md) ·
[HTML y capturas sintéticos](../examples/history/README.md).
No se cambian fuentes reales, esquemas, backend/reglas/dependencias ni defaults.
Dos frases explicativas de fixtures se simplificaron: cambian solo sus hashes
sintéticos regenerados. BUG05/seis TODO y pendientes comerciales se conservan.

## Guardado continuo de beta privada

`npm run test:async-save`: secuencia con candidato inmutable y snapshot posterior,
CAS local, recibos, recarga, desconexión, acuse perdido, fallos IDB, permisos/cuotas,
conflictos, cambio de cuenta y compatibilidad con paquetes anteriores.

`npm run test:async-save:browser`: Planner real, IndexedDB y Web Locks nativos,
servicio simulado y todas las URLs interceptadas. Chromium escritorio1280 y
viewport móvil390: acciones rápidas, recarga en vuelo, última edición, exportación,
conflicto, dos pestañas, fallo local, operaciones especiales y cuenta/local legado.
La suite de Chromium no acredita Firebase real ni teléfonos físicos. Guía,
resultados previos de Codex y aceptación real posterior del propietario:
[COMMERCIAL_ASYNC_SAVE.md](../docs/COMMERCIAL_ASYNC_SAVE.md).

## PR51 · aceptación real del propietario, sin nuevas pruebas de Codex

Commit funcional `57f4259c44641fa1dffe7dbbe1708607fbca3970`: **16/16 async-save
aprobadas en Cloud Shell con Node24.22.1**, comunicadas por el propietario.
No se confunden con los16/16 Node22/24,60 regresiones y Chromium simulados
previamente ejecutados por Codex; no se repite ninguna suite en este cierre.

El propietario confirmó el ensayo real exclusivo de D: ediciones consecutivas
con red lenta sin bloqueo, persistencia tras recarga, candidato inmutable,
snapshot posterior, huella de confirmado, recuperación y sincronización. Chrome
«offline» no acreditó desconexión de escrituras: respaldos local/remoto coincidieron
íntegramente. La **desconexión física posterior** sí produjo candidato pendiente
y copia durable. La pérdida de acuse conserva solo la evidencia sintética previa
de esta entrega; no se atribuye una nueva prueba real a ese escenario.

Conflicto de dos pestañas: primera copia durable, segunda RAM conservada/exportada,
sin sobrescritura; ambas exportaciones verificadas privadamente y primera rama
reconciliada. No se declara fusión/sincronización de la segunda. Informe final:
confirmed/saved, asyncSaves:true, durable:durable, hasPending:false.

Ensayo en00013-div; cierre observado **remotev1-00014-vog/ad46**: controles false,
admitted:4, uso conservado, rollback e inspección independiente con siete controles,
Hosting comparado byte a byte y única asignación temporal de listado retirada.
[Hashes completos, identidad y límites](../docs/COMMERCIAL_ASYNC_SAVE.md).
Pines00012 e identidades históricas conservados; observaciones del propietario,
no verificaciones nuevas de Codex. No se publican UID, respaldos ni datos.

**Pendiente visual:** detalle «Protegiendo cambios» podía seguir visible durante
la desconexión después de confirmar IndexedDB. No equivale a pérdida de la copia
ni a confirmación remota; corregir el texto en una entrega posterior. Sin cambios
de código, infraestructura o datos en este cierre; PR en borrador, externos
no autorizados, pendientes comerciales y BUG05/seis TODO conservados.

# Base de regresión de Fullhouse

## PR50 · cierre real de aceptación del propietario

**Evidencia del propietario, no pruebas nuevas de Codex:** emuladores2/2 sobre81371c3,
Node24.22.1. Cliente15eec4e: informe autenticado en error sin Planner, cancelación y
positivo satisfactorios. Eliminación local local-account-erasure-confirmed,
remainingWorkRecords:0/verifiedEpochs:1/enumerationComplete:true en
fullhouse-private-beta-v1; plan
`f6fb89eeab360aaec6f79f7e1d7856ddcc07803667a939ef839f4329d35a35c4`.
Manifiesto v3 `9d62a1cd554ec6f8b5a3975fae726faaec18d843d602c8da575a04be138b1b60`:
4 objetos/2741 bytes/17 documentos/0 globales adicionales. toolHash original,
solicitud vigente y precondiciones conservados; fases objects/documents/verify/complete
con consentimientos independientes. Verificación synthetic-E-erasure-verified:
objetos0/documentos0/authAbsent:true/protectedUnchanged:true; prueba mínima/tombstone.
Hosting habitual13 comparado; cinco grants retirados y verificados, roles/identidad
conservados/runtime sin cambios; backend cerrado00012-baf.

[Resultados completos y límites](../docs/COMMERCIAL_ACCOUNT_ERASURE.md).
Solo inventario vivo conocido+Auth: no acredita eliminación de copias del proveedor,
otros perfiles/dispositivos/exportaciones, custodia permanente ni ahorro de factura.
No se repite ninguna prueba/compilación/auditoría/operación real en este cierre.
Las verificaciones de Codex siguientes son históricas y conservan su atribución.
Usuarios externos no autorizados; BUG05/seis TODO y pendientes comerciales permanecen.


## PR50 · corrección de cliente con backend cerrado

Incidencia real comunicada por el propietario sobre81371c3: no había Planner ni
confirmación local/informe seguro; manifiesto remoto conservado. **Codex no repite
ninguna operación real**. Nueva reproducción Chromium falló antes del parche por
ausencia de diálogo, y pasó después en1280/390 con beta.ts/workspace reales,
Auth/backend sintéticos, IndexedDB nativo y red interceptada:
consentimiento ausente, cancelar/Escape sin borrado, error sin Planner, informe,
sesión/ámbito, positivo/verificación local/informe/logout y D/v1/alias conservados.
0 errores JS. Regresión con Planner montado también aprobada en1280/390.
TypeScript y compilación beta cerrada aprobados. No suites generales, emuladores
backend o auditorías repetidas; no Firefox/WebKit/teléfonos físicos.

```sh
npm run check:remote-client
node tests/browser/erasure-closed-client.cjs
node tests/browser/lifecycle.cjs
```

toolHash confirmado idéntico antes/después:
`5b203405788bd1c67a465e4b4e2528c8a1379f2f2597f0801307273c4ad82276`.
[Alcance, precondiciones y aceptación cliente](../docs/COMMERCIAL_ACCOUNT_ERASURE.md).
La existencia de un manifiesto no acredita ejecución ni autoriza el borrado real.


## Aceptación E · preparación posterior a PR49

[Contrato/comandos/consentimientos](../docs/COMMERCIAL_ACCOUNT_ERASURE.md).
No hay operaciones Firebase reales de Codex. Se reutiliza la evidencia del
propietario PR49 (incluida preparación/exportación9 copias) sin volver a ejecutarla.

- Node24.22.1 y22.23.5:75/75 focalizados en el primer conjunto. Después de los
  ajustes de manifest/allowlist:40/40 en el subconjunto motor/runner/transport,
  incluidos11 casos nuevos; los conteos se solapan.
- Cubiertos: base00012/historia00010, UID/plan/consentimiento, caducidad sin cambiar
  fecha, reconfirmación/ID anterior, scopes globales, interrupción/generación,
  Auth al final, counters/ABCD, IAM, candidato E-only y cierre posterior aprobado.
- Chromium1280/390: nueva reconfirmación con copia anterior, borrado local sintético
  y reporte de ausencia posterior, otra cuenta/v1 intactos;0 errores JS/red interceptada.
- TypeScript cliente y compilación web cerrada11 archivos aprobados.
- **Emuladores:** el intento histórico de Codex falló descargando Firestore1.22.0
  antes de tests; posteriormente el propietario confirmó2/2 sobre81371c3,
  Node24.22.1. Es evidencia diferente de los3/3 PR49 y no se repite aquí.

```sh
npm run test:account-erasure
npm run test:account-erasure:emulator
npm run plan:account-erasure
npm run plan:account-erasure:iam
```

En esa preparación de Codex, runtime/backend/proveedor/planes se verificaron
solo de forma sintética/offline; el cierre real del propietario consta arriba.
No suites generales/auditorías repetidas ni Firefox/WebKit/teléfonos físicos.
BUG05/seis TODO,13 moderados dev/pin tar se conservan. No nuevas dependencias.


## PR49 · cierre real y corrección de IndexedDB

Propietario sobrec417aaeee65a4c9f9d319e4c82c5cf39a8e3c173: custodia3/3 emuladores,
ensayo D/E, compactación D,23/23 originales reconstruidos antes de retirada,
22/22 revisiones/recibos y foto después, crédito reconciliado2.763 B y A/B/C intactas.
Cierre observado00012-baf; no eliminación E ni custodia de última copia.
[Evidencia completa y límites](../docs/COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md).

**Propietario sobre7c4e67a999b8309e49a100bee2d1b9ac2545245c:** compilación/publicación
temporal e inventario local E satisfactorios en el mismo perfil:9 copias/una base,
0 bytes de originales fotográficos locales. Recuperación descargada y JSON comprobado
con PowerShell (`fullhouse-private-local-recovery`,v1,8 IDB+1 localStorage), SHA-256
`409700fbf03b8b11cf1d4bcdc056e8533fa722f23909374e2fdc2995e250cac8`.
Hosting habitual13 archivos/HTML comparado; rechazo remoto esperado por backend
cerrado, identidad00012-baf intacta. **Preparación y exportación verificadas en
Staging; eliminación local/remota y restauración integral no demostradas por ello.**
Sin renovación Premium, IAM o deploy backend. Este cierre solo documenta: no se
repitieron pruebas ni se atribuye esta evidencia a Codex.

**Codex, parche local posterior:**38/38 Node24.22.1 y38/38 Node22.23.5
(eliminación10 + cliente/durabilidad28), TypeScript y build beta cerrado11 archivos.
Chromium1280/390 en dos perfiles de prueba: core real oculta el global, capacidad
capturada, errores/timeout/reintento/procesamiento/informe seguro, originales de
ambas cuentas conservados. La integración existente ahora también incluye el core;
0 errores JS, red interceptada. Eliminación sintética local comprobada allí, nunca E real.
Listeners: diagnóstico loopback Node22 +2/2 regresiones, sin aumentar límites.
No se repiten emuladores aprobados, suites generales ni auditorías históricas.

```sh
npm run check:remote-client
node --test tests/lifecycle-local-erasure.test.cjs tests/durable-work.test.cjs tests/remote-client.test.cjs
npm run test:lifecycle:local-storage:browser
```

## Continuación PR49 · custodia, tramos y D/E (evidencia anterior)

Propietario en3fb1b2196e022ef21aa0c448b0997aaa677cfeb2: **3/3 emuladores
paginados**, Node24.22.1, cero fallos/salida0. Planes Node22.23.5 correctos:
lifecycle22131d8d3a4289067823d0590639aa1d7b47f6c1f7930ffa1c02230c266efc4b,
ejecutor56501bca6db97defc60d3939a2d4005f4243211fe970e4be1e0f56438eb5a9b5.
Sin Firebase real. No es ejecución de Codex ni autorización del código nuevo.

Codex: pruebas de la continuación en puertos sintéticos; no equivalen a IAM real:

| Comprobación | Resultado |
| --- | --- |
| Custodia/tramos/solicitud/quota-gracia/allowlist/transporte nuevos |16/16 en Node24 y16/16 en Node22 tras los últimos ajustes de retirada; incluidos en el conjunto previo47/47 |
| Lotes9 + ejecutor4 + regresiones ciclo anterior18 + nuevos16 |47/47 Node24.22.1 y47/47 Node22.23.5, cero fail/skip/TODO |
| Cliente/sesión/durabilidad/informes y regresiones beta afectadas |49/49 Node24; después del hook opt-in de texto activo,35/35 custodia+beta (solapadas) |
| Functions Framework Node22, artefacto/UIDs opt-in actualizados |3/3: arranque cerrado y negativos de Auth/App Check/proyecto, sintéticos |
| TypeScript del cliente |Aprobado |
| Chromium1280/390, tráfico interceptado |JSON/HTML por tramos con foto, solicitud de borrado sin eliminación, confirmados/candidato y borrado local; cero errores JS |
| Emuladores de custodia |Intento de Codex bloqueado por descarga; posteriormente3/3 confirmados por propietario enc417aaee |

Compilación web beta cerrada aprobada (11 archivos, enabled:false, deployed:false);
planes genéricos/ejecutor/IAM/guardia/ensayo offline correctos. El candidato concreto
necesita configuración privada D/E y una autorización nueva; no es el plan histórico.
No se repiten suite general/auditorías/ensayos reales ni los3 emuladores ya
aprobados por el propietario. Los conteos se solapan; no sumar como pruebas únicas.
[Procedimiento D/E y límites](../docs/COMMERCIAL_LIFECYCLE_ACCEPTANCE.md).

Medición local365d con presión+gracia: [JSON](measurements/lifecycle-pressure-grace-node24.json).
Solo se repitieron los dos escenarios antes excedidos; nuevas hipótesis de custodia
explícitas. Picos6,07/26,02MB, no garantía de precio/latencia/RAM. Archivo/medios/
checkpoints/soft-delete separados; [tramo con fotos deduplicadas](measurements/lifecycle-segment-cost-node24.json).
No Firefox/WebKit/teléfonos físicos. BUG05 y seis TODO,13 moderados dev y tar siguen
pendientes, sin audit o actualización de dependencias.

## Ciclo de datos cerrado · issue48 / PR49

**Propietario, Cloud Shell5ace02b**: emuladores Auth/Firestore/Storage3/3,
Node24.22.1, cero fail/skip/TODO, salida0. Plan offline Node22.23.5 correcto,
f4555d2fc81b4ca3cddf0be57b213c7e05d9dd05f668f67f9a68ae0633023b03.
No es ejecución de Codex ni Firebase real, y no cubre el protocolo nuevo de lotes.

| Codex, pruebas focalizadas | Evidencia |
| --- | --- |
| Suite original ciclo de datos |20/20 en Node24.22.1 y22.23.5 antes de interrupción; conservada |
| Nuevos lotes iniciales |3/3 preservados; ampliados posteriormente |
| `lifecycle*.test.cjs` + `durable-work.test.cjs`, checkpoint de endurecimiento |48/48 Node24.22.1 y48/48 Node22.23.5; tres casos de prueba se añadieron después |
| Lotes/ejecutor finales (se solapan con la fila anterior) |13/13 Node24.22.1 y13/13 Node22.23.5;9 lotes y4 ejecutor, no resultados de IAM real |
| Borrado local específico |3/3 fake-indexeddb; hash de fotos, cuenta B/v1 intactos, época, exportación, CAS y rechazo de sesión/plan ajenos |
| TypeScript cliente | `check:remote-client` aprobado |
| Chromium1280/390 | navegación confirmados/candidato intacto y borrado local/exportación; otra cuenta/v1 preservados, red interceptada, cero errores JS |
| Framework/regresiones anteriores no repetidas si no afectadas |3/3 Framework Node22,31+3 regresiones, builds cerrados originales correctos |
| Nuevos emuladores paginados | **3 pendientes**, intento detenido antes de tests: descarga Firestore1.22.0 fallida |

`test:lifecycle:batches:emulator` prueba el protocolo nuevo únicamente; no repite los
3 antiguos aprobados por el propietario. Proyecto fijo demo-fullhouse-remote, sin
fallback real. Registra commit/Node/resultados antes de aceptar mantenimiento real.
La suite de lotes incluye >2.000 objetos/520 revisiones, archivo por bytes, recibos,
acuses perdidos, ledger crédito/débito, reservas inciertas, colisiones y eliminación
UID con padre ausente. El operador se ensaya con puertos/token sintéticos y sin red.

[Medición30/365 reproducible](measurements/lifecycle-horizons-node24.json): modelo
con codec real,200 snapshots/día y PNG semanal Premium. No prueba de carga Firebase,
latencia móvil, factura o reducción RAM. Gratis365 y pico Premium365 exceden las
reservas actuales: ver [guía con decisiones](../docs/COMMERCIAL_LIFECYCLE.md).
`npm run measure:lifecycle:horizons` es offline y costoso (~10min observado total);
no repetirlo por cambios solo documentales. Los resultados son agregados sintéticos.

No suite general/auditorías/ensayos reales repetidos. No Firefox/WebKit/teléfonos
físicos. BUG05/seis TODO,13 moderados dev y pin tar siguen abiertos; sin audit nuevo.

## Planner habitual de beta privada (issue46, desactivado)

**Ensayo real final comunicado por el propietario**, commit funcional
`a19ea3acf51841a1c79c284f025cc047d3af525c`: emuladores 3/3 Node 24.22.1 y plan
Node 22.23.5, planHash `c0f101fb23187650fe7b48df987aaa2dc7061899d6a23ae8ce58b80122a78955`,
releaseHash `7189251489963f209269520b3543b780db0c879017b98181d12b1f1c4cfc96ce`,
ensayo 00009-laz. A/B acceso propio y presupuestos conservados, X sin admisión,
C admitida expresamente: guardado/recarga, límite de metas, candidato/restore,
HTML/JSON/v1 y HTML con foto offline comprobados. Premium temporal/foto/revocación,
foto anterior conservada, nuevas fotos restringidas y texto guardado, según propietario.

Pausa: modificación rechazada, candidato durable y existencia de datos confirmados;
**no igualdad exacta del contenido anterior tras recargar**, por bloqueo de navegación.
Cierre inicial detenido por estado administrativo distinto; lectura confirmó ausencia
de recibo, cierre posterior con estado actualizado y mismo ID. Final enabled/
writesEnabled/admissionsEnabled:false, admitted:3, usagePreserved:true; B rechazó
acceso remoto. No se infieren de los informes cliente pruebas independientes,
identidades/huellas no comunicadas o archivo histórico completo.

Rollback e inspección independiente del propietario: beta-closed-observed 7/7
cada uno, mismo código corregido ad46e174 y nueva identidad histórica observada
**remotev1-00010-nav**, build dc2a97e3-16f9-45f5-b9df-e074fbaf58c1,
digest f016289e…be74c y fingerprint d8b85be9…b13f6. Hosting habitual 13 archivos
restaurado y HTML remoto igual a dist-staging/index.html. Identidades completas
y límites en la [guía](../docs/COMMERCIAL_PRIVATE_BETA.md).

**Este cierre es únicamente documental:** no se repiten pruebas, auditorías,
compilaciones ni operaciones de servicios. Se conservan los resultados anteriores
de Codex con su alcance. Pines de código 00008/00006 intactos; próxima entrega debe
adoptar 00010 sin reiniciar datos/reservas/cuotas/recibos. Pendientes retención 30/365,
archivo/capacidad, eliminación UID, lectura con candidato, correo en español,
aspecto HTML/plan duplicado, privacidad/condiciones/pagos/suscripciones/soporte,
13 moderados/pin tar y BUG05/seis TODO históricos.

### Historial del ajuste comercial y pruebas previas

**Ajuste comercial posterior a4e09a51:** cuotas de cantidad diaria/mensual de
guardados retiradas; guardas técnicas iguales en ambos planes y contadores
conservados. Retención de actividades30/365 propuesta, `enforced:false`; distinta
de snapshots de recuperación. HTML offline/JSON estructurado y respaldo v1 de
una revisión confirmada disponibles en ambos planes, sin archivo completo/poda.
[Contrato](../docs/COMMERCIAL_ACTIVITY_RETENTION.md).

**Evidencia del propietario:** Cloud Shell, commit
`4e09a515b7efe358bdff82096e6aebab1f34f659`, Node24.22.1,3/3 emuladores aprobados,
cero fallos/omisiones/TODO; plan offline correcto Node22.23.5. No se comunicó hash
del plan; se conserva como historia y no autoriza ninguna versión modificada.
Es evidencia de emuladores sobre el commit anterior, no de Codex ni Firebase real.

**Codex en el ajuste anterior, no repetido ahora:**19/19 Node 24 y19/19 Node 22, TypeScript remote-client
y builds cerrados; Chromium tres perfiles1280/390, tráfico interceptado, descarga
de HTML/JSON/v1 en ambos planes y apertura offline. Pruebas nuevas verifican
contadores más allá de los antiguos topes, guardas técnicas, no pérdida de fotos,
registros anteriores/futuros y escape de HTML/huellas; el plan previo se rechaza.
No suites generales/Framework/auditorías ni operaciones reales repetidas.
Los 3/3 de 4e09a51 no se extrapolaron al backend modificado: el propietario confirmó
después 3/3 de a19ea3a y el ensayo real, como se registra arriba.

### Evidencia anterior, no repetida en el ajuste comercial

Codex: `npm run test:private-beta` **15/15 en Node24.22.1** y los mismos15/15
Node22.23.5; puertos en memoria, no Security Rules/Firebase real. Incluyen invitación,
cupo/estado atómicos, fuente de derechos de servidor, Free/Premium/alternativas,
non-aggravation de excesos, restore/API, TX/rollback/acuse, cuotas RPC/bytes,
foto/uso previos y base00008 estricta, gates y separación de builds.
`tests/runtime/private-beta-startup.test.cjs`: **3/3 Node22**, Framework real
loopback, verificadores sintéticos; arranque sin alias de proyecto, Auth/App Check
independientes antes de datos, proyecto contradictorio rechazado. Sin salida de red.

**63/63 regresiones focalizadas** de cliente/durabilidad/Planner/medios/handoff;
TypeScript público/Auth/remote-client y sincronía app.js correctos. No suite general
ni auditorías históricas repetidas; BUG05 y seis TODO no se declaran resueltos.
`npm run test:private-beta:browser`: Chromium, tres perfiles1280/390, SDK Web real,
tráfico totalmente interceptado, IDB nativa. Login/retorno de enlaces de correo y
contraseña sin inputs de operador, invitado/
no invitado, Free/candidato, acuse descartado tras commit y recarga/recibo, cuentas
independientes, selector/restore, foto Premium por selector habitual, informe sin
contenido, teclado/localStorage original intacto. Cero errores JS. No Firefox,
WebKit o teléfono físico.

`npm run test:private-beta:emulator`: el intento anterior de Codex quedó bloqueado
al descargar Firestore1.22.0; el propietario confirmó después3/3 sobre4e09a51,
como se registra arriba. El propietario confirmó posteriormente 3/3 de a19ea3a;
no se solicita repetirlos ni sustituirlos por evidencia PR45 o puertos simulados.
[Guía de aceptación, límites propuestos y bloqueos de usuarios externos](../docs/COMMERCIAL_PRIVATE_BETA.md).
Sin deploy/activación, cambios de infraestructura, datos, reglas o dependencias.


## Premium y aceptación puntual del Planner (issue44 / PR45, ensayo real cerrado)

**Ejecución real comunicada por el propietario, commit funcional
01c91341cfe8d4e5d17a1ccb8095300c93466bc7:** trial
`505d657c-087d-4335-92ed-292c7be66b30`, inventario `canStart:true` sin incidencias,
cabezas/uso conservados y deploy/inspect7/7. Fotografía desde Planner real y
lectura A/A2 con mismas huellas; B confirmó aislamiento/Gratis; revocación y
texto posterior de A conservaron la foto. B restauró exactamente como revisión
nueva conservando la posterior. Recuperaciones antes del envío y después de un
commit real mantuvieron ID/base/hash; en la segunda, `serverCommitVerified:true`,
`noSecondSave:true` y un despacho. Tercer UID real rechazado; pausa/cierre y
negativas UI confirmados. Comprobaciones específicas de la entrega satisfechas.

Informes seguros cliente revisados por propietario y ChatGPT, no certificaciones
independientes ni firmadas. `photo-candidate` sigue parcial; dos despachos
negativos del mismo ID no significan dos commits. Descarte del acuse deliberado,
no desconexión accidental. Revocación probada, expiración natural real no probada.

Rollback y observación cerrada: `verified:true`,7/7 cada uno, mismo código corregido
ad46e174…ffbe15 y **nueva revisión observada vigente00008-mex**, build
d6d3daaa-88ba-4be1-ac52-609147ea6d6b, digest539e9b88…49d6b y
fingerprint f904a383…a575. Controles cerrados/uso conservado, Hosting13 restaurado,
página retirada curl/cmp y autorizaciones retiradas, según el propietario.
Identidades, hashes y resultados completos en la
[guía Premium](../docs/COMMERCIAL_PREMIUM_ACCEPTANCE.md).

**Este cierre es solo documental: no se repiten pruebas, auditorías, builds ni
operaciones de servicios.** Las pruebas previas de Codex y los emuladores del
propietario siguientes conservan su autoría y alcance; no son ejecuciones nuevas.
00006 es la base inicial del ensayo y sigue fijada en código. Antes de otro ensayo
hará falta revisar esa base y las precondiciones de foto persistida, concesión
revocada y uso acumulado, sin borrar datos ni resetear cuotas.

### Historial de pruebas de preparación, no repetidas

**Handoff posterior a34f113f:** propietario confirmó instalación limpia,
backend0/raíz13 moderados, emuladores con locks corregidos3/3/salida0,
closed-patch-base-verified7/7 y patched-closed-release-verified7/7,
verified/controlsUnchanged:true, premiumTrialStillBlocked:true en el runner
anterior. Código ad46e174…ffbe15, nueva revisión00006-pex/build9bf53cfa/digest40924e18,
fingerprint26dcecc6; la ventana aún no estaba iniciada en ese momento. Registro completo en la guía.
Codex fija proveedor/preflight/rollback corregidos: pruebas nuevas7/7 Node24 y
7/7 Node22, dos selecciones Premium y dos del procedimiento cerrado anterior.
Todos locales/sintéticos. No se repiten emuladores, Chromium ni suites generales.
Los resultados previos siguientes se conservan con su alcance temporal;
00005/1e930e8a permanecen históricos y no son el rollback Premium.

Actualización de seguridad posterior a9dcd1bf:
[evidencia y procedimiento](../docs/COMMERCIAL_DEPENDENCY_REVIEW.md).
Propietario: **3/3 emuladores**, Node24.22.1, demo-fullhouse-remote,
Auth/Firestore/Storage, cero fallos/salida0, plan offline correcto; ventana sin
iniciar. Evidencia distinta del bloqueo de descarga de Codex y no extrapolable
a los locks nuevos en aquel momento; el propietario confirmó después otros3/3
sobre34f113f, como se indica arriba.

Con locks nuevos: `test:commercial-security`6/6 en Node24 yNode22;94/94
regresiones Premium/Planner/release/Auth locales;50/50 Node22 de backend/medios/
arranque y seguridad;41/41 herramientas/contrato anterior/gcloud incluyendo
seguridad (cuentas superpuestas, no sumar como pruebas únicas). Chromium cuatro
perfiles interceptados vuelve a pasar. Audit: raíz32→13 (solo moderados dev),
omit-dev5→0, backend6→0. Los históricos rollback/identidad se prueban ahora
como retirado/inmutable y candidato distinto; no se borran pruebas fallidas.
El histórico1e930e8a sigue verificable con once archivos y sin comandos deploy.
La candidata nueva se ensaya con doble hash, estado cerrado y cero escrituras
en controles; el handoff posterior fija ahora la nueva base aprobada.

`npm run test:premium-trial`:14/14 Node24.22.1 y los mismos14/14 con
Node22.23.5, puertos simulados y fake-indexeddb. Incluye inventario/capacidad,
grant propio/ausente/vencido/ajeno, cambios antes de TX, imágenes privadas,
restauración exacta y posterior conservada, recuperación antes de envío y descarte
deliberado tras commit verificado, cierre/pausa, ámbitos e instrumentación aislada.
Regresiones focalizadas cliente/durable/medios/Planner conectado:59/59.
`npm run check` y `npm run check:remote-client` correctos; build habitual13 archivos,
sin módulo Premium ni conexión remota; Planner público sin cambios.

`npm run test:premium-trial:browser`: Chromium156, cuatro perfiles,1280/390px,
SDK/tráfico interceptados e IDB nativa, Planner real/foto procesada, segundo perfil
y huella, aislamiento/Free/revoke/tercer UID, restore exacto/recargas/recibos,
pausa/cierre por RPC, informes sin contenido, teclado y originales locales; cero
erroresJS. No acredita Firebase real, Firefox/WebKit ni dispositivo físico.
Requiere Playwright y Chromium disponibles; no se añaden dependencias.

`npm run test:premium-trial:emulator`: tres casos preparados contra Auth/Firestore/
Storage en demo-fullhouse-remote. **No ejecutados por Codex**: descarga de
Firestore1.22.0 falló en este entorno. El propietario sí confirmó3/3 sobre9dcd1bf
y3/3 con locks corregidos sobre34f113f, como consta arriba; no se pide repetirlos.
No atribuirle los3/3 históricos PR43 ni5/5 PR41 del propietario.

[Guía por acción, resultado esperado e informe seguro](../docs/COMMERCIAL_PREMIUM_ACCEPTANCE.md).
Los resultados reales específicos se dan por satisfechos según la evidencia del
propietario registrada arriba. Se conservan BUG05, seis TODO,13 avisos moderados
de desarrollo y el pin temporal de tar. Cuotas/abuso comerciales, retención/borrado,
privacidad, suscripciones, pagos, soporte y publicación siguen pendientes.

## Almacenamiento v1, dos cuentas: preparación optativa (issue40)

`npm run test:storage-trial`: 19 casos enfocados de artefacto/aprobación, controles,
aislamiento, CAS, fallos, recibos, restore, corpus ajeno y scopes durables; 19/19
Node24.22.1. Mismos 19 más `tests/runtime/storage-trial-startup.test.cjs` en
Node22.23.5: 21/21, dos de Framework loopback con verificadores sintéticos.
Regresiones cliente/staging/durable afectadas: 45/45. No son pruebas Firebase real.
`npm run test:storage-trial:browser`: tres perfiles Chromium con SDK Web e IndexedDB
nativa, todo tráfico interceptado; originales locales conservados, pérdida de
acuse/recarga/conflicto entre perfiles/restore/aislamiento/pausa/cierre comprobados.
`npm run test:storage-trial:emulator`: **5/5 aprobados por el propietario** en
Cloud Shell, acd813a60d742079ada950ee69bd18b84c3b6eda / Node22.23.5,
demo-fullhouse-remote; Auth/Firestore v1.22.0 Standard/Storage Rules Runtime1.1.3,
cero fallos/canceladas/omitidas/TODO, salida 0. Codex había quedado bloqueado por
descarga; son evidencias distintas y no son peticiones a Firebase real.
El wrapper de corpus cambió después del checkpoint: su primer 5/5 no se extrapoló.
**El propietario confirmó después 5/5 de emuladores sobre el commit final
77d27aa1243a3186843964631687e7225dcecd7c, Node22.23.5, salida 0**.
Las guardas nuevas tienen cobertura local y de navegador previa.
Al recuperar se ejecutó solo la regresión de config/artefacto
afectada por el último cambio: 1/1 en Node24 y el mismo 1/1 en Node22.

**Ensayo real PR41 informado por el propietario:** trial
`55c0d8f4-3906-47b4-a88c-2af7368dfef4`, preflight10/10, deploy/inspección7/7;
guardados A/B, recibo tras acuse simulado perdido, A2 con conflicto/candidato
durable, aislamiento bidireccional, Auth ausente, UID inyectado, idempotencia y
restore conservando la segunda. A3 verificó la misma huella restaurada.
Free denegado en A/B; pausa y cierre confirmados. Rollback/verificación7/7 a
`remotev1-00003-nul`, build `85bb2dbe-bfe0-48d8-8d8a-70054e22465c`,
código cerrado `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`.
Hosting13 sin laboratorio, curl/cmp al index habitual. Es evidencia real del
propietario, separada de emuladores y de Codex; no se repite en esta actualización.
La identidad de cierre PR41 no sustituye los IDs históricos de PR35. El ensayo
posterior del Planner PR43 concluyó con evidencia parcial, descrita al final;
la identidad de cierre de aquel ensayo es `remotev1-00005-wag`;
la base inicial corregida de PR45 fue `remotev1-00006-pex` y su cierre observado
vigente es `remotev1-00008-mex`. Premium positivo y tercer UID real quedaron
comprobados posteriormente por el propietario en PR45, sin ampliar la evidencia
original PR41/43; siguen13 avisos moderados dev y pin temporal tar.
[Plan de autorización, ejecución y reversión](../docs/COMMERCIAL_STORAGE_TWO_ACCOUNT_TRIAL.md).

## Negativos Auth/App Check del backend cerrado (issue36)

`test:remote-staging:negative`: doce pruebas del plan sin red, consentimiento,
preflight mínimo, límites, paradas, privacidad y política con puertos falsos.
`test:remote-staging:negative:local`: dos pruebas Node22 del artefacto/Functions
Framework real en loopback; cinco negativas con verificadores reales y puertas
aisladas con resultados de verificación sintéticos. Espías niegan red saliente,
credenciales y clientes de datos. Auth MISSING puede alcanzar la guardia cerrada:
no se declara probado su rechazo independiente con App Check válido real.
No requiere datos/cuentas reales ni modifica backend/cliente. `--plan` no hace
red; `--run` no está autorizado por ejecutar estas pruebas.
[Protocolo, evidencias, comandos y riesgos](../docs/COMMERCIAL_AUTH_APPCHECK_NEGATIVES.md).

Propietario, Cloud Shell / 30 nov 2026 / bc50d90: locales 14/14 y ensayo real
`negative-cases-confirmed`, run `303e7ebb-8c46-40d9-8094-b73c41eec2ae`; cuatro
401/UNAUTHENTICATED y un 400/INVALID_ARGUMENT, controles previos/posteriores y
metadata estable. No son nuevas ejecuciones de Codex ni prueban credenciales
válidas, Auth ausente independientemente del cierre, aislamiento remoto o ausencia
de writes a partir de HTTP. La actualización documental no repite estas pruebas.

## Auth y App Check válidos: preparación aislada (issue38)

`npm run test:remote-staging:valid`: once pruebas enfocadas, puertos/metadata/JWT
sintéticos, límites y build sin red real. Ejecutadas en Node24.22.1 y Node22.23.5.
`npm run test:remote-staging:valid:browser`: SDK Web fijado en Chromium, con todas
las solicitudes interceptadas; 1280/390 px, memoria, recarga y teclado. Requiere
Playwright/Chromium ya disponibles; no instala ni usa credenciales reales.
No se repiten PR35/PR37 ni se considera este resultado App Check real.
[Procedimiento, autorizaciones y límites](../docs/COMMERCIAL_AUTH_APPCHECK_VALID.md).

**Evidencia real del propietario, PR39 / 30 nov 2026:** commit 93e09f3,
locales 11/11 Node24.22.1, observaciones Node22.23.5; run
`89fd220c-d645-432f-9813-d5b06b536e0c`, cinco expected:true y
`closed-auth-appcheck-confirmed`, 10+10 controles, seis metadata HTTP200,
unchanged:true. Página temporal retirada y dos cuentas conservadas. Son
ejecuciones del propietario, separadas de las pruebas sintéticas anteriores;
Codex no las repite. Backend cerrado: no demuestra autorización de datos,
aislamiento remoto, ausencia de escrituras mediante HTTP, exigencia independiente
de Auth ausente, guardado ni restauración.

## Verificación retrospectiva de la release ACTIVE

`npm run test:remote-staging:release`: cuarenta y cuatro pruebas sintéticas de la forma de
metadata comunicada en issue #34 y de la nueva cadena Functions → fuente exacta
por bytes / build → revisión Run → digest Artifact Registry. Se conservan ausentes
los campos de Build, sin fabricar una atestación ni aprobar Auth/App Check.
ZIP corrupto/truncado/ajeno, contradicciones, permisos/lecturas insuficientes,
Ready/tráfico, cambios concurrentes y perfil inseguro bloquean. Todas las llamadas
Google se sustituyen y se exige GET, nunca deploy ni datos de usuario. La revisión
PR35 añade diez pruebas de diagnóstico simultáneo, referencias completas del
mismo build, defaults de escalado/env, límites alterados, variables desconocidas
y ocultación de valores/secretos. La revisión posterior añade ocho pruebas de
máximo efectivo min(servicio,revisión), caso reportado 60/1, requisitos de Ready y
tráfico único, caracterización acotada de metadata opaca y ausencia de filtraciones.
La corrección final añade seis pruebas del mapa de un solo contenedor a UUID
exacto, claves duplicadas/prototipos, privacidad, contexto previo obligatorio y
lectura integrada. El mapa positivo es una fixture sintética basada en la forma
comunicada por el propietario, no una nueva lectura real. Los demás formatos
build-id no demostrados continúan bloqueados.
[Alcance, resultados y único comando real](../docs/COMMERCIAL_DEPLOYED_RELEASE_VERIFICATION.md).

## Eliminación dirigida y primera creación, separadas

`npm run test:remote-staging:recreate`: 25 pruebas de la fase posterior de PR33.
Validan contrato mínimo DELETE con metadata omitida, mismatch de fuentes sin
aceptación arbitraria, permisos/consentimientos/hashes, respuesta de operación,
fallo de recibo/cuota local, una sola petición DELETE, acuse perdido, bloqueo de
reenvío, estado incierto y ausencia final. CREATE usa el ejecutor original sin
auditorías inventadas. APIs/CLI sintéticas, nunca recursos reales. El inspector
CLI también se prueba con la forma FAILED comunicada por el propietario, sin
atribuir esa copia sintética a una nueva observación de Google Cloud.
[Contrato, límites y autorizaciones](../docs/COMMERCIAL_SINGLE_FUNCTION_RECREATE.md).

## Recuperación cerrada de la función FAILED

Revisión PR33: `commercial-recovery-diagnostic.test.cjs` añade once regresiones
para runtime ausente, omisión completa de serviceConfig, múltiples bloqueos,
contradicciones, secretos no impresos, 403/paginación/estado inciertos, JSON
estructurado con salida2 y propuesta de recreación no ejecutable. Se conserva el
validador original de actualización; diagnosticar nunca rellena hechos ni emite
una huella aprobable. `--diagnose` sustituye la secuencia de parches uno por uno.

`npm run test:remote-staging:recovery`: veinticinco pruebas Node (catorce originales
y once de diagnóstico) de los controles de
inspección, consentimiento, hashes de código/metadata, IAM, doble lectura, éxito,
interrupción, acuse perdido y ausencia de reintentos/limpieza. Artefactos aislados
por archivo para no interferir con suites paralelas. APIs y ejecución simuladas.
`test:remote-staging:recovery-sdk`, con FULLHOUSE_GCLOUD_SDK_ROOT del SDK592, ejecuta
el Run y PATCH originales con clientes sintéticos/sockets bloqueados; no demuestra
recuperación real en el servidor. [Contrato y procedimiento](../docs/COMMERCIAL_FAILED_FUNCTION_RECOVERY.md).

## Primer ensayo cerrado gcloud, todavía bloqueado

`npm run test:remote-staging:gcloud`: dieciséis pruebas con metadata y ejecutor
simulados, artefactos locales, preflight, hashes, rechazo de fallback, pérdida de
acuse/lectura y ausencia de reintento. PR #30 prepara `deploymentAuthorized:true`
en el repositorio; los consentimientos independientes siguen siendo obligatorios.
Se prueban también la reversión de esa barrera a false en copia temporal y el modo
CLI que solo genera el plan, sin ejecutar procesos externos aun con ambas variables.

Corrección de arranque: `commercial-runtime-project.test.cjs` cubre identidad
Firebase inline, aliases ausentes/coherentes/contradictorios, JSON/bucket inválidos
y bloqueo de emulación/depuración. `npm run test:remote-staging:startup` exige
**Node 22** y lanza Functions Framework **5.0.5** real contra la release copiada;
no hereda aliases/ADC y bloquea conexiones salientes y clientes de datos. La suite
está fuera del glob general porque no puede ejecutarse bajo el runtime web Node24.
`check:remote-staging:gcloud-node22` la incluye y conserva la prueba HTTP callable
con JWT sintéticos, ahora sin inyectar GCLOUD_PROJECT. La regresión gcloud adicional
impide tratar una función existente FAILED como primer deploy o limpieza.
Alcance, reproducción y comandos: [arranque cerrado](../docs/COMMERCIAL_STAGING_RUNTIME_STARTUP.md).

Incluye cuatro regresiones de PR #29: Functions exige exactamente el rol actual
`roles/cloudfunctions.standardServiceAgent` sin condición. Se rechazan ausencia,
legacy por sí solo, roles amplios/parecidos, asignación a otro agente y falta de
los roles independientes Build/Run. El informe real corresponde al propietario;
estos casos usan metadata sintética, sin cambios IAM.

`npm run test:remote-staging:gcloud-sdk` requiere `FULLHOUSE_GCLOUD_SDK_ROOT`
del SDK oficial 592.0.0. Ejecuta parser/helpers originales con Run/subida
sustituidos, configuración vacía y sockets bloqueados; compara todos los bytes
del ZIP por hash y la petición generada. Sin SDK falla, no simula aprobación.
`npm run check:remote-staging:gcloud-node22`, con Node 22, prueba el artefacto
callable real por loopback con puertos JWT sintéticos: App Check obligatorio,
Auth inválida rechazada, CORS y backend UNAVAILABLE, sin clientes de datos.
No demuestra tokens reales, IAM efectivo ni aceptación del servidor.
[Ensayo, prerrequisitos y recuperación](../docs/COMMERCIAL_GCLOUD_CLOSED_DEPLOY.md).

## Ejecutor dedicado de Cloud Build, sin deploy

`npm run test:remote-staging:build`: ocho casos con el conversor y esquema reales
del CLI 15.37.0, peticiones IAM simuladas y hook con autorización abierta solo en
memoria. Demuestra que esa ruta no selecciona builder y permanece bloqueada.
Incluye rechazo de default Compute/legacy, runtime como builder, 403/404,
separación de identidades y plan no ejecutable. No representa un build real.

`npm run plan:remote-staging:build` es solo local; `--run` se rechaza. El auditor
readonly añade metadata/política/actAs de la SA propuesta y distingue default con
Editor de selección explícita. El propietario informó siete APIs ENABLED, sin
repetición de consultas reales de Codex. [Procedimiento manual y garantías](../docs/COMMERCIAL_DEDICATED_BUILD.md).

## Comercial 3C.3: IAM y deploy cerrado, sin ejecutar en Firebase real

`npm run test:remote-staging:iam`: 20 casos de políticas HTTP/puertos simulados,
precondiciones, identidad SDK explícita sin red, TX/recibos/rollback y rechazos
fuera del prefijo. No demuestra permisos IAM reales. Auditor por defecto solo plan;
`--run` de auditor es de lectura. La prueba runtime hace escrituras sintéticas y
requiere autorización separada explícita. El propietario informó su ejecución real
aprobada en `f196350`, run `c955a4a6-a4ac-4138-a415-51efb2ce3cc9`, y retiro del
binding temporal. Codex no se atribuye esa ejecución; no prueba Auth/App Check ni
IAM global. No repetir el probe para ampliar registros de diagnóstico.
`npm run prepare:remote-staging:closed` prepara un artefacto local sin cambiar gates.
[Procedimiento y límites](../docs/COMMERCIAL_IAM_CLOSED_DEPLOY.md).

La preparación siguiente añade GET de Service Usage (ENABLED/DISABLED/UNKNOWN) y
una prueba del CLI fijado que sustituye sus puertos de habilitación: gcfv2 HTTP
también prepara Eventarc/PubSub. No hay habilitación ni autorización implícita.
`tests/storage-listeners.test.cjs` añade dos regresiones con servidor loopback y
SDK Storage real, bytes/CRC y cierre; `npm run diagnose:storage-listeners` reproduce
la firma `PassThrough` con cuerpos retrasados. Usa datos/token sintéticos, rechaza
`STORAGE_EMULATOR_HOST` y no cambia límites ni suprime advertencias. Requiere
dependencias de `remote/`. GC es observación, no contrato temporal.
[Evidencia y primer deploy aún bloqueado](../docs/COMMERCIAL_CLOSED_FUNCTIONS.md).

Regresiones de la revisión de Cloud Shell: clase heredada REGIONAL regional,
getIamPolicy de SA mediante POST y códigos ErrorInfo sin exposición de mensajes.
`tests/install-contract.test.cjs` añade dos comprobaciones de engines del grafo.
Instalar raíz con Node 24.15+ (rama 24)/npm 10.9.9 y backend con Node 22 por
separado; las instalaciones limpias se verifican con `npm ci --engine-strict`.

## Comercial 3C.2: preflight y medios, desactivados

`npm run test:commercial-preflight`: 22 casos (18 política servidor con puertos
en memoria, cuatro inventario HTTP inyectado), incluidos en `npm test`. No son
pruebas Firebase reales. El propietario informó desde Cloud Shell **4/4** para
`npm run test:remote-staging:media:emulator` y **3/3** para
`npm run test:remote-staging:rules`, incluidos los intentos nuevos sobre
derechos/inventario; salida 0, sin fallos, canceladas, omitidas ni TODO en ambos.
No proporcionó SHA/Node/Java. Es evidencia posterior y distinta del 3/3 previo de
3C.1. Codex conserva su intento bloqueado por la descarga del JAR y no se atribuye
esas ejecuciones. Proyecto demo fijo, sin desplegar ni usar servicios reales.
Mediciones sintéticas y orden manual: [ensayo 3C.2](../docs/COMMERCIAL_STAGING_TRIAL.md).

## Preparación real comercial 3C.1, desactivada

`npm run test:remote-staging`: diecisiete casos con puertos de servicio simulados y
fake-indexeddb: gates, UID/proyecto, Auth/App Check simulado, cuotas, CAS, reservas,
modo de recuperación, fotografías y reintentos. No representa App Check/IAM reales.

`npm run check:remote-staging:node22`, ejecutado con Node 22 y dependencias de
`remote/` instaladas: carga el SDK Functions real y comprueba backend apagado y
rechazo HTTP de App Check ausente, sin llamadas a Firebase real.

`npm run test:remote-staging:rules`: Auth/Firestore/Storage emulados, proyecto demo;
propietario y otra cuenta verificados, sin privilegios, no pueden leer/escribir
directamente ni elevar permisos. Su descarga de Firestore está bloqueada en Codex;
no se declara aprobada. No ejecutar suites que comparten puertos simultáneamente.
[Resultados y límites](../docs/COMMERCIAL_REAL_STAGING.md).

## Recuperación comercial 3B.2, aislada

`npm test`: 534 aprobadas, cero fallos y seis TODO previos en 3B.2.
`npm run test:remote-durable`: 15 pruebas Node con fake-indexeddb y el Planner real
para candidatos, abortos, CAS, formularios/notas, días distintos, aislamiento y
recuperación explícita. Son distintas de las pruebas de navegador con IndexedDB
real y de las pruebas contra emuladores Firebase completos.

`npm run test:remote:durable:browser:simulated` utiliza Auth emulado y backend de
datos simulado, más IndexedDB real en Chromium. Prueba candidato de unos 12 MB,
PNG grande real, cierre/reapertura, recuperación explícita e aislamiento. El
ensayo de cuota usa un origen separado y perfil temporal persistente, reiniciado
antes de reducir la cuota por CDP: `node tests/browser/durable-quota.cjs`.

`npm run test:remote:durable:browser` usa los emuladores completos; requiere Java 21,
Playwright y descargas de Firebase disponibles. No ejecutar simultáneamente suites
de emuladores que comparten puertos. [Evidencia, límites y comandos](../docs/COMMERCIAL_DURABLE_WORK.md).

## Cliente remoto comercial 3B, aislado

`npm run test:remote-client`: 13 aprobadas. `npm test`: 519 aprobadas y seis TODO
previos, cero fallos. `check:remote-client` comprueba TypeScript del adaptador.
`test:remote:planner` ejecuta el Planner real con Auth/Firestore/Storage/Functions
emulados; su ejecución local queda bloqueada por la descarga del JAR de Firestore.
Las nueve pruebas 3A informadas por el propietario no son una ejecución de esta suite.

`test:remote:planner:simulated`: seis recorridos HTTP con Auth en emulador y datos
simulados, sin probar reglas/transacciones de Firestore. El equivalente Chromium
`test:remote:planner:browser:simulated` pasa en 1280/390 con Playwright disponible.
También pasan los drivers públicos pending-save, day-shifts y commercial-history.
[Comandos completos, estados y evidencia](../docs/COMMERCIAL_REMOTE_PLANNER.md).

## Backend comercial 3A aislado

`npm run check:remote` mantiene el validador de servidor idéntico al público.
`npm run test:remote` ejecuta 8 casos de contrato/servicio con puertos simulados,
incluidos los respaldos de los nueve escritores históricos. También se incluyen
en `npm test`: 506 aprobadas y seis TODO previos, sin fallos.

Para servicios reales de emulador, instalar también `npm ci --prefix remote` y
ejecutar `npm run test:remote:emulator` (Java 21). El runner fuerza proyecto demo,
loopback y elimina credenciales heredadas. Su ejecución local en Codex quedó
**bloqueada** por 403 al descargar el JAR de Firestore. El propietario informó
9/9 aprobadas de 3A en Cloud Shell; se distingue esa evidencia de la ejecución local.
Auth + Functions sí se ejecutaron: `node scripts/test-remote-emulators.cjs --auth-only`,
1 prueba HTTP aprobada. [Contrato, límites y resultados](../docs/COMMERCIAL_REMOTE_STORAGE.md).

## Regresión de la aplicación

Estas pruebas ejecutan el JavaScript servido de la aplicación en aislamiento.
El arnés no requiere refactorizar producción ni cambiar el esquema de datos.
Todos los ejemplos son sintéticos.

**Referencia del cierre de PR comercial 2:** regresión 194; autenticación 12; contratos 291 + seis TODO;
npm test 498 aprobadas + seis TODO, sin fallos. La reproducción original BUG-05
permanece intacta y pasa por rechazo de la edición insegura, sin activar v2.
Las cifras/fallos de las fases anteriores que siguen abajo son su registro histórico.
[Alcance de la mitigación](../docs/COMMERCIAL_V1_HISTORY_GUARDRAILS.md).

## Instalación y comandos

Requiere Node.js 22 o posterior y npm para las herramientas comerciales actuales. Desde la raíz del repositorio:

```sh
npm ci
npm run check
npm run test:regression
npm run test:known-bugs
npm test
```

- `npm ci` usa el lockfile: TypeScript y herramientas de staging/emuladores; el
  SDK Firebase solo se empaqueta en la entrada de staging. Pages continúa usando
  los recursos locales de React y app.js, sin SDK ni cambio de framework.
- `npm run check` comprueba TypeScript sin emitir archivos, la sintaxis del
  JavaScript servido y su correspondencia exacta con una compilación en memoria.
  Falla si la fuente y `app.js` divergen; no sobrescribe archivos para hacerlo pasar.
- `npm run test:regression` ejecuta la base que pasa actualmente.
- `npm run test:known-bugs` conserva la reproducción original de BUG-05. Con las
  guardas comerciales v1 pasa sin cambiar su aserción; no implica capturas históricas.
- `npm test` ejecuta todas las suites y conserva cualquier fallo real. Actualmente
  termina con código 0, con seis TODO todavía explícitos.

No es necesario iniciar un servidor ni acceder a servicios externos para ejecutar
las pruebas. Cada caso obtiene su propio contexto, almacenamiento y controlador.
No se lee ni se escribe el almacenamiento de ningún navegador real.

## Diseño y alcance

`helpers/app.cjs` carga el `app.js` real con `node:vm` y accede a las funciones y
al controlador `Planner` sin añadir exportaciones a producción. La fecha está
fijada al lunes 7 de enero de 2030 a mediodía local. El adaptador de React solo
implementa estado síncrono; no renderiza elementos ni ejecuta ciclos de vida.
El almacenamiento es un `Map`, con errores de lectura/escritura configurables.
`FileReader` entrega texto de forma asíncrona para ejercitar el método real de
importación, incluida la confirmación y cancelación.

Las pruebas comprueban resultados observables: bytes persistidos, estado
restaurado, apariciones por fecha, marcos horarios, pasos activos y registros
históricos. El control de compilación evita probar un JavaScript que haya quedado
desactualizado respecto a TypeScript. Ejecutar `npm run check` junto con las suites.

Este arnés depende de los nombres internos actuales; renombrar o modularizar las
funciones requerirá adaptar el arnés. Cuando se extraigan módulos, podrán
importarse directamente conservando los mismos casos y datos.

## Cobertura pública: 194 pruebas que pasan

| Área | Comportamientos comprobados |
| --- | --- |
| Persistencia | Guardado y recarga de registros, alternativas, notas y evidencia sintética; aviso y bytes previos ante error de escritura; lectura fallida; migración del almacén anterior. |
| Respaldos | Rechazo de raíces inválidas y versiones incompatibles; importación válida, cancelación, JSON roto y conservación de los datos ante rechazo. |
| Rutinas y programación | Creación con subpasos; rechazo de duración fija inválida; programación y rechazo de otra programación futura de la misma rutina. |
| Reprogramación | División pasado/futuro; traslado de registros futuros al nuevo identificador; conservación de registros y horario anteriores. |
| Dependencias | Reajuste al mover límites; rechazo de un movimiento sin intervalo; ausencia de límites y ciclos; cancelación futura conservando registros anteriores. |
| Alternativas | Selección por día con subpasos anidados; alternativas manuales obligatorias; selección limitada a una fecha; reinicio de marcas solo en la ejecución afectada. |
| Duraciones | Reparto ponderado con redondeo y suma exacta; hojas dentro de contenedores; exceso de tiempos fijos y tiempo sobrante sin contenidos flexibles. |
| Límites e historial | Rechazo de marcos fuera del día, final exacto a medianoche, ajuste inferior a 00:00; eliminación de programación conservando ejecuciones anteriores y la ejecución de hoy ya registrada. |

El ajuste a 00:00 al intentar mover una actividad antes del comienzo del día es
el comportamiento actual y produce un intervalo válido. No se clasifica aquí
como defecto confirmado. El desbordamiento al final del día sí puede ocultar la
actividad y tiene un caso fallido separado.

## BUG-02 y BUG-03 corregidos

Sus reproducciones ahora forman parte de `regression.test.cjs` y pasan. El
validador examina las entidades internas y los campos conocidos: metas e
historiales, rutinas, pasos y alternativas recursivos, eventos y excepciones,
registros, notas, fotografías y revisiones diarias. Rechaza identificadores
duplicados, tipos incorrectos, fechas/horas inválidas y cantidades no finitas o
negativas. Los árboles de pasos se recorren de forma iterativa.

Se mantienen la versión `1` y la clave `fullhouse-v01`. Los campos añadidos en
revisiones posteriores siguen siendo opcionales; los campos desconocidos se
conservan. No se exige que referencias históricas apunten a elementos todavía
existentes. No hay normalización, eliminación de campos ni migración de datos.

Además de las fixtures mínimas de `fixtures/backups.cjs`, se prueban nueve
exportaciones generadas por los escritores reales de las versiones 0.1–0.9.
Consulta [su procedencia y reproducción](fixtures/historical/README.md). La
comparación encontró un caso real inicialmente rechazado: horas con minutos
fraccionarios calculadas al programar desde la hora de término. Ahora se conservan
sin normalización. La cobertura es representativa, no una garantía sobre toda
combinación histórica posible; cualquier rechazo restante activa la protección.

La importación valida antes de escribir y solo actualiza el estado tras una
escritura correcta. Las pruebas comprueban igualdad del estado anterior y de los
bytes originales ante entidades malformadas y falta de espacio, además de
lectura fallida, abortada o lanzada como excepción. Los mensajes distinguen
formato incompatible, JSON ilegible y almacenamiento bloqueado/lleno. Se conserva
la referencia al selector antes de esperar confirmación, porque React 16 libera
el evento; hay casos para aceptar y cancelar con el evento ya liberado.

La fixture inicial de evidencia se ajustó para incluir `caption`, como el formato
que exporta la aplicación. No se ha cambiado el formato de datos de producción.

## Protección adicional de la carga local

`load()` distingue una instalación nueva, datos válidos y un fallo de carga. Solo
la ausencia confirmada de ambos almacenes permite ejemplos. Un valor existente,
incluso la cadena vacía, JSON roto o versión desconocida, nunca se interpreta como
una instalación nueva. Un almacén actual inválido tampoco permite recurrir al
anterior ni copiarlo sobre el actual. Un error de acceso o de copia no destructiva
del almacén anterior activa la misma protección.

El estado de recuperación conserva la clave y el texto original capturado. La
interfaz persistente ofrece descargar ese texto sin parsearlo y reintentar la
lectura; bloquea guardar, importar y restablecer. Descargar no desbloquea las
escrituras. Si el almacenamiento no se pudo leer, no se inventa un respaldo y la
descarga queda desactivada. Una lectura fallida posterior o la desaparición externa
del original no elimina la captura disponible.

Las pruebas comprueban bytes y memoria tras intentos de escritura, importación,
restablecimiento, reapertura y reintentos; la descarga reproduce el original
exacto, incluso si está malformado. Se comprueban tanto la clave actual como la
antigua, acceso bloqueado y copia antigua fallida. No existe recuperación que
reemplace deliberadamente el contenido desde esta pantalla: el original se
conserva para revisión y un reintento solo desbloquea con datos legibles y válidos.

## BUG-01 corregido: estado confirmado y copia pendiente

La reproducción original pasa ahora en `regression.test.cjs`, sin cambiar su
aserción sobre el último estado confirmado. `state.data` contiene únicamente un
estado aceptado por `localStorage`; `state.pending` es un metadato de interfaz,
fuera del esquema exportado. Guarda una cadena JSON independiente de referencias
mutables, sujeta al mismo validador de respaldos. Una escritura rechazada no
sustituye `data` ni los bytes originales y no muestra éxito ni emite el sonido de
completado. No se escriben claves nuevas ni se cambia `version: 1`.

Mientras hay pendientes, una pantalla persistente bloquea nuevas ediciones,
importaciones y restablecimientos para no reemplazar esa copia. Los reintentos
conservan la misma acción y solo confirman tras escribir correctamente. Exportar
prepara un respaldo válido con la acción pendiente y los borradores de notas y
revisión diaria aún escritos; no los confirma ni elimina. Reintentar solo confirma
la acción original: otros borradores siguen independientes. Si la información
no es serializable o válida, nunca se escribe como estado confirmado; el texto
serializable incompatible se ofrece como `.txt` para revisión, no como respaldo.

Las pruebas cubren cuota llena y rechazo por permisos, fallos repetidos, reintento
exitoso, inmutabilidad de la copia pendiente, exportación/restauración después de
recargar, rechazo de datos inválidos y descarte confirmado/cancelado. Comprueban
acciones reales: metas, rutinas, eventos, pasos, actividades, notas y subnotas,
avances, hitos, alternativas, revisión diaria y eliminación de metas. Se mantiene
la protección de PR #2 y se detiene una importación en curso si aparece un
pendiente antes de terminar la lectura.

El aviso `beforeunload` se registra y retira con el componente. También cubre
borradores sin enviar, incluyendo campos numéricos aún enfocados; la navegación
interna no los descarta. Los borradores de notas viven en el controlador para
sobrevivir a desmontajes temporales de su editor, y cerrar un editor de nota
modificada solicita confirmación. Se conserva también el borrador de programación al abrir el editor de su rutina
y volver, incluso después de un reintento fallido. Las pruebas de navegador reutilizables están
en [browser/pending-save.cjs](browser/pending-save.cjs); sus requisitos y ejecución
se explican en [browser/README.md](browser/README.md).

### Decisión y límites de esta corrección

Se eligió una copia pendiente en memoria con edición pausada. Volver atrás sin
conservar el intento perdería el trabajo; tratarlo como guardado sería engañoso;
seguir editando exigiría fusionar varias operaciones y resolver conflictos. Una
segunda base local (por ejemplo IndexedDB) ampliaría esta tarea y también podría
fallar por cuota o permisos. Por eso la exportación es la recuperación durable
cuando el almacenamiento no funciona.

No hay garantía de aviso ante cierre forzado, fallo del proceso o terminación por
el sistema operativo, especialmente en móviles. No se implementa coordinación de
escrituras entre varias pestañas. Las preferencias visuales siguen usando sus
claves independientes; esta corrección protege los datos principales guardados
por `save()`. Los borradores de formularios no enviados se protegen al salir,
pero no se convierten automáticamente en entidades del respaldo. Los datos
confirmados y las importaciones conservan el formato existente. En la PR de BUG-01 no se modificaron BUG-04 ni BUG-05. La corrección de BUG-04
se documenta a continuación; BUG-05 continúa pendiente.

## BUG-04 corregido: movimientos dentro del día

La reproducción original se trasladó a regresión sin cambiar sus aserciones.
`shiftEvent` conserva el ajuste inferior a 00:00, pero rechaza un comienzo fuera
del día antes de convertirlo a texto. A continuación calcula el intervalo efectivo
completo con `eventFrame` y solo permite guardarlo si cabe en el día. Así evita
tanto un final posterior a 24:00 como el antiguo ajuste superior a 23:59 que podía
ocultar el desbordamiento pedido en actividades de un minuto. El final exacto a
24:00 sigue siendo válido y se representa como 24:00 en el acercamiento y la
previsión; los minutos fraccionarios históricos se conservan.

`dependentMovementIssue` comprueba todos los intervalos dependientes cambiados en
esa fecha, no solo los vecinos directos: detecta desapariciones, dependencias
encadenadas y repartos inválidos de pasos fijos/flexibles. La comprobación se
comparte con los desplazamientos automáticos de «Posponer bloques». Un intervalo
preexistente que no cambie no se reescribe ni se repara en esta corrección.
El formulario de actividades sin rutina ahora también rechaza un intervalo fuera
del día, usando la previsión que ya existía para las rutinas.

Las pruebas cubren: rechazo 23:00–24:00 +15; finales exactos y un minuto antes del
límite; desplazamientos positivos/negativos y ajuste inferior; duración real de
rutinas y alternativas elegidas; dependencias directas y transitivas; insuficiencia
de pasos fijos, sobrante sin contenido flexible y reparto flexible válido; ocho
patrones de repetición; excepciones, registros y horas de término conservados;
postergación automática; y cuota/permisos con exportación/reintento de BUG-01.
Los rechazos se comprueban contra los bytes originales completos, con ninguna
entrada en la cola de pendientes. Solo se modifica la excepción de la fecha
aceptada: no se cambia la recurrencia ni otras fechas o registros.

La prueba de Chromium mantenida en `browser/day-shifts.cjs` comprueba un cambio
inválido mediante el editor real, movimientos del controlador real y su resultado
en el horario renderizado, tanto a 1280 como a 390 px con Medianoche. También
comprueba dependencias, excepciones del día siguiente, historial y cola de
pendientes tras un fallo de cuota. La interfaz actual no renderiza los botones
±15: no se añadieron para esta tarea; la prueba captura la instancia mediante el
retorno público de `ReactDOM.render`, sin introducir hooks en producción.

No se introduce soporte para cruzar medianoche ni una reparación automática de
excepciones inválidas anteriores. La validación de dependencias descrita se aplica
a movimientos de una fecha (manuales y «Posponer bloques»), sin rediseñar la
reprogramación recurrente general ni el contenido histórico de BUG-05.

## Una prueba que falla por un error existente

| Identificador | Contrato comprobado | Resultado actual |
| --- | --- | --- |
| BUG-05 | Editar una plantilla no cambia los pasos ni minutos interpretados de una ejecución histórica completada. | El historial usa la plantilla actual y muestra los pasos y tiempos nuevos. |

Tras corregir cada defecto en una tarea separada, mover su prueba a la suite de
regresión. No eliminar aserciones, añadir omisiones ni aceptar como correcto el
comportamiento defectuoso para obtener una suite verde.

## Limitaciones y siguientes ampliaciones

La suite de Node no comprueba DOM, estilos, cinco paletas, móvil, foco, arrastre, interacción
real con los selectores, React ni su agrupación de actualizaciones. Tampoco la
cuota real del navegador, varias pestañas concurrentes, exportación descargada,
fallos de lectura de archivos en navegadores específicos, compresión de imágenes, zonas horarias o cambios
de horario estacional. Las evidencias de la prueba son cadenas sintéticas; no se
ejercita su decodificación.

Estos flujos se pueden cubrir posteriormente con pruebas de navegador y perfiles
desechables, sin cambiar la arquitectura. El estado síncrono del adaptador no
sustituye esas pruebas. Las combinaciones de alternativas anidadas, calendarios
lejanos y eliminación en cascada de más de un nivel también merecen ampliar los
casos. Esta es una base inicial, no una afirmación de cobertura completa.

No se ha añadido ni alterado el flujo de GitHub Pages. La automatización en CI
queda para una tarea posterior; al incorporarla, separar explícitamente la base
obligatoria de las reproducciones de errores conocidos sin ocultar sus fallos.

## Resultados verificados en esta entrega

Node.js 24.22.1, npm 11.9.0 y TypeScript 5.9.3:

| Comando | Resultado |
| --- | --- |
| `npm run check` | Código 0; TypeScript y sintaxis correctos, compilación en memoria idéntica a `app.js`. |
| `npm run test:regression` | Código 0; 164 aprobadas, ninguna fallida ni omitida. |
| `npm run test:known-bugs` | Código 1; 1 fallida por BUG-05, ninguna omitida. |
| `npm test` | Código 1; 165 ejecutadas, 164 aprobadas y 1 fallida, ninguna omitida. |

También se ejecutó una comprobación puntual en Chromium con Playwright del
entorno: escritorio 1280×900 y móvil 390×844, ambos con Medianoche. Se comprobó
selección real de archivos, confirmación, rechazo de JSON roto/entidades nulas,
escritura con cuota simulada y restauración/recarga correctas, sin errores JS.
En móvil se abrió Ajustes en escritorio antes de reducir la ventana, porque la
navegación móvil actual no incluye ese acceso. Esta comprobación no implica
cobertura completa de navegación móvil ni de las cinco paletas.

Comandos de la comprobación puntual: `python3 -m http.server 5500 --bind 127.0.0.1` desde la raíz y `node /tmp/fullhouse-backup-browser.cjs`. El script fue
una comprobación temporal del entorno, no parte de la suite reutilizable del
repositorio. No se añaden dependencias de navegador al proyecto. Las
bibliotecas incluidas, la configuración TypeScript y el esquema de almacenamiento
no cambiaron; `app.js` fue recompilado desde `app.tsx`.


Protección adicional comprobada en Chromium con
`node /tmp/fullhouse-recovery-browser.cjs`: escritorio de 1280 px y móvil de 390 px
con Aurora, Océano, Atardecer, Bosque y Medianoche (10 combinaciones). Se verificó
la advertencia persistente, ausencia de ejemplos/tutorial, conservación frente a
reintentos, descarga exacta del original y recuperación al volver a leer una
exportación histórica válida con minutos fraccionarios. No hubo errores JS.
El script de navegador fue una verificación temporal del entorno.


BUG-01 comprobado con la nueva prueba de navegador mantenida en el repositorio:

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/pending-save.cjs
```

Resultado: cuatro combinaciones aprobadas (1280/390 px × cuota/permisos), con
Medianoche. Se verificaron guardado pendiente de meta/paso/nota/revisión,
exportación, reintentos, avisos al recargar/navegar/cerrar, borradores numéricos y
cancelación de descartes, sin errores JavaScript. Son perfiles desechables con
datos sintéticos; no se probaron dispositivos móviles físicos.


BUG-04 comprobado con:

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/day-shifts.cjs
```

Resultado: escritorio 1280 px y móvil 390 px aprobados, Medianoche, sin errores
JavaScript. Interacción con el editor real, visibilidad/posición de bloques,
comprobación de las 24:00, dependencias, excepciones e historial, y rechazo de
cuota con exportación/reintento correctos. No se utilizaron datos personales.

## Contrato histórico v2 · fase 1

```sh
npm run check:history-contract
npm run test:history-contract
```

- `contracts/history-v2.d.ts` declara el formato propuesto. La comprobación de
  tipos incluye aserciones negativas `@ts-expect-error` de inmutabilidad y versión.
- `contracts/history-v2.cjs` valida documentos/transiciones **offline** con el
  validador v1 real inyectado por el arnés. No es un codec de importación aprobado.
- `tests/fixtures/history-v2.cjs` crea exclusivamente datos sintéticos. Se prueban
  parciales, completados manuales/por pasos, duración real diferenciada, continuidad,
  corrección de alternativa sin borrar marcas ni duplicar fotos, cambios de plantilla,
  eliminación, reprogramación y referencias inválidas. Se reutilizan las exportaciones
  históricas reales sintéticas 0.1–0.9 sin alterarlas.
- Una prueba ejecuta la importación actual y verifica que v2 siga siendo rechazado
  sin cambiar memoria ni `fullhouse-v01` y sin crear `fullhouse-v02`.
- `history-contract.pending.test.cjs` contiene requisitos `test.todo` de integración.
  El ejecutor los cuenta como TODO, **no como pruebas aprobadas**. Todavía faltan
  captura real, vistas/estadísticas v2, migración y concurrencia, entre otros.
- `known-bugs.test.cjs` conserva BUG-05 con su fallo real. Ni este contrato ni los
  TODO permiten afirmar que el historial de producción ya esté corregido.

No hay cambios de interfaz; no se ha realizado una nueva verificación visual de
Chromium en esta fase. Las pruebas actuales del controlador no sustituyen esa
verificación al integrar las nuevas rutas.

Resultados de fase 1, base `7a05350`:

| Comando | Resultado |
| --- | --- |
| `npm run check` | Correcto: TypeScript, sintaxis y app.js sincronizado |
| `npm run check:history-contract` | Correcto: tipos y aserciones negativas |
| `npm run test:regression` | 164 aprobadas |
| `npm run test:history-contract` | 22 aprobadas, 13 TODO, 0 fallidas |
| `npm test` | 186 aprobadas, 13 TODO, 1 fallida (BUG-05), salida 1 |

Los TODO no incrementan las aprobadas. BUG-05 sigue mostrando que la definición
actual reemplaza los pasos/minutos originales de una ejecución ya completada.

## Motor histórico v2 · fase 2 (aislado)

La API y sus límites están en [HISTORY_V2_ENGINE.md](../docs/HISTORY_V2_ENGINE.md).
Se ejecuta con los mismos comandos `check:history-contract` y `test:history-contract`;
no requiere nuevas dependencias ni modifica el JavaScript público.

- `history-contract.engine.test.cjs` ejecuta operaciones reales del motor: captura
  por primera marca, nota, foto, elección y completado; versiones compartidas,
  alternativas automáticas/manuales y anidadas, asignación fija/flexible, parciales,
  continuidad, reapertura, corrección, evidencias y modificaciones posteriores de
  plantillas. Comprueba pureza ante errores y operaciones obsoletas.
- El reintento usa una operación retenida y un escritor sintético que lanza error
  antes de confirmar. No afirma probar persistencia v2 en el navegador: esa ruta
  todavía no existe. Sus IDs y el documento confirmado no cambian tras el fallo.
- `history-contract.codec.test.cjs` cubre modelo completo, datos arbitrarios,
  getters/ciclos/profundidad, referencias/IDs inválidos, checkpoints anidados,
  transiciones incorrectas, JSON duplicado/malformado y roundtrip v1/v2. Los nueve
  respaldos históricos de origen real sintético conservan exactamente sus hechos.
- Las declaraciones de `history/engine.d.cts` y las aserciones negativas adicionales
  verifican la API de TypeScript y candidatos inmutables. El código CJS se ejecuta
  directamente en estas pruebas; no se ha convertido la aplicación a módulos.
- Los seis TODO P2 de fase 1 ya tienen cobertura de motor. La confirmación mediante
  el escritor público sigue como TODO P4; los TODO P3/P4 continúan explícitos.
- Se corrigió el fixture de continuación de fase 1 para actualizar `lastRecordedAt`
  al instante de continuación: ahora el codec también verifica esa cronología.
  No se alteró ninguna aserción de la reproducción original de BUG-05.

Resultados de fase 2 (base `5e1f683`):

| Comando | Resultado |
| --- | --- |
| `npm run check` | Correcto; TypeScript y app.js público idénticos |
| `npm run check:history-contract` | Correcto; contrato y API tipada |
| `npm run test:regression` | 164 aprobadas |
| `npm run test:history-contract` | 66 aprobadas, 8 TODO, 0 fallidas |
| `npm test` | 230 aprobadas, 8 TODO, 1 fallida (BUG-05); salida 1 |

No hay pruebas omitidas mediante `skip`. Los TODO no cuentan como aprobados.
BUG-05 continúa fallando porque Planner todavía usa plantillas actuales al leer
historial. No se realizó verificación visual nueva: no cambia ninguna pantalla.

## Lectura histórica y vistas · fase 3 (laboratorio)

`history-contract.reader.test.cjs` amplía el mismo comando de contrato con lectura
central, huérfanos, deduplicación por serie/fecha, continuidad, alternativas pendientes,
denominadores congelados, metas/revisiones, errores y estimaciones explícitas.
El bundle se prueba en VM sin APIs Node; el adaptador también captura una revisión
generada por saveGoal real sobre el arnés sintético. Las aserciones de tipos incluyen
los DTOs de lectura y la imposibilidad de tratar un registro incompleto como árbol
verificado. No se modifican las pruebas originales de BUG-05.

Los nuevos checkpoints conservan `lifecycle?`. Se comprueba que el codec acepta los
anteriores sin rellenarlos y rechaza cronologías incoherentes. El fixture antiguo
sin metadatos se presenta con fecha desconocida. No se altera ningún respaldo real.

Los tres TODO P3 se sustituyeron por pruebas reales; permanecen cinco TODO P4.
La [prueba Chromium](browser/README.md) utiliza doce fixtures con el motor real en
una página aislada. Ningún resultado implica activación en las pantallas públicas.

| Comando | Resultado de fase 3 (base 31f2ae3) |
| --- | --- |
| `npm run check` | Correcto; app.tsx/app.js sin cambios y sincronizados |
| `npm run check:history-contract` | Correcto; tipos de motor/lector/adaptador |
| `npm run test:regression` | 164 aprobadas |
| `npm run test:history-contract` | 83 aprobadas, 5 TODO, 0 fallidas |
| `npm test` | 247 aprobadas, 5 TODO, 1 fallo conocido BUG-05; salida 1 |
| Chromium `history-view.cjs` | 120 combinaciones; sin errores JS ni intentos de Storage |

Los TODO no cuentan como aprobados y no hay pruebas omitidas con `skip`.

## Integración y persistencia simuladas · fase 4A

`history-contract.integration.test.cjs` usa métodos reales de Planner extraídos por
AST, con save como sink de candidato y constructor/load/Storage excluidos. Comprueba
creación/edición, captura, completado automático agrupado, reprogramación/serie,
desplazamientos, límites, borrado de plantilla, cierre/reapertura/continuación y
conservación del legado. Se utilizan IDs reservados, fecha y confirmación explícitos.

`history-contract.persistence.test.cjs` prueba puertos Map/cola compartida: fallos de
escritura/readback, cuotas, errores antes/después del manifiesto, ACK perdido,
recuperación por journal, corruptos, cambios v1, dos clientes, operaciones obsoletas,
importación, fotos y borradores. Incluye 2.000 ejecuciones/500 revisiones y un patrón
JPEG 256×256 sintético comprimido. No es una medición de cuota del navegador real.

Los cinco TODO se conservan y etiquetan **P4B público**: las simulaciones aprobadas
no prueban un escritor v2 público que todavía no existe. BUG-05 original no cambia.

| Comando | Resultado (base 4324abc) |
| --- | --- |
| `npm run check` | Correcto; TypeScript/app.js público sincronizados |
| `npm run check:history-contract` | Correcto; contratos de puertos/tokens/candidatos |
| `npm run test:regression` | 164 aprobadas |
| `npm run test:history-contract` | 113 aprobadas, 5 TODO, 0 fallidas |
| `npm test` | 277 aprobadas, 5 TODO, 1 fallo conocido BUG-05; salida 1 |
| Chromium `history-integration.cjs` | 28 casos (14 × escritorio/móvil), sin Storage público ni errores JS |
| Chromium `history-view.cjs` | 120 combinaciones de escenarios/paletas/tamaños conservadas |
| `node scripts/measure-history-storage.cjs` | Cuatro modelos validados; tamaños en documento de persistencia |

No hay `skip`; los TODO no cuentan como aprobados. Los registros reales no se usan.
El [protocolo](../docs/HISTORY_V2_PERSISTENCE.md) enumera limitaciones: puertos nativos,
resolución manual completa, capacidad, legado y formularios/adjuntos públicos.


## Laboratorio de almacenamiento · fase 4B.1

Prototipo IndexedDB aislado, no disponible en Planner. Iniciar con
`node scripts/serve-history-lab.cjs` y abrir `/storage` en el puerto indicado.
Solo fuentes sintéticas, selección/confirmación explícitas y bases `fullhouse-lab-*`.
No abrir en el origen público ni cargar información personal.

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-storage.cjs
```

65 casos Chromium con IndexedDB real, escritorio/móvil; cuota nativa, interrupción,
crash de proceso descartable, concurrencia, archivo completo y nueve respaldos antiguos.
Playwright externo y Chromium son requisitos de desarrollo; sin dependencias nuevas.
9 pruebas Node nuevas en `tests/history-contract.storage.test.cjs`, incluidas por
`npm run test:history-contract`; cinco TODO de integración pública permanecen.
La reproducción pública BUG-05 debe seguir fallando hasta integrar las pantallas.
[Decisión, medidas e inventario pendiente](../docs/HISTORY_V2_STORAGE_DECISION.md).


## Compatibilidad experimental del legado · 4B.2

`node scripts/serve-history-lab.cjs`: abrir `/compat` en el origen loopback indicado.
Crear una base sintética; permite notas, marcas, adopción explícita, fotografías,
formularios y fallos/reintentos. No cargar datos personales ni usar origen público.
La retirada de fotos es reversible y conserva bytes; el borrado físico NO está aprobado.

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-legacy.cjs
```

Pruebas Node incluidas en `npm run test:history-contract`, con contratos de tipos.
Pruebas Chromium adicionales requieren Playwright externo y Chromium; usan IndexedDB
real, cinco paletas, 1280/390 px, entradas de archivo y diálogos. Verifican acciones
DOM, pendientes/recarga, destino asíncrono, conflictos, exportación/restauración y
adopción sin transferir marcas antiguas. No equivalen a probar cada control React
público, un teléfono físico o toda la accesibilidad.
[Contrato, inventario y decisiones abiertas](../docs/HISTORY_V2_LEGACY_COMPAT.md).


## Preparación técnica histórica · 4B.3

`node scripts/serve-history-lab.cjs`: abrir `/readiness` en su origen loopback.
Exclusivamente datos sintéticos/bases `fullhouse-lab-*`; no publicar ni abrir en
el origen de usuarios. El laboratorio distingue confirmado, pendiente, respaldo
completo, recuperación y diagnóstico sin validar. No modifica Planner.

```sh
PLAYWRIGHT_BROWSERS_PATH=/tmp/fullhouse-readiness-browsers NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-readiness.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-readiness-ui.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-photo-capacity.cjs
```

Requieren Playwright externo/Chromium, sin dependencias nuevas. El benchmark necesita
el objeto Git `35ca45c` para comparar implementación anterior y actual sobre iguales
hechos/bytes; no modifica el checkout ni escribe fixtures grandes. Chromium es
obligatorio; Firefox/WebKit opcionales se reportan ausentes si no pueden arrancar.
En este entorno su instalación en /tmp fue rechazada con 403 Domain forbidden.
No interpretar un viewport móvil como Android/iPhone.

`FULLHOUSE_READINESS_SMALL=1` omite solo el corpus grande para depurar protocolo;
la medición entregada usa el comando completo. Las suites anteriores siguen siendo
obligatorias para esta etapa. [Informe, resultados y bloqueos de 4C](../docs/HISTORY_V2_READINESS.md).


## Autoridad persistente experimental · 4B.3b, hito A

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-lineage.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-lineage-performance.cjs
```

`node scripts/serve-history-lab.cjs`: `/lineage`, solo origen loopback y datos
sintéticos. No se publica en Pages. Puerto readSources obligatorio; prueba entre
pestañas con claves reservadas de laboratorio. IndexedDB física 2 distinta del
factory anterior; una base vieja sin autoridad queda en recuperación, no se infiere
linaje. El ensayo de cuota usa un perfil persistente desechable; un viewport de
390 px no acredita Android/iPhone. Firefox/WebKit no están instalados.

101 grupos Chromium: matriz de fuentes, cierre/reapertura, conflictos persistentes,
dos pestañas, barreras físicas/capacidades, abortos/cuota real, acuse perdido,
operaciones obsoletas, restauración/fotos y UI. Node añade cuatro contratos reales;
los seis TODO y BUG-05 público permanecen. El benchmark no mide las operaciones B
que siguen pendientes. [Contrato, límites y resultados](../docs/HISTORY_V2_LINEAGE_SCOPED.md).


## Metas incrementales · 4B.3b B.1

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-goals.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-goals-faults.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-goals-performance.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-goals-lineage-stress.cjs
```

Solo orígenes loopback, bases fullhouse-lab-* y datos sintéticos. El benchmark grande
y las suites grandes de almacenamiento deben ejecutarse secuencialmente para evitar
competencia entre corpus y presión de memoria. No se añaden dependencias al proyecto.
Las nueve pruebas Node nuevas se incluyen en test:history-contract; tipos incluidos
en check:history-contract. Los seis TODO y BUG-05 público se mantienen.

Paridad pequeña con la sesión anterior: 12 operaciones por viewport 1280/390, legado,
adopción, dos pestañas reales, corrupción, fuentes y respaldo completo. Fallos:
cuota real antes de abrir DB en perfil desechable, lectura posterior inyectada,
reintento y cierre durante TX de meta/review. El viewport de 390 px no es un teléfono.

El corpus grande conserva 5.000 capturas completadas, 501 versiones y 42,2 MB de fotos.
La sesión anterior rechaza ese corpus por complejidad: el benchmark separa ese rechazo
del comparador de validación física completa, cuya igualdad de raíz sí comprueba.
No confundir heap informado con memoria total ni atribuir reducciones no demostradas.
El estrés de linaje usa fuentes de 8,4 MB UTF-16 y 500 ediciones antes de crear una
meta con revisión; no afirma que ambas fuentes quepan en localStorage real.

[Arquitectura, resultados y límites](../docs/HISTORY_V2_SCOPED_GOALS.md).


## Rutinas incrementales · B.2

```sh
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-routines.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-routines-faults.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-routines-performance.cjs
```

Solo laboratorios fullhouse-lab-* y datos sintéticos; no publicar. Ejecutar benchmarks
y suites grandes secuencialmente. FULLHOUSE_ROUTINES_STAGE=edit comprueba únicamente
el checkpoint de creación/edición; no sustituye la suite completa predeterminada.
Las doce pruebas Node nuevas se incluyen en test:history-contract; se mantienen seis
TODO y el fallo conocido público BUG-05. Los logs conservados de la tarea interrumpida
terminaron completos y siguieron siendo válidos: no se volvieron a medir sin necesidad.

La demostración usa segmentos/clases semanales o enumeración finita; bloquea otras
recurrencias indefinidas y presupuestos excedidos. Compara hechos con métodos reales,
preserva hashes históricos por clave y verifica fotos al restaurar. No presenta el
rechazo por complejidad de la sesión anterior como latencia de una escritura válida.
No se probaron Firefox/WebKit ni dispositivos físicos; viewport estrecho es Chromium.
[Contrato, resultados y limitaciones](../docs/HISTORY_V2_SCOPED_ROUTINES.md).


## B.3a · demostración experimental del calendario

```sh
node --test tests/history-contract.calendar*.test.cjs
npm run check:history-contract
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-calendar-proof.cjs
```

40 pruebas nuevas reales, incluidas en test:history-contract y npm test. Los archivos
fijan UTC en su proceso node:test; las zonas locales se ensayan en subprocesos y
contextos Chromium separados. Prueban helpers reales extraídos por AST, períodos
Gregorianos/MCM, grafos y calendarios finitos, alternativas, certificados y presupuestos.
No sustituyen la reproducción pública BUG-05 ni sus seis TODO de fases posteriores.

Resultado de cierre: check/tipos aprobados; regresión 164; contratos 215 aprobadas
+ 6 TODO; npm test 379 aprobadas + 6 TODO y único fallo conocido BUG-05. Las limitaciones
compartidas reproducidas (años 00–99, búsqueda limitada de repeatCollision y centinela
__base de B.2) no se presentan como correcciones públicas. El motor nuevo no se integra
en las operaciones de persistencia B.2 ni en Planner.

Chromium: certificados directos/Worker iguales, cancelación y reuso del Worker,
almacenamiento prohibido, proyección sin fotos/logs/revisiones, presupuestos y overflow.
Prueba UTC en 1280/390 px y rangos finitos New York/Madrid/Apia; no es Android/iPhone.
Firefox/WebKit no probados. También se reverificaron Chromium rutinas B.2, fallos,
guardado público pendiente y límites/dependencias de horarios, sin errores JavaScript.

[Fundamentos, restricciones, mediciones y diseño siguiente](../docs/HISTORY_V2_CALENDAR_PROOF.md).


## B.3a.1 · seguridad de alternativas y pruebas locales

```sh
node --test tests/history-contract.alternative-safety.test.cjs tests/history-contract.calendar-local.test.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-alternative-safety.cjs
NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-calendar-local.cjs
FULLHOUSE_ROUTINES_ALTERNATIVE_SAFETY=1 NODE_PATH=/workspace/.fullhouse-tools/node_modules node tests/browser/history-scoped-routines-performance.cjs
```

16 pruebas nuevas reales; la reproducción anterior __base exige ahora base y variante
separadas. Primeros tres casos fallaron antes del arreglo, así como las reproducciones
locales de viernes omitido y captura normalizada. Los hallazgos públicos de preview y
addDays son observaciones explícitas sin corrección pública, no funcionalidades resueltas.

Cierre: check/tipos correctos, regresión 164, contratos 231 + 6 TODO; npm test 395
aprobadas + 6 TODO y único fallo conocido público BUG-05. Se ejecutaron también las
suites Chromium de rutinas/fallos, motor/Worker, almacenamiento/linaje, integración,
legado, guardado pendiente y horarios. Nueva cobertura Mexico City/New York/Madrid/Apia;
Firefox/WebKit y dispositivos físicos no probados. El benchmark grande es opcional y
se ejecuta aislado de otras mediciones, con fotografías sintéticas reales.

[Modelo, dominios, límites y resultados](../docs/HISTORY_V2_CALENDAR_HARDENING.md).


## B.3b.1 · creación experimental por alcance

21 escenarios Node adicionales de creación, paridad con Planner, identidades, anclas,
recurrencias, alternativas, legado/adopción y zonas locales. Se incluyen en
`npm run test:history-contract`; no modifican la suite pública ni resuelven BUG-05.
Véanse [las suites de navegador](browser/README.md) y
[el informe](../docs/HISTORY_V2_SCOPED_EVENTS_CREATE.md). Permanecen los seis TODO.


## B.3b.2 · edición experimental por alcance

39 escenarios Node de clasificación, identidades, cortes, capturas futuras, fases,
excepciones, dependencias y zonas; pruebas de IndexedDB/recuperación/capacidad en
[Chromium](browser/README.md). Reproducen los efectos inseguros del saveEvent real sin
modificarlo; las diferencias v2 se verifican separadamente. Un caso no representable
se prueba como bloqueo, no como una implementación aprobada. Los seis TODO y el
BUG-05 público permanecen. [Informe](../docs/HISTORY_V2_SCOPED_EVENTS_EDIT.md).


## Comercial · conservación mínima v1

30 casos adicionales en commercial-history.cjs, cargados por regression.test.cjs:
plantillas usadas/no usadas, corte con/sin registros futuros, dependencias indirectas,
identidad del primer límite, copia anidada, colisiones, cuota y borradores, correcciones
de alternativas sin borrar marcas y legado ambiguo. Los tests de guardado usan
candidatos autorizados; no se confunde rechazo histórico con error de almacenamiento.
La prueba original BUG-05 no cambia. [Informe](../docs/COMMERCIAL_V1_HISTORY_GUARDRAILS.md).


## Comercial · autenticación de pruebas

`npm run test:auth`: doce pruebas unitarias/de integración local (sesiones, revocación,
borradores/fotos, prefijos, importación explícita y recuperación). Los dobles de sesión
no se presentan como verificación de Firebase. `npm run test:auth:emulator` ejecuta
SDK Firebase real y emuladores Auth/Hosting: registro, correo, acceso, salida, contraseña
anterior/nueva y dos cuentas en 1280/390 px. No hay correo real ni proyecto real probado.
Consultar [configuración y límites](../docs/COMMERCIAL_AUTH_STAGING.md). Los seis TODO
de historia siguen explícitos. Las guardas comerciales v1 y su reproducción no cambian.


## Comercial · issue42: Planner v1 conectado, opt-in de Staging

Base `92a4646`, PR41 fusionada; checkpoint de implementación `a26f655`,
con el ajuste final de inicialización diferida de App Check verificado en Chromium.
El propietario ensayó después el commit funcional final
`2a13b5b430e36085a8c8650cc01434086eed1310`; su evidencia consta abajo.
La preparación reutilizó el Planner real y el puerto 3B/3B.2 sin activar el backend.
Los comandos siguientes son referencia, no una petición de repetir pruebas.

```sh
npm run check
npm run check:auth
npm run check:remote-client
npm run check:remote
npm run test:connected-planner
NODE_PATH=/workspace/.fullhouse-tools/node_modules npm run test:connected-planner:browser
npm run test:connected-planner:emulator
```

Pruebas realizadas por **Codex localmente** (no por el propietario, no Firebase real):

| Evidencia | Resultado y alcance |
| --- | --- |
| Tipos/build/sintaxis | `check`, `check:auth`, `check:remote-client`, `check:remote` aprobados; app.js sincronizado sin escribirlo |
| Nuevas unitarias Node 24.22.1 | **13/13**, cero fallos/omitidas/TODO; puertos en memoria y fake-indexeddb. Contrato operativo, transición CAS conservando uso/cabezas, capacidad insuficiente, nuevas revisiones/restauración, scopes, eventos reales de Planner y builds aislados |
| Mismas unitarias Node 22.23.5 | **13/13**, cero fallos/omitidas/TODO. No son otras trece pruebas independientes ni ejecución de Functions real |
| Regresiones afectadas | **270/270** Auth/cliente/durable/staging/PR41/Planner público. Tras últimos ajustes compartidos se repitió el subconjunto Auth/staging/operaciones: **35/35**; no sumar ambos conjuntos como únicos |
| Helper compartido Auth/App Check | **11/11** regresiones locales de PR39 tras exportar su allowlist de endpoints; no se repitió su ensayo remoto |
| Nueva UI Chromium 156 | Tres perfiles independientes, 1280/390 px, cinco paletas y foco por teclado; cero errores JS. SDK Web real, firmas/tokens y TODO el tráfico de servicios interceptados. Crear/editar meta/rutina/evento, progreso, recibo/ID estable, reload, CAS, conflicto/archivo, cambio de cuenta, borrador/recuperación/salida durable, restauración, bloqueo Free/import/reset, red fallida, cuota inyectada/exportación. Caducidad permite copia local autenticada y cero llamadas de datos. Informes de plan/release/controles/endpoint incorrectos bloquean la preparación |
| Regresión 3B Chromium | Auth emulado real + datos simulados: confirmación, pérdida de acuse, dos sesiones/CAS, cambio de cuenta y foto asíncrona; 1280/390, cero errores JS |
| Regresión 3B.2 Chromium | Auth emulado real + datos simulados e IDB nativo: paquete de 12.003.289 bytes, PNG sintético de 7.871.688 bytes conservado/descargado por hash, recuperación en contexto nuevo, borradores/notas, cuota/aborto; cero errores JS. **No demuestra fotografía Premium en el backend real** |
| Intento inicial de Codex: nuevos emuladores Auth/Firestore/Storage | **Bloqueado antes de ejecutar los tres casos nuevos**: no pudo descargarse cloud-firestore-emulator-v1.22.0.jar de storage.googleapis.com. En ese intento no se ejecutaron casos. El propietario confirmó después 3/3 en Cloud Shell, registrado por separado abajo |

La suite nueva de emuladores usa proyecto `demo-fullhouse-remote` y puertos fijos;
rechaza credenciales/configuración real. Usa SDK Admin/Auth y transacciones/objetos
emulados; no es el despliegue HTTP real de Auth/App Check. Su fixture conserva
revisiones/cabezas sintéticas anteriores al transicionar: no borra placeholders ni
resetea uso. Solo puede ejecutarse en emuladores desechables.

La cuota del recorrido nuevo se inyecta para comprobar la UX y que no se envía antes
de IDB; no simula pérdida física de disco. La regresión durable anterior incluye
la prueba de cuota del navegador. Los viewports no son Android/iPhone; Firefox,
WebKit y dispositivos físicos no probados.

No se repitió `npm test` global ni auditorías/solicitudes/ensayos de PR35/37/39/41.
Se conservan los seis TODO históricos y la reproducción BUG05; las guardas PR19
no recuperan definiciones ya perdidas. Los resultados reales 5/5 y almacenamiento
PR41 siguen atribuidos al propietario y no certifican esta interfaz nueva.

La suite de emuladores y el ensayo real fueron completados después por el
propietario. Sus límites no se sustituyen por las garantías locales anteriores.
[Guía y evidencia completa](../docs/COMMERCIAL_CONNECTED_PLANNER.md).

### PR43 · Cloud Shell y ensayo real comunicados por el propietario

Commit funcional ensayado: `2a13b5b430e36085a8c8650cc01434086eed1310`.
Codex no ejecutó estas operaciones ni las repite en esta actualización documental.

- Emuladores: **3/3 aprobados**, Node **24.22.1**, salida **0**. Es evidencia de
  emuladores, separada tanto del intento local de Codex como de Firebase real.
- Preflight satisfactorio `canStart:true`; cuentas cerradas, uso/revisiones
  conservados. Transición deshabilitada sin reset de cuotas ni eliminación.
- Trial `2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f`, plan
  `154ea3d5ed351e50746cc3337d851ad082b90033a4449c575d0c8d37295c1c4b`,
  release `fe05da2bb9f43c95710a970e1dcd1b3b6c25333849c43c52e07f4096141b4f44`.
  Deploy **7/7**, revisión `remotev1-00004-fus`, build
  `38a62080-4284-426d-83af-51c3aa1765fc`; digest completo en la guía.
- A recibió su revisión PR41 y B fue bloqueada en lectura inicial. Apertura de
  escrituras A/B confirmada; guardados con huella verificada y datos independientes.
  A2 eligió servidor y la interfaz indicó conservar la copia de recuperación.
  Borrador recuperado tras recarga; consulta/exportación de revisión posterior.
- **Restauración parcial observada**, sin certeza plena ni igualdad de huellas
  o restauración integral demostradas. **Candidato tras desconexión/recarga:
  observación parcial**, sin identidad estable ni pérdida real de acuse acreditadas.
  Los IDs A1/A2/B observados se conservan en la guía sin inferir cabezas simultáneas.
- Reanudación de escrituras, `pause-confirmed` y `close-confirmed`: accesos A/B
  y escrituras deshabilitados al final, uso conservado. **No evidencia explícita
  suficiente de los rechazos desde la UI después de pausa/cierre.**
- `rollback-verified` y `closed-release-verified`: **7/7 cada uno**, mismo código
  `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`, nueva
  revisión cerrada **`remotev1-00005-wag`**, build
  **`aadeaa64-196a-42e4-82e1-bc3c72a2919d`**, digest
  **`sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612`**.
- Hosting habitual: **13 archivos**, página temporal retirada; curl/cmp del
  propietario devolvió «Página de ensayo retirada correctamente». Autorizaciones
  temporales de Cloud Shell retiradas; no se infieren cambios IAM.

Al concluir PR43 permanecían pendientes las lagunas reales anteriores, Premium positivo, tercer UID
real fuera de allowlist (solo sintético), 16 avisos moderados raíz, privacidad,
cuotas/abuso, retención/borrado, suscripciones y soporte. BUG05 y seis TODO
históricos no se declaran resueltos. No se han repetido pruebas, compilaciones,
auditorías, solicitudes a servicios o despliegues; solo se revisa el diff documental.
El ensayo posterior PR45 satisfizo las comprobaciones puntuales con evidencia
nueva del propietario, detallada al inicio de este documento. No amplía la
evidencia original PR43 ni acredita una desconexión accidental. Continúan los
pendientes comerciales,13 moderados dev/pin tar, BUG05 y seis TODO.
