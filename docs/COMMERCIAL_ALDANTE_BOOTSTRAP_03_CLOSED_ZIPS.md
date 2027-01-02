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

## Aceptación de preparación comunicada por el propietario

En Cloud Shell y sobre `3c4291b5ac9f34e7c445e5e05a8e4ea3fb2726b7`, los procedimientos de revisión B–E y reproducción de ZIP terminaron con código 0, sin mutaciones remotas. El propietario confirmó expresamente la cuenta activa como desplegador **para preparar** B. Los planes quedaron sin firmar, sin aplicar y con `effectiveAccess: unverified`.

| Grupo | Operaciones del plan original | PlanHash |
| --- | ---: | --- |
| B | 10 | `dd411727f3a157464c0a65be2555391274ac823af82316a553e076efe5ed79dc` |
| C | 5 | `11ba3b5c375998ca18f53c5902c372c781a7880bdb4064cabcb3e446acfd42b3` |
| D | 4 | `2be46f50fedf4b5548bedb43aa66ae44a0bef4ecbf3cba7b11ff0f2346bca40c` |
| E | 4 | `5c342621214a1c79569b7c04ef6dc9514b7a66af19924748ecab418e59fadc40` |

Manifiesto conjunto `b36ca4a136a87dd2b9258adcece44e5846a164ad77861bf19c5a768b71a74224`. Ambos ZIP coincidieron byte a byte con la referencia local, SHA-256 `d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904`, y manifiesto `276776705ea5ae2e4873bc7d407695d703562948a3db91ad5caf9f3ccc267555`. Se verificaron cuatro archivos, tres handlers cerrados y cero secretos montados. Node 24.22.1 para compilar y 22.23.5 para runtime. El propietario reportó siete avisos moderados en raíz, riesgo residual conocido, y cero en `remote`. No se cargó ningún ZIP. Conservar los planes y manifests como evidencia. No regenerar esos dos ZIP para preparar A si siguen disponibles y verifican su SHA-256.

## Siguiente intervención de solo lectura

En Cloud Shell, usar las fichas originales B–E. La matriz contrasta el acceso **actual** de Policy Troubleshooter con los permisos **propuestos**. La explicación privada permite revisar herencia, condiciones y denegaciones. Un fallo o un `UNKNOWN` queda pendiente. Las operaciones de objeto requieren el recurso exacto, por lo que una consulta a nivel bucket no se contabiliza como prueba. Las pruebas con SDK, OIDC, generaciones, transacciones y revocación se repiten después con identidades reales bajo autorización separada.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  test "$(node --version)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?Commit exacto publicado}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?Carpeta privada existente}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  : "${ALDANTE03_INPUT_DIR:?Carpeta privada de las cuatro fichas originales}"
  out=$(mktemp -d "$private/bootstrap03-effective.XXXXXX")
  node scripts/aldante-iam-effective.cjs \
    "$ALDANTE03_INPUT_DIR/B.json" "$ALDANTE03_INPUT_DIR/C.json" \
    "$ALDANTE03_INPUT_DIR/D.json" "$ALDANTE03_INPUT_DIR/E.json" "$out/effective.json"
  (cd "$out"; sha256sum effective.json > SHA256SUMS; sha256sum -c SHA256SUMS)
  printf 'Expediente privado: %s\n' "$out"
)
```

### Revisión de B y secuencia C → D → E

- **B:** revisar `deployer.alreadyGranted`, `deniedTargets` y `unknown`. Contrastar en privado el principal confirmado, las pruebas heredadas y si existe una concesión demasiado amplia. Si ya cuenta con todo el `actAs` requerido, omitir B. Si hay carencias confirmadas, una ficha **nueva** B puede añadir `targets` con solo los correos exactos de las cuentas que requieren concesión. Preparar su propio inventario, PlanHash y firma. No incluir `UNKNOWN` ni retirar permisos existentes sin revisión y autorización independientes. `actAs` es distinto del permiso para desplegar.
- **C primero:** si se aprueba, usar su plan original solo tras comprobar que sus precondiciones siguen vigentes. Confirmar todo mediante `status`. Una escritura incierta debe conciliarse con el mismo plan y journal antes de avanzar.
- **D después de C:** el proyecto de Datos y el rol Auth pueden haberse modificado. Con el `status` de C confirmado, reconciliar solo coincidencias con el plan C y preparar un **nuevo** D. Conservar la observación y plan D originales. Si una política que debía coincidir con C difiere, detenerse.
- **E después de D:** ambos proyectos y los roles Firestore pueden solaparse. Usar los planes **realmente aplicados y confirmados** C y D en ese orden. La relectura compara el último estado previsto por recurso y actualiza los etags. Los inventarios ajenos al solapamiento no se repiten; las anclas de identidad y la precondición antes de mutar permanecen. Preparar y autorizar E por separado.

Solo tras los `status` confirmados y desde Cloud Shell. Elegir rutas privadas nuevas. `ORIGINAL` y `ORIGINAL_SHA` son el inventario original del grupo que se va a reconciliar y su huella. En la segunda línea, `D_APPLIED` es el plan nuevo de D que realmente se aplicó, no el D original. Ejecutar solamente la línea del grupo que corresponde:

```sh
tool=scripts/aldante-bootstrap03.cjs
node "$tool" refresh "$D_INPUT" "$ORIGINAL" "$ORIGINAL_SHA" "$REFRESHED" "$C_APPLIED"
node "$tool" refresh "$E_INPUT" "$ORIGINAL" "$ORIGINAL_SHA" "$REFRESHED" "$C_APPLIED" "$D_APPLIED"
sha=$(sha256sum "$REFRESHED" | cut -d' ' -f1)
node "$tool" prepare "$INPUT" "$REFRESHED" "$sha" "$NEW_PLAN"
node "$tool" review "$INPUT" "$REFRESHED" "$sha" "$NEW_PLAN"
```

`INPUT` coincide con la ficha D o E elegida. Los hashes anteriores identifican la revisión original. Nunca intercambiar observaciones o reutilizar autorización de un plan obsoleto. El refresco no demuestra permisos efectivos ni sustituye validación de etag en `apply`.

## Solicitud futura de carga de ZIP y recuperación

Usar el ZIP comprobado de cada destino y un nombre determinista. El cargador es un principal aprobado **para subir**, separado del builder lector y con alcance exclusivo sobre el bucket de fuentes del proyecto. Revisar sus permisos efectivos, identidad activa, SHA-256, tamaño y MD5 antes de aprobar. Fijar los dos destinos explícitos:

| Proyecto | Destino de fuente |
| --- | --- |
| Datos | `gs://aldante-data-build-source/closed/d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904.zip` |
| Finanzas | `gs://aldante-finance-build-source/closed/d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904.zip` |

Después de aprobación expresa de **un destino**, fijar `ALDANTE_UPLOAD_PROJECT`, `ALDANTE_UPLOAD_ACCOUNT` y `ALDANTE_CLOSED_ZIP`. Obtener primero evidencia de ausencia con `gcloud storage objects describe "$uri" --project="$ALDANTE_UPLOAD_PROJECT" --format=json` para el destino exacto. Un 403 o respuesta incierta bloquea la carga. Una coincidencia existente pasa a verificación y no a carga. Ejecutar como máximo una vez por destino revisado:

```sh
(
  set -euo pipefail
  : "${ALDANTE_UPLOAD_PROJECT:?aldante-data o aldante-finance}"
  : "${ALDANTE_UPLOAD_ACCOUNT:?Principal de carga aprobado}"
  : "${ALDANTE_CLOSED_ZIP:?Ruta al ZIP cerrado de ese destino}"
  case "$ALDANTE_UPLOAD_PROJECT" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
  test "$(gcloud auth list --filter=status:ACTIVE --format='value(account)')" = "$ALDANTE_UPLOAD_ACCOUNT"
  sha=d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904
  test "$(sha256sum "$ALDANTE_CLOSED_ZIP" | cut -d' ' -f1)" = "$sha"
  uri="gs://$ALDANTE_UPLOAD_PROJECT-build-source/closed/$sha.zip"
  gcloud storage cp "$ALDANTE_CLOSED_ZIP" "$uri" --if-generation-match=0 --project="$ALDANTE_UPLOAD_PROJECT"
)
```

Para confirmar incluso si la respuesta de subida se perdió, repetir **solo lecturas**. Guardar el JSON de metadata con permisos privados. Comprobar generación, tamaño y MD5 base64, y descargar por **generación explícita** solo para validar SHA-256, comparando archivos byte a byte desde `/tmp`. Para el mismo proyecto y ZIP:

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE_UPLOAD_PROJECT:?Proyecto del recibo}"
  : "${ALDANTE_CLOSED_ZIP:?ZIP local verificado}"
  : "${ALDANTE_PRIVATE:?Carpeta de evidencias privada}"
  case "$ALDANTE_UPLOAD_PROJECT" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
  sha=d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904
  test "$(sha256sum "$ALDANTE_CLOSED_ZIP" | cut -d' ' -f1)" = "$sha"
  uri="gs://$ALDANTE_UPLOAD_PROJECT-build-source/closed/$sha.zip"
  out=$(mktemp -d "$ALDANTE_PRIVATE/bootstrap03-source-proof.XXXXXX")
  tmp=$(mktemp -d /tmp/aldante03-source-check.XXXXXX)
  trap 'rm -rf -- "$tmp"' EXIT
  gcloud storage objects describe "$uri" --project="$ALDANTE_UPLOAD_PROJECT" --format=json > "$out/object.json"
  generation=$(node - "$out/object.json" "$ALDANTE_CLOSED_ZIP" <<'NODE'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const meta=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),bytes=fs.readFileSync(process.argv[3]);
assert.equal(String(meta.size),String(bytes.length));
assert.equal(meta.md5Hash??meta.md5_hash,crypto.createHash('md5').update(bytes).digest('base64'));
assert.equal(typeof meta.generation,'string');
assert.match(meta.generation,/^[1-9][0-9]*$/);
console.log(meta.generation);
NODE
  )
  gcloud storage cp "$uri#$generation" "$tmp/verified.zip" --project="$ALDANTE_UPLOAD_PROJECT"
  cmp "$ALDANTE_CLOSED_ZIP" "$tmp/verified.zip"
  printf '%s %s %s\n' "$uri" "$generation" "$sha" > "$out/verified.txt"
  (cd "$out"; sha256sum object.json verified.txt > SHA256SUMS; sha256sum -c SHA256SUMS)
  printf 'Evidencia privada: %s\n' "$out"
)
```

Si se obtiene 412, nombre ocupado, diferencias de bytes o no se puede observar la generación, detenerse. No borrar, sobrescribir, generar otro nombre ni relajar la precondición. Si sigue ausente tras una respuesta incierta, conciliar con el proveedor antes de autorizar otra operación. Solo las dos generaciones verificadas permiten cerrar A.

## ZIP cerrados por rol

Sin cambiar los dos ZIP ya acreditados, ejecutar desde la copia temporal y sus dependencias del bloque inicial, con `work` apuntando al directorio de artefactos. Estos paquetes añaden un solo export por ZIP, sin bundle activo ni scheduler; todos responden 503 de forma privada.

```sh
(
  set -euo pipefail
  umask 077
  : "${work:?Directorio temporal del build cerrado}"
  cd "$work/src"
  files=(candidate.cjs index.cjs package-lock.json package.json)
  for role in worker publisher receiver; do
    nvm use 24.22.1
    node scripts/build-aldante-live.cjs --out "$work/$role" --closed-role "$role" > "$work/$role.build.json"
    (cd "$work/$role"; TZ=UTC touch -t 200001010000 "${files[@]}"; chmod 0644 "${files[@]}";
      TZ=UTC zip -q -X "$work/$role-closed.zip" "${files[@]}")
    diff -u <(printf '%s\n' "${files[@]}") <(unzip -Z1 "$work/$role-closed.zip")
    mkdir "$work/$role.unpacked"
    unzip -q "$work/$role-closed.zip" -d "$work/$role.unpacked"
    nvm use 22.23.5
    env -i PATH="$PATH" NODE_PATH="$PWD/remote/node_modules" node scripts/check-aldante-closed-build.cjs \
      "$work/$role.unpacked" "$work/$role.build.json" "$role" > "$work/$role.check.json"
  done
  (cd "$work"; sha256sum worker-closed.zip publisher-closed.zip receiver-closed.zip *.check.json > ROLES.SHA256SUMS;
    sha256sum -c ROLES.SHA256SUMS)
)
```

Dos construcciones locales independientes por rol devolvieron los mismos ZIP. La comprobación sobre los bytes extraídos en Node 22.23.5 acreditó un único entry point, 503 y cero mounts para cada paquete. Las huellas de referencia son:

| ZIP cerrado | SHA-256 |
| --- | --- |
| Worker | `d59109100c1cee5cc19192f38b49b67c0e1b5e043635c396cddebec6170fa514` |
| Publisher | `f7c2fc8fc097fa0690a68a966b107dfa6160d946f6635a9364fee851715859f6` |
| Receiver | `e72e1df40f08419558f344fa69bbc1572ae6f8fe2c121e2cb892d8e568943a48` |

Finanzas recibe worker y publisher en artefactos separados. Datos recibe receiver. La carga futura, la generación exacta y el ajuste de permisos a estos objetos requieren otro alcance. Mantener jobs pausados y sin invocadores nuevos hasta observar endpoints y aprobar OIDC.

## Decisiones paralelas del propietario

- **Auth y dominio:** confirmar dominio HTTPS, dominio autorizado y de acción, rutas OAuth y retorno de correo. Aprobar el mecanismo de registro privado de Google y correo/contraseña y los dos perfiles sintéticos antes de habilitar. Confirmar políticas de vinculación, español en correos y entrega de verificación/recuperación; mantener una sola autoridad Data.
- **App Check:** confirmar orígenes, clave pública y aplicación exacta de Datos; autorizar registro Enterprise aparte. Validar positivos y negativos con los perfiles sintéticos antes de decidir enforcement. Los 403 de red, Auth y reglas no son evidencia equivalente.
- **Presupuestos y recuperación:** confirmar alcance efectivo de 300/200 MXN, destinatarios y alertas; decidir backups diarios y PITR tras revisar costes y restauración aislada. No considerar soft-delete ni las revisiones de aplicación una prueba de restauración.
