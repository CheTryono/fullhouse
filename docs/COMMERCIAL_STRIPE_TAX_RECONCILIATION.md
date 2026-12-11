# PR56 · diagnóstico y conciliación fiscal de solo lectura

## Estado al cierre de PR56

El propietario completó dos lecturas con el plan
`807f2f37373c8f022d5c1c9ad0b278353e8326cdb78db9e9357b0e80353b79cc`.
La primera detectó métodos adicionales; tras desactivarlos manualmente en
Dashboard, la segunda confirmó `read-only-checks-confirmed`, `writes:false`,
evento 8/8, Portal 11/11 y métodos 8/8. Precio inclusivo y solo tarjeta verificados.

Conciliación aceptada: `reconciled-default-MXN-tax-projection`; Product y ambas
comparaciones de la proyección MXN coincidentes, diferencias netas limitadas a
`tax_behavior` y `currency_options.mxn.tax_behavior`. Sin GET históricos, la causa
exacta del rechazo original no está reconstruida ni se demuestra ausencia de
otros escritores. Plan/journal originales e incertidumbre conservados. Claves
temporales expiradas según el propietario. [Evidencia completa, hashes y límites](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md#cierre-real-comunicado-por-el-propietario-sobre-94426d4).

El procedimiento que sigue documenta la preparación y ejecución histórica; no se
debe repetir para este cierre ni reutilizar sus autorizaciones. Codex no ejecutó
las lecturas reales. La siguiente fase requiere planes y permisos propios.

Base funcional: `c8265769edb89ec47c1c45d36db869dd2befb1b2`.
**Alcance original: preparación local y pruebas. Las lecturas posteriores del
propietario tuvieron autorización independiente; esta guía no autoriza otra ejecución.**

## Evidencia inicial comunicada por el propietario

Operación `89264103-723f-4bc7-8cca-b0b32cfbcdb1`, plan aprobado
`aa07eaacec9bfc8b5fc12597994c370758f021e9e028d64807c7830d4a09b130`:

```json
{"status":"tax-update-uncertain","reason":"other-parameters-changed","verified":false,"writes":null,"writeAttempted":true,"priceMayHaveChanged":true,"requiresReadOnlyRecovery":true}
```

Workbench: snapshot `evt_1UlKPBJZxBh02PkhXOxjELZM`,11 diciembre2026,
03:21:56UTC, price.updated (etiqueta comunicada también v1.price.updated).
El propietario observó previous_attributes.tax_behavior:unspecified, solicitud
inclusive y estado posterior inclusive. Price/Product esperados, active:true,
unit_amount:9900, mxn, month/interval_count1, per_unit/licensed, recurring y
livemode:false coincidían. No es una consulta autenticada de Codex.

Esto acredita evidencia del cambio fiscal y de los parámetros principales
observados; **no prueba igualdad de todos los atributos expandidos**. No se informó
si previous_attributes contenía otras claves, versión renderizada del evento o
idempotency key. El diagnóstico se preparó para comprobarlos, sin inventarlos;
su resultado posterior queda separado en el cierre al inicio de esta guía.
El resultado original permanece incierto; no se marca el journal como completado.
En el informe inicial no constaba la retirada de la clave de escritura. La
expiración de las claves de escritura y diagnóstico se confirmó en el cierre posterior.

## Qué falló y qué todavía no sabemos

Orden exacto del escritor original:

1. Account → Product → Price con expand currency_options.
2. Segunda lectura de Price y comprobación previa de estabilidad.
3. Journal durable con beforePriceHash, stablePriceHash y productHash.
4. POST exacto tax_behavior:inclusive y validación básica de respuesta.
5. Account → Product → Price expandido; validación básica e inclusive.
6. `stablePriceHash != original || productHash != original`.

El motivo comunicado corresponde al paso6. Su OR cortocircuita: **no distingue
precio, producto o ambos**. Se obtuvieron las lecturas del paso5, pero no se
conservaron sus cuerpos en el journal. Este contiene hashes, no originales que
puedan recuperarse a partir del hash. No se puede atribuir hoy el fallo a MXN,
Product.updated, metadata u otro atributo.

La canonicalización reutilizada ordena claves recursivamente, conserva arrays y
valores, y elimina solo lastResponse de transporte. Para stablePrice elimina además
**solo tax_behavior raíz**. Por tanto, un cambio de
currency_options.mxn.tax_behavior sí cambia la huella estable, aunque el valor
raíz sea el solicitado. Es una hipótesis concreta, todavía no una causa probada.

## Nuevo informe independiente, sin modificar el escritor

`stripe-sandbox-tax-diagnostic.cjs` solo expone GET. Cuenta errónea detiene todas
las demás peticiones. Recoge por separado:

- Cuenta, producto y precio actual: identidad, importe/moneda/período, modo y
  tratamiento inclusivo; incoherencia MXN exclusive/ausente no se acepta como
  equivalencia fiscal. Portal y métodos no quedan ocultos por otra comprobación fallida.
- Huella estable de Price y huella completa de Product, con resultados separados.
- Evento exacto del propietario, type price.updated del SDK, modo test, tiempo,
  API renderizada, atributos principales, previous_attributes exclusivamente
  tax_behavior:unspecified e idempotency key de la operación original.
  La etiqueta de Workbench v1.price.updated no se interpreta automáticamente como
  otro formato de API. Una versión/tipo distinto se clasifica y bloquea esa prueba;
  no se inventa compatibilidad. Los otros resultados siguen disponibles.
- Portal: ID/test/active/retorno, cancelación fin de período/sin prorrateo,
  funciones autorizadas y deshabilitadas, cada una como booleano.
- Métodos: referencia explícita o predeterminado único, inventario completo
  máximo20, test/active, tarjeta disponible y demás métodos según el contrato
  existente. Lista paginada/ambigua o403 queda no verificada, no «ausente».

Reglas de conciliación preparadas, vinculadas al plan nuevo:

1. Igualdad estricta de las huellas originales y reconstrucción de la huella
   completa anterior cambiando únicamente la raíz inclusive→unspecified en una
   **copia en memoria**, más evento original verificable: estado neto conciliable.
2. Excepción **solo para el MXN predeterminado**: raíz y
   currency_options.mxn.tax_behavior actuales inclusive. En una copia se ponen
   ambas en unspecified. Deben coincidir exactamente **tanto beforePriceHash
   como stablePriceHash originales**, Product debe coincidir íntegramente y el
   evento de la operación debe acreditar únicamente el cambio raíz previsto.
   Así se prueba que ninguna otra diferencia neta de Price está siendo descartada.
   No es un ignore global de currency_options ni de campos dinámicos.
3. Cualquier otro atributo, moneda, valor null/ausente/exclusive, producto cambiado,
   evento no vinculado, hashes incompletos o evidencia contradictoria impide la
   conciliación. No se normalizan importes, fechas, strings o metadata.

`reconciled-default-MXN-tax-projection` es una **conciliación nueva del resultado
neto observado**, con esa equivalencia limitada y comprobaciones completas. Su
observación posterior fue comunicada por el propietario, no por Codex; no demuestra
ausencia de actores externos o cambios transitorios. La causa del rechazo histórico
solo se reconstruye con respuestas GET históricas comparables; sin ellas permanece desconocida aunque el estado neto
se concilie. El éxito de la configuración comercial actual, por sí solo, nunca
marca la actualización como conciliada.

## Respuestas GET históricas: opcionales, privadas y anteriores al plan

El SDK documenta que los request logs están en Workbench, **no en la API pública**.
No existe aquí una consulta inventada para obtenerlos. Si el propietario conserva
en Workbench respuestas completas anteriores/posteriores, puede extraerlas sin
cabeceras de autorización ni claves. Deben corresponder a:

- Price: mismo ID, API2026-11-18.endive y parameters `{"expand":["currency_options"]}`.
- Product: mismo ID/API y parameters `{}`.
- Cuerpo JSON de la respuesta, sin wrapper del log, truncamiento, sustituciones,
  campos añadidos o edición de valores. El snapshot del evento **no sustituye** a
  una respuesta GET expandida. No completar atributos ausentes manualmente.

Archivo opcional ignorado: `billing/price-tax-get-evidence.local.json`, permisos600,
formato `fullhouse-stripe-price-tax-GET-evidence-v1`. Acepta solo format y cualquiera
de priceBefore, productBefore, priceAfter, productAfter. Cada entrada contiene
**exactamente** apiVersion, parameters y body. Ejemplo de estructura, no evidencia
válida para copiar como si fuera una respuesta:

```json
{"format":"fullhouse-stripe-price-tax-GET-evidence-v1","priceBefore":{"apiVersion":"2026-11-18.endive","parameters":{"expand":["currency_options"]},"body":{}}}
```

Reemplazar body únicamente con la respuesta auténtica completa; **omitir la
entrada si no existe**, no usar el objeto vacío. Los Before deben reproducir los
hashes del journal; una captura parcial no pasa a considerarse original. Las
comparaciones de After calculan por separado price/product/both con la misma
expansión y algoritmo. Las rutas conocidas modificadas se muestran sin valores;
metadata se informa como metadata, sin nombres internos. Atributos desconocidos
solo se cuentan. Se distingue historial aportado por el propietario de lecturas
actuales autenticadas. Si faltan After, los componentes históricos correspondientes
permanecen null/desconocidos. No se adivina el contenido de una huella.

No es obligatorio aportar esos logs para comprobar el estado actual y la hipótesis
limitada mediante preimágenes exactas/evento. Si se aportan y contradicen el contrato
acotado, no se ignoran para obtener un éxito. El plan vincula sus bytes; añadirlos
tras aprobar exige un plan revisado. No subirlos a GitHub ni a este chat.

## 1. Preparación en Cloud Shell: permitida, sin red Stripe

Conservar intactos estos archivos reales de la operación en Cloud Shell:

- `dist-stripe-sandbox/price-tax-plan.json`.
- `dist-stripe-sandbox/price-tax-aa07eaacec9bfc8b5fc12597994c370758f021e9e028d64807c7830d4a09b130.journal.json`.

No repetir el POST, usar el antiguo --verify que puede completar el journal,
cambiar huellas, hacer otro UUID, cambiar fase, borrar archivos o crear otro precio.
El diagnóstico nuevo no contiene ninguna de esas rutas.

```bash
cd ~/fullhouse
(
  set -eu
  test -z "$(git status --porcelain)" || { printf '%s\n' 'Conservar cambios y detener.' >&2; exit 1; }
  git fetch origin feat/commercial-stripe-sandbox-v1
  git switch feat/commercial-stripe-sandbox-v1
  git merge --ff-only origin/feat/commercial-stripe-sandbox-v1
  test "$(git branch --show-current)" = feat/commercial-stripe-sandbox-v1
  git merge-base --is-ancestor c8265769edb89ec47c1c45d36db869dd2befb1b2 HEAD
  git status --short --branch
  git rev-parse HEAD
)
```

Comparar commit con la revisión aprobada; no reset/clean/rebase. Dependencias
existentes y locks conservados; solo si faltan, seguir instalación ignore-scripts
de la guía previa. No instalar servicios/emuladores ni repetir suites.

Después de preparar los GET opcionales, o sin ese archivo si no se dispone de ellos:

```bash
nvm use 24.22.1
(
  set -eu
  umask 077
  node scripts/stripe-sandbox-tax-diagnostic.cjs --plan
  git check-ignore dist-stripe-sandbox/price-tax-diagnostic-plan.json
  git status --short
)
```

El plan nuevo exige el plan/journal originales, sus SHA256 de bytes, fuentes,
cuenta, evento y opcionales; define **GET exclusivamente, maximumPosts0** y la
regla de conciliación. No abre clientes o servicios, no lee clave ni hace red.
Preserva un plan existente idéntico; si cambió evidencia/código, no lo sobrescribe.
Conservar la versión anterior y revisar antes de preparar otra.

**El journal real no está en el entorno de Codex:** no se fabricó ni se produjo
un hash para una evidencia ficticia. El hash definitivo debe generarse en Cloud
Shell y comunicarse para aprobación, sin compartir el journal o los cuerpos.
Si aparece original-evidence-required, no continuar ni fabricar el archivo ausente.

## 2. Autorización y clave nueva: procedimiento histórico, ejecución cerrada

Aprobar independientemente **los64 caracteres del nuevo hash** y las lecturas
especificadas. Ninguno de los planes17d882bc/aa07eaac autoriza este diagnóstico.
No existe un nuevo UUID de escritura: se conserva la operación89264103.

Tras autorización, nueva clave temporal restringida **rk_test_**, del mismo Sandbox,
con **Accounts, Products, Prices, Customer Portal, Payment Method Configurations y
Events, todos Read**. Events es necesario para el snapshot concreto, no para listar
un historial completo. Sin Write, Customers, suscripciones, Stripe Tax o permisos
Google IAM. No reutilizar/ampliar la clave anterior Prices Write; confirmar su
retirada por el propietario. Ninguna clave real se crea/solicita en esta entrega.

## 3. Única ejecución de lectura: NO autorizada todavía

Cuando se autorice, usar Node22.23.5 (`nvm install 22.23.5`, `nvm use 22.23.5`).
Shell de confianza, sin grabación/debug. No pegar claves en ChatGPT, archivos,
argumentos, historial o capturas. Bloque preparado, no ejecutado por Codex:

```bash
(
  set +x
  set +v
  set +o history
  ulimit -c 0
  trap 'unset FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY FULLHOUSE_AUTHORIZE_STRIPE_TAX_DIAGNOSTIC fullhouse_diagnostic_hash fullhouse_diagnostic_current' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  test -z "${NODE_OPTIONS-}" || exit 1
  test "${NODE_TLS_REJECT_UNAUTHORIZED-}" != 0 || exit 1
  test -z "$(git status --porcelain)" || exit 1
  unset FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY FULLHOUSE_AUTHORIZE_STRIPE_TAX_DIAGNOSTIC STRIPE_LOG
  IFS= read -r -p 'Hash completo del diagnóstico APROBADO: ' fullhouse_diagnostic_hash
  [[ "$fullhouse_diagnostic_hash" =~ ^[a-f0-9]{64}$ ]] || exit 1
  fullhouse_diagnostic_current=$(node -p "require('./dist-stripe-sandbox/price-tax-diagnostic-plan.json').planHash") || exit 1
  test "$fullhouse_diagnostic_hash" = "$fullhouse_diagnostic_current" || exit 1
  IFS= read -r -s -p 'Nueva clave temporal rk_test_ solo Read (oculta): ' FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY || exit 1
  printf '\n'
  [[ "$FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY" =~ ^rk_test_[A-Za-z0-9]+$ ]] || exit 1
  export FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY
  fullhouse_diagnostic_status=0
  FULLHOUSE_AUTHORIZE_STRIPE_TAX_DIAGNOSTIC=fullhouse-staging \
    node scripts/stripe-sandbox-tax-diagnostic.cjs --run --approved-plan "$fullhouse_diagnostic_hash" || fullhouse_diagnostic_status=$?
  unset FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY
  exit "$fullhouse_diagnostic_status"
)
```

El runner verifica otra vez todos los bytes antes de leer la clave. Al terminar
comprueba que plan/journal/opcionales no cambiaron. Genera un **informe nuevo**600,
sin valores privados, bajo dist-stripe-sandbox/price-tax-diagnostic-...report-....json.
El sufijo único identifica solo el archivo del informe, no una operación fiscal
nueva. Nunca llama a record.complete del escritor ni modifica el journal original.
Cambios de evidencia durante la lectura bloquean conciliación, aunque haya datos
comerciales válidos. No se repiten solicitudes automáticamente.

## 4. Cómo revisar y qué comunicar

Enviar solo el informe seguro y el commit/hash, sin archivos originales ni claves:

| Sección | Observación esperada / significado |
| --- | --- |
| account/currentProduct/currentPrice | Identidades y precio inclusivo observados válidos; no equivalen por sí solos a conciliación |
| comparison.priceStableMatches / productMatches | Diferencias actuales separadas; no identifican por sí solas la causa histórica |
| comparison.mxnMirrorBeforeFullMatches y ...StableMatches | Prueba exacta de preimagen acotada, no un ignore de campos |
| event.checks | Evento/vínculo original completos; null/error/versión ajena no se inventan |
| historical | Componentes y rutas reconstruidos con GET completos del propietario, o desconocidos |
| reconciliation | reconciled-exact-baseline, reconciled-default-MXN-tax-projection o indeterminate |
| portal.checks | Cancelación/retorno/funciones, independientes del resultado fiscal |
| methods.checks | Tarjeta/configuración y selección, independientes del portal fiscal |
| originalFilesUnchanged | true y hashes originales conservados; no cambia la fase write-intent |
| status | read-only-checks-confirmed solo si todas las pruebas necesarias pasan; incomplete no es rollback |

Aun si se concilia el resultado neto con la equivalencia específica, la falta de
GET históricos mantiene desconocida la explicación exacta del rechazo de aquella
ejecución. No se atribuye una modificación transitoria o causalidad absoluta a
Stripe/otro actor sin evidencia. No se marcan como probados impuestos/avisos,
recepción de correo, pagos, usuarios o servicios que no forman parte de estas GET.

Retirar/expirar **solo la nueva clave Read** en Dashboard incluso ante error y
confirmar su estado. Unset/salida limpia variables, no revoca claves ni garantiza
borrado físico de RAM/copias del proveedor. No hacer llamadas adicionales para
probar expiración. Conservar plan/journal originales y reportes privadamente.
Servicios/cliente, admisiones, IAM, Firebase, Hosting y observación00014-vog intactos;
ningún cambio de precio o reversión se incluye. PR56 en borrador, sin merge.

## Verificación local de esta preparación

Codex:15/15 nuevas por Node24.22.1 y15/15 por Node22.23.5,0 fallos/omitidas/TODO.
Cubre regla estricta/proyección, negativos completos, precio/producto/both,
evidencia parcial, planes/bytes, aislamiento de resultados,403/paginación,
capacidad solo lectura y SDK real con transporte interceptado: **seis GET, cero POST**.
No son consultas autenticadas reales. No se repiten pruebas generales, las14
anteriores del escritor, emuladores o auditorías; no se tocó su source/hash.

```bash
node --test tests/stripe-tax-diagnostic.test.cjs
```

Privacidad/custodia, validación fiscal/legal, avisos/entrega, soporte, tooling,
UX, BUG05 y seis TODO históricos siguen pendientes.
