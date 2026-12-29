# Aldante · Bootstrap 03

## Base y alcance

La PR #97 está fusionada en `68531595dfe994ed66982da2b095b72e44e4791d`. La evidencia comunicada por el propietario acredita Bootstrap 01 (35/35), Bootstrap 02 inicial (6/6) y protección (7/7), incluidas las reglas de denegación directa y el índice de Finanzas READY. Conservar expedientes, planes y firmas previos. [Evidencia de protección](COMMERCIAL_ALDANTE_PROTECTION_RUNNER.md) · [Grupo inicial](COMMERCIAL_ALDANTE_BOOTSTRAP_02_EXECUTOR.md)

Datos `aldante-data` (540357680294), Finanzas `aldante-finance` (159565677119), región `us-central1`. El ejecutor comprueba números, los UID de Firestore cuando procede, la identidad exacta de Storage y de ambos builders. Ancla los demás UID numéricos a un inventario nuevo y los compara antes de mutar. No usa cuentas predeterminadas ni lee valores de secretos. Archivos privados fuera de Git. No se repiten Bootstrap 01/02 ni FIN-02, REN-01 o FIRST-01.

## Contrato Gen2 y decisión de repositorio

Preferir **`projects/<proyecto>/locations/us-central1/repositories/gcf-artifacts`** si es Docker estándar, ya existe y permite el alcance requerido. El paquete A lee el repositorio efectivo y rechaza limpieza activa fuera de dry run. También requiere un bucket de fuentes existente del mismo proyecto, regional, privado con acceso uniforme/PAP, y un ZIP con nombre y generación exactos. El contrato devuelve `buildConfig.serviceAccount`, `dockerRepository` y `source.storageSource`. No contiene una orden de compilación o deploy. Usar ese fragmento junto con el manifiesto y release cerrado revisados cuando se prepare una operación Gen2 separada. Cloud Build puede depender del agente administrado para la puesta en marcha; verificar qué principal compila en la evidencia del build antes de aceptar. [Preparación de builders](COMMERCIAL_ALDANTE_BOOTSTRAP_02_PROTECTION.md)

Si `gcf-artifacts` o el bucket gestionado no existen, A queda bloqueado. Consultar primero qué recurso crearía Gen2 en esa región. Si no se puede verificar la identidad y autorizar el acceso mínimo antes de que Gen2 lo cree, revisar un grupo de aprovisionamiento independiente, acotado al recurso que falta. Solo se justifica un repositorio dedicado si el gestionado no permite el alcance, retención o control de rollback aprobado. En ese caso, elegir nombre/región/formato, verificar ausencia, preparar firma independiente y revisar la incorporación de ese destino al contrato. Esta PR no aprovisiona repositorios ni buckets. Evitar duplicar el servicio gestionado o sustituir temporalmente el builder.

La condición del permiso de lectura de fuentes fija el **nombre del objeto**. Gen2 fija la **generación** en su solicitud. El inventario comprueba la generación y el MD5 publicado del objeto y debe complementarse con huella SHA-256 del ZIP local/artefacto aprobado. Ninguna concesión de lectura sobre el bucket de datos sustituye esta ruta. La revisión del desplegador cubre únicamente `actAs` en cuentas exactas; los permisos de la API de despliegue, de creación de fuentes o de lectura de recibos se determinan al autorizar el despliegue cerrado. Tras una futura compilación aprobada, conservar el identificador de build, identidad efectiva, digest de imagen, huella de fuente y generación. No promover por etiqueta mutable. Antes de habilitar limpieza, evaluar sus candidatos en dry run y excluir digests vigentes y de rollback. No borrar evidencias como reversión.

## IAM por grupo

Cada fila se deriva de un inventario privado de políticas IAM v3, roles existentes y recursos. La revisión muestra principal, destino, rol o definición personalizada, condición exacta y delta aditivo. No imprime políticas completas. Los grupos usan permisos personalizados de alcance acotado. Si uno de esos roles ya existe, sus permisos y etapa deben coincidir; cualquier cambio de definición queda fuera. Los nombres con condición preexistente incompatible requieren revisión, sin añadir una concesión sin condición. Se preservan condiciones, otros miembros y la configuración de auditoría. No se conceden Owner, Editor, invocación, OIDC ni acceso a secretos.

| Grupo | Principal, recurso y permiso | Comprobación efectiva posterior |
| --- | --- | --- |
| A · Builder | Cada `aldante-builder` solo en su proyecto: crear entradas de Cloud Logging; repositorio Docker exacto para obtener metadatos y descargar/subir imágenes; lectura del objeto fuente bajo condición del nombre exacto. | Validar lectura de la generación fijada, registro de logs y escritura solo en el repositorio autorizado. Corroborar que no dispone de acceso al bucket Planner ni a secretos. |
| B · Desplegador | Usuario aprobado en ficha privada, permiso `iam.serviceAccounts.actAs` por cuenta exacta de builder y runtime del grupo. | Probar permiso en cada cuenta de destino y rechazo en las demás. Preparar permisos del servicio de despliegue posteriormente. |
| C · Almacenamiento | `aldante-storage`, Firestore Datos limitado por condición a `(default)`, lectura Auth de Datos y acceso al bucket `aldante-data-planner`: metadata del bucket, lectura y creación de objetos. | Comprobar transacciones y revocación con cuenta sintética. Comprobar que carece de borrado de objetos y de acceso a Finanzas. |
| D · Finanzas | `aldante-user/webhook/worker`, Firestore en `(default)` de Finanzas; únicamente `aldante-user` puede consultar `firebaseauth.users.get` en Datos. | Validar recepción del UID y revocación de Datos. Verificar denegación de escritura Firestore, Auth y Storage en Datos. |
| E · Proyección | `aldante-publisher` en Firestore Finanzas y `aldante-receiver` en Firestore Datos, cada uno con acceso a su propia base. | Probar separación y proyección firmada cuando existan servicios cerrados. No se conceden bindings de invocación hasta verificar URL, audiencia y sujeto numérico. |

Firestore se propone mediante bindings de proyecto condicionados a `resource.type == 'firestore.googleapis.com/Database'` y `resource.name == 'projects/<proyecto>/databases/(default)'`. Probar que la condición es compatible con operaciones de documentos y transacciones y con el runtime exacto. No relajarla si la prueba falla. El conjunto propuesto es lectura/listado y creación/actualización de documentos, más lectura de base. Revisar antes de abrir cuáles rutas de negocio requieren acciones adicionales y autorizar solo las demostradas. IAM no aísla por colección. No concede `datastore.entities.delete`.

Una política directa no prueba permisos efectivos. Usar **Policy Troubleshooter** con URI completa del recurso y permisos concretos, y **Policy Analyzer** para ancestros y bindings efectivos. Guardar resultados privados con identidad, recurso, decisión, condición, herencia y denegación. Repetir para permisos esperados y negativos, incluido `storage.objects.delete`, `secretmanager.versions.access`, acceso cruzado y `actAs` ajeno. Resolver consultas `UNKNOWN` con el operador. Si el análisis no modela la condición, mantener pendiente hasta una comprobación controlada. No usar impersonación como atajo ni introducir claves JSON. App Check, OIDC y reglas no se sustituyen con IAM.

Ejemplo de dos consultas, sin mutaciones, para el mismo principal:

```sh
gcloud policy-troubleshoot iam //cloudresourcemanager.googleapis.com/projects/540357680294 \
  --principal-email=aldante-user@aldante-finance.iam.gserviceaccount.com --permission=firebaseauth.users.get
gcloud policy-troubleshoot iam //cloudresourcemanager.googleapis.com/projects/540357680294 \
  --principal-email=aldante-user@aldante-finance.iam.gserviceaccount.com --permission=firebaseauth.users.update
```

## Cloud Shell · preparar, revisar y recuperar

Usar un checkout revisado de la PR, Node 24.22.1 y gcloud, con `ALDANTE_PRIVATE` apuntando al directorio privado persistente existente. No reinstalar dependencias. Para cualquier build futuro, usar un checkout temporal en `/tmp` y conservar solo evidencias y firmas necesarias en el expediente privado. El inventario de este ejecutor consulta solo los recursos del grupo. Complementar la lectura de compilación, sin crear nada:

```sh
(
  set -euo pipefail
  for p in aldante-data aldante-finance; do
    gcloud builds get-default-service-account --region=us-central1 --project="$p" --format=json
    gcloud artifacts repositories describe gcf-artifacts --location=us-central1 --project="$p" --format=json
  done
)
```

Ante un 403, clasificar como sin verificar, no como ausencia. Si la consulta de un proyecto falla, ejecutar la lectura del otro por separado. Para A, preparar una ficha `input.json` privada con `group:"A"`, `deployer:null` y `sources` con dos claves exactas `aldante-data` y `aldante-finance`. Sus valores tienen únicamente `bucket`, `object` y `generation` como cadenas observadas. `build-contract input.json` devuelve la referencia local Gen2 sin consultar Cloud. Para B usar `{"group":"B","sources":null,"deployer":"user:<correo confirmado>"}`; el marcador no es un usuario válido. Para C–E usar `{"group":"C","sources":null,"deployer":null}` y sustituir la letra por el grupo revisado.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  : "${ALDANTE_PRIVATE:?Carpeta privada fuera de Git}"
  : "${ALDANTE03_INPUT:?Ruta de la ficha privada aprobada para lectura}"
  out=$(mktemp -d "$ALDANTE_PRIVATE/bootstrap03-review.XXXXXX")
  printf 'Resultados privados: %s\n' "$out"
  tool=scripts/aldante-bootstrap03.cjs
  inventory="$out/inventory.json"
  plan="$out/plan.json"
  node "$tool" inventory "$ALDANTE03_INPUT" "$inventory"
  sha=$(sha256sum "$inventory" | cut -d' ' -f1)
  node "$tool" prepare "$ALDANTE03_INPUT" "$inventory" "$sha" "$plan"
  node "$tool" review "$ALDANTE03_INPUT" "$inventory" "$sha" "$plan"
)
```

Guardar el SHA-256 de la observación junto al plan. Los archivos se escriben exclusivamente al finalizar. `prepare` y `review` reconstruyen offline desde esos bytes y el grupo exacto. `review` expone el PlanHash del grupo. Después de aprobación explícita, reutilizar las rutas originales. La firma Ed25519 es exclusiva del grupo y no dura más de diez minutos. El permiso de crear roles personalizados y el de aplicar IAM deben quedar dentro de la autorización operativa del grupo, con su alcance y deltas revisados.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  : "${ALDANTE03_INPUT:?Ficha exacta del grupo}"
  : "${ALDANTE03_REVIEW_DIR:?Carpeta del plan revisado}"
  : "${ALDANTE03_INVENTORY_SHA:?Huella SHA-256 guardada en la revisión}"
  : "${ALDANTE03_PLAN_HASH:?PlanHash completo aprobado por el propietario}"
  : "${ALDANTE_OWNER_KEY:?Ruta privada de la clave Ed25519 existente}"
  : "${ALDANTE_PRIVATE:?Carpeta privada fuera de Git}"
  : "${ALDANTE03_APPROVAL:?Ruta nueva y privada de la firma}"
  tool=scripts/aldante-bootstrap03.cjs
  args=("$ALDANTE03_INPUT" "$ALDANTE03_REVIEW_DIR/inventory.json" "$ALDANTE03_INVENTORY_SHA" "$ALDANTE03_REVIEW_DIR/plan.json")
  node "$tool" sign "${args[@]}" "$ALDANTE03_PLAN_HASH" "$ALDANTE_OWNER_KEY" "$ALDANTE_PRIVATE/owner-public.pem" "$ALDANTE03_APPROVAL"
)
```

Solo después de confirmar que la autorización operativa permite aplicar, ejecutar en otra subsesión con las mismas rutas y huella:

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  args=("${ALDANTE03_INPUT:?Ficha exacta}" "${ALDANTE03_REVIEW_DIR:?Carpeta revisada}/inventory.json" "${ALDANTE03_INVENTORY_SHA:?Huella revisada}" "$ALDANTE03_REVIEW_DIR/plan.json")
  tool=scripts/aldante-bootstrap03.cjs
  : "${ALDANTE03_APPROVAL:?Firma del grupo autorizada}"
  : "${ALDANTE_PRIVATE:?Carpeta privada fuera de Git}"
  receipt=$(mktemp "$ALDANTE_PRIVATE/bootstrap03-apply.XXXXXX")
  node "$tool" apply "${args[@]}" "$ALDANTE03_APPROVAL" "$ALDANTE_PRIVATE/owner-public.pem" 2>&1 | tee "$receipt"
)
```

En otra subsesión, con las mismas rutas y SHA, ejecutar `node scripts/aldante-bootstrap03.cjs status "$ALDANTE03_INPUT" "$ALDANTE03_REVIEW_DIR/inventory.json" "$ALDANTE03_INVENTORY_SHA" "$ALDANTE03_REVIEW_DIR/plan.json"`. `status` es de solo lectura y funciona con la firma vencida. No acredita permisos efectivos por sí solo. `apply` relee etags y roles, y reserva durablemente cada intento antes de enviarlo. Si una respuesta queda incierta, conservar `plan.json.attempts` y observar. Si sigue pendiente, conciliar en privado con el proveedor y no repetir la escritura. Si se confirma y aún quedan pasos, renovar la firma del mismo plan si hace falta. Ante deriva o colisión, preservar el estado y preparar un alcance nuevo tras revisar. No eliminar roles ni recursos como rollback. Si corresponde revertir una concesión, revisar el delta exacto contra la política vigente y autorizar su retirada en otra operación.

## Auth de Datos y App Check · consola y aceptación privada

1. Abrir Firebase Console en **Datos 540357680294**, Authentication → Sign-in method. Inventariar los proveedores actuales y la opción de una cuenta por correo. Preparar Google y Email/Password como autoridades de una única sesión Data; Finanzas solo verifica Auth de Datos. Antes de habilitar, revisar si Identity Platform está disponible y si la opción de impedir alta de usuario final permite probar **ambos** proveedores con identidades preprovisionadas. Verificar costes vigentes por MAU y, si se requiriera un blocking trigger, invocaciones, latencia y permisos. No activar Identity Platform para verificar disponibilidad. [Identity Platform y precios](https://cloud.google.com/identity-platform/pricing)
2. Para el ensayo, usar dos cuentas sintéticas de direcciones distintas y evaluar la colisión de proveedores con una cuenta sintética adicional sin derechos. Firebase puede devolver `auth/account-exists-with-different-credential` o tratar de forma distinta los proveedores que considera de confianza. No asumir que «una cuenta por correo» impide toda vinculación nativa. Registrar proveedores y UID antes y después de cada prueba aprobada. Si el alta de Google no puede quedar limitada o la prueba cambia el vínculo sin consentimiento, bloquear la apertura y revisar una barrera de admisión previa al alta con Identity Platform/IdP o un entorno aislado. Una futura vinculación explícita exige sesión actual, reautenticación y prueba de posesión de ambas credenciales bajo el mismo UID. Nunca unir por email.
3. Authentication → Settings: revisar protección contra enumeración, política de contraseña y cuotas, entrega limitada y alertas de abuso. Authentication → Templates: conservar verificación/restablecimiento en español, remitente acordado y comprobar qué campos permite editar el proveedor. Para dominio propio, esperar a que el propietario fije el dominio HTTPS. Autorizar únicamente hosts exactos, fijar `authDomain`, OAuth redirect `/__/auth/handler` y retorno de correo compatible. Validar DNS/certificado y plantilla antes de abrir. [Firebase y redirecciones](https://firebase.google.com/docs/auth/web/redirect-best-practices)
4. Firebase → App Check: preparar reCAPTCHA Enterprise para **`1:540357680294:web:0c412cb9616ef4ec13e867`** y los dominios aprobados. En APIs & Services → Credentials, revisar la API key pública por referentes HTTPS y APIs necesarias para SDK/Auth/App Check. Probar positivos y negativos con proveedores reales tras autorización: app exacta, aplicación distinta, token ausente/alterado, origen ajeno y audiencia incorrecta. Observar métricas de solicitudes verificadas y no verificadas por app antes de solicitar enforcement aparte. No usar debug ni habilitar enforcement en esta fase. [App Check y reCAPTCHA Enterprise](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider)

### Matriz de acceso directo a Firestore

Con un operador y ventana independientes, comparar byte a byte el ruleset activo del proyecto exacto con la huella aprobada. En dos perfiles controlados, acreditar ID token reciente mediante verificación de firma, issuer/audience y revocación desde el verificador autorizado. Con el **mismo** token de cliente vigente, App Check válido cuando corresponda, proyecto correcto y un objetivo sintético, intentar una lectura directa de Firestore mediante el SDK cliente. Registrar solo etapa, clasificación, códigos y revisión del ruleset. Para escrituras, usar el simulador de reglas antes de cualquier prueba remota. No registrar tokens ni usar Admin SDK para la petición que debe quedar denegada.

| Caso | Evidencia necesaria |
| --- | --- |
| Reglas | Identidad y App Check válidos por separado, endpoint esperado y `PERMISSION_DENIED` del cliente con el ruleset confirmado. |
| Auth inválido o revocado | El verificador detecta fallo de autenticación o revocación. Registrar `UNAUTHENTICATED` cuando corresponda. |
| Proyecto/audiencia incorrectos | El verificador rechaza `aud` o `iss` antes de atribuir un resultado a reglas. |
| App Check | El control de aplicación falla con un Auth válido. Verificar la causa con diagnóstico o métricas autorizados. |
| Red | Timeout, DNS o transporte quedan sin verificar. Un 403 genérico no acredita ninguna causa. |

En Finanzas no existe segunda sesión comercial. Usar simulador o emulador sobre los mismos bytes con identidad sintética. Eso acredita la regla en simulación; la prueba directa con identidad cliente aceptada por Finanzas queda pendiente si no existe un mecanismo compatible autorizado. Una solicitud con token de Datos hacia Finanzas solo acredita la barrera de proyecto, si el verificador confirma esa causa.

## Backups, PITR y ruta crítica

Proponer **backups diarios durante siete días** para ambas bases. Evaluar PITR especialmente en Finanzas para recuperación entre snapshots. Revisar intervalo recuperable y edad real, fuentes e índices cubiertos, retención, ubicación, coste de GiB-mes y coste de restauración/lecturas. Los backups y PITR no reemplazan Stripe, secretos, Auth ni evidencia financiera externa. Firestore restaura hacia una base nueva de recuperación donde sea compatible; aprobar ubicación, nombre, costes e IAM restringido, dejar runtimes fuera, comprobar integridad y tiempos de recuperación antes de proponer corte. El bucket Datos tiene soft-delete de siete días y requiere su propio inventario y recuperación; no sustituye backups de Firestore. Conservar recibos financieros verificables y presupuesto independiente. [Backups de Firestore](https://cloud.google.com/firestore/docs/backups) · [PITR](https://cloud.google.com/firestore/docs/pitr)

Calcular por proyecto los minutos de compilación × tarifa de máquina, más GiB-mes de imágenes/fuentes, transferencias y logs. Ejemplo inicial: cuatro builds de cinco minutos y cuatro imágenes retenidas de 300 MiB representan 20 minutos y unos 1,17 GiB-mes, antes de otros SKUs. Añadir backups, PITR, restauración y soft-delete al escenario regional sin depender de créditos gratuitos. Confirmar presupuestos 300/200 MXN y entrega de alertas; son alertas, no límites. Mantener limpieza en dry run.

Camino crítico: revisión del inventario y recursos de compilación → cierre del contrato Gen2 y verificación IAM A–E → aceptación privada de Auth/App Check en paralelo con evaluación de recuperación → autorización separada de build y despliegue cerrado → OIDC e ingreso tras observar endpoints exactos. La apertura pública, los pagos, Stripe Live y el enforcement requieren sus propias decisiones. Este trabajo no activa ningún servicio.
