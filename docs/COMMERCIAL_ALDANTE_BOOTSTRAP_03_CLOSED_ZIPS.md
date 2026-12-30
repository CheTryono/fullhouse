# Bootstrap 03 · fuentes cerradas e IAM

## Aprovisionamiento acreditado por el propietario

El propietario confirmó aplicación y lectura independiente **4/4**, ambas con salida 0, sobre `517d82ab0de1cb95da0f923aba57332d13370122`. PlanHash autorizado `a20c9148c4ebb231a672f7cf7d49027da317c3f908c1a91258f45e2686f31953`. Manifiesto de evidencias de ejecución SHA-256 `9b9d6dd718e1e52abaedd14e75f038ac5bd025bde5b22641d765254879c3b663`.

| Proyecto | Docker regional en `us-central1` | Bucket de fuentes |
| --- | --- | --- |
| `aldante-data` | `projects/aldante-data/locations/us-central1/repositories/aldante-functions` | `aldante-data-build-source` |
| `aldante-finance` | `projects/aldante-finance/locations/us-central1/repositories/aldante-functions` | `aldante-finance-build-source` |

El acumulado de aprovisionamiento es **52/52** (35 + 6 + 7 + 4), según las evidencias operativas del propietario. La evidencia de esta fase corresponde a los cuatro recursos, sin acreditar aún objetos fuente, permisos ni builds. Codex no consultó proyectos comerciales. Conservar el expediente original y el journal. No repetir el inventario general ni el aprovisionamiento. FIRST-01 fue retirado y permanece independiente. [Cierre histórico de FIRST-01](COMMERCIAL_ALDANTE_FIRST01_CONTINUATION.md#cierre-definitivo-comunicado-por-el-propietario)

## 1 · Crear y revisar los ZIP en /tmp

Usar el commit completo revisado de #98 en `ALDANTE03_EXPECTED_COMMIT`. Instalar desde los locks en el checkout temporal. Esto puede consultar el registro npm; no llama a Google Cloud ni usa cuentas de servicio. Requiere `nvm`, `zip` y `unzip`.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE03_EXPECTED_COMMIT:?Commit aprobado para el build local}"
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "$ALDANTE03_EXPECTED_COMMIT"
  test -z "$(git status --porcelain --untracked-files=all)"
  df -Ph /tmp
  command -v zip >/dev/null
  command -v unzip >/dev/null
  work=$(mktemp -d /tmp/aldante03-closed.XXXXXX)
  mkdir "$work/src" "$work/unpacked"
  printf 'Resultados locales: %s\n' "$work"
  git rev-parse HEAD > "$work/commit.txt"
  git archive HEAD | tar -xf - -C "$work/src"
  cd "$work/src"
  export npm_config_cache="$work/npm-cache"
  nvm use 24.22.1
  test "$(node --version)" = v24.22.1
  npm ci --ignore-scripts --engine-strict
  node scripts/build-aldante-live.cjs --out "$work/closed" > "$work/build.json"
  nvm use 22.23.5
  test "$(node --version)" = v22.23.5
  npm ci --prefix remote --ignore-scripts --engine-strict

  files=(candidate.cjs index.cjs package-lock.json package.json)
  (
    cd "$work/closed"
    TZ=UTC touch -t 200001010000 "${files[@]}"
    chmod 0644 "${files[@]}"
    TZ=UTC zip -q -X "$work/aldante-data-closed.zip" "${files[@]}"
  )
  cp "$work/aldante-data-closed.zip" "$work/aldante-finance-closed.zip"
  cmp "$work/aldante-data-closed.zip" "$work/aldante-finance-closed.zip"
  unzip -Z1 "$work/aldante-data-closed.zip" | tee "$work/zip-files.txt"
  diff -u <(printf '%s\n' "${files[@]}") "$work/zip-files.txt"
  unzip -q "$work/aldante-data-closed.zip" -d "$work/unpacked"
  env -i PATH="$PATH" NODE_PATH="$PWD/remote/node_modules" \
    node scripts/check-aldante-closed-build.cjs "$work/unpacked" "$work/build.json" | tee "$work/closed-check.json"
  (
    cd "$work"
    sha256sum commit.txt build.json zip-files.txt closed-check.json \
      aldante-data-closed.zip aldante-finance-closed.zip > SHA256SUMS
    sha256sum -c SHA256SUMS
  )
)
```

Los dos ZIP usan los mismos bytes; los nombres distinguen los destinos para revisión y futura carga. El candidato cerrado existente exporta tres puntos de entrada. Datos solo usaría `aldantePlannerStorageV1`. Finanzas solo usaría `aldanteBillingLiveV1` y `aldanteBillingLiveWebhookV1`. No seleccionar todos los puntos de entrada en cada proyecto. Worker, publisher y receiver necesitan artefactos de rol y autorización independiente. Este paquete se construye sin bundle autorizado y sigue siendo material para revisión local.

Antes de solicitar autorización de subida, revisar el commit, cuatro archivos del ZIP, hashes individuales, locks y ausencia de archivos de credenciales, configuración privada y mounts de secretos. El comprobador detecta patrones conocidos de credenciales y firmas de autorizaciones serializadas y exige HTTP 503 `LIVE_CLOSED` en los tres handlers, con invocación privada y sin conexiones salientes durante el smoke local. Complementar con revisión del diff de fuentes y del build report. El chequeo local no sustituye un análisis de secretos ni valida un despliegue. Copiar el expediente pequeño aprobado a una carpeta privada persistente si la sesión va a terminar. No versionar el ZIP ni subir el checkout temporal.

## 2 · Lecturas y revisión que pueden avanzar ahora

En paralelo al paquete local, ejecutar los grupos **B–E** con `inventory → prepare → review`. Son lecturas y cálculos locales. B requiere el principal confirmado. C, D y E usan identidades ya fijadas o inventariadas en su propio grupo. Las políticas observadas deben ser v3 y los UID deben coincidir; si aparece deriva, conservar los expedientes y revisar. No repetir el inventario de creación ni retomar un plan antiguo con un inventario nuevo.

Usar el siguiente bloque agrupado para B–E, con `ALDANTE03_INPUT_DIR` fuera del checkout y cuatro archivos `B.json`, `C.json`, `D.json` y `E.json`, modo 0600. B usa `{"group":"B","sources":null,"deployer":"user:<correo confirmado>"}`. C–E usan su letra y `deployer:null,sources:null`. El bloque conserva las salidas por grupo y sigue con los otros grupos si uno falla. Un fallo queda pendiente, no se firma ni aplica.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  test "$(node --version)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?Commit revisado}"
  test -z "$(git status --porcelain --untracked-files=all)"
  : "${ALDANTE03_INPUT_DIR:?Carpeta privada con las cuatro fichas}"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?Carpeta privada existente}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-iam-review.XXXXXX")
  printf 'Expediente privado: %s\n' "$out"
  tool=scripts/aldante-bootstrap03.cjs
  for group in B C D E; do
    dir="$out/$group"
    input="$ALDANTE03_INPUT_DIR/$group.json"
    mkdir "$dir"
    if node -e 'if(JSON.parse(require("node:fs").readFileSync(process.argv[1])).group!==process.argv[2])process.exit(1)' "$input" "$group" &&
       node "$tool" inventory "$input" "$dir/inventory.json" &&
       sha=$(sha256sum "$dir/inventory.json" | cut -d' ' -f1) &&
       node "$tool" prepare "$input" "$dir/inventory.json" "$sha" "$dir/plan.json" &&
       node "$tool" review "$input" "$dir/inventory.json" "$sha" "$dir/plan.json" > "$dir/review.json"; then
      (cd "$dir"; sha256sum inventory.json plan.json review.json > SHA256SUMS; sha256sum -c SHA256SUMS)
      printf '%s: listo para revisar\n' "$group"
    else
      printf '%s: pendiente, conservar la evidencia parcial\n' "$group" >&2
    fi
  done
)
```

Revisar en paralelo la existencia y alcance de roles personalizados, IAM heredado y denegaciones, la identidad del futuro cargador (distinta de la lectura del builder), el destino de logs y la política de limpieza en dry run. Las pruebas de permiso efectivo deben cubrir grupos y ancestros, y registrar `UNKNOWN` como pendiente. Usar la [guía de IAM](COMMERCIAL_ALDANTE_BOOTSTRAP_03.md#iam-por-grupo).

## 3 · Cerrar A tras una carga autorizada por separado

Solicitar una autorización específica por destino, nombre de objeto, SHA-256 y principal, con precondición de objeto nuevo. No cargar en este paso. Cuando el propietario autorice y complete esa operación, observar el nombre, generación y MD5 publicado, y vincularlos al SHA-256 local y al recibo. Ante resultado incierto, comprobar el objeto original antes de reintentar. No subir otra versión por defecto.

La ficha A usa `group:"A"`, `deployer:null` y `sources` con dos entradas:

| Clave | `bucket` | `dedicatedRepository` | `object` y `generation` |
| --- | --- | --- | --- |
| `aldante-data` | `aldante-data-build-source` | `aldante-functions` | Nombre exacto observado y generación como cadena decimal |
| `aldante-finance` | `aldante-finance-build-source` | `aldante-functions` | Nombre exacto observado y generación como cadena decimal |

Una vez observadas las dos generaciones, ejecutar el [procedimiento de inventario y revisión individual](COMMERCIAL_ALDANTE_BOOTSTRAP_03.md#cloud-shell--preparar-revisar-y-recuperar) con esa ficha A. Confirmar que el contrato Gen2 fija ambos builders, repositorios y generaciones. El builder recibe lectura del nombre exacto. La generación queda fijada en el contrato, no en la condición IAM. La carga requiere un principal y permiso de creación aparte. Los grupos A–E requieren firmas nuevas e independientes. La autorización de aprovisionamiento no se reutiliza para carga, IAM, build o despliegue.

## Matriz de permisos y momento de comprobarlos

| Área | Antes de conceder, mediante lectura | Tras autorización y con identidad real |
| --- | --- | --- |
| A · builder | Comparar roles, bindings/condiciones, bucket, repositorio, Cloud Logging, identidad y políticas heredadas. Para fuente, preparar el recurso exacto y uno vecino. | Lectura de la generación exacta, escritura de imágenes solo en su repo y creación de entradas de logs. Rechazar objeto vecino, objeto del Planner, repo del otro proyecto y secretos. Confirmar agente efectivo y digest solo con build autorizado. |
| B · desplegador | Corroborar identidad y cuentas destino por Unique ID. Revisar `actAs` y permisos de despliegue como alcances distintos. | Confirmar permiso solo sobre cuentas autorizadas. Rechazar `actAs` ajeno y acceso directo a datos o secretos. |
| C · Storage | Revisar base, bucket exacto, metadatos, IAM y `firebaseauth.users.get`. Evaluar ADC y la condición Firestore para el recurso que realmente usa cada operación. | Probar lectura, listado, creación, actualización y transacciones en Datos y validar revocación. Rechazar borrado de objetos, Finanzas y secretos. |
| D · Finanzas | Contrastar `aldante-user` con webhook y worker. Solo user tiene propuesta de lectura Auth en Datos. | Validar UID y revocación con Finance user, y operaciones permitidas en la base de Finanzas. Rechazar modificación de Auth, escrituras en Datos y lectura cruzada por webhook/worker. |
| E · proyección | Separar publisher de receiver, políticas de ambas bases y futuro OIDC. Identificar cuáles bindings aún dependen de endpoints. | Verificar cada runtime en su base y rechazar acceso mutante cruzado. Probar audiencia incorrecta, firma inválida y replay cuando el transporte cerrado tenga autorización propia. |
| Cliente y Firestore | Confirmar rulesets, App Check, audiencias y procedimiento de token válido. Una lectura de IAM no prueba reglas. | Con una identidad cliente compatible y Auth/App Check acreditados por separado, confirmar denegación directa. Clasificar aparte token revocado, app incorrecta, audiencia distinta y fallo de red. |

Registrar permitido, denegado o sin verificar por permiso/principal/recurso. Policy Troubleshooter puede dejar condiciones sin evaluar. En Firestore, acreditar metadata no acredita documentos ni transacciones. En compilación, faltas de permisos del agente administrado y del builder son causas distintas. No ampliar condiciones ni conceder permisos generales para compensar. Seguir con las barreras cerradas hasta verificar los negativos y resolver las dependencias. No ejecutar compilaciones remotas ni despliegues en esta fase.

## Frentes paralelos hasta el despliegue cerrado

- Preparar la ficha de Auth exclusivamente en Datos, incluidos Google y correo/contraseña, política ante colisiones, verificación y recuperación en español y el dominio HTTPS elegido por el propietario. Autorizar configurar proveedores y comprobar registro privado antes de permitir altas. El dominio y entrega de correo se validan aparte. No activar una sesión de Finance.
- Preparar App Check reCAPTCHA Enterprise para la Web App exacta de Datos. Aprobar el registro y verificar métricas y negativos con dos cuentas sintéticas antes de autorizar enforcement. Un App Check inválido se acredita separadamente de un fallo de reglas o identidad.
- Revisar presupuestos, canales, estimaciones de backups y PITR en paralelo. Verificar presupuestos y alertas sin provocar gasto. Activar backups o PITR solo con aprobación de coste, cobertura y recuperación. [Auth, App Check, presupuestos y recuperación](COMMERCIAL_ALDANTE_BOOTSTRAP_03.md)
- Tras revisar fuentes y permisos, aprobar por separado la compilación Gen2 cerrada, confrontar principal efectivo, generación, digest y 503/metadata, y autorizar el despliegue con ingreso privado. Worker, publisher y receiver requieren un artefacto de rol revisado. OIDC depende del endpoint observado y una autorización propia. La aceptación sintética de aislamiento y los negativos de permisos deben pasar antes de solicitar apertura comercial. Los planes de esta fase no habilitan Stripe Live, pagos ni secretos.

IAM para Firestore fija identidad y base cuando la condición es aplicable. No filtra documentos o colecciones: el aislamiento por UID y las operaciones permitidas dependen del servicio, sus transacciones, reglas cliente, Auth y App Check. En Artifact Registry, la concesión corresponde al repositorio, no a un digest individual. Las huellas fijadas y las reglas de conservación protegen la selección de imagen. El acceso a secretos queda fuera: revisar por contenedor y versión autorizada posteriormente, con prueba negativa para builders y runtimes ajenos. Scheduler conserva identidad propia, sin concesión a URLs aún inexistentes.
