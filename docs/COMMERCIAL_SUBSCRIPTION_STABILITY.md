# PR55 · estabilidad, reapertura e investigación del ZIP

Base: `594dad0e0620d5491c9b7a5906523ef4a4e8ac68`.
Solo demostración local; backend observado `remotev1-00014-vog`, admisiones,
cliente real y pagos permanecen cerrados. No se ejecutaron operaciones reales.

## Cierre funcional comunicado por el propietario

Commit ensayado: `8f2341c43a4454dbcccc22eadc5aaf4f673f243a`.
**Implementación simulada aceptada funcionalmente: 14/15 satisfactorias en
Windows/Chrome.** La bienvenida opcional permanece sin comprobar; no se presenta
como15/15 ni como aceptación manual definitiva de esa función. El propietario
acepta avanzar sin otra iteración por las observaciones aplazadas.

| Fase del propietario | Resultado comunicado | Alcance y límites |
| --- | --- | --- |
| Inicial |17/17 con observaciones | Evidencia histórica; surgieron fallos de permisos. No fue aceptación final de estabilidad |
| Focalizada posterior |5/14 favorables, nueve sin comprobar | Bloqueos de consultas y reapertura; cinco aspectos visuales aprobados |
| Final de estabilidad sobre8f2341c |14/15 satisfactorias | Windows/Chrome; bienvenida opcional sin comprobar. Cierre funcional de la simulación |

Comprobaciones finales comunicadas por el propietario:

1. Acceso normal al Planner.
2. Contratación simulada de Premium.
3. Estabilidad después de cinco minutos de uso.
4. Cambios de pestaña sin desaparición del plan.
5. Fotografía añadida y guardado confirmado según la comprobación del propietario.
6. Recarga y nuevo acceso correctos.
7. Administración de suscripción disponible.
8. Explicación contextual de cancelación.
9. Conservación de Premium durante el período pagado.
10. Regreso a Gratis sin recargar.
11. Bloqueo inmediato de nuevas fotografías.
12. Conservación de fotografías anteriores.
13. Edición y guardado posteriores correctos.
14. Mejora visual de administración.

La foto y el guardado se registran **según la comprobación del propietario**.
No comunicó comprobaciones adicionales de hashes, recibos, informes técnicos,
identidad de candidatos o almacenamiento: no se le atribuyen. Esas garantías
solo mantienen la evidencia automatizada previa de Codex, con su alcance local.
No se han repetido pruebas, compilaciones, escaneos ni operaciones en este cierre.

Observaciones aplazadas por decisión del propietario:

- Administración disponible al regresar a Gratis: revisar posteriormente la
  distinción entre administración de una suscripción activa, historial financiero
  y resolución de pagos, preservando las gestiones legítimas. No se cambia ni
  restringe el comportamiento en este cierre.
- Ausencia de bienvenida observada: la bienvenida opcional queda sin aceptación
  manual definitiva. No se registra como comprobada ni se implementa otra iteración.

## Investigación de seguridad, sin ejecutar el archivo señalado

### Seguimiento de seguridad comunicado por el propietario

Evidencia posterior del propietario, **sin verificación independiente por Codex**:

- Amenaza retirada de las permitidas.
- Protección en tiempo real activa y antivirus actualizado.
- Examen completo sin amenazas pendientes.
- Análisis comunicado de VirusTotal con aproximadamente60 motores y cero
  detecciones; no verificado independientemente.
- Examen sin conexión omitido por decisión del propietario.
- Clasificación oficial de Microsoft pendiente.

Estos resultados no certifican un falso positivo ni ausencia absoluta de malware.
No sustituyen o amplían la investigación estática anterior. El ZIP de594dad0
permanece retirado; no se recomienda restaurarlo, crear excepciones o desactivar
protecciones. No se realizó un análisis nuevo de seguridad en este cierre.

### Investigación estática previa de Codex, conservada

Defender informó alerta grave/caballo de Troya sobre el ZIP de594dad0. El registro
comunicado no identifica familia ni archivo interno. El propietario informó una
comprobación en línea no concluyente y que llegó a ejecutar la demo; también una
excepción de permiso. Eso no demuestra un falso positivo ni una infección.
No se aconseja restaurar el archivo, permitirlo ni desactivar protecciones.
La retirada posterior de la excepción fue comunicada por el propietario, según
el seguimiento anterior; su clasificación por Microsoft continúa pendiente.
No volver a ejecutar ese ZIP durante la investigación.

Codex descargó **solo para lectura** el ZIP publicado en ese commit y verificó
SHA-256 `22026c80592296ae14462b56f85277d1dd951ec699b3bba28852690e528f5300`,
CRC/lista exacta de20 entradas y coincidencia con el blob de Git. El archivo de
Windows retirado por Defender no está disponible: no se certifica la identidad
de aquella descarga particular.

Se reconstruyó desde fuentes revisadas, sin ejecutar el ZIP señalado:19 archivos
idénticos; en `serve.cjs` solo varían etiquetas de módulos/comentarios con la ruta
temporal de esbuild, normalizadas de forma acotada. El resto del contenido es
idéntico. Lanzador: cambia al directorio propio, comprueba Node y ejecuta únicamente
`serve.cjs`; sin descargas, PowerShell, elevación, registro o tareas persistentes.
Servidor: loopback, Host/origen, lista pública exacta y CSP; sin ejecución de
comandos o proceso hijo. Stripe se incluye para firma y simulación, sin cliente
remoto conectado. No se encontró alteración inexplicada o instrucción añadida.

Tarballs oficiales de **esbuild0.28.2**, **@esbuild/linux-x640.28.2** y
**stripe23.3.0** comprobados por SRI SHA-512 fijado en los locks y por archivos
instalados:7+3+1646, sin diferencias/archivos extra. La copia de esbuild del
binario específico de plataforma se cotejó con ese mismo paquete. No se
actualizaron dependencias ni locks. No es una auditoría completa de la cadena
de herramientas; sus avisos de vulnerabilidad previos siguen pendientes.

En la investigación previa no había clamscan, YARA o Defender/mdatp disponibles;
**Codex no hizo un análisis antivirus ni confirmó un falso positivo**. La ausencia de anomalías de
empaquetado no es una certificación de inocuidad. Si cualquier nueva descarga
produce una alerta, detenerse y conservarla para revisión, sin excepciones.
No se modificaron los archivos con el objetivo de eludir detecciones.

[Registro legible por herramientas](measurements/subscription-594dad0-security.json).
`check-subscription-archive.py` solo lee/coteja contenido; nunca lo importa o
ejecuta. Las pruebas de navegador rechazan expresamente el hash señalado antes
de extraerlo. Los ensayos nuevos usan compilaciones nuevas de fuentes revisadas.

## Causa reproducida antes de corregir

La nueva compilación de las fuentes originales alcanzó el límite en la consulta
21 de pagos y241 de almacenamiento. Después de **65.001 ms reales**, ambas
seguían devolviendo `resource-exhausted`: las ventanas técnicas usaban el reloj
financiero detenido del7 de enero de2030. No dependía de tener un candidato viejo.

El cliente añadía consultas por foco/visibilidad/temporizador, eliminaba el plan
confirmado al actualizar y no tenía recuperación temporal controlada. Además,
la apertura del almacén exigía una consulta financiera antes de permitir leer
el espacio. Son causas distintas del conflicto de una base ausente tras reinicio.

## Corrección acotada

- Reloj financiero simulado para períodos/derechos; reloj operativo anclado a la
  hora real inicial y al tiempo monotónico transcurrido para ventanas, leases,
  idempotencia y fechas operativas. No puede retroceder; tampoco el financiero.
  Avanzar meses no renueva presupuestos técnicos. Se mantienen20 pagos/minuto,
  240 RPC de almacenamiento/minuto y todos los límites diarios/bytes existentes.
- Puertos opcionales internos `operationalClock` en pagos y `entitlementClock`
  en datos/medios. Sus defaults conservan el reloj anterior; el runtime real no
  se configura ni despliega aquí. No cambian documentos, recibos, candidatos,
  derechos ni esquemas de respaldo. Futuras releases requieren hashes y
  autorizaciones nuevos; no se reinterpretan las identidades históricas.
- Actualización de plan compartida y consolidada, con caché breve para consultas
  de foco/visibilidad y comprobación periódica mientras está visible. El último
  plan confirmado sigue visible durante la consulta y se marca como antiguo al
  fallar/vencer. Esa presentación no concede derechos.
- Espera progresiva5–60 segundos tras fallos; al recibir límite, espera al menos
  61 segundos, sin elevarlo ni reintentar cada evento. El siguiente ciclo visible
  comprueba de nuevo. Solo se repiten consultas; no se repite automáticamente un
  pago, cancelación o candidato rechazado. Administración vuelve al recuperar
  una comprobación financiera vigente. Checkout/Portal también tienen consulta
  acotada y reintento de lectura, sin repetir acciones monetarias.
- Consultas de permisos/plazo máximo8 s; transporte de la demo10 s. Una respuesta
  tardía no publica un plan de otra generación. Timeout de guardado no prueba
  rollback: el protocolo conserva candidato/ID/base y consulta recibo al reintentar.
- Fotografías: autorización nueva del almacén antes y después del trabajo
  asíncrono, independiente del plan visual y de la disponibilidad de consultas
  financieras. Fallo de datos o Premium terminado deniega. Servidor sigue siendo
  autoridad final. Originales y candidatos rechazados no se reescriben ni borran.
- Planner abre al verificar la identidad, permiso de datos, ámbito local y lectura
  íntegra; no necesita que la consulta financiera funcione. Un cierre o falta de
  permiso de datos sí bloquea. Al fallar la creación se cierra la conexión IDB
  parcial, conservando sus datos.
- Diagnósticos seguros distinguen consultas financieras, almacenamiento,
  inventario local, permisos/códigos, fase y candidato/base ausente. Una lectura
  fallida no equivale a cero objetos ni a un servidor vacío. No publican UID,
  correo, fotos, tokens o contenido de respaldos. «Todo guardado» acredita el
  estado de datos confirmado, no la disponibilidad del servicio de suscripción.

## Servidor reiniciado y candidato anterior

Solo cuando una lectura válida da cabeza ausente y el candidato exige una base
que no existe, se explica esa incompatibilidad. Puede ocurrir al reiniciar la
RAM de la demo; no se afirma que todo error de apertura sea un reinicio.

Exportar paquete pendiente/originales. Consultar los confirmados conocidos en
solo lectura cuando estén disponibles, sin presentarlos como la cabeza actual.
**Usar versión del servidor** exige confirmación; archiva la secuencia exacta
anterior antes de abrir la versión disponible, incluso si el servidor está vacío.
Cancelar no la cambia. No hay importación, borrado o reemplazo automático. Datos
de otra cuenta y `fullhouse-v01` quedan fuera del ámbito. El servidor demo no es
persistencia de nube: exportar antes de detenerlo sigue siendo imprescindible.

## Verificación y distribución

ZIP de revisión: **368359 bytes,20 archivos**. SHA-256:
`7a9535c65917150cfb2db41c661604a5a5a66d16212c9f45e6be94009606b072`.
[Distribución e instrucciones Windows](../examples/subscriptions/README.md).
El archivo anterior señalado solo se conserva como evidencia histórica, sin
volver a ejecutarlo. La compilación nueva no es una aprobación antivirus.

[Resultado seguro de Codex](measurements/subscription-stability-results.json),
separado de las fases17/17,5/14 y14/15 del propietario; resultados previos
conservados sin repetirlos en este cierre documental. Runner completo final
de aquella preparación: salida0;263.702 ms
reales,30 consultas de pagos y44 de datos observadas en la página (además de las
peticiones directas del ensayo de límites), seguido de reinicio/recuperación.
No se avanzó el período financiero durante la fase prolongada.

Pruebas de Codex:

- 49/49 focalizadas con Node24.22.1 y22.23.5:15 pagos,13 beta,7 permisos,
  7 estabilidad,3 inspección estática,4 artefacto/lista pública. Conservan
  validaciones de firma/idempotencia, cuotas, fotos, aislamiento y copia rechazada.
  Los nuevos casos comprueban reloj separado, expiración de ventanas sin avance
  financiero, lease/idempotencia, actualización sin parpadeo, espera, timeout,
  respuesta tardía/cambio de cuenta y permiso de datos independiente de pagos.
- TypeScript de Auth, remote-client y suscripciones aprobado.
- Chromium sobre distribución nueva extraída: sesión de más de tres minutos
  reales, consultas/foco/visibilidad/inactividad, foto confirmada, administración
  y cancelación después de usar el Planner; límites técnicos provocados y
  recuperación real de su ventana, recarga con consultas financieras limitadas,
  copia pendiente inmutable durante fallo de datos, confirmación posterior,
  expiración sin recarga y aislamiento. Sin modificar el reloj financiero durante
  la fase prolongada. El reinicio separado conserva/exporta la copia, cancelación
  intacta y archivo exacto antes de abrir la versión vacía consentida.
- Regresiones afectadas de Chromium: permisos/recuperación y veinte combinaciones
  de paletas/superficies reutilizadas, dos recorridos de pago, diez escenarios de
  acceso/IndexedDB/recursos y cuenta sin suscripciones1440/390. El ZIP final tiene
  inspección estática de20/20 entradas frente a su compilación revisada.

Los fallos del desarrollo del runner (argumento de evaluación y contexto de
navegador cerrado) no se clasificaron como defectos conocidos del producto. La
prueba de reapertura también detectó una carrera real de apartados plegables:
selección exclusiva nativa y apertura programática coherente la corrigen, sin
rediseño. No se ocultan bajo BUG05. Chrome/Windows físico, Firefox, WebKit y
móviles físicos **no ejecutados por Codex**. No hay antivirus disponible aquí.

Reproducción focalizada, con Node24 y herramientas ya instaladas:

```sh
npm run check:billing
npm run check:auth
npm run check:remote-client
node --test tests/subscription-archive.test.cjs tests/subscription-stability.test.cjs tests/subscription-permissions.test.cjs tests/billing.test.cjs tests/private-beta.test.cjs tests/billing-artifact.test.cjs tests/billing-demo-public.test.cjs
FULLHOUSE_BILLING_ZIP=examples/subscriptions/Fullhouse-Subscriptions-v1.zip npm run test:subscriptions:stability:browser
```

El runner completo usa varios minutos reales. `node tests/browser/subscription-stability.cjs --restart-only`
comprueba exclusivamente reinicio/recuperación y no acredita la sesión prolongada.
Python3 y Chromium solo son herramientas del entorno de pruebas; el ZIP final
necesita únicamente Node22/24. Los tests jamás deben usar el ZIP de594dad0 para
un ensayo de ejecución. La inspección estática sí admite leerlo:

```sh
python3 scripts/check-subscription-archive.py ZIP COMPILACION_REVISADA SHA256_COMPLETO
```

La compilación de comparación debe proceder de las fuentes y dependencias
revisadas de **la misma versión**. El checker no reconstruye, ejecuta, escanea
malware ni aprueba permisos. Diferencias fuera de etiquetas temporales acotadas,
archivos ajenos, duplicados, cifrado o SHA distinto se rechazan.

## Recorrido local de referencia (sin solicitud de repetición)

La aceptación funcional final14/15 consta arriba. Este recorrido se conserva como
referencia; no atribuye al propietario todos los controles técnicos de la tabla
ni solicita volver a ejecutar el ensayo. La bienvenida opcional sigue pendiente.

No usar el ZIP anterior alertado ni permitir nuevas alertas. Mantener protecciones;
la investigación de Defender sigue pendiente de clasificación. Antes de detener un
servidor anterior, exportar trabajo; su estado remoto es RAM. Extraer el archivo
nuevo en otra carpeta. Los pasos son locales, sin Firebase o Stripe reales.

| Hacer | Observar | Comunicar de forma segura |
| --- | --- | --- |
| Entrar con cuenta ficticia y obtener Premium simulado | Mi cuenta → Suscripciones; después Planner | Plan y pago confirmado, sin correo/contraseña reales |
| Usar Planner y cambiar pestañas/ventanas durante3–5 minutos | El plan permanece; no vuelve a «Comprobando» en cada foco | Tiempo aproximado, plan y si hubo errores; cinco aspectos visuales conservados |
| Añadir foto pequeña y guardar una nota | Estado de guardado e informe seguro | Confirmado/saved, sin pendiente, bytes de servidor verificados; foto visible sola no basta |
| Administrar y cancelar al terminar | Portal y fecha final; conservar Premium antes de esa fecha | Administración accesible y fecha mostrada, sin enviar datos del perfil |
| Recargar y volver a entrar con el mismo servidor abierto | Planner y datos confirmados | Acceso y copia conservados, sin borrar el navegador |
| Provocar un límite solo con el runner, no con clics repetidos | Último plan marcado antiguo; recuperación automática de consulta | Código/área/espera, sin modificar cuotas. Guardado pendiente requiere reintento explícito de recibo |
| Terminar período desde simulación | Gratis sin recargar; fotos anteriores y texto conservados | Fotos nuevas bloqueadas, foto anterior consultable |
| Otra cuenta en otro perfil y misma cuenta en otra pestaña | Espacios aislados y permisos propios | Resultado sin UID, tokens o exportaciones personales |
| Si hay candidato de un servidor reiniciado | Aviso de base ausente; exportar; cancelar o consentir Usar versión del servidor | Paquete anterior preservado/archivado y versión disponible abierta, sin importación automática |

El último paso solo debe hacerse con copias sintéticas nuevas y ya exportadas,
o dejarse a la regresión automatizada. No reiniciar un servidor con trabajo sin
conservar para provocar el caso. El informe de acceso distingue fallo local,
permiso de datos y estado; el informe de guardado distingue candidato/base y
consultas financieras. No enviar respaldos, fotos, contraseñas o tokens.

## Pendientes

Implementación simulada aceptada funcionalmente por el propietario14/15, con
las dos observaciones anteriores aplazadas. Pendientes bienvenida opcional y
clasificación oficial de Microsoft; sin permiso para restaurar/permitir archivos
señalados. La PR queda preparada para revisión y fusión por el propietario; este
cierre no la fusiona ni abre servicios. Sin suites generales, auditorías históricas,
servicios reales o cobros. Se mantienen Sandbox, política financiera/fiscal,
privacidad, custodia, soporte, tooling/tar, mejoras amplias de UX, BUG05 y los seis
TODO históricos. Un futuro despliegue necesita release/plan nuevos y autorización
independiente; el cierre observado00014-vog y los presupuestos reales no cambian.
