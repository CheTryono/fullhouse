# Archivo personal e informes históricos v1

Base `423661fd30e7376c4a49692cb92792de2038cb3e` (PR51 fusionada).
Rama `feat/commercial-history-report-v1`. Solo presentación y consulta; sin
historial v2, nuevos procesos de retención, pagos, PDF ni rediseño del Planner.

## Qué cambia

Un único HTML reúne las fuentes disponibles: encabezado Fullhouse/período,
índice, resumen, calendario de constancia, metas, rutinas y cronología por
año/mes/día. Fuentes del sistema, cinco paletas de Fullhouse seleccionables,
adaptación móvil y dos modos de impresión independientes. Las imágenes raster se incorporan
al documento; no usa JavaScript, CDN, fuentes remotas, telemetría o servicios.

Los códigos quedan en un bloque técnico opcional cerrado al final; nunca se
utilizan como títulos ordinarios ni aparecen al imprimir. Los nombres se resuelven
por identidades exactas presentes en las fuentes. Una referencia ausente muestra
«sin nombre guardado»; nombres diferentes para una misma identidad permanecen
visibles, sin elegir el más reciente ni enlazar entidades por tener igual nombre.

La selección de fechas filtra **solo el HTML**. JSON y respaldo contienen las fuentes
completas: esto se advierte en la interfaz y el informe. Los controles Desde/Hasta
se aplican a revisión individual, archivo y tramo. Fechas civiles se presentan
sin convertir de zona horaria, incluso si la fecha no existió localmente en una
zona determinada. Esta vista no vuelve a ejecutar ni validar el calendario.

## Lenguaje, distribución y apariencia

La lectura ordinaria usa español sencillo: «Tiempo previsto», «copias guardadas»,
«Pasos marcados» y «Sobre este informe». Las limitaciones siguen visibles:
registros diferentes, nombres que pudieron cambiar, datos ausentes, tiempo previsto
frente a tiempo real y cobertura parcial. Los detalles de formatos, hashes,
identidades y fórmulas permanecen en el desplegable técnico. No se reescriben los
títulos ni las notas introducidos por el usuario.

Desde1100 px el índice y los controles ocupan una barra lateral; el contenido usa
el ancho disponible hasta1880 px. Metas, rutinas y días se organizan en cuadrículas
adaptables. Las tarjetas de rutinas extensas y días con imágenes disponen de más
espacio en pantallas grandes. Los párrafos mantienen un ancho de lectura limitado.
No cambia el orden cronológico del documento; al imprimir se vuelve a una secuencia
lineal por fechas. En ventanas pequeñas el índice vuelve al flujo normal y las
tarjetas se apilan. No hay reorganización funcional del Planner.

En **Colores e impresión** se elige:

- Pantalla: «Según mi dispositivo» o Medianoche, Aurora, Océano, Atardecer y Bosque.
  Se reutilizan las paletas de Fullhouse con ajustes de contraste para textos pequeños.
- Impresión: **fondo blanco, menos tinta** por defecto, independientemente del tema
  de pantalla; o **colores del tema**. El modo blanco conserva las fotografías en
  color y elimina fondos decorativos: no promete impresión monocroma.

Son controles nativos HTML y selectores CSS `:has()`, sin JavaScript, formularios,
almacenamiento, dependencias o recursos externos. Las preferencias son para el
documento abierto; no se promete conservarlas al volver a abrirlo. En navegadores
sin soporte de `:has()` se ocultan los selectores y se avisa: tema automático e
impresión blanca. Ambos modos ocultan controles, índice y detalles técnicos.
Para imprimir con colores puede ser necesario activar **Gráficos de fondo** en el
diálogo del navegador; sus opciones y la impresora tienen la última decisión.
Las capturas de medios de impresión no acreditan impresión física.

## Alcance, identidad y deduplicación

| Fuente | Presentación y conservación |
| --- | --- |
| Revisión confirmada individual | Una fuente comprobada por ID/formato/huella; no reúne otras revisiones |
| Archivo histórico disponible | Solo las fuentes incluidas, con manifiesto y huecos declarados; no certifica toda la cuenta |
| Tramo histórico | Se identifica siempre como parcial, aunque sea el último tramo del inventario seleccionado |
| JSON antiguo de informe individual | Consulta con verificación de su fuente; no se importa ni se envía al Planner |
| Candidato, borrador o respaldo sin procedencia confirmada | No se acepta como un archivo histórico confirmado en este lector |

El formato `fullhouse-activity-report`/schemaVersion1, `fullhouse-history-archive`/v1,
`fullhouse-history-segment`/v1 y los respaldos `version:1` no cambian. Se conservan
bytes, IDs y hashes de fuentes, manifiestos y referencias originales. A diferencia
de la vista anterior, un filtro ya no crea copias temporales con otra huella.

- Una aparición se identifica por su clave de registro original. Se reúne entre
  fuentes, sin fusionarla con otra identidad que comparta nombre, fecha o contenido.
- Estado, marcas, notas, elecciones y fotografías distintos permanecen explícitos.
  El orden de las fuentes no demuestra cuál versión fue la última. Se evita
  repetir la misma nota o foto por cada snapshot; las notas de registros o pasos
  diferentes siguen conservando sus relaciones propias.
- Se conservan las fotos por propietario de registro, identidad, paso y bytes.
  Cambios de leyenda se muestran junto a la misma imagen; bytes distintos no se
  sustituyen silenciosamente. No se reasignan fotografías o notas a otra actividad.
- Los avances de metas v1 carecen de ID/hora propios: se conserva la multiplicidad
  máxima observada de entradas idénticas dentro de una fuente y se informa de
  esa limitación. Valores o notas diferentes del mismo día se muestran separados;
  pueden ser cambios legítimos, no se califican automáticamente como errores.
- No se infieren pasos realizados desde una plantilla más nueva. Se muestran
  exclusivamente las marcas, elecciones y notas almacenadas; configuraciones y
  alternativas completas se consultan en la sección Rutinas.
- Una elección `__base` que coincide con una variante real se presenta como
  ambigua en v1. No se reinterpreta la decisión ni se cambia el esquema histórico.

El JSON conserva toda la correspondencia por revisión, incluso campos no
presentados y versiones de metadatos. La consulta comprueba integridad por huella,
no autenticidad firmada ni una confirmación remota nueva de un archivo local.
Los exportadores no leen candidatos/borradores como fuentes confirmadas.

## Estadísticas conservadoras

- Actividades registradas: claves distintas con fecha interpretable en la vista.
- Marcadas completadas: todas las versiones disponibles de esa clave coinciden
  en completed:true. Estados diferentes se señalan y excluyen del porcentaje.
- Cumplimiento: completadas / registros con estado único. No equivale al porcentaje
  de todo lo programado; ausencias de registro y días vacíos no son incumplimientos.
- Metas trabajadas: avances explícitos o relaciones consistentes disponibles en
  actividades/pasos registrados. No se inventa una relación que falta en la fuente.
- Tiempo planificado: suma de duraciones consistentes y horarios válidos de
  completadas puntuales o diarias simples. La regla diaria de Planner usa límites
  civiles/skip y no necesita expansión temporal. Se admite fin exacto24:00; no
  se redondean duraciones fraccionarias para hacerlas pasar como válidas.
- Se excluyen tiempos de between, día completo, otras recurrencias y cálculos
  que exigen resolver alternativas, flexibilidad o contexto ausente. Una duración
  fija configurada sigue siendo planificación. **Nunca se presenta como tiempo real.**
- Sin denominador o sin duraciones acreditables se muestra «No disponible», no
  porcentajes o tiempos inventados. Fechas de registro no interpretables se
  conservan aparte y en el JSON; no se asignan al período ni a las estadísticas.

El calendario marca días con actividades, avances o revisiones disponibles, y
resalta completadas. No genera apariciones inexistentes ni cambia fechas locales.

## Seguridad y presupuestos

Contenido de usuario escapado en texto/atributos. Enlaces internos generados por
el exportador; no se usan IDs del usuario como atributos. No se inyecta su CSS.
Solo imágenes data:image PNG/JPEG/GIF/WebP con base64 decodificable y encabezado
raster concordante; SVG y recursos externos no se representan. No es una auditoría
completa del archivo de imagen: bytes inválidos o no representables quedan intactos
en JSON/respaldo y se muestra un aviso cuando el encabezado no supera la comprobación.
CSP bloquea scripts, conexiones, objetos, bases y formularios; no hay importación,
URLs externas activas ni eventos incrustados. Impresión elimina navegación y códigos.

Permanecen los límites anteriores de fuentes: respaldo8 MiB, archivo500 fuentes y
32 MiB expandidos, y presupuestos de tramos existentes. La presentación bloquea
más de250.000 observaciones de logs, árboles de más de20.000 nodos o profundidad80,
y HTML de más de72 MiB. Se pide un tramo menor sin modificar las fuentes. No se
promete memoria constante ni una vista de todos los años de una cuenta en un solo
archivo. Mantener JSON y respaldos originales; una descarga no demuestra custodia
permanente, recuperación futura o autorización para retirar la última copia.

## Ejemplos para revisar sin Firebase

[Mensual](../examples/history/monthly.html) · [Varios años](../examples/history/years.html)
· [Instrucciones](../examples/history/README.md).
[Vista escritorio](../examples/history/preview-desktop.png) ·
[Vista móvil](../examples/history/preview-mobile.png) ·
[Sección de rutinas](../examples/history/preview-routines.png) ·
[Pantalla amplia](../examples/history/preview-wide.png) ·
[Impresión blanca](../examples/history/preview-print-white.png) ·
[Impresión con tema](../examples/history/preview-print-theme.png).

Datos e ilustraciones completamente sintéticos. Los HTML están listos para
descargar/abrir; no necesitan compilación ni servicios. Las imágenes son geometría
raster determinista, sin personas o datos privados. Incluyen metas cuantitativas,
cualitativas e hitos, rutinas/pasos/alternativas, notas, fotografías incorporadas,
registros sin plantilla, cambios entre fuentes y una elección v1 ambigua.
Se simplificaron dos frases explicativas de la muestra sintética, por lo que sus
hashes de ejemplo se regeneran. No se retocan fuentes reales ni hashes históricos.
Una regresión reconstruye los mismos datos del commit aceptado6a5cfbd y exige
JSON, manifiestos y estadísticas exactamente iguales a los resultados anteriores.

## Verificación reproducible y aceptación breve

Con Node24 y dependencias existentes (sin instalar otras):

```sh
npm run check:remote-client
npm run build:history-reports
npm run test:history-reports
npm run test:history-reports:browser
node --test tests/private-beta-activity-report.test.cjs tests/lifecycle-client.test.cjs
```

La suite Chromium comprueba los bytes HTML exactos con red bloqueada, imágenes,
anchos1280/1440/1920/390, los cinco temas, modo automático, impresión y seguridad.
También usa el workspace
real con puertos sintéticos: consultar archivo/JSON individual solo descarga HTML,
sin alterar datos del Planner, candidato, ID, base, hash, IndexedDB o fuente local.
El navegador administrado bloquea `file://` por política: se carga el contenido
sin conexión mediante automatización, sin modificar ni eludir esa política. No se
declara verificada allí la apertura por doble clic. Firefox/WebKit/teléfonos físicos
no probados. La suite usa Playwright y Chromium ya disponibles, como las pruebas
de navegador anteriores; no se añaden dependencias al producto. Resultados abajo.

Procedimiento de aceptación conservado como referencia. El propietario ya completó
la aceptación inicial y la visual final que se registran abajo; este cierre no
solicita repetirlas. **Sin desplegar ni activar servicios**:

1. Descargar monthly.html y years.html y abrirlos en su navegador. Desconectar la
   red: deben mantenerse fotografías, estilo, índice y enlaces de fechas.
2. En1280,1440 y1920 px, comprobar barra lateral y aprovechamiento del ancho;
   en390 px o ventana estrecha comprobar lectura y controles sin desplazamiento
   horizontal. Revisar Metas/Rutinas y días con fotografías.
3. Leer resumen y avisos: deben ser comprensibles sin términos técnicos. El tiempo
   sigue siendo **previsto**, no real. Revisar que la nota del paseo del5 no se
   repite y las diferencias del8 no desaparecen.
4. Abrir **Colores e impresión** y elegir los cinco temas. Con Medianoche, abrir
   impresión: debe ser blanca inicialmente. Elegir **Colores del tema**, activar
   **Gráficos de fondo** si el navegador lo requiere y volver a la vista previa.
   Los controles y detalles técnicos nunca deben imprimirse. Cambiar la impresión
   no debe cambiar el tema de pantalla. No se implementa PDF.
5. Comunicar navegador/ancho, temas, resultado offline e impresión y legibilidad; no
   compartir archivos personales, UID, respaldos o fotografías reales. Cualquier
   ensayo con datos privados o publicación necesita su autorización independiente.

## Restricciones operativas conservadas

Base cerrada observada **remotev1-00014-vog**, según el cierre del propietario en
PR51; precondiciones históricas00012 del código y demás identidades intactas.
Defaults cerrados; sin solicitudes Firebase reales, despliegues, IAM, cambios de
infraestructura/reglas, dependencias, retención, archivos originales o datos de
cuentas. Los controles ya incluyen los archivos cliente modificados: un plan
futuro debe regenerar sus hashes y aprobarlos; no se reutilizan autorizaciones.
No es una nueva release del backend ni un cambio de destino del rollback cerrado.

BUG05, seis TODO,13 avisos moderados de desarrollo y pin tar, privacidad/legal,
custodia/soft-delete/costes, pagos/suscripciones y soporte siguen pendientes.

## Evidencia del propietario — diseño inicial aceptado

Sobre `6a5cfbd36bfe1010897821228791792e80b30532`, el propietario informó **10/10**
comprobaciones aprobadas: apertura directa de ambos HTML en su computadora,
navegación por índice, metas/avances comprensibles, rutinas/pasos/alternativas,
cronología organizada, ausencia de códigos técnicos molestos, nota del paseo del5
de noviembre sin duplicación, fotografías/diseño sin Internet, vista de impresión
adecuada y adaptación al reducir la ventana.

Esta evidencia es del propietario, no una ejecución nueva de Codex. Acredita el
diseño anterior y se conserva por separado de la aceptación final siguiente.

## Evidencia del propietario — aceptación visual final

Sobre `eadebcb73d1e4bceb091885a62a18952c4cfc091`, el propietario confirmó
**7/7 comprobaciones adicionales aprobadas**:

1. Lenguaje natural y comprensible.
2. Mejor aprovechamiento del espacio en PC.
3. Navegación lateral cómoda.
4. Funcionamiento de los cinco temas.
5. Impresión blanca correcta.
6. Impresión con colores del tema correcta.
7. Nuevos controles funcionando sin Internet.

El propietario está satisfecho con los cambios. Observó que los márgenes de
impresión a color permanecen negros, aceptó el comportamiento actual y aplazó
su mejora estética. No se cambia el CSS ni se atribuye una causa no comprobada.
Esta observación no bloquea su aceptación.

Las **10/10 iniciales** y las **7/7 finales** corresponden a los commits indicados,
no son ejecuciones de Codex ni amplían la evidencia de seguridad o de servicios
remotos. Las pruebas previas de Codex se conservan abajo sin repetirse.
Este cierre modifica únicamente documentación y la descripción de PR52, que queda
preparada para revisión y fusión por el propietario; se conserva en borrador sin
hacer merge. El backend observado `remotev1-00014-vog`, las precondiciones
históricas y los defaults cerrados permanecen intactos.

## Resultados iniciales de Codex — conservados como evidencia histórica

- Node24.22.1 y Node22.23.5: **22/22** por versión, sin fallos/omisiones/TODO:
  17 nuevas y cinco regresiones de informes y archivo/consulta confirmada.
- Node24: prueba dirigida de compatibilidad de tramos, **1/1**: fuentes exactas,
  fotografías, aislamiento y partes, incluyendo inventario de más de500 revisiones.
  No se reejecutan las pruebas de mantenimiento/retención no afectadas de esa suite.
- `npm run check:remote-client` aprobado. Constructor de ejemplos aprobado;
  construcción cerrada del cliente reutilizada dentro de la prueba de workspace.
- Chromium: cuatro vistas (dos informes × escritorio1280/viewport390), claro/oscuro,
  navegación, fotografías decodificadas offline e impresión, sin desbordamiento
  horizontal, código ejecutado o solicitudes externas. Originales HTML sin cambios.
- Prueba de HTML hostil y consulta en workspace real con puertos sintéticos:
  archivo y JSON de revisión descargan HTML sin alterar candidato/ID/base/huella,
  revisión confirmada, datos del Planner, copia IndexedDB o `fullhouse-v01`.
- La apertura directa `file://` fue bloqueada por la política del Chromium
  administrado. No se modificó ni eludió. Los bytes exactos se probaron offline
  en memoria. El propietario confirmó posteriormente la apertura directa del
  diseño inicial, según la sección anterior.
- Sin servicios reales, emuladores, auditorías de infraestructura o suites generales
  en esta entrega. No se reutiliza evidencia real anterior como ejecución nueva.

## Resultados de Codex — revisión de lenguaje, espacio y apariencia

- Node24.22.1 y22.23.5: **25/25 por versión**, sin fallos, omisiones o TODO:
  20 pruebas de informes y cinco regresiones afectadas. Incluyen igualdad exacta
  de JSON/manifiestos/estadísticas sobre los datos aceptados, texto del usuario
  intacto, lenguaje generado, controles declarativos y CSP sin relajaciones.
- `npm run check:remote-client` y regeneración de ambos ejemplos aprobados.
- Chromium: **ocho vistas**, dos informes ×1280/1440/1920/390. En cada una se
  comprueban los cinco temas, preferencia automática clara/oscura, navegación,
  teclado en selectores, impresión blanca y con tema, imágenes offline, orden de
  fechas y estadísticas invariantes. Sin desbordamientos, errores JavaScript o
  solicitudes externas. Capturas renovadas, incluyendo ambos modos de impresión.
- HTML hostil y consulta del workspace: seguridad, originales y candidato intactos.
  La política local de `file://` permanece sin cambios. Firefox, WebKit, teléfonos
  físicos e impresoras no probados en esta revisión.
- Solo pruebas focalizadas; no se repiten tramos/mantenimiento, emuladores,
  infraestructura, servicios reales o suites generales no afectados.
