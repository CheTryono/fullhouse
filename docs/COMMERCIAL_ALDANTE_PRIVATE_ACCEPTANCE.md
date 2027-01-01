# Aldante · candidato de aceptación privada

La [herramienta privada de identidad y ensamblaje del manifiesto](COMMERCIAL_ALDANTE_PRIVATE_IDENTITY.md) prepara las dos cuentas sin cambiar la admisión pública.

El propietario comunicó en su expediente de conectividad que los seis servicios están ACTIVE, con ingreso interno, cero secretos montados y políticas IAM directas vacías. Las tres URLs Gen2 para Storage, Finance User y Webhook coincidieron exactamente. El expediente privado se conserva fuera de Git. La comprobación acredita identidad del destino y configuración observada. Las guardas del candidato funcional, los permisos heredados y la conectividad entre proyectos se aceptan en fases separadas. Los servicios siguen cerrados.

## Preparar una sola revisión local

Usar Node 24.22.1, el commit revisado y un directorio privado fuera del checkout. Mantener el manifiesto unificado `data-v1`, controles cerrados y `fiscalMode: "pending"`, que bloquea reservar o abrir Checkout. Incluir referencias de versiones de secretos previstas, sin valores. La ficha `PRIVATE_SYNTHETIC_ACCOUNTS` contiene exactamente dos objetos `{uid,provider}`, uno Google y otro Email/Password. Deben corresponder a dos cuentas sintéticas autorizadas de Datos, con UID distinto. Revisar la autorización del propietario y del operador antes de registrar admisiones. El fichero `PRIVATE_OBSERVED_ENDPOINTS` tiene seis claves de rol. Para Storage, User y Webhook usar las URLs Gen2 verificadas. Para Receiver, Worker y Publisher usar sus URLs predeterminadas `run.app` observadas, cotejadas con cada audiencia OIDC exacta.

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
  out=$(mktemp -d "$private/aldante-private-candidate.XXXXXX")
  printf 'Expediente privado %s\n' "$out"
  node scripts/aldante-private-acceptance.cjs "${PRIVATE_CLOSED_MANIFEST:?}" "${PRIVATE_OBSERVED_ENDPOINTS:?}" \
    "${PRIVATE_SYNTHETIC_ACCOUNTS:?}" "$out/review.json"
  node scripts/aldante-launch-routes.cjs > "$out/ingress-proposal.json"
  (cd "$out"; sha256sum review.json ingress-proposal.json > SHA256SUMS)
)
```

El informe fija el hash de las cuentas y de los endpoints y emite los contextos de autorización por rol. El informe no crea identidades, firma ni abre controles. Las admisiones se autorizan por UID con el procedimiento existente. Usar `node scripts/aldante-storage-control.cjs review "$PRIVATE_CLOSED_MANIFEST" "$PRIVATE_STORAGE_COMMAND"` para revisar el alcance de Datos antes de aplicar cualquier comando. Cotejar de forma independiente el mecanismo de aprobación de los miembros de Finanzas. Una admisión de Auth no acredita acceso de aplicación.

## Contratos y autorizaciones

1. **Artefactos locales.** Después de recibir las firmas independientes por rol, usar `node scripts/build-aldante-live.cjs --out "$NEW_PRIVATE_ROLE_DIR" --authorized-bundle "$PRIVATE_ROLE_BUNDLE"` por cada rol necesario. Revisar selección de entry point, hash y identidad. Para el navegador, usar `node scripts/build-aldante-live-planner.cjs --out "$NEW_PRIVATE_WEB_DIR" --approved-bundle "$PRIVATE_WEB_BUNDLE"`, con revisión legal, aprobación exacta de publicación y firma Hosting propias. El modo unificado `gen2-direct-v1` está vinculado a esa firma. Las creaciones no firmadas siguen produciendo candidatos cerrados.
2. **Despliegue funcional interno.** Para cada Function existente, preparar un PATCH Gen2 de actualización de fuente con `updateMask=buildConfig.source`. Fijar campo `name`, objeto y generación del ZIP de ese rol, SHA-256, repositorio, builder y runtime. Revisar antes el estado actual, política y revisión, y conservar el ZIP y revisión cerrados para rollback. [Contrato existente y procedimiento de PATCH](COMMERCIAL_ALDANTE_GEN2_RECOVERY.md#3--autorización-independiente-del-patch). La apertura de ingress y los cambios IAM se revisan aparte. Las referencias de secretos se leen por identidad y versión desde Secret Manager cuando corresponda. La fase end-to-end que necesite credenciales reales queda pendiente de su autorización independiente.
3. **Aceptación privada interna.** Cotejar permisos de servicio por recurso y una ruta interna realmente admitida. El navegador de un usuario externo necesita un camino aprobado al destino. La aceptación previa a apertura usa un origen interno autorizado o un entorno aislado equivalente. No utilizar las políticas directas vacías para inferir acceso, ni la sonda cerrada para inferir conectividad entre proyectos. Validar Publisher → Receiver desde la identidad y red reales. Si falla esa ruta interna, resolver el transporte antes de habilitar entrega. Scheduler → Worker y Scheduler → Publisher tienen audiencias distintas, sujetos numéricos exactos y jobs inicialmente detenidos.
4. **Apertura por destino.** Los tres servicios externos permanecen internos hasta aceptar sus guardas y aprobar su delta exacto de ingress/IAM. Receiver, Worker y Publisher se mantienen internos. Configuración, accesos, despliegue y cualquier apertura se autorizan por separado. Con fiscal pendiente, el candidato privado verifica guardas y rechazo del checkout. La compra real requiere una revisión fiscal y legal nueva, el catálogo Live, versiones exactas, controles operativos y una autorización específica para el primer pago.

| Prueba | Resultado que debe quedar en el expediente privado |
| --- | --- |
| Auth y App Check Enterprise | Ambos proveedores acreditados en Datos, email verificado, UID estable, app exacta, tokens revocados y token de otro proyecto/app rechazados. Sesión revocada deja de guardar y operar. |
| Aislamiento | Cada cuenta accede únicamente a su Planner y a su derecho. La segunda queda Gratis. Rechazar lecturas cruzadas y no aceptar el UID enviado en el cuerpo como autoridad. |
| CORS e ingreso | Preflight y POST desde el origen autorizado. Rechazar origen ajeno, método inválido y solicitudes sin Auth o App Check. Los internos no son accesibles desde el perímetro público. |
| Webhook | Firma exacta sobre cuerpo bruto, ventana temporal y modo/procedencia correctos. Rechazar firma inválida y evento de otra cuenta. Un duplicado o reordenamiento no concede Premium dos veces. |
| OIDC | Audiencias exactas de destino, emisor y sujeto autorizados, expiración, rechazo de otro destino o identidad. Una entrega repetida conserva la revisión idempotente. |
| Compra individual | Precio `one_time` de 9900 unidades menores de MXN y modo `payment`, consentimiento exacto, tarjeta sin autorización futura, factura y conciliación canónica. Expiración conserva datos. Confirmar que no queden suscripciones ni schedules. El pago real sigue fuera de la prueba cerrada. |

## Cierre y rollback

Ante fallo o incertidumbre, detener nuevas admisiones y Checkout con las transiciones autorizadas, pausar las tareas de transporte que puedan provocar efectos y conservar la capacidad de conciliación cuando sea seguro. Revisar las sesiones Stripe emitidas y eventos pendientes. Una barrera de aplicación no cancela sesiones Stripe. Resolverlas por su identidad original y con permisos y autorización específicos. Cerrar la ruta externa por destino y restaurar el artefacto cerrado acreditado por ZIP, generación y digest, con revisión independiente de tráfico e ingreso. Si hay discrepancia o una actualización incierta, consultar la operación existente antes de repetir. Verificar 503 desde origen autorizado y reconciliar recibos, derechos pagados y datos activos. No reiniciar recursos ni contadores.

En paralelo, mantener pendientes aprobación exacta de documentos públicos, privacidad y ARCO, domicilio y soporte, IVA, CFDI individual/global y devoluciones o disputas. Los recibos Stripe no sustituyen CFDI. Bloquear recurrencia en el modelo comercial y en el proveedor. [Preparación fiscal y primer ingreso](COMMERCIAL_ALDANTE_FIRST_REVENUE.md)
