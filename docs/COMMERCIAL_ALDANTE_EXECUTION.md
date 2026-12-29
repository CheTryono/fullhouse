# Aldante · preparación del lanzamiento de pagos individuales

## Base acreditada

PR #88 se fusionó en `7ef087554502d09becf309c67f4bab6e2a85c9c8`. Sobre `b986ded0cd36eb18bfc8719e1daa9b381f0e1bc6`, Codex reportó 211/211 en Node 22 y 24, TypeScript, Chromium, compilaciones reproducibles y 503 sin secretos. El propietario reportó 1/1 en Firestore, prueba «individual fiscal ledger», salida 0 y apagado ordenado. No intervenir en la observación de FIRST-01, que el propietario situó hasta el 29 de diciembre de 2026 a las 17:18:40.281 en Ciudad de México. FIN-02 y REN-01 permanecen retirados.

El propietario confirmó acceso al Buzón Tributario, e.firma vigente y facturación gratuita del SAT. Identificó la actividad 766 y un resumen de cuestionario que conserva RESICO 626, ISR e IVA mensuales y obligación anual existente. El propietario confirmó la presentación del aviso ante el SAT y una nueva constancia emitida el 28 de diciembre de 2026. La actividad 766 representa el 100% y su inicio consta desde esa fecha. El contribuyente permanece activo en RESICO 626, con ISR mensual, IVA definitivo mensual y la obligación anual existente. El acuse y la constancia se conservan de forma privada. El 16% de IVA sigue siendo una hipótesis de trabajo; ni el registro ni la oferta aplican esa tasa automáticamente. La oferta elegida es 99 MXN con impuestos incluidos por un mes civil, mediante pago individual, para el mercado mexicano. La vigencia se extiende con compras anticipadas. Sin renovación automática ni guardado de tarjeta.

## 1. Inventario y bootstrap

Para el plan ya firmado de Aldante, usar la [recuperación de Bootstrap 01](COMMERCIAL_ALDANTE_BOOTSTRAP_01.md), que conserva el plan y sus recibos.

El propietario elige dos proyectos propios y distintos en Google Cloud, con facturación y ubicaciones revisadas. El bootstrap recibe los IDs de proyectos **ya existentes**, y descubre los demás nombres que administra. No usa Staging ni los proyectos de ensayos. Si no existen los proyectos, su creación y facturación requieren autorización separada en la consola.

Después de una autorización de **solo lectura**, desde el checkout revisado en Cloud Shell:

```sh
umask 077
export ALDANTE_PRIVATE="$HOME/aldante-commercial-private"
mkdir -p "$ALDANTE_PRIVATE"
: "${ALDANTE_FINANCE:?Indicar el ID confirmado de Finanzas}"
: "${ALDANTE_DATA:?Indicar el ID confirmado de Datos}"
node scripts/aldante-bootstrap.cjs inventory "$ALDANTE_FINANCE" "$ALDANTE_DATA" > "$ALDANTE_PRIVATE/bootstrap.inventory.json"
node scripts/aldante-bootstrap.cjs plan "$ALDANTE_PRIVATE/bootstrap.inventory.json" > "$ALDANTE_PRIVATE/bootstrap.plan.json"
node scripts/aldante-bootstrap.cjs review "$ALDANTE_PRIVATE/bootstrap.plan.json"
```

Revisar colisiones antes de firmar. El inventario contrasta proyecto y número, APIs, cuentas de servicio y contenedores de secretos. El plan exacto habilita únicamente las APIs declaradas y crea cuentas de servicio y contenedores vacíos. Ante un conflicto detiene la ejecución. La herramienta firma por fuera del repositorio mediante el flujo Ed25519 existente; solo ejecuta una firma válida sobre ese plan. Tras consentimiento independiente para aprovisionar:

```sh
node scripts/aldante-bootstrap.cjs apply "$ALDANTE_PRIVATE/bootstrap.plan.json" \
  "$ALDANTE_PRIVATE/bootstrap.approval.json" "$ALDANTE_PRIVATE/owner-public.pem"
```

Si la operación se interrumpe, inspeccionar el estado y reusar el mismo plan y la autorización mientras esté vigente. Una creación ya verificada se omite. No reintentar automáticamente ni renombrar recursos para superar una colisión. Aprobaciones nuevas llevan el mismo alcance solo si el plan sigue aplicable. El bootstrap no concede IAM, carga secretos, crea bases, publica o abre servicios.

**Segundo bloque, con autorización de aprovisionamiento aparte.** Completar el inventario completo con los comandos de solo lectura de [PR #88](COMMERCIAL_ALDANTE_OPERATIONS.md). Confirmar Firebase en ambos proyectos, modo nativo y ubicaciones de Firestore, bucket de Datos y un sitio Hosting propio. Registrar App IDs, dominios autorizados, Email/Password y App Check. Revisar reglas e índices de cada base, Storage cerrado y compatibilidad con el Planner. Estos recursos, Hosting, Auth, App Check, IAM, alertas y Scheduler se configuran de forma explícita fuera del executor de bootstrap. Para rollback, pausar jobs, quitar accesos temporales y conservar datos. No borrar bases, buckets, cuentas o secretos ni deshabilitar APIs compartidas.

Completar el manifiesto con metadatos confirmados de esos recursos y las versiones numéricas de Secret Manager, conforme a la ficha de [PR #88](COMMERCIAL_ALDANTE_OPERATIONS.md). Añadir a `transport` el App ID Web de Datos (`dataAppId`) y la huella SHA-256 SPKI de la clave pública Ed25519 del publicador (`signingKeyHash`). Para calcular esta última sin leer una clave privada:

```sh
node -e 'const {keyHash}=require("./commercial/live/individual-host.cjs"); console.log(keyHash(require("node:fs").readFileSync(process.argv[1],"utf8")))' "$ALDANTE_PRIVATE/entitlement-public.pem"
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_PRIVATE/manifest.json"
```

## 2. Artefactos, identidades y accesos

Construir primero el candidato cerrado. Responde 503, carece de secretos y no llama a servicios externos.

```sh
out="$(mktemp -d)"
node scripts/build-aldante-live.cjs --out "$out/closed"
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_PRIVATE/manifest.json" --role receiver
```

Para cada rol se revisa el contexto exacto y se firma una autorización de runtime con vigencia explícita de hasta 30 días. La firma expirada también detiene instancias calientes. Esta autorización no activa órdenes ni admisiones. Preparar `<rol>.bundle.json` privado con `role`, `manifest`, `approval`, `trustedKey` (clave pública del propietario elegida por el operador) y `publicKey` (clave pública de derechos cuya huella está aprobada). Revisar los bytes de cada artefacto antes de autorizar su despliegue. El paquete incorpora las referencias y permisos previstos, sin incorporar valores de secretos.

```sh
: "${ALDANTE_ROLE:?Indicar el rol autorizado}"
node scripts/build-aldante-live.cjs --out "$out/$ALDANTE_ROLE" \
  --authorized-bundle "$ALDANTE_PRIVATE/$ALDANTE_ROLE.bundle.json"
```

| Rol | Entry point | Secret Manager |
| --- | --- | --- |
| user | `aldanteBillingLiveV1` | Customer, Checkout y lectura distintos |
| webhook | `aldanteBillingLiveWebhookV1` | firma Stripe y lectura |
| worker | `aldanteCommercialReconcileV1` | lectura |
| publisher | `aldanteEntitlementPublisherV1` | clave Ed25519 de derechos |
| receiver | `aldanteEntitlementReceiverV1` | ninguno |

Solo tras **consentimiento de despliegue** sobre un artefacto revisado: usar el entry point de la tabla, proyecto de Finanzas (receptor en Datos) y cuenta del manifiesto. Preparar el builder e IAM de deploy antes, con permisos limitados al repositorio y fuentes correspondientes. No inferir autorizaciones de un deploy exitoso.

```sh
: "${ALDANTE_ENTRY:?Entry point aprobado}"
: "${ALDANTE_PROJECT:?Proyecto exacto del rol}"
: "${ALDANTE_RUNTIME_SA:?Cuenta de servicio aprobada}"
gcloud functions deploy "$ALDANTE_ENTRY" --gen2 --region=us-central1 --runtime=nodejs22 \
  --entry-point="$ALDANTE_ENTRY" --source="$out/$ALDANTE_ROLE" --trigger-http \
  --service-account="$ALDANTE_RUNTIME_SA" --no-allow-unauthenticated --project="$ALDANTE_PROJECT"
```

El host comprueba proyecto, número y cuenta mediante metadata de Google. Usa ADC del runtime para leer solo versiones fijadas y obtiene ID tokens OIDC sin claves JSON. El receptor verifica criptográficamente el token y la proyección sobre su propia base de Datos. Worker y publicador esperan OIDC de Scheduler; conservar invocación privada. Para habilitar el navegador y Stripe, aprobar aparte el ingreso de user y webhook con sus guardas Auth/App Check o firma Stripe. Para habilitar el enlace de identidades desde navegador en el receptor, la ruta `/identity` usa pruebas de ambas sesiones; cualquier acceso HTTP a la raíz sigue sujeto a OIDC y firma. La exposición IAM del receptor y su aceptación requieren revisión explícita.

Crear dos jobs de Scheduler únicamente tras verificar URL, cuenta emisora y audiencias efectivas: POST al worker y al publicador, OIDC de la cuenta Scheduler nombrada en el bootstrap, audiencia exacta de cada URL. Mantener pausados hasta su autorización independiente y verificar métricas agregadas `aldante-commercial-job`: pendientes, casos en revisión y retrasos. Alertar cuando aumenten casos en revisión o se acumulen eventos y entregas vencidas. Probar recepción del aviso antes de la apertura. No registrar cuerpos, tokens o datos de clientes.

## 3. Vinculación y aceptación

La ruta autenticada `/identity` se prepara en user y receiver. Dentro de cinco minutos tras autenticar nuevamente ambas sesiones, el cliente envía al mismo origen autorizado ambas pruebas de Auth y App Check. El servidor verifica revocación, proyecto, correo verificado coincidente y aplicación. Deriva el UID y binding de esas pruebas; no usa UIDs aportados por el formulario. Cada rol escribe solo su propio lado con referencias recíprocas. Repetir el mismo vínculo completa una interrupción si faltó un lado. Un vínculo conflictivo o revocado queda en revisión. Para revocar, registrar primero el tombstone en Datos y después en Finanzas; Datos deja de acreditar la proyección y conserva derechos históricos independientes.

El host incluye este contrato. Quedan pendientes la integración de la doble sesión en el cliente, la inspección de IAM efectivo para las lecturas Auth cruzadas y la aceptación con dos cuentas. Las lecturas para verificar revocación de Auth en el otro proyecto requieren permisos específicos, sin acceso a Firestore ajeno. Confirmar aislamiento, enlace repetido, pruebas con cuenta equivocada y retirada. No reutilizar las cuentas históricas.

En Stripe Endive, el SDK fijado admite exigir dirección de facturación. La lista de países de Checkout corresponde al envío, y no se ha acreditado una restricción de país de facturación antes del cobro. La consulta directa de las referencias de Stripe devolvió HTTP 403 en este entorno. Mantener la comprobación previa en la cuenta y el país canónico posterior. Confirmar con el propietario una admisión proporcionada sin usar IP, idioma o MXN como prueba fiscal. Para pagos fuera de alcance: conservar referencia, avisar de revisión, abrir un caso de soporte con responsable y plazo aprobado, conciliar efecto y resolver con el cliente; no repetir el cobro ni ordenar un reembolso automático. No abrir hasta verificar este circuito. [Stripe Checkout Create API](https://docs.stripe.com/api/checkout/sessions/create)

Usar el recorrido de [aceptación de PR #88](COMMERCIAL_ALDANTE_OPERATIONS.md#aceptación-privada-y-costes) con dos cuentas nuevas, primero con proveedores simulados. Cualquier ensayo externo Sandbox o cargo Live requiere autorización independiente, modo y catálogo reales, sin reutilizar FIN-02, REN-01 o FIRST-01. Verificar registro, correo y acceso; primera compra, extensión y vencimiento; duplicados y respuestas perdidas; webhook, derechos, alertas y cierre. Para cerrar, desactivar nuevas órdenes, retirar creación de Checkout y verificar las sesiones emitidas por separado. Mantener conciliación y derechos pagados según el alcance autorizado.

## 4. CFDI y cinco borradores

El exportador arroja importes observados y huellas del pago y anotación para la corrección. El escritor usa autorización de un solo cambio, compara las huellas, indexa el UUID y guarda un recibo con antes y después. Un CFDI individual no puede asociarse a otro pago; uno global exige un grupo exacto confirmado. No guarda e.firma, CSD, contraseñas ni emite CFDI. El XML queda bajo custodia privada. La tasa, base, comisiones y efectos de devoluciones se anotan solo con evidencia.

```sh
node scripts/aldante-fiscal.cjs review export "$ALDANTE_PRIVATE/manifest.json" "$ALDANTE_PRIVATE/export-range.json"
node scripts/aldante-fiscal.cjs review annotation "$ALDANTE_PRIVATE/manifest.json" "$ALDANTE_PRIVATE/annotation.json"
```

Con credenciales ADC del operador aprobado, autorización firmada exacta e instalación `npm ci --prefix remote --ignore-scripts`, los comandos posteriores son:

```sh
node scripts/aldante-fiscal.cjs authorized export "$ALDANTE_PRIVATE/manifest.json" \
 "$ALDANTE_PRIVATE/export-range.json" "$ALDANTE_PRIVATE/export.approval.json" \
 "$ALDANTE_PRIVATE/owner-public.pem" "$ALDANTE_PRIVATE/fiscal-export.json"
node scripts/aldante-fiscal.cjs authorized annotation "$ALDANTE_PRIVATE/manifest.json" \
 "$ALDANTE_PRIVATE/annotation.json" "$ALDANTE_PRIVATE/annotation.approval.json" "$ALDANTE_PRIVATE/owner-public.pem"
```

El rango sigue el contrato de PR #88. La anotación contiene `operation`, `paymentHash`, `previousHash`, `kind` (`associate` o `correct`) y `annotation` con `evidenceHash` y campos opcionales `tax:{base,tax}`, `feeMinor`, `cfdi:{uuid,kind,group}`. Grupo nulo para individual y hash confirmado para global. Una corrección conserva el recibo original. Confirmar en SAT el tratamiento antes de emitir o corregir un CFDI; guardar XML y UUID fuera del repositorio.

Generar los cinco HTML en una carpeta privada nueva, usando la ficha exacta de cinco campos de la revisión anterior (`responsible`, `address`, `supportEmail`, `privacyEmail`, `fiscalDisclosure`):

```sh
node scripts/review-aldante-individual-legal.cjs --private-data "$ALDANTE_PRIVATE/legal-data.json" \
 --out "$ALDANTE_PRIVATE/individual-html-review"
```

La revisión incluye hashes y tamaños por HTML. Es exclusivamente privada. La barrera histórica v3 no autoriza estos documentos; todavía hace falta una publicación comercial explícita con aprobación de sus bytes públicos exactos. Aprobar privacidad, identidad, contacto, IVA/CFDI, devoluciones parciales, disputas, terminación y atención por pagos fuera de alcance. No mostrar en Git información personal. Para correo usar la [guía Firebase de PR #88](COMMERCIAL_ALDANTE_OPERATIONS.md#firebase-auth-remitente-y-aceptación-de-correo) y repetir solo lo afectado al cambiar proyecto o remitente.

## Validación focalizada

Instalar locks desde el commit revisado y repetir en Node 22 y 24:

```sh
npm ci --ignore-scripts
npm ci --prefix remote --ignore-scripts
node --test tests/aldante-*.test.cjs tests/billing*.test.cjs tests/financial*.test.cjs tests/auth-*.test.cjs tests/private-beta.test.cjs tests/subscription-stability.test.cjs
npm run check
npm run check:auth
```

Para el nuevo caso en Firestore, usar el [emulador limpio y comando de PR #88](COMMERCIAL_ALDANTE_OPERATIONS.md#verificación-de-esta-entrega) con el mismo filtro `individual fiscal ledger`; ahora también verifica escritura idempotente del UUID en transacciones concurrentes. No usar respaldos de FIRST-01. La fecha de lanzamiento del 1 de enero de 2027 está condicionada a la aceptación, confirmaciones legales y fiscales, claves y permisos efectivos, publicación aprobada de documentos y autorización independiente de apertura.
