# Aldante · continuidad administrativa del ensayo financiero guardado

Herramienta independiente: `scripts/financial-staging-admin.cjs`. Preparación y
pruebas locales; **ninguna transición ni lectura operativa ejecutada por Codex**.
Cada lectura real y cada transición requieren autorización posterior del propietario.

## Evidencia conservada y compatibilidad

El propietario comunicó inspección real corregida **7/7 de billingV1 y 7/7 de
billingWebhookV1**, acceso autenticado, guardado, persistencia e aislamiento de
FIN-1/FIN-2 y Hosting financiero v3 verificado con seis HTML públicos, incluidos
los cinco legales. Checkout/pagos permanecen deshabilitados según ese informe.
No es una consulta actual ni una aceptación de pagos realizada por Codex.

Se conserva, sin preparar otro ensayo:

| Referencia | Valor original |
| --- | --- |
| Base operativa | `f9831804d73058841705188fea27c3400b66c3a0` |
| Corrección PR68 | `8f67645eaadc02d0438147e9a30044f556ed489b` |
| planHash | `e80e8acfc67ef5892760433882d430fdcefb428ce93909e79d30e02b6ac536da` |
| releaseHash | `6ae86475729de91b6c60e5f0d3ed82e840547e40e76ee749e8a208ea67b5c3f9` |

No se cambia el archivo guardado, configuración original, UID, ID de ensayo,
fechas, ventana, secretos o artefacto desplegado. La configuración privada original
se lee **solo cuando el propietario indica su ruta**: su hash exacto es necesario
para interpretar los recibos existentes. No sirve reconstruirla con datos resumidos.
Codex no ha accedido a esos archivos. No hay nuevas credenciales, permisos ni IAM.

La PR68 sigue separada: su ejecutor es de **solo lectura**, con su consentimiento
propio. Esta entrega se basa en su commit y exige los SHA-256 exactos del observador
corregido y su runner (documentados en la [guía histórica](COMMERCIAL_FINANCIAL_INSPECTOR.md)).
El nuevo binding solo admite ese observador cambiado y los dos scripts añadidos:
lector PR68 y administrador. Cualquier otra fuente cambiada/añadida impide operar.
El lector PR68 conserva su delta exclusivo; debe usarse desde su checkout original,
no desde este checkout que incorpora un script más.

El nuevo `toolHash` cubre todas las fuentes protegidas actuales, la configuración,
el plan y la release originales, en un formato administrativo distinto. **El hash
o el consentimiento de lectura PR68 nunca autorizan esta herramienta.** Añadir este
script cambia el agregado de fuentes y cambiaría los hashes de un plan/release
si se regenerasen; aquí no se regeneran ni sustituyen. No se empaqueta el script
en los servicios y no hace falta redeploy. Los documentos nuevos y las pruebas
no forman parte del artefacto. Los originales v2, consentimientos, datos y planes
históricos permanecen intactos.

## Alcances y barreras

| Acción | Efecto autorizado |
| --- | --- |
| `inspect` | Lee atómicamente controles financieros, controles/membresías/uso de las dos cuentas y referencias protegidas; escribe únicamente un informe local privado |
| `open-management` | **Habilita gestión, procesamiento webhook y acceso financiero de ambas cuentas**, con Checkout cerrado. Eventos recibidos pueden ser procesados por el backend existente; no es una apertura inocua del Portal |
| `open-checkout` | Habilita además Checkout Sandbox; requiere nueva inspección, estado, comando y consentimiento |
| `pause` | Detiene solo Checkout; mantiene gestión, webhook y accesos. Se rechaza si pudiera reactivar accesos previamente cerrados |
| `close` | Cierra las cuatro banderas financieras y los dos accesos; conserva datos, cuotas, relaciones y recibos |
| `receipt` | Consulta el recibo del mismo ID/comando y lo contrasta con el estado actual; no reintenta la transición |

Se llama al `act()` original mediante su inyección de dependencias y al
`transition()` original. El adaptador sustituye únicamente la regeneración
incompatible por la validación exacta del plan guardado e incorpora el inspector
PR68. Los gates originales siguen ejecutándose, incluido el legal de Checkout.
No se ofrece `initialize`, deploy, cuentas, Stripe ni modificación directa de campos.

Cada transición permite exactamente los cuatro documentos que escribe la
transacción original: control financiero, dos accesos y recibo administrativo.
La transacción no puede escribir membresías, uso, almacenamiento o cuentas históricas.
Las referencias protegidas son las del contrato original: membresía, uso, relación
financiera, derecho, acceso y cabeza de almacenamiento por UID. Su igualdad no es
un inventario ni una prueba de igualdad de todos los objetos del bucket.

El snapshot liga tres hashes: financiero, datos actuales (incluido uso) y cuentas
protegidas. No reutiliza la huella de datos anterior al guardado de FIN-1/FIN-2.
Se comprueba antes y dentro de la transacción y nuevamente al recuperar el recibo.
Para aperturas: miembros distintos, sintéticos y habilitados; política de datos
conocida, admisiones cerradas y usuarios externos bloqueados. Checkout exige además
datos habilitados/escribibles y aprobación legal del plan original. No certifica
jurídicamente los textos ni vuelve a publicar Hosting.

Ambas Functions se inspeccionan otra vez con **los siete controles completos cada
una** inmediatamente antes de abrir. La transacción rechaza inspecciones iniciadas
hace más de 120 segundos, parciales o de otra función. Comprobaciones de ventana
al preparar, antes de obtener el token, tras las inspecciones y en la transacción:
no se abre fuera de las fechas originales. `pause`, `close` y lecturas siguen
disponibles después de vencer, con sus consentimientos específicos. Vencer **no
cierra automáticamente**. No se cambia el reloj ni se extiende la ventana.

## Secuencia mínima en Cloud Shell

### 1. Preparación local, sin red operativa

Revisar esta PR y el commit final antes de operar. Usar **otro checkout**; no cambiar
ni regenerar nada en `~/fullhouse`. El siguiente clon solo accede a GitHub:

```sh
git clone --branch feat/financial-staging-admin-continuity --single-branch https://github.com/CheTryono/fullhouse.git ~/aldante-financial-admin
cd ~/aldante-financial-admin
git status --short
git branch --show-current
git rev-parse HEAD
```

El árbol debe estar limpio y HEAD coincidir con el commit revisado de la PR. No
copiar configuraciones privadas a Git. Si faltan dependencias, conservar los locks:

```sh
nvm use 24
npm ci --ignore-scripts
nvm use 22
npm ci --prefix remote --ignore-scripts --engine-strict
node --version
gcloud version
```

Node operativo 22 (probado 22.23.5), gcloud **592.0.0**, perfil existente del operador
en `fullhouse-staging`; sin impersonación, ADC/JSON, emuladores, overrides ni claves
Stripe. Si falta un permiso, detenerse: no se concede ninguno automáticamente.
Esta herramienta usa el token efímero de la sesión existente en memoria. No imprime
tokens, datos legales, UID, contenido de documentos ni valores de secretos.

Introducir únicamente las rutas de los archivos **originales ya conservados**:

```sh
read -r -p 'Ruta absoluta del plan financiero original: ' ALDANTE_SAVED_PLAN
read -r -p 'Ruta absoluta de la configuración financiera original: ' ALDANTE_SAVED_CONFIG
umask 077
mkdir -m 700 "$HOME/aldante-financial-admin-evidence"
ALDANTE_ADMIN_PRIVATE="$HOME/aldante-financial-admin-evidence"
node scripts/financial-staging-admin.cjs --tool --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG"
```

Si la carpeta de evidencia ya existe, conservarla y utilizarla sin sobrescribir sus
archivos; no borrarla para repetir. Revisar el `toolHash` completo y los dos hashes
originales. `--tool` no contacta Google Cloud ni escribe un plan. No hay búsqueda
automática de privados ni salida de sus valores. No usar `prepare:financial-staging`
ni el CLI antiguo de operaciones: regenerarían el plan con otras fuentes.

### 2. Inspección actual — autorización independiente de lectura

Solo después de autorizar expresamente **esta lectura** y el `toolHash` nuevo,
sustituir el marcador por sus 64 caracteres exactos. No copiar un hash histórico:

```sh
env ALDANTE_AUTHORIZE_FINANCIAL_ADMIN=fullhouse-staging:inspect \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL='<TOOL_HASH_COMPLETO_APROBADO>' \
  node scripts/financial-staging-admin.cjs --inspect \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --out "$ALDANTE_ADMIN_PRIVATE/before-management.json"
```

Esperado: `financial-admin-state-observed`, `writes:false`, ámbito financiero válido,
dos membresías válidas, admisiones cerradas/externos bloqueados y banderas actuales.
La salida solo contiene resumen y hashes; conservarla privadamente. El nombre de
salida debe ser nuevo (`wx`, modo 600); no sobreescribir snapshots anteriores.
Esta lectura todavía no es la reinspección 7/7 de Functions: esa ocurre al ejecutar
cada apertura, con consentimiento de escritura.

### 3. Preparar gestión, sin escribir remotamente

El propietario elige **una sola vez** un ID administrativo para esta operación y lo
conserva; no es otro ID de ensayo/cuenta ni otra ventana. No se genera en el runner.

```sh
read -r -p 'ID administrativo de open-management (8–128 letras/números/_/-): ' ALDANTE_MANAGEMENT_ID
node scripts/financial-staging-admin.cjs --prepare \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --snapshot "$ALDANTE_ADMIN_PRIVATE/before-management.json" \
  --action open-management --operation-id "$ALDANTE_MANAGEMENT_ID" \
  --out "$ALDANTE_ADMIN_PRIVATE/open-management.json"
```

Revisar `effect`, `toolHash`, `stateHash` y `commandHash` completos. El comando privado
liga estos valores al ID, acción y plan. **Autorizar gestión también autoriza
procesamiento webhook y acceso financiero de FIN-1/FIN-2.** Checkout sigue cerrado.
La preparación local no es consentimiento ni abre controles.

### 4. Ejecutar gestión — solo tras otra autorización explícita

No ejecutar ahora. Tras aprobar la acción y sus tres hashes completos:

```sh
env ALDANTE_AUTHORIZE_FINANCIAL_ADMIN=fullhouse-staging:open-management \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL='<TOOL_HASH_COMPLETO_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE='<STATE_HASH_COMPLETO_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND='<COMMAND_HASH_COMPLETO_APROBADO>' \
  node scripts/financial-staging-admin.cjs --execute \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --command "$ALDANTE_ADMIN_PRIVATE/open-management.json"
```

No se aceptan marcadores, hashes abreviados o las variables PR68 de solo lectura.
El runner traduce el consentimiento nuevo al gate original **después** de validarlo;
no solicita al propietario activar variables antiguas adicionales. Repite ambos
7/7 y usa una transacción sin reintentos (`maxAttempts:1`). Resultado esperado:
`financial-admin-transition-verified`, recibo verificado, protegidos/datos sin cambios,
`servicesReinspected` con ambos nombres y Checkout cerrado. Conservar la salida.

Para minimizar cambios legítimos entre inspección y aprobación, dejar brevemente
inactivas las dos sesiones del ensayo. No se pausan ni reinician los controles de
datos. Si cambió el estado, inspeccionar de nuevo y revisar otro comando con el
estado actualizado: no sustituir hashes dentro del archivo ya autorizado.

### 5. Preparar y autorizar Checkout por separado

Repetir el comando de lectura del paso 2 con salida nueva
`before-checkout.json` y autorización de lectura. Luego, localmente:

```sh
read -r -p 'ID administrativo único de open-checkout: ' ALDANTE_CHECKOUT_ID
node scripts/financial-staging-admin.cjs --prepare \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --snapshot "$ALDANTE_ADMIN_PRIVATE/before-checkout.json" \
  --action open-checkout --operation-id "$ALDANTE_CHECKOUT_ID" \
  --out "$ALDANTE_ADMIN_PRIVATE/open-checkout.json"
```

Tras la autorización posterior, con los hashes nuevos de Checkout:

```sh
env ALDANTE_AUTHORIZE_FINANCIAL_ADMIN=fullhouse-staging:open-checkout \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL='<TOOL_HASH_COMPLETO_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE='<STATE_HASH_CHECKOUT_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND='<COMMAND_HASH_CHECKOUT_APROBADO>' \
  node scripts/financial-staging-admin.cjs --execute \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --command "$ALDANTE_ADMIN_PRIVATE/open-checkout.json"
```

El toolHash debe seguir coincidiendo. Se reinspeccionan ambas Functions 7/7; no se
reutiliza la lectura real anterior. Datos, membresías y legal se verifican sin
ampliar admisiones. El posterior recorrido de pago Sandbox conserva su autorización
y guía [FIN-1/FIN-2](COMMERCIAL_FINANCIAL_STAGING.md); esta PR no autoriza pagos.

### 6. Pausa o cierre total independientes, también después de vencer

Solicitar lectura nueva del paso 2 y guardar `before-close.json`. Después:

```sh
read -r -p 'ID administrativo único de close: ' ALDANTE_CLOSE_ID
node scripts/financial-staging-admin.cjs --prepare \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --snapshot "$ALDANTE_ADMIN_PRIVATE/before-close.json" \
  --action close --operation-id "$ALDANTE_CLOSE_ID" \
  --out "$ALDANTE_ADMIN_PRIVATE/close.json"
```

Autorizar `fullhouse-staging:close` con los hashes completos **de este comando**:

```sh
env ALDANTE_AUTHORIZE_FINANCIAL_ADMIN=fullhouse-staging:close \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL='<TOOL_HASH_COMPLETO_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE='<STATE_HASH_CIERRE_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND='<COMMAND_HASH_CIERRE_APROBADO>' \
  node scripts/financial-staging-admin.cjs --execute \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --command "$ALDANTE_ADMIN_PRIVATE/close.json"
```

Esperado: recibo/estado coincidentes, cuatro
banderas financieras `false`, dos accesos `false` y protegidos/datos sin cambios.
Puede confirmarse con `--receipt` del paso siguiente. No necesita inspección de
Functions ni ventana vigente, porque no abre acceso. No depende de un redeploy.
No revoca suscripciones Stripe ni modifica la beta de datos, Hosting o IAM.

Si se desea solo pausa, usar nuevas rutas `before-pause.json`/`pause.json`, acción
`pause`, ID y consentimiento `fullhouse-staging:pause`. Gestión/webhook/accesos
permanecen habilitados. **No sustituye `close`.** Si los accesos ya están cerrados o
el estado es inconsistente, `pause` se rechaza; preparar `close` por separado.

## Resultado incierto y recuperación del recibo

Ante interrupción, timeout o `financial-admin-operation-stopped`, **no repetir la
ejecución ni generar otro ID**. Conservar comando, snapshot, plan y salida originales.
`writeAttempted:true`/`writes:null` no demuestra ni commit ni rollback. El runner no
reintenta ni cierra/revierte automáticamente. Tampoco repite un deploy.

Con autorización separada de consulta y los mismos hashes/archivo de la operación:

```sh
env ALDANTE_AUTHORIZE_FINANCIAL_ADMIN=fullhouse-staging:receipt \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL='<TOOL_HASH_COMPLETO_APROBADO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE='<STATE_HASH_ORIGINAL_DEL_COMANDO>' \
  ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND='<COMMAND_HASH_ORIGINAL_APROBADO>' \
  node scripts/financial-staging-admin.cjs --receipt \
  --saved-plan "$ALDANTE_SAVED_PLAN" --saved-config "$ALDANTE_SAVED_CONFIG" \
  --command "$ALDANTE_ADMIN_PRIVATE/open-management.json"
```

Elegir el archivo realmente ejecutado si no era gestión. Funciona después de vencer.
La lectura atómica compara el recibo con el estado **actual**, sin nueva transición:

- `receiptConfirmed:true`: fingerprint de configuración/comando/ID original válido.
- `currentMatchesReceipt:true`: controles actuales iguales al resultado del recibo.
- `protectedUnchanged:true` y `dataSnapshotUnchanged:true`: agregados iguales al estado
  consentido. Un guardado legítimo posterior puede cambiar datos; exige revisión,
  no significa automáticamente que la transición falló o dañó datos.
- Solo si todo coincide: `verified:true`. Un recibo antiguo de cierre **no demuestra
  que siga cerrado**. `receipt-not-found` tampoco demuestra que nunca hubo commit.

Se conserva el formato de recibo original, que liga configuración y comando, **no el
toolHash ni el agregado nuevo de datos**. La procedencia de esta herramienta y el
consentimiento adicional quedan en el sobre local privado y la autorización: conservar
ambos con el informe. No se reescriben recibos históricos para atribuirles esa evidencia.
Un recibo ajeno o contradictorio bloquea el ID; no se salta con otro identificador.
Un duplicado válido recupera el recibo sin escritura; esto no es permiso para
reintentar una operación incierta. Después de conciliar, cualquier nueva transición
requiere su propio estado, comando y autorización.

## Pruebas de Codex y límites pendientes

**41/41 Node 24.22.1 y los mismos 41/41 Node 22.23.5**, cero fallos, cancelaciones,
omisiones o TODO en la selección: 15 casos administrativos nuevos y 26 regresiones
de inspección, lectura y contratos financieros originales.

```sh
node --test tests/financial-admin.test.cjs tests/financial-inspector.test.cjs tests/financial-readback.test.cjs tests/financial-staging.test.cjs
node --check scripts/financial-staging-admin.cjs
```

Fixtures, planes, estados, tiempos y tokens de prueba son sintéticos. Las raíces
alternativas solo se inyectan en el arnés; la CLI productiva mantiene anclados los
hashes originales. Hay positivos gestión→Checkout→pausa/cierre; negativos por falta
de consentimiento, plan/configuración/herramienta cambiados, ambas Functions,
seis controles, estado/membresía/legal/admisiones/cuentas protegidas, expiración,
procedencia modificada, escritura fuera de ámbito y TX abortada. Acuse perdido,
recibos duplicados/ajenos, consulta sin recibo y recibo con estado posterior distinto.

No son Firestore emulado ni ejecución operativa. No se repiten Chromium, pagos,
compilación del cliente, infraestructura ni ensayos intactos. No cambia UI/SDK,
dependencias, reglas, código desplegado, contratos o defaults. Los seis TODO y BUG05,
privacidad, custodia, avisos/cancelación, fiscalidad, soporte y tooling siguen pendientes.

La inspección de servicios y la TX de controles no son una operación distribuida
atómica: se acota su antigüedad a 120 segundos y se requiere reloj/perfil fiables.
Un tercero podría cambiar un servicio después de observarlo. No se promete cierre
automático, ausencia de operaciones webhook en vuelo o reversión de pagos al cerrar.
Los gates originales deben seguir protegiendo cada solicitud. Si la ventana ya venció,
**no es posible abrir con este plan**: solo inspeccionar/conciliar/cerrar; cualquier
nuevo ensayo exigiría otra decisión explícita fuera de esta entrega.

Siguiente acción mínima del propietario: revisar la PR y el alcance de gestión;
desde el checkout separado ejecutar **solo `--tool` offline**. Luego autorizar
específicamente una inspección de estado y, si la ventana sigue vigente, las
aperturas por separado. No hay autorización operativa incluida en esta guía.
