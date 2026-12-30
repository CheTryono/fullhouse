# Aldante · aceptación de permisos y despliegue cerrado

El propietario confirmó IAM A–E. Para la intervención actual, usar el [bloque de cierre y lectura agrupada](COMMERCIAL_ALDANTE_BOOTSTRAP_03_HANDOFF.md).

IAM A queda cerrado por evidencia comunicada por el propietario: **8 originales + 4 residuales**, con ambas verificaciones en salida 0. Conservar los recibos privados de ambos alcances. No repetirlos. Este resultado no se extiende a B–E, a invocaciones ni a derechos efectivos heredados. [Cierre de IAM A](COMMERCIAL_ALDANTE_IAM_A_RESIDUAL.md)

La [continuidad C → D → E, los contratos Gen2 por destino y la revisión fiscal](COMMERCIAL_ALDANTE_BOOTSTRAP_03_NEXT.md) completan el procedimiento.

## Bloque agrupado de preparación

Usar un checkout limpio del commit publicado y Node 24.22.1. `ALDANTE03_INPUT_DIR` contiene las fichas privadas B–E originales de alcance completo y `A.json` corresponde al plan A aplicado con los nombres y generaciones exactas de fuente. La primera salida es local. La segunda consulta Policy Troubleshooter con la identidad del operador, sin impersonar a los sujetos comprobados. No obtiene secretos ni crea recursos.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  test "$(node --version)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?Commit completo revisado}"
  test -z "$(git status --porcelain --untracked-files=all)"
  : "${ALDANTE03_INPUT_DIR:?Carpeta privada con las fichas A–E}"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?Carpeta privada existente}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-acceptance.XXXXXX")
  node scripts/aldante-bootstrap03.cjs build-contract "$ALDANTE03_INPUT_DIR/A.json" > "$out/gen2.json"
  node scripts/aldante-iam-effective.cjs \
    "$ALDANTE03_INPUT_DIR/B.json" "$ALDANTE03_INPUT_DIR/C.json" \
    "$ALDANTE03_INPUT_DIR/D.json" "$ALDANTE03_INPUT_DIR/E.json" \
    "$ALDANTE03_INPUT_DIR/A.json" "$out/effective.json"
  git rev-parse HEAD > "$out/commit.txt"
  (cd "$out"; sha256sum commit.txt gen2.json effective.json > SHA256SUMS; sha256sum -c SHA256SUMS)
  printf 'Expediente privado: %s\n' "$out"
)
```

Comparar contratos y conclusiones con los recibos A antes de autorizar otro paso. Los diagnósticos de IAM van al expediente privado. La matriz contiene positivos y negativos para los dos builders, por nombre exacto de fuente, escritura de logs, repositorio local y cruzado, eliminación de fuente y acceso a secretos financieros. El nombre vecino `.scope-negative` es un recurso de evaluación de política, no un objeto creado ni una prueba de que exista. Las condiciones de objeto no fijan generación. `UNKNOWN` y permisos incompatibles quedan pendientes. Los resultados para B, C, D y E sirven de diagnóstico del acceso vigente y no autorizan su aplicación. [Secuencia de reconciliación C → D → E](COMMERCIAL_ALDANTE_BOOTSTRAP_03_CLOSED_ZIPS.md#revisión-de-b-y-secuencia-c--d--e)

## Verificación con identidades reales, separada del diagnóstico

Solo con una autorización de aceptación cerrada, utilizar las identidades exactas. No ampliar permisos para completar la prueba. Conservar principal numérico, recurso, operación, resultado y referencia al recibo, sin tokens ni datos privados. En negativos que impliquen borrar, cobrar o leer un secreto, usar diagnóstico y simulación, no intentar la mutación ni extraer valores reales.

| Identidad | Positivo que queda por observar | Negativo o separación |
| --- | --- | --- |
| Builder de Datos y de Finanzas | Leer el ZIP y generación fijados, registrar el builder efectivo y el digest en una compilación autorizada aparte. Logs e imagen únicamente en su proyecto. | Nombre vecino, fuente y repositorio cruzados, borrado o acceso a secretos. No asumir acceso de objeto sobre la base de una lectura de bucket. |
| Storage y runtimes financieros | En ensayo sintético, leer, consultar y confirmar transacciones en la base permitida. Storage usa el bucket dedicado. Finance user verifica Auth y revocación en Datos. | Operaciones mutantes cruzadas, eliminación de objetos, acceso a cuentas fuera de alcance y acceso no autorizado a secretos. Probar las operaciones y el tipo de recurso exactos, no solo metadata Firestore. |
| Scheduler, publisher y receiver | Una vez observados endpoints, registrar URL, audiencia y sujeto exactos con proyección firmada y confirmación por revisión. | Rechazo de otra audiencia, sujeto o firma y replay sin doble efecto. Dejar bindings y jobs diferidos hasta su autorización independiente. |
| Cliente sintético | Identidad aprobada, App Check y correo verificado, lectura y guardado mediante el servicio autorizado. | Rechazar lectura Firestore directa con credenciales cliente válidas cuando haya una identidad compatible. Distinguir reglas, revocación, origen, App Check y red. |

## Contratos cerrados que aún requieren aprobación de despliegue

`gen2.json` fija el builder, repositorio y generación que A verificó como alcance de IAM. Por cada función, completar una ficha privada con el proyecto y número, release/hash, ZIP verificado y generación, entry point, identidad de runtime por correo y Unique ID, `nodejs22`, `us-central1`, acceso privado y sin mounts ni variables secretas. Comparar los bytes con los recibos de fuente y los hashes de los ZIP. En el paquete original, utilizar solo `aldantePlannerStorageV1` en Datos y los dos entry points de facturación en Finanzas. Los tres paquetes cerrados por rol requieren evidencias de carga y alcance de lectura de sus objetos propios. El cierre de A sobre los dos ZIP originales no cubre esas fuentes adicionales. [Artefactos y alcance por destino](COMMERCIAL_ALDANTE_BOOTSTRAP_03_CLOSED_ZIPS.md)

Aprobar por separado el contrato exacto, la compilación/despliegue y cualquier cambio de ingreso. Verificar después principal del build, generación, digest, identidad de ejecución, invocadores privados y cero mounts. Una respuesta 401/403 externa puede acreditar rechazo de ingreso cuando se conoce su causa, pero la respuesta 503 del handler debe comprobarse de forma separada y autorizada. Conservar una referencia de reversión por digest. No crear permisos provisionales, secretos ni admisiones para verificar el cierre.

## Aceptación privada en paralelo

- **Auth y dominio:** el propietario confirma dominio HTTPS, redirects y retorno de correo, y aprueba dos perfiles sintéticos de Datos antes de configurar Google o Email/Password. Probar verificación y recuperación en español, rechazo previo a verificación y conservación de UID. Si no se puede cerrar el registro público, detener la prueba real. Finanzas no necesita una segunda sesión ni una unión por correo.
- **App Check:** aprobar configuración exacta de la Web App de Datos, proveedor Enterprise, orígenes y restricciones de clave. Recoger métricas antes de considerar enforcement. Probar app incorrecta, origen impropio y token ausente o revocado con las guardas de Auth independientes.
- **Backups y PITR:** revisar en las dos bases los costes y el alcance de siete días de backups diarios y la alternativa PITR, con prioridad de evaluación en Finanzas. El propietario aprueba configuración y presupuesto por separado, y cualquier restauración a una base aislada con una autorización adicional. En ese ensayo comparar revisiones y recibos, comprobar aislamiento y medir recuperación. No acreditar restauración a partir del inventario, retención de Firestore o soft-delete de Storage.

Orden propuesto: ejecutar el bloque de lectura y preparar las decisiones de consola en paralelo. Después resolver `UNKNOWN`, comprobar los negativos y aprobar contratos de despliegue cerrado. Configurar Auth, App Check o recuperación solo según sus autorizaciones propias. Mantener Livemode y endpoints comerciales cerrados.
