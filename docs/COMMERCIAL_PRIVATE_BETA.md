# Beta privada del Planner v1 · issue #46

Ampliación optativa posterior: [guardado continuo de beta privada](COMMERCIAL_ASYNC_SAVE.md).
El propietario confirmó el ensayo real exclusivo de D sobre57f4259: red lenta,
recarga, desconexión física con candidato durable y conflicto entre pestañas con
ambas exportaciones verificadas; primera rama reconciliada. Cierre observado
**remotev1-00014-vog/ad46**, controles cerrados y uso conservado. Detalle visual de
«Protegiendo cambios» pendiente; pruebas de Codex y evidencias históricas siguientes
se conservan separadas. No se modifican las precondiciones00012 del código.

Cierre histórico posterior de PR49 comunicado por el propietario: **remotev1-00012-baf**,
código cerrado ad46; [identidad completa, evidencia y límites](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md).
La tabla00010 y los resultados PR47 siguientes son históricos; no se cambian los
pines del código. La eliminación posterior de E se documenta en
[PR50](COMMERCIAL_ACCOUNT_ERASURE.md); el ensayo PR51 no reutilizó esa cuenta.


**Ensayo real de PR47 completado y cerrado, según el propietario**, sobre el
commit funcional `a19ea3acf51841a1c79c284f025cc047d3af525c`. Esta actualización
solo registra su evidencia: Codex no repite pruebas, auditorías, compilaciones,
solicitudes a servicios ni despliegues, ni cambia código, configuración o datos.
El cierre del ensayo no autoriza usuarios externos ni resuelve los pendientes
de retención, eliminación, consulta con candidatos y preparación comercial.

## Evidencia real del propietario sobre la versión final

Los resultados siguientes son el informe del propietario y sus observaciones de
la interfaz/operación. No son ejecuciones independientes de Codex ni certificaciones
firmadas. Las pruebas locales y simuladas anteriores conservan su autoría y alcance.

| Preparación y ensayo | Evidencia comunicada |
| --- | --- |
| Emuladores finales | 3/3 aprobados, Node 24.22.1, sobre `a19ea3acf51841a1c79c284f025cc047d3af525c` |
| Plan generado | Node 22.23.5 |
| planHash del ensayo ejecutado | `c0f101fb23187650fe7b48df987aaa2dc7061899d6a23ae8ce58b80122a78955` |
| releaseHash de ensayo | `7189251489963f209269520b3543b780db0c879017b98181d12b1f1c4cfc96ce` |
| Despliegue de ensayo verificado | `remotev1-00009-laz` |

No se comunicaron build/digest/fingerprint de 00009 ni se inventan esos metadatos.
El plan anterior de 4e09a51 se conserva como historia; el plan de la tabla es el
que el propietario comunicó para el ensayo final, no una autorización reutilizable.

| Comprobación real | Resultado y alcance |
| --- | --- |
| Admisiones y datos propios | A y B conservaron acceso a sus propios datos; X quedó fuera de las admisiones; C fue creada y admitida expresamente por el propietario. |
| Planner habitual de C | Guardado, persistencia después de recargar, límite de metas Gratis, recuperación de candidato y restauración de revisiones comprobados. No se añaden pruebas de identidad/hash no comunicadas. |
| Exportaciones | HTML, JSON y respaldo v1 comprobados; HTML con fotografía consultable sin Internet. La cobertura sigue siendo una revisión confirmada, no el archivo histórico completo. |
| Premium temporal de C | Concesión, foto guardada, revocación y regreso a Gratis comprobados; se conservó la foto anterior, se restringieron nuevas fotos y se permitió guardar texto. |
| Reservas y presupuestos de A/B | Conservados, sin reinicio. No se deducen nuevos saldos ni se amplía el ensayo anterior. |
| Pausa de escrituras | Modificación rechazada, candidato pendiente durable y existencia de datos confirmados comprobadas. **No prueba igualdad exacta del contenido anterior después de recargar:** el bloqueo de navegación impidió comprobarla directamente. |
| Cierre administrativo | Primer cierre detenido por estado administrativo no coincidente; diagnóstico de solo lectura confirmó ausencia de recibo. Cierre posterior confirmado con estado actualizado y el mismo identificador de operación, sin resets ni borrados. No se presenta como reintento automático. |
| Cierre definitivo | `enabled:false`, `writesEnabled:false`, `admissionsEnabled:false`, `admitted:3`, `usagePreserved:true`. Rechazo de acceso remoto comprobado con B. |

Las tres admisiones permanecen registradas; no se afirma eliminación o
deshabilitación de cuentas Authentication. La pausa no demuestra una experiencia
completa de solo lectura desde la UI cuando hay un candidato pendiente. Esa mejora
queda abierta sin invalidar la evidencia histórica de otros ensayos.

## Nueva identidad operativa cerrada observada

Rollback e inspección independiente comunicados por el propietario:
`beta-closed-observed`, **7/7 controles verificados en cada operación**.

| Dato | Valor |
| --- | --- |
| Release cerrada corregida | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |
| Revisión cerrada observada al concluir PR47 (histórica) | `remotev1-00010-nav` |
| Build | `dc2a97e3-16f9-45f5-b9df-e074fbaf58c1` |
| Digest | `sha256:f016289e004cfd7bbb430b6063cbe4a996b1f574bd9916caf47b444a6febe74c` |
| Fingerprint | `d8b85be94799a0115dbd42a04c5bf414b484e44410faafd3b6809e54b68b13f6` |

Hosting habitual restaurado mediante `firebase.staging.json`: compilación correcta,
despliegue de **13 archivos** y comparación exacta del HTML remoto con
`dist-staging/index.html` satisfactoria, según el propietario. El backend quedó
cerrado y la variante beta dejó de ser el Hosting habitual. No se repiten esas
operaciones durante este cierre documental.

**No reejecutar los comandos archivados más abajo.** `private-beta-release.cjs`
continúa fijando 00008 como base inicial del ensayo; el proveedor histórico
`approvedClosedRelease()` conserva 00006. Esta documentación no cambia el destino de esos
proveedores, el plan ejecutado ni sus huellas. 00009 es la revisión de ensayo,
00010 el cierre observado posterior; no son sustitutos de las precondiciones
iniciales. Se mantienen las identidades PR35/41/43/45 y sus evidencias originales.

La próxima entrega deberá adoptar 00010 como base operativa revisada y conservar
datos, fotografías, reservas, cuotas, recibos, tres admisiones y uso acumulado.
No inicializar de nuevo controles existentes, reciclar cupo ni borrar datos para
hacer coincidir un procedimiento anterior. Cualquier nueva operación necesita
plan y consentimiento independientes; no se solicita otra inspección ahora.

## Pendientes después del ensayo

1. Aplicar la retención provisional de actividades 30 días Gratis/365 Premium,
   archivo histórico descargable y recuperación comprobada de capacidad.
   Todavía no hay eliminación automática ni garantía de espacio liberado.
2. Implementar y probar eliminación segura/verificable por UID antes de usuarios externos.
3. Permitir consultar datos confirmados en modo solo lectura con un candidato
   pendiente, sin aceptar cambios incompatibles ni perder el candidato.
4. Localizar la verificación de correo al español, mejorar el aspecto del HTML
   y eliminar información duplicada del plan. La consulta offline del HTML sí fue
   comprobada; su pulido visual queda pendiente.
5. Privacidad, condiciones, pagos, suscripciones, soporte y publicación comercial;
   13 avisos moderados de desarrollo, pin temporal tar, BUG05 y seis TODO históricos.

## Historial de implementación y procedimiento del ensayo ejecutado

Las secciones siguientes conservan decisiones, pruebas anteriores y el recorrido
ya ejecutado. Sus comandos y estados iniciales **no son instrucciones actuales**
para reabrir el ensayo ni para volver a desplegar desde 00008.

Base `01887534a6fc3005561df8709ce2ebbf2e1f6725`, PR45 fusionada.
Implementación aislada, **cerrada por defecto**. Ninguna operación de Firebase
real, cuenta, permiso, cuota, dato o Hosting se modifica durante el desarrollo.
No incorpora historial v2, pagos, anuncios ni sincronización automática.

## Experiencia y arquitectura

El artefacto beta abre Fullhouse con correo/contraseña, registro, verificación,
recuperación de acceso y cierre de sesión. Registrarse no concede acceso a datos.
Auth verificado y App Check Enterprise preceden la admisión de servidor. El usuario
no introduce hashes, claves ni configuración de operador. Se reutilizan Planner,
`plannerPort`, `RemoteSession`, recibos/CAS, `DurableWorkStore`, borradores,
procesamiento fotográfico y política de medios/derechos existentes.

No se impone una cuota comercial diaria o mensual de guardados. Las guardas
técnicas son iguales para ambos planes y no se ofrecen como prestaciones. El plan se consulta al servidor:
cantidades, reserva acumulada, pausa y derecho a nuevas fotos. No se confía en un selector Premium del navegador.
Los cambios se anuncian como confirmados después de comprobar el recibo y la
huella. Un error de cuota o permiso conserva el candidato, con exportación y
recuperación explícitas. Conflictos no se resuelven automáticamente. Las revisiones
se eligen por número/fecha, sin escribir sus IDs; el servidor recorre hasta20
metadatos propios por página, sin descargar fotos para enumerarlos.

`beta/` se empaqueta aparte con el backend v1 y `remote-staging/media.cjs`, sin
modificar sus bytes ni los de la release cerrada. La configuración habitual de
staging y GitHub Pages siguen locales. `firebase.private-beta.json` es una
**alternativa optativa solo Hosting**, sitio fijo fullhouse-staging, sin Functions,
reglas o conexión a workflows. El propietario la publicó durante el ensayo y
después restauró Hosting habitual, como se registra arriba.

Los diarios beta usan `fullhouse-private-beta-v1`, separados por proyecto/UID y
alcance; no adoptan `fullhouse-v01`, alias, diarios locales de cuenta ni pendientes
PR41/43/45. Las revisiones propias del servidor sí se consultan expresamente al
abrir una sesión; una cuenta vacía se confirma mediante lectura, sin datos ejemplo.
La importación v1 desde Ajustes es explícita, usa el mismo candidato/CAS y cuotas
que la API directa. Las guardas PR19 de Planner permanecen intactas. Ninguna
importación o cambio de cuenta ocurre al cargar la página.

## Admisión y controles

- `privateBeta/control`: política aprobada por hash, datos/escrituras/admisiones
  separados, cupo y capacidad asignados, contadores globales. Defaults cerrados.
- `privateBetaMembers/{uid}`: admisión de operador con ID estable, revocable;
  el runtime exige `synthetic:true` en esta entrega. No hay endpoint de autoinvitación.
- `privateBetaUsage/{uid}` y `reservations/{operationId}`: uso y reservas durables.
  `privateBetaAdminOperations/{id}` confirma comandos administrativos idempotentes.
- Los clientes no leen/escriben estos documentos directamente. Reglas deny-all
  existentes sin cambios; Functions utiliza la identidad runtime ya acotada.
  No hay operaciones IAM ni nuevos roles propuestos. El operador utiliza la sesión
  temporal existente de Cloud Shell; nunca una clave JSON.
- Admisión/cupo son transaccionales. Revocar no recicla cupo ni bytes: se conservan
  los datos y su coste hasta disponer de una eliminación segura. Abrir lectura no
  abre escrituras; pausa conserva lectura, cierre bloquea nuevas llamadas de datos.
  Las peticiones ya en vuelo pueden acabar; no es cancelación retroactiva.

**Usuarios externos bloqueados:** `externalUsersAuthorized:false` no puede
cambiarse a true dentro del contrato actual. `policyApproved`, `remoteEnabled`,
`clientEnabled` y `deploymentAuthorized` siguen false en `beta/settings.json`.
El runner prepara un candidato optativo; exige los interruptores de entorno
`FULLHOUSE_REMOTE_STAGING_ENABLED` y `FULLHOUSE_PRIVATE_BETA_ENABLED` en1,
además de controles de datos. Backend/política solo son habilitables
bajo aprobaciones independientes; no activa controles. La compilación del cliente
por defecto también está cerrada. Un ensayo sintético no autoriza la beta externa:
faltan eliminación efectiva probada y privacidad/retención aprobadas en otra entrega.

## Límites propuestos, pendientes de aprobación

Valores parametrizados en `beta/settings.json`; se pueden reducir dentro de los
máximos revisados. Cambiarlos invalida el hash de política y exige revisión de
controles, nunca reseteo o actualización silenciosa.

| Límite | Gratis | Premium |
| --- | --- | --- |
| Metas activas / totales | 3 / 30 | 50 / 300 |
| Rutinas actuales | 5 | 50 |
| Nodos por rutina, incluidas variantes/subpasos/inactivos | 10 | 100 |
| Filas de calendario, incluidas revisiones recurrentes/segmentos | 200 | 1.000 |
| Texto del respaldo sin las fuentes de imágenes | 256 KiB | 1 MiB |
| Respaldo v1 completo, imágenes incluidas | 8 MiB | 8 MiB |
| Nuevas imágenes | No | JPEG/PNG/WebP; 600.000 bytes de data URL por imagen, aprox.450 kB decodificados |
| Inventario acumulado de medios, contrato existente | Solo conservar/leer/exportar | 100 imágenes únicas, 200 referencias, 50 MiB de fuentes |
| Reserva acumulada de revisiones/objetos/intentos | 32 MiB | 128 MiB |
| Guardados diarios / mensuales comerciales | Sin cuota por cantidad | Sin cuota por cantidad |
| Historial de actividades previsto en nube, aún sin aplicar | 30 días | 365 días |
| RPC técnicos por minuto / día UTC | 240 / 12.000 | 240 / 12.000 |
| Transferencia técnica contabilizada por día UTC | 256 MiB | 256 MiB |

Cortacircuitos técnicos (no cuotas de venta):2.000 operaciones/UID/día y10.000
globales/día; no hay tope mensual. Global600 RPC/minuto,60.000/día y2 GiB/día
de transferencia. Los contadores anteriores se conservan, con ventanas UTC y
reservas idempotentes, sin reinicio de totales/uso ni ampliación de ensayos.
[Contrato de retención y exportación](COMMERCIAL_ACTIVITY_RETENTION.md) distingue
las actividades30/365 de las revisiones técnicas y explica el margen/coste.

Activo significa status distinto de `achieved`, como `goalStatus` del Planner;
submetas cuentan. Rutinas v1 no tienen estado de archivo: cuentan todas las
plantillas actuales. Cada nodo/variante cuenta, aunque no se elija ese día;
no se acepta dividir en árboles o usar IDs como `__proto__` para eludir el límite.

Si un documento anterior excede cantidades/texto, se permiten valores iguales o
menores **en cada dimensión**; para pasos, la comparación se hace por ID de rutina.
Una restauración/importación no puede agravar el exceso frente a la cabeza actual,
aunque el contenido estuviera en una revisión antigua. No se borra ni normaliza
el respaldo. Cambiar estados o eliminar de planificación no elimina su historia.

La reserva es una cota conservadora, **no almacenamiento físico medido**: se carga
la instantánea más todas las fuentes de foto del comando, aunque alguna se reutilice.
Restore reserva17 MiB conforme al contrato anterior. Errores pueden dejar objetos
inmutables huérfanos; se conservan y su reserva no se devuelve automáticamente.
La reserva se crea antes del upload. Reintentos idénticos no vuelven a cargarla;
reutilizar el ID con otro comando se rechaza. Si la reserva acumulada se agota,
cualquier escritura adicional aumenta ese recurso: se bloquea hasta una decisión
explícita, incluso si reduce metas. Lectura, recibos, historial y exportación no
dependen de cuotas de escritura ni del nivel; sí del acceso y presupuesto de
transferencia independientes. No se promete lectura ilimitada sin coste.

Todas las operaciones pasan la admisión y el límite RPC antes de validar el JSON
grande. La TX que publica cabeza/revisión/recibo revalida invitación, pausa,
derecho vigente, cuotas y base. La política de medios se revalida en esa misma TX.
Dos peticiones concurrentes no pueden ganar el mismo cupo, base ni reserva.
No hay borrado ni actualización parcial de la cabeza al fallar. Si falla la
confirmación tras el commit, se inspecciona el recibo, sin afirmar rollback.

## Capacidad, abuso y costes para10–20 invitados

Cupo máximo20, asignación128 MiB por admitido (incluso Gratis para dejar margen de
nivel sin sobreasignar), hasta2,5 GiB comprometidos, reserva global3 GiB. RPC global
600/minuto y60.000/día; transferencia global2 GiB/día. La TX global serializa
admisiones y cargas; es deliberado para20 personas, no una propuesta de gran escala.
Se mantienen Node22, us-central1, min0/max1 instancia, concurrencia1,512 MiB,
CPU0.3333 y timeout60s. No hay peticiones periódicas de sincronización: consultar
plan/historial y guardar son acciones explícitas. Las guardas de servicio cuentan
comandos nuevos/RPC, no teclas; recibos y reservas también tienen coste de metadatos.

Escenario ilustrativo, no medición:10–20 personas,10 guardados/día de50 KiB de
texto, unos150–300 MiB de revisiones/mes, más fotos únicas y metadatos. La
retención sin GC hace que32 MiB equivalgan a unas650 instantáneas de50 KiB, no a
un número garantizado de meses; restore y reintentos fallidos consumen margen.
En el tope global3 GiB, con un supuesto orientativo de USD0,02/GiB-mes de Standard
regional, solo objetos activos rondarían USD0,06/mes.2 GiB/día equivalen a60 GiB
por30 días: con USD0,12/GiB serían USD7,20 si todo fuera salida facturable. Son
supuestos de cálculo, **no cotización actual verificada ni total de factura**;
las transferencias internas contabilizadas también reducen esta cuota conservadora.

Firestore cobra lecturas/TX/reintentos/escrituras; history admite20 documentos por
RPC. App Check/reCAPTCHA Enterprise, Auth, Run/Functions, Build, Artifact Registry,
logs y objetos huérfanos/soft-delete suman. El presupuesto previo ~100MXN y las
alertas no son un techo. Antes del ensayo el propietario debe comprobar tarifas,
uso restante y moneda en [Storage](https://cloud.google.com/storage/pricing),
[Firestore](https://cloud.google.com/firestore/pricing),
[Functions](https://cloud.google.com/functions/pricing),
[Build](https://cloud.google.com/build/pricing),
[Artifact Registry](https://cloud.google.com/artifact-registry/pricing) y
[App Check](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider).
No se repite una auditoría de precios/infraestructura en esta entrega.

App Check, Auth, invitaciones y contadores reducen abuso de usuarios autorizados;
no evitan todo coste previo a la admisión, JSON del framework, intentos de Auth,
App Check válido abusivo ni tráfico de no invitados. maxInstances1 limita
concurrencia, no gasto mensual. La saturación global puede pausar usuarios
legítimos. Parar admisiones o escrituras no equivale a apagar costes de servicios
ya creados. No prometer un límite financiero duro.

## Conservación de PR45 y base de reversión

Nueva base operativa separada en `scripts/private-beta-release.cjs`:

| Dato observado, comunicado por propietario en PR45 | Valor |
| --- | --- |
| Release cerrada | `ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15` |
| Revisión | `remotev1-00008-mex` |
| Build | `d6d3daaa-88ba-4be1-ac52-609147ea6d6b` |
| Digest | `sha256:539e9b88ab8b1de785c06a3e066724de84a478aa6ecc529762500b402a049d6b` |
| Fingerprint | `f904a383683290c92bc8c5dda6f757d1e2055eef4bbcb58a5eca4255ab87a575` |

La base/plan históricos PR45 permanecen fijados en00006; no se reescriben. La beta
no reutiliza ese runner ni exige cabezas textuales o derechos ausentes. Para A/B
anteriores, la admisión comprueba controles trial505d657c cerrados, cabeza propia,
inventario de medios completo y uso válido, sin escribirlos. Conserva foto,
revocación, recibos y revisiones. Copia el suelo de uso a los contadores beta y
mantiene además los techos originales24 operaciones/64 MiB: **no amplía ni
reinicia el ensayo consumido**. La parte histórica se carga conservadoramente
al mes de admisión; solo contadores temporales cambian de ventana UTC, nunca
`totalOperations` o `reservedBytes`. Si no queda capacidad, usar otra cuenta
sintética nueva bajo autorización; no borrar datos ni editar contadores para pasar.

## Retención y exportaciones: contrato provisional, sin eliminaciones

La [política separada](COMMERCIAL_ACTIVITY_RETENTION.md) fija actividades30 días
Gratis/365 Premium como objetivo futuro, no aplicado (`retention.enforced:false`).
No son días de revisiones técnicas. Ambos planes pueden descargar HTML offline,
JSON estructurado y respaldo v1 completo de una revisión confirmada consultada;
no es el archivo completo de todas las revisiones o fuentes. No filtra datos
anteriores/futuros ni cambia los backups existentes. La siguiente entrega deberá
implementar archivo histórico y eliminación segura; no se añaden TTL ni GC aquí.


Inventario por UID: cabeza, todas las revisiones/recibos y fuentes inmutables en
`users/{uid}/`, `mediaUsage`, derechos en `billingEntitlements`, admisión/uso/
reservas beta y metadatos históricos de ensayo; también cuenta Auth, IDB,
preferencias y copias exportadas en dispositivos. Storage soft-delete conserva
objetos durante7 días según el inventario previo del propietario; no se modifica.

Durante este ensayo no hay caducidad ni GC automático. No se promete retención
indefinida gratuita: una cuenta llena queda sin nuevas escrituras. Exportación v1
propia/íntegra y paquetes pendientes siguen disponibles bajo autenticación/acceso
y cuotas de transferencia; downgrade no oculta fotos anteriores. El cierre
operativo puede bloquear HTTP; la reapertura de solo lectura requiere autorización.

Propuesta para aprobar después: revocar admisión/escrituras, ofrecer exportación,
confirmar identidad y consentimiento, inventariar snapshots/medios/recibos y copias,
eliminar de forma recuperable/idempotente con verificación por UID, tratar Auth,
derechos, soft-delete y copias externas explícitamente. No basta borrar la cabeza
o Auth: dejaría objetos, cuotas y datos personales. **Ese flujo de eliminación
no está implementado aquí; bloquea usuarios externos y cobros**, junto con
privacidad/retención aprobadas, soporte y pagos. Capacidad comprometida no se
recicla hasta revisar esa eliminación; se detienen admisiones si no cabe otra.

## Verificación focalizada

### Actualización comercial posterior a4e09a51

**Propietario:** Cloud Shell sobre `4e09a515b7efe358bdff82096e6aebab1f34f659`,
Node24.22.1, emuladores3/3 aprobados, sin fallos/omisiones/TODO. Plan offline
correcto en Node22.23.5. No se comunicó una huella de plan: conservarlo como
historia privada, sin atribuir esa ejecución a Codex ni inventar su hash.

**Codex, versión modificada:**19/19 locales/sintéticos en Node24 y19/19 Node22,
TypeScript remote-client y build beta. Se prueban ausencia de cuota comercial,
cortacircuitos/counters intactos, exportación HTML/JSON/v1 en ambos planes con
cuota de escritura agotada, escape de contenido, huellas, registros antiguos y
futuros y rechazo del plan anterior sintético. Chromium tres perfiles1280/390
interceptados agrega descarga de los tres formatos y apertura HTML offline.
No se repiten suites generales, auditorías, Framework o servicios reales.

Al preparar el ajuste, la evidencia de emuladores era válida **para 4e09a51** y no
se extrapoló al cambio de política/backend. El propietario confirmó después 3/3
en a19ea3a y el ensayo real cerrado, registrados al inicio. En esta fase previa
Codex no tocó contadores ni datos reales.

### Comprobaciones anteriores, conservadas, no repetidas ahora

Codex, ejecuciones locales anteriores (no Firebase real):

- 15/15 Node24.22.1 y15/15 Node22.23.5: cuotas/árboles/API/restore, downgrade,
  cupo/races, reservas, fallos, preservación de foto/uso previo, gates y builds.
- 3/3 Functions Framework/Node22: arranque cerrado sin aliases legacy, Auth y
  App Check independientes con verificadores sintéticos antes de clientes de datos,
  proyecto contradictorio rechazado. Sin sockets salientes ni ADC.
- 63/63 regresiones focalizadas de cliente, durabilidad, Planner conectado, medios
  y handoff; no son una ejecución de todas las suites históricas.
- TypeScript público, Auth y remote-client correctos; `app.tsx`/`app.js` coinciden.
- Chromium, tres perfiles,1280/390px, SDK real y tráfico interceptado: acceso
  habitual sin campos de operador, retorno tras verificar correo/restablecer contraseña,
  no invitado, cuota/candidato, recarga tras
  descarte controlado del acuse, recibo sin segundo cargo, aislamiento,
  selector/restauración, foto Premium mediante selector habitual, informes sin
  contenido y teclado. No es Firebase real ni teléfono físico.
- Emuladores nuevos: **bloqueados antes de ejecutar3 casos** por descarga fallida
  de Firestore Emulator1.22.0. No se sustituyen por los resultados PR45 ni por
  puertos simulados. El propietario comunicó después3/3 sobre4e09a51, como se
  distingue arriba, y posteriormente 3/3 sobre a19ea3a. No se solicita repetirlos.

Firefox/WebKit/teléfonos físicos no probados. Se conservan13 moderados de desarrollo,
pin temporal tar7.5.21, BUG05 y seis TODO, sin nueva auditoría ni dependencias.
Los ensayos reales PR35–45 son evidencia histórica del propietario; no se repiten
ni se atribuyen a estas pruebas. Informes cliente requieren revisión humana, no
son atestaciones firmadas. El ensayo real de este flujo se completó después
según el propietario, con los límites de evidencia recogidos al inicio.

## Nuevo plan obligatorio antes de cualquier autorización

El plan generado sobre4e09a51 queda como evidencia histórica y **no autoriza esta
versión**. Backend/settings, catálogo de controles y cliente cambian: el runner
rechaza su aprobación/hash aunque las credenciales o el código cerrado de rollback
sigan siendo los mismos. No sustituir hashes dentro del plan viejo ni resetear
controles existentes para que coincidan con la nueva política. No hay migración
automática de un control beta con hash de política distinto.

## Próximo paso: solo comprobaciones offline/emuladas en Cloud Shell

**Secuencia histórica completada por el propietario; no volver a ejecutar.**
No sustituye la futura adopción revisada de00010 ni autoriza nuevas operaciones.

Conservar cambios locales si `git status` no está limpio. No reset/clean.

```sh
cd ~/fullhouse
git status --short
git fetch origin
git switch --detach origin/feat/commercial-private-beta-v1
nvm use 24
# Solo si faltan dependencias: npm ci --ignore-scripts
npm run test:private-beta
npm run check:remote-client
npm run test:private-beta:emulator
nvm use 22
# Solo si faltan dependencias backend: npm ci --prefix remote --ignore-scripts --engine-strict
# Conservar también el archivo de plan original fuera de Git, sin editarlo.
# Archivar los artefactos anteriores antes de regenerar:
node <<'NODE'
const fs=require('node:fs'),{randomUUID}=require('node:crypto');
for(const p of ['dist-private-beta-candidate','dist-private-beta-page'])
  if(fs.existsSync(p))fs.renameSync(p,p+'-evidence-'+randomUUID());
NODE
npm run plan:private-beta
```

Comunicar commit, Node, casos/pass/fail/skip/TODO y salida, sin tokens/UID. El plan
no usa red; contiene hashes e identidades públicas, no habilita nada. Para repetir
tras cambios conservando un artefacto distinto, archivar el directorio ignorado
`dist-private-beta-candidate` con nombre nuevo; no borrar originales ni modificar
su contenido para forzar hashes. No hay otra auditoría histórica obligatoria.

## Un único ensayo real posterior, requiere autorización independiente

**Recorrido original ya ejecutado y cerrado.** Se conserva para trazabilidad;
los resultados y límites reales están al inicio, no se deducen de esta lista.

1. **Aprobar** cupo/cuotas/escenario de coste para solo cuentas sintéticas. Dar
   consentimiento separado a lectura de estado, deploy, controles, concesión de
   ensayo si corresponde y Hosting. No autoriza clientes externos ni cobros.
2. **Preparar** plan nuevo con `npm run plan:private-beta`. El operador conserva
   planHash/releaseHash fuera de Git. Con Node22, sesión gcloud existente y SDK592,
   invocar `inspect-base`: exige los siete controles reutilizados y la identidad
   exacta00008, más control505d657c cerrado; no inventariar toda la infraestructura.
3. **Deploy optativo** mediante el runner, sin IAM ni reintentos automáticos.
   Devuelve `beta-release-verified` y siete controles. `inspect` verifica después
   una operación incierta; no volver a desplegar sin inspección. Si cambió la base,
   detener. Se mantienen builder/runtime/repositorio/bucket/región/capacidad.
4. **Inicializar cerrado**, abrir solo admisiones y admitir explícitamente UID
   conocidos; comandos estables y estado esperado. Inicializar rechaza controles
   existentes; admitir rechaza cuentas ya admitidas. A/B previas mantienen suelo
   de uso y techo original; nueva cuenta sintética requiere creación personal y
   aprobación de propietario. Revocar no elimina nada ni reinicia cupo.
5. **Publicar UI optativa** con clave pública Enterprise fijada por operador,
   nunca introducida por usuario. Solo después de aprobar backend/Hosting y plan:

   ```sh
   # staging/private-beta-public.local.json ignorado: {"siteKey":"CLAVE_PUBLICA_ENTERPRISE"}
   nvm use 24
   node <<'NODE'
   const fs=require('node:fs');
   const c=JSON.parse(fs.readFileSync('staging/private-beta-public.local.json','utf8'));
   require('./scripts/build-private-beta-page.cjs').buildPage({enabled:true,siteKey:c.siteKey})
     .then(console.log).catch(e=>{console.error(e.message);process.exitCode=2;});
   NODE
   # Revisar archivos públicos; consentimiento independiente antes de ejecutar:
   # npx firebase deploy --project fullhouse-staging --config firebase.private-beta.json --only hosting
   ```

   Build anterior se conserva; no sobrescribirlo. Config Web local existente,
   sin claves privadas. La configuración habitual de Hosting no cambia.
6. **Abrir solo lectura**, luego escrituras, con comandos distintos aprobados.
   No hay acceso por registrar una cuenta. Ensayar la tabla inferior y exportar
   el informe seguro; comunicar únicamente resultados, no respaldos ni tokens.
7. **Revocar la concesión temporal de ensayo si se utilizó, pausar, cerrar y revertir**, sin tocar datos/uso. Rechazo UI se observa tras
   nueva llamada, no por el texto de un control. Restaurar Hosting habitual con
   `npm run build:staging` y su comando Hosting anterior bajo autorización propia.
   Conservar informe e identidad nueva del cierre; no fingir que se vuelve a00008.

### Invocación exacta del runner del operador (no ejecutar sin aprobación)

Cada acción utiliza los hashes del plan actual y consentimiento independiente;
el usuario final no ve estos pasos. Preparar `staging/private-beta-command.local.json`
ignorado, por ejemplo `{"action":"admit","uid":"UID_PRIVADO","operationId":"UUID_NUEVO"}`.
Para initialize/open-read/open-write/pause/close: `uid:null`. Para revoke: UID propio
que el propietario aprobó. No crear derechos con ese comando ni pegar UID en informes.

```sh
# Referencia después de autorización; no es un comando de activación implícita.
nvm use 22
beta_action=inspect-base
export FULLHOUSE_AUTHORIZE_PRIVATE_BETA="fullhouse-staging:$beta_action"
export FULLHOUSE_APPROVED_BETA_PLAN='HASH_COMPLETO_DEL_PLAN'
export FULLHOUSE_APPROVED_BETA_RELEASE='HASH_COMPLETO_RELEASE_BETA'
node scripts/private-beta-ops.cjs --inspect-base
```

Para cada acción posterior, cambiar `beta_action` y su variable de consentimiento
al mismo nombre (`--deploy`, `--inspect`, `--initialize`, `--admissions`, `--admit`,
`--open-read`, `--open-write`, `--pause`, `--close`, `--revoke`, `--rollback`,
`--inspect-closed`). Cuando se mutan controles se exigen además:

```sh
export FULLHOUSE_BETA_SYNTHETIC_POLICY_APPROVED=1
export FULLHOUSE_APPROVED_BETA_STATE='STATE_HASH_ACTUAL_DEVUELTO_POR_INSPECT_O_ULTIMA_ACCION'
export FULLHOUSE_APPROVED_BETA_COMMAND="$(node -e 'const fs=require("node:fs"),{hash}=require("./remote/contract.cjs"),{canonical}=require("./scripts/remote-staging-recovery.cjs"); console.log(hash(canonical(JSON.parse(fs.readFileSync("staging/private-beta-command.local.json","utf8")))))')"
# Solo la acción revisada y autorizada, con command.action idéntico:
# node scripts/private-beta-ops.cjs --admit
```

`admissions` no necesita comando de UID: solo abre el canal de admisión por
operador, nunca datos; requiere estado cerrado, hash y aprobación de política.
La inicialización devuelve estado nuevo; copiar su stateHash antes del siguiente
comando. El tráfico de usuarios también cambia el estado de uso: después de probar
la UI, ejecutar el `inspect` autorizado y usar su stateHash actual para pausar/cerrar.
Si cambia entre lectura y TX, detener y volver a inspeccionar bajo consentimiento,
sin reintentos automáticos ni edición de contadores. La identidad del comando y su hash no se reutilizan para otra acción.
Pausa/cierre/revoke siguen disponibles si falla el runtime. `rollback` exige beta
cerrada y admisiones cerradas, verifica la release beta que va a sustituir y usa
el mismo código cerrado corregido ad46e174; para rollback/inspect-closed fijar
`FULLHOUSE_APPROVED_BETA_RELEASE` al hash cerrado completo de la tabla, conservando
el plan beta aprobado. Siete controles verifican la nueva identidad posterior.
Ante fallo/interrupción: conservar recibos/artefactos, inspeccionar; sin retry,
borrado, reemplazo de función ni activación automática.

### Comprobación manual breve y observable

| Acción del propietario, solo después de autorizar | Dónde y resultado esperado | Qué comunicar |
| --- | --- | --- |
| Entrar con invitado; luego con X no invitado | Fullhouse habitual: acceso propio; X sin Planner/datos. No hay campos de plan/clave/hash | `phase`, plan y error de X; informe seguro del invitado |
| Crear/editar meta, rutina, evento y progreso | Planner y barra: confirmado, contenido propio tras recarga; datos A/B distintos | Informe seguro por cuenta y observación de persistencia |
| Superar cuota Gratis con una acción nueva | Error de cuota, candidato/exportación disponibles, versión servidor conservada | Tipo de límite y copia durable confirmada, sin contenido |
| Descargar historial HTML/JSON y respaldo v1 en cada plan | Abrir HTML sin conexión; JSON incluye source/data, respaldo conserva version:1. Alcance: una revisión confirmada; sin poda30/365 | Informe seguro y resultado de lectura; no publicar archivos personales |
| Elegir una revisión técnica anterior y restaurar explícitamente | Selector por fecha/número; nueva revisión confirmada, anteriores consultables | Resultado y verificación de contenido por propietario |
| Probar foto pequeña con derecho de ensayo de servidor válido y después revocado | Selector fotográfico habitual; Premium acepta, Gratis/revocado rechaza nueva foto, texto/antiguas fotos conservados | Informe y observación de lectura/conservación, nunca imagen |
| Pausar, consultar/exportar; cerrar y volver a consultar | Lectura permitida en pausa, escritura rechazada; cierre rechaza datos | Informe seguro, errores y estado de controles |
| Revertir código y retirar UI | `beta-closed-observed`7/7, Hosting normal, autorizaciones temporales retiradas | Revisión/build/digest/fingerprint nuevos y retirada de página |

Para Premium real **no se implementa un escritor de pagos**. El propietario deberá
aprobar una concesión `staging-owner` de servidor conforme al contrato existente
(version1, UID propio, tier premium, status active, revision estable, validFromMs/
validUntilMs de máximo24h), solo en una cuenta sintética sin derecho anterior.
No sobrescribir el grant revocado de PR45 ni un derecho de pagos. Revocar esa
concesión al terminar sin eliminarla. Esa escritura de Console necesita autorización
independiente; no se realiza aquí. Las pruebas locales usan derechos sintéticos.

## Decisiones antes de continuar

El ensayo sintético está concluido. La siguiente entrega debe adoptar 00010 sin
reinicios y resolver retención/archivo/capacidad y eliminación por UID, con los
pendientes de lectura y UX enumerados arriba. Para externos: privacidad,
condiciones, capacidad/costes y soporte aprobados. Para cobrar: derechos
confirmados por backend de pagos, suscripciones/cancelación, precios e
información comercial. Nada de ello se da por aprobado al fusionar este cierre.
