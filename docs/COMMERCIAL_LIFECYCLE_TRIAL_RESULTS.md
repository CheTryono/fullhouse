# PR49 · cierre del ensayo D/E y fiabilidad local

**Cierre posterior PR51:** el propietario confirmó el guardado continuo exclusivo
de D y el retorno a **remotev1-00014-vog/ad46**, controles cerrados, uso conservado,
Hosting habitual comparado y retirada de la única asignación temporal de listado.
[Identidad completa y límites del ensayo](COMMERCIAL_ASYNC_SAVE.md). Las tablas
00012 y las pruebas siguientes describen PR49/50; no se reescriben ni se modifican
las precondiciones del código. Sin nuevas pruebas u operaciones reales de Codex.

**Cierre posterior PR50:** el propietario confirmó sobre15eec4e la eliminación local
y remota del inventario vivo conocido de E y Auth, protección de las otras cuentas,
Hosting habitual y retirada de cinco grants;00012-baf conservado.
[Evidencia y límites](COMMERCIAL_ACCOUNT_ERASURE.md). Las menciones a E pendiente
en este documento describen el estado histórico de PR49, no el cierre actual.
No se acredita eliminación de copias del proveedor ni se autorizan externos.


Nota posterior a la fusión de PR49: [preparación de aceptación E](COMMERCIAL_ACCOUNT_ERASURE.md)
adopta00012 como precondición operativa, preserva00010 explícitamente y exige planes
nuevos. Este documento conserva la evidencia/estado histórico del cierre PR49.


## Evidencia real comunicada por el propietario

Código ensayado: `c417aaeee65a4c9f9d319e4c82c5cf39a8e3c173`.
Estos resultados pertenecen al propietario. Codex no volvió a ejecutar emuladores,
solicitudes Firebase, mantenimiento, IAM, activaciones ni despliegues reales.
No se añaden versiones de Node, hashes o controles que no acompañaban este informe.

- Emuladores de custodia: **3/3 aprobados**, posteriormente al intento de descarga
  fallido de Codex. Sustituye el estado pendiente, sin convertirlo en ejecución de Codex.
- D/E: admisión, aislamiento, guardados, recuperación tras desconexión, registro de
  actividades pasadas y fotografía Premium verificados. No se interpreta esta
  recuperación como prueba adicional de todos los casos de pérdida de acuse.
- Exportación histórica JSON, HTML y fuente v1 comprobada. HTML consultado offline,
  incluida la fotografía. No convierte la descarga en custodia permanente.
- D: compactación Premium, ventana365 días, corte `2025-12-04`,
  `America/Mexico_City`. Manifiesto:
  `29d47e427066f8adc048a02cce91794ca672fe1aabef4c4f599ad9ada1a90525`.
- Archivado y reconstrucción antes de retirar originales: **23/23 objetos**.
  Después: **22/22 revisiones,22/22 recibos y una fotografía verificados**.
  Es retirada de originales redundantes con archivo reconstruible; **no acredita
  retirada definitiva de archivos/últimas copias, custodia ni gracia30d real**.
- Capacidad inicial66.158 B; viva final63.395 B; crédito reconciliado2.763 B.
  Originales retirados35.709 B; reservas sin resolver0; bloqueo liberado.
  Bytes brutos retirados no equivalen al crédito neto. **No demuestra ahorro de
  facturación**: archivos, metadatos, soft-delete y otras copias pueden tener coste.
- A/B/C intactas: manifiesto protegido idéntico antes/después:
  `cea40af670d4656814062f24d0d6842a418fbd879e441f7814cb26e4f416fd32`.
- Hosting habitual restaurado y comprobado por comparación de archivos.
  Seis asignaciones IAM temporales retiradas y ausencia verificada.
- E: solicitud remota confirmada; **eliminación local y remota NO completadas**.
  Sus copias y cuenta siguen conservadas. Una solicitud no acredita eliminación.

## Aceptación local del parche: verificada en Staging por el propietario

Commit probado: **`7c4e67a999b8309e49a100bee2d1b9ac2545245c`**.
Evidencia posterior e independiente de las pruebas locales/sintéticas de Codex.
El propietario confirmó:

- Compilación y publicación temporal del cliente corregido satisfactorias.
- Inventario local de E preparado correctamente en el **mismo perfil** del ensayo
  anterior: **9 copias en una base IndexedDB,0 bytes de fotografías originales
  locales**. Esto describe ese inventario local, no la ausencia de fotos en la nube.
- Descarga de recuperación satisfactoria. JSON verificado mediante PowerShell:
  formato `fullhouse-private-local-recovery`, versión1, **8 registros IndexedDB y
  1 de localStorage**. SHA-256 del archivo:
  `409700fbf03b8b11cf1d4bcdc056e8533fa722f23909374e2fdc2995e250cac8`.
- El error de acceso remoto fue esperado: **el backend permaneció cerrado**.
- Hosting habitual restaurado: **13 archivos**, comparación del HTML satisfactoria.
- Sin eliminación local/remota, renovación Premium, cambios IAM ni nuevo despliegue
  del backend. La cuenta E y sus copias permanecen conservadas.

**Preparación y exportación local verificadas en Staging.** No acredita ejecución
de eliminación, restauración integral del paquete ni custodia permanente. La
eliminación efectiva de E sigue pendiente y requiere autorización independiente.
La identidad cerrada observada **remotev1-00012-baf** y sus campos siguientes
permanecen intactos; no hubo una release backend nueva.

Este cierre es exclusivamente documental: Codex no repite pruebas, compilaciones,
auditorías, despliegues o solicitudes remotas. Las verificaciones de Codex anteriores
se conservan con su alcance y autoría; no se les atribuye esta ejecución del propietario.

## Identidad cerrada observada después del ensayo

| Campo | Evidencia del propietario |
| --- | --- |
| Revisión | `remotev1-00012-baf` |
| Build | `ae4e3525-5284-44fb-bb8c-653ee10150af` |
| Digest | `sha256:7cda325934e85d0aba253765bec3abd1bb3f8f9b129f9bbbae692cbb02fc8d3a` |
| Fingerprint | `76071f63219495ffc58a0c910f4414ac3c039a589f09eb784d83e76d25a62b29` |
| Código cerrado | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |

No se alteran identidades PR35/41/43/45/47 ni00010-nav. El proveedor
`scripts/lifecycle-release.cjs` estaba fijado a00010 al cerrar PR49; la entrega E posterior adopta00012 con
precondiciones revisadas y conserva00010 como historia.
**00012 fue la observación al cerrar PR49/50; no una autorización ni una
sustitución ficticia de los pines del código.** El cierre posterior00014 de PR51
se registra al inicio y no altera esa evidencia histórica. Una futura operación
debe aprobar su observación completa con el mecanismo existente o adoptar la
nueva base mediante revisión; no reutilizar
un plan antiguo o un hash de otra release para superar el control.

## Causa de IndexedDB: integración y compilación, no solo navegador

En E se observó un contexto seguro con `window.indexedDB` y
`globalThis.indexedDB` indefinidos. El error fue exactamente:
`Cannot read properties of undefined (reading 'databases')`.

Se identificó una causa de aplicación reproducible: `beta.ts` captura la fábrica
nativa y después llama a `trial/valid-auth-core.cjs.environment()`. Este último oculta
el global, no configurable y no escribible, para impedir que el SDK de App Check
persista tokens en IndexedDB. `DurableWorkStore` ya conserva la capacidad capturada;
el botón de eliminación consultaba erróneamente el global oculto.

Se reprodujo el mismo error en Node antes de corregirlo (tres casos previos pasaban,
dos reproducciones nuevas fallaban). La compilación IIFE y Chromium con el core
real confirman el orden y el efecto: global oculto en el documento principal,
almacén nativo conservado y acceso de eliminación mediante su fábrica capturada.
El iframe es otro contexto; su consola no sustituye comprobar el documento principal.
No hace falta atribuir el caso observado a una política desconocida del navegador.
Otros navegadores/perfiles también pueden denegar o carecer de IndexedDB.

Corrección acotada:

- El almacén expone su fábrica capturada para el inventario; **no restaura el global**,
  no debilita Auth/App Check ni escribe candidatos o tokens en un fallback silencioso.
- Ausencia, getter/operación denegada, inventario rechazado, base ilegible/desaparecida
  o bloqueo detienen la preparación, con mensajes comprensibles y sin eliminación.
- Esperas de inventario/apertura/lectura acotadas a8s por fase. Un handle que llega
  después del bloqueo/timeout se cierra; los ya abiertos se cierran si falla el inventario.
  No se crea una base vacía para sustituir otra desaparecida.
- Si `databases()` no existe, solo se permite revisar la base actual y se informa
  explícitamente el alcance parcial. Si existe pero falla, **no se interpreta como
  inventario vacío ni se aplica ese fallback**.
- Preparación/exportación muestran procesamiento y bloquean acciones duplicadas.
  Un fallo invalida la vista previa anterior; se puede reintentar preparando otra.
  Exportar no prueba custodia. La operación física conserva sus consentimientos.
- Diagnóstico descargable: contexto seguro/principal, tipo del global, disponibilidad
  de capacidad capturada y código de error/alcance. Sin UID, claves, notas, fotos,
  contraseñas, tokens, stack arbitrario ni contenido de excepciones privadas.
  El informe es observación del cliente, no certificado de eliminación.

No hay atomicidad entre todas las bases, localStorage, perfiles y dispositivos.
Una ejecución interrumpida continúa informando alcance incompleto; nunca se declara
eliminación total por bases inaccesibles. Otras pestañas deben cerrarse antes de una
eliminación autorizada. Aquí no se borra ni se cambia E real.

## MaxListenersExceededWarning del mantenimiento

Propietario: Node22.23.5, npm10.9.9, gcloud592.0.0. Repetidos picos de11 listeners
`error` y `close` en `PassThrough`, durante vista previa, archivado y verificaciones;
operaciones satisfactorias, sin traza detallada disponible.

Codex volvió a ejecutar **solo el diagnóstico loopback existente**, Node22.23.5,
SDK Storage8.4.0 y token sintético, sin ADC/Firebase.60 solicitudes/20 rondas,
bytes y CRC correctos,40 advertencias/20 streams, máximo11;0 streams abiertos al
final, máximo8 listeners en streams terminados,20/20 recolectados tras solicitar GC.
[Resultado agregado](../tests/measurements/lifecycle-listeners-node22.json).
La traza local apunta a `teeny-request/build/src/index.js:461:43`, composición de
pipelines de descarga que el mantenimiento utiliza. La firma coincide con el
registro real; no se atribuye una traza real que no existe.

No se observó acumulación persistente en esa muestra. Esto **no demuestra ausencia
universal de fugas**, especialmente con errores/carga o procesos largos. Se conservan
las advertencias, límites10 y dependencias: sin monkeypatch, supresión ni incremento
global. Dos regresiones existentes de datos/cierre volvieron a pasar en Node22.
No se repitieron operaciones reales para investigar ni se cambia el backend desplegado.

## Pruebas nuevas y afectadas de Codex

| Comprobación local/sintética | Resultado |
| --- | --- |
| Eliminación local10 + durable/cliente28 |38/38 Node24.22.1 y38/38 Node22.23.5, cero fallos/omitidos/TODO |
| Chromium1280/390, casos de disponibilidad |Global oculto real, capacidad ausente, SecurityError, bloqueo/apertura denegada, timeout, alcance parcial, procesamiento, diagnóstico y reintento; copias E/D/v1 intactas |
| Chromium1280/390, integración lifecycle afectada |Core real con global oculto, solicitud durable, tramos/foto offline, confirmados/candidato y eliminación **sintética local** con otra cuenta preservada |
| Errores JS en ambas pruebas de Chromium |0; tráfico interceptado, sin Firebase real |
| TypeScript cliente |Aprobado |
| Compilación habitual beta cerrada |11 archivos, enabled:false, deployed:false |
| Listeners |Diagnóstico loopback y2/2 regresiones Node22 |

Las pruebas de navegador anteriores no incorporaban el core que ocultaba el global;
por eso no demostraban este camino de producción. Ahora sí lo incorporan, sin
sustituirlo por un SDK simulado que conserve IndexedDB visible. No se repiten suites
generales, emuladores backend ya aprobados ni auditorías de infraestructura.
Firefox/WebKit/teléfonos físicos no probados. BUG05 y seis TODO conservados.

## Procedimiento de aceptación local completada (referencia)

**El propietario ya completó el inventario y la exportación sobre7c4e67a**, como
consta arriba. Los pasos siguientes se conservan como referencia histórica;
**no repetirlos por este cierre**. No autorizan eliminación ni otra publicación.
El ensayo no necesitó renovar Premium, modificar IAM,
desplegar Functions, reabrir almacenamiento o repetir compactación/aislamiento.
E ya existe y no se vuelve a crear. Conservar su solicitud/ID y todas sus copias.

1. Revisar/fusionar no es activar. Tras autorización independiente de Hosting y
   acceso Auth de ensayo, preparar una página temporal con el cliente corregido.
   Usar la configuración pública local existente; no cambiar el backend cerrado:

   ```sh
   cd ~/fullhouse
   git status --short
   git fetch origin
   git switch --detach origin/feat/commercial-retention-lifecycle-v1
   nvm use 24.22.1
   # Solo build local; no despliega. Archivo público con permisos0600, fuera de Git.
   # staging/lifecycle-public.local.json: {"siteKey":"CLAVE_PUBLICA_YA_APROBADA"}
   node <<'JS'
   const fs=require('node:fs'),path=require('node:path');
   const {siteKey}=JSON.parse(fs.readFileSync('staging/lifecycle-public.local.json'));
   require('./scripts/build-private-beta-page.cjs').buildPage({out:'dist-lifecycle-local-check',enabled:true,lifecycle:true,siteKey}).then(r=>{
    const config=JSON.parse(fs.readFileSync('firebase.private-beta.json'));
    config.hosting.public=path.resolve(r.out);
    fs.writeFileSync('staging/lifecycle-local-check.local.json',JSON.stringify(config),{mode:0o600,flag:'wx'});
    console.log(JSON.stringify({built:true,deployed:false}));
   }).catch(()=>{console.error('STOPPED: conservar salidas previas; no publicar');process.exitCode=2;});
   JS
   ```

   Revisar la salida. Solo tras autorización específica de publicación temporal:

   ```sh
   npx firebase deploy --project fullhouse-staging --config staging/lifecycle-local-check.local.json --only hosting
   ```

   No ejecutar ahora. Conservar una salida anterior y elegir nombre nuevo si existe;
   no reemplazar planes viejos. El cambio cliente altera hashes de artefactos/planes
   que lo incluyen; el hash de la release cerrada ad46 sigue siendo histórico intacto.
2. Abrir la URL temporal en el **mismo perfil y origen con copias E**, entrar solo
   con E. El backend cerrado puede rechazar status/read: es esperado y no autoriza
   abrirlo. Las herramientas locales permiten revisar las copias de la cuenta activa.
   No crear metas, guardar, importar ni elegir otra cuenta para forzar el flujo.
3. Pulsar «Preparar eliminación local de esta cuenta». Observar «Comprobando…»,
   acciones deshabilitadas y luego «Revisión local preparada». Comunicar conteo de
   ámbitos/copias/bytes y alcance completo/parcial, **no su contenido**. Si falla,
   no hay botón de eliminación utilizable; descargar «Diagnóstico de almacenamiento
   local». Reintentar tras cerrar otras pestañas; no borrar datos del sitio.
4. Descargar las copias locales y abrir/verificar privadamente el JSON: candidato,
   borradores y fotos de E, sin datos de otras cuentas. Comunicar solo éxito, conteos
   y hash SHA-256 del archivo, sin subir el JSON privado a GitHub.
   **No marcar consentimientos ni pulsar «Eliminar copias locales revisadas».**
   No reenviar una nueva solicitud ni ejecutar preview-delete/start/step remoto.
5. Retirar la página temporal y restaurar Hosting habitual con autorización propia,
   configuración `firebase.staging.json` y procedimiento ya usado; comparar archivos.
   Comunicar commit, diagnóstico, resultados y retirada. Copias/cuenta E intactas;
   cualquier eliminación local o remota posterior requiere autorización separada.

Comandos focalizados reproducibles, solo si sus resultados necesitan repetirse:

```sh
nvm use 24.22.1
npm run check:remote-client
node --test tests/lifecycle-local-erasure.test.cjs tests/durable-work.test.cjs tests/remote-client.test.cjs
npm run test:lifecycle:local-storage:browser
```

Chromium/Playwright deben estar instalados para el último comando; no declararlo
aprobado en Cloud Shell si faltan. Los3/3 emuladores del propietario siguen válidos:
este parche no cambia backend, reglas, IAM ni dependencias.

## Pendientes antes de una beta comercial externa

- Retirada definitiva de archivos/última copia y custodia: no autorizadas ni probadas
  en remoto; no se acorta la gracia ni se presume custodia por descargar.
- Completar y verificar, bajo aprobación nueva, eliminación local y remota E.
- Guardado asíncrono con menos bloqueo de interfaz; consulta de actividades pasadas.
- Informes HTML cronológicos/legibles, sin IDs técnicos ni repetición innecesaria,
  con rutinas/fotos; no se rediseñan en esta corrección.
- Verificación de correo en español; privacidad/condiciones, cuotas/retención legal,
  pagos/suscripciones, soporte,13 moderados dev/pin tar, costes y BUG05/seis TODO.
  Ni la muestra pequeña real ni el modelo365d garantizan factura o sostenibilidad
  con20 usuarios intensivos. No repetir auditorías históricas no afectadas.
