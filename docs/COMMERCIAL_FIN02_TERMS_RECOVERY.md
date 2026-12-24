# FIN-02 · rechazo de Checkout por Terms of service

El propietario confirmó que Endive acepta el cuerpo corregido. El segundo
HTTP 400 corresponde a la URL de términos pendiente en **Public details**
de la cuenta Stripe Sandbox. La herramienta separada trabaja sobre el plan
corregido que ya está desplegado. Conserva también el plan previo a la corrección
y todos los artefactos y consentimientos originales.

El propietario confirmó estas URL en **Sandbox**. Website es
`https://fullhouse-staging.web.app/`, Terms es
`https://fullhouse-staging.web.app/terms/` y Privacy es
`https://fullhouse-staging.web.app/privacy/`. Usar esa evidencia en la ficha
privada. La activación comunicada de Stripe Live queda fuera de FIN-02.

La recuperación exige un candidato sin sesión, `requestContract:
endive-allowed-card-v1` y `reviewRequired:true`. Reutiliza la transacción
de PR71 y el mismo formato de recibo que ya reconoce el backend. Lee bajo
una sola transacción el estado esperado, ambas admisiones financieras cerradas,
la cuenta, el vínculo de cliente, la operación y los registros protegidos.
Archiva el candidato, crea el recibo y limpia únicamente su puntero. El
consentimiento y documento de operación se conservan. Hay un único intento
de transacción y el ID retirado queda bloqueado por la release ya desplegada.

## Preparación privada única

- Comprobar que queda tiempo en la ventana original y las credenciales Sandbox
  siguen vigentes. Si venció, usar únicamente inspección y cierre. Conservar
  el comando durable del navegador y su exportación.
- En un checkout independiente de esta herramienta, usar las rutas absolutas
  originales del **plan Endive desplegado**, su configuración y artefactos.
  Ejecutar cierre y aperturas únicamente desde el checkout operativo del plan
  desplegado. Conservar ese checkout y sus dependencias.
- Si finanzas sigue abierta, cerrarla bajo autorización específica y esperar a
  que terminen los procesos en vuelo. Conservar admisiones y datos. Reutilizar
  la evidencia de las tres URL que confirmó el propietario. En la misma ficha
  registrar Portal, tarjeta y webhook Sandbox con su versión y eventos
  aprobados. Si algo difiere, detener la secuencia antes del retiro.
- En Workbench cotejar el **segundo** Request ID, fecha, cuenta, cliente,
  clave de idempotencia, modo Test y rechazo de la URL, sin reenviar el POST.
  Conservar la evidencia privada y calcular su SHA-256. El inventario directo
  exige cero sesiones, suscripciones, facturas, PaymentIntents y cargos para ese
  cliente. Cualquier objeto o inventario que no pueda verificarse bloquea este
  caso acotado. Si hay movimientos, preservar el pendiente para revisión manual.

Crear dos archivos privados, modo 600. El comando mantiene los mismos campos
que [la recuperación anterior](COMMERCIAL_FIN02_CHECKOUT_ENDIVE.md#secuencia-operativa-preparada-para-fin-02),
con estas diferencias:

| Campo | Valor para este caso |
| --- | --- |
| `action` | `retire-rejected-checkout` |
| `originalPlanHash` | Hash del plan **Endive ya desplegado**, bajo el que ocurrió este rechazo |
| `operationId` y `uid` | ID de ese segundo intento y su propietario, sin generar otro |
| `expectedStateHash` | 64 ceros para lectura inicial, luego la huella observada |
| `evidence.parameter` | `public_details.terms_of_service_url`, identificador local del motivo revisado, sin inferir el campo `param` de Stripe |
| `evidence.requestId`, `customerId`, `stripeAccountId`, `idempotencyKey` | Valores exactos cotejados del intento Sandbox |
| `evidence.disposition`, `httpStatus` | `sandbox-inventory-complete-no-effect` y `400` |
| `evidence.inventoryHash`, `observedAtMs` | Huella de la evidencia privada y fecha real de observación en milisegundos |

El archivo Dashboard registra estas comprobaciones sin credenciales. Usar las
huellas de los seis HTML del manifiesto de Hosting **ya aprobado**, incluido el
`index.html`. No generar un nuevo Hosting.

```json
{
  "stripeAccountId": "<cuenta Sandbox del plan>",
  "mode": "test",
  "websiteURL": "https://fullhouse-staging.web.app/",
  "termsURL": "https://fullhouse-staging.web.app/terms/",
  "privacyURL": "https://fullhouse-staging.web.app/privacy/",
  "webhookURL": "<URL exacta de billingWebhookV1>",
  "webhookEnabled": true,
  "webhookApiVersion": "2026-11-18.endive",
  "webhookEvents": ["<eventos que muestra el Dashboard>"],
  "checkoutPortalReviewComplete": true,
  "hostingSHA256": {
    "index": "<SHA-256 de index.html>",
    "terms": "<SHA-256 de terms/index.html>",
    "privacy": "<SHA-256 de privacy/index.html>",
    "subscriptions": "<SHA-256 de subscriptions/index.html>",
    "refunds": "<SHA-256 de refunds/index.html>",
    "support": "<SHA-256 de support/index.html>"
  }
}
```

## Bloque de lectura y retiro

Definir estas rutas de forma privada una sola vez en Cloud Shell. Usar Node
22 y la sesión gcloud de Staging existente. La credencial USER original
se introduce una vez en memoria para las lecturas del catálogo e inventario.
No se extrae desde Secret Manager ni se introduce en archivos o argumentos.
Evitar `set -x` y cualquier registro de credenciales.

```bash
nvm use 22.23.5
umask 077
TERMS_TOOL=scripts/fin02-terms-recovery.cjs
# Rutas absolutas locales ya definidas por el operador:
# FIN_DEPLOYED, FIN_CONFIG, FIN_COMMAND, FIN_DASHBOARD
node "$TERMS_TOOL" --plan "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
```

El límite operativo es el primero entre `expiresAtMs` del plan y el **24 de
diciembre de 2026 a las 16:24 de Ciudad de México**. Este chequeo local puede
reutilizarse antes del retiro, de cada apertura y antes del nuevo Checkout.

```bash
fin02_window() {
  node -e 'const p=JSON.parse(require("node:fs").readFileSync(process.argv[1])); const end=Math.min(p.expiresAtMs,Date.parse("2026-12-24T16:24:00-06:00")); const now=Date.now(); if(!Number.isSafeInteger(p.createdAtMs)||!Number.isSafeInteger(p.expiresAtMs)||now<p.createdAtMs||now>=end){console.error("FIN-02 fuera de ventana");process.exit(2)}' "$FIN_DEPLOYED"
}
fin02_window
```

Aprobar el plan, la herramienta, el comando y la evidencia de Dashboard
para la lectura. Introducir las huellas completas aprobadas en las variables
del siguiente bloque. Reutilizar el mismo entorno privado entre las dos
fases. El prefijo de autorización cambia por acción.

```bash
export ALDANTE_APPROVED_FIN02_PLAN='<planHash aprobado>'
export ALDANTE_APPROVED_FIN02_TOOL='<toolHash aprobado>'
export ALDANTE_APPROVED_FIN02_COMMAND='<commandHash aprobado para leer>'
export ALDANTE_APPROVED_FIN02_DASHBOARD='<dashboardHash aprobado>'
IFS= read -rs -p 'Credencial USER Sandbox original: ' ALDANTE_FIN02_CATALOG_CREDENTIAL
printf '\n'
export ALDANTE_FIN02_CATALOG_CREDENTIAL
ALDANTE_AUTHORIZE_FIN02_TERMS=fullhouse-staging:inspect \
  node "$TERMS_TOOL" --inspect "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
```

Exigir `eligible:true` y `preflight.verified:true`. Resolver los resultados
fallidos juntos antes de pedir autorización de escritura. El informe comprueba
cuenta y capacidad de tarjeta, producto, precio fiscal, configuración por
defecto, Portal, inventario y bytes de Hosting. La URL en Public details y los
ajustes del webhook se cotejan contra la evidencia del Dashboard. Los permisos
efectivos de creación de Checkout y resultados de la elegibilidad dinámica
solo pueden confirmarse en un nuevo intento autorizado.

Copiar el `stateHash` observado al comando definitivo. Ejecutar `--plan`
de nuevo para obtener **solo** su huella actualizada y solicitar consentimiento
de retiro. Las demás huellas y la sesión se reutilizan.

```bash
node "$TERMS_TOOL" --plan "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
export ALDANTE_APPROVED_FIN02_COMMAND='<commandHash definitivo autorizado para retiro>'
fin02_window && ALDANTE_AUTHORIZE_FIN02_TERMS=fullhouse-staging:retire \
  node "$TERMS_TOOL" --retire "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND" "$FIN_DASHBOARD"
unset ALDANTE_FIN02_CATALOG_CREDENTIAL
```

El retiro repite los controles 7/7 y el inventario justo antes de la transacción.
Mantener finanzas cerradas y evitar operaciones concurrentes en Stripe durante
esa comprobación. Esperar `rejected-checkout-retired` y guardar `receiptHash`. Ante acuse
incierto, autorizar lectura del recibo con la **misma** huella definitiva y
archivo. Esta llamada utiliza solo Firestore en modo lectura.

```bash
ALDANTE_AUTHORIZE_FIN02_TERMS=fullhouse-staging:receipt \
  node "$TERMS_TOOL" --receipt "$FIN_DEPLOYED" "$FIN_CONFIG" "$FIN_COMMAND"
unset ALDANTE_APPROVED_FIN02_PLAN ALDANTE_APPROVED_FIN02_TOOL \
  ALDANTE_APPROVED_FIN02_COMMAND ALDANTE_APPROVED_FIN02_DASHBOARD
```

Exigir `receiptConfirmed:true` y `originalOperationRetired:true`. Un recibo
ausente deja la operación en revisión.

## Apertura, pago y cierre

Volver al checkout operativo del plan desplegado. Reutilizar las rutas del
mismo plan, configuración y selección. Mantener las huellas y comandos
aprobados en variables privadas. Para cada apertura usar un comando con
su ID administrativo, acción y `expectedStateHash` observado en el paso
anterior. El helper usa el verificador del plan original.

```bash
fin02_controls() {
  local action="$1"
  shift
  FULLHOUSE_AUTHORIZE_FINANCIAL="fullhouse-staging:$action" \
  FULLHOUSE_APPROVED_FINANCIAL_PLAN="$ALDANTE_PLAN_DEPLOYED_OK" \
    node scripts/financial-staging-ops.cjs "--$action" \
    --saved-plan "$FIN_DEPLOYED" --config "$FIN_CONFIG" --selection "$FIN_SELECTION" "$@"
}
fin02_controls inspect-controls
# Tras aprobación de gestión y su comando:
fin02_window && FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_MANAGE_OK" \
  fin02_controls open-management --command "$FIN_MANAGE"
# Tras confirmar gestión, obtener el estado nuevo para el comando de Checkout:
fin02_controls inspect-controls
# Tras aprobación independiente de Checkout y su comando:
fin02_window && FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_CHECKOUT_OK" \
  fin02_controls open-checkout --command "$FIN_CHECKOUT"
```

`ALDANTE_PLAN_DEPLOYED_OK` es el hash completo del plan Endive desplegado.
Si una acción falla o no confirma su estado, detenerse. Gestión también
habilita webhooks y ambos accesos financieros. Cada apertura vuelve a exigir
7/7 en ambas Functions.

Tras confirmar la reapertura, volver a comprobar la ventana y autorizar un
solo Checkout Sandbox. Conservar el perfil previo y la exportación. Usar otro
perfil de ensayo con la misma cuenta para que el diario no recupere el ID
retirado. Verificar tarjeta como método efectivo y 99 MXN mensuales, completar
con tarjeta de prueba y seguir el mismo ID hasta la sesión completada, factura
pagada y webhook. Confirmar Premium desde el servidor y FIN-2 en Gratis.
Usar el Portal para probar cancelación de renovación y comprobar el período
pagado. Si se pierde un acuse, conservar el ID y conciliar antes de decidir.

Conciliar el estado del proveedor y cerrar finanzas con un comando nuevo y
autorización propia. El cierre sigue disponible si vence la ventana.

```bash
fin02_controls inspect-controls
FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_CLOSE_OK" \
  fin02_controls close --command "$FIN_CLOSE"
```

Confirmar cuatro banderas y los dos accesos cerrados. No trasladar estas
aprobaciones ni credenciales a Live.

## Actualizar únicamente el diagnóstico de Hosting

Los dos diagnósticos integrales reportados por el propietario dieron 15/18 y
17/18. La lectura independiente secuencial comprobó 6/6 con HTTP 200 y SHA-256
idéntico. El ejecutor anterior lanzaba los seis GET junto con Stripe en un mismo
`Promise.all`, sin reintentos y con errores reducidos a `verified:false`.
Ese diseño amplificaba fallos transitorios y ocultaba su origen. La evidencia
disponible es compatible con esa fragilidad, pero no distingue un timeout de
un cierre de conexión o HTTP transitorio en las ejecuciones originales.

El ejecutor ahora termina las comprobaciones de Stripe antes de leer las seis
páginas en orden. Hace hasta tres intentos por página ante HTTP 408, 425, 429,
500, 502, 503 y 504, timeout o códigos transitorios de red conocidos. El informe
incluye `attempts`, `failures` y, si procede, `httpStatus`. Los motivos
`redirect`, `hash-mismatch`, `invalid-content` y los HTTP permanentes bloquean
al primer intento. Las redirecciones no se siguen. Nunca se muestran cuerpos,
ubicaciones de redirección, excepciones del proveedor ni credenciales.

Conservar las rutas, el comando y la evidencia aprobada. En un checkout
separado y limpio de la herramienta actualizada:

1. Ejecutar el mismo bloque `--plan` de arriba. Aprobar el **nuevo toolHash** y
   asignarlo a `ALDANTE_APPROVED_FIN02_TOOL`. Verificar que plan y Dashboard
   conservan sus huellas. Reutilizar las aprobaciones de archivos intactos
   cuando el propietario mantenga su alcance. No reconstruir el candidato.
2. Ejecutar `--inspect` con autorización de lectura. Exigir `eligible:true`,
   `preflight.verified:true` y las 18 comprobaciones verificadas. Si una página
   agota sus intentos o difiere el hash, detenerse. No sustituir la evidencia
   ni eludir el fallo con la lectura independiente.
3. Confirmar el estado esperado y comprobar la ventana original con
   `fin02_window`. Ejecutar el bloque `--retire` con su autorización específica.
   El ejecutor vuelve a revisar ambas Functions y el inventario antes de escribir.
   El tope existente de 120 segundos para la inspección previa al retiro sigue
   vigente. Si se pierde el acuse, usar `--receipt` con el mismo comando.
4. Confirmado el recibo, usar los bloques de gestión y Checkout desde el
   checkout operativo original, con autorizaciones separadas y ventana vigente.
   Si vence, limitarse a lectura y cierre autorizado. No modificar fechas.
