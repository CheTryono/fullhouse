# Ejemplos personales de Fullhouse — datos sintéticos

Descarga **monthly.html** o **years.html** y ábrelo con tu navegador habitual.
Cada archivo es autónomo: estilo, calendario e imágenes incorporados. No requiere
Firebase, cuenta, despliegue, servidor ni conexión. No se importa nada al Planner.
Las imágenes son ilustraciones raster sintéticas, no fotografías personales.

- **monthly.html:** noviembre de 2026, 15 apariciones distintas en tres fuentes,
  tres metas (cuantitativa, cualitativa e hitos), dos rutinas, fotografías, notas,
  una diferencia de estado entre revisiones y un registro sin plantilla disponible.
- **years.html:** marzo de 2024 a noviembre de 2026, 19 apariciones en cinco fuentes,
  cambios de nombres/marcas, una fuente ausente declarada y recuerdos de varios años.

| Ejemplo | 1280 px | 1440 px | 1920 px | 390 px |
| --- | --- | --- | --- | --- |
| Mensual | [Ver](preview-1280.png) | [Ver](preview-desktop.png) | [Ver](preview-wide.png) | [Ver](preview-mobile.png) |
| Varios años | [Ver](preview-years-1280.png) | [Ver](preview-years-1440.png) | [Ver](preview-years-1920.png) | [Ver](preview-years-390.png) |

Más capturas: [rutinas](preview-routines.png), [tema Aurora](preview-aurora.png),
[impresión blanca](preview-print-white.png) y [con tema](preview-print-theme.png).
Son capturas de Chromium de escritorio, incluido viewport móvil y emulación de
medios de impresión; no acreditan teléfono ni impresora físicos.

Las estadísticas son de registros disponibles, no de un calendario completo.
Rutinas configuradas y marcas históricas se distinguen. Las diferencias entre
fuentes se conservan; no se supone cuál es la última. Los detalles técnicos están
cerrados por defecto al final y no aparecen al imprimir.

Abre **Colores e impresión** para elegir Medianoche, Aurora, Océano, Atardecer,
Bosque o los colores de tu dispositivo. La impresión usa fondo blanco por defecto,
aunque estés viendo un tema oscuro; puedes elegir **Colores del tema** por separado.
Para conservar esos colores activa **Gráficos de fondo** en la vista de impresión
si tu navegador lo requiere. Los controles no se imprimen. No hay JavaScript ni
conexiones externas; el navegador necesita soporte de CSS `:has()` para los
selectores. Si no lo tiene se avisa y se mantienen tema automático e impresión
blanca. No se promete conservar la elección al cerrar el archivo.

El propietario aprobó **10/10** comprobaciones sobre6a5cfbd (diseño anterior),
incluida apertura directa/offline/impresión, y **7/7** adicionales sobre
`eadebcb73d1e4bceb091885a62a18952c4cfc091`: lenguaje, espacio en PC, barra lateral,
cinco temas, impresión blanca, impresión con tema y controles offline.
Aceptó que los márgenes de impresión a color permanecen negros y aplazó esa
mejora estética. Ambas evidencias son del propietario, separadas de las pruebas
previas de Codex. PR52 queda preparada para su revisión y fusión, sin hacer merge.

Para regenerar, desde la raíz con Node24 y las dependencias ya instaladas:

```sh
npm run build:history-reports
npm run test:history-reports
FULLHOUSE_REPORT_SCREENSHOTS=/tmp/fullhouse-history-captures npm run test:history-reports:browser
```

La prueba Chromium lee los bytes exactos del archivo en memoria con la red
bloqueada: la política del navegador administrado de Codex impide navegar a
`file://`. No se modifica esa política ni se declara probado allí el doble clic
sobre un archivo en ese entorno. El propietario ya confirmó la apertura del
diseño anterior y la aceptación visual final de los ejemplos regenerados.

Los datos están en `tests/fixtures/history-report.cjs`; no contienen UID, respaldos
personales ni configuración privada. Dos frases explicativas de la muestra se
simplificaron; se regeneran solo sus hashes sintéticos. El exportador no cambia
el texto de los usuarios ni los originales reales. [Contrato y aceptación](../../docs/COMMERCIAL_HISTORY_REPORT.md).
