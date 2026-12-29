# Aldante · recuperación de Bootstrap 01

La rama de integración reúne #93 (`2ce828e`), #94 (`4c634e2`) y la corrección del ejecutor. Las PR de origen siguen en borrador. Esta guía conserva el contrato de bootstrap v1 y no incorpora a Bootstrap 01 pasos de la arquitectura unificada.

## Evidencia del propietario

Región regional aprobada `us-central1` para Datos `aldante-data` (540357680294) y Finanzas `aldante-finance` (159565677119), con Firebase y facturación. Presupuestos de 300/200 MXN configurados por el propietario, con 50%, 80% y 100%. Falta comprobar de forma independiente el alcance efectivo y la entrega.

Plan exacto `378b82f21c03c53acf5a67bc2edadc8800340d74bdcc8ce3f49b72465af72865`, **35 pasos: 8 preexistentes y 27 autorizados** (16 habilitaciones de API, seis cuentas y cinco contenedores vacíos). El primer intento dejó 19/35 con los prerrequisitos intactos, nueve APIs de Finanzas nuevas, y las cuentas user/webhook creadas. En la reanudación, worker y publisher fueron observadas posteriormente por `list` y `describe`, activas y con los nombres esperados. El paro `Resource creation unconfirmed.` es compatible con propagación eventual. Estado acumulado entonces 21/35, con 13/27 altas confirmadas. No es un inventario actualizado por Codex.

Antes de la ejecución final quedaban pendientes: scheduler y cinco contenedores en Finanzas, siete APIs y receiver en Datos. La cuenta predeterminada de App Engine queda para inventario e inspección de permisos efectivos (proyecto, recursos e IAM heredado). Su origen no se ha acreditado. No retirarla durante este bootstrap. El 95/95 y 1/1 de Cloud Shell corresponden a #93. La preparación de Bootstrap 01 se hizo con #94. FIRST-01 conserva su observación independiente.

## Cierre operativo confirmado por el propietario

En Cloud Shell, sobre `861083f7a3b23e21d31bd686fb2c7b271aeb5da6`, el propietario verificó los **21/35** iniciales, los 14 pendientes y el plan original. Renovó la firma usando las claves Ed25519 existentes y conservó la autorización anterior. La ejecución y una segunda lectura independiente mediante `status` devolvieron `bootstrap-verified`, `steps:35`, `confirmed:35`, `remaining:[]` y salida 0. El hash del plan original no cambió.

Cloud Shell confirmó que los contenedores `ALDANTE_CUSTOMER`, `ALDANTE_CHECKOUT`, `ALDANTE_READ`, `ALDANTE_WEBHOOK` y `ALDANTE_ENTITLEMENT` no tenían versiones. El inventario final también confirmó Artifact Registry en Datos. No apareció como creación individual en la última ejecución y su origen no está acreditado.

Estos resultados son evidencia comunicada por el propietario. Codex no consultó los proyectos. Bootstrap 01 queda cerrado. La próxima fase requiere un [plan y autorizaciones nuevos](COMMERCIAL_ALDANTE_BOOTSTRAP_02.md).

## Procedimiento histórico de recuperación

Para reconstruir los pasos que siguió el propietario, usar un checkout revisado y las rutas **existentes** del plan, la autorización y la clave pública. Los ejemplos asumen Node 24.22.1 y que `ALDANTE_PRIVATE` es la carpeta privada original, fuera de Git. Las operaciones CLI de esta sección las realiza el propietario. Las consultas no modifican los proyectos.

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  : "${ALDANTE_PRIVATE:?Carpeta privada original}"
  cd "${ALDANTE_CHECKOUT:?Checkout verificado de la PR de integración}"
  plan="$ALDANTE_PRIVATE/bootstrap.plan.json"
  node scripts/aldante-bootstrap.cjs review "$plan" | node -e '
    const x=JSON.parse(require("node:fs").readFileSync(0,"utf8"));
    if(x.releaseHash!=="378b82f21c03c53acf5a67bc2edadc8800340d74bdcc8ce3f49b72465af72865")process.exit(1);
    console.log(x.releaseHash);'
  node scripts/aldante-bootstrap.cjs status "$plan"
)
```

`status` devuelve el total confirmado y la lista exacta restante, y sale con 1 si está incompleto. Los errores de acceso o consulta nunca son prueba de ausencia. Antes de `apply`, comparar con la evidencia previa. Si faltara cualquier recurso ya observado, hubiera una identidad distinta o apareciera una colisión, detenerse y conciliar en vez de aprobar otro plan. Verificar que el operador y los números observados corresponden al alcance firmado. No ejecutar `plan` sobre el inventario actual: cambiaría el hash y el contexto.

### Renovar únicamente si la aprobación venció

El propietario debe aprobar el mismo alcance y conservar la firma, plan y claves originales. Usar el flujo local del propietario con el **contexto exacto** devuelto por `review`. Crear una autorización en otro archivo privado con los mismos `action`, `identityHash`, `releaseHash`, `stateHash` y `commandHash`, un ID nuevo de 32 hexadecimales y tiempos en milisegundos. La vigencia máxima sigue siendo diez minutos. Firmar `approvalBytes(approval)` con la clave Ed25519 existente y verificar con la clave pública original antes de usarla. El ejemplo usa la clave privada existente de tipo PEM legible por Node, sin cambiarla ni copiarla al checkout. Para una clave cifrada o un dispositivo de firma, usar el firmante privado del propietario sobre esos mismos bytes.

```sh
(
  set -euo pipefail
  umask 077
  : "${ALDANTE_PRIVATE:?Carpeta privada original}"
  : "${ALDANTE_OWNER_KEY:?Clave Ed25519 privada existente}"
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout verificado}"
  node - "$ALDANTE_PRIVATE" "$ALDANTE_OWNER_KEY" <<'NODE'
const fs=require('node:fs');
const {randomBytes,sign}=require('node:crypto');
const {privateJSON}=require('./commercial/legal-publication.cjs');
const {context}=require('./scripts/aldante-bootstrap.cjs');
const {approvalBytes,verifyApproval}=require('./commercial/live/approval.cjs');
const [dir,key]=process.argv.slice(2);
const scope=context(privateJSON(dir+'/bootstrap.plan.json'));
if(scope.releaseHash!=='378b82f21c03c53acf5a67bc2edadc8800340d74bdcc8ce3f49b72465af72865')throw Error('Plan distinto');
const trustedKey=fs.readFileSync(dir+'/owner-public.pem','utf8');
const former=privateJSON(dir+'/bootstrap.approval.json');
const now=Date.now();
verifyApproval(former,{trustedKey,context:scope,now:former.issuedAt});
if(former.expiresAt>now)throw Error('La firma anterior sigue vigente');
const approval={...scope,id:randomBytes(16).toString('hex'),issuedAt:now,expiresAt:now+600000};
approval.signature=sign(null,approvalBytes(approval),fs.readFileSync(key)).toString('base64');
verifyApproval(approval,{trustedKey,context:scope,now});
fs.writeFileSync(dir+'/bootstrap.approval.renewed.'+approval.id+'.json',JSON.stringify(approval),{flag:'wx',mode:0o600});
console.log('Firma renovada. Selecciona el nuevo archivo privado para ALDANTE_BOOTSTRAP_APPROVAL.');
NODE
)
```

La firma no modifica los recursos ni renueva otra autorización. No exponer claves en variables que contengan su valor, logs o Git. Si el nombre del archivo original difiere, ajustar solo la ruta.

### Reanudar Bootstrap 01 con autorización vigente

```sh
(
  set -euo pipefail
  umask 077
  nvm use 24.22.1
  cd "${ALDANTE_CHECKOUT:?Checkout verificado}"
  : "${ALDANTE_PRIVATE:?Carpeta privada original}"
  plan="$ALDANTE_PRIVATE/bootstrap.plan.json"
  approval="${ALDANTE_BOOTSTRAP_APPROVAL:-$ALDANTE_PRIVATE/bootstrap.approval.json}"
  receipt=$(mktemp "$ALDANTE_PRIVATE/bootstrap-run.XXXXXX")
  printf 'Recibo privado: %s\n' "$receipt"
  node scripts/aldante-bootstrap.cjs apply "$plan" "$approval" "$ALDANTE_PRIVATE/owner-public.pem" 2>&1 | tee "$receipt"
  node scripts/aldante-bootstrap.cjs status "$plan"
)
```

Usar un único operador y la misma ruta permanente del plan. El directorio privado `bootstrap.plan.json.attempts` registra cada intención antes de la mutación y evita volver a crear una operación cuyo resultado no se conoce. Conservarlo con las autorizaciones, junto al plan original. La herramienta confirma con un inventario completo y, si el recurso aún no aparece, consulta solo su clase tras esperas de 1, 2, 4 y 8 segundos. Las esperas no alargan la firma. Una expiración permite finalizar lecturas, pero detiene la siguiente mutación. Errores de permiso, colisión, consulta y respuesta incierta producen estados separados y sin salida del proveedor. Si una marca permanece y el recurso no aparece, no eliminarla para reintentar. Inspeccionar la operación y sus logs del proveedor en privado. Si se acredita que nunca se ejecutó, preparar una recuperación específica revisada por el propietario que conserve el historial del intento.

El criterio de salida es estado `bootstrap-verified`, **35/35** con `remaining:[]`, comprobado otra vez mediante `status`. Verificar después que los cinco contenedores siguen vacíos mediante lista de versiones, sin leer ningún valor ni crear versiones. El último inventario y recibos se conservan en privado. El flujo de recuperación no necesita reinstalar dependencias si ya existe Node compatible. Para reconstruir artefactos o preparar las pruebas, usar `/tmp` y la guía operativa de #94.

## Inventario adicional, fuera de la autorización

- Firestore nativo en ambos proyectos, bucket privado en Datos, reglas e índices, Auth de Datos con Google y Email/Password, App Check exacto y políticas. Inspeccionar Hosting, dominio, redirects y correo. Que Firebase esté incorporado no implica que estos servicios estén configurados.
- Cuenta `aldante-storage` en Datos, cuentas de build y de operación, diffs IAM acotados, prueba de revocación cruzada con Auth de lectura y comprobación de invocadores. Sin escritura general de Finanzas en Datos.
- Funciones cerradas y sus identidades de build y runtime, versiones futuras de secretos, OIDC de derechos, jobs pausados y observabilidad. Verificar presupuestos y canales, además de la cuenta de App Engine observada.
- Admisión de dos UID sintéticos, pruebas de continuidad y mantenimiento, apertura e integración de pagos requieren autorizaciones posteriores. [Procedimiento y matriz](COMMERCIAL_ALDANTE_LAUNCH_OPERATIONS.md)
