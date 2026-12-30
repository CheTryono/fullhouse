# Bootstrap 03 · continuidad operativa

El cierre de A (8 originales y 4 residuales, ambas verificaciones con salida 0) y las cuatro confirmaciones de C fueron comunicados por el propietario. El expediente privado de C es `bootstrap03-C-reconcile.cM7IC7`. Su contenido y el estado de los proyectos no se consultaron durante este desarrollo.

## C → D → E

En Cloud Shell, cargar Node con `nvm use 24.22.1` y fijar `ALDANTE03_EXPECTED_COMMIT` al SHA completo revisado. Las rutas de entrada deben señalar los archivos privados originales. `C_DIAGNOSTIC` debe ser el archivo original que contiene el diagnóstico de C dentro del expediente indicado. Conservar sus bytes, el inventario, el plan y el journal adyacente `.attempts`. El diagnóstico queda vinculado por SHA-256 al plan residual. La decisión de permitir la preparación también depende de los recibos y del estado comprobado, con guardas independientes del contenido de ese archivo.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node --version)" = v24.22.1
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  test "$(basename "$(dirname "$(realpath -e -- "${C_DIAGNOSTIC:?}")")")" = bootstrap03-C-reconcile.cM7IC7
  tool=scripts/aldante-bootstrap03.cjs
  args=("${C_INPUT:?}" "${C_INVENTORY:?}" "${C_INVENTORY_SHA:?}" "${C_ORIGINAL_PLAN:?}" "$C_DIAGNOSTIC" "${C_RESIDUAL:?}")
  node "$tool" residual-prepare "${args[@]}"
  node "$tool" residual-review "${args[@]}"
)
```

Esperar cuatro confirmaciones y una sola operación sobre `aldante-data-planner`. Preparar y revisar no escribe en Google Cloud. Un intento registrado sin rechazo definitivo reconocido en el journal bloquea el residual. Si el vínculo ya aparece aplicado o cambia el etag, detenerse y conciliar con el journal original. Revisar la disponibilidad del rol en el bucket exacto y el diff antes de solicitar autorización. Si el rol todavía no está disponible, detenerse y revisar el alcance con el propietario. No sustituir el rol ni ampliar permisos.

Después de autorización independiente para el nuevo hash completo, con rutas privadas nuevas para la firma y el recibo:

```bash
set -euo pipefail
umask 077
tool=scripts/aldante-bootstrap03.cjs
args=("$C_INPUT" "$C_INVENTORY" "$C_INVENTORY_SHA" "$C_ORIGINAL_PLAN" "$C_DIAGNOSTIC" "$C_RESIDUAL")
node "$tool" residual-sign "${args[@]}" "${C_APPROVED_HASH:?}" "${OWNER_ED25519_PRIVATE:?}" "${OWNER_ED25519_PUBLIC:?}" "${C_APPROVAL:?}"
node "$tool" residual-apply "${args[@]}" "$C_APPROVAL" "$OWNER_ED25519_PUBLIC"
node "$tool" residual-status "${args[@]}"
```

Ante resultado incierto, usar `residual-status` con las mismas rutas. No repetir escrituras ni cambiar el plan o sus identificadores. Tras verificar el residual 1/1, usar el **plan original completo de C** como predecesor de D. Así se cotejan también el rol y la política de proyecto aplicados en las cuatro operaciones anteriores. Para E, añadir el **plan actualizado de D realmente aplicado**, tras su `status`. Hacer cada revisión en su momento. B se trata por separado. [Preparación exacta de D y E y alcance de B](COMMERCIAL_ALDANTE_BOOTSTRAP_03_CLOSED_ZIPS.md#revisión-de-b-y-secuencia-c--d--e)

Reutilizar en paralelo el [bloque de permisos efectivos A–E](COMMERCIAL_ALDANTE_BOOTSTRAP_03_ACCEPTANCE.md#bloque-agrupado-de-preparación). Revisar explícitamente que los builders puedan leer su objeto y escribir logs e imágenes en su proyecto, y que carezcan de escritura en la fuente, logs cruzados y `actAs` sobre el runtime. Para runtimes Firestore, comprobar creación, actualización y lectura del lado autorizado, y las negativas de escritura cruzada y borrado. `UNKNOWN`, condiciones sin resolver y verificaciones limitadas a metadata quedan pendientes. Completar las pruebas de operación exacta con identidades reales solo en una aceptación posterior autorizada. Mantener en paralelo las decisiones privadas de Auth, App Check, backups y PITR descritas en esa guía.

## Functions Gen2 cerradas

Para el primer destino de Datos, usar la [verificación final de creación](COMMERCIAL_ALDANTE_DATA_GEN2_PREFLIGHT.md) antes de solicitar autorización.

Generar una ficha por destino usando la fuente privada confirmada con los cuatro campos de `build-contract`: `bucket`, `object`, `generation` (cadena) y `dedicatedRepository`. Fijar el SHA-256 del ZIP local verificado y comprobar la correspondencia con el recibo de carga, generación, tamaño y MD5. La identidad de cada runtime también debe corresponder a su Unique ID verificado. A cubre únicamente las dos fuentes originales. Worker, publisher y receiver requieren recibos propios y permiso de lectura sobre sus objetos exactos.

```bash
node scripts/aldante-closed-function.cjs "${ROLE:?}" "${CONFIRMED_SOURCE_JSON:?}" "${ZIP_SHA256:?}" "${CONTRACT_JSON:?}"
jq -e '.deploymentAuthorized == false' "$CONTRACT_JSON" >/dev/null
(set -o noclobber; jq '.request' "$CONTRACT_JSON" > "${GEN2_REQUEST_JSON:?}")
sha256sum "$CONTRACT_JSON" "$GEN2_REQUEST_JSON"
```

Roles permitidos: `storage`, `user`, `webhook`, `worker`, `publisher` y `receiver`. El contrato fija región, builder, repositorio, objeto y generación, entry point, runtime dedicado, ingreso interno y cero secretos. Revisar también IAM efectivo de invocación, permisos de compilación, servicio y logs. No conceder permisos para probar un negativo.

El siguiente comando es **solo para una creación autorizada aparte**. Requiere ausencia confirmada mediante la lectura Gen2 del nombre exacto (un 403 queda sin verificar), cuenta activa autorizada, evidencia de permisos y el SHA-256 del cuerpo aprobado. Si la función existe, preparar una actualización distinta con su revisión y digest vigentes. Conservar la respuesta en el expediente privado y consultar la operación y la función si se pierde el acuse. No reenviar el POST. No ejecutar `gcloud run deploy --source` ni sustituir la fuente fijada por un ZIP local.

```bash
(
  set -euo pipefail
  umask 077
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_DEPLOYER:?}"
  test "$(sha256sum "$GEN2_REQUEST_JSON" | cut -d' ' -f1)" = "${APPROVED_GEN2_REQUEST_SHA:?}"
  name=$(jq -er .name "$GEN2_REQUEST_JSON")
  [[ $name =~ ^projects/(aldante-data|aldante-finance)/locations/us-central1/functions/[a-z][a-z0-9-]{2,61}[a-z0-9]$ ]]
  set -o noclobber
  set +x
  printf 'Authorization: Bearer %s\n' "$(gcloud auth print-access-token)" |
    curl --silent --show-error --fail-with-body --header @- \
      --header 'Content-Type: application/json' --data-binary "@$GEN2_REQUEST_JSON" \
      "https://cloudfunctions.googleapis.com/v2/${name%/functions/*}/functions?functionId=${name##*/}" \
      > "${PRIVATE_OPERATION_RECEIPT:?}"
)
```

Verificar tras la operación el origen y la generación efectivos, builder, imagen por digest, revisión de tráfico, runtime, ingreso, invocadores y cero secretos. Comprobar el 503 mediante un canal interno autorizado. Un 401/403 en el perímetro no prueba el 503 del handler. Conservar digest y evidencia para rollback. Mantener Live cerrado.

## Cierre mensual de ventas

El [registro fiscal actual](../commercial/live/fiscal-register.cjs) permite exportar ventas de 99 MXN por fecha de pago con referencias a sesión, factura Stripe, Invoice Payment, PaymentIntent y cargo. Registra devolución acumulada e indicador de pérdida por disputa. Las anotaciones autorizadas admiten comisión, desglose fiscal y asociación a CFDI individual o global. Los campos ausentes permanecen como datos pendientes. La factura Stripe y la referencia al CFDI tienen alcances distintos. El exportador paginado sirve para inventario, con custodia privada y autorización exacta del rango. No acredita un cierre financiero mensual por sí solo.

| Rubro | Evidencia que falta para conciliar |
| --- | --- |
| Ventas | Definir corte y congelar el conjunto paginado, con total y control de duplicados. Usar el mes civil de Ciudad de México como propuesta operativa y dejar su tratamiento fiscal pendiente. |
| Comisiones y devoluciones | Incorporar transacciones de saldo, comisiones e impuestos verificables, devoluciones y disputas por movimiento, importe, moneda, fecha y referencia al cargo. Un acumulado posterior no permite saber cuándo ocurrió la devolución. |
| Liquidaciones | Registrar payout, estado, fecha, referencia bancaria y transacciones incluidas. Conciliar saldo inicial, movimientos y saldo final por moneda, con diferencias y ajustes visibles. Separar el corte por pago del corte de liquidación. |
| Facturación | Revisar IVA, clave CFDI, factura individual y global, sustituciones y cancelaciones con el propietario y su asesor. Guardar referencia y estado con acceso restringido y separar datos del receptor. |

Siguiente mejora propuesta: lector de solo lectura con permiso dedicado para movimientos de saldo y payouts, más un registro append-only que deduplique por ID canónico y conserve fuente, fecha y huella. Exportar ventas y movimientos de saldo por separado y conciliarlos por referencias, con excepciones explícitas. No activar permisos Stripe, fijar tratamiento fiscal ni ampliar los datos almacenados en esta PR.
