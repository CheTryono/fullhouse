# Aldante · corrección del inspector financiero y lectura de la release guardada

Base autorizada `f9831804d73058841705188fea27c3400b66c3a0`.
Cambio exclusivo de inspección. **Sin cambios remotos ni autorización de apertura.**

## Estado comunicado por el propietario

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
Runner nuevo:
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

## Procedimiento del propietario: preparación local y lectura separada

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
