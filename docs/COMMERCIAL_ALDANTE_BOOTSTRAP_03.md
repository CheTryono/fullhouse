# Aldante · Bootstrap 03

## Base y alcance

La PR #97 está fusionada en `68531595dfe994ed66982da2b095b72e44e4791d`. La evidencia comunicada por el propietario acredita Bootstrap 01 (35/35), Bootstrap 02 inicial (6/6) y protección (7/7), incluidas las reglas de denegación directa y el índice de Finanzas READY. Conservar expedientes, planes y firmas previos. [Evidencia de protección](COMMERCIAL_ALDANTE_PROTECTION_RUNNER.md) · [Grupo inicial](COMMERCIAL_ALDANTE_BOOTSTRAP_02_EXECUTOR.md)

Datos `aldante-data` (540357680294), Finanzas `aldante-finance` (159565677119), región `us-central1`. El ejecutor comprueba números, los UID de Firestore cuando procede, la identidad exacta de Storage y de ambos builders. Ancla los demás UID numéricos a un inventario nuevo y los compara antes de mutar. No usa cuentas predeterminadas ni lee valores de secretos. Archivos privados fuera de Git. No se repiten Bootstrap 01/02 ni FIN-02, REN-01 o FIRST-01.

El propietario ya confirmó los recursos de compilación dedicados **4/4**. Para preparar los ZIP y las revisiones IAM sin repetir aprovisionamiento, usar el [procedimiento consolidado de fuentes cerradas](COMMERCIAL_ALDANTE_BOOTSTRAP_03_CLOSED_ZIPS.md). El primer inventario siguiente queda como antecedente.

## Primer inventario de lectura

Usar el hash exacto publicado en la PR #98 como `ALDANTE03_EXPECTED_COMMIT`. Ejecutar desde el checkout, con gcloud ya configurado por el operador y `ALDANTE_PRIVATE` como carpeta privada persistente fuera del repositorio. No instala dependencias ni ejecuta grupos ya acreditados. Solo consulta recursos pendientes de compilación e identidades de Bootstrap 03.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE03_EXPECTED_COMMIT:?Commit completo de la revisión}"
  : "${ALDANTE_PRIVATE:?Carpeta privada existente fuera del checkout}"
  nvm use 24.22.1
  test "$(node --version)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "$ALDANTE03_EXPECTED_COMMIT"
  test -z "$(git status --porcelain --untracked-files=all)"
  private=$(realpath -e -- "$ALDANTE_PRIVATE")
  test -d "$private"
  case "$private/" in "$(pwd -P)/"*) printf 'El expediente debe quedar fuera del checkout.\n' >&2; exit 2 ;; esac
  df -Pk . "$private"
  df -Pk . "$private" | awk 'NR>1 && $4<65536 {bad=1} END {exit bad}'
  out=$(mktemp -d "$private/bootstrap03-first-read.XXXXXX")
  printf 'Expediente privado: %s\n' "$out"
  node scripts/aldante-build-resources.cjs observe "$out/build-resources.json"
  git rev-parse HEAD > "$out/commit.txt"
  (cd "$out"; sha256sum commit.txt build-resources.json > SHA256SUMS; sha256sum -c SHA256SUMS)
  node - "$out/build-resources.json" <<'NODE'
const fs=require('node:fs'), input=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const [project,row] of Object.entries(input.projects)){
 const states=values=>Object.fromEntries(Object.entries(values??{}).map(([name,result])=>[name,result.status]));
 console.log(JSON.stringify({project,identity:row.identity.status,builder:row.builder?.status,
  defaultBuilder:row.defaultBuilder?.status,repositories:states(row.repositories),buckets:states(row.buckets),
  runtimes:states(row.runtimes)}));
}
NODE
)
```

`absent` se reserva a una respuesta explícita 404 de un recurso exacto en un proyecto comprobado. Si el proveedor devuelve 401/403, se registra `authorization-blocked`. Fallos de consulta, respuestas no compatibles o identidad de proyecto alterada quedan `unverified`; en ese caso se omiten las lecturas dependientes. La lectura de cuenta predeterminada es informativa: el builder decidido es el dedicado y su principal efectivo aún debe comprobarse en el recibo de compilación. Un 404 de bucket de nombre global no garantiza disponibilidad al crear. El resultado conserva metadata en privado y el resumen visible solo informa estados. **Este bloque no firma ni aplica.**

## Contrato Gen2 y aprovisionamiento previo

- **Cloud Functions Gen2**, incluido `gcloud functions deploy --gen2`, usa el flujo de Cloud Functions, su agente, repositorio administrado habitual `gcf-artifacts` y bucket regional de fuentes `gcf-v2-sources-<número>-us-central1`. Mantener el contrato Gen2 aprobado con `buildConfig.serviceAccount`, `dockerRepository` y `source.storageSource`. El JSON fija la generación de la fuente. No asumir que una opción CLI equivalente conserva esa generación: verificar la operación final y usar el contrato REST revisado si hace falta.
- **Cloud Run desde código**, `gcloud run deploy --source`, es otro flujo. Su repositorio administrado habitual es `cloud-run-source-deploy`. Se inventaría para distinguirlo, pero su presencia no satisface el contrato Gen2 ni justifica conceder al builder de Functions los permisos de Cloud Run desde código. [Compilación de Cloud Run functions](https://cloud.google.com/functions/docs/building) · [Despliegue de Cloud Run desde código](https://cloud.google.com/run/docs/deploying-source-code)

Preferir `gcf-artifacts` si ya está observado como Docker estándar regional con limpieza compatible. Si el repositorio o el bucket administrado faltan, **no provocar su creación mediante un despliegue**. El ejecutor nuevo permite preparar, revisar, firmar y verificar un plan separado, limitado a `aldante-functions` (Docker estándar, limpieza en dry run) y/o `<proyecto>-build-source` (Standard regional, acceso uniforme, prevención de acceso público, siete días de soft-delete, sin versionado ni lifecycle de borrado). Solo incluye recursos exactos con ausencia confirmada y con alternativa administrada ausente o incompatible de forma observable. Una alternativa administrada compatible impide crear el duplicado. Si falta acceso o la alternativa cambió después de preparar el plan, detenerse. Añadir recursos solo donde el inventario y los permisos lo justifiquen.

Para ese **plan separado**, crear una ficha privada con el campo `resources`, una lista de objetos con exactamente `project`, `kind` (`repository` o `bucket`) y `reason` (motivo concreto que cite la observación y el permiso necesario). Desde el checkout, con Node 24.22.1 y todas las rutas privadas:

```sh
tool=scripts/aldante-build-resources.cjs
node "$tool" prepare "$INPUT" "$OBSERVED" "$INVENTORY_SHA" "$PLAN"
node "$tool" review "$INPUT" "$OBSERVED" "$INVENTORY_SHA" "$PLAN"
```

`OBSERVED` es `build-resources.json` y `INVENTORY_SHA` su SHA-256, guardado en el expediente anterior. `PLAN` es una ruta privada nueva. Después de una autorización específica, el operador puede usar `sign INPUT OBSERVED INVENTORY_SHA PLAN PLAN_HASH OWNER_KEY OWNER_PUBLIC APPROVAL`. Solo después de aprobar la aplicación, usar `apply INPUT OBSERVED INVENTORY_SHA PLAN APPROVAL OWNER_PUBLIC`. Verificar con `status INPUT OBSERVED INVENTORY_SHA PLAN`, que no requiere firma vigente. Preservar los archivos y el journal. Un recibo incierto solo habilita nuevas lecturas, nunca un segundo POST. Ante deriva o colisión revisar con el proveedor; no borrar recursos para desbloquear. La firma de IAM ni las anteriores de Bootstrap autorizan este grupo.

**Después de confirmar el recurso**, autorizar por separado subir un ZIP cerrado con nombre único y precondición de objeto nuevo. Guardar los bytes locales aprobados y su SHA-256. Registrar generación y MD5 observados. La ficha A admite el bucket dedicado y, solo cuando se eligió explícitamente, `dedicatedRepository:"aldante-functions"` en la entrada del proyecto. Sin esa propiedad usa `gcf-artifacts`. El ejecutor no sube fuentes ni crea compilaciones. El ZIP, la generación, la compilación, el digest y los recibos forman la cadena de recuperación; no promover por etiqueta mutable. Mantener en dry run la limpieza y excluir imágenes vigentes y de rollback.

### Compatibilidad de permisos antes de abrir

| Ruta | Comprobación necesaria |
| --- | --- |
| Cloud Storage · fuente | La condición por `resource.name` limita `storage.objects.get` a un **nombre**, no a una generación. Usar la generación en `storageSource`. Evaluar permiso efectivo sobre el objeto exacto y denegación sobre un objeto vecino. Las operaciones de creación, listado o consulta de metadata del bucket usan otro recurso o permiso. Si Functions/Cloud Build exige otra llamada o cambia el principal, parar y justificar un delta separado. |
| Cloud Build y Functions | Verificar por separado lectura de fuente por los principales efectivos, entrega a Cloud Build, escritura de logs, permisos Docker y `actAs`. Confrontar códigos de error con principal y recurso, no atribuir todos al builder. El acceso necesario del agente administrado no se concede con roles generales ni se sustituye con un build provisional. |
| Firestore · C–E | La condición está anclada a la base, pero la autorización de metadata de base puede diferir de la que evalúa `get/list/create/update` o la transacción. Confirmar cada permiso mediante Policy Troubleshooter con el recurso que realmente evalúa el servicio y, en una aceptación autorizada posterior, con el SDK y la identidad exactos. Si la condición resulta desconocida, una operación está denegada o se evalúa otro tipo de recurso, detener el grupo; no convertirlo en rol sin condición ni ampliar a otra base. |
| Estado anterior | La comparación de política v3 preserva miembros, condiciones y auditoría, y usa etag en cada escritura. Incluso con una coincidencia exacta, otro binding para el mismo rol/principal con distinta condición exige revisión. Investigar permisos heredados y denegaciones aparte. |

Las referencias públicas orientan la revisión, pero aquí no se consultaron proyectos ni se acreditó el comportamiento efectivo de esas condiciones. La consulta directa de las referencias públicas desde el entorno devolvió 403. [IAM de Firestore](https://cloud.google.com/firestore/docs/security/iam) · [Condiciones de Cloud Storage](https://cloud.google.com/storage/docs/access-control/iam-conditions)

### Decidir con el primer expediente

| Resultado | Siguiente paso |
| --- | --- |
| Administrado compatible | Reusar el repositorio y/o el bucket en ese proyecto. Guardar la evidencia de ámbito, limpieza y acceso efectivo antes de preparar A. |
| Dedicado ausente y administrado ausente o incompatible | Documentar el recurso y el permiso que impiden reutilizar el administrado, y preparar solo ese recurso. La creación, la carga del ZIP y las concesiones IAM tienen autorizaciones independientes. |
| Bloqueo de autorización, recurso sin verificar o deriva | Resolver la lectura o conciliar el estado. No usar el resultado como prueba de ausencia o como aprobación. |

Para revisar **A–E**, elaborar la matriz de accesos antes de autorizar cambios. A debe identificar por separado al agente administrado, al builder y al cargador del ZIP, con una decisión para lectura del objeto exacto y del vecino. B debe corroborar el principal nominal y `actAs` únicamente en las cuentas del plan. En C, D y E, registrar el recurso evaluado para lectura de metadata, lectura de documento, consulta, creación, actualización e inicio/confirmación de transacción, según las rutas realmente usadas. Si el analizador solo acredita metadata o devuelve `UNKNOWN` para una operación, dejar esa operación pendiente de una prueba autorizada con la identidad real. Confirmar además los negativos de acceso cruzado, eliminación, secretos e invocación. Revisar herencia, condiciones y denegaciones por separado. Ningún recibo del ejecutor acredita que estas pruebas pasaron.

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

Usar un checkout revisado de la PR, Node 24.22.1 y gcloud, con `ALDANTE_PRIVATE` apuntando al directorio privado persistente existente. No reinstalar dependencias. Para cualquier build futuro, usar un checkout temporal en `/tmp` y conservar solo evidencias y firmas necesarias en el expediente privado. El inventario de este ejecutor consulta solo los recursos del grupo. Usar el primer inventario de esta guía como punto de partida y completar solo las lecturas específicas del grupo elegido. Para A, preparar una ficha `input.json` privada con `group:"A"`, `deployer:null` y `sources` con dos claves exactas `aldante-data` y `aldante-finance`. Sus valores requieren `bucket`, `object` y `generation` como cadenas observadas. La única opción adicional es `dedicatedRepository:"aldante-functions"` cuando el repositorio dedicado se eligió y verificó por separado. `build-contract input.json` devuelve la referencia local Gen2 sin consultar Cloud. Para B usar `{"group":"B","sources":null,"deployer":"user:<correo confirmado>"}`; el marcador no es un usuario válido. Para C–E usar `{"group":"C","sources":null,"deployer":null}` y sustituir la letra por el grupo revisado.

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

[Recuperación residual de IAM A tras rechazo acreditado](COMMERCIAL_ALDANTE_IAM_A_RESIDUAL.md)
