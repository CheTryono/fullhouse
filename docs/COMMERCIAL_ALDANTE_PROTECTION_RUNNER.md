# Aldante · ejecutor de protección y builders

La base es `4eee4933c7fffc673d398e2435c6771e2370cdc9`. El propietario reportó Node 24.22.1, Firebase Tools 16.0.1, **15/15** consultas y **4/4** artefactos con salida 0. El ejecutor verifica la huella `bc47b111a4e66e180f0f63d4df1b087b15ba8b8389c069470063c406a7c0a36c` de `SHA256SUMS` y vuelve a comprobar los archivos que lista. Mantener los originales bajo `$HOME/aldante-commercial-private/bootstrap02-protection.bpoNRr`, fuera de Git. Si difieren los nombres o huellas, detenerse y revisar el inventario privado. Codex no leyó ese expediente ni consultó los proyectos.

El propietario observó Firestore Native Standard con protección contra eliminación activa y retención de versión de 3600 s, PITR apagado y cero compuestos en ambas bases. Los UID se anclan a evidencia previa y se consultan de nuevo. No había repositorios Artifact Registry en `us-central1` ni cuentas `aldante-builder`. Se observaron cinco cuentas en Datos y ocho en Finanzas, y las identidades default de Cloud Build quedaron en privado. Bucket `aldante-data-planner` en US-CENTRAL1 con UBLA, PAP, 604800 s de soft-delete y versionado deshabilitado. Clase y lifecycle se revisan desde el inventario completo. La cuenta de storage tiene UID `103164079720009126647`.

## Tres grupos firmables y lecturas necesarias

- `rules-data`: nueva versión y release de reglas de denegación directa solo si hace falta. Ningún índice compuesto.
- `rules-finance`: reglas y un índice aditivo de colección `aldanteLiveV1_jobs`, `state ASC` + `dueAt ASC`. Firestore puede añadir `__name__ ASC`. Verificar el release activo, bytes y estado `READY`. Los índices existentes y campos únicos quedan fuera de la mutación.
- `builders`: dos cuentas `aldante-builder` previstas, verificadas por correo, descripción, estado y `uniqueId`. Solo creación de cuentas. No se elige la cuenta predeterminada como sustituto.

La lectura suplementaria `inventory` obtiene UID, release y contenido del ruleset anterior mediante Firebase Rules API, más el índice objetivo de Finanzas o el estado de ambos builders. Un 403 detiene el alcance; solo un 404 `NOT_FOUND` en la lectura autenticada exacta puede representar ausencia. El anterior ruleset se guarda completo en el archivo privado de observación; el resumen de revisión muestra referencia y huella. Los nombres de recursos y las instrucciones HTTP están fijados por el código.

En Cloud Shell, para cada grupo aprobado para lectura, usar un checkout revisado. El verificador admite las cuatro rutas anidadas exactas de `artifacts/data/` y `artifacts/finance/`, además de los archivos planos. Comprueba los bytes de cada entrada y de `SHA256SUMS` sin modificar el expediente. `inventory` recibe una ruta privada nueva y solo publica la observación cuando termina la consulta. `prepare` también publica un archivo completo de forma exclusiva. `prepare` y `review` son offline.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  : "${ALDANTE_GROUP:?rules-data, rules-finance o builders}"
  case "$ALDANTE_GROUP" in rules-data|rules-finance|builders) ;; *) exit 2 ;; esac
  d="$HOME/aldante-commercial-private"
  observed="$d/$ALDANTE_GROUP.observed.json"
  plan="$d/$ALDANTE_GROUP.plan.json"
  node scripts/aldante-protection.cjs inventory "$ALDANTE_GROUP" "$observed"
  node scripts/aldante-protection.cjs prepare "$ALDANTE_GROUP" "$d/bootstrap02-protection.bpoNRr" "$observed" "$plan"
  node scripts/aldante-protection.cjs review "$ALDANTE_GROUP" "$d/bootstrap02-protection.bpoNRr" "$observed" "$plan"
)
```

Conservar inventario, observación y ruta del plan. Si ya existen ambos, usar `review` sin repetir la generación. Si existe solo la observación completa, continuar desde `prepare`. Si una versión anterior dejó un archivo vacío, conservarlo y elegir rutas nuevas. Para futuras mutaciones ya autorizadas, copiar el hash completo revisado y elegir un archivo nuevo de firma. Usar la clave privada Ed25519 existente mediante su ruta. La firma anterior de Bootstrap 02 no sirve. Una firma vencida se sustituye con otra firma sobre el mismo alcance, en una ruta nueva, conservando los recibos.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  : "${ALDANTE_GROUP:?Grupo autorizado}"
  : "${ALDANTE_APPROVED_HASH:?PlanHash completo revisado}"
  : "${ALDANTE_OWNER_KEY:?Ruta de la clave Ed25519 existente}"
  : "${ALDANTE_APPROVAL:?Ruta privada nueva para la firma}"
  d="$HOME/aldante-commercial-private"
  args=("$ALDANTE_GROUP" "$d/bootstrap02-protection.bpoNRr" "$d/$ALDANTE_GROUP.observed.json" "$d/$ALDANTE_GROUP.plan.json")
  node scripts/aldante-protection.cjs sign "${args[@]}" "$ALDANTE_APPROVED_HASH" "$ALDANTE_OWNER_KEY" "$d/owner-public.pem" "$ALDANTE_APPROVAL"
)
```

Solo después de autorizar el grupo exacto y asegurar un único operador de publicaciones:

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  d="$HOME/aldante-commercial-private"
  args=("${ALDANTE_GROUP:?Grupo autorizado}" "$d/bootstrap02-protection.bpoNRr" "$d/$ALDANTE_GROUP.observed.json" "$d/$ALDANTE_GROUP.plan.json")
  receipt=$(mktemp "$d/protection-apply.XXXXXX")
  node scripts/aldante-protection.cjs apply "${args[@]}" "${ALDANTE_APPROVAL:?Firma vigente}" "$d/owner-public.pem" 2>&1 | tee "$receipt"
)
```

Usar `node scripts/aldante-protection.cjs status "${args[@]}"` en la misma subsesión de preparación de argumentos, incluso después de vencer la firma. Guardar el resultado en un recibo nuevo. `protection-pending` con salida 1 durante la construcción de índices es recuperable mediante lectura. Si la creación ya se registró, el mismo plan observa estado sin repetirla. Si se perdió el nombre del ruleset creado, detenerse y conciliar con evidencia de Rules API; no adoptar uno por similitud. Conservar `*.plan.json.attempts`. Verificar el puntero inmediatamente antes de publicar. La API de releases aquí no ofrece comparación y escritura atómicas: congelar publicaciones concurrentes y comparar el resultado posterior. Si se necesita rollback de reglas, revisar y autorizar otro plan que apunte al ruleset anterior observado. No borrar índices, rulesets, cuentas ni otros recursos como rollback.

Tras la aceptación independiente con Auth de Datos, realizar la prueba negativa desde una cuenta sintética y la **API cliente** de cada proyecto, sin credenciales Admin. Validar previamente vigencia, emisor y audiencia del token de prueba. Usar lectura de un documento sintético; esperar `PERMISSION_DENIED` con token correcto y el ruleset exacto activo. Registrar separadamente `UNAUTHENTICATED`, timeout, error de proyecto y rechazos de App Check. Si la base de Finanzas no dispone de una identidad cliente de ensayo compatible, usar primero evaluación de reglas con identidad sintética en el simulador, y dejar pendiente una prueba directa autenticada. No habilitar una segunda sesión comercial ni publicar tokens en capturas. Para escrituras, evaluar denegación en simulador sin crear documentos reales. Un 403 aislado no acredita la causa.

## IAM y compilación antes de desplegar

```sh
(
  set -euo pipefail
  umask 077
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  observed="$HOME/aldante-commercial-private/bootstrap02-protection.bpoNRr"
  node scripts/aldante-protection.cjs iam-candidates
  node scripts/aldante-protection.cjs iam-observed finance-user-auth "$observed"
  node scripts/aldante-protection.cjs iam-observed data-storage-objects "$observed"
)
```

Para otros alcances, `iam-review ID POLICY_WRAPPER SHA256` verifica un archivo privado con forma `{resource,policy}` y huella completa. Obtener el estado del recurso exacto con permisos autorizados. Las salidas muestran solo cambios aditivos candidatos, presencia condicional y huellas. No son autorizaciones de IAM ni confirman permisos efectivos. Una coincidencia condicional exige revisión manual y no se convierte automáticamente en un permiso sin condición. Para Firestore usar permisos de operaciones necesarios y evaluar su alcance por base con IAM Conditions donde se admitan. Si no es posible un ámbito de base verificable, revisar el alcance de proyecto antes de aprobar. Para los builders utilizar recibos de sus `uniqueId`, y para el desplegador autorizar `actAs` únicamente sobre identidades verificadas. Pendientes las fuentes de build, invocaciones OIDC y secrets. No se crean claves JSON ni existe un comando que aplique el diff IAM.

**Repositorios:** propuesta condicional de un Docker regional por proyecto, `projects/aldante-data/locations/us-central1/repositories/aldante-functions` y su equivalente de Finanzas. El manifiesto de despliegue Gen2 futuro debe elegir explícitamente su `dockerRepository` y la cuenta de build, comprobar soporte mediante un candidato cerrado y confirmar acceso a sus fuentes en Cloud Storage. Si se decide usar el repositorio gestionado que Gen2 crea (p. ej. `gcf-artifacts`), omitir los dedicados para evitar duplicación. Diferir creación de repositorios hasta esa decisión. Inventariar imágenes activas y de rollback; proponer política de limpieza inicialmente en dry run, con preservación de digests aprobados. Verificar fuentes compartidas y política de logs; no crear un bucket dedicado solo para repetir capacidad del proveedor.

Costes a estimar por proyecto con la tarifa regional vigente: minutos de build × tarifa de máquina, GiB-mes de imágenes y fuentes, transferencia, logs ingeridos/retenidos y versiones conservadas. Ejemplo de volumen inicial para dimensionar presupuesto: cuatro builds de cinco minutos y cuatro imágenes retenidas de 300 MiB por proyecto son 20 minutos y unos 1,17 GiB-mes de imágenes, antes de fuentes, logs y revisiones extra. Limitar reintentos y retención tras medir; excluir del ahorro supuesto los objetos bajo soft-delete y las imágenes fijadas para rollback. Pendientes los avisos de presupuesto 300/200 MXN, PITR y backups. Los 3600 s de retención de versión no acreditan copias independientes.

## Auth y App Check en paralelo

En Firebase de **Datos**, Authentication → Sign-in method: preparar Google y Email/Password y política «una cuenta por correo». Ante colisión, conservar el método original y el UID. El candidato no debe vincular por coincidencia de email; verificar el comportamiento nativo de Firebase en la aceptación. No habilitar proveedores públicos mientras solo se preparan los cambios. Para el ensayo, revisar si Identity Platform permite deshabilitar alta de usuario final manteniendo precreación administrativa exacta. Si el ajuste no es compatible con los proveedores o con el candidato, diferir habilitación hasta aprobar un mecanismo de acceso privado. App Check y admisión del Planner limitan acceso a servicios, pero no prueban que Auth bloquee creación pública.

En Authentication → Settings, revisar dominios autorizados, protección contra enumeración, política de contraseña, límites de abuso y ruta OAuth exacta. En Templates, preparar verificación y recuperación en español, identidad y controlador nativos y URL de retorno HTTPS. Revisar límites de personalización del proveedor integrado. No enviar correos durante la preparación.

En App Check registrar únicamente `1:540357680294:web:0c412cb9616ef4ec13e867` con reCAPTCHA Enterprise y dominios aprobados. Revisar en APIs & Services las restricciones HTTPS por referente y APIs necesarias de la clave pública. Consultar configuración y métricas antes de proponer enforcement, sin debug ni enforcement en esta entrega. Comparar App ID, issuer, audiencia, revocación y origen en aceptación privada. [Matriz de roles y condiciones](COMMERCIAL_ALDANTE_BOOTSTRAP_02_PROTECTION.md)
