# Bootstrap 03 · de seis despliegues cerrados a la aceptación comercial

La [siguiente intervención de lanzamiento](COMMERCIAL_ALDANTE_LAUNCH_INTERVENTIONS.md) consolida el diagnóstico posterior y prepara la sonda interna, recuperación y compra individual.

## Evidencia del propietario

| Destino | Resultado comunicado |
| --- | --- |
| Storage | Procedencia `control-plane-correlated`, salida 0. Expediente `bootstrap03-data-provenance.3zyMVn`. |
| Receiver | Procedencia `control-plane-correlated`, `failed: []`, salida 0. Expediente `bootstrap03-receiver-acceptance.3KTMve`. |
| Finance User | Procedencia verificada previamente por el propietario. Conservar su expediente original. |
| Webhook, Worker y Publisher | BUILD y SERVICE completados sin errores en el primer intento. Las tres Functions están ACTIVE. ZIP administrados idénticos a los aprobados y `control-plane-correlated`, `failed: []`, salida 0 en cada caso. Expediente `bootstrap03-finance-final-acceptance.ZvrQDS`. |

El propietario también confirmó IAM F y G aplicados con verificación independiente, y UBLA habilitado y prevención pública `enforced` en el bucket administrado de Finanzas. Siguen pendientes la atestación firmada, los campos ausentes de Cloud Build, los permisos efectivos de las identidades reales y las seis respuestas internas `503 LIVE_CLOSED`. No hay que repetir aprovisionamientos, compilaciones, cotejos de procedencia ni ensayos financieros ya acreditados.

## Cloud Shell · una intervención de lectura

Ejecutar con Node 24.22.1, el commit revisado y la cuenta existente de lectura. El bloque guarda estados HTTP por separado. Si una lectura falla, conserva el diagnóstico privado y continúa las demás. Un 403, 404 o error de transporte queda pendiente de interpretación. Los cuerpos pueden contener políticas e identidades y se mantienen fuera de Git. Este bloque no invoca los seis handlers.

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
  out=$(mktemp -d "$private/bootstrap03-launch-readback.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  token=$(gcloud auth print-access-token)
  test -n "$token"
  get() {
    local label=$1 url=$2 rc=0
    printf 'Authorization: Bearer %s\n' "$token" |
      curl --silent --show-error --max-time 30 --header @- --output "$out/$label.json" \
        --write-out '%{http_code}\n' "$url" > "$out/$label.http" || rc=$?
    printf '%s\n' "$rc" > "$out/$label.transport"
  }
  for project in aldante-data aldante-finance; do
    gcloud projects get-ancestors "$project" --format=json > "$out/$project-ancestors.json" \
      2> "$out/$project-ancestors.stderr" || printf '%s\n' "$?" > "$out/$project-ancestors.exit"
    gcloud projects get-iam-policy "$project" --format=json > "$out/$project-iam.json" \
      2> "$out/$project-iam.stderr" || printf '%s\n' "$?" > "$out/$project-iam.exit"
    db="https://firestore.googleapis.com/v1/projects/$project/databases/(default)"
    get "$project-firestore" "$db"
    get "$project-backup-schedules" "$db/backupSchedules"
  done
  {
    printf 'aldante-data\taldante-planner-storage-v1\n'
    node scripts/aldante-closed-acceptance.cjs remaining | jq -r '.[]|[.project,.functionId]|@tsv'
  } | while IFS=$'\t' read -r project id; do
    run="https://run.googleapis.com/v2/projects/$project/locations/us-central1/services/$id"
    get "$id-service" "$run"
    get "$id-iam" "$run:getIamPolicy?options.requestedPolicyVersion=3"
  done
  get data-auth 'https://identitytoolkit.googleapis.com/admin/v2/projects/aldante-data/config'
  get data-appcheck 'https://firebaseappcheck.googleapis.com/v1/projects/540357680294/apps/1:540357680294:web:0c412cb9616ef4ec13e867/recaptchaEnterpriseConfig'
  get data-planner-bucket 'https://storage.googleapis.com/storage/v1/b/aldante-data-planner'
  unset token
  (cd "$out"; sha256sum -- ./* > SHA256SUMS)
)
```

Revisar también paginación, reglas e índices ya acreditados y cobertura de alertas, usando los expedientes existentes cuando no haya deriva. Usar la lectura de IAM directo para seleccionar candidatos. Cotejar roles, herencia de proyecto/carpeta/organización, condiciones, deny y PAB con permisos ya disponibles. Cotejar revisión, ingreso interno y cero montajes de secretos sin extraer secretos. El comando de política de proyecto aporta contexto. Para condiciones no resueltas solicitar lectura de política v3 y mantener el resultado pendiente hasta verificarlo.

## Una aceptación interna, con el mismo par origen e identidad

Preparar una ficha privada con seis filas, una por servicio y revisión observada. Por fila conservar URL HTTPS observada, origen de red interno admitido, correo y Unique ID del invocador existente, audiencia y recibos de permisos. Usar el mismo origen y principal para todas las filas que lo admitan. Los demás destinos quedan pendientes hasta identificar un par viable. La sesión Cloud Shell y la política directa por sí solas no acreditan ni ingress ni permiso efectivo.

1. Desde el origen ya aprobado y con las credenciales **de su propia identidad**, comprobar `run.routes.invoke` con `POST https://run.googleapis.com/v2/projects/PROJECT/locations/us-central1/services/SERVICE:testIamPermissions` y cuerpo `{"permissions":["run.routes.invoke"]}`. Es una lectura de permisos mediante OAuth de la identidad real. Cotejar también la red en ese mismo origen. No copiar credenciales ni habilitar impersonación para completar la matriz.
2. Tras autorización de invocación, ejecutar [la sonda existente](COMMERCIAL_ALDANTE_CLOSED_ACCEPTANCE.md#2--inventario-de-la-vía-interna-y-prueba-de-cierre) para cada fila viable, fijando `APPROVED_INTERNAL_RUN_URL`, `APPROVED_RUNTIME_CALLER` y `PRIVATE_PROBE_DIR`. Agrupar por origen. Aceptar solo 503 y JSON exacto `{"error":"LIVE_CLOSED"}`, con revisión cotejada antes y después. Registrar clasificación de errores por fila. Un 401/403 deja pendiente el handler.
3. En un candidato funcional posterior autorizado aparte, probar las operaciones mínimas con identidades reales y dos cuentas sintéticas: lectura y transacción de Datos, preferencias y archivos autorizados, revocación desde Finanzas, aislamiento y rechazo cruzado. Para permisos destructivos o de secretos usar simulación o lectura de políticas. El artefacto cerrado acredita arranque y rechazo, no las operaciones del candidato funcional.

## Preparación paralela

| Bloque | Preparar y acreditar antes de habilitar |
| --- | --- |
| Auth de Datos | Una autoridad `aldante-data`. Cotejar dominio, retornos, Google y Email/Password, enlace de verificación y recuperación, UID estable, revocación, rechazo de otro proyecto y aislamiento. Mantener admisiones cerradas. Verificar qué formularios pueden crear identidades aunque la admisión de aplicación esté cerrada. |
| App Check | Cotejar app `1:540357680294:web:0c412cb9616ef4ec13e867`, Enterprise, orígenes HTTPS y restricciones de API. Probar token ausente, inválido y de otra app con Auth válido. Observar métricas y revisar el impacto antes de autorizar enforcement. |
| OIDC | Cotejar URLs observadas, audiencias distintas y sujetos numéricos para Scheduler → Worker, Scheduler → Publisher, Publisher → Receiver. Verificar firma, issuer, `aud`, `sub` y rechazo de replay con servicios autorizados. Preparar bindings de invocación y jobs por separado, con tareas detenidas hasta la autorización operativa. |
| Acceso web y webhook | El navegador y Stripe necesitan una ruta compatible con el ingreso del destino. Resolver cómo alcanzar los endpoints estrictamente necesarios sin abrir los servicios internos. Verificar con la arquitectura aprobada Auth, App Check, firma, idempotencia, aislamiento y cierre. Los seis despliegues internos no prueban esa conectividad. |
| Protección y recuperación | Confirmar reglas denegadas directas e índices, UBLA, prevención pública y acceso mínimo. Revisar delete protection, PITR, programación de backups y retención para cada base. Cotejar presupuestos y alertas de 300 MXN Datos / 200 MXN Finanzas con la configuración existente. Antes de cobrar, acreditar una ruta de restauración aislada para datos y recibos financieros, y un objetivo de recuperación y costes aceptados. PITR y backups se evalúan juntos; una política activa no acredita una restauración. Cualquier cambio o restauración requiere autorización independiente. |

## Ruta crítica al primer ingreso

1. **En paralelo:** concluir la aceptación cerrada viable, cerrar el diseño de conectividad y preparar Auth, App Check y OIDC. El propietario revisa simultáneamente oferta, impuestos, CFDI, privacidad, soporte y aprobación exacta de documentos. Conservar las evidencias históricas.
2. **Aceptación privada funcional:** autorizar configuración, secreto, ruta externa, despliegue y pruebas con alcances separados. Verificar accesos, aislamiento, permisos reales, reconciliación de pago y derecho Premium, reintentos y cierre de emergencia. Acreditar alertas y recuperación. Mantener facturación y altas públicas cerradas durante esta fase.
3. **Primera compra limitada:** obtener aprobación fiscal, jurídica, comercial y operativa y verificar configuración Live exacta, cuenta/catálogo, dominio y firma de webhooks, información visible de precio y vigencia, evidencia de consentimiento, soporte, devoluciones y conciliación. Si el propietario elige la compra individual sin renovación, usar únicamente el contrato de compra individual validado y bloquear recurrencia y cobros posteriores. La apertura comercial y el primer cobro requieren su propia autorización. Si se decide ofrecer renovación desde el inicio, son indispensables sus avisos, evidencia de entrega, veto efectivo y cancelación antes de habilitarla.
4. **Después del primer ingreso:** ampliar admisiones, automatizar conciliación y facturación donde el procedimiento manual aprobado ya cumpla el alcance, ampliar pruebas de recuperación y pulir UX e informes. La atestación firmada y la resolución de campos opcionales de Cloud Build siguen pendientes. Si el propietario exige atestación como requisito de seguridad de la release, pasa a ser condición de apertura.

[Identidad unificada](COMMERCIAL_ALDANTE_UNIFIED.md) · [Compra individual](COMMERCIAL_ALDANTE_INDIVIDUAL_PAYMENTS.md) · [Aceptación y preparación comercial](COMMERCIAL_ALDANTE_LAUNCH_READINESS.md)
