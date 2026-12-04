# Actividades, revisiones y retención provisional · PR47

Contrato original PR47, conservado como historia. La entrega opt-in de issue48
implementa ventana activa, archivo verificable, compactación por referencias y
eliminación por UID en puertos controlados; [alcance y bloqueos](COMMERCIAL_LIFECYCLE.md).
El propietario confirmó posteriormente el ensayo sintético real de PR49 en
c417aaee: [evidencia y límites](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md). Codex no
ejecutó mantenimiento en Firebase real. No hay TTL, limpieza automática ni retirada
aprobada de última copia. Las secciones siguientes describen el punto de partida
PR47; sus tareas se detallan con estado actualizado en la guía de issue48.
Sustituye la propuesta comercial de contar guardados diarios/mensuales del commit
`4e09a515b7efe358bdff82096e6aebab1f34f659`. No modifica datos ni contadores existentes.

## Continuación vigente PR49: custodia y exportación por tramos

[Procedimiento y contrato](COMMERCIAL_LIFECYCLE_ACCEPTANCE.md): activos30/365,
checkpoints7d, aviso/gracia30d, retirada técnica solo consentida y con copia
releída; no TTL. Tramos paginados con diccionario de fotos y fuentes v1 exactas;
no hace falta reunir500/73.000 revisiones en una respuesta. El endpoint combinado
antiguo conserva sus límites; la vía nueva declara fuentes ya retiradas.

Una revisión técnica retirada deja de ofrecer restauración remota; sus hechos
vigentes siguen en la cabeza activa y su archivo privado permite consulta offline.
El candidato completo puede probar su recibo sin re-publicar o confiar solo en
metadatos. Reservas inciertas bloquean retirada. Cambios actuales de texto durante
gracia se miden por ventana activa, sin recortar el documento guardado ni elevar
las cuotas físicas. Contadores históricos y derechos de fotos conservados.

Modelo nuevo de presión+custodia puntual: picos vivos6,07MB Gratis365 y26,02MB
Premium365+gracia. No garantía de coste/carga; soft-delete/metadata/egreso y trabajo
operativo cuentan aparte. Las mediciones originales siguientes quedan como historia.

## Actualización PR49, todavía sin activación real

El nuevo mantenimiento inventaría en páginas y ejecuta lotes reanudables; ya no
rechaza a la cuenta solo por2.000 objetos/500 revisiones. Archivo por fragmentos y
ledger físico conservan recibos v1 y reservas inciertas. Consulta de confirmados
y borrado local por cuenta disponibles en la variante cerrada. La exportación
combinada conserva su límite500 fuentes/32MiB: no se promete archivo infinito.

Medición nueva del codec con200 snapshots/día: a30d, modelo Gratis3,91MB y
Premium5,03MB vivos; a365d Gratis41,90MB supera32MiB y Premium73,08MB tiene pico
estimado164,89MB, mayor que128MiB. Incluye notas y una foto pequeña/semana Premium,
no carga/factura Firebase. **No se aumentan cuotas**: hace falta cadencia por presión
y política aprobada de custodia/retirada para evitar crecimiento indefinido.
La ventana activa30/365 no elimina automáticamente la última copia archivada.

Contabilidad de fotos nuevas por existencia verificada, sin renovar presupuestos
legado. Propuesta de transferencia por payload opt-in y desactivada, sin aumentar
256MiB/día o2GiB globales. Detalles, datos y aprobaciones en
[guía de ciclo de datos](COMMERCIAL_LIFECYCLE.md). Lo que sigue conserva el contrato
histórico de PR47; no constituye autorización operativa de los planes nuevos.

**Cierre real comunicado por el propietario sobre a19ea3a:** las descargas HTML,
JSON y respaldo v1 se comprobaron, incluido HTML con fotografía sin Internet.
La cobertura sigue siendo una revisión confirmada, no archivo histórico completo.
El ensayo quedó cerrado en 00010-nav; [evidencia e identidad completa](COMMERCIAL_PRIVATE_BETA.md).
No se aplicaron por ello retención 30/365, archivo completo o eliminación automática;
la recuperación de capacidad sigue pendiente. La consulta de datos confirmados
con candidato abierto también queda pendiente: el bloqueo de navegación limitó
la comprobación de igualdad exacta después de la pausa. Este cierre documental
no repite pruebas ni modifica el contrato implementado o los datos.

## Qué se conserva y qué significa cada historial

| Conjunto | Función | Política prevista, todavía sin aplicar |
| --- | --- | --- |
| Actividades del usuario | Marcas, notas, elecciones, evidencias, progreso fechado y revisiones diarias | Ventana de nube Gratis30 días, Premium365 días; futuras capturas y datos activos protegidos |
| Datos activos | Metas/progreso actual/hitos, rutinas, programaciones, relaciones y notas activas | No caducan por tener fecha antigua; no recalcularlos al retirar historia |
| Revisiones técnicas | Snapshots completos para recuperación, CAS y restauración | Objetivo por revisar:7 días de checkpoints, más todas las revisiones protegidas; no equivale a30/365 días de actividades |
| Recibos y reservas | Idempotencia, confirmación incierta y presupuesto | No caducan por el mero corte de actividades; conservar identidades/huellas y resolver compatibilidad antes de liberar blobs |
| Archivos descargados | Historia portable en dispositivos del usuario | HTML offline, JSON estructurado y respaldo v1 completo; fuera de la retención automática de nube |

Los30/365 días son una **decisión provisional**, no una promesa de recorte ya
implementado. El servidor anuncia `retention.enforced:false`; no filtra respuestas,
borra logs ni oculta fotos. Tampoco se ha activado una retención técnica de7 días.
Una revisión técnica puede contener actividades de muchos años y una actividad
puede aparecer en muchas revisiones. Borrar snapshots no selecciona por sí solo
las actividades que deben conservarse.

Propuesta de fecha de corte para la próxima entrega: día civil de la actividad,
con zona de cuenta explícita/verificada, hoy y29/364 días previos incluidos. No usar
el reloj del navegador, la fecha del upload o de la última edición como sustituto.
Las claves/fechas dudosas, normalizadas o sin procedencia suficiente se conservan
hasta revisión. No reescribir etiquetas civiles al cambiar de zona. Capturas futuras
siguen protegidas aunque se hayan introducido mucho antes del corte.

## Exportación disponible en esta PR

Ambos planes tienen tres acciones en la variante beta: **Descargar historial HTML**,
**Descargar historial JSON**, **Descargar respaldo completo v1**. Se consulta una
revisión propia confirmada y se comprueba su huella; no se toma el candidato como
confirmado ni se mezclan cuentas. Son lecturas, sin consumir una reserva de escritura.
La falta de Premium o el exceso de cuota de escritura no impiden exportar;
siguen vigentes Auth/acceso y protección técnica de transferencia.

- HTML autosuficiente: texto y fotos embebidos, sin JavaScript ni recursos externos,
  CSP restrictiva, texto/atributos escapados. Se consulta sin conexión después de
  descargarlo; contiene información privada que el usuario debe custodiar.
- JSON `format:fullhouse-activity-report`, `schemaVersion:1`, `source` con revisión/
  SHA-256 y `data` v1 íntegra, sin eliminar campos o reasignar IDs. Es un informe
  estructurado, no se presenta como el respaldo v1 importable.
- Respaldo completo: JSON original `version:1`, compatible con restauración existente.

**Cobertura limitada a esa revisión confirmada disponible.** No reúne automáticamente
otras revisiones, dispositivos, candidatos, borradores o un archivo histórico completo.
Si el dato ya no está en esa copia, el informe no lo inventa. Las revisiones técnicas
anteriores siguen consultables/exportables por separado. No reconstruye definiciones
históricas perdidas de v1 ni interpreta IDs desconocidos/`__base` por similitud.
La descarga no es una certificación firmada ni prueba de que el usuario guardó
una copia externa durable. La implementación del archivo histórico completo se
reserva para la siguiente entrega.

## Cómo recuperar capacidad de forma segura (diseño, no ejecutable aún)

1. Inventariar por UID todas las referencias: cabeza, actividades dentro de ventana,
   capturas futuras, datos/relaciones activos, revisiones de recuperación protegidas,
   recibos, reservas/candidatos, ledger de imágenes, originales locales y archivos.
   Ninguna fecha antigua autoriza borrar un dato activo ni una foto referenciada.
2. Preparar archivo histórico inmutable por tramo con hechos/IDs originales, origen,
   rango/cobertura, manifiesto de tamaños/huellas y exportaciones HTML/JSON/v1.
   Verificar lectura y restauración, incluyendo fotos. Un clic de descarga no acredita
   que exista otra copia íntegra. La política de entrega/custodia debe aprobarse.
3. Solo después, preparar una cabeza compactada con CAS, manteniendo valores actuales
   y fuentes necesarias. Una eventual exclusión de hechos antiguos debe ser explícita
   y recuperable desde el archivo; no reinterpretar notas/alternativas ni restar
   progreso acumulado a partir de los logs que quedan. Conservar la versión anterior.
4. Calcular elegibilidad física por referencias, no por edad del objeto. Guardar un
   plan verificable y período de gracia; comprobar generación/digest justo antes de
   retirar objetos. No borrar fotos compartidas por revisiones/archivos/candidatos.
5. Revalidar ausencia de nuevas referencias/pines, publicación y concurrencia. Liberar
   capacidad solo tras comprobar la eliminación efectiva y su ledger, separando
   bytes físicos recuperados de reservas conservadoras. Nunca poner contadores a0.
   Soft-delete y copias todavía retenidas pueden seguir generando costes.

**Bloqueo real del backend v1 actual:** `inspect` verifica el recibo leyendo su
snapshot y fotos. Una TTL ingenua de snapshots rompería reintentos/confirmaciones.
El servidor tampoco conoce todos los candidatos offline de otros dispositivos.
La siguiente entrega debe resolver pines y prueba de recibos/tombstones compatible,
conservando ID/hash/resultado y rechazo de reutilización, antes de eliminar cualquier
fuente que un reintento necesite. No se cambia aquí el protocolo remoto v1.

No crear ahora reglas de ciclo de vida ni TTL. Borrar Auth o una cabeza no elimina
los objetos ni sus referencias. Si faltan referencias, pruebas, capacidad o una
copia recuperable aprobada, conservar datos y detener nuevas escrituras/admisiones:
no liberar espacio simulando una poda correcta. Los archivos temporales en nube
cuentan en los costes; mover todo a un archivo indefinido no demuestra ahorro.

Downgrade365→30: no purgar inmediatamente historia o fotos adquiridas. Proponer
aviso y gracia de30 días para exportar, más protección de activos/candidatos;
la gracia y el tratamiento posterior necesitan aprobación y pruebas. Las fotos ya
guardadas mantienen lectura/exportación conforme al derecho existente. Una
restauración no debe descartar silenciosamente hechos fuera de ventana ni eludir
cuotas: debe explicar su cobertura y conservar la fuente. Estas rutas no se activan.

## Guardados normales y protecciones técnicas

No existe una cuota comercial de guardados diarios o mensuales en ninguno de los
planes. `dayOperations`, `monthOperations` y totales se mantienen para observar
uso y reconocer reintentos; el contador mensual no bloquea publicaciones.

Guardas técnicas iguales para ambos planes:2.000 operaciones nuevas/UID/día,
10.000 globales/día;240 RPC/UID/minuto y12.000/día; global600/minuto y60.000/día.
Transferencia contabilizada256 MiB/UID/día y2 GiB globales/día. Son cortacircuitos
antiabuso/de costes, no prestaciones del plan, guardados disponibles o promesas de
uso ilimitado. Un mismo ID/huella no vuelve a reservar una operación. Los intentos
rechazados admitidos pueden consumir reserva/RPC como antes; no se reembolsan ni
reinician contadores de ensayos. A/B anteriores mantienen además su presupuesto
experimental24 operaciones/64 MiB, sin convertirlo en cuota comercial.

Hipótesis inicial para revisar:20 personas ×200–300 cambios/día son4.000–6.000
publicaciones; con inspect/save/status y lecturas interactivas, unas13.000–24.000
RPC/día. Hay margen frente a60.000, sujeto a capacidad de una única instancia.
Tres lecturas internas de un snapshot de50 KiB ×300 cambios son unos44 MiB/UID/día;
las fotos y exportaciones elevan esa cifra. Son estimaciones, no mediciones. No se
certifica que todo tamaño/frecuencia encaje; archivos de varios MiB requieren
medición y archivo/retención antes de beta externa.

Las reservas32/128 MiB y el tope global3 GiB siguen protegiendo costes: **sin GC
seguro aún pueden agotarse** y bloquear escrituras normales por bytes, aunque no
haya cuota comercial de guardados. No se promete que30/365 días ya quepan en esos
bytes. Verificar capacidad y ajustar una política aprobada es condición de abrir
externos; no falsear contadores para evitar ese límite. El nuevo techo de2 GiB/día
serían60 GiB/30 días si todo fuera transferencia real; a un supuesto USD0,12/GiB,
USD7,20 solo en salida, sin incluir otros servicios/cuotas gratuitas. Es exposición
potencial, no estimación de gasto esperado ni precio actual verificado: el dueño
debe aprobarla frente al presupuesto y métricas reales antes de activar.

Los formularios ya agrupan cambios en un guardado; borradores/notas tienen
checkpoints durables. No se añade debounce de publicaciones ni se fusionan comandos
ya enviados. Para agrupar más en la siguiente entrega: persistir primero cada
cambio local por UID/base, sellar un único comando/ID antes de enviarlo, conservar
orden y candidato en vuelo, nunca marcar confirmado un grupo parcialmente escrito.
Los recibos confirmados no se agrupan retroactivamente. Esta PR mantiene el modelo
probado para no introducir una cola distinta durante el ajuste comercial.
