# Bootstrap 02 · protección, identidad y permisos

El grupo inicial de seis recursos está cerrado. Las identidades de recursos y las evidencias privadas están registradas en el [recibo operativo comunicado por el propietario](COMMERCIAL_ALDANTE_BOOTSTRAP_02_EXECUTOR.md). Esta fase se limita a la propuesta y preparación offline. Su alcance es Datos `aldante-data` (540357680294) y Finanzas `aldante-finance` (159565677119), con recursos regionales en `us-central1`. Las altas públicas, Stripe Live, despliegues y nuevas versiones de secretos siguen cerrados.

El [ejecutor operativo de protección](COMMERCIAL_ALDANTE_PROTECTION_RUNNER.md) prepara y verifica los tres grupos firmables. IAM sigue en revisión local.

## 1 · Inventario y autorización

Ejecutar después de revisar el commit en Cloud Shell. Salida privada fuera de Git. Los resultados con permiso insuficiente o error quedan sin verificar. No repetir el ejecutor de creación ni el inventario de versiones de los secretos ya acreditado.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE_PRIVATE:?Carpeta privada existente}"
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  nvm use 24.22.1
  export PATH="$PWD/node_modules/.bin:$PATH"
  out=$(mktemp -d "$ALDANTE_PRIVATE/bootstrap02-protection.XXXXXX")
  printf 'Evidencia privada: %s\n' "$out"
  node scripts/inventory-aldante-launch.cjs > "$out/launch.json"
  node -e 'const rows=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); for(const [project,number] of [["aldante-data","540357680294"],["aldante-finance","159565677119"]]) if(!rows.some(r=>r.project===project&&r.number===number&&r.status==="inventory-collected"))process.exit(1)' "$out/launch.json"
  collect() {
    name=$1; shift
    "$@" > "$out/$name.json" 2> "$out/$name.log" || printf 'Sin verificar: %s\n' "$name" >&2
  }
  for p in aldante-data aldante-finance; do
    collect "$p-database" gcloud firestore databases describe --database='(default)' --project="$p" --format=json
    collect "$p-indexes" gcloud firestore indexes composite list --database='(default)' --project="$p" --format=json
    collect "$p-default-build" gcloud builds get-default-service-account --region=us-central1 --project="$p" --format=json
    collect "$p-artifacts" gcloud artifacts repositories list --location=us-central1 --project="$p" --format=json
  done
  collect data-bucket gcloud storage buckets describe gs://aldante-data-planner --project=aldante-data --format=json
  collect data-bucket-iam gcloud storage buckets get-iam-policy gs://aldante-data-planner --project=aldante-data --format=json
  collect data-storage-identity gcloud iam service-accounts describe aldante-storage@aldante-data.iam.gserviceaccount.com --project=aldante-data --format=json
)
```

Completar en las consolas el estado vigente de reglas Firestore, Auth, API keys públicas, App Check, dominios, políticas efectivas y dependencias de cuentas predeterminadas. Contrastar UID antes de tocar una base. Revisar bindings heredados, condiciones, denegaciones, impersonación, principal numérico y dependientes de App Engine, Compute y los agentes de servicio. Usar Policy Analyzer o Policy Troubleshooter para permisos concretos de la matriz. Un binding ausente en la política directa no acredita ausencia de acceso efectivo. Cualquier retirada de permisos exige evidencia de dependencia, autorización y verificación posterior.

Guardar un plan privado por grupo que fije commit, ID estable, pares de proyecto/número, recurso, estado observado, diff exacto, huellas de artefactos, aprobador, verificación y recuperación. Firmar solo el grupo exacto con una acción nueva y las claves Ed25519 existentes. No reutilizar las firmas de creación ni usar su ejecutor para reglas, IAM o consola. El alcance de IAM, los valores de consola y las referencias a recursos aún inexistentes se cierran tras inventario. Este documento no genera aprobaciones.

## 2 · Reglas, índices y bucket

Copiar y verificar estos bytes localmente. No publicar nada durante la preparación.

```sh
(
  set -euo pipefail
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  out=$(mktemp -d /tmp/aldante-protection.XXXXXX)
  mkdir "$out/data" "$out/finance"
  cp commercial/live/firestore.rules "$out/data/firestore.rules"
  cp commercial/live/firestore.rules "$out/finance/firestore.rules"
  cp commercial/live/data/firestore.indexes.json "$out/data/firestore.indexes.json"
  cp commercial/live/firestore.indexes.json "$out/finance/firestore.indexes.json"
  cd "$out"
  sha256sum -c <<'SHA'
908ca11ae625191434172336f5b9a2f4fd5730c5a24db97a46ab3806a75fc650  data/firestore.rules
908ca11ae625191434172336f5b9a2f4fd5730c5a24db97a46ab3806a75fc650  finance/firestore.rules
6742255415c36daf631b52f233039190af819205cc41fa58d07dd7d9e180c2b9  data/firestore.indexes.json
495e525241782f3b1c4c7bad4ba088a9006441ed13cd2a797a0fe3483b0acb07  finance/firestore.indexes.json
SHA
  printf 'Artefactos locales: %s\n' "$out"
)
```

Cambios propuestos por base `(default)`: la regla deniega lecturas y escrituras directas en ambas. Datos no propone índices compuestos ni cambios de índices de campo único para las consultas del candidato actual. Finanzas propone un compuesto de alcance colección para `aldanteLiveV1_jobs`, con `state ASC` y `dueAt ASC`. El archivo vacío de Datos **no autoriza borrar índices existentes**. Comparar reglas, índices y consumidores observados y detenerse si se requiere un cambio adicional. Aprobar publicación separada por proyecto y UID. Tras publicación autorizada, leer el ruleset activo y comparar bytes y release, esperar el índice Finanzas en estado listo y comprobar que un cliente directo no puede escribir ni leer. Conservar el ruleset anterior y el inventario de índices para un rollback explícito. No eliminar índices ante un error de propagación.

El bucket comercial es **`aldante-data-planner`** y se usa por GCS del lado servidor. Fijar `storage.bucket` a ese valor en el manifiesto con `identityAuthority:"data-v1"`; se rechaza el nombre predeterminado. El host abre explícitamente el bucket del manifiesto y contrasta nombre y número de proyecto. La configuración web solo toma `apiKey`, `authDomain`, `projectId` y `appId`; omitir `storageBucket` al armar la ficha del navegador. El valor `aldante-data.firebasestorage.app` devuelto por el SDK no acredita la existencia de otro bucket. No crear el predeterminado. Para GCS, la protección efectiva son IAM de bucket, acceso uniforme y prevención de acceso público. Una regla Firebase no sustituye esa política. Conservar Standard, siete días de soft-delete, sin versionado ni expiración por antigüedad. El acceso de borrado para mantenimiento es independiente y queda diferido.

## 3 · Propuesta de builders e IAM

Proponer una cuenta `aldante-builder` en cada proyecto y una identidad de despliegue por alcance. Antes de crear las cuentas, fijar repositorio Artifact Registry, artefacto de fuente y destino de logs observados. La identidad por defecto de la región puede variar; comprobar qué principal usará Cloud Build y declarar el builder exacto en la solicitud de despliegue futura. Aprobar primero creación de cuentas, después el diff de bindings para recursos conocidos. Nunca ampliar roles de las cuentas predeterminadas como atajo.

| Identidad | Alcance mínimo a revisar antes de firmar |
| --- | --- |
| Storage runtime de Datos | Firestore Datos para documentos y transacciones del Planner. Auth `firebaseauth.users.get` para verificar revocación de Datos. En `gs://aldante-data-planner`, `storage.buckets.get`, `storage.objects.get` y `storage.objects.create`. Sin borrado, sin acceso a Finanzas ni a secretos. |
| Finance user | Documentos y transacciones financieras en Finanzas. Lectura de cuentas de Auth en Datos mediante `firebaseauth.users.get` únicamente, con una prueba aislada de `verifyIdToken(token,true)`. Secret Manager accessor separado para Customer, Checkout y lectura, en contenedores exactos cuando se autoricen versiones. Sin escritura en Datos. |
| Webhook y worker | Cada uno con capacidad para sus documentos financieros. Webhook usa firma y lectura Stripe, worker solo lectura Stripe. Worker invocable por Scheduler; webhook externo solo tras autorización de ingreso y firma obligatoria. |
| Publisher y receiver | Publisher lee y actualiza su salida financiera y usa la clave de firma de derechos. Receiver escribe su estado de proyección en Datos, verifica firma, release y UID y usa la clave pública. Publisher solo invoca receiver por OIDC. Sin acceso mutante directo desde Finanzas a Firestore de Datos. |
| Scheduler | Cuenta emisora dedicada, `roles/run.invoker` únicamente en worker/publisher cuando existan y previa aprobación. Conservar al agente administrado sus permisos propios. `actAs` solo para quien configure el job y sobre esa cuenta. Jobs pausados hasta su ensayo. |
| Builders | Lectura del objeto fuente autorizado, escritura en el repositorio exacto de Artifact Registry y logs en el proyecto de compilación (si se usa Cloud Logging). Verificar lectura de imágenes base/repo y acceso concreto requerido por el builder. Sin secretos, Auth ni Firestore de negocio. |
| Desplegador | Permisos de despliegue del tipo de recurso aprobado en su proyecto y `iam.serviceAccounts.actAs` sobre los builders y runtimes exactos que seleccione. Mantener la configuración de IAM de invocación en un permiso o fase aparte. Sin edición de datos. |

Precisar los permisos de `datastore.entities`, transacciones y alcance de base con la API y Policy Troubleshooter antes de la firma. Las colecciones no son frontera IAM. Las comprobaciones de nombres y rutas del código no sustituyen aislamiento por proyecto. `roles/secretmanager.secretAccessor` se plantea por contenedor autorizado, no a nivel proyecto. La versión se fija en el manifiesto una vez exista una autorización separada para cargarla. Ningún rol de esta tabla constituye una concesión. Probar negativos cruzados y guardar diff/lectura posterior. Ante una discrepancia, conservar bindings preexistentes y revertir solo el delta aprobado y observado, tras comprobar dependientes.

## 4 · Auth, App Check y OIDC

- **Consola de Datos:** Web App exacta `1:540357680294:web:0c412cb9616ef4ec13e867`. Aprobar dominio, web OAuth redirect exacto, handler `/__/auth/handler` y retorno HTTPS. Preparar Google y Email/Password, verificación y restablecimiento con proveedor nativo en español. Revisar políticas de contraseña y protección contra enumeración, cuotas y respuesta a abuso. Diferir habilitación que exponga registro al público si no puede acotarse al ensayo. La Web App de Finanzas queda de inventario del manifiesto, sin segunda sesión. Mismo UID solo por autenticación acreditada, nunca unión por correo.
- **App Check y API pública:** registrar reCAPTCHA Enterprise para esa Web App de Datos y dominios exactos. Revisar restricciones de API key por origen HTTPS y APIs necesarias, incluyendo Auth/App Check según SDK, sin usar la clave pública como frontera de seguridad. Verificar antes de enforcement que OAuth y formularios siguen funcionando. Sin tokens debug, fallback a otro App ID o aceptación de App Check de Finanzas. En endpoints propios probar emisor/audiencia erróneos, UID ajeno, correo sin verificar, token revocado, app incorrecta y origen no autorizado. El ensayo de entregas reales y los dos perfiles sintéticos requieren aprobación independiente.
- **OIDC posterior:** una vez observadas las URLs canónicas privadas, fijar en el manifiesto `schedulerAudience` (worker), `publisherJobAudience` (publisher) y `audience` (receiver). Guardar las URLs exactas HTTPS de cada servicio y sus entry points en el expediente. Antes de desplegarlos, no inventar las URLs de Cloud Run. Fijar `schedulerSubject` y `publisherSubject` mediante los `uniqueId` numéricos observados, distintos entre sí. Scheduler solo invoca worker/publisher. Publisher solo invoca receiver. Revisar firma, audiencia exacta, sujeto, expiración y no reutilización en otro endpoint. Diferir todos esos bindings hasta que existan los endpoints y haya autorización separada.

Orden: inventario, reglas/índices y cuenta de build en grupos independientes cuando los datos estén fijados; después IAM de recursos conocidos y configuración privada de Auth/App Check; por último audiencias y bindings dependientes. Si falla una mutación autorizada, capturar estado real, conservar recibos y no reintentar hasta conciliar. Para Auth/App Check conservar primero el snapshot de configuración anterior para propuesta de reversión por campo. Mantener pendientes la verificación real de presupuestos/canales y la evaluación de PITR y backups independientes. La historia del Planner no reemplaza copias de recuperación de Firestore.
