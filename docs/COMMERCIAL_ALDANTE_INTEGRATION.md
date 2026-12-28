# Aldante comercial · integración cerrada

El candidato conecta Mi cuenta con el contrato de compra de un solo período. La sesión Firebase autenticada y verificada, App Check y el UID extraído del token preceden a las acciones. El Planner sigue utilizando el gestor existente de espacios de trabajo. El cambio conserva las claves de los perfiles locales y el registro histórico de operaciones. No modifica el almacenamiento desplegado ni convierte el estado visual de Premium en una autorización de datos.

## Flujo preparado

1. El operador debe contar con identidad, catálogo de pago único y términos exactos aprobados. La orden del primer período vincula Customer, cuenta, proyecto, UID, precio, vigencia y hash legal. Su aprobación autenticada y de un solo uso se consume en la misma transacción que reserva el pedido. El endpoint comprueba admisión y aplica un límite transaccional por cuenta.
2. Mi cuenta pide al servidor la operación disponible y protege su ID en IndexedDB antes de invocar Checkout. El consentimiento requiere interacción expresa. El pedido usa modo pago y factura, con guardado de tarjeta deshabilitado. La compra comercial utiliza capacidades separadas de escritura y conciliación. El catálogo recurrente y el de pago único deben ser distintos.
3. La reserva del intento precede al POST. Un resultado incierto se resuelve con «Comprobar pago» y lecturas del proveedor, con rechazo de resultados ambiguos. Volver del navegador, incluso mediante el enlace de cancelación, solo indica navegación. Una sesión abierta puede retomarse únicamente si la lectura canónica la confirma y el control todavía lo permite.
4. La sesión, factura, Invoice Payment, PaymentIntent y cargo deben concordar antes de acreditar el período. La verificación rechaza uso futuro del PaymentIntent o tarjetas reutilizables adjuntas. La conciliación repetida conserva la misma acreditación y no repite el POST. «Mantener renovación desactivada» registra un veto. Si el Checkout sigue abierto puede requerir conciliación adicional. Un veto no expira por sí solo una sesión de Stripe.
5. «Comprobar plan» usa el estado del servidor. El período acreditado se conserva hasta la fecha confirmada, salvo evidencia definitiva que afecte ese derecho según las reglas existentes. La sesión del navegador, un enlace y las respuestas de apertura de Checkout no acreditan Premium.

El constructor de Functions sigue devolviendo 503 sin secretos. La composición comercial conserva una barrera de código pendiente de aceptación externa. El constructor del Planner tampoco incorpora configuración Firebase. La compra nueva queda limitada al control de aceptación privada y a un pedido por cuenta. Las pruebas de navegador usan transporte simulado. La conciliación de esta compra es por lectura solicitada, sin conexión nueva al webhook desplegado. El Portal histórico y las acciones recurrentes no se ofrecen en este panel. Los documentos y rutas legales vigentes requieren una aprobación separada.

## Renovación y camino crítico

- **Pago individual posterior.** Propuesta para revisión del propietario. Cada período requiere otro consentimiento y otra orden idempotente iniciada por el usuario. La fecha inicial propuesta sería la mayor entre el fin de la vigencia anterior y la fecha acreditada del nuevo pago, con cálculo civil en Ciudad de México y sin cobro retroactivo. Falta aprobar esta regla, definir pagos tardíos, acreditar el precio final y habilitar una segunda operación sin reutilizar el recibo inicial. El candidato no agenda ni comercializa esta opción.
- **Renovación automática.** Sigue cerrada. Antes de adoptarla se requiere consentimiento específico, aviso previo verificable, prevención efectiva de cobro frente a facturas e intents en curso aunque falle el scheduler, monitorización y un cierre operativo comprobado. La evaluación de facturación manual no autoriza el cambio comercial.
- **Apertura.** Aprobar por separado identidad y textos exactos, impuestos y CFDI, vigencia de la oferta de $99 MXN, soporte, privacidad y ARCO, condiciones de cancelación, cobertura de facturación y reembolsos. Verificar identidad, alcance de credenciales, Terms HTTPS y una compra Endive comercial aislada antes de habilitar la composición. Acreditar también el contrato de derechos Premium del almacenamiento remoto antes de conectar esta variante del Planner a datos de clientes. Una aprobación privada no autoriza despliegue, publicación ni admisiones.
- **Recuperación y parada.** Si no se confirma una operación, conservar su reserva y el ID. Cerrar nuevos accesos con el control aprobado, conservar los recibos y, en una ventana separada, conciliar todo efecto externo existente. Detener localmente nuevas acciones no revoca sesiones ya emitidas.

## Evidencia anterior comunicada por el propietario

FIN-02 y REN-01 están retirados. FIRST-01 acreditó un pago Sandbox único de 99 MXN y Premium hasta el 28 de enero de 2027 a las 13:14:36, hora de Ciudad de México. El último inventario comunicó cero suscripciones, tarjetas guardadas y cobros adicionales. Se registró un veto de renovación. En PR #84 Codex reportó 164/164 en cada versión de Node y el propietario verificó 9/9 en Firestore.

La observación empezó el 28 de diciembre de 2026 a las 17:18:40.281, hora de Ciudad de México, con finalización más temprana al día siguiente a la misma hora. El propietario reportó respaldo lógico de 14 documentos y cuatro autorizaciones con doble lectura e integridad comprobadas, exportación nativa y apagado ordenado. La importación queda sin comprobar. Esta entrega no interviene en esa evidencia ni acredita el final de la observación.

## Validación local

En el checkout revisado, con dependencias del lock instaladas, ejecutar en Node 22 y 24:

```sh
node --test tests/aldante-*.test.cjs tests/billing*.test.cjs tests/financial*.test.cjs
npm run check
node_modules/.bin/tsc --noEmit --strict --target es2022 --moduleResolution bundler --module esnext --skipLibCheck commercial/live/planner-entry.ts tests/aldante-manual-invoicing-types.ts
build_root="$(mktemp -d)"
node scripts/build-aldante-live.cjs --out "$build_root/functions"
node scripts/build-aldante-live-planner.cjs --out "$build_root/planner"
```

Para Chromium con Playwright disponible, ejecutar `node tests/browser/aldante-live-closed.cjs "$build_root/planner"`. Para Firestore, usar la configuración temporal y el comando de [la guía del candidato](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md), con un emulador nuevo en loopback y `demo-aldante-live`. El archivo de pruebas conserva los casos históricos y añade la recuperación comercial en Firestore con proveedor simulado. No usar una instancia que contenga el respaldo de FIRST-01.
