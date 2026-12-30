# Bootstrap 03 · resolver permisos por familia

El propietario comunicó 13 consultas de la muestra `bootstrap03-effective-sample.wCWihg` sobre `c211a5d25dff8598118f6d7c903bbc6eebeea69d`: cuatro concluyentes conformes y nueve inconclusas. Firestore, objetos de Storage y Secret Manager devolvieron `INVALID_ARGUMENT`. En buckets, Artifact Registry y cuentas de servicio se observó código adicional 13. Auth y Cloud Logging fueron concluyentes. Conservar el expediente y la evidencia independiente de los ocho `actAs`. Los códigos no demuestran la causa del fallo ni una denegación del principal evaluado.

## Qué aporta v3

El contrato oficial de Google APIs define `POST https://policytroubleshooter.googleapis.com/v3/iam:troubleshoot`, con `accessTuple` y `conditionContext`. El verbo HTTP ejecuta un diagnóstico de lectura. Su resultado global `CAN_ACCESS` o `CANNOT_ACCESS` se distingue de `UNKNOWN_INFO` y `UNKNOWN_CONDITIONAL`. Usar el resultado global y conservar por separado errores RPC y errores de evaluación de condiciones. El contrato v3 revisado expone explicaciones allow y deny. Mantener por separado otros controles de acceso, como reglas Firebase, VPC Service Controls o políticas de límites de acceso aplicables. [Contrato oficial de Google APIs](https://github.com/googleapis/googleapis/blob/master/google/cloud/policytroubleshooter/iam/v3/troubleshooter.proto)

`fullResourceName` usa `//servicio/ruta`. El contexto explícito usa `resource.service`, `resource.name` sin prefijo `//servicio/` y `resource.type` con formato `servicio/Tipo`. Los valores deben corresponder al recurso de la petición original. Fijar `request.receiveTime` solo cuando se quiera evaluar un instante concreto. No introducir IP, tags, hora ni valores ficticios para conseguir una respuesta concluyente. El ejemplo conserva las cadenas IAM de nombre existentes, incluido `projects/_` para Storage. Los tipos y patrones de Firestore, repositorio, cuenta y secreto se cotejaron con las definiciones oficiales de Google APIs. La aceptación del tuple específico por el servicio aún requiere la muestra autorizada. Las páginas de Google Cloud devolvieron 403 del proxy desde este entorno. [Nombres completos de recursos](https://cloud.google.com/iam/help/troubleshooter/full-resource-names) · [Tipos de recurso en condiciones](https://cloud.google.com/iam/help/conditions/resource-types)

## Resolver la familia que bloquea el siguiente destino

| Familia | Un intento v3 y salida práctica |
| --- | --- |
| Fuente de Storage | Empezar por el positivo sobre el **objeto existente** de la generación aprobada. El nombre IAM es `//storage.googleapis.com/projects/_/buckets/<bucket>/objects/<objeto>`. Contexto `storage.googleapis.com/Object` con el mismo nombre relativo. Si sigue dando 400, cotejar metadata de objeto y generación y la política del bucket con la condición exacta. La lectura del bucket no prueba lectura del objeto. El nombre vecino sintético no acredita una denegación por sí solo. |
| Bucket de Storage | Usar `//storage.googleapis.com/projects/_/buckets/<bucket>` y `storage.googleapis.com/Bucket` para permisos de bucket. Leer IAM y configuración del bucket si sigue inconcluso. Dejar las cuatro filas de objetos sin nombre exacto pendientes de un objetivo de prueba específico. |
| Artifact Registry | Usar `//artifactregistry.googleapis.com/projects/<proyecto>/locations/us-central1/repositories/aldante-functions` y `artifactregistry.googleapis.com/Repository`. Si persiste 13, cotejar la política del repositorio y roles efectivos, y observar escritura de imagen por el builder en el build cerrado autorizado. |
| Cuentas de servicio | Usar `//iam.googleapis.com/projects/<proyecto>/serviceAccounts/<correo>` y `iam.googleapis.com/ServiceAccount`. Cotejar la cuenta habilitada, Unique ID y política mediante lectura de IAM. Preservar los ocho `actAs` acreditados; investigar por separado un permiso ajeno al alcance que pudiera dar poderes al builder. |
| Firestore | Usar el nombre de base `//firestore.googleapis.com/projects/<proyecto>/databases/(default)` y `firestore.googleapis.com/Database`. Primero confirmar metadata de base y el nombre exacto empleado por la condición. Si continúa 400 para permisos de entidades, pasar a la prueba de lectura real del runtime sobre un documento sintético conocido. La consulta de metadata no prueba acceso a documentos o transacciones. |
| Secret Manager | Usar `//secretmanager.googleapis.com/projects/aldante-finance/secrets/ALDANTE_CHECKOUT` y `secretmanager.googleapis.com/Secret` para el análisis de política. Si continúa 400, leer solo metadata y políticas. Mantener fuera las lecturas de payload y el montaje de secretos. Una ausencia de versiones o una denegación de metadata no prueba una denegación de acceso bajo todos los contextos. |

Auth y Logging conservan las cuatro observaciones concluyentes del propietario. Revisar solo la familia que cambie de alcance o que bloquee el destino. Comparar el resultado con el permiso original y el contexto examinado. Si v3 devuelve el mismo error, guardar el resultado y pasar a la lectura alternativa de la fila. Evitar reintentos reiterados o nuevas habilitaciones para que funcione el diagnóstico.

## Cloud Shell · un único tuple

Seleccionar `object`, `bucket`, `repository`, `account`, `firestore` o `secret` en `FAMILY`, y el resultado esperado original en `EXPECTED` (`GRANTED` o `DENIED`). El archivo `IAM_SAMPLE` es el `sample.json` privado del expediente conservado. El generador solo acepta una fila inconclusa de esa familia y resultado. El bloque usa la identidad activa con sus permisos existentes. Requiere autorización de consulta de solo lectura. Si falta la API o un permiso del operador, registrar el bloqueo y elegir la alternativa de lectura, sin concederlo en este paso.

```bash
(
  set -euo pipefail
  set +x
  umask 077
  test "$(node -v)" = v24.22.1
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  sample=$(realpath -e -- "${IAM_SAMPLE:?}")
  test "$(basename "$(dirname "$sample")")" = bootstrap03-effective-sample.wCWihg
  test "$(basename "$sample")" = sample.json
  (cd "$(dirname "$sample")"; sha256sum -c SHA256SUMS)
  out=$(mktemp -d "$private/bootstrap03-iam-v3.XXXXXX")
  node scripts/aldante-iam-v3.cjs prepare "$sample" "${FAMILY:?}" "${EXPECTED:?}" "$out/request.json"
  token=$(gcloud auth print-access-token)
  test -n "$token"
  printf 'Authorization: Bearer %s\n' "$token" |
    curl --silent --show-error --max-time 60 --header @- \
      --header 'Content-Type: application/json' --data-binary "@$out/request.json" \
      --output "$out/response.json" --write-out '%{http_code}\n' \
      https://policytroubleshooter.googleapis.com/v3/iam:troubleshoot > "$out/http.txt"
  unset token
  node scripts/aldante-iam-v3.cjs diagnose "$out/response.json" > "$out/diagnostic.json"
  (cd "$out"; sha256sum request.json response.json http.txt diagnostic.json > SHA256SUMS)
  cat "$out/http.txt" "$out/diagnostic.json"
  printf 'Expediente privado %s\n' "$out"
)
```

Compartir solo el estado HTTP y el diagnóstico sanitizado. El cuerpo bruto de v3 se conserva en el expediente privado para cotejo y puede contener políticas. Un 2xx o una decisión sobre otra operación no sustituye el resultado esperado de la fila.

## Pasar al despliegue cerrado

1. **Build por proyecto.** Cotejar el objeto exacto por generación, la política y su condición, el builder por Unique ID, el repositorio regional, el permiso de logs y el `actAs` del desplegador. Si Troubleshooter sigue inconcluso pero las lecturas independientes sostienen el alcance esperado, el propietario puede autorizar de forma separada un primer build/despliegue cerrado de ese destino como prueba concreta. Un negativo concluyente que contradiga el alcance, una política inesperada, una fuente alterada o una identidad distinta detienen ese destino.
2. **Prueba de ejecución.** Cotejar el digest producido, la identidad real del build, el runtime dedicado, ingreso interno y cero secretos, y observar el 503 con invocación autorizada. El primer despliegue no debe intentar leer Firestore, objetos privados ni secretos desde el handler cerrado. La aceptación funcional de esos permisos se hace por separado, con runtime autorizado y recursos sintéticos.
3. **Separar evidencias.** Registrar build, arranque cerrado, accesos efectivos y pruebas funcionales como resultados distintos. Mantener el otro proyecto y Live cerrados. Si falla la compilación, conservar el error y la operación. No ampliar permisos como diagnóstico. [Contratos Gen2, autorizaciones y pruebas de runtime](COMMERCIAL_ALDANTE_BOOTSTRAP_03_HANDOFF.md#contratos-gen2-y-verificación-posterior)
