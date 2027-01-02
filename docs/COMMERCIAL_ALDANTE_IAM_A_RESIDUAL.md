# Aldante · recuperación residual de IAM A

El propietario confirmó 8/12 pasos y aportó un rechazo de Cloud Storage para `iam-217747d95190ee9f104640f9`: `storage.setIamPermissions`, código 3, rol `projects/aldante-data/roles/AldanteBootstrap03Source` fuera de la jerarquía del recurso. La causa observada es el rechazo de disponibilidad del rol en ese recurso en ese momento. El registro no demuestra por sí solo que la causa haya sido propagación ni que ya se haya resuelto. Codex no consultó el proyecto.

El ejecutor comprueba la definición exacta del rol y consulta `roles:queryGrantableRoles` para cada binding en su recurso exacto antes de reservar un intento. Espera un máximo de tres pausas de 1, 2 y 4 segundos si el rol aún no aparece. La falta de permisos para consultar o un resultado negativo se trata como bloqueo. La disponibilidad no sustituye la comprobación de permisos efectivos. Ante el rechazo HTTP 400 específico de Storage, conserva un diagnóstico sanitizado de código y causa. Un timeout, error de transporte, respuesta no reconocida o 5xx no demuestra rechazo y no habilita un nuevo intento.

## Preparación y revisión del propietario

1. Conservar el plan A, ficha, inventario original, hash, autorización y directorio `*.attempts` en sus rutas originales. No modificar archivos ni renombrar el journal. La marca temporal original del intento forma parte de la correlación.
2. Con una autorización de lectura, exportar en privado **una sola** entrada de Cloud Audit Logs para el intento. Verificar el principal real y correlacionar hora, recurso, operación y rol contra el recibo original. No usar el extracto de tres campos como sustituto. La validación requiere `timestamp`, `insertId` y `protoPayload` completos, incluidos método, servicio, recurso, principal y estado. Si la solicitud conserva el etag, debe coincidir. Guardar JSON modo 0600. Si hay más de una entrada candidata, no elegir por similitud.
3. La preparación comprueba las ocho confirmaciones con lecturas actuales, las anclas originales, el journal y las cuatro políticas pendientes con sus **etags originales**. La primera pendiente debe ser el rechazo acreditado, y las tres posteriores no deben tener intentos. Una deriva exige nueva revisión; este procedimiento no la acepta ni la rebasa.

Desde el checkout revisado de #98, con Node 24.22.1 y las rutas privadas originales. `ALDANTE_A_AUDIT` apunta al JSON privado de una entrada (objeto o lista de un elemento), y `ALDANTE_A_RESIDUAL` es un archivo nuevo junto al expediente. El bloque solo consulta, prepara y revisa. No firma ni concede.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  test "$(node --version)" = v24.22.1
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?Commit revisado}"
  args=("${ALDANTE_A_INPUT:?Ficha original}" "${ALDANTE_A_INVENTORY:?Inventario original}"
        "${ALDANTE_A_INVENTORY_SHA:?SHA-256 original}" "${ALDANTE_A_PLAN:?Plan original}"
        "${ALDANTE_A_AUDIT:?Entrada única privada}" "${ALDANTE_A_RESIDUAL:?Ruta nueva del plan residual}")
  node scripts/aldante-bootstrap03.cjs residual-prepare "${args[@]}"
  node scripts/aldante-bootstrap03.cjs residual-review "${args[@]}"
)
```

El resultado esperado es 8 confirmadas y 4 pendientes. Revisar el nuevo PlanHash, el hash del audit log y las cuatro operaciones sin ampliación de permisos. La acción reservada es `aldante-bootstrap03-A-residual` y la firma original no es válida para ella. Solo con la autorización independiente, `residual-sign` admite los mismos argumentos seguidos de PlanHash residual, clave privada existente, clave pública de confianza y nueva ruta de firma. `residual-apply` admite esos argumentos base seguidos de firma residual y clave pública. `residual-status` admite solo los argumentos base y vuelve a comprobar las ocho operaciones y las cuatro residuales, incluso si la firma ya venció. Usar un único operador. El intento original permanece intacto y el residual lleva su propio journal. Si se pierde una respuesta en el nuevo alcance, observar sin reenviar. Si Storage sigue sin reconocer el rol, mantener el grupo bloqueado y conciliar. No conceder un rol alternativo, eliminar recursos, desplegar ni abrir Live.

## Cierre aportado por el propietario

El propietario comunicó **8 operaciones originales confirmadas y 4 residuales confirmadas**, con ambas verificaciones finales en salida 0. Se conserva el historial del rechazo, los dos planes y sus journals y recibos. Esta evidencia acredita el cierre operativo del grupo A. Sigue pendiente la comprobación efectiva de los permisos de cada identidad. Codex no ejecutó consultas comerciales ni repitió el aprovisionamiento. [Aceptación privada y contratos cerrados](COMMERCIAL_ALDANTE_BOOTSTRAP_03_ACCEPTANCE.md)
