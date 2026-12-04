# Archivo personal e informes históricos v1

Base `423661fd30e7376c4a49692cb92792de2038cb3e` (PR51 fusionada).
Rama `feat/commercial-history-report-v1`. Solo presentación y consulta; sin
historial v2, nuevos procesos de retención, pagos, PDF ni rediseño del Planner.

## Qué cambia

Un único HTML reúne las fuentes disponibles: encabezado Fullhouse/período,
índice, resumen, calendario de constancia, metas, rutinas y cronología por
año/mes/día. Paleta medianoche, fuentes del sistema, tema claro según preferencia
CSS, adaptación móvil y estilos de impresión. Las imágenes raster se incorporan
al documento; no usa JavaScript, CDN, fuentes remotas, telemetría o servicios.

Los códigos quedan en un bloque técnico opcional cerrado al final; nunca se
utilizan como títulos ordinarios ni aparecen al imprimir. Los nombres se resuelven
por identidades exactas presentes en las fuentes. Una referencia ausente muestra
«sin definición disponible»; nombres diferentes para una misma identidad permanecen
visibles, sin elegir el más reciente ni enlazar entidades por tener igual nombre.

La selección de fechas filtra **solo el HTML**. JSON y respaldo contienen las fuentes
completas: esto se advierte en la interfaz y el informe. Los controles Desde/Hasta
se aplican a revisión individual, archivo y tramo. Fechas civiles se presentan
sin convertir de zona horaria, incluso si la fecha no existió localmente en una
zona determinada. Esta vista no vuelve a ejecutar ni validar el calendario.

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
[Sección de rutinas](../examples/history/preview-routines.png).

Datos e ilustraciones completamente sintéticos. Los HTML están listos para
descargar/abrir; no necesitan compilación ni servicios. Las imágenes son geometría
raster determinista, sin personas o datos privados. Incluyen metas cuantitativas,
cualitativas e hitos, rutinas/pasos/alternativas, notas, fotografías incorporadas,
registros sin plantilla, cambios entre fuentes y una elección v1 ambigua.

## Verificación reproducible y aceptación breve

Con Node24 y dependencias existentes (sin instalar otras):

```sh
npm run check:remote-client
npm run build:history-reports
npm run test:history-reports
npm run test:history-reports:browser
node --test tests/private-beta-activity-report.test.cjs tests/lifecycle-client.test.cjs
node --test --test-name-pattern='^segments continue' tests/lifecycle-custody.test.cjs
```

La suite Chromium comprueba los bytes HTML exactos con red bloqueada, imágenes,
escritorio/móvil, claro/oscuro, impresión y seguridad. También usa el workspace
real con puertos sintéticos: consultar archivo/JSON individual solo descarga HTML,
sin alterar datos del Planner, candidato, ID, base, hash, IndexedDB o fuente local.
El navegador administrado bloquea `file://` por política: se carga el contenido
sin conexión mediante automatización, sin modificar ni eludir esa política. No se
declara verificada allí la apertura por doble clic. Firefox/WebKit/teléfonos físicos
no probados. La suite usa Playwright y Chromium ya disponibles, como las pruebas
de navegador anteriores; no se añaden dependencias al producto. Resultados abajo.

Aceptación por el propietario, **sin desplegar ni activar servicios**:

1. Descargar monthly.html y years.html y abrirlos en su navegador. Desconectar la
   red: deben mantenerse fotografías, estilo, índice y enlaces de fechas.
2. Leer resumen/constancia; comprobar denominadores y tiempo **planificado**.
   Saltar a Metas/Rutinas y revisar pasos/alternativas, sin confundirlos con marcas.
3. En Cronología, encontrar el estado distinto del8 de noviembre y el registro
   sin plantilla del28. La nota del paseo del5 aparece una sola vez. Las fuentes
   diferentes no se presentan como nuevas actividades ni se elige la última.
4. Revisar el ejemplo amplio por año/mes, cambiar la preferencia claro/oscuro y
   abrir la vista de impresión. No es una exportación PDF. Los códigos solo se
   consultan al desplegar el bloque técnico y no aparecen en impresión.
5. Comunicar navegador/ancho, resultado offline e impresión y legibilidad; no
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

## Resultados de Codex en esta entrega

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
  en memoria; doble clic en el equipo del propietario permanece pendiente.
- Sin servicios reales, emuladores, auditorías de infraestructura o suites generales
  en esta entrega. No se reutiliza evidencia real anterior como ejecución nueva.
