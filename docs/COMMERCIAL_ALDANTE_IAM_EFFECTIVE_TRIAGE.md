# Bootstrap 03 · diagnóstico de permisos efectivos

La [resolución por familia con la API v3](COMMERCIAL_ALDANTE_IAM_V3.md) continúa a partir del expediente de muestra del propietario.

El propietario ejecutó la matriz sobre `6d6aef49e94b8b7cae8133c7133056c3358e5fcc`. El expediente privado `bootstrap03-effective-final.Ul3QPG` terminó con salida 0. Reportó 102 filas, nueve coincidencias concluyentes conformes, 69 consultas `unverified`, 20 respuestas con código adicional 13 y cuatro filas que requieren objeto exacto. Los ocho `actAs` ya cuentan con evidencia independiente. La salida 0 acredita que se escribió el informe. Los casos inconclusos siguen pendientes. Conservar el expediente intacto y evitar volver a consultar el universo completo hasta resolver la causa predominante.

El ejecutor actualizado conserva el tipo de fallo, código de salida del proceso cuando existe, códigos locales reconocidos, estado HTTP explícito y códigos o estados canónicos del proveedor. Las respuestas con errores adicionales quedan como `provider-error` incluso si incluyen una decisión aparente. El código gRPC 13 significa `INTERNAL` y por sí solo no identifica la causa. Las condiciones no evaluables quedan como `condition-unevaluated` cuando hay un indicador estructurado. Se distinguen también timeout, JSON inválido, respuesta no reconocida e información insuficiente. Ninguna de esas categorías acredita un permiso o una denegación. Se omiten mensajes, stderr, tokens, cuerpos y explicaciones sin filtrar. El expediente todavía contiene principales, permisos y nombres de recursos, por lo que debe permanecer privado.

## Primera intervención · muestra de solo lectura

Mantener las fichas originales A–E ya cotejadas con los expedientes de aplicación. Usar Node 24.22.1 y el commit publicado revisado. La muestra selecciona una fila por resultado esperado para cada familia disponible, incluyendo proyecto, Auth de proyecto, base Firestore, bucket, objeto, repositorio Artifact Registry, cuenta de servicio y secreto. Excluye B y los objetos que aún carecen de nombre exacto. Una fila representativa valida la utilidad de la consulta para esa familia. La evidencia anterior de B sigue vigente con su alcance original.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  inputs=$(realpath -e -- "${ALDANTE03_INPUT_DIR:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  case "$inputs/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/bootstrap03-effective-sample.XXXXXX")
  sha256sum "$inputs"/{B,C,D,E,A}.json > "$out/inputs.SHA256SUMS"
  node scripts/aldante-iam-effective.cjs --sample "$inputs"/{B,C,D,E,A}.json "$out/sample.json"
  jq -r '.observations[] | [.group,.expected,.current,.permission,.diagnostic.kind] | @tsv' \
    "$out/sample.json" > "$out/triage.tsv"
  jq '[.observations[].diagnostic.kind] | group_by(.) | map({kind:.[0],count:length})' "$out/sample.json"
  (cd "$out"; sha256sum inputs.SHA256SUMS sample.json triage.tsv > SHA256SUMS)
  printf 'Expediente privado %s\n' "$out"
)
```

Si se repite un 403, 13, timeout o condición no evaluable en una familia, conservar la fila y resolverla por el canal siguiente. Si aparece un resultado concluyente contrario al esperado, mantener cerrado el destino. Repetir la matriz original únicamente después de confirmar que las consultas son útiles o asignar vías alternativas a las familias pendientes. Las cuatro filas de Storage que requieren objeto exacto necesitan el recurso y la generación de evidencia adecuados.

## Alternativas de solo lectura

| Vía | Qué aporta y límite |
| --- | --- |
| Policy Troubleshooter | Reproducir manualmente una consulta de la muestra duplicando principal, permiso y nombre canónico. Comparar el diagnóstico de la consola y la CLI con la misma cuenta. Un error de observación no demuestra denegación al principal evaluado. |
| Políticas directas y roles | Con el operador actual, leer IAM del proyecto, bucket, repositorio, cuenta o secreto exactos, más la definición del rol personalizado y condiciones. Para Firestore, revisar la política de proyecto y la condición del recurso. Los bindings directos aportan evidencia parcial de herencia, denegaciones y evaluación por solicitud. |
| Policy Analyzer en Cloud Asset Inventory | Revisar identidades y bindings allow heredados a nivel disponible, con alcance limitado al recurso. Conservar cualquier indicación de análisis incompleto. Usarlo para complementar condiciones o permisos fuera de la matriz. Una ausencia en el resultado no demuestra denegación efectiva. |
| `testIamPermissions`, si el servicio lo admite | Puede comprobar permisos del llamador sobre el recurso exacto. Ejecutarlo solo desde la identidad ya autorizada para ese contexto. El resultado del operador no prueba el acceso del builder o runtime. Una respuesta vacía o un fallo con recurso ausente requiere verificación independiente. |

Referencias oficiales para cotejar en Cloud Shell. El acceso desde este entorno devolvió HTTP 403 del proxy. [Policy Troubleshooter](https://cloud.google.com/policy-intelligence/docs/troubleshoot-access) · [Policy Analyzer](https://cloud.google.com/asset-inventory/docs/analyzing-iam-policy) · [testIamPermissions](https://cloud.google.com/iam/docs/testing-permissions)

## Pruebas posteriores con identidades reales

Reunir las pruebas bajo una autorización de aceptación separada, después de observar identidades, revisiones y recursos reales. Conservar proyecto, principal numérico, recurso o generación, permiso, categoría de resultado y hora. Evitar claves JSON, permisos de impersonación nuevos, tokens en archivos o extracción de secretos. Una ausencia de capacidad de prueba queda pendiente.

- **Builder y fuentes:** en una compilación cerrada autorizada aparte, cotejar identidad real del build, lectura de la generación aprobada, logs del proyecto, imagen y digest. Para el objeto vecino y acceso cruzado aplicar solo lectura o diagnóstico de política. Validar existencia y nombre antes de interpretar un 404.
- **Storage y Firestore:** usar el runtime aprobado y recursos sintéticos para las pruebas autorizadas. Distinguir lectura de metadata de lectura del objeto y de acceso al documento exacto. Probar acceso cruzado sobre un objetivo sintético conocido. Reservar creación y transacciones de prueba a su autorización propia. Evaluar borrado mediante diagnóstico o simulación, sin tocar datos.
- **Auth, OIDC y secretos:** comprobar lectura y revocación Auth en Datos desde el runtime autorizado y separación de otras cuentas. Verificar audiencia y sujeto OIDC únicamente con URLs observadas y autorizadas. Para secretos usar política y comprobar cero mounts en el runtime cerrado. No recuperar valores para probar un negativo.
- **Desplegador:** mantener los ocho `actAs` ya acreditados. Verificar por separado los permisos necesarios para la operación Gen2 concreta y su identidad de ejecución. [Contratos y aceptación posterior](COMMERCIAL_ALDANTE_BOOTSTRAP_03_HANDOFF.md#contratos-gen2-y-verificación-posterior)
