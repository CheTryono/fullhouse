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
- Capturas: [escritorio](preview-desktop.png), [móvil](preview-mobile.png) y
  [rutinas](preview-routines.png). Son referencias visuales de Chromium de escritorio,
  incluido viewport móvil; no acreditan un teléfono físico.

Las estadísticas son de registros disponibles, no de un calendario completo.
Rutinas configuradas y marcas históricas se distinguen. Las diferencias entre
fuentes se conservan; no se supone cuál es la última. Los detalles técnicos están
cerrados por defecto al final y no aparecen al imprimir.

Para regenerar, desde la raíz con Node24 y las dependencias ya instaladas:

```sh
npm run build:history-reports
npm run test:history-reports
npm run test:history-reports:browser
```

La prueba Chromium lee los bytes exactos del archivo en memoria con la red
bloqueada: la política del navegador administrado de Codex impide navegar a
`file://`. No se modifica esa política ni se declara probado allí el doble clic
sobre un archivo. El propietario debe confirmar esa apertura en su equipo.

Los datos están en `tests/fixtures/history-report.cjs`; no contienen UID, respaldos
personales ni configuración privada. [Contrato y aceptación](../../docs/COMMERCIAL_HISTORY_REPORT.md).
