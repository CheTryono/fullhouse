# Issue #36: negativos de Auth/App Check con backend cerrado

Base `origin/main` **9d68270**, PR35 incorporada. El propietario confirmó una
inspección real de `f12b138` en Node22.23.5, **34/34 controles obligatorios**, sin
bloqueos, Function ACTIVE y Run Ready. Es evidencia del propietario, no una
ejecución de Codex. Esta entrega no repite la verificación operativa completa.

Backend/config/cliente/deployers intactos: `remoteEnabled:false`, variable remota
`FULLHOUSE_REMOTE_STAGING_ENABLED=0`, allowlist vacía y cliente `enabled:false`.
La implementación y esta actualización documental no modifican cuentas,
entitlements, fotos, datos locales, permisos o servicios.
No se ejecutaron solicitudes contra Firebase/Google Cloud reales desde Codex.

## Qué se prueba y qué no

Se utiliza **remote-staging/index.cjs**, no el endpoint de emuladores. Fuente y
dependencias fijadas: Node22, firebase-functions 7.4.0 y firebase-admin 14.5.1;
`enforceAppCheck:true`, `consumeAppCheckToken:false`, invoker público.

| Protección | Evidencia de esta entrega | Límite |
| --- | --- | --- |
| Tokens ausentes/malformados, sobre callable inválido | SDK/Framework local y ensayo real del propietario: cuatro 401/UNAUTHENTICATED y un 400/INVALID_ARGUMENT | Solo esos casos; no hay credenciales/JWT válidos ni prueba independiente de Auth ausente |
| Auth inválida con App Check aceptado | Verificadores **sintéticos** en el SDK local; 401 antes del handler | Aísla la decisión del SDK; no demuestra verificación criptográfica real |
| App Check ausente/inválido con Auth aceptada | Verificadores **sintéticos** locales; 401 antes del handler | No es un token App Check real de la aplicación |
| Backend cerrado | Ambos resultados sintéticos aceptados llegan al handler y reciben 503/UNAVAILABLE; espías sin clientes Firestore/Storage ni conexiones salientes | No afirmar ausencia de escrituras remotas a partir de HTTP |
| Identidad/email/app/UID autorizado | `createHandler` real, ajustes activos solo **en memoria**, claims y puertos falsos; rechazos antes de DB/service | La allowlist efectiva no se ejercita remotamente con el backend cerrado |
| Firma, emisor, expiración, App Check válido, otra cuenta/proyecto | Pendientes de credenciales reales controladas y autorización posterior | No cubiertos por estos tokens deliberadamente malformados |

**Auth ausente no equivale a Auth inválida.** El SDK deja continuar Auth MISSING
si App Check es válido. En esta release, la guardia cerrada responde antes de
`identity()`. Localmente se reproduce ese 503; no se presenta el rechazo sin
tokens como prueba independiente de que el endpoint exige Auth en ese camino.
La política pura sí exige identidad y correo verificado antes de tocar DB.

La verificación de tokens puede inicializar una aplicación Admin de Auth/App
Check del propio SDK (observado localmente). La guardia evita inicializar **los
clientes de datos Firestore/Storage**, no toda instancia Admin del framework.
Los procesos de pruebas bloquean sockets/DNS salientes, módulos de datos y lecturas
de ADC; usan un entorno mínimo y no imprimen logs crudos del SDK. Los espías y la
revisión de código son evidencia separada de las respuestas HTTP. No se usa
`skipTokenVerification`, emulador ni bypass de depuración en la release desplegada.

## Plan y runner remoto: contrato del ensayo cerrado

`scripts/probe-remote-staging-negative.cjs` no tiene red ni CLI/credenciales en su
modo por defecto o `--plan`. Solo genera/verifica el artefacto local ignorado y
describe las peticiones. No acepta URL, cuerpo, headers o tokens del usuario.

| Caso fijo | Headers de token | Cuerpo / resultado esperado |
| --- | --- | --- |
| missing-tokens | Ninguno | Sobre `data` con `method:read, input:{revisionId:null}` → 401 UNAUTHENTICATED |
| invalid-auth | Auth fija, malformada | Mismo sobre → 401 UNAUTHENTICATED |
| invalid-appcheck | App Check fija, malformada | Mismo sobre → 401 UNAUTHENTICATED |
| both-invalid | Ambas fijas, malformadas | Mismo sobre → 401 UNAUTHENTICATED |
| malformed-envelope | Ninguno | `{}` → 400 INVALID_ARGUMENT |

Todos son POST `application/json`; no save/restore, UID, respaldo ni evidencia.
Los tokens ficticios no son JWT y no proceden de cuentas. Los estados esperados
se contrastaron con el SDK fijado y peticiones HTTP locales; no se supusieron.
Límites: cinco POST, 512 bytes por petición, respuestas JSON de hasta 8 KiB,
10 segundos por caso. Solo se registra status HTTP, RPC acotado, caso/instante,
runId y traceId de respuesta si es reconocible; no cuerpos, mensajes, headers ni
tokens. La clasificación de capa es **compatible**, no prueba de una traza interna.

Para `--run` se requieren Node22, consentimiento separado del propietario,
proyecto exacto y hash revisado del plan. El hash vincula casos, límites, baseline
y archivos de control; no es una firma contra un administrador malicioso.
Se comprueba perfil/SDK592 antes de obtener una sesión personal gcloud efímera.
Su token solo va a GET de metadata, **nunca al callable**. Sin claves JSON,
impersonación ni fallback ADC. Un perfil con overrides o depuración se rechaza.

Antes: tres GET de Function, servicio Run y revisión aprobada. Se comparan build,
fuente resuelta inmutable y etiquetas con la baseline de PR35, cierre de variables,
identidades/capacidad, Ready/tráfico único, revisión `remotev1-00001-jul` y digest
`sha256:cb6e3142290687ffab11088316f107ecd126f89434ad09e6b3a19755c1dc74b1`.
La release local debe conservar el SHA-256 aprobado
`1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af`.
**Se depende de la equivalencia de bytes probada en PR35**, no se vuelve a
descargar ZIP ni consultar Build/AR/IAM. No se declara una prueba criptográfica
nueva de procedencia. El destino sale del control plane: URL exacta de Function,
o URL regional de este mismo Run coincidente en ambos recursos. Redirecciones y
destinos ambiguos se rechazan; no hay flag para sustituir el endpoint.

Después: tres GET adicionales y comparación de identidad/configuración. Se
excluyen contadores dinámicos de réplicas para no confundir un cold start con un
cambio de configuración. No hay snapshot transaccional entre servicios: ejecutar
sin despliegues/activaciones concurrentes. No se excluyen carreras ABA ni cambios
posteriores; una lectura fallida o diferencia termina en blocked.

**Parada:** primer éxito inesperado, RPC distinto, HTML/403 de transporte, 429,
5xx, redirect, timeout, cuerpo inválido/grande o metadata no demostrada. Sin
reintentos automáticos ni rollback anunciado. Un 503 UNAVAILABLE podría estar
enmascarado por el cierre del backend: no pasa como rechazo independiente de
App Check/Auth. El runner conserva el resumen parcial y nunca vuelca el error.

Permisos del operador: lectura de Function, Run service/revision y uso de cuota
del proyecto (`cloudfunctions.functions.get`, `run.services.get`,
`run.revisions.get`, `serviceusage.services.use`); mismos recursos ya leídos en
PR35. Invocación pública existente; no concede permisos. Los 403 quedan desconocidos.
No se necesitan permisos sobre datos ni Token Creator. Costes posibles tras
autorización: seis lecturas de metadata, refresco de sesión gcloud, cinco
invocaciones/cold start y logs. No se promete coste cero ni límite absoluto;
presupuesto/alertas y max-instances no son un corte financiero.

## Procedimiento de Cloud Shell

Checkout actualizado de esta PR, Node22.23.5 y gcloud592. Si faltan dependencias,
la instalación raíz necesita Node24.15+; `remote/` se instala con Node22. Seguir
la [instalación separada existente](COMMERCIAL_IAM_CLOSED_DEPLOY.md#instalación-limpia-y-runtimes),
sin Firebase init, deploy ni configuración de servicios. No continuar tras un
`nvm use` fallido; comprobar la versión efectiva.

**A — pruebas locales/sintéticas, solo loopback (Node22):**

```sh
node --test tests/commercial-negative.test.cjs tests/runtime/staging-negative.test.cjs
```

**B1 — plan sin red ni consentimiento para ejecutar:**

```sh
npm run probe:remote-staging:negative -- --plan
```

Revisar/compartir ese plan. Hash de esta implementación:
`f98e2c0cf1f554691215fb3bec13e1e46a89663b0e3ba83b0df724320f4fb266`.
Si difiere, detenerse y revisar los cambios; no aprobarlo automáticamente.

**B2 — referencia del ensayo autorizado ya ejecutado por el propietario. No repetir
en esta entrega; cualquier nueva ejecución requiere autorización independiente
para estas cinco solicitudes reales y ese hash:**

```sh
env -u GOOGLE_APPLICATION_CREDENTIALS \
  FULLHOUSE_AUTHORIZE_NEGATIVE_PROBE=fullhouse-staging \
  FULLHOUSE_APPROVED_NEGATIVE_PLAN=f98e2c0cf1f554691215fb3bec13e1e46a89663b0e3ba83b0df724320f4fb266 \
  npm run probe:remote-staging:negative -- --run
```

Salida0 / `negative-cases-confirmed`: solo esas negativas y cierre/estabilidad
comprobados. Salida2: detenerse y revisar el resumen; no repetir para intentar
obtener verde. No se infiere ausencia de writes remotos ni seguridad global.

## Resultados y siguiente etapa

Ejecutado directamente por Codex:

| Comprobación | Resultado |
| --- | --- |
| Node24.22.1: nuevos tests + `commercial-staging.test.cjs` existente | 29/29: 12 nuevos, 17 previos; cero fallos/omitidas/TODO |
| Node22.23.5: tests nuevos + Functions Framework local | 14/14: los mismos 12 y dos runtime; cero fallos/omitidas/TODO |
| `npm run check`, `npm run check:remote`, sintaxis y diff | Aprobados; TypeScript/app.js y validador v1 sincronizados |
| CLI `--plan` y modo por defecto | Probados con sockets/CLI prohibidos: cero red/credenciales |
| Release/reglas/config/backend/cliente/workflow | SHA aprobado intacto; diff vacío frente a main en zonas protegidas |
| Runner contra servicios reales | No ejecutado por Codex; ensayo del propietario registrado abajo |

Se usaron puertos en memoria, respuestas API simuladas y loopback; no se presentan
como ejecuciones de emuladores o de Firebase real. No se repitió `npm test`, el
corpus histórico ni la auditoría de release: esos módulos no cambiaron. No se
declaran resultados generales nuevos por extrapolación de la selección.
Codex no ejecutó B2. El propietario sí completó sus cinco negativas; no se probaron
credenciales válidas, almacenamiento remoto, aislamiento real de dos cuentas,
restore o eliminación de datos. Los seis TODO
previos y las limitaciones históricas de v1 no se modifican. No se repiten aquí
el corpus/calendario v2, Chromium ni la verificación operativa de PR35.

### Ejecución real confirmada por el propietario — 30 de noviembre de 2026

Evidencia proporcionada por el propietario desde Google Cloud Shell para la
**PR37**, no una ejecución realizada ni repetida por Codex:

- Commit probado: `bc50d90da3555a41079373d9fe741c58fb47f206`.
- Dependencias raíz instaladas correctamente con Node24.22.1 y backend con
  Node22.23.5. Ensayo ejecutado con Node22.23.5.
- Pruebas locales: **14/14 aprobadas, cero fallos**; plan offline generado.
- Hash aprobado del plan:
  `f98e2c0cf1f554691215fb3bec13e1e46a89663b0e3ba83b0df724320f4fb266`.
- Run ID: `303e7ebb-8c46-40d9-8094-b73c41eec2ae`.
- Resultado remoto: **`negative-cases-confirmed`**.

| Caso ejecutado realmente | HTTP | Código RPC |
| --- | --- | --- |
| missing-tokens | 401 | UNAUTHENTICATED |
| invalid-auth | 401 | UNAUTHENTICATED |
| invalid-appcheck | 401 | UNAUTHENTICATED |
| both-invalid | 401 | UNAUTHENTICATED |
| malformed-envelope | 400 | INVALID_ARGUMENT |

El propietario confirmó **diez controles previos y diez posteriores verificados**,
seis consultas de metadata HTTP200 y `after.unchanged:true`. Se mantuvieron
`remoteEnabled:false`, `clientEnabled:false` y `userActivationAuthorized:false`.
No se añaden cuerpos, tokens, valores de entorno ni trazas no proporcionadas.

Este resultado cierra el ensayo de **esas negativas con el backend cerrado** y
permite fusionar PR37 con ese alcance. **No demuestra** autenticación válida,
aplicación independiente de Auth ausente frente a App Check válido, aislamiento
remoto entre cuentas ni ausencia de escrituras por el solo resultado HTTP. La
revisión de código y los espías locales siguen siendo evidencia separada.
No autoriza usuarios, activación, otro ensayo, merge o despliegue por parte de Codex.

Esta actualización es exclusivamente documental: Codex revisó diff/formato y
conservación de archivos, sin repetir pruebas remotas, suite general, auditoría
de infraestructura ni instalación/auditoría de dependencias.

### Pendiente de revisión precomercial: dependencias

El propietario informó **16 vulnerabilidades moderadas en las dependencias raíz**
y **cero reportadas en el backend** durante esa instalación. No se ejecutó un
nuevo `npm audit` desde Codex ni se dispone aquí del desglose de avisos/paquetes.
El conteo no permite concluir que solo afecten herramientas o que sean explotables
en el cliente, ni que cero avisos garantice seguridad. Antes de usuarios reales
y cobros: revisar avisos, alcance producción/desarrollo, exposición y corrección
compatible con Node24/Node22 en una entrega separada. **Pendiente**, sin actualizar
dependencias ni ejecutar `npm audit fix` en esta PR documental.

**C, autorización distinta:** cuentas ficticias explícitas y proveedor App Check
real; aislar cada credencial ausente/inválida frente a su contraparte válida.
Con ambas válidas y backend cerrado debe comprobarse UNAVAILABLE sin datos.
Para save/read/restore, dos UID y conflictos harán falta una decisión/PR aparte
para activar el ensayo, allowlist/controles y límites, revisión de recuperación y
reversión; nada de ello se habilita con este runner.

Referencias: [protocolo callable](https://firebase.google.com/docs/functions/callable-reference),
[App Check para Functions](https://firebase.google.com/docs/app-check/cloud-functions),
SDK fijado `firebase-functions/lib/common/providers/https.js` (`checkTokens`,
`checkAuthToken`, `checkAppCheckToken`, `onCallHandler`) y guardia de
`remote-staging/index.cjs` / política de `remote-staging/policy.cjs`.
