# Aldante · aceptación y retirada del pago existente de FIRST-01

## Evidencia comunicada por el propietario

PR #83 se fusionó mediante `064901578d31658110b41c695101fc26ef5c9877`.
Sobre el commit operativo `3b3aa318800327af7628cb98c972ede17e233bf8` el
propietario confirmó 162/162 en Node 22/24 y 8/8 en Firestore Emulator.

El POST corregido fue aceptado por Stripe Endive. Hubo un Customer, una sesión
Checkout completa y pagada, una factura, un Invoice Payment, un intent y un
cargo satisfactorio de 9900 unidades menores MXN. Cero suscripciones, schedules,
reembolsos, disputas, Test Clocks y tarjetas guardadas. Cuenta, Customer y
binding originales coincidieron. Dos recuperaciones del pago produjeron
recibos privados. La aceptación se detuvo en validación porque el Customer
incorporó un email durante Checkout. No se registra aquí su valor.

El propietario verificó el emulador operativo `demo-aldante-first01` en
`127.0.0.1:8080`, con prefijo `aldanteLiveV1_`. Conserva run abierto,
control, aceptación privada, miembro, compra pagada y período registrado.
La reserva pendiente y el veto están ausentes. Las marcas acreditadas del
período son `fromMs=1798485276000`, `untilMs=1801163676000` y
`paidAt=1798487647000`. El respaldo lógico privado pasó doble lectura e
integridad SHA-256. Su restauración sigue sin ensayar. La firma de aceptación
venció y el nuevo flujo exige comprobar que no se consumió.

Codex no leyó datos privados, no inspeccionó Stripe ni usó el emulador
operativo del propietario. Live sigue cerrado y FIN-02 y REN-01 retirados.

## Qué conserva la continuación

El diagnóstico de preparación sigue exigiendo Customer sin email. Después
del pago se permite el contacto añadido y, si existe un email en ambos
objetos, se comprueba su coherencia. El email no identifica la cuenta. Las
lecturas verifican IDs y objetos financieros exactos, importe, moneda,
Sandbox, términos, ausencia de tarjeta guardada y las condiciones de
inventario. Se omiten los datos de contacto de los recibos y diagnósticos.

La continuación reconstruye para verificación el plan operativo con el
commit de PR #83, sin reescribirlo, y coteja su huella
`0793c420e699c91b3885afdfd3860d49ca4564c256c1defbfc273fc5e196e3e9`
y la del plan anterior
`11668899045bbed83c28487b2df41300db535cd721490d00c57201473c012e2a`.
Conserva los archivos, controles, fechas y autoridad privada originales.
Una huella de continuación liga ambos planes, el nuevo commit y la firma
vencida exacta. La firma nueva autoriza una única fase local. El ejecutor
solo dispone de un adaptador Stripe de lectura para estas fases. El pago
solo debe haber sido oportuno al ocurrir. Checkout puede estar vencido.

En aceptación, coteja el pago remoto con el período local y consulta
membresía con el servicio auténtico antes y después del veto. La aceptación,
su recibo y el veto se guardan en la misma transacción. El período queda
intacto. Si se pierde la salida de una fase comprometida, volver a ejecutar
con su firma original permite recuperar el recibo, sin consumir una firma
nueva ni cambiar la hora de observación.

## Cloud Shell · continuar el ensayo existente

Desde la raíz del checkout limpio de PR #84, con su commit exacto y Node
22.23.5, mantener activo el **emulador original**. No regenerar manifiesto,
plan ni aprobación de PR #83. La carpeta privada debe conservar sus archivos
originales, incluido `repair-stage.accept.approval.local.json`. Si esta
firma se guardó en una copia privada, identificar y conservar el archivo
original íntegro antes de continuar. Si la huella o el estado no coinciden,
detenerse. No recrear el período, el Customer ni la sesión.

```sh
private="$HOME/aldante-first01-private"
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
unset GOOGLE_APPLICATION_CREDENTIALS FIREBASE_CONFIG GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT GCP_PROJECT
node scripts/aldante-first01.cjs continue-plan "$private"
```

Aprobar la huella exacta mostrada y asignarla a `continuation_hash`.
Para constatar que la firma vencida sigue sin consumo, sin clave Stripe:

```sh
continuation_hash=HUELLA_COMPLETA_APROBADA
node scripts/aldante-first01.cjs continue-check "$private" "$continuation_hash"
```

Se espera `previous-acceptance-unconsumed`. La firma de aceptación repite
esa comprobación antes de emitir la nueva autorización, archiva los bytes
vencidos en un archivo distinto y conserva el original. Las fases también
la vuelven a verificar dentro de Firestore. Tras autorización del
propietario para la fase, usar en Bash:

```sh
first01_stage() (
  set -e
  step="$1"
  node scripts/aldante-first01.cjs sign "$private" "$continuation_hash" "$step"
  read -rs -p 'Clave restringida de inventario: ' first_read </dev/tty
  printf '\n'
  printf '%s\n' "$first_read" |
    node scripts/aldante-first01.cjs "$step" "$private" "$continuation_hash"
  unset first_read
)
first01_stage continue-accept
```

Usar solo la clave de inventario, con lecturas de Payment Methods. No usar
credenciales de Checkout ni `set -x`. Esperar `first01-accepted`, recibo
privado, vigencia idéntica y ningún efecto financiero. Si la salida se
perdió, no usar el helper para firmar de nuevo. Introducir la clave por stdin
y ejecutar directamente la misma fase con la firma conservada. En caso de
estado ambiguo preservar los registros y revisar el diagnóstico sanitizado.

## Observación y retirada independientes

1. Después de aceptar y obtener autorización separada, ejecutar
   `first01_stage observe-start`. El recibo conserva `paidAt` y
   `startedAt` por separado. La aceptación no inicia la observación.
2. Dejar transcurrir **24 horas reales** desde `startedAt`. Mantener los
   recursos protegidos. Ejecutar `first01_stage observe-finish` solo después
   de autorización separada y del intervalo completo. Se verifica de nuevo
   el cargo, la cadena de pago, el inventario y la única vigencia local.
   Movimientos adicionales, tarjetas, períodos distintos o membresía
   ambigua detienen la fase. No ajustar el reloj para superar el intervalo.
3. Tras `observation-completed` y autorización independiente, ejecutar
   `first01_stage retire`. Verifica de nuevo el inventario y cierra solo
   controles del emulador. La retirada externa de credenciales temporales
   se autoriza y realiza por separado en Dashboard. Conservar Customer,
   recibos, factura, período y respaldo. No borrar ni expirar recursos que
   ya acreditan el pago. No declarar retirada externa por el cierre local.

## Retorno para ensayos futuros

[La página estática de regreso](../commercial/first01-return/index.html)
es autónoma y funciona para salida o regreso. No interpreta query strings
como prueba financiera, no solicita tokens y no realiza lecturas o
escrituras. Montarla en una ruta HTTPS propia del sitio del ensayo únicamente
tras una futura autorización de publicación. Después fijar esa ruta como
`success_url` y `cancel_url` en la configuración de un ensayo nuevo y
aprobado. FIRST-01 ya pagado conserva su URL y evidencias originales.

## Regresión de emulador

Con la configuración de [regresión loopback](COMMERCIAL_ALDANTE_LIVE_CANDIDATE.md#cierre-técnico-y-aceptación-local)
y el proyecto ficticio `demo-aldante-live`, en un emulador de regresión
separado del operativo, se esperan 9/9:

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
  node --test tests/emulator/aldante-live-firestore.test.cjs
```

Usar otro proceso o turno sin compartir el estado del emulador operativo.
El nuevo caso emplea un reloj simulado y un proveedor sin capacidad de
escritura, y no acredita 24 horas de observación reales.
