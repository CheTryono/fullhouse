# Aldante · recuperar el Checkout FIRST-01 rechazado por Endive

## Evidencia comunicada por el propietario

En Stripe 2026-11-18.endive con SDK 23.3.0, el POST de creación de Checkout
devolvió HTTP 400 de tipo `invalid_request_error`. El mensaje fue
`Invalid payment_method_options[card][setup_future_usage]: must be one of on_session or off_session`.
El Request ID se verifica por huella. La solicitud original contenía
`payment_method_options.card.setup_future_usage: 'none'`.

La inspección posterior comunicada por el propietario confirmó el Customer
original y cero sesiones, suscripciones, schedules, facturas, Invoice
Payments, PaymentIntents, cargos, reembolsos, disputas y relojes. Se conservan
el marcador de apertura, su firma consumida y la reserva pendiente del
emulador. No hay recibo de apertura, período Premium ni veto. Codex no accedió
a esos archivos ni consultó Stripe.

## Cambio de contrato

La compra única envía `mode:payment`, tarjeta exclusivamente, factura,
precio y consentimiento exactos. Envía
`saved_payment_method_options.payment_method_save:'disabled'`.
Omite `payment_method_options.card.setup_future_usage` y
`payment_intent_data.setup_future_usage` por completo en FIRST-01. No se
sustituye el valor rechazado por `on_session` u `off_session`. En
conciliación se comprueba que el intent carezca de uso futuro, que la tarjeta
del intent no esté adjunta a un Customer y que el Customer no tenga tarjetas
guardadas. Las lecturas adicionales requieren **Payment Methods Read** en
la credencial de inventario, junto con los permisos anteriores. La
credencial de creación conserva su responsabilidad separada. No habilitar
permisos automáticamente.

Los tipos del SDK y las regresiones locales son comprobaciones de contrato.
La compatibilidad externa del nuevo POST queda pendiente. El HTTP 400 real
acredita el rechazo anterior, incluso si los tipos aceptaban ese literal.

## Conservar el estado original

Trabajar desde el commit publicado de PR #83, con checkout limpio y Node
22.23.5. El directorio privado habitual debe conservar `manifest.local.json`,
los dos archivos de preparación, las claves locales del firmante,
`open.approval.local.json` y `checkout-attempt.local.json`. No regenerar
ninguno. Mantener el emulador de `demo-aldante-first01` en
`127.0.0.1:8080`, con su estado original. Si estaba detenido, importar **su
exportación original**. Si se perdió, detenerse. No reconstruir reservas ni
volver a ejecutar `open`.

Crear un archivo privado nuevo `repair-input.local.json` con permisos 0600.
Contenido:

- `originalCommit` es el commit exacto que generó el plan original
  (`6612870d3f8945b9d40854fbbc343481b99bf0f1` o
  `fe863c3ee1788488c6194a44cecbcfe8341daa3e`). El marcador y la firma deben
  validar contra ese plan reconstruido. Si no coinciden, detenerse.
- `evidence` contiene `status` igual a 400, `type` igual a
  `invalid_request_error`, `message` exacto, `requestId` original,
  `method` igual a `POST`, `path` igual a `/v1/checkout/sessions`,
  `apiVersion` igual a `2026-11-18.endive`, y `request` como objeto JSON de
  parámetros originales. Obtenerlos del registro original de Workbench
  autorizado y conservarlo aparte. Transcribir los tipos del payload antes
  de codificación de formulario, con sus booleanos, enteros y listas.
  Excluir cabeceras, credenciales y respuesta completa. La comparación es
  exacta y admite diferencias de orden de claves. En ausencia de evidencia
  verificable, tratar la operación como incierta.
- `window: null` conserva las fechas originales. Si vencieron, detenerse.
  Solo después de aprobación explícita de fechas alternativas, usar
  `window: { "fromMs": …, "untilMs": …, "checkoutUntilMs": … }` con números
  Unix en milisegundos. El nuevo plan muestra las fechas exactas y la firma
  nueva las vincula a la misma orden. No modificar las fechas del manifiesto
  original. El período sigue siendo el propuesto de un mes civil en
  Ciudad de México. La ventana de Checkout debe caber en 24 horas con al
  menos 31 minutos restantes.

La reparación verifica huellas, reserva, términos y autorización original
consumida antes de migrar. Marca el run con ambos hashes y conserva el
ámbito anterior. Reserva el intento nuevo en una transacción Firestore y
crea un marcador adicional de disco antes de cualquier POST. Solo cambia la
clave de idempotencia del proveedor a `<operación_original>_endive_card_v1`.
La referencia y metadata del pedido siguen siendo las originales. Si la
observación encuentra la sesión original, se recupera bajo el plan original.
Un timeout, 5xx, una respuesta perdida o una diferencia de inventario no
permiten otro intento corregido.

## Cloud Shell · acciones separadas

La [guía del ejecutor](COMMERCIAL_ALDANTE_FIRST01_EXECUTOR.md) cubre la
custodia privada, permisos, manifestación de términos y emulador. Desde la
raíz del checkout:

```sh
private="$HOME/aldante-first01-private"
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
unset GOOGLE_APPLICATION_CREDENTIALS FIREBASE_CONFIG GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT GCP_PROJECT
node scripts/aldante-first01.cjs repair-plan "$private"
```

Esta etapa es offline. Revisar la huella y las fechas. Usar
`plan_hash=HUELLA_COMPLETA_APROBADA`, sin sustituir el archivo original.
Preflight de lectura, solo tras comprobar Términos exactos en el Dashboard
y autorizar la constatación:

```sh
node scripts/aldante-first01.cjs sign "$private" "$plan_hash" terms
read -rs -p 'Clave restringida de inventario: ' first_read </dev/tty
printf '\n'
printf '%s\n' "$first_read" | node scripts/aldante-first01.cjs diagnose "$private" "$plan_hash"
unset first_read
```

Esperar `empty-verified`. Si se observó una sesión, usar
`recover-original "$private" "$original_plan_hash"` con la clave de
inventario por stdin. Preservar los recibos y no pedir autorización de
reparación para una sesión ya existente.

Después de la **autorización independiente del único intento corregido**,
con el documento original de apertura conservado y la constatación de
términos vigente:

```sh
node scripts/aldante-first01.cjs sign "$private" "$plan_hash" repair
read -rs -p 'Clave restringida de inventario: ' first_read </dev/tty
printf '\n'
read -rs -p 'Clave restringida de Checkout: ' first_checkout </dev/tty
printf '\n'
printf '%s\n' "$first_read" "$first_checkout" |
  node scripts/aldante-first01.cjs repair "$private" "$plan_hash"
unset first_read first_checkout
```

El recibo privado de `repair` guarda el resultado o la URL de sesión.
Si el resultado es incierto, conservar el marcador
`checkout-repair-attempt.local.json` y ejecutar únicamente
`recover "$private" "$plan_hash"` con la clave de inventario. No volver a
firmar ni repetir el POST. Diagnósticos públicos incluyen fase, categoría y
códigos permitidos, sin imprimir el cuerpo de Stripe ni el enlace privado.
Si recuperó una sesión original, usar `recover-original` con la huella
original. Si se migró el run, usar únicamente la nueva huella.

El pago sintético continúa necesitando autorización independiente. Cuando
corresponda, seguir `recover`, `accept` y `close` de la guía habitual con
el plan vigente. En un run migrado las firmas nuevas se guardan como
`repair-stage.*.approval.local.json`. Conservar todo el historial.
Live, FIN-02 y REN-01 quedan fuera de este procedimiento.

## Regresión de emulador

Con `demo-aldante-live` de regresión ya iniciado en loopback, ejecutar en
el commit publicado:

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
  node --test tests/emulator/aldante-live-firestore.test.cjs
```

Se esperan 8/8. El nuevo caso usa Firestore y un proveedor simulado.
El ensayo de recuperación real requiere autorizaciones separadas.
