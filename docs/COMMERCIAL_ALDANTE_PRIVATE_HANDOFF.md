# Aldante · cierre de identidad y pruebas de servicio

El [relay privado y los secretos pendientes](COMMERCIAL_ALDANTE_PRIVATE_RELAY.md) recogen el inventario confirmado por el propietario y la vía elegida.

El propietario confirmó A y B con UIDs distintos y correos verificados. A quedó vinculada a Google y volvió a acceder conservando su UID. B accedió independientemente por Email/Password. La herramienta privada obtuvo tokens App Check, el registro público permaneció deshabilitado y el propietario verificó la retirada de localhost. Los dos expedientes de identidad y cierre se conservan en privado. No repetir el enlace ni reabrir localhost. La emisión de App Check queda acreditada para la herramienta. La validación del token contra Storage y User y la revocación de sesión en esos servicios son pruebas pendientes.

## 1 · una intervención de solo lectura

Ejecutar desde Cloud Shell con Node 24.22.1, el commit revisado y una identidad de lectura ya autorizada. Reutilizar las URLs observadas y los expedientes de las seis Functions. El bloque recoge la red del Publisher en su revisión activa, la política de Receiver y los insumos que faltan para construir el manifiesto. No lee valores de secretos, sesiones ni datos de clientes. Guardar las capturas fuera de Git. Un 403 deja el recurso sin verificar.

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
  out=$(mktemp -d "$private/aldante-private-handoff.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  capture() {
    local label=$1 rc=0
    shift
    "$@" > "$out/$label.json" 2> "$out/$label.stderr" || rc=$?
    printf '%s\n' "$rc" > "$out/$label.exit"
  }
  capture publisher gcloud run services describe aldante-entitlement-publisher-v1 \
    --project=aldante-finance --region=us-central1 --format=json
  capture receiver gcloud run services describe aldante-entitlement-receiver-v1 \
    --project=aldante-data --region=us-central1 --format=json
  capture receiver-iam gcloud run services get-iam-policy aldante-entitlement-receiver-v1 \
    --project=aldante-data --region=us-central1 --format=json
  if revision=$(jq -er '.status.latestReadyRevisionName | select(test("^aldante-entitlement-publisher-v1-[a-z0-9-]+$"))' "$out/publisher.json"); then
    capture publisher-revision gcloud run revisions describe "$revision" \
      --project=aldante-finance --region=us-central1 --format=json
  fi
  capture publisher-identity gcloud iam service-accounts describe aldante-publisher@aldante-finance.iam.gserviceaccount.com \
    --project=aldante-finance --format=json
  # Usar únicamente el correo del Scheduler previsto en los expedientes existentes.
  if [[ -n ${REVIEWED_SCHEDULER_ACCOUNT:-} ]]; then
    [[ $REVIEWED_SCHEDULER_ACCOUNT =~ ^[a-z0-9-]+@aldante-finance[.]iam[.]gserviceaccount[.]com$ ]]
    capture scheduler-identity gcloud iam service-accounts describe "$REVIEWED_SCHEDULER_ACCOUNT" \
      --project=aldante-finance --format=json
  fi
  for project in aldante-data aldante-finance; do
    capture "$project-network-apis" gcloud services list --enabled --project="$project" \
      --filter='config.name:(compute.googleapis.com OR vpcaccess.googleapis.com)' --format=json
  done
  capture finance-apps firebase apps:list WEB --project aldante-finance --json --non-interactive
  for secret in CUSTOMER CHECKOUT READ WEBHOOK ENTITLEMENT; do
    capture "$secret-versions" gcloud secrets versions list "ALDANTE_$secret" \
      --project=aldante-finance --format=json
  done
  (cd "$out"; sha256sum ./*.json ./*.exit ./*.stderr > SHA256SUMS)
)
```

### Decidir Publisher → Receiver antes de desplegar

Cotejar la revisión que sirve el tráfico de Publisher, su cuenta y Unique ID, su VPC/connector y modo de egress. Revisar que la URL observada de Receiver, su ingreso interno y su audiencia OIDC son los exactos. Confirmar `run.routes.invoke` para Publisher en ese servicio, mediante evidencia efectiva ya disponible o consulta autorizada. Una política directa vacía no descarta herencia. La sonda anterior validó Workflows dentro de cada proyecto, mientras que Publisher y Receiver están en proyectos distintos.

Si no hay una ruta acreditada, conservar la comunicación cerrada. La primera alternativa es reutilizar una Shared VPC admitida por Cloud Run para ese destino, con egress y acceso privado a la URL exacta. Confirmar que la ruta es válida en ambos proyectos y presupuestar dependencias. Si no hay red compatible, comparar una ruta privada aprobada, como PSC con balanceador interno, con su coste y alcance. No confundir OIDC válido con ingreso aceptado. Aprobar red e IAM por separado antes de probar. [Ingreso interno y redes de Cloud Run](https://cloud.google.com/run/docs/securing/ingress)

Después de una autorización de prueba, ejecutar un único caso desde la identidad y red reales de Publisher. Vincular log y revisión receptora, exigir OIDC con sujeto numérico, audiencia y firma exactos, y verificar que una entrega repetida conserva la misma revisión sin un segundo efecto. Si no hay un origen Publisher funcional autorizado, dejar la prueba pendiente. Las pruebas locales cubren entrega firmada, rechazo de sujeto incorrecto, respuesta perdida y aislamiento con un transporte simulado.

## 2 · insumos para el manifiesto cerrado

| Insumo | Dónde obtenerlo y cómo cerrar el pendiente |
| --- | --- |
| Finanzas: App ID y cuentas | Seleccionar la App Web exacta del inventario. Usar las seis identidades dedicadas del expediente anterior y extraer los Unique ID de Publisher y Scheduler de los resultados de lectura. Si Scheduler no tiene identidad aprobada, dejar ese campo pendiente. |
| Referencias de secretos | Seleccionar versiones explícitas y habilitadas de los listados. Guardar el nombre numérico completo. Una lista vacía, deshabilitada o sin acceso sigue pendiente. Nunca usar `access` ni `latest`. |
| Catálogo objetivo | En el Dashboard de Stripe, mediante una lectura del propietario, cotejar cuenta, producto y precio objetivo: `one_time`, 9900 unidades menores MXN, sin recurrencia. Guardar IDs solo en el expediente privado. Confirmar coherencia con la oferta, impuestos y comprobantes antes de cualquier uso. |
| Origen, endpoints y clave | Reutilizar el origen HTTPS aprobado, las seis URLs del expediente original y la clave pública Ed25519 custodiada. Cotejar la huella con `openssl pkey -pubin -in "$PRIVATE_PUBLICATION_PUBLIC_KEY" -outform DER | sha256sum`. No leer la clave privada. |
| Release y cinco HTML | Aportar bytes exactos y SHA-256 del manifiesto de artefactos revisado. Preparar los cinco HTML con los textos y datos públicos aprobables, conservando el expediente y su revisión. No sustituir la huella de la release por el commit. |

Si faltan los HTML finales de revisión individual, prepararlos localmente con sus fuentes privadas y datos aprobables. Este comando no concede aprobación jurídica ni publica:

```bash
node scripts/prepare-aldante-individual-legal.cjs prepare "${PRIVATE_LEGAL_PUBLIC_DATA:?}" \
  "${PRIVATE_INDIVIDUAL_LEGAL_SOURCES:?}" "${REVIEWED_COMMERCIAL_ORIGIN:?}" "${NEW_PRIVATE_LEGAL_REVIEW_DIR:?}"
```

Al completar la tabla, usar los [comandos de ensamblaje existentes](COMMERCIAL_ALDANTE_PRIVATE_IDENTITY.md#2--ensamblar-el-manifiesto-con-hechos-comprobados). El constructor conserva `fiscalMode: pending` y todos los controles cerrados. Las referencias ausentes impiden completar el archivo. No inventar datos ni cargar versiones para que pase el constructor.

## 3 · una aceptación funcional privada, luego una compra autorizada

Usar los [contratos agrupados de aceptación](COMMERCIAL_ALDANTE_PRIVATE_ACCEPTANCE.md) con los dos UIDs ya comprobados y las URLs custodiadas. Mantener los seis servicios internos durante las pruebas previas, con un origen privado aprobado. Cotejar que Storage y User acepten las sesiones de A y B y un token App Check de la app exacta. Probar token ausente, app o proyecto ajenos, origen incorrecto y solicitud no autorizada. Cada usuario debe observar solo sus datos. Autorizar por separado la revocación de una sesión sintética y comprobar el rechazo de su token anterior y la continuidad de la otra cuenta. Registrar revisión, estado, alcance y evidencia sanitizada. El candidato funcional no está desplegado. Los 503 vigentes acreditan cierre.

Antes de solicitar la primera compra individual, cerrar este checklist en paralelo:

- **Fiscal.** Confirmar precio de 99 MXN e impuestos, tratamiento de IVA, clave CFDI, facturación individual/global, devoluciones y disputas. Aprobar la conciliación y cotejo bancario con el export privado.
- **Legal.** Aprobar los cinco HTML exactos, identidad y domicilio, privacidad/ARCO, soporte, alcance y vigencia del pago único, consentimiento, cancelación y devoluciones. Autorizar publicación por separado.
- **Operación.** Aprobar catálogo y versiones restringidas, rutas externas exactas y guardas verificadas, firma del webhook, recuperación de acuse incierto, idempotencia, alertas, restauración y cierre. Conservar las cuentas no admitidas fuera del alcance.
- **Compra.** Autorizar de forma independiente la admisión y el único cargo. Acreditar derecho Premium de un período desde el pago conciliado, factura de Stripe cuando corresponda y conservación de datos al vencer. Mantener bloqueados guardado para uso futuro, suscripciones, schedules y renovaciones automáticas. [Modelo de compra individual](COMMERCIAL_ALDANTE_INDIVIDUAL_PAYMENTS.md)
