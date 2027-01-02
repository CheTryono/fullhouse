# Aldante · cierre interno y ruta al primer ingreso

La [aceptación privada funcional](COMMERCIAL_ALDANTE_PRIVATE_ACCEPTANCE.md) prepara los contratos de los seis destinos y las pruebas previas a cualquier apertura.

El propietario confirmó **6/6 respuestas HTTP 503 con JSON exacto `{"error":"LIVE_CLOSED"}`, 6/6 revisiones correlacionadas con Cloud Logging y 2/2 ejecuciones exitosas** de Workflows. También confirmó la retirada **10/10**: dos Workflows, seis vínculos IAM y dos identidades. Los seis servicios permanecieron intactos, con ingreso interno y Live cerrado. Las evidencias de ejecución, correlación y retirada se conservan en el expediente privado del propietario. Esta aceptación acredita los handlers cerrados en las revisiones observadas. Los permisos efectivos de futuras identidades funcionales, la atestación firmada y los campos ausentes de Cloud Build siguen pendientes. No repetir las sondas ni restaurar sus permisos.

## Protección de Firestore confirmada por el propietario

Protección 4/4. PITR activo en `aldante-data` y `aldante-finance`, con backups diarios de retención `604800s` y protección contra eliminación conservada. El propietario mantiene el expediente privado de aplicación y reanudación. El escenario presupuestario provisional fue autorizado. El coste real queda por medir. La restauración aislada espera una primera copia utilizable. No volver a habilitar PITR ni crear schedules.

## Siguiente intervención agrupada de solo lectura

Reutilizar el expediente vigente de Auth, App Check y despliegues. El bloque recoge configuración y capacidad de recuperación de Firestore en los dos proyectos y, opcionalmente, evidencia del catálogo de precios. No enumera usuarios ni documentos. Ejecutar con Node 24.22.1, el commit revisado y la cuenta existente de lectura. Las salidas se mantienen fuera de Git.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/aldante-first-revenue-readiness.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  token=$(gcloud auth print-access-token)
  test -n "$token"
  query() {
    local label=$1 url=$2 rc=0
    shift 2
    printf 'Authorization: Bearer %s\n' "$token" |
      curl --silent --show-error --max-time 45 --header @- \
        --output "$out/$label.json" --write-out '%{http_code}\n' "$@" "$url" > "$out/$label.http" || rc=$?
    printf '%s\n' "$rc" > "$out/$label.transport"
  }
  for project in aldante-data aldante-finance; do
    db="https://firestore.googleapis.com/v1/projects/$project/databases/(default)"
    query "$project-db" "$db"
    query "$project-schedules" "$db/backupSchedules"
    monitor="https://monitoring.googleapis.com/v3/projects/$project"
    query "$project-descriptors" "$monitor/metricDescriptors" --get \
      --data-urlencode 'filter=metric.type = starts_with("firestore.googleapis.com/storage/")'
    if [[ -n ${APPROVED_FIRESTORE_BYTES_METRIC:-} ]]; then
      [[ $APPROVED_FIRESTORE_BYTES_METRIC =~ ^firestore[.]googleapis[.]com/storage/[A-Za-z0-9_/]+$ ]]
      query "$project-storage-series" "$monitor/timeSeries" --get \
        --data-urlencode "filter=metric.type = \"$APPROVED_FIRESTORE_BYTES_METRIC\"" \
        --data-urlencode "interval.startTime=${MEASUREMENT_FROM_UTC:?}" \
        --data-urlencode "interval.endTime=${MEASUREMENT_UNTIL_UTC:?}"
    fi
  done
  if [[ -n ${APPROVED_FIRESTORE_CATALOG_SERVICE:-} ]]; then
    [[ $APPROVED_FIRESTORE_CATALOG_SERVICE =~ ^[A-Fa-f0-9-]+$ ]]
    query firestore-mxn-skus "https://cloudbilling.googleapis.com/v1/services/$APPROVED_FIRESTORE_CATALOG_SERVICE/skus" \
      --get --data-urlencode currencyCode=MXN
  fi
  unset token
  (cd "$out"; sha256sum -- ./* > SHA256SUMS)
)
```

### Estimación verificable y restauración

Seleccionar un descriptor que mida bytes de almacenamiento y comprobar su unidad, etiquetas del recurso y cobertura de `(default)`. Usar la serie completa o el tamaño en la consola si el descriptor no está disponible. Seguir `nextPageToken` cuando exista. Un resultado vacío, 403 o una serie sin etiquetas suficientes queda pendiente. Registrar el máximo reciente y el crecimiento previsto por proyecto. No sumar varias muestras temporales como si fueran bytes simultáneos.

Cotejar las tarifas vigentes aplicables a `us-central1`: PITR por GiB-mes, backup por GiB-mes y restauración por GiB. Registrar SKU, unidad, moneda, vigencia y fuente. Completar paginación del catálogo o usar el tarifario oficial si no se puede consultar la API. Para la estimación inicial, documentar los volúmenes de PITR y copia como escenarios basados en el tamaño medido y el crecimiento. Medir los volúmenes reales de PITR, backups y operación durante el primer ciclo y conservar el escenario provisional como referencia. Los 300 MXN de Datos y 200 MXN de Finanzas son presupuestos. Las alertas no limitan el gasto. [Precios Firestore](https://cloud.google.com/firestore/pricing)

```bash
(
  set -euo pipefail
  umask 077
  set -o noclobber
  node scripts/aldante-launch-estimate.cjs "${PRIVATE_COST_INPUT:?}" > "${NEW_PRIVATE_COST_REPORT:?}"
)
```

El archivo de entrada y sus unidades se describen en la [guía del candidato](COMMERCIAL_ALDANTE_LAUNCH_CANDIDATE.md#3--costes-pitr-backups-y-restauración). Medir el coste real del PITR y las copias ya configuradas. Antes de solicitar restauración, confirmar por lectura una copia `READY` que pertenezca a la base y ubicación aprobadas. Usar solo la sección de restauración de [los comandos de protección y restauración aislada](COMMERCIAL_ALDANTE_LAUNCH_INTERVENTIONS.md#firestore--propuesta-para-aprobar-por-base).

Para la restauración, fijar proyecto, origen exacto, base nueva sin clientes ni runtimes enlazados, región, límites de pruebas y coste de retención. Probar reglas, índices, aislamiento y consistencia de datos y recibos contra un conjunto sintético dentro del alcance. Medir el tiempo de restauración y la cobertura del punto recuperado. La retirada de la base aislada requiere su propia autorización. La estimación real sigue pendiente de bytes y tarifas observados.

## Seguimiento de operaciones Firestore

El verificador acepta `done:true` en la respuesta inicial. Conserva el nombre exacto de la operación, distingue error terminal de éxito y solicita un readback del recurso tras el éxito. Solo una respuesta pendiente requiere consulta adicional. El historial privado y los recibos previos se conservan. La creación de schedules puede devolver un recurso directo en vez de una operación. En ese caso, validar el schedule y confirmar su retención mediante lectura independiente.

```bash
# Verificador local. El archivo puede ser la respuesta inicial o una lectura posterior.
node scripts/aldante-firestore-operation.cjs "${PRIVATE_FIRESTORE_OPERATION_JSON:?}" \
  "${APPROVED_RECOVERY_PROJECT:?}" "${APPROVED_DATABASE_ID:?}"
```

Si devuelve `pending`, hacer un GET autenticado del nombre devuelto bajo `https://firestore.googleapis.com/v1/`. Escribir una captura privada nueva y pasar el nombre original como cuarto argumento del verificador. Si devuelve `done`, comprobar directamente el estado del recurso. Si devuelve `failed` o estado no verificado, conservar el acuse y diagnosticar antes de cualquier intervención nueva. Nunca reenviar una mutación para buscar otra respuesta.

## Aceptación privada y primer pago

| Bloque | Evidencia indispensable antes de cobrar |
| --- | --- |
| Auth y App Check | Reutilizar la configuración ya reportada. Con dos identidades sintéticas, validar Google y Email/Password, verificación y recuperación, UID estable, revocación, aislamiento y rechazo de alta o admisión no autorizada. Cotejar token Enterprise de la app correcta, rechazo de token ausente, ajeno o alterado, y métricas antes de enforcement. |
| Conectividad | Revisar el mapa de `node scripts/aldante-launch-routes.cjs` y confirmar URI observada, permisos y revisiones de los destinos seleccionados. La propuesta de ingreso directo de Storage, Finance User y Webhook requiere autorización y pruebas de perímetro. Acreditar CORS, Auth/App Check revocables, firma Stripe sobre cuerpo bruto y replay idempotente. Receiver, Worker y Publisher conservan ingreso interno y OIDC con audiencias y sujetos exactos. |
| Pago individual | Acreditar catálogo Live exacto de 9900 unidades menores MXN y precio `one_time`, Checkout `payment`, vigencia de un mes civil desde pago acreditado o extensión según el contrato, firma, factura Stripe cuando corresponda, conciliación canónica y derecho Premium aislado. Confirmar que no quedan método reutilizable adjunto, suscripciones, schedules ni cobros posteriores. Vencimiento conserva los datos. |
| Operación | Conservar recibos, reconciliar una respuesta incierta sin repetir la compra y probar cierre operativo. Revisar alertas, recuperación, atención manual y export privado de ventas y ajustes. |
| Fiscal, legal y comercial | El propietario debe aprobar IVA, clave, procedimiento CFDI individual/global y tratamiento de devoluciones y disputas. Revisar identidad, domicilio y soporte, ARCO, limitación y cambios del aviso. Aprobar los cinco documentos Live exactos y su publicación, oferta, precio final y consentimiento. El comprobante Stripe no acredita CFDI. |

Preparar en paralelo la ficha de recuperación aislada, el candidato web firmado y la compra única. Priorizar la sesión privada: confirmar dominios y endpoints previstos, autorizar un candidato cerrado para dos identidades sintéticas, y ejecutar la matriz de Auth/App Check y transporte en una intervención. Registrar por fila identidad sintética, revisión, origen, rechazo o permiso y hash de evidencia. Mantener Live y los nuevos registros comerciales cerrados. La ruta de navegador y Stripe debe validarse con las tres entradas externas propuestas y los tres servicios internos preservados.

```bash
# Preparación local del mapa cerrado para revisión. No crea endpoints ni activa ingreso.
(
  set -euo pipefail
  umask 077
  set -o noclobber
  node scripts/aldante-launch-routes.cjs > "${NEW_PRIVATE_ROUTE_REVIEW:?}"
  sha256sum "$NEW_PRIVATE_ROUTE_REVIEW"
)
```

La ficha de compra debe fijar alcance de identidad, proyecto, revisión, cuenta/catálogo Stripe, precio, moneda, términos y huellas exactas, vencimiento de autorización y procedimiento ante acuse incierto. Revisar por separado evidencia de webhook y conciliación, costos y soporte.  Autorizar por separado configuración y secretos, desplegar el candidato funcional, aceptar el recorrido privado y aprobar la admisión y el primer cobro real. Mantener bloqueada la recurrencia hasta su propia aprobación y aceptación. No repetir FIN-02, REN-01 ni FIRST-01. La aceptación interna de los seis servicios cerrados ya está completada. [Contrato de compra individual](COMMERCIAL_ALDANTE_INDIVIDUAL_PAYMENTS.md) · [Candidato de lanzamiento](COMMERCIAL_ALDANTE_LAUNCH_CANDIDATE.md)
