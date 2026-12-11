# Stripe Sandbox v1 · resultados de preparación

Base8ebec2cf045eb3424b7531cb9c9b99a3c36e435b, tras PR55. Rama
`feat/commercial-stripe-sandbox-v1`. Pruebas ejecutadas por Codex en este entorno;
**no hay ejecución nueva del propietario, Firebase real ni Stripe autenticado**.

## Resultados finales de Codex

| Comprobación | Resultado |
| --- | --- |
| Node24.22.1: `npm run test:billing:sandbox` |46/46,0 fallos,0 omitidas,0 TODO |
| Node22.23.5: los mismos archivos y `tests/runtime/billing-startup.test.cjs` |48/48,0 fallos,0 omitidas,0 TODO |
| `npm run check:billing` | TypeScript del área comercial y sintaxis aprobados |
| `npm run build:billing:sandbox` | Bundle cerrado Node22, licencia Stripe, package y lock del backend sin cambios:4 archivos |
| `npm run inspect:billing:sandbox` sin argumentos | PLAN_ONLY, network:false,writes:false; sin leer credenciales |
| Repetición determinista, alteración de plan/fuentes/Account ID | Hash estable y sustituciones rechazadas en pruebas |
| `git diff --check` | Aprobado |

Los46 casos incluyen15 regresiones del motor,5 del adaptador,19 focalizadas de
Sandbox y7 de estabilidad. Node22 repite esos46 y añade2 arranques reales de
Functions Framework **en loopback**, no en Google Cloud. No son94 casos distintos.
La prueba de arranque usa el bundle cerrado y `FIREBASE_CONFIG` explícito sin
`GCLOUD_PROJECT`; ambos endpoints responden503 sin inicializar credenciales o
proveedores. La necesidad de Node22 se conserva; Node24 es para tooling/TypeScript.

Plan cerrado offline generado con estos archivos:
`321500900fea1a2e9ebcd33d3a5359887dca6a568f062b5f0b2c0ab376e9ad11`.
Es evidencia local, **no una autorización** ni el hash de remoteV1. Regenerarlo
si cambia código/configuración/SDK/lock. La futura inspección autenticada tiene
otro plan que incluye el Account ID confirmado y necesita consentimiento propio.

Se probaron decisiones por factura/período: pendientes/rechazados, renovación,
impago sin extensión, cancelación hasta fin pagado, parciales y acumulado total,
reembolsos antiguos, disputa actual/histórica/resuelta, y conservación del crédito
solo cuando ya estaba acreditado. Un inventario incoherente no genera beneficios
nuevos ni restablece una suspensión anterior por falta de evidencia.

Las respuestas del SDK se controlaron en RAM. Se usa Stripe23.3.0 real para
serialización de API/idempotencia y firmas con claves **sintéticas efímeras**;
HTTP sustituido por transporte local, sin salir a Stripe. Se comprobaron cuenta,
producto, precio, modo, moneda, portal/tarjeta, paginación, identidades de pagos,
reembolsos y disputa a través de InvoicePayments; margen de vencimiento de Checkout,
lectura canónica de sesiones y recuperación de su ID ante respuesta perdida; live y destinos ajenos rechazados.

Auth/App Check inyectados: rechazo independiente, revocación solicitada, proyecto,
UID y origen verificados. Cliente: respuesta de sesión anterior descartada, timeout
sin reintento monetario y sin dependencia de almacén/Planner. Simulación Firestore:
recibos, lease/epoch, concurrencia, doble ID, pérdida de respuesta, vínculo propio,
UID ajeno, controles cerrados, gestión financiera con datos pausados y conservación
de datos/uso/fotografías al perder Premium. **No son pruebas de IAM o de las reglas
en emuladores**; las reglas deny-all existentes no se modificaron ni repitieron.

## Hechos del propietario e historia conservada

El propietario proporcionó los IDs de producto/precio/portal,99MXN mensual y las
políticas comerciales. Todavía no confirmó el Account ID exacto mediante la API;
no se presupone configuración fiscal, Portal o entrega de avisos correctas.

PR55: aceptación final **14/15** Windows/Chrome, bienvenida opcional sin comprobar;
17/17 iniciales con observaciones y5/14 focalizadas con bloqueos siguen separadas.
No se convierte esa simulación en aceptación de Sandbox ni se atribuye al
propietario alguna de las pruebas locales nuevas.

`remotev1-00014-vog` es observación histórica cerrada, no una nueva inspección.
Se conserva el cierre PR55 y la retirada del ZIP594dad0. No se ejecutó ese ZIP,
no se produjo otro ni se certificó falso positivo o ausencia absoluta de malware.

## Límites y siguiente aceptación

No se ejecutaron: SDK con credenciales reales, API de Stripe autenticada,
Functions en GCP, Auth/App Check real nuevo, webhook de Dashboard, secretos/IAM,
correos, emuladores, Chromium/Windows, nuevas admisiones, cobros/refunds/cancelaciones,
Hosting o auditorías de infraestructura/dependencias. No se repitieron suites
generales; BUG05 y seis TODO históricos siguen pendientes.

La UI pública no se conecta a estos endpoints. Falta integrar el puerto financiero
y el consentimiento visible antes de habilitar el ensayo; primero confirmar
Account ID y autorizar **solo la lectura de configuración** con plan privado
fijado. Luego se revisarán secrets/IAM, candidato desplegable, webhook, UI y
activación con dos cuentas sintéticas nuevas y consentimientos independientes.
Guía y comandos: [COMMERCIAL_STRIPE_SANDBOX.md](COMMERCIAL_STRIPE_SANDBOX.md).

Quedan avisos7d/entrega y confirmación inmediata, obligaciones mexicanas/fiscalidad,
privacidad/custodia/baja, soporte, tooling/tar, UX y demás pendientes comerciales.
Los límites min0/max1/concurrencia/tiempos y por UID no garantizan gasto máximo.
Cerrar Fullhouse tampoco cancela renovaciones o sesiones ya emitidas por Stripe.

## Preparación operativa de la primera lectura (sin API)

El propietario confirmó el Account ID exacto. Codex verificó rama/commit2fa4162
y árbol limpio, preparó la configuración ignorada sin clave, regeneró el artefacto
cerrado321500900fea1a2e9ebcd33d3a5359887dca6a568f062b5f0b2c0ab376e9ad11
y el plan privado17d882bc786cce534a39ab9bdf94921ad17d9d23a105ed915c4728a40402392b.
Configuración local/plan con permisos600; fuentes y configuración de servicios sin
modificaciones. Solo se añadió el archivo local ignorado.
Ninguna clave leída, solicitud autenticada o recurso modificado. La confirmación
del identificador no es verificación de cuenta por API ni autorización de lectura.

Rutas GET contrastadas con OpenAPI público oficial; etiquetas exactas y
granularidad de permisos de claves restringidas pendientes de la interfaz del
propietario. Documentación pública de claves devolvió403 en este entorno; no se
inventan casillas ni se amplían permisos. Guía Cloud Shell y caso tax_behavior
unspecified en [COMMERCIAL_STRIPE_FIRST_READ.md](COMMERCIAL_STRIPE_FIRST_READ.md).
Pruebas46/48 anteriores conservadas; no se repiten suites o auditorías. Se revisan
solo documentación, sintaxis Bash del procedimiento y planes locales.

## Primera lectura real: evidencia del propietario sobre ea29224

El propietario comunicó el resultado inspection-stopped, motivo «El precio final
requiere confirmar tratamiento fiscal inclusivo antes de abrir Checkout.», writes:false,
con el plan17d882bc786cce534a39ab9bdf94921ad17d9d23a105ed915c4728a40402392b aprobado.
Informó cuenta/producto y comprobaciones previas del precio superadas; **Portal
y métodos de pago no verificados** porque el proceso se detuvo antes. El valor
exacto de tax_behavior todavía debe leerse: no se infiere unspecified del mensaje.

Confirmó expiración de la clave temporal y los permisos Accounts, Customer Portal,
Payment Method Configurations, Prices y Products, todos Read. Los permisos
configurados no prueban acceso a las lecturas posteriores no ejecutadas. No se
realizó por Codex ni se atribuye una comprobación adicional de expiración por API.

La preparación posterior de actualización fiscal es independiente, en
[COMMERCIAL_STRIPE_PRICE_TAX.md](COMMERCIAL_STRIPE_PRICE_TAX.md). Codex probó14/14
casos nuevos por Node22/24 con datos simulados y SDK interceptado; sin solicitudes
autenticadas, modificación real de precios o cambio del inspector. Plan/operación
propios, sin reutilizar la aprobación de primera lectura.

## Actualización autorizada: evidencia del propietario sobre c826576

Plan aprobado aa07eaacec9bfc8b5fc12597994c370758f021e9e028d64807c7830d4a09b130,
operación89264103-723f-4bc7-8cca-b0b32cfbcdb1: tax-update-uncertain,
other-parameters-changed, verified:false, writes:null, writeAttempted:true,
priceMayHaveChanged:true y requiresReadOnlyRecovery:true. No es rollback ni
ausencia de escritura. El journal y el resultado original no se corrigen.

Workbench comunicado por el propietario: evento evt_1UlKPBJZxBh02PkhXOxjELZM,
11 diciembre2026 03:21:56UTC; previous_attributes.tax_behavior unspecified,
solicitud/estado posterior inclusive. Price/Product esperados, active:true,
unit_amount9900, mxn, month/count1, per_unit/licensed, recurring y livemode:false.
Coincidencia de parámetros principales, **no de todos los atributos expandidos**.
Evidencia del propietario, no consulta autenticada de Codex. No consta aquí
retirada de la clave de escritura; debe confirmarse antes de sustituirla por Read.

Codex revisó el OR final del escritor: no distingue precio/producto/both y no
almacena cuerpos posteriores; la causa sigue sin probar. Preparó otro ejecutor
solo GET con evento, preimágenes exactas, testigo GET privado opcional y resultados
independientes de catálogo/conciliación/portal/métodos. No altera el plan o journal.
15/15 pruebas nuevas por Node22/24, SDK interceptado sin POST ni red real.
El journal real está en Cloud Shell; no se fabricó uno ni un hash real de lectura
en el checkout de Codex. Plan/consentimiento nuevos pendientes, sin repetir suites.
Guía: [COMMERCIAL_STRIPE_TAX_RECONCILIATION.md](COMMERCIAL_STRIPE_TAX_RECONCILIATION.md).
