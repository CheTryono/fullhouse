# Aldante · consolidación comercial cerrada

## Base y evidencia

PR #85 se integró en `d7e16362c1a5509541715c10874ceec6ce9b4f11`. Codex informó 165/165 en Node 22 y 24 para `bb4049024ea30bf7e340e6d37e47b47006b916df`. El propietario verificó ese mismo commit en Cloud Shell, con proyecto ficticio `demo-aldante-live`, emulador limpio y proveedor simulado. Informó 10/10, salida 0 y parada ordenada con Node 22.23.5, npm 10.9.9, Firebase CLI 15.38.1 y Java 21.0.13.1. Esa aceptación no corresponde a la PR #86.

FIRST-01 sigue en observación hasta, como mínimo, el 29 de diciembre de 2026 a las 17:18:40.281 de Ciudad de México. FIN-02 y REN-01 se mantienen retirados. No utilizar sus recursos, autorizaciones, datos privados ni copias para esta validación.

## Derechos de datos

- La conciliación canónica de la compra comercial actualiza un derecho con revisión monótona en la misma transacción que registra el pago. La expiración se comprueba al leer. Un reembolso total o una pérdida definitiva de disputa revoca su derecho. Un reembolso parcial conserva la vigencia bajo el criterio técnico actual. Los estados ambiguos requieren revisión y no producen una nueva acreditación.
- El publicador lee el libro financiero y el vínculo verificado entre las identidades de ambos proyectos. Firma para una audiencia y release exactas. El receptor comprueba la firma, el vínculo recíproco y la revisión, y escribe en una colección separada. Un replay exacto es idempotente. Una revisión anterior o alterada se rechaza. Firebase Auth por sí solo no acredita que dos UIDs de proyectos distintos pertenezcan a la misma persona.
- La identidad financiera solo necesita leer el libro y el vínculo para publicar. El receptor de datos solo necesita leer el vínculo y leer/escribir la proyección. Las dos identidades no necesitan acceso mutuo a Firestore. Falta decidir y verificar el transporte autenticado, la emisión y rotación de claves, y la creación y auditoría de vínculos. La cuenta que firma requiere prueba de autorización expresa. El inyector de derechos no está configurado en las Functions desplegadas.
- El candidato de datos consulta esa proyección dentro de las comprobaciones de cuotas y medios. Conserva `billingEntitlements` y los derechos históricos por separado. Si Finanzas no está accesible y la copia acreditada sigue vigente, se puede seguir usando dentro de su vigencia; un retraso del transporte también retrasa una eventual revocación. Acordar y medir ese plazo antes de abrir. La expiración no elimina datos ni invalida recibos anteriores.

## Órdenes, eventos y operación

Un operador puede autorizar mediante firma una política privada acotada al catálogo, release, huella legal, precio y vencimiento. El consentimiento de cada cliente, su UID autenticado y su ID durable se comprueban al reservar su orden. El proceso verifica nuevamente los controles antes del POST. Un cierre concurrente no revoca sesiones ya emitidas ni puede retirar un POST ya iniciado.

La creación del Customer usa una reserva por vínculo. Una respuesta incierta queda pendiente y se recupera mediante lectura canónica de la identidad exacta, sin otro POST. El helper de provisión requiere un operador y permisos propios; no se activa desde el navegador. No se deben usar los Customers históricos para probarlo.

Los eventos de compras usan el verificador de firma Endive sobre el cuerpo original y la misma reconciliación canónica que «Comprobar pago». Un recibo pendiente conserva un evento temprano; la repetición puede volver a leer, pero no repite el POST. Los eventos de reembolsos o disputas sin Customer directo se asocian mediante las referencias canónicas ya indexadas. Las referencias ambiguas quedan pendientes. El monitor de compras ofrece recuentos acotados y una indicación de truncamiento; falta conectar alertas y ejecutar el drenaje planificado de eventos pendientes. No habilitar schedulers ni webhooks hasta tener su aceptación específica.

Mi cuenta muestra el único período confirmado que el candidato administra, importe, devolución definitiva y vencimiento. El retorno o la cancelación de Checkout indican navegación; «Comprobar pago» muestra el resultado corroborado. El Portal histórico no se habilita para esta compra. Un comprobante de Stripe no es un CFDI. La entrega de comprobantes, los enlaces de soporte y privacidad aprobados y las solicitudes de devolución todavía requieren su integración y revisión.

La regla civil candidata empieza el día del pago acreditado para el flujo autónomo acotado. El cálculo para un pago posterior empieza al vencer el anterior o al acreditarse el nuevo, lo que ocurra después. Usa America/Mexico_City y ajusta el día al último disponible del mes. No se habilita aún una segunda orden por cuenta, ni se persisten períodos sucesivos. La renovación automática y el guardado de tarjeta siguen cerrados. El propietario debe aprobar el tratamiento de pagos tardíos, meses cortos, devoluciones y comienzo de vigencia antes de adoptar la política.

Para cerrar, desactivar la generación de órdenes y la creación de Checkout. Identificar y conciliar las sesiones previamente emitidas antes de declarar que no quedan pagos posibles. Si se necesita expirarlas, usar un procedimiento Stripe autorizado por separado. Conservar períodos acreditados, recibos, referencias de investigación y la vía de soporte. Nunca emitir un reembolso ni repetir un intento incierto desde un proceso de diagnóstico.

## Acceso y correo

El acceso sigue esperando el estado de verificación de Firebase. La interfaz da instrucciones para volver desde el enlace, cambiar de cuenta y comprobar la verificación. Solicitar un reenvío activa una espera local por cuenta en esa vista. Firebase aplica sus propios límites; el navegador no es una barrera contra abuso general.

MAIL-1 acredita los dos mensajes recibidos por el propietario. Antes de ampliar el envío, decidir el dominio y remitente, revisar los campos admitidos en Firebase y comprobar el dominio autorizado y el controlador de acciones. Si se adopta dominio y proveedor propios, el propietario tendrá que verificar el dominio, publicar y validar SPF/DKIM/DMARC según ese proveedor y comprobar remitente y alineación en los encabezados de mensajes de prueba. Prueben recepción, carpeta, rebotes y enlace con buzones controlados de más de un proveedor, sin compartir enlaces ni códigos. No se cambió la configuración de correo y no se puede garantizar la clasificación de los futuros mensajes.

## Validación reproducible

Con Node 22.23.5 y 24.22.1, desde el mismo commit de la PR y con los locks del repositorio:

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

Para la nueva prueba Firestore usar un emulador local limpio y un puerto de loopback libre. No usar la instancia que conserve el estado de FIRST-01:

```sh
demo_config="$(mktemp -d)"
cp commercial/live/firestore.rules commercial/live/firestore.indexes.json "$demo_config/"
cat > "$demo_config/firebase.json" <<'JSON'
{"firestore":{"rules":"firestore.rules","indexes":"firestore.indexes.json"},"emulators":{"firestore":{"host":"127.0.0.1","port":8080},"ui":{"enabled":false},"singleProjectMode":true}}
JSON
firebase emulators:exec --only firestore --project demo-aldante-live \
  --config "$demo_config/firebase.json" \
  'node --test --test-name-pattern="signed financial evidence converges" tests/emulator/aldante-live-firestore.test.cjs'
```

El caso crea dos bases nuevas dentro del proyecto ficticio para simular almacenamiento separado. La verificación real entre proyectos sigue pendiente. La autenticación de Chromium en esta PR es simulada. Las pruebas no envían correo ni llaman a Stripe.

## Camino crítico para lanzamiento

1. Aprobar textos legales e identidad comercial exactos, alcance de soporte y ARCO, tratamiento de disputas y devoluciones, vigencia, IVA, CFDI y precio final.
2. Verificar el flujo de verificación de identidad y correo, el transporte de derechos y su latencia, las identidades de mínimos privilegios y los controles de emergencia con dos cuentas nuevas y aisladas.
3. Autorizar por separado la infraestructura cerrada y la aceptación privada. Comprobar con proveedores reales autorizados, alcance acotado y evidencia auditable, una compra única, conciliación tras interrupción, otorgamiento y expiración de acceso y cierre de sesiones. Acreditar notificación y gestión de clientes antes de abrir.
4. Investigar por separado cualquier renovación automática, incluida la prevención de cargos cuando el worker esté caído. La apertura comercial, el despliegue y la aprobación legal son decisiones independientes. El 1 de enero de 2027 sigue condicionado a estos bloqueos.
