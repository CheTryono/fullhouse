# Aldante · aprovisionamiento y aceptación comercial privada

## Base y política

PR #87 se fusionó en `c8e4a8df88ba1003807f6c9a91a1146c156e1ba8`. Codex informó 206/206 por versión de Node para `556572ef7d1f7fc2683fe8367789468e8effb5e6`. El propietario informó 1/1 en el caso Firestore de ese commit, salida 0 y apagado ordenado. No se volvió a consultar el entorno. FIRST-01 permanece en observación hasta el 29 de diciembre de 2026 a las 17:18:40.281, hora de Ciudad de México; no usar su Customer, respaldos, órdenes ni autorizaciones. FIN-02 y REN-01 permanecen retirados.

Oferta elegida: México, 9900 unidades menores de MXN con impuestos incluidos, un mes civil a partir del pago acreditado y extensión anticipada desde la vigencia confirmada. Pago individual sin tarjeta guardada, suscripciones ni cargos recurrentes. El tratamiento fiscal definitivo, la clasificación, el CFDI y los textos legales siguen pendientes.

## Inventario y separación

| Área | Base acreditada | Preparación comercial pendiente |
| --- | --- | --- |
| Hosting y sesión | Hosting y correo Auth en `fullhouse-staging`, variantes cerradas del Planner | Identificar dominios definitivos y proyectos separados de Finanzas y Datos. Crear o confirmar Web App, Auth, Firebase App Check y configuración de dominio en cada ámbito. Aprobar el HTML exacto y la publicación. |
| Datos | Firestore y Storage de Staging con datos históricos protegidos | Base y bucket comerciales independientes en ubicación aprobada. Verificar IAM, reglas, prueba de UID y política de retención. Confirmar el mecanismo de identidad que vincula las sesiones de los dos proyectos. |
| Stripe | Ensayos Sandbox previos; propietario informó activación administrativa Live en su etapa anterior | Confirmar cuenta Live comercial, catálogo activo de pago único, 9900 MXN inclusive, Cards y URL exacta de términos. Usar recursos distintos de los ensayos. No se requieren precio recurrente ni Customer Portal para comprar un período. |
| Functions e identidades | Entrada empaquetada con dos Functions privadas, 503 y cero secretos | Preparar los cinco roles del manifiesto. La composición candidata enlaza Auth/App Check, Stripe, conciliación, receptor y trabajos HTTP OIDC. Los identificadores efectivos, URLs invocables y políticas IAM siguen por acreditar. |
| Secret Manager | Versiones históricas fuera del alcance | Referencias nuevas y numéricas para Customer, Checkout, lectura Stripe, secreto de firma del webhook y clave de publicación de derechos. Cada rol recibe solo sus referencias; no asignar acceso general a secretos del proyecto. |
| Transporte, scheduler y alertas | Firma de derechos probada en emulador, salida durable disponible | Receptor privado en Datos. Dos jobs con audiencia y rol exactos, alerta de retrasos y cola pendiente, rotación de firma y prueba de recuperación. Los endpoints del scheduler y transporte no se exportan por defecto. |

### Identidades mínimas para revisar antes de conceder permisos

- **user:** admite únicamente solicitudes con Firebase Auth y App Check. Acceso a transacciones financieras de órdenes y al conjunto de secretos Customer, Checkout y lectura. Stripe permite crear Customer con binding y crear Checkout único. La clave de lectura no escribe.
- **webhook:** solo secreto de firma y lectura Stripe. Verifica cuerpo y versión, y concilia recibos. El endpoint público para Stripe, si se autoriza, acepta únicamente eventos autenticados por firma.
- **worker:** invocable solo por el principal de Cloud Scheduler aprobado. Lee evidencia Stripe, actualiza recibos y entrega a revisión las discrepancias. No necesita la clave de Checkout o la de firma de derechos.
- **publisher:** otro endpoint privado de Scheduler. Lee libro, vínculo y salida, firma la proyección y actualiza su acuse. Obtiene un ID token de Google para la audiencia exacta del receptor; el receptor valida emisor, audiencia y sujeto numérico. Solo este principal recibe invocación en Datos. Sin derechos de escritura en Firestore de Datos.
- **receiver:** en Datos, lee vínculos y verifica y escribe proyecciones. Solo tiene clave pública. No necesita secretos Stripe ni acceso a Finanzas.
- **exportador fiscal:** no se expone por HTTP. Identidad operativa separada de solo lectura; requiere firma de rango, identidad y release. Confirmar el alcance efectivo de IAM: los permisos de Firestore no se limitan por colección mediante una lista de nombres en el programa. Si se necesita aislamiento a ese nivel, utilizar bases o servicios separados y verificarlo antes de conceder acceso. Mantener Storage acotado al bucket específico.

Separar la cuenta de Scheduler de las cuentas runtime y del publicador OIDC. En una revisión posterior, verificar IDs numéricos con metadatos de service account, y audiencia con la URL efectiva. Las bibliotecas de Google del runtime deben comprobar criptográficamente el token con `OAuth2Client.verifyIdToken({idToken,audience})`. Para emisión, usar identidad de la instancia y `GoogleAuth.getIdTokenClient(audience)`, con el token del cliente para ese destino. No introducir claves JSON de cuentas de servicio.

## Cloud Shell · preflight local y consultas posteriores

Desde el commit exacto de la PR, preparar un JSON privado con permisos 600 fuera del repositorio. Usar exclusivamente valores confirmados, sin copiar secretos o datos personales. El inspector lee solo el archivo indicado y no abre red:

```sh
umask 077
export ALDANTE_MANIFEST="$HOME/aldante-commercial-private/manifest.json"
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_MANIFEST"
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_MANIFEST" --role worker
```

Campos exactos del JSON (el orden de serialización se conserva para la huella del manifiesto):

- `version:1`; `financial` con `mode:"live"`, `model:"individual-mx-v1"`, `projectId`, `appId`, `origin` HTTPS, `accountId`, `productId` y `oneTimePriceId`. Proyectos propios, separados de Staging.
- `dataProject`, `releaseHash` y `legalHash` exactos. `fiscalMode:"pending"` mientras no se apruebe el procedimiento fiscal. `manual-sat` requiere decisión documentada; seleccionarlo no valida IVA ni autoriza una compra.
- `accounts` con `user`, `webhook`, `worker`, `publisher`, `receiver`. Cada valor es `aldante-<rol>@<proyecto>.iam.gserviceaccount.com`, con receptor en Datos.
- `secretVersions` con `customer`, `checkout`, `read`, `webhook`, `entitlement`. Usar referencias `projects/<finanzas>/secrets/ALDANTE_<ROL_EN_MAYÚSCULAS>/versions/<número>`. El host debe comprobar en Secret Manager la versión efectiva antes de armar el rol.
- `transport` con `audience` del receptor, `schedulerAudience` del worker y `publisherJobAudience` del publicador, tres URL HTTPS distintas; `publisherSubject` y `schedulerSubject` numéricos y distintos.
- `controls` con `deployment`, `secrets`, `payments`, `admissions`, `transport`, `scheduler` todos en `false`.

El resultado local verifica forma, identidad y huellas del candidato. Antes de cualquier firma, contrastar valores con metadatos autorizados. Solo después de autorización de lectura del propietario, ejecutar consultas agrupadas, sin consultar valores de Secret Manager:

```sh
set -eu
: "${ALDANTE_MANIFEST:?Definir ficha privada}"
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_MANIFEST"
fin="$(jq -er '.financial.projectId' "$ALDANTE_MANIFEST")"
dat="$(jq -er '.dataProject' "$ALDANTE_MANIFEST")"
for project in "$fin" "$dat"; do
  gcloud projects describe "$project" --format='table(projectId,projectNumber,lifecycleState)'
  gcloud services list --enabled --project="$project" --format='value(config.name)'
  gcloud firestore databases list --project="$project"
  gcloud functions list --gen2 --project="$project"
done
jq -er '.accounts[]' "$ALDANTE_MANIFEST" | while IFS= read -r service; do
  project="${service#*@}"; project="${project%.iam.gserviceaccount.com}"
  gcloud iam service-accounts describe "$service" --project="$project" --format='table(email,uniqueId,disabled)'
done
jq -er '.secretVersions[]' "$ALDANTE_MANIFEST" | while IFS= read -r ref; do
  secret="$(printf '%s' "$ref" | cut -d/ -f4)"
  version="${ref##*/}"
  gcloud secrets versions describe "$version" --secret="$secret" --project="$fin" --format='table(name,state)'
done
gcloud storage buckets list --project="$dat"
gcloud scheduler jobs list --location=us-central1 --project="$fin"
```

Para cada recurso previsto, clasificar `ausente`, `existe y coincide` o `discrepancia`. Una denegación o campo incierto detiene la fase correspondiente. Preparar cambios de IAM por recurso con permisos comprobados y reversión correspondiente, sin reutilizar las asignaciones históricas. La PR separa la composición candidata del entrypoint empaquetado. Todavía se necesita un host aprobado que suministre credenciales, prueba de identidad y autorización firmada por rol, más el registro explícito de endpoints; no utilizar esta guía como script de despliegue.

## México y registro fiscal

Durante la aceptación privada, identificar al comprador mediante cuenta autenticada y confirmar país de facturación por un procedimiento autorizado. Guardar en `billingMarket` bajo el binding solo país MX, hash de evidencia, fecha de comprobación y vencimiento. No usar idioma, IP o moneda como prueba de residencia, ni guardar domicilio, declaración fiscal o correo en esta evidencia. Stripe requiere dirección de facturación en Checkout y el conciliador verifica el país en la sesión canónica. Stripe puede llegar a aceptar un pago antes de que Aldante observe una dirección distinta. En ese caso se bloquea la acreditación, se conserva el pago y el incidente queda en revisión sin otro POST o devolución automática. Antes de apertura, aprobar un mecanismo de admisión proporcionado y comprobar este escenario con Stripe; no afirmar bloqueo del cargo por país solo por configurar Checkout.

El registro financiero privado conserva fecha, MXN bruto, referencias, devoluciones y país reducido a MX o revisión. Base, impuestos y comisiones permanecen nulos si no hay evidencia verificada. La anotación separada puede asociar un CFDI individual o global y valores acreditados; la exportación no calcula una tasa ni emite comprobantes. Los importes, clasificaciones y datos requeridos por SAT los confirma el propietario con su asesoría fiscal.

Para revisar el alcance de una página de exportación antes de solicitar el consentimiento firmado, preparar un JSON privado con `fromMs`, `untilMs` (exclusivo, máximo 32 días), `limit` (1–100) y `after:null` en la primera página. Luego:

```sh
node scripts/inspect-aldante-individual.cjs --manifest "$ALDANTE_MANIFEST" --fiscal-range "$HOME/aldante-commercial-private/fiscal-range.json"
```

El exportador autenticado `exportFiscalRegister` usa credenciales administrativas de solo lectura y una autorización Ed25519 exacta. Guardar el resultado de forma privada. Para facturación manual, conciliar el bruto, las comisiones acreditadas y devoluciones con Stripe; definir con el propietario qué casos son individuales o globales; capturar el comprobante en el servicio gratuito de facturación del SAT si es aplicable; conservar XML y UUID, y asociar únicamente el UUID y tipo al registro privado. No se exige un PAC para este procedimiento. Un recibo de Stripe no acredita un CFDI. El propietario define datos requeridos, plazos, correcciones, periodicidad y custodia. [Servicio de facturación del SAT](https://www.sat.gob.mx/minisitio/Factura/)

## Firebase Auth, remitente y aceptación de correo

En el proyecto autorizado, abrir Firebase Console → Authentication → Sign-in method y revisar Email/Password; en Settings → Authorized domains comparar los hosts exactos. En Authentication → Templates abrir verificación y restablecimiento, revisar idioma español, nombre visible aprobado, remitente, Reply-To y URL del controlador que la consola permite. Mantener el controlador nativo mientras no se apruebe uno alternativo. Usar el correo integrado para la primera aceptación si sus campos satisfacen el alcance; el proveedor no permite siempre editar asunto y cuerpo. La mejora de PR #86 sigue disponible.

Si se propone dominio personalizado, primero confirmar la capacidad del plan y del proveedor; para remitente propio verificar dominio y publicar exactamente los registros SPF/DKIM solicitados por el proveedor y una política DMARC aprobada. No añadir otro registro SPF independiente. Consultar `dig +short TXT "$ALDANTE_MAIL_DOMAIN"`, `dig +short TXT "_dmarc.$ALDANTE_MAIL_DOMAIN"` y `dig +short TXT "$ALDANTE_DKIM_SELECTOR._domainkey.$ALDANTE_MAIL_DOMAIN"` solo con valores aprobados. Confirmar alineación y resultados en `Authentication-Results` del mensaje recibido. Las pruebas con correo integrado no prueban un dominio propio. Usar dos buzones sintéticos bajo control del propietario de proveedores distintos, revisar bandeja y spam, nombre, autenticación disponible, URL y verificación/regreso a Aldante. Documentar solo resultados sin direcciones, códigos ni enlaces. Una solicitud aceptada no acredita entrega. [Firebase Auth y acciones de correo](https://firebase.google.com/docs/auth/custom-email-handler)

## Cinco textos que debe revisar el propietario

| Documento | Texto pendiente de aprobar |
| --- | --- |
| Términos | Identidad y mercado mexicano; servicio, precio final, vigencia y extensión. |
| Privacidad | Finalidades, categorías, conservación, proveedores, transferencias y canal ARCO. |
| Suscripciones | Titular como condiciones de pago individual; indicar que no hay renovación, tarjeta guardada ni cargos futuros. |
| Reembolsos | Alcance del procedimiento, revisión de incidencias, disputas y terminación sin inventar plazos o efectos económicos. |
| Ayuda y soporte | Contacto, atención de comprobantes y CFDI, solicitudes de privacidad y procedimiento de escalamiento. |

Usar la barrera histórica de aprobación de HTML exactos. No subir nombre legal, domicilio u otros datos privados a Git. Los borradores y el consentimiento anterior no autorizan estos textos Live.

## Aceptación privada y costes

1. Confirmar identidades, ubicación, APIs, permisos y manifiesto cerrado. Autorizar por separado recursos, accesos y despliegue de un candidato cerrado. Registrar 503 y ausencia de secretos por defecto.
2. Aprobar el manifiesto de aceptación, versiones de secretos, política individual y términos exactos. Habilitar únicamente las dos cuentas sintéticas nuevas. Verificar correo, Auth, App Check y aislamiento antes de Stripe.
3. Aceptar primero en Sandbox independiente con catálogo equivalente, sin reutilizar ensayos. La composición comercial valida Live deliberadamente; Sandbox requiere una aceptación aislada explícita, sin falsificar modo o usar claves de prueba como Live. Un pago Live requiere aprobación específica de cargo, importe, cuenta, ventana, fiscalidad y efectos. No se ejecuta dentro de esta PR.
4. Verificar compra, factura canónica y webhook, consulta tras retorno, pérdida de respuesta con el mismo ID y derechos en Datos. Confirmar extensión anticipada, una compra tras vencimiento y lectura tras expirar. Probar OIDC, replay, revocación y retraso de transporte. Para cada punto, registrar recuentos, resultado esperado y evidencia sanitizada.
5. Probar alerta de cola pendiente y fallos antes de abrir. Si un job no entrega, conservar el trabajo, verificar la revisión actual y retomar la conciliación; no crear una nueva sesión. Detener nuevas compras con el control de política y retirar capacidad de crear sesiones. Inventariar las sesiones emitidas y obtener otro consentimiento para expirarlas si procede. Conservar derechos pagados, recibos y soporte. Apertura pública solo con autorización independiente.

Para presupuestar 20 usuarios y 20 pagos mensuales, estimar consumo de **cada proyecto**. Dos jobs cada cinco minutos equivalen a 17.280 invocaciones al mes de 30 días. A modo de planificación, con 100.000 lecturas y 20.000 escrituras combinadas al mes, 2 GB de fotos y 5 GB de salida, aplicar las tarifas de la región y cotizar Cloud Run/Functions, Firestore, Storage, Secret Manager, Scheduler y logs sin contar créditos gratuitos. Con tarifas ilustrativas de USD 0,06 por 100.000 lecturas, 0,18 por 100.000 escrituras, 0,026/GB-mes de Storage y 0,12/GB de salida, estos cuatro rubros sumarían **USD 0,75/mes** antes de Functions, Scheduler, secretos, logs e impuestos. Añadir dominio, correo si se contrata y las comisiones Stripe por 20 pagos de 99 MXN según el contrato vigente. No es una cotización; ubicación, retención de imágenes, frecuencia real, alertas y volumen de descargas pueden dominar. Activar presupuestos de aviso y revisar retención y tamaño de logs antes de abrir. [Precios de Firebase](https://firebase.google.com/pricing) · [Precios de Stripe México](https://stripe.com/mx/pricing)

## Verificación de esta entrega

Desde el commit exacto, con Node 22.23.5 y 24.22.1:

```sh
npm ci --ignore-scripts
npm ci --prefix remote --engine-strict --ignore-scripts
node --test tests/aldante-*.test.cjs tests/billing*.test.cjs tests/financial*.test.cjs tests/auth-*.test.cjs tests/private-beta.test.cjs tests/subscription-stability.test.cjs
npm run check
npm run check:auth
artifact="$(mktemp -d)"
node scripts/build-aldante-live.cjs --out "$artifact/functions"
node scripts/build-aldante-live-planner.cjs --out "$artifact/planner"
# Con Playwright y Chromium disponibles:
node tests/browser/aldante-live-closed.cjs "$artifact/planner"
```

Para el caso nuevo Firestore use el emulador en loopback y proyecto ficticio, nunca FIRST-01:

```sh
demo_cfg="$(mktemp -d)"
cp commercial/live/firestore.rules commercial/live/firestore.indexes.json "$demo_cfg/"
cat > "$demo_cfg/firebase.json" <<'JSON'
{"firestore":{"rules":"firestore.rules","indexes":"firestore.indexes.json"},"emulators":{"firestore":{"host":"127.0.0.1","port":8080},"ui":{"enabled":false},"singleProjectMode":true}}
JSON
firebase emulators:exec --only firestore --project demo-aldante-live \
 --config "$demo_cfg/firebase.json" \
 'node --test --test-name-pattern="individual fiscal ledger" tests/emulator/aldante-live-firestore.test.cjs'
```
