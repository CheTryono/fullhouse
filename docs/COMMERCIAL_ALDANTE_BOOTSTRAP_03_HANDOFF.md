# Bootstrap 03 · cierre de IAM y aceptación cerrada

La [muestra de diagnóstico IAM](COMMERCIAL_ALDANTE_IAM_EFFECTIVE_TRIAGE.md) es la siguiente intervención antes de repetir la matriz completa.

El propietario comunicó que todas las aplicaciones finales y sus verificaciones independientes terminaron con salida 0. Se conservan las aprobaciones, recibos y journals originales.

| Grupo | Resultado comunicado | Evidencia |
| --- | --- | --- |
| A | 12/12, incluidos 8 originales y 4 residuales | Expedientes originales y residuales conservados |
| B | 8/8 permisos `actAs` acreditados | Expediente del desplegador |
| C | 5/5, incluidos 4 originales y 1 residual | `bootstrap03-C-residual-apply.jJRBPO` |
| D | 4/4 | `bootstrap03-D-apply.iRNHCW` |
| E | 4/4 | `bootstrap03-E-apply.ox5dh3` |

Estos resultados proceden del propietario. Los permisos efectivos integrales, la ejecución con identidades reales y el despliegue siguen pendientes.

## Cloud Shell · bloque único de lectura

Usar Node 24.22.1 y el commit completo revisado. `ALDANTE03_INPUT_DIR` contiene las fichas privadas originales de alcance completo A–E. En A deben figurar los nombres y generaciones confirmados. B conserva los ocho destinos para diagnóstico incluso si la evidencia aplicada corresponde a un subconjunto. Las variables `C_RESIDUAL_PLAN`, `D_APPLIED_PLAN`, `E_APPLIED_PLAN` apuntan a los planes aplicados y `*_STATUS` a sus informes JSON de verificación independiente. Para C se espera el **status residual 1/1**. Conservar el informe original de cuatro confirmaciones en el expediente. Conservar también los recibos A/B y cotejar sus resultados antes de correr el bloque. Mantener todos estos archivos fuera de Git. El bloque valida la correspondencia de cada recibo C–E con el plan indicado y conserva las huellas del expediente. No ejecuta `apply`, `refresh` ni inventarios generales.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node --version)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  inputs=$(realpath -e -- "${ALDANTE03_INPUT_DIR:?}")
  case "$inputs/" in "$(pwd -P)/"*) exit 2 ;; esac
  verify_receipt() {
    local group=$1 count=$2 plan=$3 receipt=$4 plan_hash
    plan_hash=$(jq -er --arg group "$group" \
      'select(.group==$group) | .planHash | select(test("^[a-f0-9]{64}$"))' "$plan")
    jq -e --arg hash "$plan_hash" --argjson count "$count" \
      '.planHash==$hash and .status=="bootstrap03-verified" and
       .total==$count and .confirmed==$count and
       (.receipts | length==$count and all(.[]; .status=="confirmed"))' "$receipt" >/dev/null
  }
  verify_receipt C 1 "${C_RESIDUAL_PLAN:?}" "${C_RESIDUAL_STATUS:?}"
  verify_receipt D 4 "${D_APPLIED_PLAN:?}" "${D_STATUS:?}"
  verify_receipt E 4 "${E_APPLIED_PLAN:?}" "${E_STATUS:?}"
  out=$(mktemp -d "$private/bootstrap03-effective-final.XXXXXX")
  sha256sum "$inputs"/{A,B,C,D,E}.json "$C_RESIDUAL_PLAN" "$C_RESIDUAL_STATUS" \
    "$D_APPLIED_PLAN" "$D_STATUS" "$E_APPLIED_PLAN" "$E_STATUS" > "$out/inputs.SHA256SUMS"
  node scripts/aldante-bootstrap03.cjs build-contract "$inputs/A.json" > "$out/gen2.json"
  node scripts/aldante-iam-effective.cjs "$inputs"/{B,C,D,E,A}.json "$out/effective.json"
  sha256sum -c "$out/inputs.SHA256SUMS" > "$out/inputs.check"
  jq -r '.observations[] | [.group,.expected,.current,.permission] | @tsv' \
    "$out/effective.json" > "$out/checks.tsv"
  (cd "$out"; sha256sum inputs.SHA256SUMS inputs.check gen2.json effective.json checks.tsv > SHA256SUMS)
  printf 'Expediente privado %s\n' "$out"
)
```

Detener la preparación de un destino si falta un positivo, se concede un negativo o hay un `UNKNOWN` necesario. Contrastar decisiones, herencia, denegaciones y condiciones en el JSON privado. Los resultados de Policy Troubleshooter son observaciones, no pruebas del comportamiento de una transacción ni de lectura del ZIP en un build. Comprobar también si existen permisos adicionales fuera de la matriz según las políticas efectivas del proyecto.

## Contratos Gen2 y verificación posterior

Usar el [generador cerrado y el comando Gen2](COMMERCIAL_ALDANTE_BOOTSTRAP_03_NEXT.md#functions-gen2-cerradas). Generar seis contratos locales en paralelo cuando estén disponibles las generaciones. Por cada fila, el objeto sigue `closed/<sha256>.zip`, la región es `us-central1`, el builder es `aldante-builder` del proyecto y el repositorio Docker es `aldante-functions`. Asociar el Unique ID observado del runtime, el SHA del cuerpo y el recibo de origen a la autorización por destino. Los tres paquetes adicionales necesitan su propio permiso de lectura exacto y recibo. Un contrato local no acredita esos permisos.

| Proyecto | Rol | ID del recurso | Entry point |
| --- | --- | --- | --- |
| aldante-data | storage | aldante-planner-storage-v1 | aldantePlannerStorageV1 |
| aldante-finance | user | aldante-billing-live-v1 | aldanteBillingLiveV1 |
| aldante-finance | webhook | aldante-billing-live-webhook-v1 | aldanteBillingLiveWebhookV1 |
| aldante-finance | worker | aldante-commercial-reconcile-v1 | aldanteCommercialReconcileV1 |
| aldante-finance | publisher | aldante-entitlement-publisher-v1 | aldanteEntitlementPublisherV1 |
| aldante-data | receiver | aldante-entitlement-receiver-v1 | aldanteEntitlementReceiverV1 |

Tras un despliegue autorizado, comprobar la operación Gen2 y la revisión activa. Cotejar identidad real del build, generación de la fuente, digest inmutable, runtime por Unique ID, ingreso interno, invocadores y ausencia de secretos en la revisión de Cloud Run. Con identidad interna autorizada observar 503 en el handler, y con identidad ajena observar denegación de invocación. La prueba 503 no acredita las operaciones de almacenamiento o Finanzas: probar Auth revocation, lecturas y transacciones sintéticas en el siguiente candidato autorizado. Para negativos de borrado, acceso a secretos y efectos financieros usar análisis de política o simulación. Conservar resultados por etapa, identidad numérica, revisión y recurso; nunca tokens ni datos privados. [Matriz de aceptación privada](COMMERCIAL_ALDANTE_BOOTSTRAP_03_ACCEPTANCE.md#verificación-con-identidades-reales-separada-del-diagnóstico)

## Auth, App Check y OIDC

- **Auth.** El propietario puede preparar en paralelo la lista de dominios HTTPS y retornos de verificación/recuperación, y dos identidades sintéticas. Cotejar la app web y el número de proyecto de Datos. Tras autorización de la configuración, probar Google y Email/Password, verificación y recuperación, el mismo UID tras recuperar acceso, revocación, rechazo de token de otro proyecto y separación de los dos usuarios. Verificar que activar un proveedor no abra altas públicas antes de autorizarlo. [Configuración y evidencias](COMMERCIAL_ALDANTE_BOOTSTRAP_03.md#auth-de-datos-y-app-check--consola-y-aceptación-privada)
- **App Check.** Preparar la ficha de reCAPTCHA Enterprise para la app Data `1:540357680294:web:0c412cb9616ef4ec13e867`. Verificar referentes y restricciones de API con el dominio autorizado. En aceptación separada, contrastar token válido, ausente, alterado y de otra aplicación, manteniendo Auth válido en los negativos. Recoger métricas verificadas y no verificadas antes de solicitar un cambio de enforcement.
- **OIDC.** Preparar tres enlaces: Scheduler → worker, Scheduler → publisher y publisher → receiver. Para cada enlace conservar URL HTTPS observada, audiencia exacta, proyecto destino e ID numérico del principal emisor. Las tres audiencias deben ser distintas. Verificar firma, emisor, `aud` y `sub`. Probar audiencia o sujeto ajeno y envío duplicado sin doble efecto cuando exista un runtime autorizado para ello. Diferir `run.invoker` y los jobs hasta conocer las revisiones y endpoints reales. Preparar autorización independiente para esas mutaciones.
- **Recuperación.** Mantener backups y PITR pendientes de decisión por base y de una restauración aislada autorizada. [Aceptación privada de recuperación](COMMERCIAL_ALDANTE_BOOTSTRAP_03_ACCEPTANCE.md#aceptación-privada-en-paralelo)

## Conciliación mensual local

```bash
node scripts/aldante-monthly-ledger.cjs "${PRIVATE_MONTHLY_SNAPSHOT:?}" "${NEW_PRIVATE_MONTHLY_REPORT:?}"
```

El snapshot es un JSON privado en modo 0600 fuera del checkout. El operador lo prepara a partir de una exportación autorizada de movimientos de saldo y de saldos comparables del mismo alcance. Campos de cabecera: `version: 1`, `currency: "mxn"`, `fromMs`, `untilMs` (fin exclusivo), `openingMinor`, `closingMinor`, `movements`. Cada movimiento contiene `id` de transacción de saldo, `at` en epoch ms, `currency`, `category`, `source`, `amount`, `fee` y `net` en unidades menores con signo. La categoría normalizada puede ser `sale`, `refund`, `dispute`, `payout`, `payout-reversal` o `adjustment`. Dejar visibles como no clasificados los tipos todavía sin correspondencia. No mezclar Sandbox y Live, monedas, ni saldo disponible con saldo total. Conservar el export original y su procedencia por separado.

El informe agrupa movimientos, verifica `amount - fee = net`, rechaza duplicados y contrasta saldo inicial más neto con saldo final. La salida privada exclusiva fija la huella del snapshot. El cálculo no sigue paginación de Stripe ni comprueba completitud del export, depósito bancario o correspondencia individual de cada payout con todas sus ventas. Cotejar por referencia con el registro de ventas, el informe de Stripe y el estado bancario antes de declarar el cierre mensual. El formato no adopta una decisión de IVA, CFDI o período fiscal. No hay llamadas a Stripe ni acceso al runtime.
