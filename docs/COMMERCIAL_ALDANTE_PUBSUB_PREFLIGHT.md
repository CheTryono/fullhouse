# Aldante · preflight Pub/Sub y candidato cerrado

El propietario confirmó **4/4 recursos**, **4/4 vínculos IAM por recurso** y **2/2 agentes administrados**. La emisión OIDC quedó limitada a las respectivas cuentas push. No se añadieron concesiones de proyecto, suscripciones ni publicaciones. Se conserva el expediente privado original. Projection Push tiene Unique ID `112922409563324991445` y Confirmation Push `108328749050318137817`. Estas comprobaciones fueron ejecutadas por el propietario. No repetir su aprovisionamiento ni la sonda histórica 503.

## 1 · revisión local de las dos suscripciones

Con Node 24.22.1 y el commit revisado, reutilizar `PRIVATE_OBSERVED_ENDPOINTS` del expediente de conectividad. El generador fija los tópicos y nombres exactos, las cuentas push, la URL raíz como audiencia y la ruta `/entitlement-ack` de Publisher únicamente para la confirmación. Produce un plan de solo revisión. No modifica Pub/Sub.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/aldante-pubsub-subscriptions.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  node scripts/aldante-pubsub-subscription-plan.cjs "${PRIVATE_OBSERVED_ENDPOINTS:?}" "$out/plan.json"
  for channel in projection confirmation; do
    jq -e --arg channel "$channel" '.proposals[] | select(.channel==$channel) | .body' \
      "$out/plan.json" > "$out/$channel.body.json"
  done
  (cd "$out"; sha256sum ./*.json > SHA256SUMS)
)
```

Presentar el hash del plan y de ambos cuerpos junto con los recibos vigentes de IAM. La evidencia actual acredita recursos y permisos. La entrega efectiva y las revisiones que atenderán cada push siguen pendientes.

## 2 · preparar únicamente Receiver y Publisher

Conservar los seis artefactos cerrados y sus revisiones como rollback. El código Pub/Sub está disponible localmente. Las revisiones activas de cierre genérico responden 503 y no procesan mensajes. Mantenerlas hasta disponer del candidato firmado. No crear suscripciones para probar esas revisiones ni reconstruir los otros cuatro servicios.

**Insumos pendientes para preparar los ZIP operativos:** manifiesto unificado cerrado con los dos Unique IDs push, URLs observadas, App IDs, release, revisión legal, identidad y catálogo Stripe, referencias de las cinco versiones vigentes y clave pública Ed25519 de proyección. Publisher requiere además acceso autorizado a la versión de la clave de proyección. Receiver usa la clave pública. El runtime admite referencias exactas y los roles requieren firmas separadas. Cotejar también el estado de la outbox: resolver filas históricas pendientes sin `publishPending` antes de habilitar envíos.

Cuando estén completos esos valores reales, reutilizar el [ensamblaje del manifiesto](COMMERCIAL_ALDANTE_PRIVATE_IDENTITY.md#2--ensamblar-el-manifiesto-con-hechos-comprobados) y los [contratos por rol](COMMERCIAL_ALDANTE_PRIVATE_ACCEPTANCE.md#contratos-y-autorizaciones). El esquema `subjects` incluye `projection` y `confirmation` con los Unique IDs verificados. Conservar `fiscalMode: pending`, admisiones, compra y delivery cerrados. Para revisar y construir localmente solo con las firmas ya autorizadas:

```bash
(
  set -euo pipefail
  umask 077
  out=$(mktemp -d "${ALDANTE_PRIVATE:?}/aldante-pubsub-candidate.XXXXXX")
  node scripts/inspect-aldante-individual.cjs --manifest "${PRIVATE_CLOSED_MANIFEST:?}" --role receiver > "$out/receiver-context.json"
  node scripts/inspect-aldante-individual.cjs --manifest "$PRIVATE_CLOSED_MANIFEST" --role publisher > "$out/publisher-context.json"
  node scripts/build-aldante-live.cjs --out "$out/receiver" --authorized-bundle "${PRIVATE_RECEIVER_BUNDLE:?}" > "$out/receiver-build.json"
  node scripts/build-aldante-live.cjs --out "$out/publisher" --authorized-bundle "${PRIVATE_PUBLISHER_BUNDLE:?}" > "$out/publisher-build.json"
  jq -e '.role=="receiver" and .secretMounts==0' "$out/receiver-build.json" >/dev/null
  jq -e '.role=="publisher" and .secretMounts==0' "$out/publisher-build.json" >/dev/null
  (cd "$out"; sha256sum ./*.json > SHA256SUMS)
  printf 'Candidato privado %s\n' "$out"
)
```

Cotejar que ambos bundles incluyan el **mismo** manifiesto revisado, con control de firma y expiración. El informe de build acredita cero montajes. Publisher puede leer su versión de firma por ADC solo con autorización y permisos efectivos. La carga de ZIP y el PATCH requieren autorizaciones independientes. Para cada rol: fijar Function existente, build, revisión, SHA-256 y generación de fuente, preparar el PATCH limitado a `buildConfig.source`, preservar ingreso interno y política, y registrar el recibo de la operación. Usar solo el patrón de actualización a fuente exacta de la [guía Gen2](COMMERCIAL_ALDANTE_GEN2_RECOVERY.md#3--autorización-independiente-del-patch), adaptado al rol y revisión aprobados. Los recursos ACTIVE no requieren reconstruir `serviceConfig`. Cotejar revisión, identidad runtime, receptor y `/entitlement-ack` antes de pasar a Pub/Sub. El rollback restaura el artefacto cerrado previo verificado.

## 3 · suscripciones autenticadas después del candidato

Una vez verificados los destinos y autorizado el cambio, cotejar `actAs` del operador sobre cada cuenta push, emisor del token y audiencia exacta. Releer solo cada nombre de suscripción para comprobar su ausencia canónica. Ante 200, comparar el recurso existente y detenerse. Un 403 o error de transporte queda pendiente. No crear suscripciones con un endpoint que aún responde solo el 503 genérico.

El bloque siguiente se usa **tras autorización de la creación**, una vez por canal, con el hash independiente de su cuerpo. La reserva local evita un segundo PUT sobre el mismo expediente; tras un acuse incierto, conciliar por GET. No publica mensajes.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  dir=${APPROVED_SUBSCRIPTIONS_DIR:?}
  channel=${APPROVED_SUBSCRIPTION_CHANNEL:?}
  case "$channel" in projection|confirmation) ;; *) exit 2 ;; esac
  test "$(gcloud config get-value account 2>/dev/null)" = "${AUTHORIZED_PUBSUB_OPERATOR:?}"
  (cd "$dir"; sha256sum -c SHA256SUMS)
  body="$dir/$channel.body.json"
  test "$(sha256sum "$body" | cut -d' ' -f1)" = "${APPROVED_SUBSCRIPTION_BODY_SHA:?}"
  name=$(jq -er --arg channel "$channel" '.proposals[]|select(.channel==$channel)|.subscription' "$dir/plan.json")
  case "$channel:$name" in
    projection:projects/aldante-data/subscriptions/aldante-entitlement-projections-push|\
    confirmation:projects/aldante-finance/subscriptions/aldante-entitlement-confirmations-push) ;;
    *) exit 2 ;;
  esac
  token=$(gcloud auth print-access-token)
  test -n "$token"
  url="https://pubsub.googleapis.com/v1/$name"
  check=$(mktemp -d "$dir/$channel-preflight.XXXXXX")
  code=$(printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 30 --header @- --output "$check/target.json" --write-out '%{http_code}' "$url")
  test "$code" = 404
  jq -e '.error.code==404 and .error.status=="NOT_FOUND"' "$check/target.json" >/dev/null
  mkdir "$dir/$channel-create.attempt"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 60 --header @- --request PUT \
      --header 'Content-Type: application/json' --data-binary "@$body" \
      --output "$dir/$channel-create.attempt/response.json" --write-out '%{http_code}\n' "$url" > "$dir/$channel-create.attempt/http"
  unset token
  grep -Ex '2[0-9]{2}' "$dir/$channel-create.attempt/http"
)
```

Verificar por GET independiente los nombres, tópicos, cuentas, URLs, audiencias, retención y política de expiración de ambas suscripciones. Mantener delivery y pagos cerrados durante esta verificación. La prueba sintética real, bajo autorización posterior, debe acreditar el recorrido completo entre revisiones, el rechazo de identidad o suscripción ajena y el acuse exacto sin doble efecto. Cotejar la retención y alertas para entregas pendientes antes de permitir tráfico comercial.

## En paralelo · catálogo y versiones

Reutilizar la [ficha de Stripe y secretos](COMMERCIAL_ALDANTE_PRIVATE_RELAY.md#catálogo-objetivo-de-stripe-live). Confirmar producto y precio `one_time` de 9900 unidades menores MXN, términos, IVA, CFDI y soporte. Verificar las cinco versiones numeradas por metadata una vez autorizadas y cargadas. No inferir su existencia del inventario de contenedores. La preparación de credenciales, concesiones por secreto, primera compra de 99 MXN y publicación legal tienen autorizaciones distintas. Mantener registro público, Stripe Live y recurrencia cerrados.
