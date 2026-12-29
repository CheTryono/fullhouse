# Aldante · preparación y aceptación de lanzamiento

El 1 de enero de 2027 es una fecha objetivo condicionada. Alcance inicial en México: **99 MXN finales por un mes de Premium**, pago individual sin renovación ni tarjeta guardada. El período empieza al acreditar el pago, o al vencer el período actual para una compra anticipada. El cálculo usa meses civiles en America/Mexico_City. Mantener Stripe Live cerrado.

El propietario confirmó que ambos proyectos están activos, con Firebase y facturación habilitados. Los presupuestos aprobados siguen pendientes de comprobación. La actualización de actividad económica ante SAT fue acreditada por el propietario. Quedan la validación de IVA, CFDI, configuración fiscal Stripe, política de reembolsos y aprobación exacta de documentos comerciales. FIN-02 y REN-01 permanecen retirados. FIRST-01 conserva su procedimiento separado.

## Integración y cierre de las PR sustituidas

Revisar e integrar la PR #95 una sola vez. Contiene los cambios de #93 y #94 y la recuperación de Bootstrap 01. Tras verificar que GitHub muestra #95 como fusionada y que el contenido integrado está en `origin/main`, abrir #93 y #94 y cerrar ambas con un comentario que enlace #95 e indique que se incorporaron allí. No usar Merge ni borrar las ramas. Esto conserva las discusiones y commits de referencia aunque el método de merge no preserve los mismos hashes. El cierre lo realiza el propietario después de integrar #95.

El propietario confirmó Bootstrap 01 en **35/35** mediante ejecución y lectura independiente. La configuración de los dos presupuestos fue comunicada por el propietario, con verificación independiente de alcance y entrega pendiente. [Evidencia de Bootstrap 01](COMMERCIAL_ALDANTE_BOOTSTRAP_01.md) · [Propuesta separada de Bootstrap 02](COMMERCIAL_ALDANTE_BOOTSTRAP_02.md)

## 1 · Inventario autorizado de solo lectura

`aldante-data` debe reportar **540357680294** y `aldante-finance` **159565677119**. Mantener la sesión del operador en Cloud Shell y no cambiar el proyecto predeterminado. La salida contiene metadatos de infraestructura e IAM. Revisarla privadamente y compartir solo estados y recuentos.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE_PRIVATE:?Indicar carpeta privada fuera del repositorio}"
  test -d "$ALDANTE_PRIVATE"
  nvm use 24.22.1
  set -o noclobber
  node scripts/inventory-aldante-launch.cjs > "$ALDANTE_PRIVATE/launch-inventory.json"
)
```

El colector fija ambos proyectos, detiene el inventario del que no coincida y utiliza solo comandos de lectura. Lista APIs, Firebase apps, bases, buckets, Hosting, Functions, nombres y metadatos de secretos, Scheduler en las dos regiones candidatas, cuentas de servicio e IAM de proyecto. Nunca lee valores de secretos. Un 403 marca acceso sin verificar. Otros errores o herramientas ausentes quedan sin verificar. Una lista vacía solo confirma ausencia dentro de su alcance y proyecto; comprobar el estado de la API, filtros, permisos y paginación del CLI. La salida no constituye una aprobación para crear recursos.

Completar manualmente en las consolas, sobre los números de proyecto comprobados:

| Vista | Comprobación y evidencia privada |
| --- | --- |
| Firebase Authentication en Datos | Métodos habilitados, una cuenta por correo, protección contra enumeración, política de contraseña, cuota/abuso, dominios y plantillas. En Finanzas, comprobar que el diseño unificado no depende de un segundo proveedor web. |
| Firebase App Check | App ID, proveedor reCAPTCHA Enterprise, claves por dominio, métricas, enforcement y ausencia de tokens debug en el artefacto. Verificar los endpoints propios aunque el panel muestre enforcement de productos Firebase. |
| Firestore y Storage | Ubicación, base nativa y nombre exacto, bucket del proyecto, acceso uniforme, prevención de acceso público, reglas, soft-delete, versiones y políticas de ciclo de vida. |
| IAM y Cloud Run | Roles heredados, condiciones y principales efectivos, invocadores por servicio, permisos sobre cada secreto y el bucket. La política del proyecto no prueba permisos efectivos ni alcance en recursos. |
| Scheduler, Monitoring y facturación | Buscar jobs fuera de las regiones consultadas, verificar que estén pausados y comprobar identidad, audiencia y destino. Verificar destinatarios, alertas y prueba de entrega de cada canal. |
| Hosting, DNS y correo | Sitio y release actual, dominios, certificados, DNS y redirects. Comprobar titularidad del dominio y validar correos solo en la fase externa. |

Para presupuestos, el colector lee la cuenta de facturación asociada y cuenta coincidencias exactas de filtro por número, período mensual, moneda MXN, importe y umbrales de gasto real. **Datos 300 MXN**, avisos **150/240/300 MXN**. **Finanzas 200 MXN**, avisos **100/160/200 MXN**. Cero coincidencias pide revisión, incluidas políticas incompatibles o permisos incompletos. Más de una coincidencia pide reconciliar duplicados. En consola verificar créditos incluidos, servicios incluidos, destinatarios y retraso de datos. Si falta un presupuesto, el propietario debe autorizar su creación en la cuenta y proyecto exactos. Las alertas no detienen consumo ni garantizan la entrega inmediata. [Presupuestos de Google Cloud](https://cloud.google.com/billing/docs/how-to/budgets)

## 2 · Decidir ubicación antes de crear

| Alternativa | Ventaja | Coste o dependencia |
| --- | --- | --- |
| Firestore y bucket regionales con backends en `us-central1` | Reutiliza los endpoints fijados en el cliente, el constructor y las Functions. Reduce saltos entre roles, base y objetos. | Datos primarios en EE. UU. según configuración. Medir latencia desde México y revisar transferencias internacionales y ubicación de copias y servicios asociados. |
| `northamerica-south1` (México) | Puede reducir latencia para usuarios próximos y favorecer objetivos de residencia para los productos disponibles. | Verificar disponibilidad y precios de todos los servicios y dependencias, incluida la ubicación del bucket, generación/runtime, Artifact Registry y Scheduler. El código fija `us-central1`; requiere una revisión explícita y nuevas huellas antes de elegir México para Functions. Dividir regiones añade RTT y posible transferencia. |
| Firestore multirregional en EE. UU. | Resiliencia adicional según ubicación elegida. | Mayor coste posible y ubicación fuera de México. Confirmar tarifas y compatibilidad con el bucket elegido. Exige una razón operativa para el volumen inicial. |

**Recomendación condicional:** si no hay restricción de residencia, las mediciones son aceptables y no existen recursos incompatibles, evaluar `us-central1` regional en ambos proyectos. Medir percentiles de lectura y guardado desde México y contrastar IAM y precios por servicio. Una decisión sobre Firestore o Storage no cambia la ubicación de Auth, Stripe, Hosting CDN, logs o proveedores de correo. La ubicación de Firestore y la elección de bucket requieren una decisión antes de crear. Cualquier reubicación posterior exige un proceso explícito de migración y aceptación, con coste y posible indisponibilidad. No recrear recursos en conflicto. [Ubicaciones de Firestore](https://firebase.google.com/docs/firestore/locations) · [Ubicaciones de Storage](https://cloud.google.com/storage/docs/locations) · [Regiones de Functions](https://firebase.google.com/docs/functions/locations) · [Regiones de Scheduler](https://cloud.google.com/scheduler/docs/locations)

## 3 · Fases y autorizaciones

| Fase | Acción | Criterio de paso |
| --- | --- | --- |
| Inventario y planificación | Comparar observaciones, manifiesto y responsables. Si procede, usar `inventory`, `plan` y `review` del bootstrap existente con el par exacto. | Revisar colisiones, ubicaciones, presupuestos, responsables y permisos. Sin mutaciones. |
| Recursos | Tras aprobar ubicaciones, habilitar APIs y crear solo recursos ausentes por el procedimiento del bootstrap y consolas del proyecto exacto. Revisar por separado replicación de secretos y almacenamiento. | Aprobar el plan exacto antes de `apply`. El bootstrap crea contenedores vacíos y no cubre todas las cuentas, Storage, Scheduler ni IAM. |
| IAM y secretos | Revisar diff por recurso, identidad y rol. Autorizar cada grupo y comprobar permisos; preparar versiones de secretos por separado. | Identidad de build sin secretos, Auth de runtime ni permisos de ingestión. Operador de despliegue con actAs acotado al runtime; builder con acceso solo a fuentes, repositorio, compilación y logs necesarios. Sin claves JSON persistentes. |
| Artefacto y despliegue cerrado | Construir sin bundle, verificar 503, cero secretos y ningún acceso de red. Para candidato con manifest, revisar firmas por rol y huellas. | Autorización de despliegue independiente. Confirmar entry point, región, proyecto, cuenta, origen, imagen y rollback. No usar Hosting histórico ni desplegar con ingress abierto implícito. |
| Aceptación privada | Aprobar solo dos UID sintéticos, ingreso requerido por cada servicio y una ventana acotada. Validar webhook firmado, proyección y jobs privados. | Ningún cobro Live. Si se necesita proveedor de pago externo, aprobar una aceptación Sandbox aislada con catálogo equivalente. Nunca apuntar el candidato Live a claves Sandbox. |
| Apertura | Revisar toda la matriz y el bloqueo fiscal, legal y operativo. | Autorización nueva de publicación, admisión y pagos Live. Los recibos de fases anteriores no conceden permisos nuevos. |

Comandos de planificación, construcción por rol, despliegue, inspección y rollback se mantienen en las guías existentes. Para construir la variante de una sola sesión, fijar primero un commit de main que contenga la PR #93 aprobada y aplicar sus instrucciones, sin apuntar este procedimiento a su rama. [Bootstrap y ejecución](COMMERCIAL_ALDANTE_EXECUTION.md) · [Operaciones e IAM](COMMERCIAL_ALDANTE_OPERATIONS.md) · [Almacenamiento y reglas](COMMERCIAL_ALDANTE_STORAGE.md) · [Hosting y documentos legales](COMMERCIAL_ALDANTE_ACCEPTANCE.md)

Después de verificar los dos números y el acceso de inventario, preparar el bootstrap con rutas privadas nuevas. El primer comando vuelve a observar únicamente los prerrequisitos del bootstrap. Los demás son locales y no generan firmas.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE_PRIVATE:?Indicar carpeta privada fuera del repositorio}"
  nvm use 24.22.1
  set -o noclobber
  node scripts/aldante-bootstrap.cjs inventory aldante-finance aldante-data > "$ALDANTE_PRIVATE/bootstrap.inventory.json"
  node -e 'const x=require(process.argv[1]); if(x.finance.number!=="159565677119"||x.data.number!=="540357680294")process.exit(1)' "$ALDANTE_PRIVATE/bootstrap.inventory.json"
  node scripts/aldante-bootstrap.cjs plan "$ALDANTE_PRIVATE/bootstrap.inventory.json" > "$ALDANTE_PRIVATE/bootstrap.plan.json"
  node scripts/aldante-bootstrap.cjs review "$ALDANTE_PRIVATE/bootstrap.plan.json"
)
```

**Separación de permisos tras evaluar #93.** La identidad de Finance user necesita verificar tokens de Auth de Datos con revocación mediante la lectura de usuario requerida por el SDK. Validar ese permiso efectivo en Datos sin administración de usuarios ni escritura en Datos; no extenderlo a otros roles. Exigir App ID de Datos y probar tokens de Finanzas, emisor, App Check y orígenes erróneos. El publicador solo invoca al receptor por OIDC; el receptor escribe en su propio proyecto y solo proyecta evidencia firmada. El runtime de Planner lee y crea objetos en el bucket acotado, sin permiso de borrar; ese permiso pertenece al ejecutor independiente temporalmente autorizado. Revisar todas las audiencias y principales numéricos. No tratar los nombres de colecciones como una frontera IAM. Secretos por versión y rol según la tabla existente, revisar IAM del recurso y del proyecto.

**Dominio y correos.** Designar el dominio único visible y el sitio candidato. Antes de cambiar DNS, aprobar dominio, titular, TXT de verificación, registros previstos, TTL y reversión. Confirmar HTTPS, autorizados de Auth, `authDomain` efectivo, `/__/auth/handler`, redirect exacto en OAuth y retorno seguro de enlaces de Firebase. Mantener inicialmente controlador nativo y proveedor integrado en español. Revisar qué campos permite Firebase; distinguir apariencia del correo de infraestructura de entrega. Para remitente personalizado futuro, verificar DKIM y alineación SPF/DMARC para el dominio de envío real; no añadir SPF duplicado ni relajar DMARC sin comprobar el impacto. Hacer la entrega privada en dos proveedores de buzón, revisar spam e idioma, validar RFC de remitente y enlace sin publicar URLs con códigos. Ninguna configuración garantiza la bandeja de entrada. [Redirecciones de Firebase Auth](https://firebase.google.com/docs/auth/web/redirect-best-practices)

**Cierre.** Detener primero creación de nuevas compras y admisiones; confirmar el control y su recibo, e inventariar sesiones ya emitidas antes de cualquier expiración autorizada. Mantener la conciliación de pagos pendientes mientras sea seguro y necesario. Pausar Scheduler si agrava el incidente, conservar el outbox y comprobar la cola antes de reanudar. Pausar escrituras de Datos si procede conservando lectura/exportación; cierre total o rollback requieren aprobación separada. Preservar períodos pagados, copias, recibos y atención de soporte. Rotar o deshabilitar credenciales y retirar IAM temporal únicamente después de reconciliar pendientes. Evitar cerrar facturación como mecanismo automático de presupuesto.

## 4 · Control económico

El candidato por rol ya fija **0 instancias mínimas, 1 máxima, concurrencia 1, timeout 120 s**. Medir latencia y cola con 2 y hasta 20 usuarios sintéticos antes de considerar ajustes. Estos controles acotan concurrencia por rol; una carga sostenida, cola o reintentos pueden consumir presupuesto incluso con una instancia. Mantener jobs pausados hasta aceptación; dos jobs cada 5 min implican **17.280 disparos en 30 días**. Ajustar intervalos después de medir retraso en recibos y derechos, nunca con el fin de ocultar pendientes.

Medir por proyecto y SKU con un piloto de 7 días: lecturas/escrituras por guardado, bytes nuevos por cambio de texto y foto, descarga desde nuevo dispositivo, CPU/memoria/latencia, llamadas App Check, ejecuciones Scheduler, accesos a Secret Manager, egress, logs y revisiones de build. Medir un perfil normal y otro intensivo con notas e imágenes. Proyectar la semana representativa por `30/7`, separar trabajos mensuales y fijos y comparar el escenario intensivo y uno con pico de 3×. Multiplicar cada magnitud por la tarifa regional vigente y convertir a MXN con tipo de cambio e impuestos. Usar precios sin depender de niveles gratuitos. Separar comisiones Stripe, correo y dominio de la facturación de Google. Registrar medición agregada, nunca contenidos.

| Magnitud | Qué contar |
| --- | --- |
| Capacidad lógica | Entidades activas y política del plan. No equivale al espacio de todos los objetos. |
| Reserva | Uso y margen contable, incluidos pendientes. No es almacenamiento físicamente usado. |
| Objetos vivos | Bytes de head, revisiones, chunks, archivos y fotografías, con inventario tras reconciliación. |
| Consumo facturable | Objetos vivos y versiones/soft-delete, copias, funciones, lecturas/escrituras, transferencia, compilación y logs. Un crédito de compactación no reduce automáticamente la factura. |

Conservar **32/128 MiB** y medir en paralelo **64/256 MiB** y ventanas **30/365 días** como propuestas, sin cambiar política. Veinte cuentas con 256 MiB requerirían 5 GiB de reserva antes de margen. Medir coste y presión por usuario al 70%, 85% y saturación, con restauraciones y descarga offline. Al vencer Premium conservar fotos, revisiones y exportación gratuita. Si el uso supera Gratis, comprobar explícitamente que la recuperación no depende de pagar y que el candidato queda durable si la edición se bloquea. Definir con el propietario gracia y proceso de recuperación de capacidad antes de abrir al público. Mantener logs estructurados, limitar verbosidad, revisar retención, artículos facturables y alertas por picos y reintentos. No registrar cuerpos, enlaces privados, adjuntos ni tokens. [Precios de Firebase](https://firebase.google.com/pricing) · [Precios de Stripe México](https://stripe.com/mx/pricing)

## 5 · Matriz de aceptación

Conservar por caso el commit, artefacto, perfil sintético, resultado, fecha y evidencia sanitizada. Si falla, detener la fase mutante, preservar identificadores de operación y conciliar antes de reintentar. **S** indica simulación local de esta rama, **93** requiere el candidato integrado, **E** requiere proveedor o entorno externo expresamente autorizado. La columna de evidencia describe qué debe observar el operador.

| Caso | Nivel | Acción y evidencia de salida |
| --- | --- | --- |
| Identidad y correos | S · 93 · E | Registrar Google y Email/Password en Datos; observar bloqueo de cuenta sin verificar, recibir enlace, restablecer contraseña y verificar rechazo de la anterior. Cerrar sesión y comprobar que no quedan paneles activos. Guardar solo estados y latencia aproximada. |
| UID y colisiones | 93 · E | Probar una colisión entre proveedores, un retorno de OAuth tras cambio de cuenta y acceso en segundo navegador. Comprobar UID estable cuando corresponda, sin enlace por coincidencia de correo ni importación automática. Reportar igualdad y número de cuentas, no identificadores completos. |
| Revocación y aislamiento | S · 93 · E | Revocar la sesión sintética, probar token de otro proyecto y App Check u origen incorrectos, solicitar desde B el dato y derecho de A. Confirmar rechazo sin mutación y que el acceso de B conserva su propia cuenta. |
| Derechos previos | 93 · E | Inventariar vínculo, intervalos, recibos y derechos antes y después; una incompatibilidad debe bloquear el cambio hasta aprobar continuidad. Conservar la ruta anterior; no migrar durante el ensayo. |
| Admisión | 93 · E | Registrar sin admisión y comprobar rechazo. Admitir B mediante firma mientras A guarda. Releer el recibo con el mismo ID, comprobar contadores, agotar el cupo en entorno sintético y comprobar que la admisión de Datos no abre Checkout. |
| Planner y preferencias | S · 93 · E | En A crear metas, submetas, rutinas, calendario y preferencias, añadir fotografía con Premium sintético. Reabrir en móvil y escritorio y comparar revisión, contenido, preferencia explícita y acceso del otro UID. |
| Conflictos y recuperación | S · 93 · E | Guardar intensivamente, interrumpir red, perder un acuse y recargar. Comprobar el candidato durable y el mismo ID. Desde otro dispositivo provocar conflicto, exportar y resolver explícitamente. Confirmar última edición, ausencia de duplicación y aislamiento. |
| Compactación y cuota | 93 · E | Con datos sintéticos y autorización independiente, comprobar última copia y reservas, recuperar una revisión archivada y su recibo, interrumpir y retomar el lote. Comparar inventario físico y crédito. Probar aviso, saturación y exportación sin depender de un pago. |
| Pago individual | S · E | Solo en aceptación externa separada de Sandbox. Confirmar consentimiento exacto, canon de pago, única acreditación y período correcto. Confirmar ausencia de tarjeta guardada y recurrencia. No repetir FIN-02, REN-01 o FIRST-01. |
| Compra anticipada, expiración e historial | S · 93 · E | Simular extensión desde el vencimiento anterior, y nueva compra desde la acreditación si ya venció. Verificar historial, fecha efectiva, solicitud de factura, regreso a Gratis y conservación de fotos, datos y exportación. Si la edición excede cuota, observar el mensaje y candidato durable. |
| Webhooks y operaciones inciertas | S · E | Inyectar duplicados, desorden y pérdida de respuesta en el entorno sintético; releer canónicamente. Confirmar un único efecto y separación por UID. En externo, acreditar procedencia, sello y audiencia mediante metadatos sin publicar payloads. |
| Barreras cerradas | S · E | En local construir sin claves y comprobar 503 y 0 secretos. En candidato cerrado autorizado verificar denegaciones de ingreso y negocio, sin emitir POST de cobro. Revisar que no hay jobs activos ni permisos imprevistos. |
| Privacidad y operación | E | Leer cinco documentos exactos, probar soporte y solicitud ARCO sintética. Practicar cierre, aviso de gasto y recuperación de cola. Confirmar custodia de evidencia, alcance de logs y destinatario. |

### Ejecutar desde Cloud Shell sin llenar el disco persistente

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  echo "Revisión:"; git rev-parse HEAD
  test -z "$(git status --porcelain)"
  df -h . /tmp
  work=$(mktemp -d /tmp/aldante-acceptance.XXXXXX)
  git archive HEAD | tar -xf - -C "$work"
  cd "$work"
  export npm_config_cache="$work/npm-cache"
  export FIREBASE_EMULATORS_PATH="$work/emulators"
  node --version
  npm ci --engine-strict --ignore-scripts
  nvm exec 22.23.5 npm ci --prefix remote --engine-strict --ignore-scripts
  nvm exec 22.23.5 npm ci --prefix billing --engine-strict --ignore-scripts
  # Requiere Playwright y Chromium revisados y disponibles en el entorno.
  bash scripts/test-aldante-launch-local.sh
)
```

En caso de fallo, conservar el directorio temporal y copiar solo los resultados aprobados a la carpeta privada. Borrar únicamente el directorio temporal identificado cuando ya no haga falta. No borrar cachés compartidas, autorizaciones, respaldos ni pruebas privadas para ganar espacio. La suite local no invoca el inventario operativo. Si se necesita un caso emulado nuevo, seleccionar JDK 25 y ejecutar en loopback con proyecto demo. Evitar volver a descargar o repetir casos acreditados de PR #93 por esta revisión documental.

**Evidencia reutilizada.** El propietario comunicó para PR #92, sobre su versión definitiva, 14/14 focalizadas, cero avisos en raíz de producción, remote y billing, siete moderados de desarrollo y emuladores 1/1. Para PR #93, sobre `2ce828e6264b947a3a56862d52c8c28f90ec6d8c`, comunicó 95/95 focalizadas y 1/1 de almacenamiento, Node 24.22.1, JDK 25, Firestore 1.23.0, Storage 1.1.3, salida 0 y apagado ordenado. La advertencia `sun.misc.Unsafe` no impidió esa ejecución. Esas pruebas no acreditan OAuth real, puntos de ingreso cruzados, admisión concurrente externa ni compactación en infraestructura comercial. La base de esta rama mantiene PR #93 separada.

## 6 · Camino crítico y trabajo restante

| Clasificación | Actividad y salida | Estimación de trabajo activo |
| --- | --- | --- |
| Decisión del propietario | Inventario, ubicación irreversible, dominio, custodia y capacidad piloto. Puede avanzar en paralelo con fiscalidad. | 0,5–1 día |
| Bloqueo | IVA, CFDI, Stripe Live, cinco documentos exactos, soporte y ARCO. Definir condiciones/reembolsos y aprobación. | 1–3 días de trabajo, más tiempos externos |
| Bloqueo | Revisar e integrar #93 por el propietario; continuidad de cualquier derecho previo. Si hay discrepancias de UID, mantener la ruta anterior y preparar un alcance separado. | 0,5–1 día si no hay migración |
| Verificación técnica | Recursos y presupuestos, diff IAM, dominio y despliegue cerrado tras autorización. Revisar health, 503, copias, observabilidad y rollback. | 1–2 días más DNS/certificado |
| Bloqueo | Aceptación externa con dos UID, medición de capacidad, pago Sandbox cuando proceda y práctica de cierre. Tras pasar, revisión de apertura comercial independiente. | 1–2 días activos más piloto, proveedores y tiempos de entrega |
| Posterior | Ajustes visuales menores, renovación automática, perfeccionamiento de informes y automatización de mantenimiento más allá del alcance inicial. | Fuera del camino crítico |

Orden recomendado: inventario y decisiones regionales en paralelo con fiscalidad/documentos y revisión #93; después recursos e IAM, artefactos cerrados, aceptación y revisión final de apertura. Reservar aproximadamente **4–9 días activos** considerando pasos parcialmente paralelos. El calendario real puede superar el objetivo por revisiones externas, DNS, custodia o un cambio de arquitectura. No compensar una prueba fallida con permisos amplios o un cobro de validación no autorizado.
