# PR56 · primera lectura de Stripe Sandbox desde Cloud Shell

## Estado posterior

La primera lectura se conserva como evidencia parcial histórica. El propietario
completó después la conciliación fiscal y la inspección de Portal/métodos con
otro plan independiente; [resultados al cierre de PR56](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md#cierre-real-comunicado-por-el-propietario-sobre-94426d4).
No repetir esta primera lectura ni reutilizar su clave o aprobación. La entrega
de avisos y el ensayo financiero integrado siguen pendientes.

Guía histórica del primer ensayo, ejecutado por el propietario sobre ea29224.
El resultado y sus límites figuran más abajo; para la operación fiscal nueva usar
[el procedimiento separado](COMMERCIAL_STRIPE_PRICE_TAX.md), sin reutilizar su aprobación.

Preparación sobre el commit funcional
`2fa416263e1b86aa5bbb58a63b51c3e68cbb8ec5`, rama
`feat/commercial-stripe-sandbox-v1`. Los commits posteriores de este procedimiento
solo pueden modificar documentación. PR56 continúa en borrador.

El propietario **confirmó la coincidencia exacta del Account ID** observado en su
Sandbox. Esto permite preparar el archivo y el plan privados; **no autoriza una
lectura autenticada, creación/uso de claves, apertura o despliegue**. El identificador
se conserva en `billing/sandbox.local.json`, ignorado por Git, no en configuración
pública o en el cliente. `billing/settings.json.stripeAccountId` continúa en null.

Preparación local realizada por Codex, sin claves ni red autenticada:

| Resultado | Valor |
| --- | --- |
| Código funcional |2fa416263e1b86aa5bbb58a63b51c3e68cbb8ec5 |
| Artefacto/plan cerrado |321500900fea1a2e9ebcd33d3a5359887dca6a568f062b5f0b2c0ab376e9ad11 |
| Plan privado de inspección |17d882bc786cce534a39ab9bdf94921ad17d9d23a105ed915c4728a40402392b |
| Cuenta del plan | Coincide con la confirmación del propietario; sin verificar por API |
| Claves leídas / solicitudes autenticadas |0 / 0 |

Estos hashes son evidencia, **no aprobación**. El propietario debe generar el plan
con su checkout y aprobar expresamente **los64 caracteres del plan de inspección**.
Una diferencia exige revisión; nunca editar el hash para obtener coincidencia.
Las pruebas anteriores46/46 en Node24 y48/48 en Node22 se conservan, sin repetirlas.

## Resultado posterior comunicado por el propietario

Primera lectura ejecutada sobre ea29224 con aprobación del plan17d882bc: cuenta,
producto y condiciones previas del precio superadas, parada fiscal writes:false.
**Portal/métodos no verificados**; clave temporal expirada según el propietario.
Casillas informadas: Accounts, Customer Portal, Payment Method Configurations,
Prices y Products, todas Read. No son ejecuciones nuevas de Codex.
La comprobación de checkout siguiente es histórica; el ejecutor fiscal nuevo
requiere su propio código/plan y autorización. No reutilizar el consentimiento
anterior: [procedimiento de precio inclusivo](COMMERCIAL_STRIPE_PRICE_TAX.md).

## 1. Comprobar checkout y dependencias: preparación histórica

En Cloud Shell, sin claves cargadas:

```bash
cd ~/fullhouse
(
  set -eu
  test -z "$(git status --porcelain)" || {
    printf '%s\n' 'Hay cambios: consérvalos y revisa antes de continuar.' >&2
    exit 1
  }
  git fetch origin feat/commercial-stripe-sandbox-v1
  git switch feat/commercial-stripe-sandbox-v1
  git merge --ff-only origin/feat/commercial-stripe-sandbox-v1
  test "$(git branch --show-current)" = feat/commercial-stripe-sandbox-v1
  git merge-base --is-ancestor 2fa416263e1b86aa5bbb58a63b51c3e68cbb8ec5 HEAD
  python3 - <<'PY'
import subprocess
base='2fa416263e1b86aa5bbb58a63b51c3e68cbb8ec5'
changed=subprocess.check_output(['git','diff','--name-only',base,'HEAD','--']).decode().splitlines()
if any(not f.endswith('.md') for f in changed):
    raise SystemExit('Cambió código/configuración desde la base aprobada: detener y revisar.')
print('Código funcional conservado; solo documentación posterior.')
PY
  git status --short --branch
  git rev-parse HEAD
)
```

Si la rama todavía no existe localmente, después de fetch usar
`git switch --track origin/feat/commercial-stripe-sandbox-v1`, conservando las
comprobaciones restantes. No reset/clean, checkout forzado o rebase. Si hay cambios,
conservarlos; no continuar con un árbol modificado o un merge no lineal.

Seleccionar Node24 para la preparación (instalarlo si falta). No cargar claves.
Si las dependencias ya corresponden a los locks de este commit, **no reinstalar**:
ejecutar npm ci solo si faltan.

```bash
nvm install 24.22.1
nvm use 24.22.1
# Solo si faltan las dependencias de estos locks:
# npm ci --ignore-scripts --no-audit --no-fund
# npm ci --prefix billing --ignore-scripts --no-audit --no-fund
```

No necesita instalar `remote/`, Firebase CLI ni ejecutar emuladores o suites.
Sin audit-fix, aprobaciones generales de scripts o cambios de locks. Los avisos de
herramientas ya documentados siguen pendientes; no se certifica una auditoría nueva.

## 2. Configuración privada y planes: permitido ahora

Con Node24.22.1 disponible, introducir **el Account ID ya confirmado**, no una clave:

```bash
(
  set -eu
  umask 077
  IFS= read -r -p 'Account ID exacto confirmado del Sandbox: ' fullhouse_stripe_account_id
  FULLHOUSE_CONFIRMED_STRIPE_ACCOUNT_ID="$fullhouse_stripe_account_id" node <<'NODE'
const fs=require('node:fs'),file='billing/sandbox.local.json';
const id=process.env.FULLHOUSE_CONFIRMED_STRIPE_ACCOUNT_ID;
if(!/^acct_[A-Za-z0-9]{3,120}$/.test(id||''))throw Error('Account ID no válido.');
if(fs.existsSync(file)){
  const p=JSON.parse(fs.readFileSync(file));
  if(Object.keys(p).join(',')!=='stripeAccountId'||p.stripeAccountId!==id)
    throw Error('La configuración existente es distinta. Conservar y revisar.');
}else fs.writeFileSync(file,JSON.stringify({stripeAccountId:id},null,2)+'\n',{flag:'wx',mode:0o600});
NODE
  unset fullhouse_stripe_account_id
  git check-ignore billing/sandbox.local.json
  node scripts/prepare-stripe-sandbox.cjs >/dev/null
  node scripts/inspect-stripe-sandbox.cjs --plan >/dev/null
  chmod 600 billing/sandbox.local.json dist-stripe-sandbox/inspection-plan.json
  git check-ignore dist-stripe-sandbox/inspection-plan.json
  node <<'NODE'
const closed=require('./dist-stripe-sandbox/plan.json');
const plan=require('./dist-stripe-sandbox/inspection-plan.json');
const local=require('./billing/sandbox.local.json');
const {verifyPlan,verifySources,inspectionPlan}=require('./scripts/inspect-stripe-sandbox.cjs');
verifyPlan(closed);verifySources(closed);
if(JSON.stringify(inspectionPlan(closed,local))!==JSON.stringify(plan))throw Error('Plan privado distinto.');
if(closed.deploymentAuthorized!==false||closed.clientEnabled!==false||closed.secretMountAuthorized!==false||plan.writes!==false)
  throw Error('Los controles deben seguir cerrados.');
console.log(JSON.stringify({closedPlanHash:closed.planHash,inspectionPlanHash:plan.planHash,
  mode:plan.mode,accountMatchesLocal:true,writes:false,authenticatedRequestExecuted:false},null,2));
NODE
  git status --short
)
```

Observar: hashes completos, cuenta coincidente, writes:false, solicitud autenticada
false y archivo ignorado. Comunicar únicamente ese resumen y el commit; no subir
el archivo local ni el plan completo. El artefacto contiene4 archivos cerrados,
con licencia Stripe y locks conservados; no se publica en Hosting. No se leen
claves. Si hay archivos ajenos en el directorio de artefacto, el preparador se
detiene: conservarlos y revisar, sin borrarlos automáticamente.

**Detener aquí.** Solicitar aprobación del hash privado y autorización separada
para la lectura antes de crear/cargar una clave o ejecutar el bloque siguiente.

## 3. Clave restringida temporal: permisos mínimos propuestos

No crearla durante esta preparación. Tras autorización independiente, el propietario
seleccionará **Fullhouse sandbox** en Dashboard → Developers/Workbench → API keys,
y una clave **restringida de prueba** dedicada solo a esta inspección (`rk_test_`).
Nombre sugerido: `Fullhouse Sandbox inspection temporary`. Todos los permisos en
None inicialmente, sin acceso live. No usar una clave del runtime, una secreta
completa `sk_test_`, un signing secret de webhook o una clave de otra cuenta.

El código ejecuta exclusivamente estos recursos y verbos:

| SDK / ruta oficial | Capacidad mínima necesaria |
| --- | --- |
| accounts.retrieve → GET /v1/account | Lectura de la **cuenta propia** para comparar su ID |
| products.retrieve → GET /v1/products/{id} | Products: Read |
| prices.retrieve → GET /v1/prices/{price} | Prices: Read |
| billingPortal.configurations.retrieve → GET /v1/billing_portal/configurations/{configuration} | Lectura de configuración de Customer/Billing Portal |
| paymentMethodConfigurations.list/retrieve → GET /v1/payment_method_configurations[/{configuration}] | Lectura/listado de configuraciones de métodos de pago |

Si el portal tiene un ID de configuración de métodos explícito se usa retrieve;
si usa la predeterminada, list y selección única. Por eso preparar ambas lecturas.
No requiere Customer/Subscriptions/Invoices/PaymentIntents/Charges/Refunds/Disputes,
escritura, pagos, cancelación, Connect sobre terceros ni gestión de claves.

**Límite de la identificación de permisos:** estas son capacidades del API, no
una afirmación de que Dashboard exponga cinco casillas con esos nombres. Se
contrastaron las rutas GET con el SDK fijado y el OpenAPI público oficial de
Stripe; ese esquema no publica la correspondencia con las casillas de claves
restringidas. El acceso público a docs.stripe.com devolvió403 en este entorno.
No se ha inspeccionado la pantalla autenticada del propietario ni probado una clave.

Buscar Read del recurso correspondiente. Si la lectura de cuenta propia no tiene
casilla independiente, o Portal/Payment Method Configurations aparecen agrupados,
confirmar la etiqueta y el alcance ofrecidos por Stripe antes de concederlo.
No habilitar All/Core/Billing/Connect completos, Customers/PaymentMethods generales
o permisos Write por ensayo. Si no se puede expresar esa granularidad, registrar
la agrupación y revisar el mínimo adicional **antes de autorizar la clave**.
Un403/permiso ausente durante el futuro ensayo no autoriza ampliar permisos.

Referencias: [claves](https://docs.stripe.com/keys),
[OpenAPI público oficial](https://github.com/stripe/openapi/blob/master/openapi/spec3.json),
[SDK fijado](https://github.com/stripe/stripe-node/tree/v23.3.0).
No son resultados de una lectura autenticada. Este permiso temporal no es IAM de
Google Cloud y no necesita crear secretos de Firebase/Secret Manager.

## 4. Lectura real: NO AUTORIZADA todavía

Bloque preparado para el propietario, **solo después** de aprobar hash y lectura,
crear la clave temporal con los permisos revisados y volver a comprobar checkout.
Usar Cloud Shell de confianza, sin terminal compartido/grabación o debug. No pegar
la clave en ChatGPT, editor, argumentos, .env, scripts o archivos. La contraseña de
la cuenta Stripe tampoco se solicita. Introducirla solo cuando aparezca el prompt.

Cuando se autorice el ensayo, seleccionar Node22.23.5 con
`nvm install 22.23.5` y `nvm use 22.23.5`. Este bloque usa un subshell: la clave no
llega al entorno del shell padre. No ejecutarlo durante la preparación:

```bash
(
  set +x
  set +v
  set +o history
  ulimit -c 0
  trap 'unset FULLHOUSE_STRIPE_INSPECTION_KEY FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION fullhouse_approved_plan fullhouse_current_plan' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  test -z "${NODE_OPTIONS-}" || { printf '%s\n' 'NODE_OPTIONS requiere revisión previa.' >&2; exit 1; }
  test "${NODE_TLS_REJECT_UNAUTHORIZED-}" != 0 || { printf '%s\n' 'TLS desactivado: detener.' >&2; exit 1; }
  test -z "$(git status --porcelain)" || { printf '%s\n' 'Árbol modificado: detener.' >&2; exit 1; }
  unset FULLHOUSE_STRIPE_INSPECTION_KEY FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION STRIPE_LOG
  IFS= read -r -p 'Hash completo del plan de inspección APROBADO: ' fullhouse_approved_plan
  [[ "$fullhouse_approved_plan" =~ ^[a-f0-9]{64}$ ]] || exit 1
  fullhouse_current_plan=$(node -p "require('./dist-stripe-sandbox/inspection-plan.json').planHash") || exit 1
  test "$fullhouse_approved_plan" = "$fullhouse_current_plan" || { printf '%s\n' 'Hash distinto: detener.' >&2; exit 1; }
  IFS= read -r -s -p 'Clave restringida temporal rk_test_ (entrada oculta): ' FULLHOUSE_STRIPE_INSPECTION_KEY || exit 1
  printf '\n'
  [[ "$FULLHOUSE_STRIPE_INSPECTION_KEY" =~ ^rk_test_[A-Za-z0-9]+$ ]] || { printf '%s\n' 'Se requiere una clave restringida de prueba.' >&2; exit 1; }
  export FULLHOUSE_STRIPE_INSPECTION_KEY
  fullhouse_read_status=0
  FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION=fullhouse-staging \
    node scripts/inspect-stripe-sandbox.cjs --run --approved-plan "$fullhouse_approved_plan" || fullhouse_read_status=$?
  unset FULLHOUSE_STRIPE_INSPECTION_KEY
  exit "$fullhouse_read_status"
)
```

No hay key en el comando ni en el historial; `read -s` no la muestra. Solo el
proceso autorizado recibe su variable; aun así, procesos privilegiados o del mismo
usuario podrían observar su entorno/memoria. `unset` y la salida no garantizan
borrado físico de RAM, swap o copias del proveedor. No hacer dumps, env/printenv,
set-x, trazas HTTP, capturas de credenciales o comprobaciones de la clave por terceros.

Resultado esperado si todo coincide: `AUTHORIZED_READ_ONLY_CONFIGURATION_CHECK`,
verified:true, accountMatches:true, productPricePortalVerified:true, writes:false,
mailDeliveryVerified:false y settingsStillClosed:true. Comunicar únicamente ese
resumen, commit y hashes. No publicar respuesta cruda del proveedor.

**Precio unspecified:** el inspector exige inclusive. Si observa unspecified o
exclusive, devuelve inspection-stopped/no éxito y salida distinta de0. Eso es una
incompatibilidad pendiente, no permiso para modificar/crear un precio o relajar la
validación. La ejecución se detiene antes de validar Portal/métodos; no declarar
esas lecturas aprobadas ni repetir con otra clave para saltar el bloqueo. Conservar
el informe seguro, retirar la clave y presentar la decisión fiscal/configuración
para revisión independiente.

La inspección de configuración no confirma avisos7d, pagos fallidos o cancelación
por correo. Una opción marcada en Stripe y un evento invoice.upcoming **no son
recepción efectiva en un buzón**. Correo/idioma/plazo/entrega requieren otro ensayo
controlado autorizado; no se envía ningún correo desde este inspector.

## 5. Retirar la clave y cerrar la sesión

Siempre, incluso ante error o interrupción:

1. En Dashboard del **mismo Sandbox**, revocar/eliminar **solo** la clave temporal
   identificada por nombre, y comprobar su estado en la interfaz. No rotar una
   clave del runtime ni retirar otras credenciales. Si solo aparece una opción
   distinta de revocación inmediata, detener y revisar su efecto; una rotación
   que genera reemplazo o deja gracia no demuestra que la clave anterior ya no sirve.
2. El subshell/trap ya elimina variables al salir. En el shell padre ejecutar
   `unset FULLHOUSE_STRIPE_INSPECTION_KEY FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION`
   si antes se habían creado manualmente. Cerrar la sesión de Cloud Shell dedicada.
3. Registrar nombre/estado de revocación y resultado, sin el valor de la clave.
   No hacer una llamada adicional con la clave para probar un401: requeriría
   autorización de esa solicitud. El estado observado en Dashboard no se presenta
   como esa prueba de API. Si la revocación no queda confirmada, informarlo y
   mantener pendiente, sin afirmar que unset revocó la credencial.

El archivo local y los planes pueden conservarse privadamente: no contienen la
clave. No commit/push de esos archivos. No hay cambios IAM, secretos reales,
webhooks, backend, Hosting, usuarios, pagos o datos por este procedimiento de
preparación. Observación histórica00014-vog y todos los defaults cerrados intactos.
