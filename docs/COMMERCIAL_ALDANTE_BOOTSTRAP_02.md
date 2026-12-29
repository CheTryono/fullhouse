# Aldante · propuesta de Bootstrap 02

**Estado:** grupo inicial implementado y pendiente de autorización exacta. El [procedimiento del ejecutor](COMMERCIAL_ALDANTE_BOOTSTRAP_02_EXECUTOR.md) fija el inventario observado. Bootstrap 01 está completado según la evidencia del propietario. La región aprobada es `us-central1` para infraestructura regional y el único alcance de esta propuesta es `aldante-data` (540357680294) y `aldante-finance` (159565677119). Una ubicación regional de aplicación no cambia la localización de Auth, App Check, Hosting, facturación ni otras dependencias gestionadas.

## 1. Capturar el estado sin escribir

Desde Cloud Shell, usar el commit de #95 que el propietario apruebe, con Node 24.22.1, gcloud y Firebase Tools 16.0.1 disponibles. Las rutas siguientes deben estar fuera de Git. El directorio persistente recibe solo evidencia privada pequeña. Evitar reinstalar dependencias. Si se necesita un árbol de compilación posterior, usar `/tmp`.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE_PRIVATE:?Carpeta privada existente fuera del repositorio}"
  cd "${ALDANTE_CHECKOUT:?Checkout de PR95 revisado}"
  nvm use 24.22.1
  export PATH="$PWD/node_modules/.bin:$PATH"
  firebase --version
  capture=$(mktemp -d "$ALDANTE_PRIVATE/bootstrap02-read.XXXXXX")
  printf 'Inventario privado: %s\n' "$capture"
  node scripts/inventory-aldante-launch.cjs > "$capture/launch.json"
  node -e 'const rows=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); if(![["aldante-data","540357680294"],["aldante-finance","159565677119"]].every(([project,number])=>rows.some(r=>r.project===project&&r.number===number&&r.status==="inventory-collected")))process.exit(1)' "$capture/launch.json"
  node scripts/aldante-bootstrap.cjs status "$ALDANTE_PRIVATE/bootstrap.plan.json" > "$capture/bootstrap01-status.json"
  for project in aldante-data aldante-finance; do
    gcloud iam service-accounts list --project="$project" --format=json > "$capture/$project-accounts.json"
    gcloud projects get-iam-policy "$project" --project="$project" --format=json > "$capture/$project-iam.json"
  done
  for name in CUSTOMER CHECKOUT READ WEBHOOK ENTITLEMENT; do
    gcloud secrets versions list "ALDANTE_$name" --project=aldante-finance --format=json > "$capture/$name-versions.json"
  done
)
```

Usar primero `launch.json` para comprobar ambos estados y números. Si cualquiera está sin verificar, detener las decisiones de creación. Las consultas globales/complementarias siguen siendo lecturas de los proyectos fijados. Revisar APIs habilitadas, bases y ubicaciones, buckets, Firebase apps, Hosting, Functions y cuentas. Un 403 o un error de proveedor se registra como **sin verificar**. Para IAM, completar el inventario con políticas heredadas, condiciones, denegaciones y políticas de cada bucket, secreto o servicio existente. El listado de proyectos no prueba permisos efectivos.

Registrar cuentas predeterminadas de App Engine, Compute Engine, agentes de servicio y Cloud Build solo si se observan. Identificar cuenta, estado, principal numérico, roles efectivos y consumidores con IAM Policy Analyzer y revisión por recurso. Contrastar dependencias automáticas y bindings creados al habilitar APIs. No inferir origen a partir del nombre. No borrar ni retirar permisos todavía. Cualquier ajuste de cuentas predeterminadas requiere inventario de dependencia y aprobación separada.

Verificar los presupuestos con coincidencia única por proyecto, mensual y en MXN, filtrados por alcance completo. **Datos 300 MXN** (150/240/300) y **Finanzas 200 MXN** (100/160/200), gasto real al **50/80/100%**. El propietario dijo que están configurados. Confirmar en la consola la cuenta vinculada, créditos/descuentos aplicados y destinatarios efectivos. Validar recepción de una notificación de prueba en un canal que lo permita, o conservar evidencia de una alerta legítima ya recibida. Los presupuestos son alertas. No generar gasto para dispararlas.

## 2. Operaciones a revisar y agrupar

| Grupo | Alcance propuesto | Ejecución futura y verificación |
| --- | --- | --- |
| A · Datos regionales | Base `(default)` de cada proyecto, modo Firestore Native, edición Standard y `us-central1`. Bucket recomendado `aldante-data-planner`, región `us-central1`, clase Standard. | Automatizable después de consulta directa y confirmación de ausencia. Si ya existe el recurso y coincide, omitir creación y verificar. Una ubicación o modo distinto detiene el grupo. Aprobar por separado protección de borrado de bases, PITR/copias y su coste. |
| B · Protección de datos | Proponer acceso uniforme y prevención de acceso público **enforced** para el bucket. Sin ACL por objeto, acceso público, reglas de expiración, ni política irreversible de retención. Propuesta de soft-delete de 7 días sujeta a coste y aprobación. | Automatizable por recurso después de aprobar valores observados y deseados. Confirmar reglas de denegación directa, ubicaciones y estado efectivo. Si se usa el bucket dedicado como GCS server-side, no asumir que las reglas Firebase gobiernan IAM de GCS. Si se conecta a Firebase Storage, verificar que aplica la denegación directa. |
| C · Aplicación y acceso | Crear o reutilizar una Web App en Datos con nombre propuesto **Aldante Web**, persistir su ID exacto y configuración pública. Confirmar Web App de inventario de Finanzas si falta. | Registrar la app por consola o CLI tras revisión de apps existentes. No recrearla por nombre ni inicializar una segunda sesión web de Finanzas. El manifiesto integrado todavía exige un App ID de inventario de Finanzas. Usar `firebase apps:sdkconfig WEB "$APP_ID" --project aldante-data` solo después de verificar el ID exacto. |
| D · Identidades | Crear `aldante-storage@aldante-data.iam.gserviceaccount.com` solo si falta. Proponer un builder dedicado por proyecto. Reutilizar las seis cuentas de Bootstrap 01 cuando coincidan. | La creación por ID es automatizable. Revisar por separado bindings exactos, ámbitos, identidades de servicio y recursos que todavía no existen. No conceder permisos en el mismo paso de creación. |
| E · Auth y App Check | Datos como autoridad. Google y Email/Password, plantillas españolas de verificación y recuperación, App Check reCAPTCHA Enterprise para la Web App exacta. | Configuración de consola después de aprobar dominio, OAuth y política de cuenta. Acreditar logo/remitente, handler nativo, retorno HTTPS y `/__/auth/handler`. Habilitar enumeración protegida y acordar política de contraseña y controles de tasa. Sin debug en producción ni registro público durante el bootstrap. |

El runtime de Datos usa Firebase Admin, con operaciones propias en Firestore y lectura/escritura de objetos autorizada por IAM. Propuesta de reglas de denegación directa, usando como artefactos revisados `commercial/live/firestore.rules` y `remote/storage.rules`. Finance necesita revisar el índice exacto de `commercial/live/firestore.indexes.json` para jobs por `state` y `dueAt`. En Datos, verificar los índices exigidos por las consultas del candidato; evitar replicar índices financieros innecesarios. Aprobar huellas de reglas e índices antes de su publicación y verificar que ninguna app existente depende de permisos directos que la denegación cambiaría. No publicar reglas o índices con este documento.

Registrar el dominio HTTPS aprobado, autorizados de Auth, redirect OAuth exacto, remitente y controlador nativo. Si el registro de cuentas permite acceso externo antes de la apertura, posponer esa habilitación o acotarla a un mecanismo privado comprobado. Los controles de admisión del Planner limitan acceso a datos, pero no evitan por sí solos creación masiva de usuarios Auth. App Check se prueba en los endpoints propios, con emisor, app, revocación y origen incorrectos como negativos. Los intentos de entrega de correo y la validación con dos cuentas sintéticas corresponden a la aceptación privada posterior, junto con continuidad de derechos, nunca enlace por correo solamente.

### Permisos a revisar antes de crear bindings

- **Storage runtime de Datos:** lectura de usuarios Auth para comprobar revocación, acceso Firestore necesario en su proyecto y permisos del bucket exacto para metadata, lectura y creación de objetos. Proponer acceso al recurso del bucket más lectura/creación de objetos, sin permiso de borrado ni escritura en Finanzas. Revisar permisos concretos del SDK, incluyendo `storage.buckets.get`, `storage.objects.get` y `storage.objects.create`. La compactación usa identidad operativa independiente y autorización posterior.
- **Finance user:** verificación de revocación mediante el permiso de lectura de usuario en Datos, revisando la concesión más estrecha que funcione (`firebaseauth.users.get`). Sin escritura en Auth, Firestore o Storage de Datos. Las cuentas de webhook, worker y publisher no reciben este permiso por extensión.
- **Builders y desplegador:** builder distinto del runtime, limitado a fuentes, repositorios de artefactos, escritura de logs y servicios de compilación que efectivamente use. Sin acceso a secretos ni datos de negocio. `actAs` del desplegador solo sobre runtimes autorizados. Preparar la lista de principals y roles, sin aplicar hasta disponer de referencias y aprobación.
- **OIDC:** cuenta Scheduler invoca solo worker y publisher. Publisher invoca solo receiver, con audiencia HTTPS exacta y sujeto numérico verificado. El receptor proyecta en Datos bajo su propia identidad. Si falta un endpoint, registrar la dependencia y diferir su binding. Mantener jobs pausados y no otorgar permisos de firma generales. Los contenedores de secretos siguen vacíos y fuera de este alcance.

## 3. Preparar el plan exacto para la autorización posterior

Cerrar primero decisiones sobre el bucket, retención y recuperación, nombres de builder, ámbito efectivo IAM, dominios y política Auth. Crear el plan **privado** `bootstrap02.proposal.json` con el siguiente contrato. No incluir filas pendientes sin resolver en un bloque que vaya a autorizarse.

| Campo | Contenido exigido |
| --- | --- |
| `format`, `sourceCommit` | `aldante-bootstrap-02-proposal-v1` y commit exacto revisado. |
| `projects`, `region` | Dos pares ID/número fijados arriba y `us-central1`. |
| `bootstrap01Evidence`, `inventorySha256` | Referenciar el 35/35 y el hash original, más las huellas de los archivos de inventario actuales. Sirven para comprobar precondiciones. |
| `steps` | Lista ordenada por grupo. Por cada paso fijar ID estable, proyecto y número, recurso y ubicación, estado observado esperado, estado deseado, comando exacto o ruta de consola, huellas de archivos y criterio de verificación. Fijar los bindings por principal, rol, recurso y condición. Si un ID depende de creación anterior, observarlo y cerrar ese grupo antes de autorizar el dependiente. |
| `excluded`, `recovery` | Excluir despliegues de Functions/Hosting, secretos, funciones de negocio, altas públicas, Stripe y recursos históricos. Especificar cómo conservar el recibo y recuperar lectura ante resultados inciertos, sin repetir una creación ni borrar recursos como rollback. |

Calcular `sha256sum "$ALDANTE_PRIVATE/bootstrap02.proposal.json"` y revisar el documento privado y sus precondiciones. La huella de propuesta no autoriza la ejecución. Para un futuro runner con firma, reutilizar Ed25519 y las claves existentes, con **acción nueva por grupo** (por ejemplo `aldante-bootstrap-02-resources`), contexto exacto de proyectos, inventario, pasos y artefactos, caducidad y relectura por resultado. Cualquier cambio exige una revisión nueva. Los pasos de consola requieren consentimiento explícito sobre el mismo alcance y evidencia posterior. El CLI de Bootstrap 01 no admite este formato y su firma no concede permisos nuevos. El ejecutor del grupo inicial usa su propio formato y una acción exclusiva. Los grupos posteriores de esta propuesta no tienen `apply`.

Orden recomendado: inventario y presupuestos → A/B tras revisión de valores irreversibles → C/D en paralelo cuando sus prerrequisitos estén firmes → E y validación de permisos → preparar despliegue cerrado en otra autorización. Si un grupo se interrumpe, conservar plan y recibos, observar recurso y operación originales y confirmar resultado antes de continuar.

[Bootstrap 01 y evidencia](COMMERCIAL_ALDANTE_BOOTSTRAP_01.md) · [Procedimiento integral y protección económica](COMMERCIAL_ALDANTE_LAUNCH_OPERATIONS.md) · [Almacenamiento](COMMERCIAL_ALDANTE_STORAGE.md) · [Identidad y continuidad](COMMERCIAL_ALDANTE_UNIFIED.md)
