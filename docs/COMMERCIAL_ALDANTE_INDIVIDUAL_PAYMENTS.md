# Aldante · lanzamiento con pagos individuales

## Base y decisiones

PR #86 se fusionó en `83612ab2de3f5f5217db0119e23cd4f4b8ba3b6d`. El propietario informó 1/1 en el nuevo caso Firestore de `f2c27185d34cd3129fb996e3cb138852494b7ebd`, salida 0 y cierre ordenado, con dos bases emuladas y proyecto ficticio `demo-aldante-live`. Esa prueba acreditó proyección firmada, rechazo de revisiones anteriores y conservación del derecho histórico. Las 203/203 pruebas por versión de Node, TypeScript y Chromium fueron resultados de Codex para PR #86.

El propietario eligió un pago individual de **99 MXN, impuestos incluidos**, por un mes civil en Ciudad de México. El primer período empieza con el pago acreditado. Si ya hay vigencia, la compra anticipada extiende su final. Si venció, la nueva vigencia empieza con el nuevo pago. Se ajusta el día al último existente del mes siguiente. No se guarda la tarjeta, se crea una suscripción ni se autoriza otro cargo. Las suscripciones son una actualización posterior. El tratamiento de IVA y CFDI, la identidad fiscal, el texto legal y los efectos económicos de devoluciones parciales, disputas y terminación inmediata todavía requieren aprobación.

No intervenir en FIRST-01, FIN-02 ni REN-01. El propietario informó que la observación de FIRST-01 se mantiene hasta, como mínimo, el 29 de diciembre de 2026 a las 17:18:40.281, hora de Ciudad de México.

## Flujos cerrados

- **Órdenes.** Un operador firma la política privada `paid-at-civil-month-v1` con vigencia acotada, catálogo unilateralmente fijado por el servidor y hash legal exacto. Cada cliente debe aceptar las condiciones, estar admitido y conservar el ID de la operación localmente. La provisión interna usa una credencial restringida distinta y reserva una sola creación del Customer. Si pierde la respuesta, un operador debe aportar el ID encontrado en la evidencia de Stripe; la lectura verifica la vinculación antes de asociarlo. Una reserva incierta impide un POST sustituto. Lanzar o cerrar admisiones es independiente de esta política.
- **Pagos sucesivos.** La orden activa y su reserva impiden dos Checkouts incompatibles; solo una orden resuelta o una aprobación que venció sin POST se archivan para dar paso a la siguiente. Los IDs históricos quedan consumidos. La conciliación fija una vigencia con la evidencia canónica de sesión, factura, Invoice Payment, PaymentIntent y cargo. Los eventos de compras antiguas resuelven su propia orden y no cambian las fechas de los períodos ya acreditados. Una referencia reutilizada, un pago fuera de la ventana o un choque con otro período se remiten a revisión sin repetir escrituras.
- **Derechos.** El libro conserva límites independientes, y la proyección v2 solo añade intervalos financiados. El lector enlaza intervalos contiguos y rechaza huecos. El reembolso total o la pérdida definitiva de disputa conserva las demás acreditaciones, según el criterio ya aplicado a cada pago individual. Un reembolso parcial se muestra en el historial y conserva la acreditación existente, pendiente de resolución por una política aprobada. No hay emisión automática de devoluciones ni terminación comercial. El historial que presenta Mi cuenta está acotado a 20 registros; la orden, la vinculación y las evidencias archivadas se conservan. A 1000 órdenes archivadas la cuenta requiere mantenimiento de índice antes de otra compra.
- **Transporte.** Finanzas publica un sobre firmado, versionado y vinculado a la audiencia de Datos. El emisor solicita un token OIDC para la URL HTTPS exacta y rechaza redirecciones y respuestas sin acuse de revisión. El receptor requiere un verificador de ID tokens de Google, emisor esperado, audiencia exacta y el sujeto numérico de la cuenta emisora, además de la firma del sobre. Usa una tabla de vínculos comprobada en ambos proyectos. La salida durable vive junto al libro y conserva un trabajo no entregado hasta confirmar su revisión; un acuse perdido puede reintentarse sin repetir el pago. El receptor y el emisor no requieren acceso cruzado general a Firestore. Los handlers de transporte están cerrados por defecto y aún no se registran como Functions.
- **Conciliación.** El webhook verifica la firma Endive sobre el cuerpo original. Un evento de la cuenta esperada debe asociarse a la operación y al Customer antes de volver a leer Stripe. La herramienta de drenaje toma lotes acotados de eventos, compras pendientes y derechos por entregar. Solo hace lecturas en Stripe. El scheduler, separación efectiva de permisos y alertas todavía requieren aceptación externa. Los errores no retiran los recibos. «Comprobar pago» utiliza la misma conciliación.
- **Mi cuenta.** Muestra precio, pago individual, vigencia estimada antes de una extensión, hasta 20 pagos y el comprobante de Stripe cuando la factura canónica trae un enlace permitido. El comprobante no es CFDI. Soporte y privacidad se muestran únicamente si se configuran URLs aprobadas del mismo sitio. Los enlaces de retorno o cancelación no acreditan el pago.

## Preparación operativa y aceptación

1. **Identidad y secretos.** Separar los proyectos de Finanzas y Datos, sus Firebase Web Apps y dominios Auth. Revisar App Check, cuentas de servicio, Admin SDK y límites en un entorno aislado. Asignar credenciales Stripe restringidas por rol para provisión, Checkout, conciliación y webhook. Checkout necesita leer catálogo y Customer y crear sesiones de pago; conciliación necesita lecturas canónicas de los recursos descritos. Verificar condiciones HTTPS en Stripe, cuenta y catálogo de pago único, tarjeta, 9900 unidades menores de MXN y tratamiento inclusivo. Preparar claves de firma y rotación por identidad y release verificadas en ambos lados. Mientras se rota, no sustituir un verificador sin comprobar cómo se validarán los sobres y revisiones ya almacenados.
2. **Transporte.** Preparar un receptor privado invocable únicamente por la identidad emisora, con validación independiente del token como defensa adicional. La identidad financiera lee sus vínculos, libro y salida; la identidad de Datos lee su propio vínculo y escribe su propia proyección. Validar los dos UIDs por un procedimiento autenticado antes de provisionarlos. Partir de pruebas de solo lectura para identidad y alcance de políticas. No abrir las colecciones puente al navegador. Probar pérdida de acuse, rechazo de token o firma incorrectos, revisiones obsoletas, latencia de revocación y reinicio. La cola permanece pendiente mientras no exista confirmación; el estado anterior conserva su vigencia hasta expirar o recibir una revocación. Definir y medir el objetivo operativo de retraso.
3. **Aceptación autorizada.** Con dos cuentas de prueba nuevas, verificar registro y correo, una compra y una extensión anticipada, otra compra tras vencimiento, aislamiento, conservación de datos, cierre y recuperación tras eventos duplicados y tardíos. Verificar el modo y la identidad del proveedor, el webhook, y que no se guarden tarjetas ni se creen suscripciones. Acreditar el receptor, el programador y la entrega de alertas. Reutilizar la guía de [correo y operación](COMMERCIAL_ALDANTE_LAUNCH.md) para remitente, autenticación de correo, rebotes y controles. Estas pruebas requieren autorización separada. La verificación de avisos de renovación automática no es requisito del modelo inicial.
4. **Cierre y soporte.** Desactivar políticas y nuevos Checkouts en el control autorizado. Revisar sesiones Stripe ya emitidas; una barrera local no las expira. Conservar el período pagado y el historial. Aislar errores de identidad, disputas y devoluciones para revisión humana. Acordar datos de facturación, plazos de atención y ARCO, contactos y textos legales exactos. Antes de abrir al público, el propietario debe aprobar IVA, CFDI, tratamiento de incidencias, documentación y operación de soporte. No hay apertura automática desde este repositorio.

## Validación local en Cloud Shell

En el commit exacto de la PR, con Node 22.23.5 y luego 24.22.1, instalar desde los locks y ejecutar:

```sh
npm ci --ignore-scripts
npm ci --prefix remote --engine-strict --ignore-scripts
node --test tests/aldante-*.test.cjs tests/billing*.test.cjs tests/financial*.test.cjs tests/auth-*.test.cjs tests/private-beta.test.cjs tests/subscription-stability.test.cjs
npm run check
npm run check:auth
out="$(mktemp -d)"
node scripts/build-aldante-live.cjs --out "$out/functions"
node scripts/build-aldante-live-planner.cjs --out "$out/planner"
# Con Playwright y Chromium instalados y accesibles:
node tests/browser/aldante-live-closed.cjs "$out/planner"
```

Para el caso Firestore modificado, usar un emulador limpio en loopback. No usar la instancia de FIRST-01:

```sh
demo_cfg="$(mktemp -d)"
cp commercial/live/firestore.rules commercial/live/firestore.indexes.json "$demo_cfg/"
cat > "$demo_cfg/firebase.json" <<'JSON'
{"firestore":{"rules":"firestore.rules","indexes":"firestore.indexes.json"},"emulators":{"firestore":{"host":"127.0.0.1","port":8080},"ui":{"enabled":false},"singleProjectMode":true}}
JSON
firebase emulators:exec --only firestore --project demo-aldante-live \
  --config "$demo_cfg/firebase.json" \
  'node --test --test-name-pattern="signed financial evidence converges" tests/emulator/aldante-live-firestore.test.cjs'
```

Esperado: 1/1. El ensayo usa dos bases ficticias de un emulador; no acredita transporte, Stripe, Firebase remoto ni correo. El despliegue de Functions sigue cerrado con 503 y no monta secretos. El constructor comercial tampoco abre Firebase ni publica Hosting.
