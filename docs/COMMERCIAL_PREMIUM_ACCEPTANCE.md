# Ensayo Premium y aceptación puntual del Planner · issue44

Preparado desde `ed1a551884d861e0e015d20a0b7ae61255995144` (PR43 fusionada).
**Ninguna operación real se ejecutó durante esta entrega.** Requiere revisión,
merge y autorización independiente por fase. El Planner publicado sigue local;
backend/cliente habituales cerrados. No incorpora historial v2 ni pagos.

**Prerrequisito de seguridad posterior:** el propietario aprobó3/3 emuladores
sobre9dcd1bf (Node24.22.1, demo-fullhouse-remote, salida0) y el plan preliminar,
sin iniciar la ventana. Después aparecieron avisos de dependencias. La
[revisión selectiva y actualización cerrada](COMMERCIAL_DEPENDENCY_REVIEW.md)
parchea los locks y mantiene la identidad00005 histórica. **Deploy/rollback
Premium quedan bloqueados** hasta aprobar/verificar y fijar una base cerrada
corregida. Los comandos de activación de esta guía no se ejecutan todavía;
inventario/plan/release deberán regenerarse tras ese handoff. No sustituir hashes.

## Alcance y base conservada

Reutiliza Planner v1, `plannerPort`, `RemoteSession`, `DurableWorkStore`,
`DraftCheckpoints`, política de medios/entitlements, CAS y recibos existentes.
`premium-trial-ops.cjs` es un procedimiento dirigido desde el cierre PR43;
no utiliza las precondiciones PR41 del runner histórico.

| Base observada por el propietario en PR43 | Identidad que exige el preflight |
| --- | --- |
| Código cerrado | `1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af` |
| Revisión | `remotev1-00005-wag` |
| Build | `aadeaa64-196a-42e4-82e1-bc3c72a2919d` |
| Digest | `sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612` |
| Controles cerrados | trial `2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f` |

Se conservan cabezas, revisiones, objetos, cuotas, recibos, fuentes locales y
derechos ajenos. Los archivos `remote-staging/*`, `remote/*`, reglas, IAM,
Hosting/workflows y `app.tsx`/`app.js` no cambian. Solo el artefacto optativo
acepta fotos: **una imagen sintética fija desde el botón del Planner**, sin selector
de archivos personales. La UI habilitada para el slot Premium no acredita derecho:
el servidor lo comprueba, también dentro de la transacción final.

## Límites y capacidad antes de aprobar

- Dos UID existentes en allowlist, una ventana de dos horas. Una tercera cuenta
  ficticia verificada, creada solo por el propietario bajo autorización posterior,
  queda **fuera** de la allowlist, sin grant ni documento de acceso. Solo una
  lectura negativa con Auth/App Check real; no abre diario ni Planner.
- Un único grant del contrato existente: `staging-owner`, Premium, revisión = trial
  nuevo, para `premiumSlot`, máximo **una hora** desde `createdAtMs`, dentro del
  ensayo. Completar la foto antes de esa hora; no se prolonga automáticamente. No revive revocados ni sobrescribe derechos existentes/ajenos. Al
  finalizar se revoca explícitamente; no se borran imágenes ni uso.
- Por UID: 24 operaciones acumuladas y diarias, **64 MiB de reserva acumulada**,
  60 RPC/minuto, 240 RPC/día, 8 MiB de descarga/día. Min0/max1/concurrency1,
  Node22, 512 MiB y timeout60 conservados. No se elevan ni reinician límites.
- Subperfil más pequeño: respaldo64KiB, imagen data-URL4KiB, máximo16 referencias.
  El original PNG es minúsculo; el Planner lo procesa. Se compara la huella de los
  **bytes procesados y almacenados**, no se promete igualdad con el PNG original.
- Preflight lee once documentos de controles/cabezas/entitlements/inventario de
  medios/revisiones actuales. Exige cabezas textuales de hasta32KiB e inventario
  completo, ambos derechos ausentes. No descarga imágenes ni importa datos.
- Reserva conservadora de aceptación: `restoreSlot` necesita cinco operaciones,
  `premiumSlot` cuatro, y cada slot no Premium una negativa Free adicional.
  Restaurar reserva17MiB según contrato existente; las demás operaciones se
  presupuestan a128KiB cada una. Cada cuenta necesita además80 RPC y2MiB de descarga disponibles ese día;
  también se comprueba el saldo diario de operaciones.
  Si se usa B para restore y A para Premium: A4 operaciones/512KiB;
  B6 operaciones/17MiB+640KiB. La lectura real decide si cabe; no es capacidad
  concedida nueva. Reintentar el mismo ID no duplica reserva; negativas nuevas
  pueden consumirla. Evitar guardados extra fuera de la tabla.

`canStart:false` impide crear el plan final. Informar `issues` y `capacity`, sin
UID. Primero considerar intercambiar **explícitamente** los slots en configuración
y repetir solo el inventario autorizado. Si ninguna asignación cabe, detener:
proponer reducir el corpus/alcance bajo consentimiento separado, o un ensayo
posterior independiente. No borrar historia, aumentar64MiB ni resetear cuotas.

## Preparación local y autorizaciones

Primero ejecutar emuladores en Cloud Shell; esta entrega no los da por aprobados:

```sh
nvm use 24
npm ci
npm run test:premium-trial:emulator
```

Backend y runners operativos requieren Node22.23.5; instalar dependencias backend
con esa versión (`npm ci --prefix remote --engine-strict`). Compilar página con
Node24.22.1. No ejecutar `firebase init`, crear servicios ni modificar IAM.

Antes de fijar las dos horas: autorizar personalmente la tercera cuenta ficticia,
su verificación de correo y el ensayo de credenciales. No concederle roles,
entitlements, `stagingAccess` ni acceso a datos. Conservar las otras dos cuentas.
No compartir contraseñas, tokens, UID o paquetes privados en Git/chat.

Crear **localmente** `staging/premium-trial.local.json` (ignorado):

```json
{
  "version": 1,
  "trialId": "UUID-v4-nuevo",
  "createdAtMs": 0,
  "expiresAtMs": 7200000,
  "uids": ["UID_A_EXISTENTE", "UID_B_EXISTENTE"],
  "premiumSlot": "A",
  "restoreSlot": "B",
  "thirdUid": "UID_TERCERO_FICTICIO_VERIFICADO"
}
```

Sustituir timestamps por ahora y ahora+7200000. No cambiar A/B de orden respecto
de PR43; elegir roles según capacidad. No reutilizar un trial anterior. Este
ejemplo con valores sin sustituir **no es ejecutable**.

1. **Plan offline de inventario**, sin red ni credenciales:

   ```sh
   npm run plan:premium-trial
   ```

   Sin configuración solo explica requisitos. Con ella muestra `inventoryHash`.
   Revisar destino/cierre y autorizar únicamente esta lectura (Node22/gcloud592):

   ```sh
   FULLHOUSE_AUTHORIZE_PREMIUM_TRIAL=fullhouse-staging:inventory \
   FULLHOUSE_APPROVED_PREMIUM_INVENTORY=HASH_COMPLETO_REVISADO \
   node scripts/premium-trial-ops.cjs --inventory
   ```

   Comprueba los siete controles oficiales ya reutilizados, **no una nueva
   auditoría IAM/infraestructura**. Si capacidad/base son verificables conserva
   `staging/premium-inventory.local.json` privado; no sobrescribe uno anterior.
   Si caduca o cambia el código/config, archivar ese archivo local bajo revisión
   explícita, repetir inventario y volver a aprobar; no borrar datos del servicio.

2. En los siguientes15min, generar/revisar el **plan final**:

   ```sh
   npm run plan:premium-trial
   nvm use 24
   npm run build:premium-trial
   ```

   Conservar `planHash`, `releaseHash`, `trialId`, caducidad y capacidad. El plan
   vincula la huella del estado inspeccionado, los roles y hash del tercer UID.
   No usar hashes sintéticos de tests. Artefactos diferentes se conservan y
   bloquean; no reconstruir sobre una release ya aprobada. Las rutas son
   `dist-premium-trial-release/` (privado) y `dist-premium-trial-page/` (público).

3. Cada acción restante usa **su propia autorización**, Node22:

   ```sh
   FULLHOUSE_AUTHORIZE_PREMIUM_TRIAL=fullhouse-staging:transition \
   FULLHOUSE_APPROVED_PREMIUM_PLAN=HASH_COMPLETO_PLAN_FINAL \
   node scripts/premium-trial-ops.cjs --transition
   ```

   Cambiar ambos `transition` únicamente por la acción autorizada en esta tabla.
   No ejecutar toda la tabla como bloque. Sin hash/acción/versión exactos no
   obtiene credenciales ni hace red.

| Orden / acción | Efecto y autorización adicional |
| --- | --- |
| `transition` | Relee estado/capacidad dentro de TX, compara huella/frescura; cambia solo trial/vigencia, controles todavía cerrados |
| `deploy` | Solo controles cerrados y release00005 exacta; añadir `FULLHOUSE_APPROVED_PREMIUM_RELEASE=RELEASE_HASH_FINAL`; builder/runtime/repositorio/bucket dedicados, sin IAM ni reintentos |
| `inspect` | Lectura de los siete controles de **esta** release; guardar JSON seguro satisfactorio |
| `grant` | Único derecho temporal propio; solo con controles cerrados y release verificada; hacer después de deploy/inspect y antes de abrir |
| Hosting temporal | Autorización aparte, comandos siguientes; no abre controles |
| `open-read` | A puede leer, B todavía no; comprobar rápido sin intentar guardar |
| `open-write` | Ambas cuentas habilitadas para la tabla de aceptación, dentro de la ventana |
| `revoke` | Tras foto/aislamiento: revoca exclusivamente el grant exacto de este trial, sin borrado; no requiere función sana |
| `pause`, luego `close` | Cada fase independiente y después su prueba UI; disponibles tras caducidad, sin depender de contenedor sano |
| `rollback` | Solo cerrado y grant revocado/ausente; añadir `FULLHOUSE_APPROVED_PREMIUM_RELEASE=1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`; no elimina datos |
| `verify-closed` | Siete comprobaciones del código cerrado; conservar **nuevos** revisión/build/digest, no esperar00005 |

El operador reutiliza su sesión personal gcloud y permisos existentes; no hay
impersonación, ADC alternativo ni clavesJSON. Un error de deploy puede haber
publicado: detener e inspeccionar, nunca redeploy/rollback automático. Un resultado
incierto al conceder/revocar requiere inspección dirigida; no tocar derechos ajenos.

**Hosting, solo después de autorización específica**, Node24 y configuración Web
pública existente (no emuladores):

```sh
npm run build:staging
cp -R dist-premium-trial-page dist-staging/premium-trial
npx firebase deploy --project fullhouse-staging --config firebase.staging.json --only hosting
```

Abrir `https://fullhouse-staging.web.app/premium-trial/`. Introducir hash del plan,
JSON oficial completo de `deploy`/`inspect` con siete controles aprobados y clave
pública Enterprise existente; marcar consentimiento. Auth permanece en memoria,
sin debug; volver a preparar/acceder después de cada recarga. La página normal no
importa este módulo. Sin configuración local no hay conexión automática.

## Un único recorrido manual, con resultado automático

Perfiles separados: P=cuenta `premiumSlot`; T=`restoreSlot`; P2=otro navegador o
perfil **de P**; X=tercera cuenta. Si P=T, completar primero restore/recuperación
textual y luego foto. Usar nombres sintéticos nuevos; no importar respaldos, editar
metas anteriores ni eliminar información. Esperar **Confirmado** entre guardados.
Los botones numerados están arriba del iframe, en «Ensayo guiado».

Cada paso muestra resultado y una entrada del informe. Si dice DETENIDO, no
repetir a ciegas. Exportar el informe seguro del perfil y conservar privadamente
el candidato si lo hay. `partial/armed` no son verificados. Los botones que crean
revisiones piden consentimiento con el modal del Planner; cerrar formularios sin
enviar solo después de proteger/exportar su borrador.

| Prueba / acción exacta | Dónde mirar / resultado esperado | Qué comunicar |
| --- | --- | --- |
| T: botón1 referencia textual; crear **una meta sintética nueva** y Guardar; botón2; botón3 y confirmar | Panel Confirmado; `restore-exact.verified`, `sameHash:true`; restaura como ID nuevo y comprueba por API que la posterior sigue intacta | Informe de T, referencias `text/later` y caso `restore-exact`; no copiar contenido |
| T: botón4, crear meta sintética y Guardar; esperar Error + copia durable; recargar, preparar y entrar con T; botón6 | Mismo candidato; `recovery-before-send` con ID/base/hash iguales y recibo final. Se cortó **antes de enviar save**, no demuestra commit previo | Informe T y, ante fallo, paquete privado (no publicarlo) |
| T: botón5; crear otra meta sintética y Guardar; esperar Error + durable; recargar/preparar/T; botón6 | `recovery-post-commit` con mismo ID/base/hash, recibo leído antes de retry, `serverCommitVerified:true`, `noSecondSave:true` | Informe T. **Descarte deliberado tras commit verificado**, no fallo accidental real de red |
| P: Calendario → Nuevo evento, título sintético; desmarcar «Ocurre durante todo el día», fecha **hoy**, Guardar evento; Mi día → «Adjuntar imagen sintética del ensayo» | Esperar `photo-candidate`, Confirmado; botón7 verifica lectura real del servidor y huellas | Exportar informe P con referencia segura de foto; no el respaldo/foto |
| P2: preparar/entrar con P, importar el informe seguro P en el selector del ensayo; botón7 | `photo-read.verified`, misma `decodedHash` (bytes de imagen procesada) y `photoHash` (dataURL) | Informe P2; comparación automática, no apreciación visual |
| Cuenta no Premium: importar referencia P; botón8, luego botón9 y confirmar | `photo-isolation`: not-found del servidor y foto ausente en respaldo propio. `new-photo-denied`: permission-denied real, cabeza intacta, recibo inexistente, candidato durable | Informe de la cuenta Gratis |
| Tras cada negativa con candidato | Exportar paquete pendiente **privadamente**; «Usar versión del servidor» → «Cargar versión» | Copia archivada conservada; Confirmado, sin borrar el candidato ni sobrescribir nube. Hacer esto antes de la siguiente escritura |
| Operador: autorizar `revoke`; P: botón9 | Nueva vinculación de imagen denegada por servidor, sin nueva revisión; archivar candidato como arriba | Salida de revoke e informe P; nunca borrar foto anterior |
| P: botón10 y confirmar | `downgraded-text.verified`: texto nuevo confirmado y **misma foto** leída/verificada en esa nueva revisión; lectura/exportación de revisiones antiguas sigue permitida | Informe P; la expiración también está cubierta localmente, no se afirma ensayada en real por revocación |
| X: entrar con cuenta verificada; botón «Tercer UID: una lectura negativa al servidor» | El Planner permanece bloqueado; descarga informe `outside-allowlist`, permission-denied **recibido del backend**, con Auth/App Check válido. No se crea almacén ni grant | Archivo seguro outside. Una tentativa por pestaña; ante incertidumbre detener, no reiniciar para repetir |
| Operador: `pause`; T: botón11 y confirmar | Lectura funciona; guardado unavailable, cabeza sin cambio/recibo nulo y candidato durable; `pause-denied.verified` | Salida pause e informe T; no equivale a solo observar controles |
| Operador: `close`; T: botón12, sin recargar | Read e inspect permission-denied explícitos; `closed-denied.verified` | Salida close e informe T final. Exportar también candidato privado antes de retirar página |

No hace falta copiar decenas de mensajes: comunicar **plan/trial, informes seguros
P/P2/T/X y salidas de revoke/pause/close/rollback/verify-closed**. No incluir UID,
correo, tokens, contraseñas, texto de notas, respaldos ni imágenes. Revisar los
informes antes de publicarlos. Son observaciones cliente sin firma: no autorizan
operaciones ni reemplazan la evidencia de ejecución del propietario.

Los reportes propios se guardan por UID/proyecto/trial en `drafts` existente; el
puntero de la pestaña está en sessionStorage y sobrevive a **recarga**, no se promete
recuperar automáticamente ese reporte al cerrar la pestaña. Exportarlo al terminar
cada bloque. Candidatos/originales usan IndexedDB con confirmación de TX, mismos
IDs/base/hash; no se adoptan diarios PR41/43. Sobreviven cierre ordinario si el
navegador conserva el origen/perfil; expulsión, borrado o modo privado pueden
perderlos. Los últimos teclados o TX sin completar no están garantizados. No se
guarda ni registra credencial en los reportes o diarios.

## Cierre y costes

No esperar la expiración como sustituto del cierre: exportar, revocar, pausar,
comprobar UI, cerrar, comprobar UI, rollback y verify-closed según tabla. Si una
fase falla, conservar todo y reportar el punto; pausa/cierre/revoke no exigen
función sana. Rollback no elimina trial/datos/uso y exige release conocida. Si el
estado remoto cambió de forma inesperada, detenerse sin sustituirlo.

Con autorización Hosting independiente, reconstruir/publicar solo Staging normal
(`npm run build:staging` y el deploy Hosting anterior, **sin cp**). Verificar13
archivos y ausencia de `premium-trial/`. Comprobar retirada:

```sh
curl -fsS https://fullhouse-staging.web.app/ -o /tmp/fullhouse-normal.html
curl -fsS https://fullhouse-staging.web.app/premium-trial/ -o /tmp/fullhouse-retired.html
cmp /tmp/fullhouse-normal.html /tmp/fullhouse-retired.html
```

Retirar variables temporales del shell, sin eliminar cuentas/grants ajenos/datos.
Conservar reportes/candidatos privadamente y la nueva identidad cerrada.

No se crean recursos: coste potencial de **dos builds** (ensayo/reversión), imágenes
Artifact Registry retenidas, Cloud Run/invocaciones/logs, cientos de lecturas/TX,
instantáneas inmutables de KiB, una foto pequeña, Hosting y Enterprise. La reserva
17MiB del restore es admisión conservadora, no una medición de transferencia.
No se certifica coste cero ni un total USD: Build/AR pueden dominar, y las alertas
del presupuesto aprobado (~100MXN) no limitan gasto. Revisar gasto existente en
Console antes de autorizar; este ensayo no amplía ese presupuesto.

## Evidencia de esta entrega y pendientes

Ejecutadas por Codex, **locales/sintéticas**:

- Node24.22.1 y Node22.23.5: **14/14** pruebas nuevas en cada versión; puertos
  simulados/fake-indexeddb, grants, límites, deriva/CAS, aislamiento, transacción,
  cierre, hash/restore, recepción incierta, scopes y builds/desconexión habitual.
- **59/59** regresiones focalizadas de Planner conectado, cliente, durabilidad y
  medios. No se repiten auditorías ni suites históricas completas.
- Chromium156, cuatro perfiles,1280/390px: Planner real, foto sintética, otra
  sesión/huella, restaura exacto, dos recargas/recibo, Free/revoke/tercer UID,
  pausa/cierre, informe seguro, originales locales, foco teclado; cero erroresJS.
  SDK/tráfico interceptados, IDB nativa; **no Firebase real ni teléfono físico**.
- `npm run check`, `npm run check:remote-client`, plan sin red y builds habitual/
  optativo verificados. App/JS sincronizados y bytes públicos sin cambios.
- Codex: descarga del JAR Firestore1.22.0 falló, sin fallback real.
  **Propietario:**3/3 emuladores aprobados sobre9dcd1bf, Node24.22.1,
  Auth/Firestore/Storage demo, cero fallos y salida0; plan offline correcto.
  No se ha iniciado la ventana. Esta evidencia no se atribuye a Codex ni se
  extrapola a los locks nuevos: su repetición focalizada sigue pendiente en Cloud
  Shell, `npm run test:premium-trial:emulator` (Node24); Codex volvió a quedar
  bloqueado por la descarga al verificar los cambios de dependencias.

Firefox/WebKit/dispositivos físicos no probados. La evidencia real histórica
PR41/43 se conserva en sus guías; **Premium positivo real, tercer UID real, restore
exacto/acuse y rechazos UI reales de este ensayo siguen pendientes** hasta su
ejecución autorizada. No se extrapolan pruebas simuladas.

Antes de beta: seguimiento de **13 entradas moderadas de tooling** tras la
revisión selectiva (el informe inicial era16), privacidad,
cuotas/abuso comerciales, retención/borrado, suscripciones y soporte. BUG05 y los
seis TODO históricos siguen abiertos; no se declara activación comercial ni 4C.
