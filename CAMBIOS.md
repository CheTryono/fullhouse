# Aldante · cierre de IAM Bootstrap 03

El propietario confirmó IAM A–E. Quedan pendientes la comprobación integral de permisos efectivos y las aceptaciones con identidades reales. Se agruparon las instrucciones de despliegue cerrado y se añadió una conciliación local de movimientos en MXN. [Guía operativa](docs/COMMERCIAL_ALDANTE_BOOTSTRAP_03_HANDOFF.md).

# Aldante · identidad única y capacidad comercial

Variante optativa con una sola sesión de Datos, admisión individual firmada durante la operación y compactación por lotes con crédito reconciliado. Los topes siguen siendo provisionales. La continuidad de derechos históricos, la aceptación externa de Auth y las mediciones de capacidad quedan como condiciones de apertura. [Guía de revisión y aceptación](docs/COMMERCIAL_ALDANTE_UNIFIED.md).

# Aldante · base comercial Live y cierre de FIN-02

El propietario confirmó la retirada operativa de FIN-02. Se añadieron validadores aislados de identidad y catálogo Live, barreras por acción y un modelo de avisos que separa aceptación de entrega. El runtime sigue sin vía Live. Véase [base comercial](docs/COMMERCIAL_ALDANTE_LIVE_FOUNDATION.md).

# Comercial · cierre de FIN-02 y preparación de Aldante Live

- El propietario confirmó el ciclo Sandbox y el cierre financiero de FIN-02.
  La retirada restante y los bloqueos de Live se documentan por separado.
- Checklist local sin red para revisar evidencias de lanzamiento. No habilita
  Stripe Live, admisiones, publicación legal ni despliegues.
  Guía: docs/COMMERCIAL_ALDANTE_LAUNCH_READINESS.md.

# Comercial · FIN-02, renovación flexible de Stripe Endive

- Reconoce cancelación mediante cancel_at o cancel_at_period_end desde la lectura
  canónica. Conserva el contrato v1 y el acceso pagado hasta su límite acreditado.
- Regresiones de webhook, reconciliación, aislamiento e interfaz. Procedimiento
  para validar la suscripción ya pagada en docs/COMMERCIAL_FIN02_ENDIVE_RENEWAL.md.

# Comercial · FIN-02, conciliación del requisito de términos en Stripe

- Herramienta administrativa separada para el segundo HTTP 400 de Checkout.
  Reusa el plan Endive guardado y exige inventario Sandbox vacío, controles
  cerrados, 7/7 por Function y consentimiento específico. Archiva el candidato
  y conserva la operación, el consentimiento y el ID retirado.
- Diagnóstico agrupado de Public details, tarjeta, catálogo, Portal, webhook
  y HTML ya publicado. Guía: docs/COMMERCIAL_FIN02_TERMS_RECOVERY.md.

# Comercial · FIN-02, Checkout con Stripe Endive

- Checkout envía el filtro de tarjeta de Endive y exige que el método efectivo
  devuelto al crear y consultar sea exactamente tarjeta.
- Los pendientes anteriores sin contrato de solicitud quedan bloqueados para
  conciliación. Un 400 nuevo se marca para revisión sin sustituir el ID ni reenviar
  el POST. La conciliación aprobada archiva el candidato, conserva la operación
  y bloquea para siempre su ID. Evidencia y procedimiento en
  docs/COMMERCIAL_FIN02_CHECKOUT_ENDIVE.md.

# Comercial · Aldante: preparación del próximo ensayo FIN

- La base de datos usa la identidad cerrada 00016-gap confirmada por el propietario.
  Las identidades anteriores y la release cerrada conservan su evidencia.
- Relevo con estado esperado y un solo intento. Archiva el control anterior, crea
  dos accesos nuevos cerrados y conserva accesos históricos, datos y recibos.
- El ejecutor de finanzas valida candidato, artefactos y argumentos guardados sin
  reescribirlos. Las dos aperturas requieren reinspección completa de ambas funciones.
  La recuperación cerrada mantiene una autorización de despliegue independiente.
- Flujo integral sintético desde el relevo hasta Portal, cancelación y cierre.
  Procedimiento y límites en docs/COMMERCIAL_FINANCIAL_NEXT_TRIAL.md.

# Comercial · Aldante: cierre financiero y preparación de otra ventana

- Propietario confirmó remoteV1 y ambas Functions financieras restauradas 7/7,
  Hosting habitual 13/13, retirada de IAM temporal, deshabilitación de versiones
  y revocación de claves. Aceptación real de suscripción y pago pendiente.
- PR68 conserva el lector para planes guardados. PR69 queda como referencia en
  borrador, con el pin anterior incompatible. Para otro ensayo quedan por preparar
  la nueva base de datos, el relevo del control global y la validación operativa
  del plan guardado sin regenerarlo. docs/COMMERCIAL_FINANCIAL_NEXT_TRIAL.md.
- Codex comprobó 32/32 en PR68 y 15/15 en PR69 por separado, en Node 22 y 24,
  con datos sintéticos. El estado real proviene del propietario.

# Comercial · Aldante: PR68, lectura por función y planes conservados

- Propietario confirma controles de datos/finanzas/accesos cerrados, remoteV1
  00016-gap7/7, billingV1 cerrada00002-soz con diagnóstico independiente y webhook
  todavía en despliegue anterior. Evidencia suya, no consultas de Codex ni nuevo7/7
  financiero. Se conserva el relato previo del ensayo como histórico.
- Lector independiente admite solo plan/release originales e80e8acf/6ae86475 y
  cerrado06452595/fbbed741, íntegros y anclados a f983180. Selección explícita por
  función, consentimiento/toolHash propio; ambos estados mixto y cerrado sintéticos.
  Siete controles originales intactos: no basta un hash impreso o etiqueta coincidente.
- Variante cerrada valida servicios/cliente desactivados, sin UID/secretos montados.
  Ventanas y fuentes estrictas preservadas; sin descubrimiento/regeneración de planes,
  credenciales nuevas, mutaciones, despliegues, cambios IAM o aperturas.
- Nuevo descriptor v2 liga función/variante/plan/release y fuentes; invalida toolHash
  anterior, no modifica hashes conservados. PR69 intacta/en borrador49e445f: su pin
  histórico del lector sería incompatible al incorporar este cambio. No se actualizan
  automáticamente autorizaciones ni se prepara ninguna reapertura.
- Codex32/32 Node24.22.1 y mismos32/32 Node22.23.5: once casos de lectura (seis nuevos)
  más21 regresiones; cero fallos/omisiones/TODO. GET/ZIP sintéticos, sin emuladores,
  navegador o suite compartida44 repetida.70/70 anteriores, BUG05/seis TODO y demás
  pendientes conservados. Comandos locales: docs/COMMERCIAL_FINANCIAL_INSPECTOR.md.

# Comercial · Aldante: inspector financiero y lectura de release original

- Base f983180, corrección exclusiva de inspección. Reconoce solo la cadena
  LOG_EXECUTION_ID=true, control de logging soportado, en las dos Functions
  financieras; no altera p.env/plan ni el comparador compartido de remoteV1.
- Reproduce4/7 anterior: dos comparaciones de entorno y procedencia JSON dependiente
  de checks previos. La misma evidencia compatible alcanza7/7 por función; imagen,
  fuente/build/ZIP, secretos/versiones, identidades, capacidad e IAM siguen estrictos.
- Runner separado de solo lectura: plan/release originales anclados, delta exclusivo
  observador+runner, nuevo consentimiento por toolHash, perfil gcloud/SDK592, solo GET.
  Sin regeneración de plan/configuración, escritura, apertura o extensión de ventana.
  Mantiene cierre y demás acciones bajo sus procedimientos/autorizaciones originales.
- Codex70/70 Node24.22.1 y mismos70/70 Node22.23.5, cero fallos/omisiones/TODO;
  incluye regresiones compartidas. Antes/después sintético: cinco archivos de artefacto
  idénticos, fuentes/planHash/releaseHash nuevos si se regenerase; no huellas reales
  sustituidas. SDK/Framework locales fundamentan logging; autoría real de inyección
  no comprobada por Codex. Guía/matriz: docs/COMMERCIAL_FINANCIAL_INSPECTOR.md.
- Estado operativo comunicado por propietario, sin consulta nueva: datos00015-zay7/7,
  FIN-1/FIN-2 admitidas, seis miembros, nuevas admisiones cerradas; finanzas desplegadas
  con negativos reales y controles financieros cerrados, sin pago confirmado. Ventana
  original y cierre independiente conservados. Defaults/cuentas/datos/recibos/legales,
  Stripe/Firebase/IAM/secretos intactos; sin despliegue, activación o merge.
  BUG05/seis TODO, privacidad/custodia/avisos/cancelación/fiscalidad/soporte y tooling
  siguen pendientes. Ninguna prueba sintética acredita la inspección real corregida.

# Comercial · Aldante: edición pública de Staging y aprobación independiente

- Base mainac64bee con PR66 fusionada. Propietario confirmó protocolo fin-privacy-v1,
  aprobación privada exacta, candidato cerrado y Hosting18/18 verificado localmente;
  sin despliegue/cuentas/48h. Evidencia atribuida al propietario, no a Codex.
- Cinco fuentes públicas separadas revisadas completas: retira avisos privados,
  datos «por aportar», notas internas y procedimiento «no aprobado»; conserva
  Sandbox/dos cuentas, precio, límites, derechos y cuestiones no acreditadas.
  Privacidad refleja atención manual aceptada sin certificar cumplimiento.
- Nuevo generador reutiliza interpretación segura/CSS sin modificar generador,
  fuentes o revisiones privadas, v2/hash/contratos/consentimientos anteriores.
  Nueva presentación/hash/recibo públicos y procedencia privada exactos.
- Hosting rechaza revisiones privadas incluso aprobadas. Selección pública versión3,
  autorizaciones técnicas/publicación versión2 distintas y despliegue independiente.
  Verificación local CLI de todo el artefacto sin red; servicios cerrados por defecto.
- Codex53/53 en Node24.22.1 y mismos53/53 Node22.23.5, cero fallos/omisiones/TODO;
  Chromium126 controles en cinco HTML a1280/390, sin solicitudes externas/erroresJS.
  Fixtures técnicos, sin ficha real ni aprobaciones del propietario. No auditorías,
  emuladores o recorridos financieros intactos repetidos. Guía y límites:
  docs/COMMERCIAL_STAGING_PUBLIC_LEGAL.md, docs/COMMERCIAL_STAGING_PUBLIC_LEGAL_RESULTS.md.
- Sin FIN real, publicaciones/activaciones, Stripe/Firebase/IAM, secretos, pagos o
  merge.00014-vog histórico conservado. Privacidad, cancelación/avisos, fiscalidad,
  custodia/soporte/costes, dependencias/UX/BUG05 y seis TODO siguen pendientes.

# Comercial · Aldante: candidato v3 y recorrido financiero integrado local

- Base main9b07684 con PR65. Una rama funcional: selección v3 explícita con ficha,
  cinco HTML/contenido exactos, protocolo manual y adopción técnica independientes.
  Publicación ligada a candidato/plan; despliegue de Hosting requiere otro hash y
  consentimiento. No basta un booleano ni la aceptación visual.
- Candidato financiero cerrado sin reloj/UID/secretos, plan posterior y Hosting
  v3 integrados con controles existentes. Por defecto v2 y servicios cerrados;
  textos/CSS/huellas/recibos/consentimientos/planes anteriores intactos.
- Protocolo manual propuesto: buzón, identidad/representación proporcional,
  ARCO/limitación, registro privado, respuestas/plazos por contrastar, cambios del
  aviso y separación de borrado/renovación/conservación financiera. No aprobado
  por el propietario ni certificado jurídico; acceso PDF falló por túnel403.
- Dos cuentas sintéticas: Auth/App Check inyectados, Stripe simulado y webhook
  firmado con SDK, Free/Checkout sin pago/Premium, replay/acuse perdido, aislamiento,
  cancelación/reactivación sin nuevo pago, foto/retorno Gratis, recibos, conflicto,
  recuperación durable y cierre sin pérdida de objetos/revisiones comprobados.
- Codex86/86 Node24.22.1 y mismos86/86 Node22.23.5, cero fallos/omisiones/TODO;
  un caso adicional Node22 de arranque de ambos endpoints cerrados empaquetados.
  TS comercial/remote aprobados y recorrido Chromium1440/390 sin solicitudes
  externas/errores JS. Puertos en memoria/fake-indexeddb no son emuladores Firebase
  ni aceptación integrada real. Resultados en docs/COMMERCIAL_INTEGRATED_FIN_RESULTS.md.
- Demo v3 RAM funcional y guía agrupada del propietario, sin iteración estética.
  No lectura de ficha/revisión04, planes FIN reales, cuentas/48h, secretos/IAM,
  peticiones operativas, deploy o activaciones.00014-vog histórico intacto.
  Privacidad/custodia/avisos/cancelación inmediata/fiscalidad/soporte, dependencias,
  UX, BUG05 y seis TODO históricos siguen pendientes.

# Comercial · Aldante: selección financiera v3 preparada y diagnóstico cerrado

- Base main185b7f7 con PR64 fusionada. Propietario considera satisfactoria la
  presentación de los cinco documentos y cierra diseño. No aprobación jurídica,
  de publicación/admisión o consentimiento financiero; HTML/CSS/textos intactos.
- Ruta `legalSelection` preparada en el planificador financiero, deshabilitada
  antes de leer privados o escribir un plan. Por defecto sigue v2; no se abre
  Hosting ni se alteran contratos, recibos, consentimientos o hashes históricos.
- Reutiliza generador/ficha/revisión exacta/aprobación manual: impide versiones,
  datos, contenido o hash esperado distintos. Cinco Markdown incluidos en las
  fuentes de futuros planes, sin regenerar o modificar los ya registrados.
- Diagnóstico local de solo lectura: por defecto no descubre privados; opción
  explícita del propietario coteja ficha actual, aprobación y cinco HTML sin
  exponer datos/rutas/hashes/credenciales. Incluso con coincidencia, FIN y publicación
  siguen bloqueados. Una conformidad visual o booleano nunca los habilita.
- Pendientes concretos de privacidad/ARCO/limitación/cambios del aviso separados
  de avisos y cancelación para cobros reales. No se inventan procedimientos,
  plazos o cumplimiento; fuente jurídica del propietario y límite403 conservados.
- Codex45/45 Node24.22.1 y45/45 Node22.23.5, mismos casos, cero fallos/omisiones/TODO.
  Positivos técnicos sin ficha/aprobación reales; sin navegador nuevo porque los
  HTML no cambian. Sin FIN/48h/cuentas, servicios, secretos, deploy o merge.
  Guía: docs/COMMERCIAL_FINANCIAL_LEGAL_V3.md. Defaults/00014-vog cerrados;
  BUG05, seis TODO históricos y demás pendientes conservados.

# Comercial · Aldante: identificación al final del aviso v3, sin duplicados

- Base main f7fc345 con PR63 fusionada. Aviso empieza por privacidad del usuario,
  datos y finalidades. Identificación en «Información del responsable», último
  apartado del aviso, con nombre legal completo, domicilio y correo de privacidad
  una sola vez. Índice e instrucciones ARCO enlazan a ese apartado; no se sustituye
  la identidad por la marca ni se declaran cumplidos procedimientos pendientes.
- Bloque automático adaptado: los otros cuatro documentos conservan nombre/domicilio
  al final y sus canales en el texto, sin repetir correos o la declaración fiscal
  ya presentes. Retirada la segunda mención del buzón en Suscripción; declaración
  fiscal completa en Términos. Ficha, validación y hashes de datos no se normalizan.
- Regresiones de Codex35/35 Node24.22.1 y35/35 Node22.23.5, cero fallos/omisiones/TODO
  en la selección. Chromium86 comprobaciones en cinco documentos, ventanas1280/390,
  respuestas en memoria/red deshabilitada, cero solicitudes externas o errores JS.
  No es una prueba en teléfono físico ni nueva apertura directa file://.
- Sin ficha real, revisiones privadas o aprobaciones nuevas. V2/CSS/contratos y
  barrera intactos; publicación v3 cerrada. Tras integrar, regenerar cinco HTML
  en carpeta nueva y revisar hashes nuevos; conservar lo anterior, sin reutilizar
  aprobaciones. Sin publicación, planes/cuentas FIN,48h, servicios o merge.

# Comercial · Aldante: presentación de las vistas legales v3

- Base main3e7e22e con PR62 fusionada. Observaciones del propietario sobre sus
  cinco HTML privados: identificación inicial demasiado extensa en Términos,
  numeración repetida en índices y punto duplicado al cerrar un domicilio.
  No se registra una nueva aceptación ni se abre la ficha/revisión privada real.
- Términos comienza con Aldante y el ensayo; nombre y domicilio siguen en el
  apartado final «Datos del responsable». Privacidad conserva la identificación
  inicial. Índices con una sola numeración, sin cambiar IDs ni títulos numerados.
- Se omite solo el punto de la plantilla junto a un domicilio que ya termina en
  punto, también con negritas. Los bytes y hash de los datos técnicos se conservan;
  no se recorta ni normaliza la ficha y no se corrigen silenciosamente sus valores.
- Regresiones focalizadas de Codex34/34 Node24.22.1 y34/34 Node22.23.5.
  Chromium:76 comprobaciones sintéticas en cinco documentos,1280/390px, sin red
  externa ni errores JS, con respuestas locales en memoria y red deshabilitada.
  Apertura file:// bloqueada por política ERR_BLOCKED_BY_ADMINISTRATOR; no se
  presenta como apertura directa offline verificada en este entorno.
- V2, CSS, hash histórico y contratos intactos; barrera y publicación v3 cerradas.
  Revisión privada anterior debe conservarse y regenerarse en otra carpeta:
  cambian los cinco HTML y sus hashes, sin reutilizar aprobación anterior.
  Sin planes FIN,48h, cuentas, aprobaciones nuevas, servicios, despliegues o merge.

# Comercial · Aldante: generador v3 aislado y revisión privada

- Base main e5b3743 con PR61 fusionada. `commercial/legal-content-v3.cjs` lee los
  cinco Markdown revisados sin duplicarlos ni cambiar su contenido. Reutiliza
  CSS histórico sin modificarlo; versión activa/generador/material/HTML v2 intactos.
- Ficha `billing/legal-public-data.local.json` separada de Git/FIN: exige datos
  completos, buzón y declaración fiscal exactamente coincidentes con el borrador.
  No se incluyen nombres o domicilios privados ni se inventan para generar una vista.
- Revisión aislada produce cinco HTML autónomos con navegación local, campos
  escapados, CSP restrictiva y sin scripts/recursos externos. Se conserva el texto
  pendiente de ARCO, privacidad, avisos y cancelación; no hay aprobación jurídica.
- La herramienta nunca crea una aprobación. `--verify-review` coteja una aprobación
  manual contra fuente actual, datos, CSS y cinco archivos; mantiene publicación
  y despliegue desautorizados. Se rechazan cambios, recursos extra y rutas con
  enlaces simbólicos. Constructor Hosting y barrera PR60 siguen cerrados/intactos.
- Pruebas focalizadas31/31 Node24.22.1 y31/31 Node22.23.5, mismos casos, cero
  fallos/cancelaciones/omisiones/TODO. Regresión de extracción fiscal corregida
  para tomar el párrafo completo. Positivos de presentación con bytes técnicos,
  sin ficha real del propietario ni aprobación real. Sintaxis CommonJS comprobada.
- Guía privada actualizada sin sobrescribir fichas, sin valores en consola ni
  aprobación automática. Sin activación v3, planes FIN, fechas de ensayo, UUID,
  cuentas/48h, Firebase/Stripe/IAM, despliegues o merge. Defaults y observación
  histórica00014-vog, recibos/consentimientos/contratos y evidencias v2 conservados.
  BUG05, seis TODO históricos y requisitos comerciales pendientes.

# Comercial · PR61: revisión documental del propietario

- Evaluación del propietario registrada por documento: Términos conformes con
  alcance técnico, con ajuste fiscal; Privacidad conserva estructura y precisa
  pendientes; Suscripción, Reembolsos y Soporte conformes como borradores de ensayo.
  No implica aprobación jurídica, publicación o consentimiento financiero.
- Omitida la inscripción fiscal personal de los borradores y sus referencias
  actuales de revisión. Sandbox sigue sin dinero real; clasificación SaaS y
  obligaciones comerciales/fiscales pendientes, sin afirmar exenciones o cumplimiento.
- Aviso de privacidad precisa requisitos y procedimientos abiertos de artículo15:
  identidad/domicilio, datos/sensibles, finalidades/consentimiento, limitación de
  uso/divulgación, ARCO y comunicación de cambios. Buzón no equivale a procedimiento
  operativo; no se inventan plazos, mecanismos o verificaciones jurídicas nuevas.
- Se conservan avisos y cancelación inmediata pendientes, condiciones/plazos/derechos
  para cobros reales y soporte manual sin horarios o plazos adicionales aprobados.
  Solo revisión de diff/enlaces;20/20 por Node siguen como evidencia anterior de
  Codex sobre4add41e, sin repetir pruebas, compilaciones u operaciones externas.
  V2 intacta, v3 inactiva, defaults y00014-vog cerrados; sin planes, despliegues o merge.

# Comercial · Aldante: cinco borradores legales v3 para revisión

- Base main e0b9881 con PR60 fusionada. Cinco documentos Markdown en
  docs/legal-v3: Términos, Privacidad, Suscripción/cancelación, Reembolsos y Soporte.
  Desarrollan v2 y el bloque A; no sustituyen documentos activos ni generan HTML.
- Incorporado contacto.aldante@gmail.com, confirmado por el propietario para
  soporte/privacidad, con atención manual. Envío/recepción/recuperación atribuidos
  al propietario; sin nuevas comprobaciones externas de Codex o cambios de remitente.
- Declaración fiscal propuesta solo para Sandbox, sin afirmar clasificación
  SaaS, exenciones, impuestos o CFDI ni incluir la inscripción fiscal personal.
  Domicilio residencial propuesto registrado sin dirección; nombre legal y
  domicilio exactos pendientes por vía privada, sin datos inventados o aprobación.
- Separados ensayo sin dinero real y requisitos previos a clientes/cobros reales:
  privacidad/proveedores/derechos, aviso mínimo cinco días naturales y objetivo
  interno siete, entrega no demostrada, cancelación inmediata distinta de fin del
  período pagado, información/identidad/soporte Stripe México. Fuentes del
  propietario y HTTP403 previo de Codex conservados, sin nueva revisión jurídica.
- Regresiones focalizadas de Codex:20/20 Node24.22.1 y20/20 Node22.23.5, mismos
  casos, cero fallos/omisiones/TODO en esa selección. V2, CSS, hashes históricos,
  recibos, consentimientos, configuraciones y planes intactos. Solo documentación;
  sin activación v3, aprobación, planes FIN, fechas de ensayo, UUID, cuentas,
  ventana48h, artefactos, secretos, operaciones externas o despliegues.
  Guía de revisión por documento: docs/legal-v3/README.md. Defaults y observación
  cerrada remotev1-00014-vog conservados; BUG05 y seis TODO históricos pendientes.

# Comercial · Aldante: barrera de publicación legal, v3 inactiva

- Main1f5a220 con PR59 fusionada. Ficha privada separada de configuración FIN,
  Git y Hosting; rechazo de vacíos/marcadores, contactos de ejemplo, campos KYC,
  credenciales, controles invisibles y Unicode inválido; incluye marcadores con
  separadores como DOMICILIO_PENDIENTE. No datos personales
  ficticios introducidos para habilitar una publicación.
- Publicación futura ligada a versión/proyecto/datos públicos/material y bytes
  de los cinco HTML; autorización privada manual por huella, sin autoaprobación.
  Comprobación antes de escribir Hosting, coherencia con el plan, verificación
  posterior y CLI para detectar cambios antes de una publicación autorizada.
- V3 no activada; nuevo Hosting legal bloqueado antes de cargar configuración
  FIN o crear planes. Generador v2/CSS, huellas, recibos, consentimientos, política
  y planes históricos intactos; demos aislados y Hosting habitual conservados.
- Fuentes LFPC76Bis VIII/IX (12dic2025), LFPDPPP15 (reforma indicada14nov2025) y
  Stripe México atribuidas a la consulta externa del propietario. Codex obtuvo
  HTTP403 en las tres. Revisión documental incorpora aviso mínimo5 días naturales,
  privacidad, teléfono/KYC Stripe y la diferencia de cancelación inmediata frente
  a renovación `at_period_end`; sin modificar lógica financiera o certificar derecho/fiscalidad.
- Pruebas focalizadas20/20 Node24.22.1 y20/20 Node22.23.5, con los mismos casos:
  bytes técnicos para aprobación/huellas y regresiones históricas conservadas.
  Sin publicación positiva con identidad real, planes, ventana48h, FIN-1/FIN-2,
  datos privados nuevos, secretos, IAM, servicios, despliegues, pagos o merge.
  Guía: docs/COMMERCIAL_LEGAL_PUBLICATION.md. Pages manual/defaults cerrados.

# Comercial · Aldante: preparación documental del bloque A financiero

- Base main7532968 con PR58 fusionada. Revisados guía financiera, identidad,
  cinco textos v2 y configuraciones/política financieras versionadas, sin leer
  secretos o configuraciones privadas. Código y documentos legales activos intactos.
- Propuesta de cinco textos Aldante para revisión, ficha mínima del responsable
  y distinción entre ensayo Sandbox y requisitos comerciales en México. Opciones
  de arranque sujetas a elegibilidad/revisión, sin inventar identidad, domicilio,
  régimen fiscal, plazos legales o aprobación del propietario.
- Reutilizados precio/beneficios y políticas ya decididos. Conservación de v2,
  consentimientos/recibos/planes y resolución de intentos antiguos explícita;
  revisión visible de Stripe/Firebase pendiente, sin operaciones externas.
- Bloque A separa la preparación sin reloj de la futura ventana autorizada.
  No se generaron planes, fechas, UUID, artefactos, FIN-1/FIN-2 o aprobaciones.
  Solo documentación y comprobación de enlaces/diff; sin suites repetidas,
  secretos, IAM, Firebase/Stripe, despliegues, admisiones, pagos o merge.
  Pages manual, defaults y observación cerrada00014-vog conservados.

# Comercial · PR58: publicación de GitHub Pages únicamente manual

- Retirado el disparador push a main de pages.yml; se conserva workflow_dispatch.
  Fusionar esta PR no inicia una publicación nueva de GitHub Pages. El despliegue
  manual sigue disponible para una autorización independiente futura.
- Permisos, concurrencia, entorno, acciones, preparación del contenido público
  y pasos conservados. README e instrucciones para agentes actualizados.
- Validación local de YAML 1.2 y comparación estructural de todos los controles
  restantes; sin ejecutar Actions, compilar o repetir suites de producto.
  Sin cambios de Firebase/Stripe, IAM, servicios, datos o merge.

# Comercial · transición pública de Fullhouse a Aldante

- Base main e49d0ab, PR57 fusionada. Aldante pasa a ser el nombre visible en
  presentación, metadatos, acceso, bienvenida, guía, Planner, informes nuevos,
  vistas previas de correos, carga y panel Premium/pago simulado. Sin rediseño,
  símbolos de marca registrada ni nueva investigación del nombre.
- Se conservan repositorio/proyectos Firebase, variables internas, claves locales,
  IndexedDB, cuentas, datos, formatos v1, identificadores, recibos y planes previos.
  app.tsx/app.js sincronizados; mismas cinco paletas y guardas históricas.
- Documentos legales aceptados y recursos externos Stripe/Firebase intactos.
  Una nota junto a los enlaces explica el nombre anterior. Antes de cobrar deben
  aprobarse identidad legal/textos y nuevos consentimientos/planes, y revisarse
  catálogo, presentación financiera y remitente mediante autorizaciones propias.
- TypeScript público/Auth/cliente/comercial aprobado; 263/263 pruebas Node
  focalizadas, incluidos los cuatro casos del inspector de Staging. Chromium y límites
  finales se registran en docs/COMMERCIAL_ALDANTE_IDENTITY.md. Dos recorridos
  detectaron selectores de pruebas desactualizados para secciones plegadas y
  mensajes repetidos; se ajustan sin cambiar las guardas o relajar afirmaciones.
  «Conocer mejor Aldante» conserva la distribución móvil anterior: la etiqueta
  más corta hacía que los botones compartieran fila y que la guía se minimizase
  por falta de espacio. Comparación local main/rama verificada, sin cambiar CSS
  ni el algoritmo que protege los controles.
- Chromium final aprobado: comercial 1280/1440/1920/390, guía de nueve áreas,
  cuenta/formularios/guardas y cinco paletas; finanzas simuladas 1440/390 con
  consentimiento, mismo ID, recuperación y derechos. Sin errores JS o solicitudes
  externas en esos recorridos. No aceptación nueva de servicios o del propietario.
- Backend observado remotev1-00014-vog y defaults cerrados. Sin credenciales,
  solicitudes autenticadas, IAM, Stripe/Firebase reales, despliegues, nuevas
  admisiones, pagos o merge. No se repiten ensayos remotos de componentes intactos.
  Próxima acción: aprobar esta transición y resolver las diferencias legales y
  operativas en el bloque A existente para FIN-1/FIN-2. Pendientes anteriores,
  BUG05 y seis TODO conservados.

# Comercial · PR57: cierre definitivo de aceptación local

- El propietario aprobó **6/6 sobre c3030b21477839511658e25dac889dc1fc93f6a4**:
  carga sin destello, Obtener Premium estable al cambiar de pestaña, modal,
  consentimiento tras consultar documentos durante más de 35 segundos, retorno de Checkout
  sin pagar conservando Free/Obtener Premium y reactivación que conserva el período
  pagado sin anunciar un nuevo pago. Aceptaciones locales requeridas completadas;
  candidato listo para revisión y merge del propietario, PR57 en borrador.
- Acepta la desactivación temporal de Obtener Premium tras Checkout mientras se
  comprueba el resultado. Paleta persistente entre ZIP/reinicio RAM compatible
  con preferencias locales por entorno/proyecto/UID según la revisión comunicada;
  por sí sola no demuestra un fallo de aislamiento ni añade una comprobación nueva.
- Aplazados a diseño general: perfeccionamiento visual de la carga, estética del
  modal Premium y mayor énfasis del consentimiento y de la explicación de cuándo
  está disponible Continuar al pago. No se implementan ni sustituyen las siete
  tareas amplias PR53.
- Evidencia del propietario conservada por fase: inicial 12/12 sobre 11b8b7a,
  refinada 12/12 y emuladores finales 3/3 sobre 19c43a3, fluidez 6/6 sobre c3030b2.
  Las pruebas anteriores de Codex y los seis TODO históricos se mantienen por
  separado. Sin repetir pruebas, compilar, reconstruir el ZIP o modificar código,
  dependencias, locks, textos legales, configuración o artefactos.
- Siguiente etapa: preparación legal y operativa del primer ensayo integrado
  FIN-1/FIN-2 con la guía existente. Aceptación local no equivale a Stripe Sandbox,
  Firebase integrados o validación jurídica. Defaults y observación histórica
  remotev1-00014-vog cerrados; sin operaciones autenticadas, nuevos secretos,
  IAM/Firebase/Stripe, despliegues, admisiones, activaciones, pagos o merge.
  Se conservan privacidad/custodia/soporte, costes/tooling/tar, UX PR53/55,
  Microsoft/ZIP594dad0 retirado, BUG05 y seis TODO.

# Comercial · PR57: fluidez y presentación tras aceptación19c43a3

- Propietario: check:billing/check:remote-client,3/3 Auth/Firestore/Storage
  emulados sobre19c43a3, Node24.22.1,12337.355286ms/salida0 y cierre correcto;
  solo demo-fullhouse-remote.12/12 recorridos refinados y aceptación favorable
  del contenido/diseño de documentos, sin aprobación jurídica definitiva.
- Solo cliente: el foco no invalida información vigente. La oferta abre revisión
  y conserva consentimiento idéntico; Checkout comprueba vigencia/cuenta/textos,
  protege la operación y vuelve a validar antes de enviar. Mantiene TTL30s,
  epochs/deduplicación/backoff60s y límites técnicos, sin nuevas consultas de foco
  para datos recientes. Invalidaciones o incidencias reales continúan bloqueando.
- Modal Premium positivo con precio99MXN/mes final, beneficios50/50/100,
  fotografías privadas y ventana activa365 según condiciones. Nombre Obtener
  Premium también con Checkout abierto; sin duplicación o sustitución de comandos.
  Gestión general y reactivación diferenciadas; Membresía activa no implica un
  pago nuevo. Portal simulado confirma reactivación solo tras respuesta canónica.
- Carga con logo desde HTML; sin destello ni mínimo artificial, movimiento
  reducido y recuperación acotada. Reutiliza recursos existentes sin ampliar
  servidor. Conexión fallida conserva sesión ficticia/reintento; inválida solicita
  acceso sin borrar bases/candidatos. Firebase Auth mantiene su política.
- Codex12/12 Node22 y24; checks, Chromium1440/390, foco/consentimiento/guardas,
  carga, sesiones, teclado/paletas, ZIP extraído Node22 y candidato offline aprobados.
  Contrato/backend intactos:3/3 del propietario19c43a3 conservado, sin repetir
  emuladores, general, Stripe o auditorías. Documentos v2 idénticos; planes/Hosting
  necesitan hashes y aprobación nuevos por cambios de fuente/commit.
- Todo real cerrado y00014-vog/ad46 histórico intacto. Sin credenciales, IAM,
  recursos, despliegues, admisiones, pagos o merge. Persisten legal/fiscal/
  privacidad/custodia/soporte, Portal real/FIN-1/FIN-2, costes, tooling/tar,
  UX PR53/55, Microsoft/ZIP594dad0 retirado, BUG05 y seis TODO. Nueva presentación
  pendiente de revisión breve en esa entrega; aceptación posterior 6/6 registrada
  arriba, sin usuarios externos autorizados.

# Comercial · PR57: refinamiento tras aceptación del demo

- Propietario sobre11b8b7a: checks y3/3 Auth/Firestore/Storage emulados aprobados,
  solo demo-fullhouse-remote,5350.382864ms/salida0;12/12 recorridos locales, con
  incidencias posteriores de foco, sesión y gestión registradas aparte. Auditoría
  comunicada raíz15 (12 moderadas/3 altas), billing0/remote0; sin actualizar locks.
- Mi cuenta: revisión modal antes de pago, consentimiento vacío y versionado,
  documentos siempre accesibles, sin crear Customer/Checkout/comando al leer o
  aceptar. Estado financiero actualizado con deduplicación/backoff y guardas de
  sesión/antigüedad; revalidación tras proteger el comando, antes de enviarlo.
- Servidor distingue Checkout abierto de suscripción y conserva gestión de
  historial financiero. Demo restaura sesión ficticia por pestaña previa consulta
  RAM, no importa PR55 ni credenciales reales; cierre/reinicio conserva copias.
  Reactivación simulada conserva suscripción/factura/fechas; candidato abre el
  Portal existente, capacidad efectiva Sandbox aún pendiente, sin nuevos permisos.
- Cinco borradores comerciales v2 ampliados con navegación/ejemplos y campos
  pendientes; nueva huella exige aprobación de textos/planes, sin reescribir
  intentos inciertos o la base histórica cerrada ad46/00014-vog.
- Codex:62/62 focal Node24 y66/66 Node22 con4 arranques; general1083 aprobados,
  cero fallos/seis TODO. Chromium1440/390, candidato aislado/carreras de envío y
  ZIP extraído Node22 comprobados; Windows y emuladores modificados pendientes.
  Sin variar límite20/min: suite espera ventana después de recuperación intensiva.
- Mismos defaults cerrados, cuentas históricas/almacén/uso intactos; no Stripe o
  Firebase autenticados, secretos/IAM, admisiones, pagos, despliegues o merge.
  Persisten legal/fiscal/privacidad/custodia/soporte, tooling/tar, UX PR53/55,
  Microsoft/ZIP594dad0 retirado, BUG05 y seis TODO. Guía/results de PR57 actualizados.

# Comercial · PR57: candidato financiero de Staging aislado

- Recuperado/publicado checkpoint a275ab9 desde main d8ff752, sin descartar cambios.
  Tres credenciales separadas, runtime/SDK webhook sin creación de sesiones o
  clientes; planes reproducibles, fuente/commit/lock/identidades/versiones fijadas,
  gcloud por función y recuperación sin secretos. Consentimientos independientes,
  inspección estricta y CAS/recibos administrativos, sin IAM o deploy automáticos.
- Mi cuenta usa el puerto financiero real solo en el candidato: consulta separada
  del almacén, comandos durables y mismo ID después de respuesta perdida/recarga,
  términos versionados, Checkout/Portal y permisos confirmados por servidor.
  Sin IndexedDB no inicia un comando; conserva consulta/exportación y no inventa
  confirmaciones. Enlaces legales visibles también en Premium; transición Auth
  sobre la misma instancia de User corregida, sin exigir montaje del Planner.
- Cinco páginas comerciales en borrador, HTML escapado y aprobación de textos y
  responsable exigida en servidor antes de Checkout. Dos cuentas nuevas FIN-1/FIN-2,
  plan/apertura de datos separados con base00014 y allowlist efectiva, sin resets.
- Node24 focal53/53 y Node22 focal/Framework57/57 previos conservados; módulo
  final16/16 en ambos (hay solapamiento), checks aprobados y general final
  1076/1082,0 fallos,6 TODO. Se corrigieron dos fixtures detectadas por la general,
  conservando los hashes/validadores fiscales y las identidades históricas reales.
  Chromium1440/390 y escenario Auth sin Planner aprobados con servicios simulados;
  no son pruebas de Windows, móviles físicos o aceptación Stripe/Firebase real.
- Emuladores nuevos: tres casos preparados, pendientes por descarga Firestore403.
  Sin eludir red, operaciones reales, claves, recursos/IAM, admisiones, pagos,
  despliegues o merge. Defaults y backend observado00014-vog cerrados, sin tocar
  dependencias/locks. Legal/fiscal, soporte, tooling/tar, UX, BUG05 y seis TODO
  permanecen pendientes. docs/COMMERCIAL_FINANCIAL_STAGING.md.

# Comercial · PR56: inspección Sandbox cerrada y siguiente integración propuesta

- Propietario sobre94426d4/plan807f2f37: dos diagnósticos autenticados solo GET;
  primera lectura con métodos adicionales, desactivados manualmente en Dashboard;
  segunda read-only-checks-confirmed, writes:false. Cuenta/producto/precio inclusivo
  válidos, evento8/8, Portal11/11 y métodos8/8, solo tarjeta.
- Conciliación reconciled-default-MXN-tax-projection: Product y doble comparación
  MXN coincidentes; diferencias netas exclusivamente tax_behavior raíz y MXN.
  Original incierto/plan/journal conservados con sus SHA-256. Sin GET históricos,
  no se reconstruye por completo la causa del rechazo ni se demuestra ausencia
  de otros escritores. Claves temporales expiradas según el propietario.
- Propuesta operativa para dos cuentas sintéticas nuevas FIN-1/FIN-2: claves por
  responsabilidad, secretos/IAM mínimo, despliegue financiero, Auth/App Check,
  Checkout/Portal/derechos, conexión Mi cuenta y cierre. Distingue lo implementado
  de build/runner/separación de claves/UI todavía pendientes, requisitos legales,
  avisos/entrega y dependencia de admisión/almacenamiento expresamente autorizados.
- Solo documentación y revisión estática de defaults; no nuevas pruebas, planes,
  API autenticada, secretos, IAM, despliegues, admisiones o pagos. PR56 en borrador
  para revisión del propietario, backend observado00014-vog intacto. Se conservan
  UX aplazada, tooling/tar, privacidad/custodia/baja, impuestos/soporte, BUG05 y
  seis TODO. docs/COMMERCIAL_FINANCIAL_STAGING_PLAN.md.

# Comercial · PR56: diagnóstico fiscal de solo lectura y evidencia incierta conservada

- Propietario sobre c826576/aa07eaac/operación89264103: intento fiscal terminó
  other-parameters-changed, writes:null y recuperación requerida. Workbench del
  propietario mostró unspecified→inclusive y parámetros comerciales principales
  previstos, evento evt_1UlKPBJZxBh02PkhXOxjELZM/11dic03:21:56UTC. No se declara
  igualdad de atributos expandidos, causa concreta o rollback.
- Ejecutor nuevo exclusivamente GET: compara precio/producto por separado, exige
  hashes originales/evento para conciliación limitada y no confunde catálogo
  válido con resultado conciliado. Verifica Portal y métodos independientemente;
  respuesta403, datos faltantes o diferencias no previstas conservan bloqueo.
- GET históricos privados opcionales deben reproducir API/expansión/huellas;
  sin ellos la causa exacta histórica puede seguir desconocida. Regla solo para
  raíz/MXN tax unspec→incl, con doble huella previa y Product íntegro, sin ignorar
  metadata, otras monedas o timestamps. Informe separado, journal intacto.
- Codex15/15 nuevas por Node22/24 y SDK interceptado seis GET/cero POST; sin red
  autenticada, escrituras, nuevas claves, Firebase, IAM, despliegues o activaciones.
  Nuevo plan debe generarse con journal real en Cloud Shell; no se fabrica aquí.
  Escritor, inspector, contratos/locks y00014 histórico intactos; PR56 borrador,
  pendientes comerciales/BUG05/seis TODO conservados. docs/COMMERCIAL_STRIPE_TAX_RECONCILIATION.md.

# Comercial · PR56: tratamiento fiscal inclusivo Sandbox preparado, sin ejecutar

- Evidencia del propietario sobre ea29224/plan17d882bc: cuenta/producto y precio
  previo superados; bloqueo fiscal writes:false. Portal/métodos no verificados;
  clave temporal expirada y cinco permisos Read comunicados. No se infiere el
  valor exacto actual de tax_behavior ni se atribuye esa ejecución a Codex.
- Ejecutor de operador independiente: sólo unspecified→inclusive sobre cuenta,
  producto/precio/9900MXN/mes exactos; inclusive no escribe, exclusive/valores
  desconocidos bloquean. SDK23.3/API fijados, plan/hash/consentimiento específicos,
  clave restringida nueva, un POST posible y sin reintentos automáticos.
- Huellas antes/después de lecturas comparables, registro local durable antes de
  escribir, respuesta perdida/incongruencia conserva incertidumbre; recuperación
  únicamente de lectura. Sin CAS de Stripe o promesa de reversión de la clasificación.
- Codex14/14 nuevas por Node22/24, SDK interceptado y archivos sintéticos; sin
  repetir suites generales/infraestructura. Sólo preparación, sin Stripe/Firebase
  real, precios modificados, Tax, IAM, despliegues, claves nuevas o admisiones.
  Inspector fiscal, backend00014 histórico y defaults cerrados intactos; BUG05,
  seis TODO y pendientes comerciales conservados. docs/COMMERCIAL_STRIPE_PRICE_TAX.md.

# Comercial · PR56: primera lectura de Sandbox preparada, sin autorización de API

- Propietario confirmó el Account ID exacto; configuración local ignorada y plan
  privado generados por Codex, sin claves ni solicitudes autenticadas. Código
  funcional2fa4162 y artefacto cerrado32150090 conservados. Plan17d882bc pendiente
  de aprobación completa y consentimiento independiente para leer Stripe.
- Guía operativa Cloud Shell: checkout limpio, configuración sin sobrescritura,
  permisos de lectura mínimos por recurso, carga oculta de rk_test_ en subshell,
  limpieza de variables y revocación separada en Dashboard. No se afirman etiquetas
  de permisos no observadas ni revocación por unset. Un precio unspecified mantiene
  el bloqueo; no cambia precios o validadores. Configuración de avisos no es entrega.
- Solo documentación/planes locales; sin cambios de código, locks, dependencias,
  Firebase/IAM/secretos, datos, activaciones o despliegues. Pruebas anteriores
  conservadas sin repetir; PR56 en borrador,00014-vog histórico y defaults cerrados.
  docs/COMMERCIAL_STRIPE_FIRST_READ.md.

# Comercial · Stripe Sandbox v1: integración preparada, desactivada

- Base PR55 fusionada8ebec2c; precio aprobado99MXN/mes y límites Gratis3/5/10,
  Premium50/50/100. Sin nuevas cuotas de guardados, dependencias o locks.
- Reutiliza motor/SDK fijado23.3.0/API2026-11-18.endive: reembolsos parciales
  acumulados por factura/cargo, total del período, disputas vigentes/antiguas,
  crédito previo e información incierta. No hay reembolsos/cancelaciones
  automáticas de dinero ni eliminación de datos. Decisiones fiscales/legales pendientes.
- Prepara dos endpoints HTTP Node22, Auth/revocación/App Check/origen y webhook
  firmado con rawBody; recibos/leases/fencing previos conservados. Admisión/datos,
  derechos y gestión financiera separados; pagar no abre el backend ni readmite.
- Checkout Sandbox con vencimiento estable1h y consulta canónica posterior:
  evita el mínimo30min consumido por latencia y conserva el ID tras lectura fallida.
- Consentimiento versionado e información mínima de avisos, sin confundir eventos
  con entrega. Portal/métodos/precio/test requieren lectura real posterior.
  Puerto financiero independiente preparado, sin conectar Hosting o Mi cuenta.
- Artefacto cerrado/plan offline e inspector de solo lectura con Account ID/código
  fijados por hash y autorización posterior independiente. Secretos/IAM propuestos,
  sin crear cuentas, secretos, recursos o cambiar permisos. Valores públicos de
  producto/precio/portal solo servidor; Account ID aún pendiente.
- Resultados focalizados de Codex y procedimiento en docs/COMMERCIAL_STRIPE_SANDBOX.md
  y docs/COMMERCIAL_STRIPE_SANDBOX_RESULTS.md. Sin ensayos reales ni repetición de
  auditorías históricas. Observación00014-vog y defaults cerrados; ZIP594dad0 sigue
  retirado. Tooling/tar, custodia/baja, privacidad/soporte, UX, BUG05 y seis TODO
  conservados; no apertura comercial ni cumplimiento legal definitivo.

# Comercial · PR55: cierre documental de aceptación funcional de la simulación

- Propietario sobre8f2341c43a4454dbcccc22eadc5aaf4f673f243a: **14/15**
  satisfactorias en Windows/Chrome; bienvenida opcional sin comprobar. Acceso,
  Premium, cinco minutos/pestañas, foto y guardado según su comprobación,
  recarga, administración/cancelación/período pagado, Gratis sin recarga,
  restricción de fotos nuevas, conservación de anteriores y edición/guardado
  posteriores aceptados. Sin atribuir hashes/recibos/informes o verificaciones
  de almacenamiento no comunicados. Implementación simulada aceptada funcionalmente.
- Fases del propietario separadas:17/17 iniciales con observaciones;5/14
  focalizadas con bloqueos y nueve sin comprobar;14/15 finales. Pruebas previas
  de Codex conservadas, sin repetirlas ni sumarlas a la aceptación manual.
- Aplazadas por decisión del propietario: administración disponible al volver
  a Gratis (distinguir suscripción activa, historial financiero y resolución de
  pagos sin impedir gestiones legítimas) y bienvenida opcional sin aceptación
  manual definitiva. Se acepta avanzar sin otra iteración por esos detalles.
- Seguridad comunicada por el propietario: amenaza retirada de permitidas,
  protección en tiempo real activa, antivirus actualizado, examen completo sin
  amenazas pendientes; VirusTotal≈60 motores/0 detecciones no verificado por
  Codex. Examen offline omitido por decisión del propietario; clasificación
  oficial Microsoft pendiente. No se certifica falso positivo ni ausencia
  absoluta de malware; investigación estática previa intacta y ZIP594dad0
  retirado, sin recomendar excepciones ni desactivar protecciones.
- Solo documentación/PR; sin código, dependencias, locks, ZIP, pruebas,
  compilaciones, escaneos, despliegues u operaciones reales.00014-vog y controles
  cerrados intactos. Sandbox/endpoints, política financiera/impuestos,
  custodia/baja, privacidad/soporte/tooling/UX/BUG05/seis TODO conservados.
  docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md.

# Comercial · PR55: estabilidad de consultas y reapertura, investigación del ZIP

- Propietario:5/14 comprobaciones favorables, nueve sin comprobar; se conservan
  los cinco aspectos visuales aprobados.17/17 anteriores con observaciones
  permanecen históricos, sin aceptación final. Alerta grave de Defender sobre
  ZIP594dad0: cotejo estático con Git/fuentes y dependencias SRI, sin anomalía
  inexplicada; sin antivirus ni falso positivo confirmado. No ejecutar ese ZIP,
  crear excepciones o eludir detecciones. Guía de seguridad y manifiesto nuevos.
- Causa reproducida desde fuentes revisadas: consultas21/241 de pagos/datos
  bloqueadas aún después de65 s reales por el reloj financiero detenido. Reloj
  operativo monotónico separado para límites/leases/idempotencia; financiero
  solo para períodos/derechos. Sin subir o eliminar límites, resetear datos ni
  cambiar contratos. Puertos opcionales con defaults compatibles en fuentes
  compartidas; no se modifica el backend desplegado ni sus identidades.
- Foco/visibilidad/consulta periódica consolidados, espera progresiva y timeout;
  último plan visible y marcado antiguo, sin autorizar fotos con esa información.
  Autorización fresca del almacén y apertura íntegra de datos independientes de
  disponibilidad financiera. Recuperación automática solo de consultas; recibos
  y candidatos intactos, reintento de escritura explícito tras rechazo.
- Reinicio de servidor: explicación de base ausente, exportación y apertura
  consentida de versión disponible con secuencia archivada exacta, sin importar
  o borrar automáticamente. Diagnósticos distinguen consultas, ámbito local,
  permisos y candidatos; lectura fallida no se muestra como cero datos. Carrera
  de apartados plegables al reabrir corregida sin rediseño.
- 49/49 focalizadas por Node22/24, TypeScript, Chromium de sesión prolongada real,
  cuotas/recuperación/reapertura/reinicio y regresiones afectadas. ZIP nuevo de
  revisión con lanzador y SHA-256, inspección20/20; aceptación Windows/Defender
  pendiente. No hay prueba nueva de Firebase o Stripe real, cobros ni auditoría
  histórica. BUG05/seis TODO y pendientes comerciales/tooling/custodia conservados.
  docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md.

# Comercial · PR55: permisos coherentes y recuperación de fotos pendientes

- Propietario: acceso Windows corregido y17/17 comprobaciones favorables con
  observaciones, sin aceptación final por permisos obsoletos. Codex reprodujo en
  el ZIP anterior: foto visible nueva rechazada por servidor, cabeza/foto previa
  intactas. La vista de suscripción y el caché del Planner divergían.
- Vista única de permisos confirmados, revalidación de fotos antes/después de
  originales y procesamiento, invalidación entre pestañas y por foco. Revocación
  y fin bloquean fotos sin recarga; cancelación conserva el período pagado.
- Recuperación explícita a un candidato nuevo para texto y fotos confirmadas:
  candidato/cola anteriores archivados sin cambios, originales conservados,
  recibo/base/cuenta comprobados; carreras bloqueadas, sin merge ni reintento con
  otro contenido bajo el mismo ID. Informe seguro distingue las cuatro copias.
- Mi cuenta reorganizada con controles y handlers existentes; suscripciones,
  beneficios y cancelación más claros. Checkout/Portal simulados adaptables a
  cinco paletas y superficies; bienvenida de prueba sin cambiar preferencias.
  Corregido solo el reloj de renovación tras reembolso en la demo RAM.
- Codex:11/11 focalizadas por Node22/24 (7 nuevas),21 onboarding Node24, TS;
  ZIP final con permisos/fotos/recuperación/dos pestañas,20 combinaciones visuales,
  dos flujos de pagos y diez escenarios de acceso. Cuenta sin suscripciones
  comprobada en escritorio/móvil, incluido cierre y protección de formularios.
  Guía y ZIP/SHA nuevos en examples/subscriptions. Nueva aceptación del propietario
  pendiente; no se extrapola a Windows físico, Stripe Sandbox o Firebase real.
- Sin cambios de contratos remotos, backend desplegado, reglas, dependencias,
  locks, IAM/admisiones.00014-vog y defaults cerrados; pendientes financieros,
  legales, tooling/tar, custodia, BUG05 y seis TODO conservados.

# Comercial · PR55: corrección del acceso al ZIP en Windows

- Propietario sobrebb97516: lanzador/servidor/cuenta ficticia correctos, pero Planner
  bloqueado. No se acreditó el ensayo de suscripciones ni su aceptación final.
- Codex reprodujo el ZIP original intacto con separadores Windows: la lista de
  recursos esperaba vendor/react, pero path.relative devolvía vendor\react.
  React/ReactDOM404 y «React is not defined» impedían registrar el Planner.
  Corregida normalización y lista exacta; privacidad/CSP/Host/origen conservados.
- Demo con verificación automática explícita y sin registro previo necesario;
  apertura del almacén/Planner diferenciada de guardado, aviso viejo retirado,
  diagnóstico sin datos y reintento seguro por cuenta. IndexedDB inaccesible no se
  interpreta como vacío. No se relajan cierre, copia durable o recuperación.
- ZIP nuevo con lanzador/serve.cjs y SHA-256 en examples/subscriptions. Codex4/4
  focalizadas en Node22/24, TS,10 escenarios de acceso/recuperación y dos recorridos
  de pagos sobre el ZIP exacto. ChromiumLinux normal/privado y rutas Windows
  simuladas; aceptación nativa del propietario todavía pendiente.
- Finanzas, backend real, contratos compartidos, dependencias/locks, IAM y
  admisiones sin cambios. Observación cerrada00014-vog y pendientes conservados.
  Guía: docs/COMMERCIAL_SUBSCRIPTIONS.md.

# Comercial · suscripciones v1 en simulación, pendiente de revisión

- Base PR54/b406bdf. Nuevo módulo de pagos servidor aislado, SDK Stripe23.3.0/API
  2026-11-18.endive en paquete/lock propios; raíz/remote sin actualización de
  dependencias. Precio experimental99MXN mensual fijado por servidor, sin trials,
  descuentos o anualidad. No se conecta ni despliega en el cliente habitual.
- Cliente propio, Checkout/Portal, firma raw-body, conciliación canónica, leases,
  claves estables y recibos; derechos `payments-backend` en el formato existente.
  Pago nunca abre admisiones/backend. Cancelación/fin/impago/reembolso/disputa
  conservan datos, fotos, recibos y presupuestos; política pendiente de aprobación.
- Mi cuenta opcional y demo descargable loopback con Planner real/guardado durable,
  cuotas existentes y simulador en RAM. Base/prefijos separados; lanzador Windows.
- Codex:22/22 pagos Node22/24,46 regresiones Auth/onboarding/beta y13 de adaptador,
  TypeScript/compilaciones y Chromium1440/390 aprobados. Sin Firebase/Stripe real,
  emuladores ni aceptación del propietario en esta entrega. Auditoría del nuevo
  paquete Stripe0; no se extrapola a tooling pendiente de PR54.
- Backend cerrado observado00014-vog y pines históricos intactos; defaults pagos
  falsos. Sandbox, transporte de nuevos endpoints, bajas/custodia comercial,
  impuestos/soporte/legal y siete mejoras PR53 pendientes; BUG05/seis TODO siguen.
  Guía: docs/COMMERCIAL_SUBSCRIPTIONS.md.

# Comercial · PR54: aceptación real de Auth y correos, cierre documental

- Propietario sobre `bc902022b56dc4a1307a1d7c11d18df5d1515ca7`: **16/16**, sin observaciones
  adicionales. Registro, bloqueo antes de verificar, recepción de ambos correos en
  español, identidad Fullhouse, verificación/acceso/bienvenida, meta local creada y
  conservada, contraseña anterior rechazada/nueva aceptada y enlace usado rechazado.
- Configuración confirmada por el propietario: Email/Password, ambos dominios,
  proveedor integrado y controlador nativo /__/auth/action. Asuntos y cuerpos de
  ambas plantillas bloqueados por Firebase; se conservan las nativas. Personalización
  avanzada pendiente. Backend cerrado remotev1-00014-vog confirmado por el propietario.
- Cloud Shell del propietario: Node24.22.1/Tools15.37.0, TS aprobado,12/12 Auth,
  4/4 inspector y13 archivos. Artifact/config hashes conservados en el informe;
  Hosting anterior663ff5, autorización explícita, publicación Firebase confirmada
  y comparación byte a byte del HTML aprobada. No son ejecuciones nuevas de Codex.
- Auditorías previas diferenciadas: propietario17 (12 moderadas/5 altas), posterior
  Codex19 (14/5), producción propietario0. Tar7.5.21 ya no está exento; cuatro
  dependientes heredan sus avisos. Excepción acotada solo a Hosting estático revisado;
  actualización compatible del tooling pendiente, sin cambiar dependencias/locks.
- Alcance: Auth/entrega real/espacio local; no sincronización remota, entrega a todos
  los proveedores, caducidad natural, cambio de dirección ni apertura comercial.
  MAIL-1 conservada. Siete tareas visuales PR53, BUG05/seis TODO y demás pendientes intactos.
- Cierre exclusivamente documental: sin pruebas, auditorías, build, despliegue,
  solicitudes Firebase, IAM, admisiones, borrados o merge nuevos. PR54 para revisión/fusión
  del propietario. Guía: docs/COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md.

# Comercial · preparación de aceptación real de Auth y correos

- Base main d8823c824184a6bc2532940f6dd2a864c8684e84 verificada (PR53 fusionada), rama
  feat/commercial-real-auth-email-acceptance. SDK, formularios, sesiones, borradores,
  aislamiento, código del Planner y backend intactos; sin dependencias nuevas.
- Guía de plantillas españolas y textos ya aprobados: proveedor integrado, variables
  oficiales, límites de edición en Console y distinción respecto a las vistas HTML.
  URL de acción real aún sin inspeccionar: conservar controlador nativo; no cambiar
  un destino personalizado sin revisar la diferencia y obtener autorización.
- Inspector de artefacto exclusivamente offline: proyecto/app/dominio,13 archivos
  públicos, ausencia de emulador configurado/endpoint remoto, defaults cerrados y
  manifiesto con hash; no valida correo entregado, apiKey contra servicio o configuración real.
- Codex Node24.22.1: check:auth y build configurado correctos;12/12 Auth existentes
  y4/4 inspector. SDK/Auth/Hosting emulados de PR53 reutilizados, sin repetirlos.
  Procedimiento posterior: dos correos, cuenta nueva MAIL-1 y buzón del propietario;
  rechazo previo a verificación, contraseña anterior/nueva/enlace usado y mismo espacio.
- Publicación solo Hosting, ensayo y configuración requieren consentimiento separado;
  reversión de Hosting/plantillas descrita sin eliminar cuentas, datos ni tocar Functions.
  Sin consultas Firebase reales, envíos, registros, despliegues, IAM o admisiones.
- Backend observado remotev1-00014-vog, precondiciones/defaults cerrados y siete tareas
  visuales aplazadas conservados. Continúan pendientes comerciales,13 moderados/pin tar,
  BUG05 y seis TODO históricos. Guía: docs/COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md.

# Comercial · PR53: cierre documental con mejoras aplazadas

- Evidencia del propietario sobre `03b4dc6666a4c78f5dcc23aa835ed70a100f4a39`: **8/15**
  comprobaciones aprobadas. Acepta continuar hacia la comercialización y aplaza las
  mejoras visuales restantes; no se declaran aprobados los otros casos. Evidencia
  separada de las pruebas previas de Codex y de las aceptaciones funcional/10/14/14/18.
- Roadmap conserva siete tareas: transición/carga, tipografías, tonalidades actuales
  como modalidad predeterminada y fondos sólidos al activar el switch, Mi cuenta al
  final de la guía, rediseño de Cuenta, retirada de iconos de ajustes en editores con
  guardas/recuperación preservadas y desaparición de «Metas con dirección» al desplazar.
  El parpadeo no está resuelto ni se considera aprobado por las pruebas sintéticas.
- Únicamente documentación y descripción de la PR; sin pruebas nuevas, compilación,
  reconstrucción de ZIP/capturas o cambios de código. PR en borrador, preparada para
  revisión/fusión del propietario; sin merge realizado ni autorización de usuarios externos.
- Backend observado `remotev1-00014-vog`, defaults, precondiciones históricas, datos,
  dependencias e infraestructura intactos. Sin despliegues, activaciones, IAM u operaciones reales.

# Comercial · PR53: revisión de bienvenida, ayudas y superficies

- Evidencia del propietario sobre722aeaa:14/18 aprobadas; se conserva por separado
  la aceptación inicial y10/14 de7945104 con el lanzador Windows aprobado. No se
  atribuyen resultados individuales a los cuatro casos restantes. Nueva aceptación visual pendiente.
- Primera bienvenida central solo tras registro nuevo confirmado en esa sesión,
  indicador consumido una vez; Comenzar/Omitir y acceso posterior desde la barra lateral.
  Nueve áreas independientes, con Horario y Calendario separados, controles reales
  y menciones en cursiva. Preferencias antiguas conservan estado y correspondencia de paso.
- Ayuda específica conserva contenido y formulario. Si no cabe al lado, usa un diálogo
  accesible con Volver al formulario; Escape cierra solo la ayuda. La guía general
  aún puede minimizarse para dejar libres controles en espacios estrechos.
- Mi cuenta organiza acceso, preferencias y recuperación; X, Escape o clic exterior
  cierran solo la presentación. Editor pendiente bloqueado; candidato de sincronización
  con formulario cerrado conserva la confirmación de salida y su paquete durable.
- Las comprobaciones sintéticas de visibilidad de tarjetas pasaron; no demostraron
  la resolución del parpadeo de «Metas con dirección» observado después por el propietario.
  Navegación superior más legible y transición breve al Planner, con movimiento reducido
  estático. Sin recursos externos nuevos.
- Paletas: se reproduce fondo principal transparente y tonos claros poco distintos con
  tarjetas blancas. El modo completo ahora pinta fondos/paneles distinguibles; el neutro
  conserva acentos. Colores calculados y píxeles renderizados comprobados en cinco paletas.
- Pruebas focalizadas y capturas/distribución actualizadas en la guía. Sin cambios de
  contratos/motores, backend cerrado00014-vog, infraestructura, dependencias o datos.
  Sin Firebase real, despliegues, IAM, activaciones, pagos o merge. BUG05/seis TODO,
  13 moderados/pin tar y requisitos comerciales permanecen pendientes.

# Comercial · PR53: cuenta integrada, guía flotante y apariencia compartida

- Propietario sobre7945104: segunda aceptación10/14 y lanzador de Windows aprobado;
  registro/acceso/navegación/bienvenida/cierre protegido/recuperación favorables.
  Observaciones de animación, tipografía, formularios y demasiados intentos conservadas;
  no se le atribuyen las pruebas nuevas ni los cuatro casos restantes.
- Planner a ventana completa tras montaje autorizado, sin barras comerciales externas.
  Cuenta dentro del perfil/encabezado y formulario; controles existentes reutilizados.
  Recuperación disponible incluso si el iframe está inerte, sin retirar ese bloqueo;
  confirmaciones delegadas al manejador original y copia confirmada separada del candidato.
- Guía flotante con apariencia del tutorial original, sin reservar ancho. Navega a
  Metas/Rutinas/Horario, destaca sus botones reales y deja que el usuario cree y guarde.
  No invoca formularios desde secciones ajenas. Ayuda contextual única, posición
  recalculada con scroll/tamaño/ventanas; alternativa estrecha o minimizar si no cabe.
- Ajustes controla paletas de Planner/guía/cuenta. Switch de superficies completas
  o neutras, preferencia por proyecto/UID y alcance de recuperación/eliminación existente.
  No resetea paletas previas, modifica datos v1 ni comparte preferencias entre cuentas.
- Tipografía secundaria mayor, animación de entrada al desplazar, decoración lenta
  y progreso ficticio con movimiento; versión estática con movimiento reducido.
  Demasiados intentos simplificado, sin prometer desbloqueo ni reintentos automáticos.
- Codex:49/49 focalizadas Node24,194/194 regresiones públicas, TypeScript/app.js
  sincronizados y Auth/cliente remoto aprobados. Chromium1280/1440/1920/390,
  diez combinaciones por ancho, contraste representativo, formularios/confirmaciones,
  paletas y Planner local sin cuenta. Tres perfiles conectados con todo el tráfico
  interceptado y dos recorridos SDK/Auth emulado con preferencias tras recarga.
  ZIP/capturas regenerados; launcher aceptado sin cambios. Aceptación visual nueva pendiente.
- Alcance autorizado ampliado solo a integración/presentación de app.tsx/app.js/estilos.
  Contratos/motores, dependencias/locks, infraestructura y backend observado00014-vog
  intactos. Nuevos módulos de presentación cubiertos por hashes; futuros planes requieren
  nueva aprobación. Sin Firebase real, IAM, activaciones, pagos, despliegues o merge.
  Se conservan BUG05, seis TODO,13 moderados/pin tar y pendientes comerciales.

# Comercial · PR53: guía integrada y refinamiento de acceso

- Evidencia del propietario sobre500a0b0: aceptación funcional favorable en Windows,
  Node22.14.0 y Chrome de registro, acceso, bienvenida, Planner, recuperación y tres
  correos de muestra. No son pruebas de Firebase real ni una aceptación visual de
  esta revisión. Se conserva por separado la evidencia automatizada inicial.
- Planner como espacio principal, bienvenida lateral en escritorio y minimizable
  en móvil; Anterior/Continuar estables, Omitir arriba y acciones separadas. La ayuda
  de los botones `?` reutiliza el mismo panel, conservando formularios y guardas.
  Cuenta/controles compactos, errores de guardado visibles incluso con detalles
  plegados; sin cambios al Planner público o contratos de persistencia.
- Textos pequeños más legibles, uso de pantallas amplias y animaciones discretas
  con movimiento reducido respetado. Cinco paletas y preferencias separadas.
- Enlaces agotados ofrecen otro enlace o regreso; errores transitorios permiten
  reintentar sin afirmar caducidad. Restricciones por intentos conservadas; mensajes
  de salida/cambio de cuenta más claros, sin descartar trabajo ni simular éxitos.
- Codex:43/43 Node24 y TypeScript aprobados; Chromium1280/1440/1920/390 con guía,
  formularios, ayuda, paletas, movimiento reducido y cierre protegido. Tres perfiles
  conectados con tráfico interceptado y dos recorridos SDK/Auth emulados aprobados.
  Sin repetir suites generales ni auditorías. Capturas y ZIP regenerados; distribución
  incluye serve.cjs y lanzador de Windows sin npm. Lanzador nativo y aceptación visual
  final pendientes del propietario; Firefox/WebKit/teléfonos físicos no probados.
- El control de hashes añade auth/workspace.ts, dependencia compartida de la guía;
  planes futuros exigen regeneración/aprobación, no reutilizar autorizaciones.
  Backend observado00014-vog, defaults, datos, IAM y dependencias intactos.
  Sin despliegues, activaciones, pagos o merge. Guía: docs/COMMERCIAL_ONBOARDING.md.

# Comercial · presentación, acceso y bienvenida v1

- Base185fc5d (PR52 fusionada), rama feat/commercial-onboarding-v1. Presentación
  «Construye la vida que quieres vivir», ejemplos ficticios de funciones existentes,
  cinco paletas/logo/iconos y planes sin precios, compra o nuevas promesas.
- Formularios compartidos para registro/acceso, contraseña visible/oculta,
  confirmación/requisitos, recuperación/cambio por enlace, verificación/reenvío y
  errores. SDK solicita español; enlaces verificados por tipo y códigos retirados
  de la URL, sin guardar credenciales. Confirmaciones solo tras respuesta del SDK.
- Staging conserva13 archivos públicos y almacenamiento local por cuenta; beta
  comercial opt-in mantiene App Check, admisión y persistencia existentes, cerrada
  por defecto. El cierre continúa pasando por las mismas guardas de pendientes.
- Bienvenida opcional con acciones reales, sin crear contenido ni inferir cuenta
  nueva por preferencias ausentes. Preferencias por proyecto/UID dentro del alcance
  de eliminación local existente. Contenedor adaptable para diálogos del iframe,
  sin cambios al Planner público, historial o guardado asíncrono.
- Laboratorio loopback navegable, sin SDK/red Firebase y datos solo en memoria;
  distribución sin npm para revisión local, capturas escritorio/móvil y tres
  previsualizaciones españolas de correos. Configuración y entrega reales pendientes.
- Codex:42/42 focalizadas Node24, TypeScript, dos perfiles de demostración,
  tres perfiles conectados con tráfico interceptado y dos recorridos SDK/Auth
  emulado. No pruebas reales, Firefox/WebKit ni teléfonos físicos. Guía y límites:
  docs/COMMERCIAL_ONBOARDING.md. La nueva UI requiere aceptación visual.
- Defaults, admisiones, identidades históricas y backend observado00014-vog
  conservados. Los nuevos archivos de UI se añaden a los controles del plan para
  exigir nueva aprobación de hashes. Sin IAM, dependencias/locks, backend,
  configuración desplegada, pagos, migraciones, activaciones o merge. Se conservan
  privacidad/soporte/custodia/costes,13 moderados/pin tar, BUG05 y seis TODO.

# Comercial · PR52: aceptación visual final y cierre documental

- Evidencia del propietario sobre `eadebcb73d1e4bceb091885a62a18952c4cfc091`:
  **7/7** aprobadas: lenguaje natural, espacio en PC, navegación lateral, cinco
  temas, impresión blanca, impresión con colores del tema y controles offline.
  Se conserva la aceptación anterior **10/10** sobre6a5cfbd, separada de las
  pruebas previas de Codex. El propietario está satisfecho con los cambios.
- Márgenes negros en impresión a color: comportamiento aceptado; mejora estética
  aplazada. No se modifica código ni se presupone una causa.
- Solo documentación y descripción de la PR, lista para revisión y fusión por el
  propietario; se conserva en borrador, sin merge. No se repiten pruebas,
  compilaciones, auditorías o despliegues. Backend observado00014-vog,
  precondiciones históricas, defaults y demás restricciones conservados.

# Comercial · PR52: lectura sencilla, pantallas amplias y apariencia offline

- Evidencia del propietario sobre6a5cfbd36bfe1010897821228791792e80b30532:
  10/10 comprobaciones aprobadas, incluidos ambos HTML por apertura directa,
  navegación, metas/avances, rutinas/pasos/alternativas, cronología, ausencia de
  códigos molestos, nota del paseo del5 sin duplicar, fotos offline, impresión
  y adaptación de ventana. No son pruebas nuevas de Codex.
- Textos generados en español sencillo; advertencias de datos incompletos o
  diferentes conservadas. Detalles técnicos en el desplegable. Las notas y nombres
  del usuario no se reescriben; estadísticas, datos originales y formatos intactos.
- Barra lateral en escritorio, cuadrículas adaptables, tarjetas amplias para
  rutinas extensas y fotografías, párrafos acotados. Fechas en el mismo orden;
  cronología lineal al imprimir. Vistas revisadas en1280/1440/1920/390.
- Selector nativo de cinco paletas de Fullhouse y modo automático. Impresión
  independiente blanca por defecto o con el tema elegido; controles ocultos.
  Aviso sobre Gráficos de fondo; sin JavaScript, almacenamiento ni recursos externos.
  Navegadores sin :has() conservan tema automático e impresión blanca con aviso.
- Ambos ejemplos y capturas regenerados. Dos frases explicativas de datos
  sintéticos simplificadas; hashes de ejemplos nuevos, sin alterar fuentes reales.
  Regresión exacta de los JSON/manifiestos/estadísticas del commit aceptado.
- Codex:25/25 en Node24.22.1 y22.23.5; TypeScript y ejemplos aprobados. Chromium:
  ocho vistas, cinco temas, automático y dos modos de impresión, navegación,
  teclado, offline, integridad y HTML hostil; sin solicitudes externas. No se
  repiten suites generales, emuladores o pruebas remotas no afectadas.
- Al preparar estos ajustes, PR52 quedó en borrador a la espera de aceptación;
  el propietario la confirmó posteriormente7/7, según el cierre anterior.
  No impresión física, Firefox/WebKit o teléfonos probados. Backend observado
  00014-vog/defaults cerrados intactos; sin despliegue, IAM, datos o dependencias.
  Guía y evidencia separada: docs/COMMERCIAL_HISTORY_REPORT.md.

# Comercial · informes personales de historial v1

- Los HTML de revisión confirmada, archivo disponible y tramos usan una presentación
  común: período, navegación, estadísticas conservadoras, constancia, metas/hitos,
  rutinas/pasos/alternativas y cronología con notas y fotografías incorporadas.
  Tema medianoche, claro por preferencia CSS, móvil e impresión, sin scripts/red.
- Se reúnen apariciones/notas/fotos repetidas entre fuentes sin mezclar identidades
  diferentes ni elegir una versión por orden de snapshots. Estados y valores
  distintos permanecen explícitos. Las configuraciones de rutinas no se convierten
  en ejecuciones ni se recalculan marcas históricas desde la plantilla actual.
- Nombres legibles cuando constan en las fuentes; relaciones ausentes o ambiguas
  se señalan. Códigos solo en detalle técnico opcional, excluido de impresión.
  Porcentajes sobre registros con estado único; tiempo planificado, nunca real.
- Filtro solo de HTML: JSON/respaldos/manifiestos conservan fuentes y huellas exactas.
  Consulta local de informes JSON antiguos sin importar ni modificar el Planner o
  candidatos. No se aceptan borradores/pendientes como fuentes confirmadas.
- Escapado y CSP, raster incrustado con encabezado concordante, sin SVG o solicitudes
  externas. Ejemplos sintéticos mensual y de varios años con capturas descargables
  en examples/history. Guía: docs/COMMERCIAL_HISTORY_REPORT.md.
- Codex: 22/22 en Node24 y22 (17 nuevas +5 regresiones), tramo dirigido1/1;
  TypeScript aprobado; Chromium1280/390 claro/oscuro/impresión y consulta inmutable.
  La política local impide file://; bytes HTML probados offline en memoria, sin
  eludirla. Evidencia inicial; apertura directa posteriormente confirmada por el
  propietario sobre6a5cfbd, según la actualización anterior.
- Sin datos personales ni fuentes reales, dependencias, infraestructura, IAM,
  backend, retención o historial v2. Observación cerrada00014-vog y precondiciones
  históricas intactas, defaults cerrados; sin despliegue/activación/merge.
  Privacidad/custodia/costes, pagos/soporte, 13 moderados/pin tar, BUG05/seis TODO
  y mejoras amplias del Planner continúan pendientes.

# Comercial · PR51: cierre documental del guardado continuo en D

- Evidencia del propietario sobre57f4259c44641fa1dffe7dbbe1708607fbca3970:
  Cloud Shell16/16 async-save, Node24.22.1; ensayo exclusivo de D sin readmisiones
  ni reinicio de cuotas. Red lenta sin bloqueo, persistencia tras recarga,
  candidato inmutable/edición posterior/huella/recuperación/sincronización verificados.
- La simulación offline de Chrome no acreditó desconexión de escrituras: los
  respaldos local/remoto coincidieron íntegramente. La desconexión física posterior
  sí dejó candidato pendiente durable. No se presenta como ensayo de acuse perdido.
- Dos pestañas: primera copia durable, segunda en RAM y exportada, sin sobrescritura;
  ambas exportaciones verificadas y primera rama reconciliada. Informe final:
  confirmed/saved, asyncSaves:true, durable:durable, hasPending:false.
- Plan8ce3788f…b02a5, release de ensayo4c6d8945…62fb4, revisión00013-div.
  Cierre0a982742…7d0ea: enabled/writes/admissions false, admitted:4, usagePreserved:true.
  Nueva identidad cerrada observada00014-vog/build4146d125…dd0f, mismo código ad46;
  rollback/inspección independiente con siete controles aprobados. Hosting habitual
  comparado byte a byte y única asignación temporal IAM de listado retirada/verificada.
  [Identificadores completos y límites](docs/COMMERCIAL_ASYNC_SAVE.md).
- Pendiente visual: el detalle podía seguir mostrando «Protegiendo cambios» durante
  desconexión aunque IndexedDB ya confirmara. No se corrige código en este cierre.
- Resultados reales atribuidos al propietario; pruebas previas de Codex conservadas,
  sin repetición. Solo documentación y descripción de PR: no operaciones reales,
  código, configuración, datos ni dependencias modificados. PR en borrador para
  revisión/fusión del propietario; no externos autorizados. Pines00012 e identidades
  históricas intactos; futuras operaciones necesitan base/planes/autorizaciones nuevos.
  Privacidad/custodia/soft-delete/costes, UX/informes, pagos/soporte, 13 moderados/pin
  tar y BUG05/seis TODO siguen pendientes. No se publican UID ni respaldos.

# Comercial · guardado continuo del Planner v1 en beta privada (preparación inicial)

- Las acciones ordinarias pueden encadenarse mientras se confirma la red. Un
  candidato enviado conserva ID/base/contenido/huella; el snapshot posterior se
  agrupa y protege en IndexedDB, con promoción tras verificar el recibo anterior.
- Una publicación en vuelo por cuenta/origen mediante Web Locks, comparación
  transaccional local y CAS remoto. Sin mezcla destructiva: conflictos y fallos
  conservan trabajo, exportación completa y recuperación explícita.
- Estados de protección local/sincronización/confirmación/atención separados;
  el Planner usa la última edición y no se recarga con respuestas antiguas.
  Restauración, eliminación, importación y cambio de cuenta conservan barreras.
- Pruebas focalizadas y guía en docs/COMMERCIAL_ASYNC_SAVE.md. Sin operaciones
  reales, despliegue, activación, borrado o merge; base cerrada00012-baf intacta.
  app.tsx/app.js, backend, reglas, IAM, dependencias, cuotas y datos preexistentes
  no modificados. La aceptación real posterior se registra en el cierre PR51;
  permanecen límites de serialización/durabilidad del navegador; BUG05/seis TODO
  y revisión comercial siguen abiertos.

# Comercial · PR50: cierre documental de aceptación real E

- Propietario: emuladores2/2 sobre81371c3, Node24.22.1; cliente15eec4e con informe
  autenticado en error/sin Planner, cancelación y aceptación positiva comprobadas.
- Local: local-account-erasure-confirmed, remainingWorkRecords:0, verifiedEpochs:1,
  enumerationComplete:true en fullhouse-private-beta-v1; plan
  f6fb89eeab360aaec6f79f7e1d7856ddcc07803667a939ef839f4329d35a35c4.
- Remoto: manifiesto v3 9d62a1cd554ec6f8b5a3975fae726faaec18d843d602c8da575a04be138b1b60,
  4 objetos/2741 bytes/17 documentos/0 globales adicionales; toolHash original,
  solicitud vigente/precondiciones y consentimiento independiente en cada fase.
  synthetic-E-erasure-verified:0 objetos/0 documentos/Auth ausente/protegidos intactos.
  Solo prueba mínima/tombstone conservados, sin acreditar borrado de copias proveedor.
- Hosting habitual13 restaurado/comparado. erasure-temporary-iam-revocation-verified:
  cinco asignaciones retiradas, roles/identidad conservados y runtime sin modificar.
  Backend cerrado00012-baf intacto. Sin inferir ahorro de factura o custodia permanente.
- Evidencia atribuida al propietario, separada de pruebas previas de Codex. Solo
  documentación: no se repiten pruebas/operaciones ni cambian código/datos/servicios.
  PR lista para revisión/fusión del propietario, no merge ni externos autorizados.
  Privacidad/plazos, UX/informes, pagos/soporte/dependencias/costes, BUG05/seis TODO
  pendientes. Guía: docs/COMMERCIAL_ACCOUNT_ERASURE.md.

# Comercial · PR50: confirmación e informe sin Planner montado

- Incidencia del propietario sobre81371c3: manifiesto E y cliente temporal preparados,
  backend00012 cerrado,9 copias/una base/0 bytes, exportación correcta; confirmación
  e informe seguro no funcionaban. No hubo borrado local demostrado.
- Confirmación local accesible en página principal, sin depender del iframe ni de
  session.ready: Cancelar/Escape, cuenta/proyecto, validación de identidad/ámbito,
  cancelación por cambio de sesión y mensajes explícitos. Sin consentimiento no borra.
- Informe seguro conectado a la sesión en vez de onPlanner; funciona en error remoto,
  declara remoteReady/plannerMounted y rechaza descargas de la cuenta anterior.
- Chromium1280/390 sin Planner con beta.ts real y servicios sintéticos: cancelación,
  positivo, comprobación/reportes/logout, sesión/ámbito y D/v1/alias preservados;
  regresión con Planner también aprobada. TypeScript/build cerrado correctos.
- Solo cliente/pruebas/documentación. toolHash idéntico
  5b203405788bd1c67a465e4b4e2528c8a1379f2f2597f0801307273c4ad82276;
  manifiesto/solicitud/base00012 conservados. No se renueva vigencia/autorización
  por mantener ese hash. Sin Firebase real, IAM, deploy, eliminación o merge.
  Guía: docs/COMMERCIAL_ACCOUNT_ERASURE.md.

# Comercial · preparación de aceptación de eliminación sintética E

- Base main918051b/PR49, rama feat/commercial-account-erasure-acceptance. Proveedor
  operativo revisado00012-baf/ad46 con00010 conservado como HISTORICAL_00010;
  proveedores históricos intactos, planes/consentimientos nuevos obligatorios.
- Runner Node22 E-only, config privada/E+A/B/C/D, guardias antes/después,
  solicitud vigente24h al iniciar, manifiesto técnico v3 reanudable por32 filas.
  Incluye archivos/fotos/revisiones/recibos y metadatos globales propios; Auth al final.
  Conserva solo tombstone/prueba acotada y agregados, sin reiniciar contadores.
- Reconﬁrmación explícita con Auth<5min, solicitud anterior inmutable/copia local,
  nuevo ID durable antes de enviar y reintento por el mismo ID. Sin cambiar fechas.
  Si hace falta ventana de solicitud, candidato E-only/lectura, sin abrir escrituras;
  otro cierre observado requiere su hash aprobado y manifiesto nuevo.
- Eliminación local relee la ausencia de registros de trabajo (solo epoch), informe
  seguro descargable de alcance/huellas; nueve copias anteriores son evidencia,
  no un plan reutilizable ni garantía de respaldo del contenido remoto.
- IAM no aplicado: identidad existente, cuatro roles reutilizados, cinco bindings;
  nuevo rol get/delete de objetos solo si falta evita reotorgar create. Sin grants
  runtime/Owner/Editor/claves, con comandos de retirada exactos.
- Codex:75/75 focalizados Node24/22; tras ajustes finales40/40 motor/runner (incluye
  11 nuevos), se solapan. Chromium1280/390,0 errores/red interceptada, TypeScript
  y build web cerrado11 archivos. Dos emuladores nuevos pendientes por descarga
  Firestore1.22.0 fallida; no se repiten ensayos históricos ni suites generales.
- Sin Firebase real, despliegues, IAM, renovación Premium, eliminación real o merge.
  User externos, privacidad/prueba mínima, UX/informes, pagos/soporte/dependencias y
  costes siguen pendientes. Guía: docs/COMMERCIAL_ACCOUNT_ERASURE.md.

# Comercial · PR49: aceptación local verificada y cierre documental

- Evidencia del propietario sobre7c4e67a999b8309e49a100bee2d1b9ac2545245c:
  compilación/publicación temporal correctas; preparación E en el mismo perfil,
  9 copias/una base IndexedDB/0 bytes de fotografías originales locales.
- Descarga verificada con PowerShell: fullhouse-private-local-recovery,v1,
  8 registros IDB+1 localStorage; SHA-256
  409700fbf03b8b11cf1d4bcdc056e8533fa722f23909374e2fdc2995e250cac8.
  Preparación y exportación local verificadas en Staging; no eliminación efectiva
  ni restauración integral/custodia permanente demostradas por la descarga.
- Rechazo remoto esperado con backend cerrado. Hosting habitual restaurado13 archivos,
  HTML comparado; identidad observada00012-baf y sus campos intactos. Sin eliminación,
  renovación Premium, IAM o nueva release backend. E sigue conservada.
- Solo documentación de cierre: no se repiten pruebas/compilaciones/auditorías ni
  operaciones reales por Codex. Regresiones previas y evidencias históricas preservadas.
  Eliminación E, última copia/custodia, UX amplia y requisitos comerciales siguen
  pendientes. PR preparada para revisión/fusión del propietario, permanece en borrador.

# Comercial · PR49: cierre real D/E y corrección de acceso local

- Propietario enc417aaee: custodia3/3, admisión/aislamiento/guardado/recuperación,
  actividades pasadas, foto Premium y exportaciones JSON/HTML/v1 offline comprobados.
  Compactación D365d/México/corte2025-12-04;23/23 objetos reconstruidos antes de
  retirada,22/22 revisiones/recibos y una foto después. Capacidad66.158→63.395 B,
  crédito2.763 B, originales35.709 B, reservas0 y bloqueo liberado; no ahorro de factura.
  A/B/C manifiesto idéntico, Hosting restaurado y seis grants temporales retirados.
- Cierre observado00012-baf/ad46, identidad completa en guía;00010 y demás cierres
  históricos y pines del código intactos. Sin operaciones reales nuevas de Codex.
- E: solicitud confirmada, eliminación local y remota pendientes. Causa reproducida
  en aplicación: App Check oculta el global IndexedDB, botón ignoraba la fábrica
  capturada. Se reutiliza esa capacidad, sin restaurar global/persistir tokens.
- Inspección local segura ante ausencia/denegación/bloqueo/timeout, cierre de handles,
  mensajes/procesamiento/reintento y diagnóstico sin contenido. No inventa inventario
  vacío ni declara completitud cuando solo puede revisar la base actual.
- Codex:38/38 Node24 y38/38 Node22, TypeScript/build cerrado y Chromium1280/390
  con core real y errores simulados; cero errores JS y red interceptada. Nuevas
  regresiones preservan notas/fotos/candidatos/otra cuenta/v1. Sin pruebas reales repetidas.
- Warning SDK reproducido loopback Node22:40 avisos/20 streams terminados y recolectados,
  traza teeny-request;2/2 regresiones. No evidencia de acumulación en esa muestra,
  sin supresión/límites mayores/actualizaciones. No prueba universal de ausencia de fugas.
- Última copia/custodia y E pendientes; mejoras amplias de guardado/consulta/HTML,
  español de correo, privacidad/pagos/soporte/dependencias/costes, BUG05/seis TODO
  quedan abiertas. Guía: docs/COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md.

# Comercial · PR49: tramos offline, custodia y aceptación D/E

- Evidencia del propietario,3fb1b2196e022ef21aa0c448b0997aaa677cfeb2:
  Node24.22.1, tres emuladores paginados3/3/salida0; planes Node22.23.5
  lifecycle22131d8d…efc4b/ejecutor56501bca…5a9b5. Base00010, sin operaciones
  reales. Se conserva atribuida al propietario y no autoriza código/planes nuevos.
- Checkpointa9607ad documental y917a9e3 funcional publicados; respaldo original
  28d8d9e en backup/pr49-recovery-6c1a39a intacto.
- Exportación paginada/multipartes con fotos deduplicadas por tramo, HTML offline,
  JSON verificable y respaldo v1 por fuente, sin fusionar hechos ni cambiar fotos/IDs.
- Aviso visible30d, checkpoints7d, custodia releída y consentimiento específico para
  retirada técnica; sin TTL ni retiros reales. Pines/leases y reservas sin recibo
  bloquean. Reconciliación física/ledger; fuentes compartidas quedan protegidas.
- Recibo retirado exige candidato completo y compara sus hashes/bytes con prueba
  y recibo original. Paquetes v1 antiguos preservados; sin confirmación de solo
  metadatos. Lectura/restauración remota de fuentes retiradas deja de estar disponible.
- Solicitud propia de eliminación desde UI aislada, exportación ofrecida, Auth
  reciente, ID durable/idempotente. No elimina nada por pulsar solicitar. Borrado
  físico sigue separado del runtime, con permisos/plan/consentimiento propios.
- Candidato real de ensayo restringido a D/E exactas; A/B/C no se revocan/reinician.
  Transporte y verificación anteriores reutilizados con base00010, hashes y
  consentimiento independiente. Generador IAM/guardia de metadata, sin aplicar IAM.
- Presión4MiB/8 publicaciones solo señal técnica, no cuota comercial. Texto activo
  durante downgrade se mide sin cargarle historia conservada en gracia; validación
  transaccional de tier/política y cuotas actuales sin cortar datos guardados.
- Modelo365d repetido solo para casos antes excedidos: pico vivo6.066.209 B Gratis,
  26.020.279 B Premium+gracia; archivo/gracia separados. Condicionado a mantenimiento
  y custodia puntuales, no prueba de Firebase/factura/RAM; soft-delete estimado hasta
  1,93GB Premium. Nuevas cuotas no aumentadas; no promete20 usuarios de carga extrema.
- Pruebas focalizadas/documentación en tests/README. Nuevos emuladores de custodia3
  pendientes por descarga fallida; no se atribuyen a los3 anteriores del propietario.
  Código público/workflow, reglas, IAM real y locks intactos. Sin operaciones reales,
  activaciones, merge o despliegues.13 moderados dev/pin tar, BUG05 y6TODO conservados.
  Guía: docs/COMMERCIAL_LIFECYCLE_ACCEPTANCE.md.

# Comercial · PR49: recuperación, mantenimiento por lotes y límites medidos

- Recuperado commit6c1a39a y trabajo pendiente sin reset/clean. Backup remoto
  `backup/pr49-recovery-6c1a39a` y rama PR49 protegidos por
  28d8d9e51369ad1c528b583f597a88dddd746a26; checkpoint61ebc2e posterior.
- Evidencia del propietario en5ace02b: Auth/Firestore/Storage emulados3/3,
  Node24.22.1/salida0; plan offline Node22 f4555d2f…3b03. Se atribuye al
  propietario y a ese código, no autoriza versiones o planes posteriores.
- Lotes nuevos sin techo global2.000/500: páginas64, archivo inmutable CDC/gzip,
 16 objetos/8MiB por paso, CAS/pines/leases y recibos v1 exactos. Compensa capacidad
  solo tras reconciliar físico/reservas; débito si el archivo cuesta más. Mantiene
  reservas inciertas e históricos; fotos nuevas verificadas no se cobran repetidas.
- Ejecutor Node22 separado, IAM propuesto no aplicado, UID sintético nuevo,
  manifiesto privado/hash de herramienta, consentimientos por acción y físicos,
  status de solo lectura y reanudación sin rollback/reintento automático. Borrado
 32 objetos/docs por paso, incluye hijos de padres ausentes; Auth al final.
- Borrado local: vista previa/exportación privada/consentimiento, alcance UID/proyecto,
  CAS y hashes de fotos; época bloquea instancias antiguas. Otras cuentas, v1 global
  y alias intactos; no promete borrar perfiles/dispositivos/exportaciones ajenos.
- Modelo representativo200 guardados/día con notas y PNG semanal Premium:
 30d3,91/5,03MB físicos;365d41,90/73,08MB. Gratis365 excede32MiB; pico Premium
 164,89MB excede128MiB. Codec medido, no latencia/factura/memoria Firebase. No se
  elevan cuotas; se proponen cadencia por bytes y custodia/retirada por aprobar.
- Contabilidad alternativa de transferencia opt-in permanece false; cuotas numéricas
  e históricos sin resets. Archivo completo combinado sigue limitado500/32MiB.
- Pruebas focalizadas y tabla final en tests/README y guía. Nuevos emuladores3
  preparados, intento detenido al descargar Firestore1.22.0; el3/3 anterior del
  propietario permanece válido para5ace. Sin repetir suite general/auditorías.
- Todo cerrado, sin Firebase real/IAM/despliegues/borrados reales. Usuarios externos
  bloqueados por sostenibilidad, última copia/privacidad y aceptación pendiente.
  Sin nuevas dependencias;13 moderados dev/pin tar, BUG05 y seis TODO conservados.

# Comercial · issue48: ciclo de datos opt-in y consulta de confirmados

- Nueva base operativa 00010-nav, sin alterar proveedores históricos 00006/00008,
  datos, recibos, reservas, tres admisiones ni uso de los ensayos reales.
- Ventana activa de actividades 30/365 por día civil/zona aprobada; futuras y datos
  activos conservados. Downgrade sin fecha verificable bloquea poda. Sin TTL.
- Archivo inmutable con huellas y fuentes v1 separadas, HTML/JSON offline, rango y
  respaldo por fuente; visor local sin importar al Planner. Recibos antiguos leen
  sus bytes archivados. Compactación CAS/generaciones, pines, checkpoints y crédito
  físico separado, sin reiniciar contadores. Última copia no se retira.
- Eliminación propia por UID en puertos: autenticación reciente/consentimiento,
  inventario, bloqueo, progreso reanudable, verificación y Auth al final; tombstone
  mínimo impide volver a publicar con candidatos antiguos. No hay ejecutor real.
- Consulta de confirmados en otro Planner de solo lectura durante recuperación;
  candidato/borradores/ID/base/hash/paquete conservados. App pública intacta.
- Codex: 20/20 Node24 y 20/20 Node22, Framework3/3 Node22, regresiones31/31 y planes3/3,
  TypeScript/build cerrado correctos; Chromium1280/390 interceptado sin errores JS.
  Tres casos de emuladores preparados, bloqueados antes de correr por descarga de
  Firestore1.22.0. Sin prueba ni operación Firebase real.
- Bloqueos: emuladores, ejecutor/permisos mínimos, custodia y procesamiento por lotes;
  no se demuestra capacidad diaria 30/365. Sin habilitar usuarios externos, despliegue,
  pagos o borrados reales.13 moderados/pin tar y BUG05/seis TODO siguen pendientes.
  Guía: docs/COMMERCIAL_LIFECYCLE.md.

# Comercial · PR47: ensayo real cerrado, evidencia del propietario

- Propietario confirmó ensayo sobre a19ea3acf51841a1c79c284f025cc047d3af525c:
  emuladores finales 3/3 Node 24.22.1, plan Node 22.23.5, despliegue verificado 00009-laz.
  Plan c0f101fb…78955 y release 71892514…96ce completos en la guía. No son pruebas
  nuevas de Codex ni una autorización reutilizable para otra versión.
- A/B conservaron acceso propio, reservas y presupuestos; X sin admisión; C creada
  y admitida expresamente. C comprobó guardado/recarga, límite de metas Gratis,
  recuperación de candidato, restauración y descargas HTML/JSON/v1. HTML con foto
  consultable offline; una revisión confirmada, sin archivo histórico completo.
- Premium temporal de C, foto, revocación/regreso a Gratis, conservación de la foto,
  bloqueo de nuevas fotos y guardado de texto comprobados por el propietario.
- Pausa rechazó modificación con candidato durable y datos confirmados existentes;
  no se comprobó igualdad exacta tras recargar por bloqueo de navegación. Pendiente
  modo de consulta de confirmados con candidato abierto, sin cambios incompatibles.
- Primer cierre detenido por estado administrativo distinto; diagnóstico de lectura
  sin recibo, cierre posterior con estado actualizado y mismo ID confirmado.
  Final: enabled/writesEnabled/admissionsEnabled:false, admitted:3, usagePreserved:true;
  acceso remoto rechazado en B. Sin resets ni borrados, según el propietario.
- Nuevo cierre observado 00010-nav/ad46e174…ffbe15, build
  dc2a97e3-16f9-45f5-b9df-e074fbaf58c1, digest f016289e…be74c,
  fingerprint d8b85be9…b13f6; rollback/inspección beta-closed-observed 7/7 cada uno.
  Hosting habitual restaurado con 13 archivos y HTML remoto exactamente igual al build.
- Solo documentación; sin pruebas/auditorías/builds/operaciones reales repetidos.
  Pines de código 00008 y 00006 intactos. Próxima entrega: adoptar 00010 conservando
  datos/reservas/cuotas/recibos, retención 30/365/archivo/capacidad y eliminación UID;
  UX de lectura, correo en español, aspecto HTML e información duplicada del plan.
  Privacidad/condiciones/pagos/suscripciones/soporte, 13 moderados/pin tar y BUG05/seis
  TODO siguen pendientes. Guía: docs/COMMERCIAL_PRIVATE_BETA.md.

# Comercial · PR47: guardados sin cuota comercial y contrato de retención

- Propietario confirmó3/3 emuladores en Cloud Shell sobre4e09a515b7efe358bdff82096e6aebab1f34f659,
  Node24.22.1, sin fallos/omisiones/TODO, y plan offline correcto en Node22.23.5.
  Se conserva como evidencia del commit anterior, separada de Codex/Firebase real.
  No se comunicó su hash; el plan previo no autoriza la versión modificada.
- Se retiran operacionesDay/Month de los niveles comerciales. Guardas técnicas
  comunes:2.000 operaciones/UID/día y10.000 globales, RPC240/12.000 por UID y
  600/60.000 globales,256MiB/UID/día y2GiB globales. Uso, identidades, idempotencia,
  CAS y presupuestos previos se conservan; sin reinicio de contadores reales.
- Retención provisional de actividades:30 días Gratis/365 Premium, sin poda ni
  ocultación. Revisiones técnicas/recibos son distintos. Se documentan raíces,
  archivo/exportación, pines, restauración y liberación verificable de capacidad;
  archivo completo y eliminación segura se reservan para la siguiente entrega.
- Ambos planes exportan HTML offline sin scripts/red, JSON estructurado y respaldo
  version1 de una revisión confirmada consultada, con huella comprobada. No reúne
  otras revisiones ni inventa hechos/definiciones históricas. El respaldo completo
  y las fotografías/notas/IDs anteriores se conservan.
- Codex:19/19 Node24 y19/19 Node22, TypeScript remote-client/builds y Chromium tres
  perfiles con SDK/tráfico interceptado, descargas y apertura HTML offline.
  Sin repetir suite general, Framework, emuladores, auditorías ni operaciones reales.
- La reserva32/128MiB puede agotarse sin limpieza: no se garantiza aún que30/365 días
  quepan. Exposición técnica de transferencia requiere aprobación de coste. Todo
  cerrado por defecto; sin infraestructura/IAM/dependencias/deploy/activación/borrado.
  Continúan13 moderados dev/pin tar, BUG05/seis TODO y bloqueos de beta externa.
  Contrato: docs/COMMERCIAL_ACTIVITY_RETENTION.md.

# Comercial · issue46: Planner habitual de beta privada, cerrado por defecto

- Nueva variante de acceso normal con Auth/App Check y Planner v1 reutilizados,
  sin hashes ni claves que deba introducir el usuario. Plan/cuotas desde servidor,
  revisiones por selector, recibos, CAS, candidatos y borradores IndexedDB aislados.
  Informes seguros sin contenido y carga de foto mediante selector habitual.
- Backend beta separado: invitación revocable/cupo atómico, política Gratis/Premium,
  conteo completo de subpasos/alternativas, downgrade sin borrar fotos y límites en
  API/restore/TX. Reservas idempotentes previas al upload, límites RPC/transferencia
  por cuenta/globales y pausa/cierre. Propuesta20 plazas,3/5/10 Gratis; pendiente
  de aprobación. Retención sin GC y reservas acumuladas explicadas en la guía.
- Nueva base operativa00008-mex/ad46e174, sin retocar historia PR35/41/43/45 ni
  precondiciones00006. Admisión de cuentas previas conserva foto/grant revocado/uso,
  copia su suelo y mantiene los techos24 operaciones/64MiB, sin reset ni ampliación.
- Runner offline por defecto, consentimientos separados por acción/hash/estado/
  comando. Misma identidad builder/runtime/capacidad y rollback corregido verificado;
  sin eliminación ni reintentos automáticos. Configuración Hosting optativa separada.
- Codex:15/15 Node24,15/15 Node22,3/3 Framework Node22,63/63 regresiones focalizadas,
  Chromium tres perfiles1280/390 con tráfico interceptado y cero erroresJS;
  comprobaciones TypeScript/build correctas. Emuladores nuevos bloqueados al
  descargar Firestore1.22.0: tres casos preparados, no ejecutados. Sin Firebase real.
- No cambia app.tsx/app.js, flujos locales/guardas PR19, workflow, reglas ni locks.
  Usuarios externos bloqueados hasta eliminación efectiva probada y privacidad/
  retención aprobadas.13 moderados dev/pin tar, BUG05/seis TODO, pagos, soporte y
  publicación siguen pendientes. Guía: docs/COMMERCIAL_PRIVATE_BETA.md.

# Comercial · PR45: ensayo Premium completado y cierre documental

- Evidencia del propietario sobre01c91341cfe8d4e5d17a1ccb8095300c93466bc7:
  trial505d657c-087d-4335-92ed-292c7be66b30, inventario canStart:true sin incidencias,
  uso/cabezas conservados, transición cerrada y deploy/inspect7/7. Plan, inventario,
  release a17de36c y demás identidades completos en COMMERCIAL_PREMIUM_ACCEPTANCE.
- A/A2 verificaron fotografía sintética desde Planner, lectura y mismas huellas;
  B confirmó aislamiento y negativa Gratis. Revocación comprobada; A conservó
  foto/huellas al guardar texto y rechazó nuevas fotos. Restauración exacta B
  como revisión nueva conservó la posterior; recuperación antes de enviar y
  después de commit verificado mantuvo ID/base/hash. Tercer UID real rechazado;
  pausa/cierre y sus negativas desde UI confirmados. Aceptación específica satisfecha.
- Informes cliente revisados por propietario y ChatGPT, sin firma ni certificación
  independiente. photo-candidate sigue parcial; dos despachos negativos del mismo
  ID no son dos commits. Acuse descartado deliberadamente tras commit real,
  sin afirmar desconexión accidental ni expiración natural de Premium probada.
- Rollback/observación cerrada7/7: código corregido ad46e174…ffbe15, nueva revisión
  remotev1-00008-mex, build d6d3daaa-88ba-4be1-ac52-609147ea6d6b,
  digest539e9b88…49d6b y fingerprint f904a383…a575. Hosting13 restaurado,
  página retirada curl/cmp y autorizaciones temporales retiradas, según propietario.
- Historia PR35/41/43/00005/00006 intacta. Código/precondiciones siguen en00006;
  próxima entrega deberá fijar00008 y considerar foto persistida, grant revocado
  y uso acumulado, sin resetear cuotas ni borrar datos para reabrir el ensayo.
- Solo documentación; Codex no repitió pruebas, auditorías, builds ni operaciones
  de servicios. Sin código/dependencias/IAM/reglas/datos/Hosting modificados.
  Pendientes13 moderados dev, pin tar, cuotas/abuso, retención/borrado, privacidad,
  suscripciones, pagos, soporte y publicación; BUG05 y seis TODO siguen abiertos.

# Comercial · PR45: handoff de la base cerrada corregida

- Propietario confirmó34f113f: instalación limpia sin scripts, backend0 avisos,
  raíz13 moderados/0 altos/0 críticos, emuladores Premium3/3/salida0, plan offline,
  inspección base7/7 y despliegue corregido7/7; verified/controlsUnchanged:true,
  premiumTrialStillBlocked:true en el procedimiento anterior. Ventana sin iniciar.
- Nueva base aprobada ad46e174…ffbe15: remotev1-00006-pex, build
  9bf53cfa-0ffd-4aa2-8313-3790aac60ed4, digest40924e18…ae988,
  fingerprint26dcecc6…59cc. Registro completo y plan6c37d2e9…b550 en la guía.
- Proveedor operativo separado: hash/once archivos corregidos, backend cerrado,
  UID vacíos y mismas identidades/capacidades. Preflight exige revisión/build/
  digest/fingerprint/endpoint y siete controles. Rollback Premium corregido con
  aprobación separada, sin reutilizar lock vulnerable ni exigir la antigua revisión
  al verificar la nueva que genere Google. Historia PR35/41/43/00005 intacta.
- Handoff probado localmente:7/7 Node24 y7/7 Node22, dos selecciones Premium y
  dos del mecanismo previo. Sin repetir emuladores, Chromium o suites generales;
  sin operaciones reales. Guía con comandos de preparación privada, tercera
  cuenta, inventario y plan nuevos, conservación de archivos y permisos por fase.
- No se cambian dependencias, cuotas, datos, backend desplegado, IAM, reglas ni
  Hosting. Continúan13 moderados dev y pin temporal tar. Retirar la falta de base
  no activa el ensayo ni autoriza deploy, usuarios o merge.

# Comercial · PR45: evidencia de emuladores y correcciones selectivas de dependencias

- Propietario:9dcd1bf, Node24.22.1, demo-fullhouse-remote con Auth/Firestore/Storage,
  3/3, cero fallos/salida0 y plan offline correcto. Ventana Premium no iniciada.
  Es evidencia del propietario sobre el commit anterior, no de Codex/locks nuevos.
- Mantiene Tools15.37.0 y SDKs. Locks: cross-spawn7.1.2, websocket-driver0.8.3
  raíz/backend; uuid11.1.1 solo para cloudevents/gaxios6. Pin temporal tar7.5.21
  no afectado por regresión>=7.5.22; no se fuerza tar8 incompatible con streams
  node-gyp. Sin audit fix, cambios masivos ni aprobación de scripts de instalación.
- Auditoría independiente Codex: raíz32→13 (moderados dev), producción web5→0 y
  backend6→0. El propietario había comunicado19/1; no se confunden contadores
  ni se declara la imagen desplegada corregida. Pendientes individualizados:
  OpenTelemetry/glob/minimatch, cuatro GHSA y diez padres.
- Lock backend invalida el código cerrado local: se conserva evidencia exacta
  de1e930e8a/once archivos, identidad00005-wag intacta, sin argumentos deploy
  ni instalación del lock histórico. Candidata cerrada nueva ad46e174…ffbe15;
  runner cerrado con aprobación separada de acción/plan/release, siete controles,
  mismas identidades/capacidad, sin IAM/activación/reintentos/borrado automáticos.
  Deploy/rollback Premium bloqueados hasta aprobar y fijar la nueva base segura.
- Codex:6/6 seguridad Node24/22,94/94 focalizadas,50/50 backend/arranque Node22,
  41/41 herramientas/gcloud (grupos superpuestos), Chromium cuatro perfiles
  sintéticos y checks correctos. npm ci limpio sin scripts en ambos runtimes.
  Descarga de emulador bloquea repetición con locks nuevos; Cloud Shell pendiente.
  Sin operaciones reales, infraestructura, reglas, datos ni Planner público.
  docs/COMMERCIAL_DEPENDENCY_REVIEW.md detalla riesgos y siguiente autorización.

# Comercial · issue44: ensayo Premium y aceptación puntual, preparación desactivada

- Base ed1a551 (PR43 fusionada). Un artefacto optativo reutiliza Planner v1,
  sesiones/IDB, recibos y medios. Foto sintética pequeña desde el Planner, lectura
  con huella en otro perfil, pruebas Free/tras revocar, restore textual exacto,
  recuperación tras recarga y negativas explícitas de pausa/cierre.
- Plan offline e inventario dirigido desde la identidad cerrada remotev1-00005-wag.
  Capacidad real obligatoria antes de aprobar; transición con huella sin borrar
  datos/uso ni ampliar64MiB. Un grant staging-owner por una hora, solo del propio
  ensayo; se rechazan derechos ajenos, revocación explícita y no destructiva.
- Tercer UID preparado fuera de allowlist para una lectura negativa al backend
  con Auth/App Check real, únicamente después de alta/autorización del propietario.
  Informes automáticos acotados sin UID/credenciales/contenidos. El descarte de
  acuse es deliberado **después de verificar commit**, no pérdida accidental real.
- Codex:14/14 pruebas nuevas en Node24 y14/14 en Node22;59/59 regresiones
  focalizadas. Chromium156 con cuatro perfiles/IDB nativa/1280 y390px/teclado,
  todo tráfico interceptado, cero erroresJS. Check/app sincronizado y cliente TS
  correctos; build habitual13 archivos y sin conexión remota.
- Nuevos emuladores pendientes: descarga Firestore JAR1.22.0 bloqueada. No se
  sustituyen por servicios reales. No se repiten auditorías/suites no afectadas.
- Sin operaciones reales, IAM/reglas/despliegues, cambios al Planner público ni
  dependencias. Ensayo real pendiente;16 avisos moderados raíz, privacidad,
  cuotas/retención, suscripciones/soporte, BUG05 y seis TODO conservados.
  Guía y comandos: docs/COMMERCIAL_PREMIUM_ACCEPTANCE.md.

# Comercial · PR43: ensayo real del Planner concluido y cierre documentado

- Evidencia proporcionada por el propietario sobre el commit funcional
  2a13b5b430e36085a8c8650cc01434086eed1310. Emuladores Cloud Shell 3/3,
  Node 24.22.1, salida 0. Codex conserva su intento anterior bloqueado y sus
  pruebas locales/simuladas como evidencia distinta; no repite operaciones.
- Preflight canStart:true, controles cerrados, datos/revisiones/uso conservados;
  transición deshabilitada sin reset. Trial 2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f,
  plan 154ea3d5…5c1c4b, release fe05da2b…b4f44; deploy 7/7,
  remotev1-00004-fus, build 38a62080-4284-426d-83af-51c3aa1765fc.
- A leyó su revisión PR41 y B fue bloqueada; luego escritura A/B abierta y
  guardados con huella verificada, datos independientes. A2 eligió servidor y
  la UI indicó conservar recuperación del candidato. Borrador recuperado tras
  recarga; consulta/exportación de revisión posterior realizadas.
- Restauración visual parcial: sin igualdad exacta de huellas ni restauración
  integral demostradas. Candidato tras desconexión/recarga: observación parcial,
  sin identidad estable ni pérdida real de acuse demostradas.
- Reanudación de escrituras y pause-confirmed/close-confirmed comunicados;
  accesos A/B y escrituras deshabilitados, uso conservado. No evidencia explícita
  suficiente de denegaciones UI tras pausa/cierre.
- Rollback/verificación 7/7 cada uno al mismo código cerrado 1e930e8a…d1af,
  nueva identidad remotev1-00005-wag, build aadeaa64-196a-42e4-82e1-bc3c72a2919d,
  digest sha256:3ba0197a…8ea612. PR41/PR35 conservan sus identidades históricas.
- Hosting habitual restaurado: 13 archivos, página temporal retirada según
  curl/cmp del propietario. Autorizaciones temporales Cloud Shell retiradas.
- Solo documentación; runners/constantes funcionales intactos. Pendientes lagunas
  de evidencia, Premium positivo, tercer UID real, 16 avisos moderados raíz,
  privacidad, cuotas, retención, suscripciones y soporte. BUG05 y seis TODO
  históricos sin resolver. Evidencia completa: docs/COMMERCIAL_CONNECTED_PLANNER.md.

# Comercial · issue42: preparación inicial del Planner v1 conectado (histórico)

- Base 92a4646 / PR41 fusionada. Se reutiliza el Planner real y se extrae la UI del
  laboratorio 3B/3B.2: mismo puerto, sesiones, candidatos IDB y borradores. La nueva
  página aislada conecta metas/rutinas/calendario/progreso, con confirmación por
  recibo/hash, CAS, recuperación y restauración propia como revisión nueva.
- Auth en memoria, correo verificado y Enterprise real preparados; origen/app/
  proyecto y endpoint del informe oficial fijados. Scope propio, sin adoptar
  candidatos PR41 ni datos locales. Respuestas tardías y trabajo de cuentas se
  aíslan. Se conservan las guardas PR19 y app.tsx/app.js sin modificar.
- Gratis sin nuevas fotos, importación y ejemplos bloqueados solo en variante;
  exportación v1, borradores y candidatos se conservan. Cierre con copia durable
  explícito; recuperación local autenticada tras caducidad sin llamadas de datos.
- Perfil temporal del mismo backend v1: dos UID, dos horas y límites propuestos
  en plan. Transición CAS desde controles PR41 cerrados conserva cabezas, uso,
  reservas y revisiones. Capacidad insuficiente bloquea antes de transición.
  Deploy/apertura/cierre/rollback con consentimientos separados, sin acciones reales.
- Pruebas focalizadas y procedimiento: docs/COMMERCIAL_CONNECTED_PLANNER.md y
  tests/README.md. No se repiten auditorías/ensayos reales anteriores. Pendientes
  emuladores completos y Staging de la nueva variante, Premium positivo, tercer
  UID real, 16 avisos moderados raíz y políticas/cuotas/pagos de beta.

# Comercial · PR41: ensayo real de almacenamiento completado y cerrado

- Propietario confirmó 77d27aa completo: emuladores finales 5/5, Node22.23.5,
  salida 0; preflight real 10/10 y dos cuentas inicialmente vacías. Codex no repite
  pruebas, auditorías o solicitudes; actualización exclusivamente documental.
- Trial 55c0d8f4-3906-47b4-a88c-2af7368dfef4, plan 3d577963…f9850d,
  release experimental 4b5632cc…07c3, revisión remotev1-00002-yen,
  build e439201c-a88e-4905-af93-b1df349e4c2e: deploy/inspección 7/7 cada uno.
- Guardados confirmados, recuperación por recibo tras pérdida simulada de acuse,
  recarga/A2 con conflicto y candidato durable exportado, aislamiento bidireccional,
  Auth ausente, dueño inyectado e idempotencia verificados por el propietario.
- Restauración como revisión nueva conservó la segunda; A3 leyó independientemente
  la restaurada. Huella idéntica 8c750324…815d9; Free rechazó nuevas fotos en A/B.
- Pausa/cierre confirmados; control y accesos A/B deshabilitados, uso conservado.
  Vuelta a código cerrado 1e930e8a…d1af: remotev1-00003-nul,
  build 85bb2dbe-bfe0-48d8-8d8a-70054e22465c, digest sha256:24d524d9…c1a8c;
  reversión y verificación 7/7 cada una. Identidad nueva, distinta de PR35.
- Hosting normal 13 archivos, sin laboratorio; curl/cmp confirmó index habitual.
  Pendientes: Premium positivo, conectar Planner, tercer UID real (solo sintético)
  y 16 avisos moderados raíz. Evidencia completa: docs/COMMERCIAL_STORAGE_TWO_ACCOUNT_TRIAL.md.

# Comercial · issue40: recuperación, evidencia de emuladores y cierre de preparación

- Recuperado acd813a remoto sin reconstruir: 21 rutas del checkpoint, tres archivos
  nuevos y tres documentos existentes adicionales conservados en 8cdfdcc (27 rutas
  frente a main; el recuento inicial de 24 omitía tres documentos). No pruebas activas.
- Propietario confirmó 5/5 emuladores sobre acd813a60d742079ada950ee69bd18b84c3b6eda,
  Node22.23.5, demo-fullhouse-remote, Firestore v1.22.0 Standard y Storage Rules
  Runtime v1.1.3: cero fallos/canceladas/omitidas/TODO, salida 0 y cierre correcto.
  Evidencia de Cloud Shell separada de Codex y de Firebase real.
- Conservados 19/19 Node24, 21/21 Node22, 45 regresiones y Chromium en tres perfiles.
  Recuperación verificó solo la regresión afectada de config/artefacto: 1/1 en
  Node24 y el mismo 1/1 Node22, sin repetir suites anteriores.
- Los cinco casos del propietario prueban acd813a; el wrapper de corpus se endureció
  después. Su revalidación de emuladores final se identifica expresamente, sin
  extender la evidencia antigua ni repetir auditorías PR35/37/39.
- Guía completa de autorización, preflight, activación, pruebas, pausa, cierre y
  rollback. No activación, solicitudes reales, configuración Firebase o merge.
  Premium positivo y 16 avisos moderados raíz continúan pendientes.

# Comercial · issue40: almacenamiento v1 de dos cuentas, preparación optativa

- Base main b49c6082; artefacto separado para dos UID privados, corpus sintético,
  caducidad de dos horas, aprobación por acción/planHash/releaseHash y builder
  dedicado. Defaults, backend habitual, cliente público, reglas e IAM intactos.
- Control/access deshabilitados al crear, apertura A/B explícita, pausa y cierre
  preservan cuotas. El control participa también en la TX de publicación; uploads
  previos pueden dejar huérfanos sin revisiones confirmadas. No se elimina nada.
- Harness sin Planner, Auth/App Check reales preparados desde PR39, adaptador y
  sesiones durables reutilizados con scope trial/UID; no importa metas locales.
  Recibos, CAS, negativos de dueño/Auth, restore y Free explícitos. Premium/foto
  positiva real aplazada, sin grants o pagos. Rollback cerrado por hash, sin retry.
- Codex: 19/19 Node24; mismos 19 + dos startup Node22 = 21/21; 45/45 regresiones
  cliente/durable; Chromium interceptado en tres perfiles (1280/390). Tipos/builds
  aprobados. Sin solicitudes a servicios reales, deploy, activación o merge.
- Emuladores: el intento inicial de Codex falló por descarga. El propietario
  ejecutó después 5/5 sobre el checkpoint, registrado arriba; no Firebase real.
  Dieciséis avisos moderados raíz pendientes.
  Plan, permisos, comandos, costes/límites y cierre:
  docs/COMMERCIAL_STORAGE_TWO_ACCOUNT_TRIAL.md.

# Comercial · PR39: evidencia real de credenciales válidas y retirada del ensayo

- Propietario confirmó el 30 nov 2026 el ensayo de 93e09f3 completo, Node24.22.1
  para compilaciones/locales 11/11 y Node22.23.5 para observaciones; plan
  60a02a10…d5fb010 verificado. Compilaciones auth-trial y staging correctas.
- Run 89fd220c-d645-432f-9813-d5b06b536e0c: preflight-verified y
  closed-auth-appcheck-confirmed; cinco expected:true (dos 503 UNAVAILABLE y
  tres 401 UNAUTHENTICATED), 10+10 controles, seis metadata HTTP200 y unchanged:true.
- Fraud Defense ya configurado y ambos dominios autorizados. Se reutilizó una
  cuenta; las dos existentes se conservan. Backend/cliente/activación siguen false.
- Propietario publicó el ensayo (16 archivos), reconstruyó/publicó staging normal
  (13, sin auth-trial) y confirmó con curl/cmp el index habitual en la antigua URL.
  Página retirada y variables temporales de autorización eliminadas.
- Evidencia atribuida al propietario; Codex no repitió pruebas, compilaciones,
  auditorías o despliegues. Solo documentación, sin cambios funcionales.
- Faltan autorización de datos, aislamiento remoto, prueba de no escrituras más
  allá de HTTP, exigencia independiente de Auth ausente, guardado y restauración.
  Dieciséis avisos moderados raíz siguen pendientes de revisión precomercial.
  Siguiente etapa separada: datos limitados a dos cuentas, público desconectado.

# Comercial · issue38: preparación inicial de Codex sin red real

- Base main bd00f105; nueva página aislada sin Planner, con SDK Web fijado,
  Auth en memoria y Enterprise sin debug ni auto-refresh. Solo cinco read con
  resultados previstos 503/401; no cuenta nueva, save, restore o activación.
- Plan offline, consentimiento/hash independiente, preflight de 15 minutos y
  postflight de lectura reutilizan los diez controles PR37. La exportación de
  metadata no ejecuta sus negativas; el hash histórico PR37 no se reutiliza.
- Se bloquea caché IndexedDB solo en la ventana de ensayo y se cierra sesión;
  sin borrar datos de origen. Informes sin UID/correo/JWT/contraseña. Publicación
  del harness y prueba real necesitan permisos independientes del propietario.
- Codex: 11/11 Node24 y mismas 11/11 Node22; Chromium sintético 1280/390, cinco
  POST y un exchange interceptados por viewport. Sin emisión/verificación real,
  auditoría de infraestructura ni repetición del ensayo PR37. Límites y comandos:
  docs/COMMERCIAL_AUTH_APPCHECK_VALID.md. Dieciséis avisos moderados raíz pendientes.
- Backend, release, cliente, IAM, reglas, datos locales y workflows intactos.

# Comercial · PR37: evidencia real del ensayo negativo, actualización documental

- Propietario confirmó Cloud Shell, 30 nov 2026, commit bc50d90 completo, Node22.23.5,
  instalación raíz Node24.22.1/backend Node22 correcta, locales 14/14 y plan aprobado
  f98e2c0c…f4fb266. Run 303e7ebb-8c46-40d9-8094-b73c41eec2ae:
  negative-cases-confirmed, cuatro 401 UNAUTHENTICATED y un 400 INVALID_ARGUMENT.
- Diez controles previos/posteriores verificados, seis GET HTTP200, after.unchanged
  true y backend/cliente/activación false. Evidencia atribuida al propietario;
  Codex no repitió el ensayo, suite general ni auditoría de infraestructura.
- Se conserva la distinción: faltan credenciales válidas, Auth ausente probada
  independientemente del cierre, aislamiento remoto y prueba de no escrituras
  más allá de HTTP. Próxima etapa con cuentas ficticias y autorización distinta.
- Pendiente precomercial: 16 vulnerabilidades moderadas en raíz y cero reportadas
  en backend, según propietario; sin triage nuevo, upgrades o npm audit fix.
  Solo documentación; runner, backend, cliente, configuración y dependencias intactos.

# Comercial · issue36: preparación inicial sin ejecución remota de Codex

- Base main 9d68270, PR35 fusionada y 34/34 controles reales confirmados por el
  propietario. Nuevo plan offline y runner con proyecto/hash/consentimiento
  independientes, cinco POST fijos y metadata mínima antes/después. No se repite
  la auditoría operativa, ni se aceptan tokens/URL del usuario o reintentos.
- Pruebas con SDK/Functions Framework reales en loopback y verificadores
  sintéticos distinguen Auth inválida, App Check ausente/inválido y cierre del
  backend. La falta de Auth puede quedar enmascarada por la guardia cerrada;
  no se declara verificación independiente que el ensayo no puede demostrar.
- Espías de puertos/cliente de datos, red y credenciales; se distingue la app
  Admin de verificación del SDK de los clientes Firestore/Storage no inicializados.
  Backend, clientes, permisos, infra, release/hash y datos intactos; no solicitudes
  reales, usuarios, despliegue o activación. Procedimiento/limitaciones:
  docs/COMMERCIAL_AUTH_APPCHECK_NEGATIVES.md.
- Codex: selección Node24 29/29 (12 nuevas + 17 previas); Node22 14/14 (las
  mismas 12 + dos runtime), sin fallos/omitidas. check/remote/sintaxis aprobados.
  Plan CLI probado sin red; no se repitieron suite general o auditoría PR35 y
  no se ejecutó el runner remoto. Requiere consentimiento independiente posterior.

# Comercial · PR35: mapa JSON exacto del build del contenedor

- Propietario informó 33 controles reales aprobados y un único bloqueo; la
  clasificación mostró JSON con una clave del contenedor activo y UUID aprobado.
  El runtime local del ensayo no se atribuye a Node22: falló nvm use tras reinicio.
- Se admite solo ese mapa exacto, con contexto de fuente/ZIP/build/revisión/imagen
  verificado independientemente. Sin coincidencias parciales, casing alterno,
  otro contenedor, arrays, anidación, campos extra ni claves duplicadas. Las
  duplicadas se rechazan antes de que JSON.parse pueda ocultarlas.
- Sin imprimir datos arbitrarios y sin cambios de release/hash, backend, clientes,
  usuarios, IAM, infraestructura, aplicación o deployers. Mismas catorce GET;
  Auth/App Check reales siguen pendientes. PR35 permanece en borrador.
- Codex: 44/44 pruebas específicas en Node22/24; suite general 719 aprobadas,
  cero fallos y seis TODO previos (725 casos). Compilación/tipos aprobados.
  Pendiente la inspección final del propietario con Node22 confirmado.

# Comercial · PR35: máximo efectivo y caracterización de build-id

- Propietario confirmó 32 controles reales verificados, cuatro variables env
  match y dos bloqueos; servicio max60, revisión/Function max1. Se conserva esa
  evidencia separada de las pruebas sintéticas ejecutadas por Codex.
- Se aplica la regla oficial min(servicio,revisión), solo con modo automático,
  mínimos cero, revisión/Function max1 y única revisión Ready reconciliada con
  todo el tráfico. No se cambian límites de recursos; no es un tope financiero
  ni garantía contra picos transitorios. Cero, formatos inválidos y conflictos
  de capacidad/identidad continúan bloqueados.
- build-id opaco recibe caracterización acotada por tipo, estructura y
  comparaciones; sin valores arbitrarios, claves desconocidas ni secretos.
  Indicios de JSON/URL/UUID no autorizan y no ocultan contradicciones. Sigue
  pendiente conocer su formato real. No se relaja la cadena de procedencia.
- Backend, hash, cliente, usuarios, IAM, artefacto y aplicación intactos;
  no despliegue/eliminación ni consultas al proyecto real por Codex.
- Codex: suite específica 38/38 en Node22/24; general 713 aprobadas, cero
  fallos y seis TODO previos (719 casos). Compilación/tipos aprobados. Resta
  ejecutar el diagnóstico real para caracterizar build-id; PR35 sigue en borrador.

# Comercial · PR35: explicación segura de los tres bloqueos

- Propietario informó 31 controles reales aprobados, catorce HTTP200 y tres
  incompatibilidades en build-id/escalado/env. ZIP aprobado por archivo, revisión
  e imagen confirmados por el propietario; Codex no inspeccionó Google Cloud.
- El mismo diagnóstico agrega anotación de build, ámbito/ID, escalado por capa
  y comparación/clasificación de env solo por nombre. No añade consultas ni
  imprime valores de env. Las causas reales siguen pendientes de esta lectura.
- Admite únicamente equivalencias demostrables: mismo build por recurso completo,
  contador manual cero inerte en automático, EnvVar.value omitido como cadena
  vacía y JSON Firebase estructuralmente idéntico. Desconocidas y diferencias
  reales permanecen bloqueadas; no se relajan límites ni identidades.
- Backend/hash, cliente, UIDs, IAM, recursos, aplicación y deployers intactos.
  No redeploy, eliminación ni activación. Procedimiento y evidencia en
  docs/COMMERCIAL_DEPLOYED_RELEASE_VERIFICATION.md.
- Codex: 30/30 pruebas específicas en Node22/24; general 705 aprobadas,
  cero fallos y seis TODO previos (711 casos). Compilación/tipos/validadores
  aprobados. Falta el nuevo diagnóstico real del propietario; PR35 en borrador.

# Comercial · diagnóstico retrospectivo de remoteV1 ACTIVE

- Issue #34 del propietario: Functions ACTIVE, Run Ready y build SUCCESS,
  aunque el wrapper terminó STOPPED por metadata no equivalente a sus requisitos.
  No se repite deploy ni se modifica el ejecutor anterior.
- Nuevo diagnóstico GET de una sola ejecución: fuente resuelta de Functions,
  generación y bytes de ZIP por archivo, build exacto, revisión sirviendo tráfico,
  digest en Artifact Registry y configuración efectiva. Todos los bloqueos se
  informan juntos; no se inventan campos ausentes de Cloud Build ni una atestación.
- Mismo SHA-256 aprobado, backend/cliente desactivados, UIDs vacíos y recursos,
  permisos, datos, código público/workflow intactos. Auth/App Check efectivos
  continúan pendientes de prueba real independiente. Véase
  docs/COMMERCIAL_DEPLOYED_RELEASE_VERIFICATION.md.
- Codex: nueva suite 20/20 en Node22/24; general 701 casos, 695 aprobados,
  cero fallos y seis TODO previos. Compilación/tipos/validadores aprobados.
  La inspección real sigue pendiente; las respuestas Run/AR/ZIP de tests son
  sintéticas, no evidencia nueva del proyecto.

# Comercial · PR33: eliminación dirigida y nueva creación preparadas

- Propietario confirmó diagnóstico real: 57 verified, 26 missing, 1 mismatch,
  0 unverified y contrato blocked. Se conserva esa evidencia; no se reconstruye
  serviceConfig ni procedencia/imágenes ausentes. PATCH sigue bloqueado.
- Nuevo controlador separado --inspect / --delete / --create: contrato mínimo
  para eliminar solo remoteV1 GEN2 FAILED con fechas/build/permisos/Run/operaciones
  verificables. Imágenes/procedencia anteriores no son predicados de DELETE.
- Bucket observado resumido, sin asumir que el mismatch sea inseguro. Solo se
  corrobora metadata de nombres exactos previstos, mediante Function provenance
  y propiedad/región; nunca se borra, hereda o consulta un bucket arbitrario.
- Consentimientos/hashes por fase, revisión de preservación de datos y ventana
  exclusiva. Un DELETE, recibo local previo/0600, verificación de LRO y ausencia;
  sin reenvío ni creación encadenada. Se preservan los demás recursos.
- CREATE solo con ausencia real y preflight nuevo; delega al ejecutor original
  sin modificarlo ni inyectar auditoría. Backend/cliente/UIDs y releaseHash siguen
  cerrados/intactos. Límites de CAS, metadata futura y costes documentados en
  docs/COMMERCIAL_SINGLE_FUNCTION_RECREATE.md. Ninguna mutación real autorizada.
- Codex: nueva suite 25/25 en Node24 y Node22; general Node24 675 aprobados,
  cero fallos y seis TODO (681 casos). Compilación/tipos aprobados. Sin repetir
  pruebas de nube ni presentar inspecciones sintéticas como permisos reales.
- El inspector verifica también versión/perfil CLI antes de solicitar el token;
  se repiten sus 25 pruebas en ambos runtimes tras ese refuerzo. Sin cambiar
  artefacto, validaciones de primera creación o permisos.

# Comercial · PR33: diagnóstico integral de metadata incompleta

- Revisado el comentario real del propietario: inspección 4a3aa69 / Node22.23.5,
  permisosFaltantes [], runtime no devuelto en FAILED, sin evidencia de cuenta
  incorrecta. El JSON vacío era consecuencia secundaria del fallo de inspección.
- Nuevo --diagnose de solo lectura: enumera todas las precondiciones ausentes,
  contradictorias o no verificadas en un JSON resumido, sin valores sensibles.
  Continúa consultando el resto de fuentes ante errores; no certifica lectura
  parcial ni cambia el bloqueo estricto de --inspect/--recover.
- No se atribuye la cuenta futura o el builder al runtime anterior. Se prepara
  una propuesta no ejecutable de delete/recreate por dos autorizaciones, con
  conservación de Firestore/Storage/Auth/IAM e identidades, y sin afirmar ausencia
  de datos. Borrado aún sin implementar/autorizar; --delete sigue rechazado.
- recoveryHash anterior invalidado por cambios de control y nuevo módulo sellado;
  releaseHash de PR32 intacto. Backend/cliente/UIDs cerrados; sin nube/IAM/deploy.
- Codex: general Node24 650 aprobados/0 fallos/6 TODO (656 casos); recuperación
  y diagnóstico 25/25; selección comercial Node22 108/108. Compilación/tipos y
  SDK592 original/recuperación offline aprobados. Sin atribuirse la inspección real.

# Comercial · recuperación controlada de la función FAILED, sin ejecutar

- Base e57b408 (PR32). Ruta independiente para remoteV1 FAILED / us-central1,
  build anterior a690a410-ec8f-4bd9-917f-581ee466b433; estado del propietario,
  sin inspección de nube realizada por Codex. Primera creación intacta.
- Inspección real obligatoria: IAM, build, identidades, fuentes, capacidad,
  variables cerradas, Run NOT_FOUND y operaciones; huella de metadata/control,
  doble lectura y consentimiento/hash independientes antes de actualizar.
- SDK592 original selecciona PATCH para una función FAILED sin consultar Run
  antes. Prueba offline con clientes sintéticos, ZIP/hashes y red bloqueada.
  No acredita reparación del control plane ni permisos efectivos.
- Sin CAS en gcloud/upsert: ventana exclusiva declarada, riesgo residual explícito,
  verificación posterior de createTime/ACTIVE/build e incertidumbre sin redeploy
  ni eliminación automáticos. Alternativa delete/recreate solo documentada.
- Artefacto/hash de PR32, backend/cliente/UIDs, Auth/App Check y recursos intactos;
  sin deploy, cambios IAM, limpieza o activación. Procedimiento:
  docs/COMMERCIAL_FAILED_FUNCTION_RECOVERY.md.
- Codex: suite general final Node24 639 aprobados/0 fallos/6 TODO (645 casos);
  recuperación 14/14 Node24/22 y selección comercial Node22 97/97. Framework
  16/16, SDK592 original/recuperación offline y compilación/tipos aprobados.
  Inspección y recuperación reales todavía pendientes del propietario.

# Comercial · corrección del arranque cerrado con identidad explícita

- Base 43cdfa8. El propietario informó remoteV1 FAILED en el segundo ensayo;
  reproducido en Node22 y Functions Framework real sin GCLOUD_PROJECT. El plan
  fijaba FIREBASE_CONFIG, mientras la prueba anterior inyectaba el alias ausente.
- runtimeCheck valida la identidad inline fijada y todos los aliases presentes;
  rechaza ausencia completa, contradicciones, JSON/bucket inválidos y conserva
  emulación/depuración/Node22. No elimina comprobaciones ni cambia Auth/App Check.
- Functions Framework 5.0.5 solo como herramienta dev fijada; sin cambios a las
  dependencias backend. Pruebas de arranque real, regresiones puras y barrera
  explícita frente a reutilizar el primer-deploy para actualizar una función FAILED.
- Backend, cliente y UIDs continúan cerrados. Sin deploy/IAM, eliminación, nuevas
  cuentas ni cambios al Planner/Pages. Nueva release y bloqueo de actualización:
  docs/COMMERCIAL_STAGING_RUNTIME_STARTUP.md.
- Codex: general Node24 625 aprobados/0 fallos/6 TODO (631 casos); Node22 83/83;
  Functions Framework 16/16 y diagnóstico callable cerrado aprobados, SDK592
  offline sin red, compilación/tipos correctos. SHA-256 idéntico Node22/24:
  1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af.

# Comercial · revisión de PR #30, autorización de repositorio preparada

- La PR prepara deploymentAuthorized:true únicamente. Backend remoteEnabled y
  cliente enabled siguen false; no es una orden o consentimiento para desplegar.
- Revisado el diff completo. Corregidas tres regresiones de pruebas: medios aún
  esperaba false y dos rechazos Firebase buscaban el mensaje de la barrera antigua.
  Se exige el bloqueo específico del transporte, sin relajar los controles.
- Pruebas añadidas de consentimiento/hash/Node, barrera false en copia temporal y
  CLI de plan sin ejecución, incluso con variables presentes. SDK/puertos simulados;
  no modifica configuraciones reales ni ejecuta servicios.
- Instrucciones de SDK, checkout, regeneración y verifyPlan corregidas en
  docs/COMMERCIAL_CLOSED_DEPLOY_AUTHORIZATION.md. Actions/identidades/scopes intactos.
  Las comprobaciones reales de IAM siguen pendientes del propietario.
- Verificado por Codex: suite general Node24, 620 aprobados/0 fallos/6 TODO
  (626 casos); selección Node22, 78/78. Compilación/tipos, callable Node22 en
  loopback y SDK592 offline aprobados. Hash del plan idéntico entre Node22/24,
  registrado en el procedimiento; no es consentimiento para ejecutar el deploy.

# Comercial · procedimiento gcloud de primer ensayo cerrado, desactivado

- Corrección de revisión PR #29: el preflight exige el rol vigente exacto
  roles/cloudfunctions.standardServiceAgent del agente Functions, informado por
  el propietario en la auditoría real. No cambia IAM; el rol legacy por sí solo
  ya no sustituye esa asignación. Build/Run y las tres barreras siguen intactos.
  Cuatro regresiones verifican aceptación, ausencia, roles incorrectos y
  condición/asociación. Regenerar planes/hashes tras actualizar el control.
- Corrección verificada: gcloud 13/13 en Node 24 y 22; suite general 618 aprobados,
  0 fallos y seis TODO (624 casos); compilación y ensayo SDK offline correctos.
  Sin auditoría real ni cambios en Google Cloud; configuración y gates intactos.

- Base ef897a9 (PR #28). Recursos y grants acotados ya confirmados por el
  propietario; no se recrean, modifican ni se retira Editor de Compute.
- SDK oficial 592.0.0 comprobado contra manifiesto de Google: prueba offline del
  parser/helpers con las tres opciones juntas y comparación por archivo/hash del
  ZIP completo. Cero intentos de red; Run y la subida están sustituidos.
- Artefacto propio/allowlist de once archivos y variables públicas cerradas fuera
  del ZIP. Corregida la exclusión de raíz de la allowlist inicial, que daba ZIP
  vacío; el ensayo verifica el contenido íntegro.
- Ejecutor con autorización por defecto false, versión/CLI/config/identidades/
  fuentes/repo fijados, preflight fresco y lectura del job real/imagen/política.
  Rechaza Compute y no reintenta una confirmación incierta. SDK callable real en
  Node22 conserva capacidad, CORS, App Check y rechazo de Auth inválida, con
  verificadores JWT sintéticos y backend UNAVAILABLE.
- Auditor readonly añade fuentes/AR/subida/definición run.builder; sin grants.
  Permisos y copias internas todavía requieren ensayo real autorizado. Procedimiento
  y reversión: docs/COMMERCIAL_GCLOUD_CLOSED_DEPLOY.md.
- deploymentAuthorized/remoteEnabled/cliente siguen false. Sin cambio de backend
  de datos, reglas, app.tsx/app.js, Hosting/Pages, historial o configuración Firebase
  de despliegue; sin APIs, IAM, recursos o deploy ejecutados desde esta entrega.
- Código final: gcloud 9/9 en Node 24 y 22; selección 8/8; IAM 20/20. Suite general
  614 aprobados, 0 fallos, seis TODO (620 casos); compilación/tipos correctos.
  SDK oficial offline y callable Node 22 verificados en sus alcances indicados.

# Comercial · selección segura de ejecutor dedicado de Build

- Base 06d77e9 (PR #27). Se registra el informe del propietario: siete APIs
  ENABLED, asignaciones runtime mínimas, impersonación temporal retirada y
  default Compute con Editor; no se retira ese rol ni se crean cuentas.
- Firebase CLI 15.37.0 no envía buildConfig.serviceAccount. Regresiones reales
  del conversor/esquema separan runtime y builder; no se inventa un flag Firebase.
  Hook de deploy añade bloqueo del transporte aun si se abre solo el flag.
- Plan local para fullhouse-remote-build@fullhouse-staging.iam.gserviceaccount.com,
  validador puro de selección explícita y auditor readonly de metadata/política/
  actAs de esa propuesta. Default observado nunca es aprobación del siguiente job.
- Alcances de fuentes/AR/logs, operador, agentes y alternativa Functions v2:
  docs/COMMERCIAL_DEDICATED_BUILD.md. No se implementa otro deploy ni se actualiza
  el CLI; hace falta revisión/autorización independiente del transporte completo.
- deploymentAuthorized/remoteEnabled/cliente permanecen false. Sin cambios de
  backend, reglas, Planner, Hosting/Pages, datos v1/v2 ni IAM/APIs reales.
- Codex: build 8/8 en Node 24 y 22, IAM 20/20, suite general 605 aprobados,
  0 fallos y seis TODO (611 casos); compilación/tipos y SDK cerrado Node 22
  correctos. Sin repetir consultas reales, emuladores, navegador o probe.

# Comercial · siguiente despliegue cerrado: evidencia y preflight

- Base f196350 (PR #26 fusionada). Se registra el probe real del propietario:
  SYNTHETIC_IAM_PROBE_PASSED, run c955a4a6-a4ac-4138-a415-51efb2ce3cc9, Node
  22.23.5/npm 10.9.9; recibo, datos retenidos y grant temporal retirado. Sin
  repetir el ensayo ni limpiar sus datos.
- Diagnóstico loopback de Storage reproduce los picos de listeners de PassThrough
  con el SDK fijado en Node 22/24; en el ensayo los streams cerraron y pudieron
  recolectarse. Dos regresiones de bytes/CRC/cierre. Sin fuga persistente observada
  en ese caso, no se parchea el SDK ni se ocultan advertencias.
- Auditor readonly añade estados exactos de siete APIs. La revisión/prueba del CLI
  15.37.0 detecta bootstrap de Eventarc/PubSub incluso para callable HTTP; su
  autorización y agentes se incorporan al procedimiento, sin habilitarlos.
- Prueba SDK Node 22 refuerza región, identidad y límites del endpoint cerrado.
  Preparación, permisos, coste potencial y reversión: docs/COMMERCIAL_CLOSED_FUNCTIONS.md.
- Codex: IAM/CLI 20/20; suite general 597 aprobados, 0 fallos y seis TODO (603
  casos); compilación, contratos, cliente/Auth y SDK cerrado Node 22 correctos.
  Probe real, consultas de nube, emuladores y navegador no repetidos.
- deploymentAuthorized/remoteEnabled/cliente siguen false. Backend, reglas,
  app.tsx/app.js, Hosting/Pages, fuentes locales y motor v2 sin cambios. No API/IAM,
  datos reales, deploy ni merge desde esta entrega.

# Comercial · 3C.3: IAM y despliegue cerrado preparados, sin ejecutar

- Revisión Cloud Shell del propietario: reproducido npm ci EUSAGE con Node
  22.23.5/npm 10.9.9. Override gRPC global conserva 1.14.7 y todas las versiones
  resueltas de raíz; toolchain web declara Node 24.15+ de la rama 24, conforme a
  SDK web/herramientas. Functions sigue Node 22. Admin/Functions no se actualizan;
  solo database-compat 2.1.7/database 1.1.5 transitivos compatibles, dentro del rango
  de Admin, para que la instalación backend estricta también pase.
- Auditor: REGIONAL heredado admite equivalencia Standard solo en us-central1
  con privacidad exigida; no se modifica el bucket. getIamPolicy de SA corregido
  de GET a POST. Otros 403 conservan estado desconocido y códigos seguros para
  diagnóstico, sin activar APIs ni ampliar IAM. Evidencia real atribuida al dueño
  y procedimiento de repetición: docs/COMMERCIAL_IAM_CLOSED_DEPLOY.md.
- Nuevas regresiones de clase/método/errores y compatibilidad de locks; gate,
  backend, cliente y configuraciones reales permanecen cerrados y sin cambios.
- Instalaciones nuevas sin node_modules previos y engine-strict: raíz Node
  24.22.1/npm 10.9.9 y backend Node 22.23.5/npm 10.9.9, ambas salida 0. En esa
  copia: IAM 17/17, suite general 592 aprobadas/0 fallos/6 TODO, compilación,
  cliente/contratos, build web demo y SDK cerrado Node 22 correctos. Sin prueba
  sintética con escrituras ni repetición de consultas IAM reales.

- Base f1cd384 (PR #25/3C.2). Se registra el informe del propietario: Blaze,
  presupuesto ~100 MXN/alertas, recursos us-central1, deny-all, App Check y roles
  runtime creados; no se confunde con inspección o prueba IAM de Codex.
- Auditoría de solo lectura: identidad, roles reales, condición, edición/región,
  políticas y permisos del inspector; no modifica IAM ni habilita APIs. Grants
  heredados/deny/PAB y condición efectiva quedan pendientes de la prueba real.
- Cuatro permisos Firestore y dos Storage conservados. CLI 15.37.0 comprueba
  cloudfunctions.functions.setIamPolicy en primer HTTPS; propuesta separada para
  operador, no para runtime, sin grants automáticos.
- Prueba sintética preparada con impersonación temporal en RAM, UUID/recibos
  estables, TX/rollback y archivos privados. Bloqueada hasta autorización separada;
  no se ejecuta contra recursos reales, no activa controles ni borra archivos.
- Preparación local del artefacto cerrado y procedimiento de auditoría, identidades
  build/agentes, autorización, validación y reversión: docs/COMMERCIAL_IAM_CLOSED_DEPLOY.md.
  Gate, backend, cliente, reglas, Hosting/Pages, Planner, datos locales y v2 intactos.
- Node 22: 14/14 casos nuevos simulados; suite general 587 aprobadas, 0 fallos y
  seis TODO; compilación, contratos, cliente y SDK cerrado correctos. Auditor real
  sin sesión gcloud y prueba efectiva real pendiente de autorización. No se
  atribuyen a Codex los emuladores 3C.2 informados por el propietario.

# Comercial · 3C.2: ensayo y medios preparados, sin activar

- Base 36aae0f (PR #24). us-central1/EE. UU. y objetivo 5 USD/mes aceptados;
  vinculación billing, recursos, deploy y activación siguen sin autorizar.
- Inventario GET fijo con sesión gcloud local, por defecto solo plan; errores y
  paginación no se confunden con inexistencia. Propietario informó inventario
  parcial: proyecto correcto, billing deshabilitado y sin buckets; Firestore,
  Functions, Run, AR, Build, App Check/reCAPTCHA desconocidos por 403. No se
  confirman regiones/edición reales; tarifas oficiales siguen pendientes.
- Política de imágenes del servidor detrás de cierres staging: derechos privados,
  cuotas y referencias por UID, inventario junto a recibo/head en TX. Bajas conservan
  texto/lectura/exportación; importaciones e IDs nuevos no evaden Premium.
- 22 pruebas nuevas simuladas, 17 previas; suite general 573 aprobadas + 6 TODO.
  Node 22 verificado, tamaños JPEG medidos en Chromium sintético. Propietario informó
  después reglas ampliadas 3/3 y medios 4/4 en Cloud Shell, salida 0, sin fallos ni
  omitidas. Esa evidencia no se atribuye a Codex, cuyo arranque quedó bloqueado por
  descarga del JAR. Sin pruebas con servicios reales.
- Revisión documental: cuotas sin cambiar; 50 MiB históricos no amplían el respaldo
  v1 de 8 MiB. Con 2 MiB de texto cabrían aproximadamente 10 fotos de la muestra
  mayor, no 100 garantizadas. Preparación lista para fusión desactivada;
  autorización financiera y primer deploy cerrado requieren decisiones posteriores.
- Contratos, cuotas propuestas, costes por confirmar y autorizaciones en orden:
  docs/COMMERCIAL_STAGING_TRIAL.md y docs/COMMERCIAL_MEDIA_ENTITLEMENTS.md.
  Planner, Auth/Hosting/Pages, motor v2, 3A, reglas, IAM y barreras intactos.

# Comercial · 3C.1: preparación real de staging, desactivada

- Base b06c691 (PR #23). Configuración privada separada para fullhouse-staging,
  sin Hosting; artefacto con hashes y hooks de predeploy bloqueados por defecto.
- Gateway callable Node 22 que reutiliza el backend/validador v1 sin cambiar 3A.
  Auth verificado, App Check, hasta tres UIDs de ensayo, admisión/cuotas por cuenta,
  reservas idempotentes, límite de descarga y modo de recuperación de solo lectura.
- Factory cliente preparatoria con proyecto/app/bucket/origen y claims Auth
  comprobados. Namespace durable por entorno; se conservan diario, candidato,
  CAS y recibos. No se conecta al planificador, ni se importan fuentes locales.
- Reglas prototipo de denegación total para staging y roles IAM propuestos.
  Facturación, regiones/recursos existentes y tarifas requieren comprobación humana;
  documentación oficial inaccesible por 403. No se habilitan servicios ni costes.
- Pruebas/configuración, decisiones de autorización, política de datos propuesta y
  procedimiento de despliegue/reversión: docs/COMMERCIAL_REAL_STAGING.md.
- app.tsx/app.js, Auth, Hosting, Pages y motor histórico v2 sin cambios. Sin deploy,
  migraciones, borrado, activación pública ni merge.

# Comercial · PR 3B.2: recuperación durable, solo en laboratorio

- Base 5955fb9, PR #22 fusionada. IndexedDB comercial `fullhouse-lab-work-v1`
  por proyecto demo/UID; no importa módulos históricos v2 ni cambia el Planner publicado.
- Candidato estable en RAM → transacción local completada → petición remota →
  recibo verificado. Cuota/aborto preservan confirmado y pendiente; acuse incierto
  exige inspección del mismo recibo. Paquete exportable con identidad/base, incluso
  si solo queda en RAM. Recuperación/copia 3B localStorage explícitas y sin borrar fuentes.
- Checkpoints de formularios y notas, CAS y hash; recuperación condicionada a
  cuenta/base/datos/build/zona. Revisiones de otro día y texto numérico sin confirmar
  se recuperan manualmente, sin reasignación. Los últimos cambios antes de `complete`
  aún pueden perderse. Copia de originales Blob antes de compresión y descarga
  explícita, sin readjuntar fotos automáticamente tras recarga.
- Quince pruebas nuevas de recuperación, trece previas del cliente y regresiones
  públicas; evidencia Chromium/emuladores y limitaciones en
  docs/COMMERCIAL_DURABLE_WORK.md. No se equiparan backend simulado y Firestore real.
- Backend 3A, reglas, app.tsx/app.js, autenticación, Hosting y workflows intactos.
  Sin facturación, migraciones, activación remota, merge ni despliegue.

# Comercial · PR 3B inicial: integración asíncrona solo en laboratorio

- Base 89540d8 (PR #21 fusionada), rama feat/commercial-remote-planner-v1. Cliente
  v1 con confirmado/candidato separados, outbox por UID e identidad estable;
  estados pendiente, confirmando, confirmado, error y conflicto. Sin historia v2.
- Adapter para formularios reales de Planner: mensajes de envío pendiente, bloqueo
  de nuevas acciones, reintento/inspección de recibo, exportación y recuperación
  explícitas. No rebasa ni sobrescribe automáticamente cambios de otra sesión.
- Hooks opcionales mínimos en app.tsx/app.js; guardado local público por defecto
  intacto. Se conservan PR #19, respaldos v1 y claves anteriores sin autoimportación.
- Trece pruebas de cliente y npm test: 519 aprobadas, cero fallos, seis TODO previos.
  Auth real en emulador + datos simulados: seis recorridos HTTP; Chromium 1280/390,
  dos cuentas/sesiones y fallos. Regresiones públicas de pendientes, horarios y
  guardas históricas/cinco paletas correctas. Sin pruebas de teléfonos físicos.
- Suite completa nueva con Firestore/Storage bloqueada al descargar emulador. Las
  nueve pruebas 3A informadas por el propietario no sustituyen su ejecución 3B.
- Outbox local sujeto a cuota; borradores sin enviar/fotos en proceso son RAM con
  aviso de cierre. Pendientes de Cloud Shell, capacidad, privacidad y activación.
- Laboratorio fuera de Pages y staging. Backend, reglas, Hosting, workflows y
  autenticación publicados sin cambios. Sin migraciones, servicios reales ni merge.
  Contrato/limitaciones: docs/COMMERCIAL_REMOTE_PLANNER.md.

# Comercial · PR 3A: contrato y backend remoto v1 aislados

- Base origin/main 0953ce3. Backend solo demo/emuladores, separado del planificador.
  Firestore: cabeza, revisiones y recibos por UID. Storage: sobres inmutables y
  fuentes fotográficas privadas deduplicadas por cuenta. Sin historial v2.
- API de guardado/lectura/restauración/inspección; Auth verificado, validación v1
  pública reproducible, límites, CAS, idempotencia y confirmación por lectura.
- Reglas de privilegio mínimo: get de metadatos propios verificados; ninguna
  escritura cliente ni acceso directo a objetos Storage. Prototipo aún por revisar.
- Ocho pruebas de contrato/servicio pasan; Auth+Functions HTTP pasa. Suite completa
  Firestore/Storage preparada, pero bloqueada por 403 al descargar su emulador;
  no se declara probado su aislamiento/transacción real. Ver informe y limitaciones.
- No cambia app.tsx/app.js, auth, almacenamiento local, config de staging ni Pages.
  Sin cuentas/servicios reales, facturación, migración, despliegue ni merge.
- Contrato, configuración manual, costes y resultados: docs/COMMERCIAL_REMOTE_STORAGE.md.

# Comercial · PR 2: autenticación y staging aislados

- Base d159fe6 (PR #19), rama feat/commercial-auth-staging. Firebase Web SDK 13.4.0:
  registro/acceso por correo, cierre, verificación/reenvío/comprobación y recuperación.
  Formularios de acción para enlaces reales; mensajes controlados sin falsos éxitos.
- Entrada/compilación/Hosting separados. Pages y su workflow no cambian. Sin config
  no se abre Planner ni se simula acceso. Sin despliegue ni proyecto real conectado.
- Puerto opcional mínimo en Planner, con fallback al camino v1 original. Espacio
  vacío por cuenta verificada, prefijo proyecto/UID para datos y preferencias; ni
  lectura, copia, asociación ni eliminación automáticas de fullhouse-v01/alias.
- Ventana nueva por cuenta; concesiones revocadas impiden escrituras asíncronas de
  la sesión anterior. Salida bloqueada con borradores/fotos pendientes. Si cambia
  inesperadamente la sesión, borradores ocultos recuperables solo por el mismo UID.
- Los datos siguen locales; sin autorización/almacenamiento remoto, cifrado local
  ni sincronización del mismo UID entre pestañas. No se incorporó historial v2.
- SDK real probado contra emuladores Auth/Hosting con proyecto demo y datos sintéticos;
  no prueba entrega real de correos ni configuración de un proyecto real.
- Dependencias fijadas. Override gRPC de Firebase: auditoría de producción sin avisos;
  14 moderados en herramientas CLI de desarrollo pendientes, cero altos/críticos.
- UX pendiente antes del lanzamiento: claridad anticipada de rechazos históricos y
  reprogramaciones de PR #19. Se registra sin modificar las guardas del motor.
- Instrucciones y resultados: docs/COMMERCIAL_AUTH_STAGING.md y measurements/commercial-auth-*.
  app.tsx/app.js sincronizados. Sin merge, migración, despliegue, Stripe ni siguiente fase.

# Comercial · PR 1: guardas públicas de historial v1

- Base 721ce2d, rama fix/commercial-v1-history-guardrails. No incorpora B.3c.1/v2.
- Guarda antes de escribir: conserva claves/hechos, plantilla, propietario, fecha,
  intervalo y selección de límites de actividades registradas, incluidas futuras.
  Bloquea edición/eliminación/reprogramación que los reinterpretaría. Sin cierres
  silenciosos de formularios bloqueados. Cambios sin registros afectados permitidos.
- «Crear copia» independiente desde tarjeta o borrador: nuevos IDs de rutina/pasos/
  variantes, estructura y contenido conservados, sin fotos/logs/programación heredados.
  La copia queda pendiente de guardar; no cancela ni reasigna el origen.
- Corrección de alternativas con confirmación cuando corresponda; deja de borrar
  marcas anteriores y conserva notas/fotos. Sin nuevo esquema de auditoría.
- BUG-01/02/03/04 y respaldos v1 conservados. Importación/reset siguen siendo reemplazos
  confirmados. No recupera contexto ya perdido ni resuelve toda la arquitectura BUG-05.
- Reproducción original BUG-05 intacta, ahora pasa por bloqueo. Regresión 194;
  contratos 291 + seis TODO; npm test 486 + seis TODO, sin fallos; check/tipos correctos.
  Chromium: cinco paletas, 1280/390 px, interfaz y regresiones públicas pendientes/horario.
- Documento de alcance/límites: docs/COMMERCIAL_V1_HISTORY_GUARDRAILS.md.
  app.tsx/app.js sincronizados. Sin Firebase/Stripe, migraciones, merge ni despliegue.

# BUG-05 · B.3b.2: edición incremental y segmentos históricos (aislada)

- Base c61e6ac (PR #17), rama feature/history-scoped-events-edit-v2. A c5dd206,
  B 215498f: capacidades de edición separadas de creación, IDs de segmento estables,
  serie conservada, prefijo en su lugar y futuro anexado en una TX con linaje.
- Metadatos admitidos title/note; color propio/desc no existen en el codec de eventos
  y se bloquean. No se amplía el esquema ni se reutilizan IDs de captura.
- Comparación completa incluye minutos, rutina, meta, overrides y demás campos que
  scheduleChanged omite. Reproducción real del traslado de logs v1; el puerto no lo usa.
- Corte civil, fase semanal/mensual/anual y every demostrada. Búsqueda acotada sin
  aceptar prefijos; prueba completa antes/después de componentes y dependencias.
- Capturas futuras permanecen en su clave/identidad original con consentimiento
  retain-frozen; lector evita segunda pendiente por serie/fecha y motor rechaza
  duplicación. Bloquea legado ambiguo y overrides de fechas capturadas, entre otros.
- Reintento, exportación binaria/replay, dos pestañas, aborto multi-fila, cuota real,
  cierre dentro de TX, acuse/lectura perdidos, corrupción futura, fuentes y zona.
- Corpus 5000/501/65/42175847 bytes: raíz igual a reconstrucción completa, hashes por
  clave y todos los blobs restaurados. Preparación 31–72 ms frente a 7,9–8,6 s;
  no es latencia total, muestra única de escritorio y sin reducción de memoria probada.
- Verificado: check/tipos correctos; 164 regresiones; 291 contratos + 6 TODO; npm
  test 455 aprobadas + 6 TODO y único fallo público BUG-05. 20 suites Chromium;
  sin Firefox/WebKit ni teléfonos físicos. Informe y mediciones: SCOPED_EVENTS_EDIT.
- app.tsx, app.js, workflow y v1 intactos. Sin migración, activación, borrado físico,
  publicación ni comienzo automático de B.3c/B.4/4C.

# BUG-05 · B.3b.1: creación incremental de eventos (aislada)

- Base 13ee9d1 (PR #16), rama feature/history-scoped-events-create-v2; checkpoints
  A 6333314 y B 1da0af5. Recuperado el trabajo local sin descartar archivos.
- Puerto storage-events y sesión con identidades reservadas desde recibo padre +
  operación; serie estable anterior a la captura. Una fila nueva, orden eventIds
  preservado; no se reconstruyen logs ni se hidratan fotos durante la preparación.
- Normalización con saveEvent real, sustituyendo solo en el controlador experimental
  el preview de ocho filas por demostración completa. Reproducción del ID real
  __fh_preview__; el nuevo ID reservado evita ocultar el límite.
- Rutinas, metas, ocasiones, días completos sin rutina, anclas inicio/término/between;
  recurrencias finitas comprobadas por completo, indefinidas UTC bajo dominio B.3a y
  estados semanales locales bajo B.2/B.3a.1. Sin aumentar horizontes arbitrariamente.
- Bloquea calendarios indeterminados, movimiento automático real, captura ambigua
  __base, combinaciones no compatibles y edición/cortes/eliminación fuera de alcance.
- Transacción con cabeza/autoridad/recibo, reintento estable y recuperación binaria;
  pruebas de cuota real, cierre, acuse/lectura perdidos, dos pestañas, corrupción,
  fuentes v1 y cambio de zona antes/después del commit. No promete exclusión de v1.
- 21 pruebas Node nuevas: regresión 164; contratos 252 + 6 TODO; npm test 416
  aprobadas + 6 TODO y único fallo público BUG-05. TypeScript/build correctos.
- Corpus 5000/501/42175847 bytes: preparación incremental 25–45 ms frente a
  reconstrucción física 7,2–7,9 s, misma raíz y hashes históricos/fotos. Muestra única
  Chromium; sesión completa anterior rechaza por complejidad, no se cronometra como éxito.
- Recuperación grande y respaldo completo restaurables. No Firefox/WebKit ni teléfonos
  físicos probados. Detalles, cobertura y límites: HISTORY_V2_SCOPED_EVENTS_CREATE.md.
- app.tsx, app.js, workflow, claves y carga/guardado públicos intactos. Sin activación,
  publicación, migración ni comienzo automático de B.3b.2/B.3c/4C.

# BUG-05 · B.3a.1: alternativas B.2 y garantías locales

- Base beff908 (PR #15), rama fix/history-calendar-alternative-safety-v2; checkpoint
  A 1441697. Tres pruebas iniciales fallaron antes del arreglo; después pasan.
- choices() representa la base por ausencia de clave. Incluye variantes __base reales,
  ramas anidadas/inactivas y combinaciones completas; rechaza IDs ambiguos por ámbito.
- Aclaración de la reproducción anterior: el catálogo omitía la base, pero el codec
  rechazaba globalmente ese ID antes de escribir. Ahora lo permite en plantillas
  actuales; conserva reserva en revisiones históricas y significado de elecciones viejas.
  Capturar/adoptar esa definición sigue bloqueado hasta aprobar formato inequívoco.
- Corregida otra omisión experimental: Apia 2011 necesita nueve etiquetas para cubrir
  los siete weekdays. B.2 comprueba estados semanales reales o agota segmentos finitos;
  comparte la huella de semántica B.3a. No deduce garantías locales a partir de UTC.
- Nuevas capturas de fechas locales normalizadas se bloquean: no congelar una variante
  de viernes cuando Date local devuelve sábado. Capturas anteriores no se reinterpretan.
- Preparación/commit de rutinas fijan y comprueban la zona; recuperar en otra zona exige
  reconstrucción y validación nueva. Sin cambiar esquema, linaje, raíces ni formatos.
- Node: check/tipos correctos; regresión 164; contratos 231 + 6 TODO; npm test 395
  aprobadas + 6 TODO y único fallo conocido público BUG-05. 16 pruebas nuevas reales.
- Chromium: rutinas/fallos, calendario/Worker, almacenamiento/linaje, integración/legado,
  guardado pendiente y horarios; nuevas suites de alternativas, recuperación y cuatro
  zonas, incluida America/Mexico_City. Sin Firefox/WebKit ni teléfonos físicos.
- Corpus 5000 ejecuciones, 501 revisiones, 42175847 bytes JPEG/PNG: hashes históricos y
  fotos conservados; variante __base preparada en ~21 ms, cero imágenes hidratadas/nuevas.
  Muestra única; no atribuir una mejora al centinela ni prometer memoria móvil.
- Auditoría deja explícitos preview __fh_preview__, cortes addDays en fechas inexistentes,
  diccionarios/IDs y capturas ambiguas. No se corrige producción sin autorización.
- Informe y condiciones de dominio para B.3b: docs/HISTORY_V2_CALENDAR_HARDENING.md.
  app.tsx/app.js/workflow y v1 intactos; sin migración, publicación ni comienzo B.3b/4C.

# BUG-05 · 4B.3b B.3a: motor puro de demostración del calendario

- Base 33bd80a (PR #14), rama feature/history-calendar-proof-v2. Checkpoints
  e8b0659/87786aa (investigación/arnés), 38341be (motor). No activa B.3b/c ni 4C.
- Aritmética de fechas canónicas, MCM BigInt por componente y partición exhaustiva
  de inicios, cierres, specificDates y overrides. Recurrencias mensuales/anuales y
  every enteros se demuestran en UTC cuando cabe el período o rango completo.
- Dominio explícito 0100–9999: sin fechas normalizadas ni horizonte arbitrario.
  Zonas no UTC requieren rango finito; every fraccionario indefinido se bloquea.
  Samoa reproduce por qué no puede sustituirse el cálculo local por una resta UTC.
- Resultados valid/invalid/indeterminate, certificados deterministas con datos,
  semántica, dominio, estados, presupuestos y contraejemplos; replay obligatorio.
- Dependencias memoizadas con selección real por orden, ciclos, límites y alternativas
  cartesianas. Sin acceso a ejecuciones/revisiones/fotos ni importaciones desde Planner.
- Puerto Worker cancelable y pruebas Chromium con almacenamiento prohibido; un resultado
  parcial nunca autoriza guardar. WebCrypto/entorno confiable son prerrequisitos.
- Hallazgos reproducidos sin cambiar producción: años 00–99, repeatCollision de 1462
  días y colisión del centinela __base de B.2. Verificador B.2 conserva su ruta; no se
  declara corregido ese caso ni se reemplaza automáticamente por el nuevo motor.
- Verificado: check/tipos; regresión 164; contratos 215 aprobadas + 6 TODO;
  npm test 379 aprobadas + 6 TODO y único fallo público conocido BUG-05.
  40 pruebas Node nuevas reales. Chromium: motor/Worker/zonas y suites B.2/fallos,
  guardado pendiente y horarios. No Firefox/WebKit ni teléfonos físicos.
- Muestra Chromium 156: mensual de 146098 estados en ~1,6–2,1 s, interfaz responsive
  con Worker, cancelación y presupuesto extremo indeterminado. No son SLO móviles
  ni mejora de almacenamiento; memoria de ventana no incluye Worker/native/pico.
- Informe, fundamentos, datos crudos, límites y diseño B.3b/c:
  docs/HISTORY_V2_CALENDAR_PROOF.md y docs/measurements/history-calendar-proof.chromium.json.
- app.tsx/app.js/workflow, carga/guardado públicos v1, linaje y persistencia intactos.
  Capturas no se modifican. 4C sigue NO preparada y sin autorización.

# BUG-05 · 4B.3b B.2: rutinas incrementales aisladas

- Base 0e9e25c (PR #13), rama feature/history-scoped-routines-v2; checkpoint e935aa8.
- Puertos de lectura paginada, preparación, confirmación y recuperación para saveRoutine
  y deleteRoutine. Proyección del componente conectado, sin reconstruir logs ni fotos.
- Métodos reales de Planner para normalizar árboles/alternativas/tiempos y derivar
  minutos, desvinculación y cancelaciones; efectos relacionados en una sola TX.
- Prueba adicional del calendario por clases semanales y segmentos, o enumeración
  finita; alternativas combinadas, cadenas, excepciones y series lejanas incluidas.
  Recurrencias indefinidas no demostradas y excesos de presupuesto se bloquean.
- Capturas, revisiones, notas, marcas, alternativas resueltas y fotografías conservan
  hashes por clave. Lectura histórica sigue disponible después de borrar plantilla.
- Reintentos estables, pérdida de acuse, cuota, cierre multi-entidad, obsolescencia,
  corrupción y fuente v1 divergente cubiertos; sin promesas de exclusión perfecta.
- Verificado: check/tipos; regresión 164; contratos 175 + 6 TODO; npm test 339
  aprobadas + 6 TODO y único fallo conocido BUG-05. Chromium: linaje 101, IDB 65,
  legado 186, integración 28, metas B.1, rutinas/fallos/capacidad y regresiones públicas.
- Recuperación de interrupción: cambios conservados en d5789c6; mediciones completas
  válidas reutilizadas sin modificar lógica ni repetir suites innecesariamente.
- Resultados, comparación y límites: docs/HISTORY_V2_SCOPED_ROUTINES.md.
- Producción/almacenamiento v1 y workflow intactos. BUG-05 público permanece conocido;
  B.3, B.4, privacidad y activación 4C siguen pendientes de revisión/autorización.

# BUG-05 · 4B.3b B.1: metas, progreso, hitos y revisiones incrementales

- Base cc1d901 (PR #12), rama feature/history-scoped-goals-v2. Checkpoint básico
  5e22a8b; cuatro operaciones aisladas mediante métodos reales extraídos de Planner.
- Lectura de metas/relaciones y revisión diaria sin hidratar ejecuciones ni fotos.
  Preparación de proyección mínima, hashes de cambios y raíz sobre catálogo existente.
- Meta y review-* se confirman juntos con autoridad/cabeza/recibo; eliminación acotada
  del evento de revisión propio, nunca de logs ni evidencias. Se conserva orden de IDs.
- Sesión separa confirmado/candidato/borradores; reintentos estables, lectura posterior,
  recuperación binaria y rechazo de obsolescencia/corrupción/fuentes divergentes.
- Instante explícito solo en extractor experimental; producción conserva reloj y v1.
  Revisión diaria usa today, no selectedDate; reemplaza su nota como antes, sin auditoría
  inventada. Historial de progreso y capturas permanecen conservados.
- Guardas documentadas: referencias nuevas inválidas/cíclicas, hito desaparecido,
  colisión review-*, reutilización de ID capturado y revisión que excede el día.
- Linaje inicial comprobado con fuentes sintéticas grandes y 501 recibos. Resultados
  ampliados y límites: docs/HISTORY_V2_SCOPED_GOALS.md.
- Verificado: check/tipos; regresión 164, contratos 163 + 6 TODO; npm test 327
  aprobadas + 6 TODO y único fallo conocido BUG-05. Chromium: linaje 101, IDB 65,
  legado 186, integración 28; suites nuevas de metas, fallos y capacidad aprobadas.
- B.2/B.3/B.4 y 4C pendientes. Sin cambios públicos, migración, workflow ni borrado físico.

# BUG-05 · fase 4B.3b, hito A: autoridad persistente aislada

- Base d1dae11 (PR #11), rama feature/history-lineage-scoped-v2. Hito B pendiente
  con plan por entidades y alcance temporal; no se inicia 4C.
- Wrapper de laboratorio con readSources obligatorio, autoridad persistente y
  cadena de recibos vinculada a fuentes, selección, génesis, versiones y capacidades.
- Autoridad, recibo y datos participan en la misma TX; CAS de cabeza/manifiesto,
  lectura posterior, IDs estables y reintentos sin duplicados. Conflicto persistente
  conserva originales y observación; no se desbloquea restaurando bytes anteriores.
- Base física 2 impide escribir a los factories anteriores que solicitan versión 1.
  Upgrade bloqueado/versionchange, solo lectura y recuperación sin borrar la base.
- La carrera v1/IndexedDB no desaparece: sondas antes/después detectan divergencias,
  pero no impiden cambios posteriores ni ABA. Hash no equivale a autenticidad.
- Laboratorio /lineage, pruebas Node/tipos/Chromium y benchmark con 5.000 ejecuciones,
  501 revisiones y 42.175.847 bytes de fotos; fuentes pequeñas, límites documentados.
- Producción, app.tsx/app.js, almacenamiento v1 y despliegue permanecen intactos.
  BUG-05 público y seis TODO siguen explícitos. No hay borrado físico nuevo.
- Verificado: check/tipos, regresión 164, contratos 154 + 6 TODO; npm test 318 y
  único fallo público BUG-05. Chromium: linaje 101, almacenamiento 65, lector 120,
  integración 28, legado 186, preparación 78; guardado/horarios públicos correctos.
- Resultados y condiciones de salida: docs/HISTORY_V2_LINEAGE_SCOPED.md.

# BUG-05 · fase 4B.3: preparación técnica aislada

- Base main 35ca45c (PR #10). Ruta incremental por capacidades verificadas para
  ejecuciones existentes y primera captura; revisión/evento/foto se confirman en una TX.
- Lecturas por alcance/página, fotografías Blob bajo demanda, hashes solo de cambios
  y raíz compatible sobre catálogo. Apertura/importación/exportación conservan revisión
  completa. Corrupción conocida bloquea escritores mediante cuarentena persistente.
- Worker para construcciones grandes; lotes acotados y eliminación de búsquedas
  cuadráticas en verificación. Subárboles previamente congelados se comparten.
- Paquetes .fhrecovery conservan candidato/comando/ID/borradores sin afirmar guardado;
  replay validado, recibos perdidos, cancelación explícita y restauración aparte.
  Diagnóstico .fhdiagnostic conserva stores/blobs reconocidos sin fingir respaldo válido.
- .fharchive conserva formato y límites; salida por chunks con close/abort y snapshot
  validado. No se exportan archivos parciales como completos.
- Laboratorio /readiness aislado, cinco paletas y teclado; análisis de referencias de
  fotos sin borrado. Purga solo demostrada en vault sintético, sin política irreversible.
- Medición antes/después contra Git 35ca45c sobre mismo corpus: 5.000 ejecuciones,
  501 revisiones, 42,2 MB de fotos; memoria retenida medida en ventanas nuevas.
  Capacidad adicional: 1.095 ejecuciones y 379 fotos / 27,2 MB con año de foto diaria.
- Se prepara toggleMilestone mediante método real extraído; Planner público sigue igual.
- Check/tipos correctos; regresión 164; contrato 150 aprobadas y 6 TODO. npm test:
  314 aprobadas, 6 TODO y único fallo conocido BUG-05 (salida 1).
- Chromium: preparación 78, UI 70, fotos 4; suites anteriores 65/28/120/186 y
  guardado/horarios públicos aprobados. Firefox/WebKit no disponibles: descarga 403.
- No preparado para 4C: falta autoridad persistente de fuentes (incremental sobre
  datos migrados bloqueado), planificación multi-entidad escalable, paridad React,
  política de privacidad y pruebas en otros motores/dispositivos. Sin activar ni migrar.

---

# BUG-05 · fase 4B.2: compatibilidad histórica aislada

- Base main 52dbe4d (PR #9). Diario opcional recordEdits: hechos originales,
  ediciones explícitas, marcas/notas desaparecidas y referencias de fotos sin duplicar bytes.
- Adopción voluntaria de una definición actual: tramo nuevo adopted-current,
  enlace recíproco al legado y progreso vacío, incluso continuando en otra fecha.
- Anotaciones posteriores al completado conservan el estado; correcciones y
  reaperturas mantienen contexto y auditoría. Plantillas borradas no impiden consultar.
- Sesión experimental con IndexedDB inyectado, último confirmado, pendientes,
  reintentos estables, CAS, borradores y recuperación manual tras descarga/recarga.
  Fotos asíncronas reservan destino y comando antes del await.
- Formularios /compat ejecutan métodos reales extraídos de Planner; cinco paletas,
  móvil/escritorio, diálogo propio y teclado. No se despliega el laboratorio.
- Retirada reversible de fotos, claramente distinta de borrado físico: política de
  eliminación/fuentes/respaldos pendiente de aprobación. No hay GC ni borrado irreversible.
- No se afirma equivalencia de todos los controles React. BUG-05 público sigue
  fallando hasta su integración real; permanecen TODO de producción y borrado físico.
- app.tsx/app.js, carga/guardado v1, claves públicas, dependencias y Pages intactos.

---

# BUG-05 · fase 4B.1: almacenamiento experimental

- IndexedDB aislado: metadatos por registro, fotografías Blob deduplicadas, índices,
  CAS transaccional, recibos estables y verificación posterior. No se activa en Planner.
- Migración sintética con fuentes main/alias exactas, elección explícita, candidato
  recuperable, nueve exportaciones 0.1–0.9 y bloqueo de divergencias. Sin escribir v01/v02.
- Archivo binario completo con fotos y fuentes; importación validada y restauración
  en otro origen. No modifica los codecs ni controles públicos existentes.
- Laboratorio /storage separado de Pages; 65 casos Chromium escritorio/móvil,
  incluidos cuota nativa, SecurityError, dos pestañas y crash/reapertura de proceso.
- Medición: 5.000 ejecuciones, 501 revisiones, 42,2 MB de fotos; localStorage falla
  incluso con metadatos sin fotos. Verificación completa aún lenta: bloqueo de activación.
- Decisión, inventario de incompatibilidades y etapas 4B.2/4B.3 documentados.
  BUG-05 público sigue pendiente; no se elimina su reproducción.

---

# BUG-05 · fase 4A: integración y persistencia simuladas

- Base main 4324abc, rama independiente. Puente con métodos reales de Planner
  extraídos por AST en un controlador descartable, sin constructor/load/save público.
- Candidato coherente para captura y ejecución, último paso/completado juntos,
  confirmado inmutable, pendientes reintentables con los mismos IDs y borradores.
- Protocolo aislado de dos ranuras v2, intento y manifiesto con hashes/checksum,
  versión, generación y fuente v1. Exclusión inyectada obligatoria, stale tokens,
  verificación posterior y recuperación explícita; no selección por fecha.
- Respaldos v1/v2 completos, paquete de recuperación y propuesta explícita v1 en
  memoria. Pruebas con exportaciones sintéticas reales 0.1–0.9. Exportar no produce
  archivos mayores al límite que el codec puede volver a leer.
- Medidas sintéticas hasta 2.000 ejecuciones/500 revisiones y JPEG comprimido;
  cuota durante doble ranura aborta sin borrar copias anteriores. Capacidad/IndexedDB
  y compatibilidad del legado son bloqueos explícitos de activación.
- Laboratorio /integration en loopback con Map, fallos, dos clientes, pestaña v1,
  interrupciones, fotos, planificación y recuperación. No se incluye en Pages.
- Check/contrato de tipos correctos; regresión 164 aprobadas; contrato 113 aprobadas
  y 5 TODO públicos de 4B. npm test: 277 aprobadas, 5 TODO y único fallo conocido
  BUG-05 (salida 1). Chromium: 28 casos de integración en escritorio/móvil y
  120 combinaciones del lector. Sin errores JS ni llamadas a Storage público.
- app.tsx/app.js, interfaz/estilos públicos, dependencias y workflow intactos.
  No se migra v01, no se activa v2 ni se escribe v02 desde la aplicación pública.

---

# BUG-05 · fase 3: lectura y vistas históricas en laboratorio aislado

- Base main 31f2ae3; lector central y adaptador de identidades/ocurrencias/intervalos.
  Reutiliza funciones puras reales de app.tsx y el motor v2 en un bundle de laboratorio.
- Mi día, horario, calendario, detalle, archivo y progreso preparados en una página
  sintética sin almacenamiento. Capturas, huérfanos, notas, fotos, alternativas y
  continuaciones no se reinterpretan desde plantillas actuales. Legado y estimaciones
  se distinguen explícitamente; referencias rotas se muestran como incompletas.
- Métricas separadas: pasos/denominadores congelados, completas/capturadas y
  completas/programadas actualmente. Sin doble crédito al continuar ni duplicación
  de entrada entre programación e índice. Metas históricas conservan sus etiquetas.
- Ampliación mínima: lifecycle opcional en checkpoints nuevos; los antiguos siguen
  válidos y muestran desconocido donde falten fechas. Sin backfill ni migraciones.
- Adopción de legado documentada como propuesta, no implementada ni silenciosa.
- Check y tipos correctos; regresión 164 aprobadas; contrato 83 aprobadas y 5 TODO.
  npm test: 247 aprobadas, 5 TODO y único fallo esperado BUG-05 (salida 1).
- Chromium: 120 combinaciones (12 escenarios × 5 paletas × escritorio/móvil), sin
  errores JS, desbordamientos horizontales ni intentos de acceso a Storage.
- app.tsx, app.js, estilos e interfaz públicos, dependencias y Pages intactos.
  No se activa v2, no se escribe v02 ni se migra v01. BUG-05 público sigue pendiente.

---

# BUG-05 · fase 2: motor y codec históricos aislados

- Base `origin/main` `5e1f683`, rama independiente. Motor reutilizable en `history/`
  con revisiones compartidas inmutables, capturas, resolución prevista, acciones de
  progreso, continuidad, correcciones auditadas y reapertura sin perder evidencias.
- Operaciones puras: candidato congelado, IDs/instantes explícitos, comparación al
  confirmar y reintentos mediante la misma operación. Fallos no modifican el original.
- Codec v1/v2 endurecido: entradas JSON arbitrarias, profundidad acotada, referencias,
  duplicados, topología, auditorías y transiciones. Se inyecta el validador v1 real.
- Seis TODO de motor convertidos en cobertura real; persisten ocho TODO de integración
  y activación. Guardado rechazado simulado sin afirmar persistencia v2 de navegador.
- Verificación: check y check:history-contract correctos; regresión 164 aprobadas;
  contrato/motor 66 aprobadas y 8 TODO. npm test: 230 aprobadas, 8 TODO y un fallo
  esperado BUG-05 (salida 1), cuya reproducción original sigue intacta.
- Sin cambios en app.tsx/app.js, interfaces, formatos/claves públicos ni despliegue.
  No se escriben fullhouse-v01/fullhouse-v02, no se migra ni se adopta legado.
- Documentados límites: adopción explícita de legado, detalle de checkpoints de
  reapertura, contexto resuelto de dependencias, confirmación real y concurrencia.

---

# BUG-05 · fase 1: contrato histórico (sin activación)

- Contrato híbrido propuesto `version: 2`: revisiones inmutables, capturas por ejecución,
  identidad de series/ejecuciones, continuidad, correcciones y procedencia histórica.
- Tipos y validador offline independientes de producción; datos sintéticos y pruebas
  de compatibilidad con las nueve exportaciones históricas existentes (0.1–0.9).
- Diseño de migración: se recomienda `fullhouse-v02` para aislar pestañas antiguas,
  conservando v1 y contemplando cuota, conflictos, recuperación y reversión explícita.
  No se activa migración, almacenamiento v2 ni interfaz nueva.
- `ROADMAP.md` distingue avances comprobados, BUG-05 en curso y tareas futuras.
- Verificación: `npm run check` y `npm run check:history-contract` correctos;
  `npm run test:regression`: 164 aprobadas; `npm run test:history-contract`:
  22 aprobadas y 13 TODO de integración, sin fallos. `npm test`: 186 aprobadas,
  13 TODO y un fallo real esperado (BUG-05), código de salida 1.
- `app.tsx`, `app.js`, interfaz, despliegue y reproducción de BUG-05 intactos.
  No se ha comprobado una nueva interfaz en navegador porque no se incorpora ninguna.

---

# BUG-04 — desplazamientos válidos dentro del día

- Se valida el intervalo completo antes de guardar un desplazamiento. Terminar a las 24:00 es válido; exceder el día se rechaza conservando el horario anterior, las excepciones y los registros. Se mantiene el ajuste inferior a 00:00; el final exacto se muestra como 24:00 en el acercamiento y la previsión.
- Validación de dependientes directos y encadenados, incluidos sus pasos fijos/flexibles. Se comparte con los movimientos automáticos de «Posponer bloques».
- El formulario de una actividad sin rutina también rechaza intervalos fuera del día; no se permite guardar una actividad que luego quede oculta por su duración.
- Reproducción BUG-04 trasladada sin modificar sus aserciones: 164 pruebas de regresión aprobadas. Solo BUG-05 permanece fallido, sin alterar su lógica histórica.
- TypeScript, sintaxis y compilado sincronizado verificados. Chromium a 1280/390 px con Medianoche: editor real, controlador de desplazamiento, horario visible, excepciones/historial y pendientes de BUG-01, sin errores JavaScript.
- Sin cambios en esquema, claves, dependencias, estilos ni despliegue. No se introduce cruce de medianoche, reparación automática de horarios previos ni nuevos botones en la interfaz.

---

# BUG-01 — guardado confirmado y recuperación de pendientes

- Ante un fallo de `localStorage`, se conserva el último estado confirmado y una copia JSON independiente del intento pendiente, sin anunciar éxito ni marcar completados como guardados.
- Pantalla persistente con edición pausada, reintento, exportación y descarte con confirmación. La exportación incluye también notas/revisión diaria escritas sin guardar; el reintento confirma solo la acción original.
- Validación de datos antes de guardarlos o reintentarlos. Importaciones y recuperación de PR #2 conservadas, con protección adicional ante una importación que termine mientras hay pendientes.
- Protección de borradores, notas y campos numéricos aún en edición al navegar o salir. Aviso `beforeunload`; el cierre forzado sigue requiriendo una exportación previa para conservar pendientes.
- Reproducción BUG-01 trasladada a regresión: 126 aprobadas; permanecen dos fallos explícitos correspondientes a BUG-04 y BUG-05, sin corregirlos en esta tarea.
- Chromium, escritorio y vista móvil con Medianoche: cuatro combinaciones de cuota/permisos verificadas, incluidos reintentos, exportación y avisos de salida. Prueba reutilizable en `tests/browser/`.
- Se mantienen `version: 1`, `fullhouse-v01`, respaldos históricos y bibliotecas. Sin cambios en despliegue ni nuevas dependencias.

---

# Protección de datos locales durante la carga — ampliación de PR #2

- Revisión de tipos y escritores históricos; nueve respaldos sintéticos generados con los métodos originales de guardado/exportación de Fullhouse 0.1–0.9, con commits y generador reproducible.
- Corregida una incompatibilidad real del validador: horas con minutos fraccionarios escritas por 0.5–0.9 al calcular el comienzo desde la hora de término. No se redondea ni migra la información.
- Un fallo de lectura o validación local activa una pantalla persistente de protección. No carga ejemplos ni sobrescribe con datos del almacén anterior; bloquea guardar, importar y restablecer.
- Descarga del texto original exacto y reintento seguro de lectura. La captura se conserva ante fallos posteriores o desaparición externa del original; descargar no desbloquea escrituras.
- 93 pruebas de regresión aprobadas y tres defectos anteriores todavía fallidos. TypeScript, sintaxis y compilado sincronizado verificados.
- Recuperación comprobada en Chromium, escritorio y móvil con las cinco paletas, sin errores JavaScript. No hay migraciones destructivas ni cambios de publicación.

---

# Restauración segura de respaldos — BUG-02 y BUG-03

- Validación de entidades y campos internos antes de cargar/importar respaldos, con campos opcionales antiguos y desconocidos conservados. Se mantiene `version: 1` y `fullhouse-v01`.
- Una importación fallida por formato, lectura o escritura conserva los datos anteriores en memoria y almacenamiento. Los mensajes explican el problema sin anunciar una restauración exitosa.
- Captura del selector antes de esperar confirmación, compatible con la liberación de eventos de React 16.
- BUG-02 y BUG-03 pasan a la suite de regresión: 74 pruebas aprobadas. Las tres reproducciones pendientes (BUG-01 general, BUG-04 y BUG-05) siguen fallando explícitamente.
- TypeScript, sintaxis JavaScript y correspondencia del compilado verificados. Importación comprobada en Chromium, escritorio y móvil con Medianoche, sin errores JavaScript.
- Fixtures exclusivamente sintéticas; no hay migración, refactorización general ni cambios al despliegue.

---

# Base inicial de pruebas de regresión

- Ejecutor nativo de Node, TypeScript 5.9.3 y lockfile reproducible.
- 24 pruebas de regresión sobre datos sintéticos y 5 pruebas fallidas que reproducen problemas existentes de guardado, respaldos, límites horarios e interpretación histórica.
- Comprobación de tipos y sintaxis, y compilación en memoria para verificar que `app.js` coincide con `app.tsx` sin sobrescribirlo.
- Cobertura, comandos, resultados y limitaciones documentados en `tests/README.md`.
- No se corrigieron defectos ni se modificó el código de producción, el almacenamiento o el despliegue. No se ejecutaron nuevas pruebas de navegador.

---

# Fullhouse 0.9 — Ejecución directa y horario visual (09/11/2026)

1. La navegación lateral se adapta a ventanas de menor altura con desplazamiento propio para evitar contenido recortado.
2. El editor de ejecución y las ventanas emergentes estabilizan el ancho y evitan movimientos al desplazar su contenido. En horizontal, los formularios aprovechan columnas completas y separaciones consistentes.
3. Notificación sonora corta y opcional al marcar un paso, subpaso o actividad.
4. «Mi día» muestra hora actual, rutina en curso expandida en línea, iconos de rutina, desglose de pasos, alternativas, evidencias, notas y progreso parcial acumulado. Puedes abrir cualquier otra actividad.
5. Estados de agenda vacía con invitación a crear eventos o rutinas.
6. Colores más presentes y armoniosos en metas, rutinas y pasos; los elementos heredan el color de rutina salvo vinculación con una meta diferente.
7. «Horario» se mueve a uso cotidiano, se extiende a las 24 horas e incorpora una línea de hora actual y exploración progresiva de rutinas y pasos dentro de la página, sin ventanas.
8. Las alternativas aparecen con títulos y tipografía homogéneos, sin opción favorecida por el diseño.
9. Sueño fijo configurable (entre 7 y 9 horas) representado como fondo tenue del horario, sin bloquear actividades en ese período.
10. Tarjetas reordenables con indicador visual del destino mientras arrastras.
11. Las alternativas flexibles se sincronizan y se comprueba que cada alternativa con subpasos contenga al menos un subpaso flexible antes de guardar.
12. Etiquetado correcto de «Alternativa 1» incluso dentro de subpasos.
13. Color personalizable en rutinas, junto al icono.
14. Paneles de ayuda arrastrables mediante ratón o tacto, sin tapar permanentemente los controles.
15. Programaciones entre dos rutinas verifican días con límites presentes, orden válido y tiempo suficiente; se informa por qué un día no puede seleccionarse.
16. Se conserva el almacenamiento local y la compatibilidad de datos con las versiones anteriores.

**Pruebas:** compilación TypeScript y sintaxis JavaScript válidas. Pruebas funcionales en Chromium: incremento de progreso por paso aislado, vista directa de Mi día, acercamiento sin modal en Horario, franja de sueño, editor horizontal, ajustes, barra lateral en ventana baja y movimiento real del panel de ayuda. Sin errores de JavaScript detectados en las pruebas descritas.

---

# Fullhouse 0.8 — Jornada práctica y mejoras visuales

- Nueva pestaña **Mi día** para completar el día, registrar notas, revisar ámbitos y cerrar la jornada con una reflexión.
- Evidencias fotográficas opcionales en actividades y pasos. Se reducen en el cliente, se guardan por fecha y aparecen en la galería diaria y el historial.
- Calendario más ancho; inspector de fecha flotante; eventos coloreados por meta; selector de fecha personalizado, rangos y límites de repetición.
- Mejora de reprogramaciones futuras sin duplicar un evento puntual en la fecha antigua; conservar registros pasados cuando corresponda.
- Navegación dividida entre uso, planificación y análisis. Flechas del horario estabilizadas.
- Mapa de metas alineado con la jerarquía y desplazamiento de página al llegar al borde interior.
- Escalas visuales para distribuir tiempo flexible, estimaciones por contenido y barra fija de balance temporal.
- Ayuda por ventana y arrastrable, opciones avanzadas persistentes, más espacio y color en formularios, prevención de cierres accidentales tras seleccionar texto.
- Pruebas: compilación TypeScript, análisis CSS y pruebas sintéticas de recurrencia, rangos, jerarquía y renderizado virtual. **No se pudo ejecutar Chromium en este entorno** por una restricción del navegador, por lo que la revisión visual en un navegador real queda pendiente.
- Compatibilidad: se conserva la misma clave de almacenamiento local y se incorporan solamente campos opcionales.

---

# Fullhouse 0.7 — 6 de noviembre de 2026

1. Confirmaciones personalizadas, integradas con los cinco temas, para salir sin guardar, borrar, reprogramar, restaurar y restablecer.
2. Rutinas de duración fija o duración derivada de sus pasos; validaciones visuales y bloqueo de guardado si la suma fija no encaja y no hay elementos flexibles.
3. Reparto proporcional configurable de contenidos flexibles en pasos, subpasos y alternativas (por ejemplo, pesos 9/1 para 90/10).
4. Editor de rutinas organizado en identidad, duración, pasos y distribución; opciones avanzadas desplegables.
5. Vista previa de la programación de una rutina durante las siguientes ocho apariciones, con conflictos y minutos disponibles.
6. Edición de la rutina desde la programación y regreso a los datos de planificación sin pérdida del borrador.
7. Asistencia contextual cuando no hay tiempo suficiente o sobra tiempo en rutinas entre bloques.
8. Programación de rutina y creación de eventos tratadas por separado; eliminada la selección contradictoria de tipo dentro de la edición de rutina.
9. Opción en Ajustes para mostrar horas y minutos o solo minutos, con horas predeterminadas.
10. Vinculación de metas a pasos y alternativas, con identificación cromática tanto en edición como ejecución.
11. Cierre haciendo clic en el fondo con advertencia cuando existen cambios pendientes.

### Compatibilidad y límites
- `fullhouse-v01` y `version:1` conservados. No es necesario convertir los respaldos anteriores.
- Los horarios dependientes continúan siendo del mismo día, y la vista previa muestra solo hasta ocho fechas futuras; los días con límites no presentes se omiten.
- Guardar cambios sobre una plantilla de rutina puede afectar cómo se calculan sus duraciones al revisar jornadas anteriores. Los registros de ejecución se conservan, pero aún no hay versiones históricas de plantillas. Exporta respaldos antes de cambios importantes.

---

## 0.6 — Bloques dependientes, alternativas manuales y notas

1. Editor de actividad dividido en cuatro grupos con jerarquía visual más clara.
2. Alternativas de pasos presentadas sin jerarquía «principal/secundaria».
3. Nueva programación «entre dos rutinas» por identificador estable de rutina; duración y comienzo se recalculan dinámicamente y se advierte antes de modificar límites con dependientes.
4. Pasos de duración flexible y reparto del tiempo disponible entre ellos, preservando pasos de duración fija.
5. Eventos de una sola fecha con elección entre mantener solapamiento o posponer bloques del día; protección contra perder intervalos dependientes.
6. Alternativas que se deciden durante la ejecución y se guardan solo en esa fecha.
7. Colores y contraste reforzados en editores de pasos, alternativas y notas.
8. Notas por actividad/rutina y paso, con indicador en horario, consulta histórica y recordatorio únicamente en la siguiente aparición.
9. Eliminación conservadora: las programaciones dependientes se cancelan desde hoy o mañana si hoy ya tiene registros; nunca se borran registros históricos.
10. Corregida la publicación del favicon vectorial al incluir logo.svg en GitHub Pages.

**Pruebas:** compilación TypeScript, sintaxis JS, renderizado real de HTML/React en Chromium y comprobaciones funcionales de dependencia, desplazamiento, alternativas manuales, notas de la siguiente ocasión, cambios futuros, historia anterior y eliminación en cascada.

---

# Cambios de Fullhouse

## 0.5 — Metas, rutinas y eventos mejorados

1. Distribución de metas sin filas rígidas para evitar huecos entre tarjetas.
2. Vista general de rutinas con mejor legibilidad y contraste en Medianoche.
3. Arrastrar para reordenar metas y rutinas, sin selección accidental de textos en tarjetas.
4. Iconos individuales en cada rutina.
5. Programación por hora de inicio o de término.
6. Pasos siempre activos, opcionales por día o con alternativas diarias. Miércoles muestra «Mié» y las opciones tienen nombres genéricos, no solo ejercicios.
7. Repeticiones agrupadas por días, períodos o fechas específicas mediante calendario.
8. Eventos especiales de uno o varios días y mejor presentación de fechas importantes.
9. Una sola programación vigente por rutina, con confirmación al reprogramar y conservación del pasado.

Se conserva el almacenamiento `fullhouse-v01`, las cinco paletas y las funciones previas. La versión sigue siendo un prototipo sin cuentas ni sincronización.

---

# Registro de cambios de Fullhouse

## v0.4 · 2026-11-04

1. **Logo** rediseñado como órbita de cuatro secciones con una trayectoria de avance ascendente; favicon actualizado. No hay elementos de Botánica.
2. **Guía** con contraste, justificaciones breves de cada paso y creación de una meta nueva como acción principal. Se mantiene la opción de saltar.
3. **Desplazamiento de modales** más estable al dejar de recalcular alturas de áreas de texto en cada actualización; las ventanas ya no cierran por clic accidental en el fondo.
4. **Metas** en árbol con submetas visualmente vinculadas.
5. **Avisos** temporales y cerrables.
6. **Horario** con bloques totalmente coloreados y variantes visuales según el tamaño efectivo.
7. **Calendario** distingue fechas importantes de actividades recurrentes. Quita los textos de conteo de actividades y conserva puntos de rutinas.
8. **Revisiones de metas** únicas, semanales o mensuales; se guardan en la agenda con referencia a su meta.
9. **Ámbitos**: mente, físico, propósito, social y otro; filtros de vista.
10. **Variantes diarias de rutina** para pasos distintos según el día, con instrucciones, duración y subpasos particulares.
11. **Campos de duración** permiten vaciarse sin que aparezca un cero hasta confirmar.
12. **Ayuda contextual flotante** abierta simultáneamente con la ventana de trabajo.
13. **Repetición ampliada** por días personalizados, semanal, mensual, anual, intervalos y fechas específicas.
14. **Prevención de cierre involuntario** del editor y confirmación ante cambios no guardados.
15. **Títulos correctos de submeta** en creación y edición.
16. **Selector de paleta** retirado de la barra superior; continúa en ajustes.

### Verificaciones locales

- `tsc -p tsconfig.json` y `node --check app.js` sin errores.
- Pruebas interactivas de creación de metas y submetas, guardado de revisión, calendario, formulario de rutina con variante y subpaso, menú de ayuda simultáneo, estilos de horario y desaparición del aviso completadas sin errores de JavaScript.
- Validación específica de patrones de repetición y resolución de la variante por día.

### Persistencia

Se conserva la clave `fullhouse-v01` y los datos anteriores con campos opcionales nuevos. Un respaldo JSON sigue siendo necesario antes de modificaciones importantes.

---

# Historial de Fullhouse

## v0.1 — Inicio del desarrollo web

- Nombre temporal establecido: **Fullhouse**.
- Conservamos el prototipo funcional de metas, rutinas, calendario y progreso.
- Marca y títulos actualizados.
- Almacenamiento local aislado y migración desde el prototipo anterior cuando el origen es el mismo.
- Preparación de publicación web con GitHub Actions + GitHub Pages.
- Sin sincronización con calendarios ni aplicaciones de terceros.

## Pendiente para futuras revisiones

- Arquitectura más modular para agilizar iteraciones.
- Vista semanal y organización de actividades arrastrando elementos.
- Dependencias más avanzadas entre metas y rutinas.
- Gestión de bloques fijos/flexibles y conflictos de tiempo.
- Mejores visualizaciones de progreso.
- Migración a React moderno y almacenamiento IndexedDB antes de uso intensivo.

## 0.2 — Fullhouse: experiencia guiada, temas y horario
- Guía de bienvenida con cinco pasos y acceso permanente a ayuda contextual por sección.
- Cinco paletas de colores guardadas localmente; Aurora pasa a ser el tema predeterminado.
- Logo vectorial original en la navegación y como favicon.
- Tipografía ampliada, botones, barras de desplazamiento, ventanas y selectores rediseñados.
- Ventanas emergentes verticales u horizontales, con scroll interno contenido y fondo bloqueado.
- Campos de texto multilínea que se expanden automáticamente.
- Colores ampliados y selector libre en metas.
- Metas numéricas, cualitativas con estados/reflexiones, y por hitos marcables.
- Horario diario continuo con bloques clicables y desglose recursivo de rutinas, pasos y subpasos.
- Respaldo compatible con archivos Fullhouse 0.1; los campos añadidos son opcionales.

## 0.3 — Mapa, aprendizaje guiado y rutinas flexibles (04/11/2026)

1. El acceso a paletas en la barra superior es más discreto. Se conservan intactas las cinco paletas existentes.
2. Mis metas incluye dos vistas: tarjetas y mapa. El mapa admite conexiones padre–hijo y dependencias, con organización por procesos o por tiempo. Las metas admiten fechas de inicio y objetivo.
3. Tutorial interactivo nuevo para primeras visitas: seleccionar o crear meta → crear submeta → programar revisión → programar/seleccionar rutina diaria → abrir el bloque del horario. Se puede saltar. Para usuarios que ya vieron la guía anterior se ofrece una sola vez este nuevo tutorial.
4. Nuevo logo abstracto de casa organizada, sin iconografía botánica. Se utiliza como favicon.
5. El aviso del calendario ya no navega al horario. Ambos apartados se abren desde navegación propia.
6. Tarjetas del horario compactas y micro para eventos cortos, sin contenido extra cortado; colisiones entre bloques visualmente mínimos se distribuyen en columnas.
7. Indicadores de Progreso con un tratamiento visual distinto de los indicadores de Inicio.
8. Editor de colores personalizado integrado, con controles de tono, saturación y luminosidad y valor hexadecimal editable.
9. Panel de edición de rutinas con estabilidad de anchura al hacer scroll, sin saltos provocados por el ancho de la barra.
10. Tarjetas de pasos remodeladas y reordenables arrastrando (ratón/táctil); con teclado, enfoca el tirador y usa ↑/↓.
11. Profundidad diferenciada: Paso → Subpaso → Detalle → Subdetalle → Nivel 5 y siguientes.
12. Opciones de selectores renderizadas como menú superpuesto, sin empujar contenido inferior, incluso dentro de modales.
13. El campo de duración por paso no tiene controles de incremento y pierde el foco al hacer scroll sobre él para prevenir cambios accidentales.
14. La duración de los pasos contenedores es automática: suma recursiva de hijos. Al guardar una rutina se actualiza la duración de sus actividades asociadas.
15. Selector de hora y minuto personalizado, acorde con el estilo de Fullhouse.
16. Una rutina no puede programarse dos veces el mismo día, incluso combinando repeticiones. Desde Rutinas se accede a la programación existente; puede modificarse solo desde una fecha futura manteniendo el historial anterior.

La estructura de datos mantiene `version: 1`, utiliza la clave de almacenamiento `fullhouse-v01` y es compatible con los datos de 0.1 y 0.2. Las nuevas propiedades son opcionales y el respaldo/restauración JSON sigue disponible.
## Verificación adicional de fase 4B.1

`npm run check` y `npm run check:history-contract`: correctos.
`npm run test:regression`: 164 aprobadas. `npm run test:history-contract`:
122 aprobadas y 5 TODO. `npm test`: 286 aprobadas, 5 TODO y único fallo conocido
BUG-05 (salida 1); no se presenta como suite completamente aprobada.

Chromium adicional: integración anterior 28 casos y lector 120 combinaciones,
sin errores JavaScript ni accesos a Storage público.

## Comprobaciones de 4B.2

Check y tipos correctos; regresión 164 aprobadas; contrato 143 aprobadas y 6 TODO.
`npm test`: 307 aprobadas, 6 TODO y un fallo conocido BUG-05 (salida 1).
Chromium: 186 casos nuevos de legado/compatibilidad, 65 de IndexedDB,
28 de integración y 120 combinaciones del lector. Guardado público: 4 combinaciones;
horarios públicos: escritorio/móvil. Sin errores JS inesperados.

## Cierre tras interrupción por créditos

Se conservaron los 43 archivos mediante checkpoint aedfacf antes de continuar.
Se recuperó la medición final de 78 grupos, posterior a la protección de fuentes,
y se reemplazó el informe anterior. Se repitieron las verificaciones generales y
las suites de navegador afectadas, sin reescribir el motor ni activar 4C.
