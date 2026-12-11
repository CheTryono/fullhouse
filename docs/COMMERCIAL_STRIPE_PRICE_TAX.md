# PR56 · tratamiento inclusivo del precio Sandbox

## Cierre posterior, sin repetir la escritura

El propietario completó el diagnóstico de solo lectura: estado neto conciliado
con la proyección limitada del MXN predeterminado, precio inclusivo, Portal y
métodos aprobados. El resultado original incierto y sus archivos permanecen
intactos; no hay reconstrucción histórica completa de la causa original. Las
claves temporales de escritura y diagnóstico expiraron según su confirmación.
[Evidencia y límites](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md#cierre-real-comunicado-por-el-propietario-sobre-94426d4).
Los comandos posteriores son historia del procedimiento; no autorizan otro POST.

Preparación local posterior a `ea29224c017dd8eca1548bd25c87fb3070e0beff`.
**Ninguna escritura o lectura autenticada está autorizada por publicar esta guía.**
El backend/cliente siguen cerrados; no modifica Firebase, Stripe Tax, reglas,
IAM, admisiones, facturación global o datos de cuentas de Fullhouse.

## Resultado posterior comunicado por el propietario

Sobre c826576, la operación autorizada aa07eaac intentó el POST y terminó con
other-parameters-changed, writes:null y recuperación requerida. Workbench mostró
unspecified→inclusive y parámetros principales correctos según el propietario;
no prueba la igualdad expandida. No repetir --run ni usar --verify para modificar
el registro original: [nuevo diagnóstico solo lectura](COMMERCIAL_STRIPE_TAX_RECONCILIATION.md).

## Evidencia recibida y alcance

El propietario ejecutó la primera inspección de configuración en Cloud Shell sobre
ea29224, con el plan aprobado
`17d882bc786cce534a39ab9bdf94921ad17d9d23a105ed915c4728a40402392b`.
Informó este resultado:

```json
{"status":"inspection-stopped","reason":"El precio final requiere confirmar tratamiento fiscal inclusivo antes de abrir Checkout.","writes":false}
```

Según su informe, coincidieron cuenta/producto y las validaciones previas del
precio. **Portal y métodos de pago no se verificaron**: el inspector se detuvo
antes. El mensaje no permite atribuir por sí solo el valor exacto unspecified,
exclusive o null; la nueva operación deberá leerlo. La clave temporal expiró,
según confirmación del propietario; no se hizo una prueba adicional con esa clave.

El propietario comunicó cinco permisos configurados: **Accounts, Customer Portal,
Payment Method Configurations, Prices y Products, todos Read**. Esto confirma las
etiquetas observadas, no acceso efectivo a las operaciones que no se ejecutaron.
No son ejecuciones de Codex. El plan17d882bc solo autorizó aquella lectura;
**no autoriza POST, la operación nueva o su recuperación**.

## Contrato de la operación nueva

Se reutilizan Stripe23.3.0, API2026-11-18.endive y la comprobación base de precio
del motor. El operador separado no se importa en Functions/Hosting/Planner.

Destino invariable del servidor: la cuenta Sandbox confirmada, producto
`prod_VmqjeSaj3zZ9iI`, precio `price_1UlH2DJZxBh02Pkh8B1zKm9x`,9900 unidades
menores MXN, mensual, interval_count1, licensed/per_unit, precio/producto activos
y ambos livemode:false. La clave debe ser **rk_test_**, no sk_test_/live.
La cuenta se compara mediante GET /v1/account. No acepta recursos desde el cliente.

1. Validar plan/ID/código/configuración cerrada, autorización y runtime Node22
   antes de acceder a la clave o a Stripe.
2. Leer cuenta, producto y Price con `expand:["currency_options"]`.
3. **inclusive:** verificar de nuevo y terminar sin POST.
4. **unspecified:** releer Price; detenerse si cambió otro campo. Crear un registro
   local exclusivo y durable con huellas previas antes del único POST posible:
   `prices.update(PRICE_ID,{tax_behavior:"inclusive"},{idempotencyKey:...})`.
5. **exclusive o valor desconocido/null/ausente:** detenerse sin POST.
6. Tras la respuesta, leer de nuevo cuenta/producto/Price; verificar inclusive,
   precondiciones y todos los demás campos devueltos por las lecturas comparables.
   El POST no incluye expand ni otros atributos; la lectura posterior usa la misma
   expansión previa. No se compara una respuesta sin expansión como si fuera completa.

Solo se excluyen de la comparación el `tax_behavior` raíz y `lastResponse` de
transporte. Metadata, moneda/opciones, importe, período, producto, etiquetas y los
campos desconocidos también forman parte de la huella. Si Stripe cambia una
representación derivada (por ejemplo currency_options.mxn.tax_behavior), se
bloquea la verificación completa, sin darla por equivalente ni cambiar más campos.
No se guardan en el informe valores de metadata, nombres o respuestas completas.

No hay CAS de Price en Stripe: las lecturas reducen la carrera y detectan cambios
netos observados, pero no prueban la ausencia de modificaciones transitorias o de
actores externos. Coordinar una ventana sin cambios manuales/otros ejecutores.
La operación no sobrescribe atributos ajenos para corregir diferencias.

Referencia: [Price update oficial](https://docs.stripe.com/api/prices/update).
El SDK fijado admite tax_behavior en PriceUpdateParams y documenta que, después
de inclusive/exclusive, **no puede cambiarse** al otro valor. La web oficial
volvió a devolver403 en este entorno; se verificaron el contrato distribuido y la
serialización del SDK, no el estado del recurso remoto.

## 1. Preparar y revisar el plan: permitido ahora

En Cloud Shell, sin clave cargada, conservar primero cualquier cambio local:

```bash
cd ~/fullhouse
(
  set -eu
  test -z "$(git status --porcelain)" || { printf '%s\n' 'Conservar cambios y detener.' >&2; exit 1; }
  git fetch origin feat/commercial-stripe-sandbox-v1
  git switch feat/commercial-stripe-sandbox-v1
  git merge --ff-only origin/feat/commercial-stripe-sandbox-v1
  test "$(git branch --show-current)" = feat/commercial-stripe-sandbox-v1
  git merge-base --is-ancestor ea29224c017dd8eca1548bd25c87fb3070e0beff HEAD
  git rev-parse HEAD
  git status --short --branch
)
```

Comparar el commit con la PR revisada. No reset/clean, merge de main ni rebase.
El guard histórico de «solo Markdown después de2fa4162» del primer ensayo ya no
corresponde a esta operación nueva: **no relajar sus validaciones ni usar su
aprobación para esta escritura**. Este plan vincula las fuentes del nuevo ejecutor.

Usar dependencias ya instaladas de los mismos locks. Si faltan, seguir la
instalación Node24/ignore-scripts de [la guía anterior](COMMERCIAL_STRIPE_FIRST_READ.md);
no instalar servicios nuevos ni actualizar dependencias. Con Node24.22.1:

```bash
nvm use 24.22.1
(
  set -eu
  umask 077
  test -f billing/sandbox.local.json || { printf '%s\n' 'Falta la configuración local confirmada; no sustituirla automáticamente.' >&2; exit 1; }
  git check-ignore billing/sandbox.local.json
  node scripts/stripe-sandbox-price-tax.cjs --plan --operation-id 89264103-723f-4bc7-8cca-b0b32cfbcdb1
  git check-ignore dist-stripe-sandbox/price-tax-plan.json
  git status --short
)
```

La configuración local es la misma cuenta de la primera lectura; el preparador
rechaza otra, claves incluidas en ese archivo o un plan existente diferente.
Repetir `--plan` conserva UUID/hash. No sobreescribe planes alterados; conservarlos
para revisión. El plan y los registros están ignorados y se crean con permisos600.

Plan local preparado por Codex, pendiente de aprobación:

- Operación: `89264103-723f-4bc7-8cca-b0b32cfbcdb1`.
- Hash: `aa07eaacec9bfc8b5fc12597994c370758f021e9e028d64807c7830d4a09b130`.
- Condición: POST solo desde unspecified; máximo1 intento con registro local.
- Único cuerpo: `{"tax_behavior":"inclusive"}`.
- Sin red, clave leída o escritura ejecutada durante la preparación.

Comunicar el hash completo generado en Cloud Shell antes de pedir autorización.
Si difiere, detener y revisar; no editarlo para coincidir. El Account ID/recursos
están fijados en servidor y en el plan; son identificadores de servicio, no claves.
No subir el archivo privado ni registros de ejecución a GitHub.

## 2. Nueva clave: requiere autorización independiente

La clave anterior ya expiró. No recuperarla ni aumentar sus permisos. El propietario
creará, solo tras autorización, una clave restringida temporal **del mismo Sandbox**,
con **Accounts Read, Products Read y Prices Write** (lectura y actualización de
precios). Confirmar que Write incluye GET en el selector disponible; no es permiso
para reembolsos, clientes, productos nuevos o Stripe Tax. No necesita Customer
Portal ni Payment Method Configurations para esta operación.

El permiso Prices Write puede abarcar otros precios/atributos de la cuenta: la
clave no limita por Price ID. El código revisado, el plan aprobado y su alcance
invariable son la barrera de esta operación. No seleccionar All/Core/Billing
completos, Products Write, claves live o una clave secreta general. Nombre sugerido:
`Fullhouse Sandbox tax inclusive temporary`. Ventana corta y expiración/retirada
al terminar; ninguna credencial se solicita o crea en esta entrega.

## 3. Ejecución real: NO autorizada todavía

Solo después de revisar el resultado del plan y de autorizar **esta escritura
condicional exacta**, sus lecturas y la nueva clave. Usar Node22.23.5:
`nvm install 22.23.5` y `nvm use 22.23.5`. La clave no se pasa por argumentos,
historial, archivos, ChatGPT, capturas o trazas. Introducirla solo en el prompt:

```bash
(
  set +x
  set +v
  set +o history
  ulimit -c 0
  trap 'unset FULLHOUSE_STRIPE_PRICE_TAX_KEY FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_UPDATE FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_VERIFY fullhouse_tax_hash fullhouse_tax_current' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  test -z "${NODE_OPTIONS-}" || exit 1
  test "${NODE_TLS_REJECT_UNAUTHORIZED-}" != 0 || exit 1
  test -z "$(git status --porcelain)" || exit 1
  unset FULLHOUSE_STRIPE_PRICE_TAX_KEY FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_UPDATE FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_VERIFY STRIPE_LOG
  IFS= read -r -p 'Hash completo de escritura APROBADO: ' fullhouse_tax_hash
  [[ "$fullhouse_tax_hash" =~ ^[a-f0-9]{64}$ ]] || exit 1
  fullhouse_tax_current=$(node -p "require('./dist-stripe-sandbox/price-tax-plan.json').planHash") || exit 1
  test "$fullhouse_tax_hash" = "$fullhouse_tax_current" || exit 1
  IFS= read -r -s -p 'Nueva clave restringida rk_test_ (oculta): ' FULLHOUSE_STRIPE_PRICE_TAX_KEY || exit 1
  printf '\n'
  [[ "$FULLHOUSE_STRIPE_PRICE_TAX_KEY" =~ ^rk_test_[A-Za-z0-9]+$ ]] || exit 1
  export FULLHOUSE_STRIPE_PRICE_TAX_KEY
  fullhouse_tax_status=0
  FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_UPDATE=fullhouse-staging \
    node scripts/stripe-sandbox-price-tax.cjs --run --approved-plan "$fullhouse_tax_hash" || fullhouse_tax_status=$?
  unset FULLHOUSE_STRIPE_PRICE_TAX_KEY
  exit "$fullhouse_tax_status"
)
```

Resultado favorable: `tax-inclusive-update-verified`, verified:true, writes:true,
writeAttempted:true, otherPriceParametersUnchanged:true. Si ya era inclusive:
`tax-inclusive-already-set`, writes:false. No registrar «modificación realizada»
para ese segundo caso. Los informes publican hashes/estado, no valores privados.

Antes del POST se conserva
`dist-stripe-sandbox/price-tax-HASH_COMPLETO.journal.json` con huellas originales.
Si se pierde el acuse, falla el GET posterior, cambia otro campo o falla el registro
final, se informa `tax-update-uncertain`, writes:null y priceMayHaveChanged:true:
**no es rollback ni prueba de que no ocurrió el cambio**. No hay retry automático.
Conservar plan/registro, no borrar el journal, inventar otro UUID o cambiar campos
para saltar el bloqueo. El SDK no reintenta el POST automáticamente.

## 4. Recuperación, exclusive y cierre

Recuperación después de incertidumbre: nueva autorización **solo de lectura**, mismo
plan/hash y registro original, y clave nueva temporal con Accounts/Products/Prices
Read. Reutilizar el bloque oculto anterior cambiando únicamente el flag y comando
al siguiente par (no ejecutar ahora):

```bash
FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_VERIFY=fullhouse-staging \
  node scripts/stripe-sandbox-price-tax.cjs --verify --approved-plan "$fullhouse_tax_hash"
```

No usar el flag de escritura para recuperación. `--verify` nunca tiene ruta POST;
exige las huellas originales. Un resultado `tax-inclusive-recovery-verified`
acredita el estado observado y la igualdad con esas huellas, no causalidad absoluta
sobre quién cambió el recurso. Si falta/cambió el registro, o sigue unspecified,
no declara la operación verificada. Una nueva ejecución `--run` con journal
existente queda bloqueada antes de leer la clave.

**Si es exclusive:** conservar el precio y el bloqueo. No intentar volverlo
unspecified ni inclusive. Alternativas para una decisión posterior del propietario:
revisar recurso/decisión fiscal y, solo con autorización nueva, preparar otro precio
inclusivo y sus referencias; o revisar explícitamente política comercial/precio
final/condiciones si se desea mantener exclusión. No se implementa ninguna opción,
no hay migración de suscripciones ni relajación del inspector actual.

**No hay reversión automática de inclusive a unspecified/exclusive.** La reversión
operativa aquí es mantener cerrados servicios y conservar evidencia, no cambiar
otra vez el precio ni abrir Checkout. No se activan Stripe Tax, tasas, impuestos
globales o cobros; inclusive por sí solo no prueba cumplimiento fiscal o legal.

Siempre retirar/expirar **solo la nueva clave temporal** en Dashboard y comprobar
su estado, también ante error. El subshell limpia variables; `unset` no revoca la
clave en Stripe ni garantiza borrado físico de RAM/copias del proveedor. No hacer
un POST de «prueba» o consulta adicional con la clave expirada para verificarla.
Los límites de entorno/memoria de la [primera guía](COMMERCIAL_STRIPE_FIRST_READ.md)
siguen aplicando. Conservar el journal privadamente; no contiene la clave.

Tras un resultado verificado, una inspección completa de Portal/métodos exige
**otra autorización de lectura** y una clave temporal Read con las cinco capacidades
anteriores. La aprobación de escritura no se extiende a ese ensayo. Configuración
de avisos y eventos del proveedor no demuestran entrega de correos.

## Pruebas locales de esta preparación

Codex:14/14 en Node24.22.1 y14/14 en Node22.23.5, sin fallos/omitidas/TODO.
Solo el nuevo ejecutor: condiciones, identidades/moneda/período/modo, plan/hash,
no escritura en inclusive/exclusive/valores desconocidos, cambios concurrentes,
POST exacto, persistencia local fallida, acuse perdido y recuperación sin POST.
SDK real con transporte interceptado: ruta, API, cuerpo único e idempotencia,
sin red autenticada. No se repiten suites generales, emuladores o auditorías.

```bash
node --test tests/stripe-price-tax.test.cjs
```

No hay aceptación real de esta escritura. La inspección fiscal existente permanece
intacta;00014-vog es historia observada, sin nueva auditoría. Privacidad/custodia,
pagos, soporte, tooling, UX, BUG05 y seis TODO siguen pendientes; PR56 en borrador.
