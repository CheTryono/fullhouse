# Stripe Sandbox v1 · resultados de preparación

## Cierre real comunicado por el propietario sobre 94426d4

Evidencia ejecutada por el propietario en Cloud Shell sobre
`94426d411f752d19af98aec81cc08a9a01c1b0b9`; **no son solicitudes autenticadas de
Codex**. Se ejecutaron dos diagnósticos exclusivamente de lectura con el plan
`807f2f37373c8f022d5c1c9ad0b278353e8326cdb78db9e9357b0e80353b79cc`.

La primera ejecución confirmó la conciliación fiscal y el Portal, pero informó
`otherMethodsOff:false`. Después, el propietario desactivó manualmente en Stripe
Dashboard los métodos adicionales y conservó únicamente Cards. Este cambio manual
es independiente de los diagnósticos: sus resultados `writes:false` no significan
que no hubiera una modificación de Dashboard entre las dos lecturas.

La segunda ejecución informó:

| Comprobación | Resultado comunicado |
| --- | --- |
| Resultado general | `read-only-checks-confirmed`, `writes:false` |
| Cuenta, producto y precio actuales | `account.status`, `currentProduct.status`, `currentPrice.status`: `valid` |
| Precio inclusivo y ámbito | `inclusive:true`, `scopeVerified:true`, `defaultCurrencyTaxCompatible:true` |
| Evento original | `event.status:valid`; ocho comprobaciones, todas `true` |
| Portal | `portal.status:valid`; once comprobaciones, todas `true` |
| Métodos | `methods.status:valid`; ocho comprobaciones, todas `true` |
| Selección de métodos | `inventoryComplete:true`, `uniqueSelection:true` |
| Solo tarjeta | `cardAvailable:true`, `cardOn:true`, `otherMethodsOff:true` |
| Conciliación | `reconciled-default-MXN-tax-projection`, `reconciled:true` |
| Comparaciones específicas | `productMatches:true`, `mxnMirrorBeforeStableMatches:true`, `mxnMirrorBeforeFullMatches:true` |

Las únicas diferencias netas aceptadas son `tax_behavior` y
`currency_options.mxn.tax_behavior`. La conciliación acredita esa equivalencia
específica frente a las huellas originales; no una excepción general a las
comparaciones ni una autorización para modificar nuevamente el precio.

### Evidencia original conservada y límites

- `originalUncertaintyPreserved:true` y `originalFilesUnchanged:true`.
- `causalAbsenceOfOtherWritersProven:false`: no se demuestra ausencia causal de
  otros escritores ni de cambios transitorios.
- SHA-256 **del archivo del plan original**:
  `d16f2ee5a009383ac82edb9facd4f701611b41fd3e5198919aa603f149df3b11`.
  Es distinto del hash de aprobación de la operación fiscal `aa07eaac…`.
- SHA-256 del journal original:
  `58071e10b62033553d7ae82856e39de1617bda5842f27e2b4a7e0bf4e48bbbb6`.
- Informe final privado conservado por el propietario en Cloud Shell:
  `dist-stripe-sandbox/price-tax-diagnostic-807f2f37373c8f022d5c1c9ad0b278353e8326cdb78db9e9357b0e80353b79cc.report-72b4ed81-e611-445d-9447-46b391159634.json`.
  Se registra su ubicación, sin publicar su contenido ni copiar archivos privados.
- No se aportaron GET históricos. La causa exacta del rechazo original sigue sin
  reconstrucción histórica completa, aunque el estado neto actual quedó
  conciliado. El resultado original `tax-update-uncertain` permanece intacto;
  no se ha convertido su journal en una operación completada.
- El propietario confirmó la expiración de las claves temporales de diagnóstico
  y escritura. No es una verificación adicional por API de Codex.

Se cierra la inspección de configuración, **no una suscripción integrada**.
No acredita despliegue financiero, webhook real, Auth/App Check en los nuevos
endpoints, Checkout, cobros, derechos reales, entrega de avisos ni cumplimiento
legal/fiscal. La lectura de configuración de Stripe tampoco prueba recepción de
correos. Las pruebas locales anteriores de Codex se conservan por separado.

Este cierre solo revisa documentación y defaults en el repositorio: sin nuevas
pruebas, compilaciones, planes, inspecciones autenticadas o cambios de servicios.
Siguiente propuesta, todavía no autorizada:
[ensayo financiero integrado en Staging](COMMERCIAL_FINANCIAL_STAGING_PLAN.md).

Registro acumulado desde la base `8ebec2cf045eb3424b7531cb9c9b99a3c36e435b`,
tras PR55. Rama `feat/commercial-stripe-sandbox-v1`. El cierre documental sobre
`94426d4` separa la aceptación real del propietario de las pruebas locales previas
de Codex. No se repite ninguna ejecución en este cierre.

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

Al iniciar la preparación, el propietario proporcionó los IDs de producto/precio/
portal, 99 MXN mensual y las políticas comerciales; la verificación API todavía no
se había ejecutado. La aceptación posterior de configuración está registrada al
inicio de este documento. La entrega de avisos sigue sin probarse.

PR55: aceptación final **14/15** Windows/Chrome, bienvenida opcional sin comprobar;
17/17 iniciales con observaciones y5/14 focalizadas con bloqueos siguen separadas.
No se convierte esa simulación en aceptación de Sandbox ni se atribuye al
propietario alguna de las pruebas locales nuevas.

`remotev1-00014-vog` es observación histórica cerrada, no una nueva inspección.
Se conserva el cierre PR55 y la retirada del ZIP594dad0. No se ejecutó ese ZIP,
no se produjo otro ni se certificó falso positivo o ausencia absoluta de malware.

## Límites y siguiente aceptación

Durante las pruebas locales de Codex no se ejecutaron: SDK con credenciales reales,
API de Stripe autenticada,
Functions en GCP, Auth/App Check real nuevo, webhook de Dashboard, secretos/IAM,
correos, emuladores, Chromium/Windows, nuevas admisiones, cobros/refunds/cancelaciones,
Hosting o auditorías de infraestructura/dependencias. No se repitieron suites
generales; BUG05 y seis TODO históricos siguen pendientes.

La UI pública no se conecta a estos endpoints. Falta integrar el puerto financiero
y el consentimiento visible antes de habilitar el ensayo. La lectura de
configuración ya fue aceptada por el propietario; faltan secretos/IAM, candidato
desplegable, webhook, UI y activación con dos cuentas sintéticas nuevas y
consentimientos independientes. La propuesta agrupada está en
[COMMERCIAL_FINANCIAL_STAGING_PLAN.md](COMMERCIAL_FINANCIAL_STAGING_PLAN.md).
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
Evidencia del propietario, no consulta autenticada de Codex. En esa fase no
constaba retirada de la clave de escritura; el propietario confirmó posteriormente
su expiración, registrada en el cierre al inicio de este documento.

Codex revisó el OR final del escritor: no distingue precio/producto/both y no
almacena cuerpos posteriores; la causa sigue sin probar. Preparó otro ejecutor
solo GET con evento, preimágenes exactas, testigo GET privado opcional y resultados
independientes de catálogo/conciliación/portal/métodos. No altera el plan o journal.
15/15 pruebas nuevas por Node22/24, SDK interceptado sin POST ni red real.
El journal real está en Cloud Shell; no se fabricó uno ni un hash real de lectura
en el checkout de Codex. En esa fase estaban pendientes plan/consentimiento nuevos;
su ejecución posterior por el propietario figura en el cierre, sin repetir suites.
Guía: [COMMERCIAL_STRIPE_TAX_RECONCILIATION.md](COMMERCIAL_STRIPE_TAX_RECONCILIATION.md).
