# Aldante · candidato y preparación paralela de lanzamiento

La [ruta al primer ingreso](COMMERCIAL_ALDANTE_FIRST_REVENUE.md) consolida la aceptación interna y las lecturas de recuperación pendientes.

La [sonda por Workflows](COMMERCIAL_ALDANTE_WORKFLOWS_PROBE.md) es la vía preferente tras la confirmación de Auth y App Check del propietario. Los Jobs quedan como alternativa.

Base revisada: `7c3c16a039c226e57bf8c98f61415b646cabee1e`. El propietario aprobó conceptualmente dos Jobs temporales, con todas las mutaciones y ejecuciones pendientes de autorización. También confirmó la inicialización de Firebase Authentication en Datos y la habilitación de Email/Password. Google y su correo público de soporte se están configurando. El 404 histórico se conserva como evidencia del diagnóstico previo. Los seis despliegues acreditados permanecen cerrados.

## 1 · una lectura agrupada para sondas y Auth/App Check

Partir de los expedientes de Bootstrap 03. Leer solo las nuevas precondiciones. Guardar salidas privadas fuera de Git. Un fallo queda registrado por archivo. No habilitar APIs como consecuencia de esta lectura.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/aldante-launch-candidate.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  read_cli() {
    local label=$1 rc=0
    shift
    "$@" > "$out/$label.json" 2> "$out/$label.stderr" || rc=$?
    printf '%s\n' "$rc" > "$out/$label.exit"
  }
  for p in aldante-data aldante-finance; do
    read_cli "$p-apis" gcloud services list --enabled --project="$p" --format=json
    read_cli "$p-network" gcloud compute networks list --project="$p" --format=json
    read_cli "$p-subnets" gcloud compute networks subnets list --project="$p" --filter=region:us-central1 --format=json
    read_cli "$p-probe-account" gcloud iam service-accounts describe "aldante-closed-probe@$p.iam.gserviceaccount.com" --project="$p" --format=json
    read_cli "$p-probe-job" gcloud run jobs describe aldante-closed-probe --region=us-central1 --project="$p" --format=json
  done
  token=$(gcloud auth print-access-token)
  test -n "$token"
  get() {
    local label=$1 url=$2 rc=0
    printf 'Authorization: Bearer %s\n' "$token" |
      curl --silent --show-error --max-time 30 --header @- --header 'x-goog-user-project: aldante-data' \
        --output "$out/$label.json" --write-out '%{http_code}\n' "$url" > "$out/$label.http" || rc=$?
    printf '%s\n' "$rc" > "$out/$label.transport"
  }
  get auth-config 'https://identitytoolkit.googleapis.com/admin/v2/projects/aldante-data/config'
  get google-idp 'https://identitytoolkit.googleapis.com/admin/v2/projects/aldante-data/defaultSupportedIdpConfigs/google.com'
  get app-check 'https://firebaseappcheck.googleapis.com/v1/projects/540357680294/apps/1:540357680294:web:0c412cb9616ef4ec13e867/recaptchaEnterpriseConfig'
  unset token
  node scripts/aldante-launch-routes.cjs > "$out/routes.json"
  (cd "$out"; sha256sum ./*.json ./*.exit ./*.http ./*.transport ./*.stderr > SHA256SUMS)
)
```

Cotejar con la consola Auth, el proveedor Google y soporte público, dominios autorizados y retornos de verificación/recuperación. Las respuestas administrativas pueden contener valores sensibles. Guardarlas en el expediente privado y compartir únicamente estados filtrados. Cotejar App Check Enterprise con la app exacta, referentes HTTPS, TTL y clave pública. En aceptación separada probar dos cuentas sintéticas, UID estable y revocación, tokens de otro proyecto, App Check ausente o incorrecto y admisión cerrada. Observar métricas antes de enforcement.

## 2 · planes ejecutables de las sondas

Usar [creación y ejecución del Job por separado](COMMERCIAL_ALDANTE_LAUNCH_INTERVENTIONS.md#sonda-interna--dos-jobs-de-una-tarea), con una sola tarea y cero reintentos. Para cada proyecto reutilizar una subred elegible si la lectura previa lo permite. Si no, preparar una VPC de propósito único con subred privada regional /26 y Private Google Access. Seleccionar un CIDR sin solapamientos, validar DNS, rutas y políticas efectivas de egress, y mantener sin IP pública, NAT ni conectores. Los cargos dependen de región, segundos facturados, CPU, memoria, logs, red y egress. Por dos ejecuciones de una tarea y tope de 180 s, la envolvente de cómputo es 360 vCPU-s y 90 GiB-s a los límites configurados, más tiempo/cargos de infraestructura que el proveedor facture. Cotejar precios y cuota gratuita aplicable. Evitar recursos permanentes para esta sonda.

**Infraestructura, identidad e IAM son autorizaciones distintas.** El siguiente bloque es únicamente para recursos que falten y con nombres confirmados ausentes. Después de cada creación registrar los identificadores y verificar antes de continuar. Si Compute falta, su habilitación también requiere autorización. Usar la misma identidad del operador solo para administración, no en el runtime.

```bash
# Tras autorización específica de API y red, cuando no exista red elegible.
project=${APPROVED_PROBE_PROJECT:?}
case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
gcloud services enable compute.googleapis.com --project="$project"
gcloud compute networks create aldante-closed-probe --project="$project" --subnet-mode=custom
gcloud compute networks subnets create aldante-closed-probe --project="$project" --region=us-central1 \
  --network=aldante-closed-probe --range="${APPROVED_PROBE_CIDR:?}" --enable-private-ip-google-access

# Tras autorización independiente de identidad.
gcloud iam service-accounts create aldante-closed-probe --project="$project"

# Tras autorización de IAM y revisión de la política previa por servicio.
case "$project" in
  aldante-data) ids=(aldante-planner-storage-v1 aldante-entitlement-receiver-v1) ;;
  aldante-finance) ids=(aldante-billing-live-v1 aldante-billing-live-webhook-v1 aldante-commercial-reconcile-v1 aldante-entitlement-publisher-v1) ;;
esac
for id in "${ids[@]}"; do
  gcloud run services add-iam-policy-binding "$id" --project="$project" --region=us-central1 \
    --member="serviceAccount:aldante-closed-probe@$project.iam.gserviceaccount.com" --role=roles/run.invoker
done
```

Para aprobar IAM, conservar políticas previas, etags, Unique ID de la sonda y delta por servicio. Omitir los vínculos ya existentes. No conceder `run.invoker` de proyecto ni permisos de lectura de datos, secretos, despliegue o impersonación a las sondas. Si el operador carece de `actAs` o permisos de red, revisar los recursos y permisos exactos por separado. La ejecución requiere confirmar identidad, la ruta interna, el digest de imagen y la huella de la lista de URLs. Ante pérdida de acuse, consultar ejecuciones existentes antes de repetir.

**Retirada autorizada aparte.** Verificar que no quedan ejecuciones activas. Retirar solo los vínculos creados por la intervención, cotejando cada política posterior con su recibo y preservando la política actual ajena a la sonda. Usar la lista de servicios aprobada y comprobada, que puede ser un subconjunto de los seis si se reutilizaron vínculos.

```bash
project=${APPROVED_PROBE_PROJECT:?}
case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
gcloud run jobs executions list --job=aldante-closed-probe --region=us-central1 --project="$project"
# Tras confirmar inactividad y recibir autorización de retirada:
gcloud run jobs delete aldante-closed-probe --region=us-central1 --project="$project"
# Para cada APPROVED_PROBE_IMPOSED_BINDING cotejado contra el recibo original:
binding=${APPROVED_PROBE_IMPOSED_BINDING:?}
case "$project:$binding" in
  aldante-data:aldante-planner-storage-v1|aldante-data:aldante-entitlement-receiver-v1|\
  aldante-finance:aldante-billing-live-v1|aldante-finance:aldante-billing-live-webhook-v1|\
  aldante-finance:aldante-commercial-reconcile-v1|aldante-finance:aldante-entitlement-publisher-v1) ;;
  *) exit 2 ;;
esac
gcloud run services remove-iam-policy-binding "$binding" --region=us-central1 \
  --project="$project" --member="serviceAccount:aldante-closed-probe@$project.iam.gserviceaccount.com" --role=roles/run.invoker
# Solo si identidad y red fueron creadas exclusivamente para la sonda y se autoriza retirarlas:
gcloud iam service-accounts delete "aldante-closed-probe@$project.iam.gserviceaccount.com" --project="$project"
gcloud compute networks subnets delete aldante-closed-probe --region=us-central1 --project="$project"
gcloud compute networks delete aldante-closed-probe --project="$project"
```

No deshabilitar Compute automáticamente. Verificar dependencias antes de retirar cualquier recurso. La evidencia final debe separar permisos, ruta interna y 503 por revisión.

## 3 · costes, PITR, backups y restauración

Usar `node scripts/aldante-launch-estimate.cjs "$PRIVATE_COST_INPUT"`. JSON privado con claves `aldante-data` y `aldante-finance`. Por proyecto, completar `databaseGiB`, crecimiento previsto `growthGiB`, tamaño medio estimado `pitrGiB` y de cada copia `backupGiB`, tarifas regionales ya convertidas a MXN `pitrMxnGiBMonth`, `backupMxnGiBMonth`, `restoreMxnGiB`, costes restantes `otherMxnMonth` y coste de sonda `probeMxn`. El cálculo estima siete copias simultáneas, PITR, restauración de prueba y primera mensualidad frente a los presupuestos de 300/200 MXN. Incluir logs de prueba, tráfico y retención de la base restaurada en los otros costes. Los resultados son proyecciones, sujetas a medición y tarifario. [Precios de Firestore](https://cloud.google.com/firestore/pricing)

Revisar y aprobar por proyecto `(default)`, PITR y backup diario de siete días. Los [comandos de protección y restauración](COMMERCIAL_ALDANTE_LAUNCH_INTERVENTIONS.md#firestore--propuesta-para-aprobar-por-base) se aplican a cada proyecto con su propia aprobación. El destino de restauración usa otra base aislada, no se configura en los runtimes y requiere autorización propia para creación y retirada. Medir RPO/RTO, cotejar datos sintéticos, recibos e índices y documentar el resultado antes de la primera admisión. No repetir inventarios con evidencia vigente.

## 4 · conectividad mínima y compra individual

| Alternativa | Coste y riesgo |
| --- | --- |
| Ingreso directo Gen2 para Storage, User y Webhook | Menos componentes y sin balanceador dedicado. Expone tres endpoints al perímetro público. Su aceptación exige Auth revocable, App Check, CORS exacto, firma Stripe sobre cuerpo bruto y guardas de método, cuota y estado. |
| Balanceador externo y serverless NEG | Control de perímetro y opción de Cloud Armor según producto y compatibilidad. Añade coste fijo, DNS/TLS, configuración por proyecto y validación de encaminamiento. |
| Fachada HTTPS pequeña | Superficie pública dedicada y destinos internos. Añade código, saltos, autenticación entre servicios, red y su propio despliegue. Requiere probar que los bytes de Stripe llegan intactos. |

Para el lanzamiento limitado, propongo **ingreso directo solo en esos tres roles**, condicionado a pruebas de abuso y rechazo de rutas, CORS, Auth/App Check y firma. Receiver, Worker y Publisher quedan internos. Esta propuesta se puede descartar si el propietario prefiere un control de perímetro previo. `node scripts/aldante-launch-routes.cjs` genera el mapa local de revisión. El build web solo selecciona los endpoints Gen2 con `routes: "gen2-direct-v1"` en la configuración **unificada firmada de Hosting**. Los endpoints quedan fijos por proyecto y rol. Los candidatos históricos mantienen su ruta. Revisar la URI real de cada Function y su coincidencia antes de aprobar el nuevo candidato. No se aplica ingreso desde estas herramientas locales.

Tras aprobar privacidad, identidad fiscal, IVA/CFDI, precio y consentimiento, preparar catálogo Live: precio exacto `one_time` de 9900 unidades menores MXN, Checkout en modo `payment`, tarjeta sin guardado, términos válidos y conciliación canónica antes de acreditar el período. Revisar endpoint de Stripe, firma y idempotencia, y credenciales restringidas separadas. Probar en aceptación privada devolución/disputa, vencimiento, datos conservados y cierre. Permitir el primer pago solo con autorización independiente de admisión, apertura y cobro. Mantener bloqueadas suscripciones, schedules y renovaciones. [Contrato individual](COMMERCIAL_ALDANTE_INDIVIDUAL_PAYMENTS.md)

## 5 · expediente mensual y CSV privado

Mantener `scripts/aldante-fiscal.cjs` como lector firmado del registro de ventas y anotaciones. Obtener los movimientos canónicos mediante export autorizado y conservar el extracto original. El normalizador/conciliador acepta los importes en unidades menores y conserva movimientos por ID y fecha. La nueva salida CSV queda ordenada para revisión y marca registros sin referencia válida. Generar los dos archivos con rutas nuevas, fuera de Git:

```bash
umask 077
node scripts/aldante-monthly-ledger.cjs "${PRIVATE_MONTHLY_SNAPSHOT:?}" \
  "${NEW_PRIVATE_MONTHLY_REPORT:?}" "${NEW_PRIVATE_MOVEMENTS_CSV:?}"
```

Conservar ventas, comisiones, devoluciones, disputas y liquidaciones por separado. Cotejar referencias de cargo con el registro autorizado, y payout con extracto bancario. El cuadre local no acredita completitud del extracto, ingreso bancario ni tratamiento fiscal. Si se interrumpe la escritura del CSV, conservar el JSON emitido y generar el par de archivos con nombres nuevos para la conciliación siguiente.
