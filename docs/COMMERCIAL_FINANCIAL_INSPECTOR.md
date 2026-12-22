# Aldante · corrección del inspector financiero y lectura de la release guardada

Base autorizada `f9831804d73058841705188fea27c3400b66c3a0`.
Cambio exclusivo de inspección. **Sin cambios remotos ni autorización de apertura.**

## Cierre operativo definitivo · evidencia del propietario

Este cierre sustituye el estado mixto descrito más abajo.

- `remoteV1` restaurada y verificada 7/7. `billingV1` y `billingWebhookV1` restauradas
  contra `fbbed741bce5d1fcb76f4e801bc570d6f1591ceb40dc1c2c1fa9badc7cd7812f`,
  con 7/7 por función antes de retirar IAM temporal.
- Hosting normal restaurado a la versión `9f170017fb4c6e36`, recibo
  `1797962493453000`, con 13/13 archivos verificados.
- Stripe Sandbox sin pagos ni suscripciones observados, cero sesiones Checkout
  abiertas, webhook deshabilitado y claves USER y RECONCILE revocadas.
- Tres versiones de Secret Manager deshabilitadas. Se retiraron tres asignaciones
  sobre secretos y tres asignaciones de roles de proyecto. Se conservaron secretos,
  cuentas de servicio, roles y registros Firestore durante el cierre.

El ciclo real de suscripción y pago quedó pendiente. El propietario ejecutó y
comunicó estas verificaciones. Para otro ensayo, consultar el [procedimiento de
preparación](COMMERCIAL_FINANCIAL_NEXT_TRIAL.md).

## Estado mixto transitorio · evidencia histórica del propietario

Esta actualización sustituye el supuesto operativo de que ambas Functions siguen
en la misma release de ensayo. Conserva la evidencia anterior más abajo.

- Checkout operativo original en `f9831804d73058841705188fea27c3400b66c3a0`, proyecto
  `fullhouse-staging`. Controles financieros, ambos accesos FIN y controles de datos
  cerrados. No se reutiliza como vigente la huella histórica `d97ab5...`.
- `remoteV1` restaurada y verificada 7/7, revisión `remotev1-00016-gap`. No se repite
  su inspección ni se cambia su código o configuración.
- `billingV1` desplegada con la variante cerrada, revisión `billingv1-00002-soz`.
  El diagnóstico independiente comunicado confirmó secretos desmontados, entorno
  coincidente salvo `LOG_EXECUTION_ID="true"` y `container-build-map` ligado al build
  correcto. **No se presenta ese diagnóstico como un nuevo 7/7 del lector**.
- `billingWebhookV1` conserva el despliegue original; su recuperación sigue pendiente,
  con revisión/autorización propias. Una lectura satisfactoria del despliegue anterior
  no significa que esté recuperada con la variante cerrada.

Son observaciones y operaciones del propietario; Codex no las consultó ni ejecutó.
No se abren datos, gestión, webhook, Checkout o admisiones con esta entrega.

## Selección explícita de plan y función · lector actualizado

Solo se admiten estos dos pares **exactos** de hashes, con sus bytes completos,
commit base y variante originales:

| Plan guardado | planHash | releaseHash | Variante |
| --- | --- | --- | --- |
| Ensayo original | `e80e8acfc67ef5892760433882d430fdcefb428ce93909e79d30e02b6ac536da` | `6ae86475729de91b6c60e5f0d3ed82e840547e40e76ee749e8a208ea67b5c3f9` | `trial` |
| Recuperación cerrada | `064525957643e005a67dab4dee6171ff0cc19d008d73f4ce6f37de0d8a398065` | `fbbed741bce5d1fcb76f4e801bc570d6f1591ceb40dc1c2c1fa9badc7cd7812f` | `closed` |

`--function billingV1` o `--function billingWebhookV1` limita la lectura a la función
indicada y liga esa selección a su **propio toolHash y consentimiento**. No selecciona
un plan según el resultado remoto, no busca rutas y no prueba planes alternativos
si falla. Se valida el archivo guardado **antes** de obtener credenciales.

Durante el estado mixto se preparaba billingV1 con el plan cerrado y el webhook con
el original. Tras el cierre confirmado por el propietario, cualquier futura
inspección de ese despliegue cerrado usaría el plan cerrado para ambas funciones.
El ejemplo de abajo reproduce la selección del estado mixto histórico.
El modo anterior sin `--function` comprueba ambos contra **un único plan**; sigue
disponible para estados homogéneos y no sirve para aprobar este estado mixto.

La validación vuelve a calcular el hash canónico del plan y la release, fija el
commit base, verifica fechas/ventana sin modificarlas y conserva el delta exclusivo
de fuentes (observador corregido + lector añadido). La variante cerrada debe mantener
servicios/cliente deshabilitados, cero UID habilitados, cero versiones montadas y
`--clear-secrets` en ambas definiciones. No hay opción CLI para aportar otros anclajes.

El observador original corregido permanece **intacto**: cada función debe superar
sus siete controles de Function/build, runtime/secretos, revisión/tráfico, capacidad/
entorno, ZIP, imagen/procedencia e IAM. Un hash impreso o una etiqueta de release
coincidente nunca reemplazan esas comprobaciones. Se rechazan ZIP de otra variante,
secretos todavía montados en la cerrada, identidades cruzadas, anotación de otro
contenedor/build, imagen o IAM distintos y resultados parciales. El resumen también
exige que `result.releaseHash` coincida con el plan validado; muestra `releaseMatches`
y los siete estados, sin imprimir valores de entorno, secretos, UID ni datos legales.

### Preparación exclusivamente local del propietario

Conservar `~/fullhouse` y todos sus planes/archivos originales. Tras revisar esta
actualización, usar una carpeta nueva para el lector, sin modificar el checkout
operativo. El clon solo accede a GitHub; los `--plan` posteriores no usan red:

```sh
git clone --branch fix/financial-staging-inspector-environment --single-branch https://github.com/CheTryono/fullhouse.git ~/aldante-financial-readback-mixed
cd ~/aldante-financial-readback-mixed
git status --short
git rev-parse HEAD
nvm use 22.23.5
read -r -p 'Ruta absoluta del plan cerrado conservado: ' ALDANTE_CLOSED_PLAN
read -r -p 'Ruta absoluta del plan original del ensayo: ' ALDANTE_TRIAL_PLAN
node scripts/inspect-financial-staging-release.cjs --plan --saved-plan "$ALDANTE_CLOSED_PLAN" --function billingV1
node scripts/inspect-financial-staging-release.cjs --plan --saved-plan "$ALDANTE_TRIAL_PLAN" --function billingWebhookV1
```

Comprobar HEAD contra el commit final revisado de esta PR y árbol limpio. No instalar
dependencias nuevas, mover/editar planes ni leer otras configuraciones. Si la carpeta
ya existe, conservarla; no sustituirla ni sobreescribir evidencias para repetir.
Cada salida debe indicar `PLAN_ONLY_NO_NETWORK`, `network:false`, `writes:false`, una
sola función, la variante/hash correspondiente y un `toolHash` completo distinto.
Esto prepara **dos autorizaciones de lectura separadas**, no crea un plan financiero,
UUID, cuenta, fecha o ventana. No se confirma el estado remoto en esta fase.

Una lectura real posterior requerirá consentimiento independiente del propietario
para la función y el toolHash completos. No se ejecuta como parte de esta entrega.
La sintaxis futura, únicamente después de esas autorizaciones, es:

```sh
ALDANTE_AUTHORIZE_FINANCIAL_READBACK=fullhouse-staging \
ALDANTE_APPROVED_FINANCIAL_READBACK=TOOL_HASH_CERRADO_BILLINGV1_COMPLETO_APROBADO \
node scripts/inspect-financial-staging-release.cjs --run --saved-plan "$ALDANTE_CLOSED_PLAN" --function billingV1

ALDANTE_AUTHORIZE_FINANCIAL_READBACK=fullhouse-staging \
ALDANTE_APPROVED_FINANCIAL_READBACK=TOOL_HASH_ORIGINAL_WEBHOOK_COMPLETO_APROBADO \
node scripts/inspect-financial-staging-release.cjs --run --saved-plan "$ALDANTE_TRIAL_PLAN" --function billingWebhookV1
```

Reutiliza la sesión existente y las guardas Node22/perfil Staging/SDK592, entorno
sin emuladores/depuración/credenciales de archivo, árbol limpio, GET únicamente.
No necesita nuevos permisos o credenciales. Siete GET nominales por función,
incluido un ZIP aprobado; lectura/descarga puede tener costes del proveedor.
Errores 403 u otros desconocidos no prueban ausencia. Se puede leer después de
vencer, sin ampliar la ventana. Cada salida es independiente: siete controles
verificados y `releaseMatches:true` para su función; no autoriza ninguna mutación.

### Hashes y efecto sobre PR69

El descriptor de lectura pasa a versión 2 y liga función(es), variante, plan/release
guardados y todas las fuentes actuales. Cambia el hash del lector y el `toolHash`,
incluso para el modo histórico de ambas funciones. **Ningún consentimiento anterior
se transfiere.** No cambian planHash, releaseHash, archivos guardados, bytes desplegados,
IDs, fechas, recibos, consentimientos legales ni precondiciones de servicios existentes.
No regenerar planes desde el lector actualizado para intentar hacerlos coincidir.

El observador conserva SHA-256
`4427c69ac77f1c1e1125a0a41d0d2e71f54994f36a3e9aee2ae0f05d887cef75`.
Lector actualizado:
`135c54eae998d63339e2aa9344ddaa18bbc1ec421ec432bf2ff43bba9538cd66`.

PR69 permanece en borrador con su rama/commit
`49e445f2ea6fa61b0047adcde00763f3ef4b5aaa`, sin cambios. Su administrador fija el lector
histórico SHA-256 `b5cf0113366c7eca1c91232d122a59f47ac8abf1f9a7d37dc771ab3bb8c4775a`.
**No es compatible automáticamente con este lector nuevo**: incorporar el cambio
haría fallar aquel anclaje hasta otra revisión explícita. No se actualiza el pin ni
sus autorizaciones. Tampoco serviría abrir con el plan original cuando billingV1
ya ejecuta otra variante. La actualización de PR68 no autoriza gestión o Checkout.

### Resultados de esta actualización

Codex: **32/32 Node24.22.1 y mismos32/32 Node22.23.5**, cero fallos/cancelaciones/
omisiones/TODO: once casos del lector (seis nuevos) y21 regresiones financieras/de
inspección. Simulaciones de GET oficiales y ZIP sintéticos; no Firebase/Stripe reales
ni emuladores. Estados mixto/homogéneo cerrado, planes cruzados o alterados, anclajes
arbitrarios, secretos/ZIP/roles/imagen/IAM contradictorios, fuente modificada y lectura
parcial bloqueados. Hash antiguo o selección hermana no obtiene token. Se conservan
los resultados históricos70/70 y BUG05/seis TODO, sin repetir la suite compartida44.

El primer negativo de rol detectó una colisión en el arnés: ambas funciones usaban
el mismo identificador sintético de build y un GET sobrescribía al otro. Se separaron
los builds ficticios; el observador y sus comparaciones no se modificaron.

```sh
node --test tests/financial-readback.test.cjs tests/financial-inspector.test.cjs tests/financial-staging.test.cjs
node --check scripts/inspect-financial-staging-release.cjs
```

No se repiten navegador, auditorías o ensayos intactos. No se accede a planes o
configuraciones privadas reales. Sin deploy, Stripe/Firebase/IAM, recuperaciones,
aperturas o merge. La inspección real del estado mixto y la recuperación independiente
del webhook siguen pendientes de sus autorizaciones.

## Evidencia histórica anterior a la recuperación · estado sustituido

- Datos: `remotev1-00015-zay`,7/7, FIN-1/FIN-2 admitidas; seis miembros totales,
  cuatro históricos protegidos, nuevas admisiones cerradas y lectura/escritura
  habilitadas para el ensayo. Restricción desplegada por `FULLHOUSE_FINANCIAL_UIDS`.
  Estado administrativo comunicado:
  `d97ab5f61a18302032765d3c34f6dfa0c3b9bca081cb7089ab20f5890f2a064e`.
- `billingV1`/`billingWebhookV1` desplegadas; cuatro negativos HTTP reales comunicados.
  Checkout/gestión cerrados, sin pago Sandbox confirmado o autorización de dinero real.
- Plan aprobado:
  `e80e8acfc67ef5892760433882d430fdcefb428ce93909e79d30e02b6ac536da`.
  Release aprobada:
  `6ae86475729de91b6c60e5f0d3ed82e840547e40e76ee749e8a208ea67b5c3f9`.
- Fin de ventana original:23dic2026,16:40:02, hora de Mérida, México. No se cambia.
  **Expirar no cierra controles automáticamente.** El cierre conserva su procedimiento
  y consentimiento independientes; no esperar una inspección para atenderlo si procede.

Es evidencia ejecutada/comunicada por el propietario. Codex no consultó esos recursos,
cuentas, controles, archivos privados o secretos, ni certifica su estado actual.

## Causa del patrón4/7 y corrección acotada

El plan solo especifica `FIREBASE_CONFIG` en `env`. El inspector anterior comparaba
el mapa de Functions exactamente con ese mapa, y Cloud Run rechazaba el nombre
adicional desconocido. `LOG_EXECUTION_ID="true"` hacía fallar ambos controles.

La procedencia también podía fallar **por dependencia**: para aceptar la anotación
JSON `{"contenedor":"UUID"}`, `buildAnnotation` exige `jsonContextVerified:true`.
El inspector lo calcula con todas las comprobaciones anteriores. Por tanto, aun
con imagen/digest/build/fuente válidos, dos rechazos previos impiden aceptar ese
mapa. Se reprodujo4/7 con ese JSON y5/7 con un UUID simple: demuestra la dependencia,
no que cualquier fallo de procedencia sea secundario. Una imagen o anotación
contradictoria continúa bloqueada tras corregir el entorno.

Solo para las dos funciones financieras GEN2/Node22, el entorno puede conservar
su representación exacta original o incluir la cadena literal `LOG_EXECUTION_ID="true"`.
Si Functions la declara, Cloud Run debe reflejarla. También se admite en Run como
variable de plataforma aunque no se devuelva en Functions. Otros valores, tipos,
referencias indirectas, duplicados o nombres adicionales siguen rechazados.
No se añade al plan ni se modifica `p.env`; se construye una expectativa local nueva.

Las siete comprobaciones y `checks.every(...)` de procedencia/resultado final se
conservan. Secretos/versiones/proyectos/identidades, capacidad, ZIP, imagen/digest,
fuente/build, anotaciones e IAM siguen teniendo sus verificaciones originales.
El comparador compartido y las verificaciones de `remoteV1` no cambian. Su entorno
preparado ya incluye LOG_EXECUTION_ID explícitamente; no tenía esta omisión financiera.

## Evidencia sobre origen y significado de la variable

Revisión local de código oficial instalado, sin llamadas autenticadas:

- Functions Framework5.0.5, `README.md` y `build/src/options.js`: opción
  `--log-execution-id`/`LOG_EXECUTION_ID` para identificadores de ejecución en logs;
  no configura Auth, App Check o derechos. No se usa su tolerancia a mayúsculas:
  el inspector exige exactamente la cadena `true`.
- Firebase Tools15.37.0, `lib/gcp/cloudfunctionsv2.js`, `createFunction`/`updateFunction`:
  añade explícitamente `LOG_EXECUTION_ID:"true"` al entorno de servicio GEN2.
- No aparece en el plan/código financiero ni en la implementación de Functions
  examinada del SDK gcloud592.0.0 local. La ruta de despliegue del proyecto es gcloud.

Esto prueba que es un control de logging soportado, **no quién lo añadió en el
despliegue concreto**. No se afirma que Firebase CLI se usara o que gcloud lo
inyectara. La presencia real y el diagnóstico en memoria que alcanzó7/7 proceden
del informe del propietario. La nueva lectura autorizada verificará el conjunto
completo; no reconstruye la autoría histórica sin registros adicionales.

## Archivos y efecto en hashes

| Archivo | Motivo / efecto |
| --- | --- |
| `scripts/financial-staging-observe.cjs` | Única lógica de comparación corregida; cambia una fuente protegida |
| `scripts/inspect-financial-staging-release.cjs` | Runner exclusivamente de lectura contra el plan original guardado; nueva fuente protegida |
| `tests/financial-staging.test.cjs`, helper de metadata y dos módulos nuevos | Fixture compartida, originales aislados y regresiones; no parte del artefacto desplegado |
| Esta guía y CAMBIOS | Evidencia/continuidad y comandos; no cambian documentos legales |

SHA-256 del observador original:
`3e66832469d3c0ca5cff8b888e7d0038e3ccf676ea34b87d055cf9036813e638`.
Corregido:
`4427c69ac77f1c1e1125a0a41d0d2e71f54994f36a3e9aee2ae0f05d887cef75`.
Runner inicial de PR68 (`8f67645`), sustituido por la actualización anterior:
`b5cf0113366c7eca1c91232d122a59f47ac8abf1f9a7d37dc771ab3bb8c4775a`.

Medición local con **la misma configuración sintética**, antes/después: los cinco
archivos del artefacto financiero son idénticos. Cambia `sourceHashes` por esos dos
archivos; cambia el hash agregado de fuentes y cambian `releaseHash` y `planHash`
si se regenera un plan. Además, el commit forma parte de la release. Las aprobaciones
legales técnicas/publicación vinculadas a fuentes/objetivos nuevos también quedarían
obsoletas para una nueva preparación. No se calculó un plan real nuevo ni se modificó
ningún hash aprobado, configuración privada, recibo o fecha de la ventana.
Para una nueva preparación también cambiaría el agregado `financial-legal-v3.sourceHash`
y, por sus dependencias, los candidatos/manifiestos nuevos; sus aprobaciones por fuente,
objetivo o artefacto no se transfieren automáticamente. Los valores reales nuevos no
pueden calcularse sin la configuración privada: no se inventan ni se sustituyen aquí.

**No ejecutar `financial-staging-ops --inspect-*` ni regenerar el plan original desde
el checkout corregido.** Su regeneración/frescura daría otro plan, o se detendría por
aprobación técnica antigua. No sustituir huellas, copiar el observador al árbol
original ni cambiar etiquetas remotas para hacer coincidir una release distinta.

La lectura retrospectiva siguiente no requiere nuevo plan financiero ni redeploy:
valida hash canónico y release originales, congela el plan en memoria, permite
**solo** el delta del observador más el runner nuevo y exige otro consentimiento
sobre el hash completo de la herramienta. Conserva los siete controles contra los
bytes/secretos/identidades del plan original. No llama a `prepare()`/`act()`, Firestore,
Stripe o Secret Manager; solo GET de metadata y ZIP de fuentes aprobado, sin ejecutar
el código descargado. Un403 es desconocido, nunca ausencia. No necesita dependencias
npm para ejecutarse, solo Node22, Git y gcloud592; no instala ni actualiza tooling.

## Procedimiento histórico en 8f67645 · no usar para el estado mixto actual

Mantener `~/fullhouse` original en f983180 con sus archivos y planes intactos para
la continuidad/cierre. Después de revisar el commit final de esta PR, preparar un
checkout **separado**; no cambiar la base del ensayo ni copiar configuraciones allí:

```sh
cd ~/fullhouse
git status --short
git fetch origin
git worktree add --detach ../fullhouse-financial-readback COMMIT_FINAL_REVISADO
cd ../fullhouse-financial-readback
git status --short
git rev-parse HEAD
nvm use 22.23.5
node scripts/inspect-financial-staging-release.cjs --plan --saved-plan "$HOME/fullhouse/dist-financial-staging/plan.private.json"
```

Ajustar **solo** la ruta del plan guardado si el ensayo lo conserva en otra carpeta.
No moverlo, regenerarlo o cambiar sus permisos para eludir una comprobación.
La fase `--plan` lee el archivo privado explícito y fuentes públicas, valida los
anclajes y el delta, y devuelve un **toolHash nuevo**, sin token o red. No descubre
la ficha legal ni configuraciones del ensayo. No genera UUID, fechas o admisiones.
Sin argumentos el runner solo describe el alcance, sin abrir siquiera el plan.

Revisar los hashes/archivos nuevos y solicitar **autorización independiente del
propietario para esta lectura**, aprobando el toolHash completo devuelto. Este texto
no la concede. No usar el hash de la release ni los consentimientos antiguos como
si fueran ese toolHash. Solo después, en ese checkout con árbol limpio:

```sh
ALDANTE_AUTHORIZE_FINANCIAL_READBACK=fullhouse-staging \
ALDANTE_APPROVED_FINANCIAL_READBACK=TOOL_HASH_COMPLETO_APROBADO \
node scripts/inspect-financial-staging-release.cjs --run --saved-plan "$HOME/fullhouse/dist-financial-staging/plan.private.json"
```

No compartir tokens ni claves. Reutiliza la sesión gcloud operadora, token breve en
RAM, perfil fullhouse-staging/SDK592 comprobados; rechaza credenciales JSON, depuración,
emuladores y overrides. Si no hay sesión, detenerse y autenticar personalmente por
el flujo habitual; no introducir secretos por chat. No se piden roles nuevos.

Esperado: `financial-saved-release-readback-verified`, ambos7/7, `writes:false`,
`planUnchanged:true`, `activationAuthorized:false`, `closurePerformed:false`.
Puede leer después de la expiración y lo indica; no amplía la ventana ni permite
usar endpoints fuera de ella. Si falla una lectura, la otra se evalúa independientemente
y el resultado global no se confirma. No reintento, borrado, rollback o apertura
automáticos. Solo informar estados/checks/hashes de herramienta; no valores de entorno,
UID, correo, nombres privados de archivos, código o datos de respaldos.

Duplicados visibles en listas de Run o referencias de secretos se comprueban. Un
mapa JSON ya parseado no conserva repeticiones sintácticas de una misma clave;
no se atribuye al inspector una detección de ellas que no implementa.

No se certifica IAM global, autoría histórica de LOG_EXECUTION_ID, estado de controles
de datos/facturación ni ausencia de cambios entre lecturas. Son14 GET nominales,
solo metadata y dos ZIP de fuentes; sus lecturas/descargas pueden tener costes del
proveedor, sin nueva compilación/despliegue o recursos. No se promete coste cero.

## Continuidad y cierre

Un7/7 de lectura **no abre Checkout, gestión, webhook ni admisiones**. No se convierte
en autorización de escritura para el ejecutor antiguo. La apertura futura conserva
sus barreras: usar código/planes distintos en operaciones exige revisar la compatibilidad,
fuentes, hashes y autorizaciones nuevas; una release nueva tendría otra huella/etiqueta
y su despliegue requeriría autorización propia. Esta PR no introduce ese cambio operativo.

La inspección no obliga por sí sola a reconstruir o desplegar el Hosting original
conservado en el checkout antiguo. Publicar esos bytes seguiría necesitando su
comprobación y consentimiento independiente originales, sin copiar fuentes nuevas a
ese árbol. No se declara autorizada esa publicación ni se permite abrir gestión/Checkout.

El cierre autorizado puede seguir el procedimiento original en el checkout f983180,
con sus IDs/plan/configuración y consentimiento por acción/recibo, sin incorporar esta
corrección a ese árbol. El guard original permite cierre/lecturas después de expirar;
no significa que el cierre se haya ejecutado ni que admita nuevas aperturas.
Preservar los planes de rollback originales, cuotas, miembros, recibos e historial.
Si el checkout original ya cambió o falta evidencia, detenerse y comunicarlo, sin
resets, reemplazos de hashes, renovación de fechas o concesión de permisos amplios.

## Pruebas focalizadas y matriz

Codex: **70/70 Node24.22.1 y mismos70/70 Node22.23.5**, cero fallos/cancelaciones/
omisiones/TODO. Diez casos nuevos,16 financieros existentes y44 de metadata/
procedencia compartida. Sin suite general, navegador, ensayos remotos o auditorías.
Los seis TODO globales/BUG05 siguen pendientes; no cambios en backend o UI.

| Caso | Evidencia sintética |
| --- | --- |
| Entorno exacto original |7/7 ambas funciones |
| LOG_EXECUTION_ID cadena true en Functions/Run o solo Run |7/7, sin cambiar plan/env originales |
| LOG false/TRUE/booleano, ausente en Run si Functions lo declara, indirecto o duplicado |Bloqueado |
| Variable desconocida, app variable modificada, mapas ausentes/mal formados |Bloqueado, sin imprimir valores |
| Secreto, proyecto, versión, alias o literal cruzado entre roles |Bloqueado |
| Identidad, CPU/memoria, concurrencia, timeout, tráfico/revisiones |Bloqueado |
| Imagen/digest/build/fuente/ZIP o anotación no verificable |Bloqueado; JSON válido sigue requiriendo contexto completo |
| Seis correctas y una incorrecta |verified:false, incluso si un resultado parcial reclama true |
| Plan alterado, hash/ventana/fuentes/versiones distintos |Rechazado antes de credenciales |
| Sin consentimiento, Node incorrecto, entorno inseguro o árbol sucio |Sin token/red |
| Delta distinto de observador+runner |Rechazado |
| Lectura completa |Solo GET, ambos7/7, archivo intacto; también tras expiración sintética |
|403 o evidencia modificada durante lectura |Desconocido/bloqueado; no ausencia ni éxito |
| Comparador/inspector remoteV1 |Sin cambios; regresiones de plataforma/imagen originales conservadas |

Los primeros fallos del arnés nuevo se debieron a referencias compartidas en la
fixture (env/procedencia) y a un alias que no era utilizado por ningún secreto.
Se aislaron las referencias y se alteró la referencia efectiva del secreto para
probar contradicciones reales; no se relajaron verificaciones del inspector.

Reproducción local, en cada versión de Node, con dependencias existentes:

```sh
node --test tests/financial-inspector.test.cjs tests/financial-readback.test.cjs tests/financial-staging.test.cjs tests/commercial-deployed-release.test.cjs
```

Fixtures, hashes y tokens de tests son sintéticos; la CLI de producción no permite
sustituir los anclajes reales por esas raíces de prueba. Sin pruebas/credenciales
reales de Codex. No se modifican documentos legales, recursos, datos o controles.
