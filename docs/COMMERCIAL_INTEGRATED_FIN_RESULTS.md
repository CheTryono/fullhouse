# Aldante · ensayo financiero integrado local v3

Rama `feat/commercial-integrated-fin-v3`, base main9b07684 (PR65 fusionada).
Ejecuciones de **Codex**, con identidades técnicas desechables. No se leyó la ficha
real ni `dist-legal-review-04`; no se crearon aprobaciones del propietario, cuentas
reales, ventana FIN, secretos o recursos. No solicitudes autenticadas o cambios en
Firebase/Stripe/IAM. `remotev1-00014-vog` sigue siendo observación histórica, no una
nueva auditoría de esta entrega. Defaults cerrados, v2/textos/CSS/hashes intactos.

## Resultados focalizados

| Ejecución | Resultado y alcance |
| --- | --- |
| Node24.22.1 |86/86, cero fallos/cancelaciones/omisiones/TODO |
| Node22.23.5 |Los mismos86/86; no son172 casos distintos |
| Functions Framework, Node22 |1/1 caso adicional: los dos endpoints del candidato v3 cerrado arrancan empaquetados y responden503 UNAVAILABLE sin secretos, solo HTTP loopback |
| TypeScript |`check:billing` y `check:remote-client` aprobados; sin emitir o modificar app.js |
| Chromium Linux |Recorrido integrado local aprobado: Planner/Mi cuenta, documentos v3, salida de Checkout sin pagar, pago simulado, cancelación/reactivación, otra cuenta Gratis, logout y clave local histórica conservada. Cuenta principal1440px y segunda390px. Cero peticiones externas y cero errores JavaScript |
| Compilación |Demo RAM v3 y candidatos/Hosting técnicos compilados por las pruebas. No datos/recibos reales o artefacto publicado |

La selección86 incluye los45 casos de compatibilidad/protección legal anteriores,
cinco nuevos de integración (tres de candidato/autorizaciones y dos de flujo) y36
regresiones financieras afectadas. No suite general ni auditorías históricas.
Los seis TODO globales y BUG05 no se ejecutan ni se declaran resueltos.

Se corrigieron durante la escritura de las nuevas pruebas la forma de pasar el
material legal al gate de Hosting, la selección del directorio de plan del CLI,
y las expectativas del arnés: campo de consentimiento del recibo financiero,
puerto temporal `now`, restauración staged antes de confirmar, espera de navegación
de popup y acceso de la propia inyección de prueba a LocalStorage en about:blank.
Los fallos intermedios no son resultados de aceptación; los resultados finales
anteriores son cero fallos. No se ocultaron errores del producto o relajaron guardas.

## Qué demuestra la integración

- Ruta v3 completa con ficha técnica, versión/proyecto, cinco HTML exactos y aprobación
  de contenido. Rechaza recibos/versiones/datos/HTML antiguos o alterados; protocolo,
  fuente técnica o autorización incompletos impiden crear candidato/sitio.
- Candidato cerrado sin ventana/UID/secretos; el plan sintético posterior preserva la
  selección v3 y su vinculación al regenerarse. Ventana sintética expirada no permite
  despliegue. V2 permanece por defecto y su hash histórico no cambia.
- Publicación y despliegue separados: el último se prueba **con ejecutor y fetch
  falsos**, nunca Firebase CLI real. Se verifican proyecto, Hosting solamente, seis
  HTML, archivos/configuración/hash/fuentes y consentimiento exactos.
- Motores financieros reales del repositorio: envelope HTTP de usuario, gateway Auth
  y App Check con verificadores inyectados **sintéticos**, servicio de pagos, proveedor
  Stripe simulado, SDK Stripe real para firmar/verificar webhook y recibos idempotentes.
  Credenciales ausentes/incorrectas y consentimiento v2 no abren el nuevo Checkout.
- Dos cuentas inicialmente Gratis. Crear Checkout o volver sin pagar no concede
  Premium. Una firma incorrecta no lo concede; evento firmado más estado canónico
  del proveedor lo confirma en una cuenta y deja la otra Gratis. Replay no duplica;
  pérdida de respuesta de Checkout reutiliza operación, Customer y sesión.
- Almacenamiento v1 existente con transacciones en memoria, objetos inmutables y
  permisos de producto generados por el servidor. IndexedDB mediante fake-indexeddb:
  respuesta perdida después de commit, recarga, recibo/huella, conflicto explícito,
  exportación de candidato y restauración como revisión nueva, sin quitar la posterior.
- Fotografía Premium sintética: Gratis no la puede crear. Al finalizar período, se
  conserva la foto anterior y se puede guardar texto; fotos nuevas se rechazan.
  Cancelar/reanudar conserva suscripción, factura y período pagado sin otro pago.
- Cierre financiero y de datos independiente: rechaza acceso y webhook sin borrar
  objetos, revisiones o recibos. No admite cuentas históricas o externas.

El navegador de la demo usa autenticación ficticia @example.test y servidor RAM,
con el Planner y almacén durable reales. No es Firebase Auth emulado ni App Check
real. Los puertos en memoria **no ejecutan Security Rules**, y fake-indexeddb no
prueba cuotas/cierre físico del navegador. No se repiten emuladores históricos:
contratos, reglas y backend de almacenamiento no cambian.

## Límites y comprobaciones reales pendientes

El servidor sigue consultando el estado canónico del proveedor al conciliar; no se
cambia esa recuperación segura por una dependencia exclusiva del webhook. En el
ensayo se verifica que el navegador no concede derechos y que un evento sin firma
no se acepta. Esto no acredita entrega o latencia de eventos reales Stripe.

Pendientes del propietario: revisión04/ficha y contenido exactos, aceptación del
protocolo, adopción técnica/publicación/deploy independientes, permisos efectivos,
Secret Manager, webhook/Checkout/Portal/Auth/App Check integrados y dos cuentas
nuevas/48h **solo tras autorización**. Recepción manual ARCO, representación humana,
avisos/plazos, retención/baja financiera y requisitos jurídicos/fiscales no están
probados por estos tests. Consultas oficiales PDF fallaron por túnel HTTP403;
no se atribuye a Codex una verificación legislativa. Histórico del propietario PR57
12/12+12/12+6/6 y emuladores3/3 sobre19c43a3 conservado en su informe, no transferido
como aceptación real de v3. Tooling/UX/pin tar y demás pendientes siguen abiertos.

## Reproducción sin servicios externos

Desde la raíz, dependencias existentes instaladas. Node24 para raíz/compilación;
Node22 para runtime. No hace falta renovar dependencias ni generar aprobaciones reales.

```sh
node --test tests/financial-v3-integration.test.cjs tests/financial-v3-flow.test.cjs tests/financial-legal-v3.test.cjs tests/legal-publication.test.cjs tests/legal-v3.test.cjs tests/financial-experience.test.cjs tests/financial-staging.test.cjs tests/financial-fluency.test.cjs tests/billing.test.cjs
npm run check:billing
npm run check:remote-client
node tests/browser/financial-v3.cjs
```

Repetir solo esa orden de tests con Node22 si se necesita reproducir su compatibilidad,
y añadir `node --test tests/runtime/financial-v3-startup.test.cjs` en Node22.
Chromium requiere Playwright ya disponible y `/usr/bin/chromium`, sin instalar
nuevas dependencias en el proyecto. El runner bloquea solicitudes fuera del loopback.

Demo funcional opcional, sin claves, red externa o aprobaciones del propietario:

```sh
node scripts/build-financial-v3-demo.cjs --out dist-financial-staging-v3-demo
node dist-financial-staging-v3-demo/serve.cjs
```

Abrir `http://127.0.0.1:5173`; a@example.test y b@example.test, claves inventadas.
Verificación automática; Mi cuenta → Obtener Premium → documentos/consentimiento →
pago simulado → Portal. Los textos usan identificadores técnicos manifiestos,
**no los datos personales o documentos aprobados del propietario**. No publicar
esta demo como Hosting real. Detener el servidor pierde el backend RAM; IndexedDB
conserva pendientes. Exportar antes de reiniciar; no borrar datos del navegador.
No se reconstruyen ZIP históricos ni se recomienda excepción de antivirus.
