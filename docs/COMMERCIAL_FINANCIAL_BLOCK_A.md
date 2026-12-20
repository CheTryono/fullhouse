# Aldante · bloque A previo al ensayo FIN-1/FIN-2

**Propuesta para revisión del propietario; no aprobada ni incorporada a los
documentos activos.** Base main `7532968803598bc8755473f8688b6e240e65d9e4`, PR58
fusionada. Esta preparación no inicia la ventana de 48 horas: no se crea configuración
de ensayo, fecha, UUID, cuenta FIN, artefacto o plan financiero.

Continuación posterior a la fusión de PR59: [separación privada/pública, validador
y autorización exacta](COMMERCIAL_LEGAL_PUBLICATION.md). Incorpora las tres fuentes
oficiales consultadas por el propietario; Codex continúa con HTTP403. Las propuestas
de abajo siguen sin aprobar y v2 no cambia.

**Continuación tras PR60:** los [cinco borradores completos v3](legal-v3/README.md)
desarrollan esta propuesta e incorporan contacto.aldante@gmail.com, confirmado para
soporte/privacidad por el propietario. Recogen persona física en México sin
publicar su inscripción fiscal personal, la clasificación SaaS pendiente y el domicilio
residencial propuesto sin incluir dirección. La tabla y citas originales de abajo
son antecedentes: los datos exactos de responsable/domicilio, declaración fiscal
y cinco textos aún necesitan revisión y aprobación. No hay activación o planes.

Tras la fusión de PR61, el generador aislado y la
[herramienta de revisión privada](COMMERCIAL_LEGAL_PUBLICATION.md) permiten
preparar las cinco vistas locales sin seleccionar v3 para publicación. Finanzas
sigue usando v2 y el constructor de Hosting permanece bloqueado. Una aprobación
de contenido cotejada no abre Checkout ni inicia el ensayo.

## Qué falta realmente

Se han revisado los cinco documentos de `commercial/legal-content.cjs`,
`billing/legal.cjs`, `billing/commercial-policy.cjs`, `billing/settings.json`,
`billing/sandbox.json` y `billing/financial-staging.example.json`, junto a las
guías financiera y de identidad. No se abrieron archivos privados o secretos.

El código exige cinco campos: `responsible`, `address`, `supportEmail`,
`privacyEmail` y `fiscalDisclosure`. Comprueba presencia/formato básico; **no
verifica que sean verdaderos ni certifica cumplimiento jurídico o fiscal**.
`legal.approved` autoriza únicamente el conjunto concreto de textos y datos
revisado para el ensayo. Los indicadores `legalValidationComplete:false` y
`fiscalValidationComplete:false` de la política comercial se conservan: no es
necesario convertirlos artificialmente en true para presentar Sandbox como válido.

Ya decididos y reutilizados: 99 MXN/mes, MXN, una unidad, precio inclusivo, solo
tarjeta, sin prueba gratuita, descuentos, prorrateo o Stripe Tax automático;
renovación explícita y cancelación sin penalización al final del período pagado.
Cancelar, reembolsar, terminar el servicio y eliminar datos siguen siendo acciones
distintas. No hay que renegociar estos valores para preparar el ensayo.

## Sandbox y comercialización son dos puertas diferentes

| Tema | Indispensable para FIN-1/FIN-2 controlado | Antes de clientes y cobros reales |
| --- | --- | --- |
| Responsable | Persona o entidad real que asume este ensayo, domicilio válido y canales controlados; aprobación expresa de los textos de ensayo | Identidad del proveedor contractual y fiscal coherente con Stripe, condiciones y comprobantes; verificar capacidad de operar y obligaciones aplicables |
| Información fiscal | Declaración veraz y limitada a pruebas sin dinero real, redactada/aprobada por el propietario; no inventar régimen, RFC, exenciones o tasas | Régimen y obligaciones SAT verificados con contador, impuestos, facturación/CFDI y tratamiento de ingresos, comisiones y devoluciones definidos |
| Datos | Contenido sintético nuevo y buzones controlados, acceso solo a dos cuentas aprobadas; privacidad aplicable a sus correos, UID y datos técnicos reales | Aviso completo, ejercicio de derechos, seguridad, proveedores/transferencias, conservación y eliminación revisados para el público admitido |
| Condiciones | Cinco páginas identificadas como ensayo privado sin vigencia comercial, URLs de Staging publicadas y comprobadas antes del Checkout autorizado | Condiciones finales publicadas, precio final, renovación y consentimiento, cancelación/terminación, reembolsos, avisos, soporte y derechos aplicables revisados |
| Pagos | Stripe Sandbox, datos de pago de prueba; derecho Premium solo confirmado por backend | Cuenta live elegible y verificada, política fiscal/financiera y ensayos necesarios aprobados; nueva autorización comercial, nunca derivada de Sandbox |
| Avisos | Distinguir configuración, evento recibido y entrega efectiva en el ensayo | Verificar las obligaciones y plazos de aviso aplicables y un mecanismo efectivo de envío/entrega; el objetivo técnico actual de 7 días no prueba cumplimiento o recepción |
| Operación | Plan de cierre/recuperación, admisiones financieras y de datos separadas, cuentas históricas protegidas | Capacidad, costes, privacidad/custodia, atención de incidencias y baja disponibles para usuarios externos |

No hace falta financiar una nueva sociedad, dominio, SMTP o integración fiscal
para **esta preparación**. Tampoco se simulará una identidad o un alta fiscal.
Stripe Sandbox no mueve dinero real, pero las cuentas Cloud y los buzones pueden
tener costes y datos personales: no se presenta el ensayo como exento de riesgos
u obligaciones. Esta propuesta no declara cumplidos los requisitos de la columna
comercial ni sustituye su validación profesional.

## Información que debe aportar el propietario

La respuesta puede dividirse entre decisiones y datos que solo deben entregarse
por un canal privado. Ningún secreto, identificación, documento fiscal, RFC o
domicilio particular debe incorporarse a Git o al chat público por defecto.

| Información / decisión | Uso mínimo y opción económica propuesta |
| --- | --- |
| Persona física o persona moral y nombre legal del responsable | Aldante es el nombre del producto; no sustituye al proveedor legal. Si ya existe una actividad o entidad, confirmar cuál operará el ensayo y cuál cobraría posteriormente |
| Domicilio válido que se autoriza mostrar | Confirmar el domicilio que debe figurar en los documentos. Si publicar la vivienda preocupa, evaluar un domicilio comercial/de contacto válido; no inventarlo ni sustituir el fiscal sin revisión |
| Correo de soporte y correo de privacidad | Pueden atenderse inicialmente desde el mismo buzón controlado, con clasificación manual; no hace falta contratar dos servicios o un centro de soporte |
| Texto `fiscalDisclosure` | Aportar una declaración propia, exacta y limitada al ensayo. La comercial puede seguir pendiente; no inferir régimen o cumplimiento a partir de inclusive, de la marca o del recibo Stripe |
| Alcance del ensayo | Solo FIN-1/FIN-2, contenidos sintéticos y buzones controlados, sin admisión de clientes o dinero real. Los UID todavía no existen y no se solicitan ahora |
| Audiencia comercial prevista | Propuesta inicial para simplificar operación: adultos en México, beta por invitación. Requiere decisión del propietario; no introduce una restricción nueva en el código |
| Privacidad, custodia y soporte | Elegir contacto de derechos, canal/horario realista de atención manual y responsable de incidentes. Revisar conservación financiera, proveedores y límites de borrado; sin prometer 24/7 o plazos no aprobados |
| Condiciones y reembolsos | Revisar los cinco cambios propuestos abajo y el tratamiento de solicitudes/terminación. Propuesta: atención manual por período, sin garantía adicional de devolución que no se haya decidido, respetando derechos irrenunciables |

**Opciones de arranque en México:**

- Evaluar operar como persona física con actividad empresarial/profesional si
  corresponde a la actividad real y es admitida por los proveedores. Evita crear
  una sociedad solo para dos pruebas; no elimina responsabilidad, alta fiscal,
  contabilidad o facturación exigibles antes de vender.
- Consultar si RESICO resulta elegible y conveniente frente al régimen que
  corresponda. No asumir elegibilidad, tasa, ahorro o que sea la mejor opción
  sin conocer ingresos, actividades y demás condiciones del propietario.
- Una persona moral puede tener sentido si ya existe, hay socios o se necesita
  esa estructura; no es una decisión que deba imponerse para este ensayo. Revisar
  sus costes, representación y obligaciones antes de elegirla.
- Priorizar una consulta contable/jurídica acotada sobre actividad SaaS, impuestos,
  CFDI, renovaciones/cancelación y privacidad frente a contratar herramientas
  nuevas. Un recibo o PDF de Stripe no demuestra por sí solo un CFDI válido.

Referencias para validar antes de live: [SAT](https://www.sat.gob.mx/),
[LFPC](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf),
[LFPDPPP](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf) y
[activación de cuenta Stripe](https://docs.stripe.com/get-started/account/activate).
Son referencias para la revisión posterior; no se han realizado consultas
externas ni se afirma haber verificado su texto vigente en esta entrega.

## Propuesta de los cinco documentos Aldante

Versión futura propuesta: `sandbox-terms-v3`, fecha solo al aprobar/publicar esa
versión. Las citas siguientes son **texto propuesto**, con campos pendientes;
no constituyen aprobaciones ni valores listos para la configuración.

### 1. Términos y condiciones

> Aldante, anteriormente Fullhouse, es el nombre del producto. El responsable
> de este ensayo es [RESPONSABLE POR APROBAR], con domicilio en [DOMICILIO POR
> APROBAR]. Este ensayo privado utiliza fullhouse-staging y Stripe Sandbox,
> exclusivamente con FIN-1/FIN-2 y contenido sintético. No admite dinero real ni
> clientes externos y no constituye una oferta comercial definitiva.

Cambiar las menciones ordinarias del producto a Aldante; conservar cuenta
personal, separación de datos, guardado confirmado, exportación y resolución
explícita de conflictos. Conservar 99 MXN/mes como importe de **prueba**, renovación
consentida, cancelación/baja separadas y derechos irrenunciables. La invitación y
el almacenamiento no se conceden por pagar. No publicar garantías generales de
disponibilidad, conservación ilimitada o cumplimiento todavía no revisadas.

### 2. Aviso de privacidad

> [RESPONSABLE POR APROBAR] es responsable del tratamiento para Aldante. El
> contacto de privacidad es [CORREO POR APROBAR] y su domicilio es [DOMICILIO POR
> APROBAR]. Aunque las actividades y fotografías del ensayo son sintéticas, el
> correo, UID y datos técnicos de acceso pueden ser personales. Solo se utilizan
> para acceso, seguridad, recuperación y comprobación del ensayo autorizado.

Mantener descripción fiel de Firebase/Stripe y de los datos realmente tratados,
sin declarar anónimos los recibos/consentimientos o prometer ausencia de datos
técnicos en proveedores. El almacenamiento de Staging es us-central1; esto no
fija por sí solo la ubicación de Auth, Fraud Defense o Stripe. Completar finalidades,
tratamiento de datos sensibles si corresponde, encargados/transferencias,
procedimiento de derechos y plazos aplicables antes del público real.

Para la revisión del artículo15, explicitar además medios para limitar uso o
divulgación, finalidades que requieran consentimiento, vías ARCO y comunicación
de cambios del aviso. La lista y las responsabilidades deben contrastarse con
la fuente comunicada, sin presentar como aprobado un procedimiento inexistente.

Conservar la distinción entre 30/365 días de actividad activa, siete días de
checkpoints, treinta de gracia y conservación financiera pendiente de revisión.
No prometer borrado automático, desaparición inmediata de copias del proveedor
o permanencia de una descarga. Preservar metas/rutinas/futuro, candidatos y medios
referenciados; baja Premium no autoriza eliminar fotografías por sí sola.

### 3. Suscripción y cancelación

> Aldante Premium utiliza 99 MXN al mes, precio de prueba inclusivo, con renovación
> automática aceptada expresamente. Stripe Sandbox no realiza cargos de dinero
> real. Obtener Premium abre una revisión; solo Continuar al pago, tras el
> consentimiento, prepara la operación. Regresar de Checkout no acredita pago.

Conservar beneficios y límites existentes, consentimiento ligado a cuenta,
política y textos, Premium solo por estado del servidor y recuperación con el
mismo ID. Cancelar renovación conserva el período pagado; reactivar no crea otro
cobro de ese período. La disponibilidad real del Portal y la entrega de avisos
siguen pendientes de FIN-1/FIN-2. El objetivo de aviso de 7 días es una obligación de
producto a comprobar, no una certificación legal o de correo entregado. Antes de
live deben resolverse avisos, cancelación accesible y terminación según la norma
aplicable; no basta publicar un texto que la operación no pueda cumplir.

Incorporar a esa revisión el mínimo comunicado de cinco días naturales de
anticipación y la cancelación inmediata de76Bis VIII/IX. El Portal existente
solo acredita la política `at_period_end`, no la equivalencia jurídica con
cancelación inmediata. No cambiar efectos económicos o lógica financiera en
esta preparación; resolver la diferencia antes de clientes reales.

### 4. Reembolsos

> Para revisar un movimiento de prueba de Aldante, utiliza [SOPORTE POR APROBAR]
> e indica el período y un resumen del problema. No envíes tarjetas, contraseñas
> ni enlaces de pago. El ensayo no devuelve dinero real ni autoriza crear una
> devolución por cambiar estos textos. Los derechos legales aplicables no se
> limitan mediante una política interna.

Conservar revisión individual por factura/período, parcial con servicio
conservado, total vigente con revisión separada de renovación y sin revocar
períodos posteriores pagados por un movimiento anterior. No borrar datos por un
estado financiero. El propietario debe aprobar contacto/procedimiento y cualquier
garantía adicional; los plazos y derechos comerciales no se inventan ahora.

### 5. Ayuda y soporte

> El soporte de Aldante para este ensayo se atiende en [SOPORTE POR APROBAR],
> dentro del horario que apruebe el responsable. Conserva tu trabajo y utiliza
> Comprobar pago y plan antes de repetir una operación incierta. No borres datos
> del sitio ni inicies otro pago para sustituir un intento pendiente.

Conservar vías de recuperación/exportación, separación de cuenta y consulta de
gestión financiera con datos pausados. Explicar que cerrar Aldante no cancela
renovaciones Stripe y que soporte/privacidad son canales distintos aunque
compartan buzón. Publicar solo compromisos de atención que el propietario pueda
cumplir; no prometer tiempos, entrega universal de correos o servicio continuo.

## Compatibilidad histórica e identidad externa

Los documentos activos v2, su material/huella y las aceptaciones previas siguen
intactos. Al implementar una v3 aprobada se conservará una copia verificable de
v2 y su material aprobado, sin publicar detalles privados en Git. No basta una
captura de pantalla. No se reetiquetan recibos, consentimientos o comandos antiguos.
Si un intento anterior no coincide con la nueva huella, se conserva/exporta y
requiere resolución explícita; no se espera que v3 lo autorice automáticamente.
No se necesita historial v2 ni un nuevo motor de contratos para esta propuesta.

| Superficie | Evidencia local/histórica y revisión futura necesaria |
| --- | --- |
| Interfaz/previas de correo | Aldante en el código de PR58; las previas no acreditan un envío real |
| Cinco páginas legales activas | Fullhouse/v2; sustituir solo tras aprobación de texto/datos, versión nueva y conservación de v2 |
| Stripe producto `prod_VmqjeSaj3zZ9iI` | ID fijado; nombre/descripción/perfil actuales no están acreditados por esta revisión local. Revisar y autorizar alineación visible a Aldante antes del ensayo |
| Precio/Portal | Mantener `price_1UlH2DJZxBh02Pkh8B1zKm9x`, 99 MXN/mes inclusivo y Portal `bpc_1UlHJ7JZxBh02Pkh2ukoe1ie`. Identidad visible y enlaces requieren comprobación; no crear otro precio o cambiar impuesto/métodos para renombrar |
| Cuenta Stripe | Mantener `acct_1Ukyj3JZxBh02Pkh` Sandbox. Producto Aldante y responsable legal son campos diferentes; facturas/avisos/perfil no deben inducir a error. Live y descriptores bancarios requieren su revisión propia |
| Firebase Auth | MAIL-1 acreditó español, remitente Fullhouse y controlador nativo. No es una consulta actual: revisar nombre visible/remitente para Aldante con autorización futura; no personalizar cuerpos que Firebase no permite |
| Proyectos/endpoints/metadata | Mantener fullhouse-staging, dominios, repositorio, IDs, `FULLHOUSE_*` y `fullhouse_binding`. No son nombres que deban migrarse por la marca |
| URLs de documentos | Rutas `/terms/`, `/privacy/`, `/subscriptions/`, `/refunds/`, `/support/` de Staging preparadas; esta revisión no acredita que estén publicadas o su respuesta actual. Publicar con autorización y comprobar antes de Checkout |

## Secuencia corta para cerrar la preparación

1. **Ahora, sin reloj:** el propietario aporta decisiones y los cinco campos
   reales por el canal apropiado; revisa esta propuesta y marca sus cambios.
   No se copian aún los ejemplos de configuración ni se generan timestamps.
2. **Tras esa revisión:** implementar únicamente los cinco textos aprobados como
   nueva versión, conservar v2 y comprobar páginas/consentimiento de forma local.
   Los datos, destinatarios y contactos no se consideran aprobados por el mero
   merge de esta propuesta documental. Configuración financiera sigue cerrada.
3. **Preparación externa, solo con autorizaciones propias:** alinear identidad y
   enlaces en Stripe/Firebase y resolver recursos/secretos/IAM del procedimiento
   ya preparado. No crear FIN todavía o consumir la ventana mientras se discuten
   documentos. La publicación de páginas y cada acción conservan su autorización.
4. **Solo cuando todo esté listo y se autorice iniciar la ventana:** usar el
   commit final aprobado, registrar la ventana real, crear/verificar FIN-1/FIN-2
   después de `createdAtMs`, completar configuración privada y obtener planes y
   hashes nuevos. No alterar fechas de alta ni renovar una ventana vencida para
   eludir controles. Ante un ensayo vencido, conservarlo y revisar otro autorizado.
5. Reutilizar los bloques B/C de [la guía](COMMERCIAL_FINANCIAL_STAGING.md), sin
   repetir auditorías intactas. Cada despliegue, apertura de datos/finanzas,
   admisión y pago de prueba requiere autorización independiente. Revisar las
   operaciones ya autorizadas para no repetir creación de recursos. Cerrar y
   recuperar según esa misma guía, preservando cuentas históricas.

**Pendiente del propietario:** identidad, domicilio, contactos, declaración del
ensayo y aprobación explícita de los cinco textos. **Pendiente de ejecución:**
actualizar/publicar/verificar la identidad externa y completar el ensayo real,
con autorizaciones distintas. No se declara cerrado el bloque A operativo.
Pages sigue manual y `remotev1-00014-vog`/defaults permanecen cerrados.
