# Aldante · Identidad única, admisión y capacidad

## Base y evidencia

La PR #92 está integrada mediante `f6ff01f762f152cdeac26bc769afa7a67c1c63d6`. El propietario confirmó las regresiones del commit definitivo y el caso comercial de almacenamiento 1/1 en Cloud Shell, con Node 24.22.1, Java 25, Firestore 1.23.0, salida 0 y cierre ordenado. Esa ejecución corresponde a la base, no a las nuevas transiciones de esta PR.

## Decisión de identidad

`identityAuthority: "data-v1"` es optativa y forma parte del manifiesto firmado. Fija Datos `aldante-data` (540357680294) y Finanzas `aldante-finance` (159565677119). El navegador usa una única instancia Firebase de Datos para Google o Email/Password, verificación, recuperación y App Check. La UI comparte esa sesión entre Planner y Mi cuenta. Finanzas conserva su propia identidad de servicio, Stripe, documentos, secretos y controles de admisión. Valida firma, emisor, audiencia y revocación de la sesión de Datos mediante Firebase Admin para Datos, correo verificado, proveedor permitido y el App Check de la aplicación exacta. La solicitud nunca elige el UID. El runtime valida también el proyecto observado y su número. No hay permiso de escritura de Finanzas en Datos. La proyección de derechos conserva firma Ed25519, OIDC del publicador, release, UID, binding y revisión, y puede usar el UID directo para cuentas nuevas.

Se descartó el intercambio de custom tokens para esta variante: crearía una segunda sesión, un permiso de firma y una cadena adicional de revocación. El alta mediante Google y contraseña requiere que Firebase limite las cuentas por correo. No se implementa unión por coincidencia de correo. Ante una colisión, se debe entrar por el proveedor conocido; añadir otra forma de acceso al mismo UID requiere un flujo explícito autenticado y revisión de la política nativa de enlace de Firebase. Verificar ese caso en la aceptación externa antes de invitar clientes.

El backend histórico conserva su emisor, permisos y formato. La variante nueva no migra datos ni cambia filas financieras antiguas. En Finanzas, un índice de vínculo histórico que colisiona con un UID de Datos bloquea el acceso unificado para esa cuenta, incluida la apertura de un nuevo Checkout. Antes de activar para una cuenta con derechos anteriores, comparar en privado el UID de Datos, la cuenta Stripe, Customer, binding, intervalos, recibos pendientes, proyección firmada y vínculo probado. Si existe un UID financiero distinto, conservar la ruta anterior hasta aprobar un puente de continuidad probado con ambas identidades y con conciliación de recibos. Ni el nombre ni el correo son prueba. Hace falta una aprobación separada para cualquier migración de derechos o reemisión de una proyección de una release anterior. Este candidato no ejecuta esa migración.

Para Hosting se conserva el circuito de textos exactos, revisión, publicación, construcción y autorización de despliegue. En la configuración nueva se suministran únicamente `data`, `dataSiteKey` y `hostingSite`. El `authDomain` puede ser el dominio Firebase de Datos o el dominio exacto de la aplicación. Para el personalizado el propietario debe comprobar que la ruta Firebase `/__/auth/handler` funciona bajo ese dominio y que el redirect OAuth y el retorno de los correos coinciden exactamente. El cliente y los dos servidores deben compartir el App ID y origen aprobados. Finance no necesita una aplicación Web inicializada en el navegador; el manifiesto conserva su App ID de inventario.

## Admisión y capacidad

El registro Auth no concede acceso de almacenamiento ni habilita Checkout. `admit-live` es una operación administrativa por UID, con usuario verificado y habilitado confirmado por el operador en Auth de Datos, firma independiente, release, ID y huella administrativa esperada. Se excluye solo `usage` de esa huella para permitir tráfico activo. La transacción reserva una plaza, crea el miembro y su saldo una sola vez, mantiene los contadores y devuelve el recibo al repetir la misma operación con autorización vigente. Al llegar al techo de miembros o bytes asignables, se detiene la admisión. El cierre histórico sigue siendo obligatorio con `admit`. La protección contra abuso del registro Auth sigue siendo una configuración y aceptación externas separadas; revisar protección contra enumeración, políticas de contraseña, dominios, rate limits, alertas y costes antes de exponerlo. No se habilita un alta pública autoservicio.

La ruta optativa descuenta únicamente créditos reconciliados de un ledger comercial separado y conserva contadores brutos, reservas y recibos. Evita volver a reservar bytes de un original de fotografía cuya longitud y huella se verifican. Para compactar, reutiliza el inventario por páginas, chunks comprimidos, lectura exacta de archivo, publicación de cabeza con transacción y retirada de duplicados físicos por generación. La contabilidad incluye archivos, fotos y reservas sin resolver. Una caída conserva el mismo plan, job y bloqueo. Las solicitudes activas tienen un lease durable. Nunca inferir su resolución por tiempo. No hay un borrado por expiración Premium, retirada de última copia, cuota infinita ni automatización de borrados. La compactación operativa requiere cerrar Datos, comprobar los leases y utilizar un único operador por job. Los objetos de archivos y el soft-delete del proveedor pueden seguir facturándose. Un crédito en el ledger no acredita ahorro de facturación.

### Propuesta para aprobación

| Control | Gratis | Premium |
| --- | --- | --- |
| Ventana activa propuesta | 30 días | 365 días |
| Presupuesto provisional actual de bytes por plan | 32 MiB | 128 MiB |
| Capacidad para evaluar con piloto | 64 MiB | 256 MiB |
| Fotos nuevas | No | Conservar topes actuales de 600.000 bytes por original y 50 MiB de medios |
| Guardados | Sin cuota comercial diaria o mensual | Sin cuota comercial diaria o mensual |

Los presupuestos de respaldo activo, archivo, reservas y medios se deben medir por separado, aunque computen para el mismo límite. Propuesta de alerta al 70 % y revisión al 85 %, antes de saturar la edición. Veinte asignaciones de 256 MiB requerirían 5 GiB reservados frente a los 3 GiB actuales, antes de margen operativo, retención del proveedor y solicitudes. Mantener las cifras actuales hasta medir el piloto y aprobar presupuesto, política de gracia, retención, máximos por cuenta, efecto de descenso y procedimiento de consentimiento. El flujo requiere pruebas con respaldos representativos y fotografías. La compactación comprime pero no garantiza cabida indefinida. La edición puede seguir bloqueada si tras la compactación el uso excede el límite Gratis; lectura y exportación conservan su alcance habitual. Automatizar sin pausa global y retirar la última copia quedan fuera de la apertura actual.

## Validación reproducible

```sh
nvm use 24.22.1
npm ci --engine-strict --ignore-scripts
nvm exec 22.23.5 npm ci --prefix remote --engine-strict --ignore-scripts
nvm exec 22.23.5 npm ci --prefix billing --engine-strict --ignore-scripts
tests="tests/aldante-entitlement.test.cjs tests/aldante-storage.test.cjs tests/aldante-individual-ops.test.cjs tests/aldante-live-candidate.test.cjs tests/lifecycle-batches.test.cjs tests/commercial-auth-email.test.cjs tests/commercial-dependencies.test.cjs tests/commercial-build.test.cjs"
node --test $tests
nvm exec 22.23.5 node --test $tests
npm run check:auth
npm run check:remote-client
./node_modules/.bin/tsc --strict --target ES2022 --module ESNext --moduleResolution bundler --lib ES2022,DOM --skipLibCheck --noEmit commercial/live/planner-entry.ts
out=$(mktemp -d)
node scripts/build-aldante-live.cjs --out "$out/functions"
node scripts/build-aldante-live-planner.cjs --out "$out/web"
node tests/browser/aldante-live-closed.cjs "$out/web"
# Seleccionar primero JDK 25 y Firebase Tools 16.0.1 del lock.
java -version
node scripts/test-storage-trial-emulators.cjs --commercial-data
```

Chromium necesita Playwright y Chromium disponibles en el entorno de pruebas. El emulador comercial de esta rama no pudo descargar Firestore 1.23.0. El caso existente de emuladores cubre el backend de almacenamiento previo; el crédito, la admisión y el emisor unificado se prueban con puertos sintéticos. Repetir el caso en Cloud Shell no acredita ni OAuth real ni operaciones reales de mantenimiento.

## Aceptación externa posterior y separada

1. Con todos los controles cerrados, comprobar ambos números de proyecto, el dominio autorizado, las dos modalidades en Auth de Datos, plantillas y App Check. La identidad de Finanzas necesita lectura de usuarios de Datos para verificar revocación; no conceder permisos de edición de Auth ni permisos sobre Storage, Firestore o secretos de Datos a esa identidad. Verificar permiso efectivo mínimo y rechazo en ambas direcciones antes de autorizar una apertura. Mantener el procedimiento de despliegue y publicación de las guías existentes.
2. Usar dos cuentas sintéticas nuevas. Registrar una con Google y otra con correo, comprobar bloqueo previo a verificación, recibir el correo, abrir su enlace y verificar la sesión. Recuperar contraseña y probar que la anterior deja de funcionar. Confirmar que un correo coincidente no entrega una cuenta no autenticada ni crea acceso financiero. Comprobar revocación, origen indebido, ID token con audiencia Finanzas y App Check de otro proyecto. Observar códigos y estados, sin conservar tokens, contraseñas o enlaces.
3. Admitir una cuenta mientras la otra guarda. Usar un comando privado con `action:"admit-live"` e ID estable. Calcular `expected` con `hash(canonical(admissionState(root)))` a partir del control observado privadamente. Revisar el comando localmente y firmar ese alcance de forma independiente. Ejecutar la segunda línea solo después de autorizar la escritura. Para el ensayo, confirmar que un usuario no admitido sigue bloqueado. La admisión financiera se autoriza por separado.

   ```sh
   node scripts/aldante-storage-control.cjs review "$PRIVATE/manifest.json" "$PRIVATE/admit.json"
   node scripts/aldante-storage-control.cjs authorized "$PRIVATE/manifest.json" "$PRIVATE/admit.json" "$PRIVATE/admit-grant.json" "$PRIVATE/operator-public.pem"
   ```

4. Comprobar guardados y preferencias desde dos navegadores, desconexión, recarga, pérdida simulada de acuse, conflicto, cuota y recuperación. Simular primero el derecho Premium, verificar la fotografía, vencer el período de prueba y comprobar que se conserva la fotografía y que el otro UID no la puede leer. No realizar un cobro para esta prueba.
5. Antes de mantenimiento real, mantener los controles cerrados, comprobar que no quedan leases o trabajos inciertos y aprobar custodia. Preparar un archivo privado `maintenance-subject.json` con solo `uid` e `operationId`, y una ruta de plan nueva. La vista previa consulta únicamente Datos. La ejecución pionera debe usar un solo operador y requiere firma independiente sobre el plan exacto. Conservar el mismo ID y plan ante fallos, verificar el estado antes de continuar y renovar únicamente la firma exacta si expira. `step` procesa un lote, no reinicia la operación.

   ```sh
   umask 077
   node scripts/aldante-storage-maintenance.cjs preview "$PRIVATE/manifest.json" "$PRIVATE/maintenance-subject.json" "$PRIVATE/projection-public.pem" "$PRIVATE/maintenance-plan.json"
   node scripts/aldante-storage-maintenance.cjs review "$PRIVATE/manifest.json" "$PRIVATE/maintenance-plan.json"
   node scripts/aldante-storage-maintenance.cjs start "$PRIVATE/manifest.json" "$PRIVATE/maintenance-plan.json" "$PRIVATE/projection-public.pem" "$PRIVATE/maintenance-grant.json" "$PRIVATE/operator-public.pem"
   node scripts/aldante-storage-maintenance.cjs step "$PRIVATE/manifest.json" "$PRIVATE/maintenance-plan.json" "$PRIVATE/projection-public.pem" "$PRIVATE/maintenance-grant.json" "$PRIVATE/operator-public.pem"
   ```

6. Tras completar, verificar el nuevo head, una revisión archivada, un recibo antiguo, las fotos y los límites observados de ambos UID. Confirmar que el crédito equivale al inventario vivo y reservas sin resolver; separar cargos del proveedor. Cerrar admisiones y los controles de Datos y Finanzas conforme a las autorizaciones operativas vigentes. No elevar cuotas ni abrir Checkout bajo este procedimiento.

Los controles, IAM, reglas, proyectos reales y ensayos protegidos conservan su estado. No se ha desplegado ni intentado operar el candidato en producción.
