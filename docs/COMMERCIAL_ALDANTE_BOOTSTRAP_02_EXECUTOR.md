# Bootstrap 02 · grupo inicial

## Evidencia y alcance

Base integrada `f02474fa28ec86d39d1e3f85432778944d644810`. #93 y #94 se cerraron como sustituidas. El propietario ejecutó el inventario en Cloud Shell con Node 24.22.1 y Firebase Tools 16.0.1, salida 0, proyectos verificados y Bootstrap 01 en 35/35. Los cinco contenedores de Finanzas siguen sin versiones. Hash de Bootstrap 01 `378b82f21c03c53acf5a67bc2edadc8800340d74bdcc8ce3f49b72465af72865`. No se consultaron los proyectos desde Codex.

Datos (540357680294): facturación habilitada, 46 APIs, cero bases, buckets, apps y Functions, un sitio Hosting. Secret Manager y Scheduler sin verificar. Finanzas (159565677119): facturación habilitada, 48 APIs, cero bases, buckets, apps y Functions, un sitio Hosting. Scheduler de `us-central1` verificado sin jobs, `northamerica-south1` sin verificar. IAM y cuentas quedaron en archivos privados. Presupuestos 300/200 MXN configurados por el propietario y todavía pendientes de verificación independiente.

Se fija el SHA-256 original de `launch.json` en `72ded94ec0d747b521e046423ea469c6f2e49f6539d04bf357a9c69aa6ad4b7f`. El ejecutor también verifica la prueba 35/35 guardada, incluye su huella y exige el mismo inventario y estado base al releer el plan. No requiere archivos IAM y no se han leído los archivos privados del propietario. La huella resultante del **plan** debe calcularse en Cloud Shell. Un inventario distinto requiere revisión nueva.

El grupo firmable tiene seis recursos: dos bases `(default)` Firestore Native Standard con protección contra eliminación, un bucket `aldante-data-planner` Standard con acceso uniforme, prevención de acceso público y soft-delete de siete días, dos Web Apps (Aldante Web y Aldante Finance), y la cuenta `aldante-storage` de Datos. Región `us-central1` para recursos regionales. Sin versionado ni eliminación automática por antigüedad. La app de Finanzas solo satisface el inventario del manifiesto.

## Cierre operativo confirmado por el propietario

El propietario ejecutó el grupo inicial sobre `1a96704a60dba92be733becbd682b8cda839d42e`, con Node 24.22.1 y Firebase Tools 16.0.1. Plan autorizado `211f269b98edb9ccd634dc471faaf778f0e81fa74bfc5e43810ea68d8dd824da`. Se creó y verificó una firma Ed25519 nueva. El preflight devolvió seis pendientes y ningún resultado sin verificar. Tanto `apply` como una lectura independiente de `status` devolvieron `bootstrap02-verified`, **6/6**, salida 0. La espera de propagación en ambas Web Apps y la cuenta de Storage concluyó automáticamente, sin reenvíos manuales ni recuperación extraordinaria.

| Proyecto | Recurso confirmado |
| --- | --- |
| Datos 540357680294 | Firestore `(default)`, UID `2ba7c955-fdb8-4090-b2fa-261f4b7d7130`. |
| Datos | Bucket `aldante-data-planner`, creación `2026-12-29T20:22:17.458Z`. |
| Datos | Web App `1:540357680294:web:0c412cb9616ef4ec13e867`. |
| Datos | Cuenta `aldante-storage@aldante-data.iam.gserviceaccount.com`, UID numérico `103164079720009126647`. |
| Finanzas 159565677119 | Firestore `(default)`, UID `9c284e79-d90f-47a5-ab16-d172827a5448`. |
| Finanzas | Web App `1:159565677119:web:11ed4fa3ba39d42a57ae8a`. |

El ejecutor confirmó ambas bases y el bucket contra el plan exacto. Los archivos originales, firmas y el journal se conservan en privado bajo `$HOME/aldante-commercial-private`.

| Archivo privado | SHA-256 |
| --- | --- |
| Plan | `81d9d71c6e10c70d8d6d659eca88930d40ce4249aeef947fd23e1fe4aa9fc422` |
| Autorización | `49d991a4fec4fe8c2531661d09e55a74d0230e1656ef6bf032f6710fb775d4d1` |
| `bootstrap02-apply.fxagR3` | `6f7690c95c9e5f71203efa487324918259468b6a297fc5d2d71c2aa508bf8ce9` |
| `bootstrap02-status.hCRReJ` | `cc52b4d91a2ee7cf384c2c1aa3abfc51ef824d05b7509470252391f90070202e` |

Evidencia comunicada por el propietario. Codex no consultó los proyectos. El grupo inicial está cerrado. Los comandos siguientes quedan como referencia del procedimiento histórico. La [fase de protección, identidad y permisos](COMMERCIAL_ALDANTE_BOOTSTRAP_02_PROTECTION.md) requiere revisión y autorizaciones propias.

## Preparación y autorización en Cloud Shell

Trabajar sobre este checkout revisado, con `nvm`, gcloud y Firebase Tools 16.0.1. Variables de ruta, nunca valores de claves. El plan, el archivo de firma y el directorio de intentos son privados y persistentes. No hacen falta reinstalaciones ni otra copia del repositorio si las herramientas ya están instaladas.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  : "${ALDANTE_CHECKOUT:?Checkout revisado de esta PR}"
  cd "$ALDANTE_CHECKOUT"
  private="$HOME/aldante-commercial-private"
  observed="$private/bootstrap02-read.pYnYiA"
  plan="$private/bootstrap02.initial.plan.json"
  node scripts/aldante-bootstrap02.cjs prepare "$observed" "$plan"
  node scripts/aldante-bootstrap02.cjs review "$observed" "$plan"
)
```

Revisar los seis destinos, región, flags y huella. `prepare` y `review` son locales. Si ya existe un plan, usar `review` sobre ese archivo, sin sobrescribirlo. Para inspección previa de solo lectura, ejecutar `status` con las mismas rutas. El resultado esperado antes de crear es seis filas `pending` con salida 1 por incompleto. Cualquier fila `unverified` requiere revisión. El proyecto, la facturación y la API pertinente se comprueban de nuevo antes de consultar cada recurso directo. Un 403 detiene esa operación. Un 404 autenticado en el endpoint exacto se trata como ausencia solo tras verificar esos prerrequisitos. El nombre de bucket es global: si está ocupado, detenerse y revisar; no elegir otro automáticamente.

Copiar el **planHash** completo de la revisión en la variable indicada. Firmar únicamente tras aprobación del grupo exacto. Usar el par Ed25519 ya existente. Para renovar tras caducidad, repetir `sign` sobre los mismos bytes hacia **otro** archivo, dejando las firmas anteriores y el journal intactos. El plazo máximo es diez minutos y se verifica de nuevo antes de cada creación. Los siguientes comandos asumen la ruta habitual `owner-public.pem`; ajustar solo la ruta si es distinta.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  : "${ALDANTE_APPROVED_HASH:?Hash completo revisado}"
  : "${ALDANTE_OWNER_KEY:?Ruta de la clave Ed25519 privada existente}"
  : "${ALDANTE_BOOTSTRAP02_APPROVAL:?Ruta privada nueva para esta firma}"
  private="$HOME/aldante-commercial-private"
  node scripts/aldante-bootstrap02.cjs sign "$private/bootstrap02-read.pYnYiA" "$private/bootstrap02.initial.plan.json" \
    "$ALDANTE_APPROVED_HASH" "$ALDANTE_OWNER_KEY" "$private/owner-public.pem" "$ALDANTE_BOOTSTRAP02_APPROVAL"
)
```

### Aplicación futura, únicamente después de autorizar

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout revisado}"
  export PATH="$PWD/node_modules/.bin:$PATH"
  firebase --version
  : "${ALDANTE_BOOTSTRAP02_APPROVAL:?Firma nueva del grupo inicial}"
  private="$HOME/aldante-commercial-private"
  observed="$private/bootstrap02-read.pYnYiA"
  plan="$private/bootstrap02.initial.plan.json"
  receipt=$(mktemp "$private/bootstrap02-apply.XXXXXX")
  node scripts/aldante-bootstrap02.cjs apply "$observed" "$plan" \
    "$ALDANTE_BOOTSTRAP02_APPROVAL" "$private/owner-public.pem" 2>&1 | tee "$receipt"
  status_receipt=$(mktemp "$private/bootstrap02-status.XXXXXX")
  node scripts/aldante-bootstrap02.cjs status "$observed" "$plan" | tee "$status_receipt"
)
```

El objetivo es `bootstrap02-verified` y **6/6** en ambas lecturas. El resultado incluye IDs y campos públicos seleccionados de configuración web. Revisar restricciones de la clave API pública antes de integrarla. No confundirla con credenciales de operador. No guardar tokens ni respuestas completas del proveedor. Mantener el journal `bootstrap02.initial.plan.json.attempts` al lado del archivo original. Reusar un único operador y ruta. Si un recurso compatible aparece sin un intento registrado, se considera deriva y se detiene. Si se interrumpe, inspeccionar mediante `status` y reusar el plan mismo con firma vigente. La ejecución vuelve a consultar después de esperas acotadas y no reenvía una creación. Si una app fue aceptada pero no se conservó el ID ni el nombre de la operación, inspeccionar la operación original en privado y preparar recuperación específica aprobada. No adoptar por nombre ni mover o eliminar el journal para forzar otra creación. No borrar como rollback.

## Planificación paralela, fuera de esta firma

- **Reglas e índices:** revisar por proyecto las huellas de `commercial/live/firestore.rules`, `remote/storage.rules` y el índice de jobs de Finanzas en `commercial/live/firestore.indexes.json`. En Datos verificar consultas e índices requeridos por el candidato, sin copiar el índice financiero. Preparación local automatizable. Publicación posterior separada.
- **Build e IAM:** proponer una cuenta `aldante-builder` por proyecto, antes confirmar colisiones, identidad que Cloud Build selecciona y dependencias de repositorios, fuentes y logs. No se crea en este grupo. Revisar permisos efectivos de cuentas predeterminadas y de App Engine, y el permiso acotado para verificar revocación desde Finanzas. Preparar por recurso el diff y los permisos de OIDC. Sin binding ni claves de cuenta de servicio.
- **Auth y App Check:** Data es el emisor único. Google, Email/Password, verificación y recuperación, dominios autorizados, controlador de acciones, protección contra enumeración y abuso, y App Check Enterprise se revisan en consola. Las lecturas y futuras verificaciones de claims se pueden automatizar. Las decisiones de dominio y habilitación se aprueban aparte. No registrar cuentas ahora.
- **Presupuestos, retención y costes:** verificar los presupuestos ya declarados y sus canales con el inventario consolidado y la consola. Ningún presupuesto limita gasto. Dos bases regionales pueden generar cargos por operaciones, índices y almacenamiento. El bucket Standard añade operaciones, versiones retenidas por soft-delete y transferencia; a 1 GiB retirado por día, siete días pueden sumar unos 7 GiB transitorios retenidos, antes de objetos vivos. Medir por SKU y por proyecto en el piloto y valorar PITR y copias Firestore separadamente. Las revisiones de Aldante no sustituyen backups. Auth, App Check, build y logs también pueden exceder presupuestos por abuso o reintentos.

[Propuesta consolidada de Bootstrap 02](COMMERCIAL_ALDANTE_BOOTSTRAP_02.md)
