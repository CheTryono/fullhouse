# Aldante · ejecutor privado FIRST-01

## Evidencia recibida y alcance

El propietario confirmó el merge de PR #81 en
`636b8b5ebf03f81275dff5a3417ef92d40b1b538` y el 6/6 del emulador con Node
22.23.5 y salida 0. También comunicó la preparación del Sandbox independiente
FIRST-01 con Endive, producto y precio fijo `one_time` activo de **99 MXN
inclusivos**, Customer sintético vinculado por `aldante_binding`, sin email
ni Test Clock, tres credenciales restringidas verificadas y 44/44 lecturas.
Inventario comunicado: cero suscripciones, schedules, facturas, Invoice
Payments, intents, cargos, reembolsos, disputas, Checkout Sessions y Test
Clocks. Los identificadores exactos se anclaron por huella. El recibo del
propietario se conserva en
`$HOME/aldante-first01-private/preparation/receipt.local.json`.
Codex no consultó ese archivo, las credenciales ni la API Stripe. FIN-02 y REN-01
siguen retirados.

## Contrato Endive comprobado

Stripe 23.3.0 está fijado a `2026-11-18.endive`. Crear Checkout con
`allowed_payment_method_types:['card']`. En respuesta, `payment_method_types`
debe acreditar tarjeta exclusivamente. `allowed_payment_method_types` puede
ser nulo o ausente, pero, si aparece, también debe acreditar solo tarjeta.
Un `cs_test_…` se admite exclusivamente en Sandbox y un `cs_live_…` en el
adaptador Live. La presencia del prefijo no sustituye `livemode`, cuenta,
Customer, importe, referencia y metadata.

Mantener `consent_collection.terms_of_service='required'` al crear y verificar la
configuración en el objeto resultante. Al conciliar pago, exigir
`consent.terms_of_service='accepted'`. Antes de operar, inspeccionar en
Dashboard del Sandbox exacto la URL pública de Términos del negocio y
confirmar que coincide con la versión privada aprobada para el ensayo.
Si falta la URL, si no se puede aprobar su publicación o Stripe rechaza
el consentimiento, detenerse. El SDK no demuestra qué URL está configurada.
La consulta web a la documentación oficial falló desde este entorno (HTTP
000, código 56). Los campos comprobados proceden del SDK, además de las
pruebas con fixtures, y el comportamiento real sigue pendiente.
[Crear Checkout](https://docs.stripe.com/api/checkout/sessions/create?api-version=2026-11-18.endive) ·
[Objeto Checkout](https://docs.stripe.com/api/checkout/sessions/object?api-version=2026-11-18.endive)

## Período inicial propuesto

Usar fechas exactas aprobadas de un **mes civil en Ciudad de México**. El
período comienza en el instante de apertura firmado y vence a la misma hora
local del mes siguiente, ajustando al último día del mes cuando corresponda.
El acceso solo se acredita después del pago canónico y vence en la fecha
firmada. `checkoutUntilMs` está entre 31 minutos y 24 horas desde el inicio.
Stripe recibe una expiración exacta y la apertura requiere al menos 31 minutos
restantes. Un pago fuera de ventana se mantiene para intervención por el
operador, sin conceder automáticamente acceso, ampliar el período ni devolver
el pago. Esta es una propuesta para **el ensayo**, sujeta a aprobación del
propietario. No fija la política comercial.

El Customer preparado carece de Test Clock y se conserva el mismo. Propuesta de
observación: 24–48 horas reales tras el pago, sin nueva operación ni worker.
Capturar el inventario inmediatamente después del único pago y al final.
La comprobación estructural exige cero suscripciones y schedules y una sola
cadena sesión/factura/intent/cargo. La observación corta complementa ese
inventario y no reproduce un mes en Stripe. Fechas de caducidad de las pruebas
locales son simuladas. El ejecutor usa el reloj real para las autorizaciones
y la marca de pago de Stripe para validar su ventana.

## Cloud Shell · orden operativo

### 1. Verificar commit y preparar custodia

Verificar el commit exacto publicado en PR #82 y un árbol limpio.
Usar Node 22.23.5 y el JAR de Firestore 1.22.0. Estas herramientas no necesitan
credenciales de producción.

```sh
npm ci --prefix remote --engine-strict --ignore-scripts
npm ci --prefix billing --ignore-scripts
umask 077
private="$HOME/aldante-first01-private"
chmod 700 "$private"
chmod 600 "$private/preparation/receipt.local.json"
```

En `manifest.local.json`, fuera de Git con permisos 0600, introducir la
transcripción propia de alcance aprobado. Las únicas propiedades son:

- `format: "aldante-first01-private-v1"`, `apiVersion: "2026-11-18.endive"`,
  `inventoryChecks: 44`, `restrictedKeysVerified: 3`, y
  `preparationSha256` obtenido con
  `sha256sum "$private/preparation/receipt.local.json"`.
- `preparedInventory` con `subscriptions`, `schedules`, `invoices`,
  `invoicePayments`, `intents`, `charges`, `refunds`, `disputes`, `sessions`
  y `testClocks` todos a cero.
- `accountId`, `productId`, `oneTimePriceId`, `customerId`, `uid`,
  `preparedBinding`, `operationId` (UUID sintético estable), y
  `origin` HTTPS sintético. La huella de los cuatro IDs debe coincidir con
  la del alcance reportado. Usar el UID y la vinculación de la preparación.
  El ejecutor exige que `aldante_binding` corresponda al UID y proyecto lógico
  `demo-aldante-first01`. Si la preparación usó otra derivación, detenerse,
  conservar el Customer y conciliar el alcance. No modificar metadata para
  superar el control.
- `termsURL`, `termsHash` de los bytes exactos aprobados y
  `dashboardTermsConfirmed: true` solo después de comprobar Dashboard.
  URL HTTPS del mismo origen. Mantener el contenido legal fuera del repo.
- `fromMs`, `untilMs`, `checkoutUntilMs` con milisegundos Unix exactos,
  según la propuesta de período aprobada.

El recibo original es opaco para el ejecutor, salvo que debe ser un objeto
JSON. Se ata por SHA-256, se valida la transcripción y se contrastan de nuevo
cuenta, catálogo, Customer, binding e inventario por lecturas. Esta comprobación
no reconstruye las 44 consultas históricas ni certifica la URL de Dashboard.

Usar un firmante Ed25519 **local e independiente** reservado para este ensayo.
Si se autoriza generar uno sin reutilizar el operador de otros ensayos, hacerlo
solo en el directorio privado. No sobrescribir archivos.

```sh
test ! -e "$private/signer.private.pem" &&
test ! -e "$private/signer.public.pem" &&
openssl genpkey -algorithm ED25519 -out "$private/signer.private.pem" &&
openssl pkey -in "$private/signer.private.pem" -pubout -out "$private/signer.public.pem"
node scripts/aldante-first01.cjs plan "$private"
```

Revisar período y huella, y fijar `plan_hash` al valor exacto mostrado. El
firmante aprueba cada fase local por separado durante diez minutos. El programa
no genera firmas al diagnosticar ni cambia manifiesto o plan. No usar
`set -x` ni pasar claves por argumentos o variables exportadas.

### 2. Emulador y preflight de solo lectura

En una terminal desde la raíz de la PR, copiar reglas e índices a configuración
temporal. Mantener el mismo emulador durante todo el ensayo. Si se requiere
reiniciarlo limpiamente, importar su exportación **original**. Si se perdió
el estado del emulador tras una escritura posible, detenerse y preservar el
marcador de disco. No reinicializar para abrir otro Checkout.

```sh
cfg="$(mktemp -d)"
cp commercial/live/firestore.rules commercial/live/firestore.indexes.json "$cfg/"
cat > "$cfg/firebase.json" <<'JSON'
{"firestore":{"rules":"firestore.rules","indexes":"firestore.indexes.json"},"emulators":{"firestore":{"host":"127.0.0.1","port":8080},"ui":{"enabled":false},"singleProjectMode":true}}
JSON
firebase emulators:start --only firestore --project demo-aldante-first01 \
  --config "$cfg/firebase.json" --export-on-exit "$private/firestore"
```

En otra terminal, desde el mismo checkout y solo con autorización para las
lecturas autenticadas:

```sh
private="$HOME/aldante-first01-private"
plan_hash=HUELLA_COMPLETA_APROBADA
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
unset GOOGLE_APPLICATION_CREDENTIALS FIREBASE_CONFIG GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT GCP_PROJECT
read -rs -p 'Clave restringida de inventario (Sandbox): ' first_read </dev/tty
printf '\n'
printf '%s\n' "$first_read" | node scripts/aldante-first01.cjs diagnose "$private" "$plan_hash"
unset first_read
```

Esperar `empty-verified`. Este paso no escribe en Stripe ni Firestore. La
clave de inventario necesita lecturas de cuenta, Customers, productos, precios,
sesiones, suscripciones, schedules, facturas, Invoice Payments, intents,
cargos, reembolsos, disputas y Test Clocks. La clave Checkout necesita la
creación de sesión y sus lecturas previas de cuenta, Customer, catálogo y
suscripción. Si un permiso no permite completar el inventario, detenerse y
revisar el alcance exacto. No usar clave estándar.

### 3. Abrir una vez y recuperar

Tras **autorización de apertura** independiente, firmar e introducir las
dos claves en este orden. El marcador `checkout-attempt.local.json` se
crea antes del POST, además de la reserva Firestore. Un resultado incierto
se recupera por el ID original aunque se reinicie Node.

```sh
node scripts/aldante-first01.cjs sign "$private" "$plan_hash" open
read -rs -p 'Clave restringida de inventario: ' first_read </dev/tty
printf '\n'
read -rs -p 'Clave restringida de Checkout: ' first_checkout </dev/tty
printf '\n'
printf '%s\n' "$first_read" "$first_checkout" |
  node scripts/aldante-first01.cjs open "$private" "$plan_hash"
unset first_read first_checkout
```

Consultar el recibo privado `open.*.receipt.local.json`. Abrir la URL en un
navegador privado autorizado. El programa no imprime la URL. Realizar solo
el único pago sintético autorizado y verificar términos visibles. La compra
usa `mode:payment` y factura, sin conservar método ni crear suscripción o
recurrencia. Si falta acuse, usar `recover` con la clave de inventario por
stdin, igual que en diagnóstico. Puede recuperar una URL abierta o acreditar
la factura, Invoice Payment, PaymentIntent y cargo originales. Un inventario
ambiguo, un pago tardío o un estado de autenticación pendiente no autoriza
otro POST. Conservar recibos y marcador.

### 4. Aceptar localmente y retirar por separado

Tras el pago y la observación acordada, autorizar `accept` por separado.
Repite la conciliación de solo lectura para comprobar idempotencia, exige
inventario final exacto, comprueba Premium por el servicio real y registra
veto local, conservando la vigencia. Dos disparos repetidos de recuperación
tienen el mismo resultado. No se instala ni se valida un webhook externo en
FIRST-01. El veto del ensayo no expira una sesión abierta ni modifica Stripe.

```sh
node scripts/aldante-first01.cjs sign "$private" "$plan_hash" accept
read -rs -p 'Clave restringida de inventario: ' first_read </dev/tty
printf '\n'
printf '%s\n' "$first_read" | node scripts/aldante-first01.cjs accept "$private" "$plan_hash"
unset first_read
```

Tras autorización independiente de cierre:

```sh
node scripts/aldante-first01.cjs sign "$private" "$plan_hash" close
node scripts/aldante-first01.cjs close "$private" "$plan_hash"
```

El cierre solo escribe controles del emulador. Autorizar por separado en
Dashboard cualquier expiración de sesión pendiente y la retirada de las
tres credenciales temporales. Conciliar y preservar Customer, precio,
factura, intent, cargo y recibos. No eliminar recursos ni reutilizar
credenciales. Detener el emulador y conservar la exportación privada.
El candidato Live y sus dos Functions permanecen cerrados.

## Prueba reproducible sin Stripe

Desde el commit publicado, ejecutar la
[configuración de emulador de regresión](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local)
con `demo-aldante-live`, loopback y proveedores simulados. Se esperan **7/7**
pruebas. El nuevo caso ejecuta el runner real contra Firestore y simula pérdida
de respuesta, reinicio de Node, lectura ambigua, repetición canónica, veto y
cierre. Mantener esta prueba separada de FIRST-01 real.
