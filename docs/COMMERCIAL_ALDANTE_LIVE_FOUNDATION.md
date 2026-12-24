# Aldante · base para el lanzamiento comercial

## Cierre histórico de FIN-02

Evidencia comunicada por el propietario. Codex verificó código y pruebas locales
en esta entrega. El propietario acreditó el ciclo Sandbox, no el servicio Live
ni el cumplimiento jurídico o fiscal.

- El pago Sandbox de 99 MXN produjo factura pagada y webhook procesado. El
  servidor reconoció Premium en FIN-1. FIN-2 permaneció Gratis y aislado.
  Después de cancelar la renovación en Customer Portal, la corrección de PR #74
  para `cancel_at` y `cancel_at_period_end` mostró «Renovación cancelada»,
  conservó la misma suscripción y mantuvo Premium hasta el 24 de enero de 2027.
- Las cuatro banderas financieras quedaron en `false`, con
  `protectedUnchanged:true` y `stateVerifiable:true`. Huella de cierre
  `8aea0acbaf0d8ca11bacd6ac220f19b6f2d602b0a4f9975a0f3d35a508f9138f`.
- Tras conciliar Stripe se deshabilitó el webhook y se revocaron directamente
  las dos claves API restringidas. Se restauraron `billingv1-00006-jod` y
  `billingwebhookv1-00006-peq`, ambas 7/7 y sin secretos montados.
- Los controles de datos quedaron con `enabled`, `writesEnabled` y
  `admissionsEnabled` en `false`, ocho miembros históricos conservados y
  `usagePreserved:true`. `remotev1-00018-xah` se verificó 7/7.
- El propietario reconstruyó Hosting habitual con Node 24.24.0, lo publicó y
  comparó byte a byte. SHA-256 del índice
  `f4daf2e55e4977fff650cb746132458062fe782a692b00649c9dacf1407a1f03`.
  Las rutas `terms`, `privacy`, `subscriptions`, `refunds` y `support`
  devolvieron exactamente ese índice.
- Las versiones 1 y 2 de `FULLHOUSE_STRIPE_SANDBOX_USER_KEY`,
  `FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY` y
  `FULLHOUSE_STRIPE_SANDBOX_WEBHOOK` quedaron deshabilitadas. Se retiraron
  tres asignaciones específicas de Secret Manager y las políticas se
  comprobaron sin bindings.
- El propietario autorizó conservar cuentas de servicio financieras, los roles
  `fullhouseBillingAuthReadV1` y `fullhouseBillingStateV1`, y sus tres
  asignaciones actuales. Conservar recursos, registros y evidencia. El
  procedimiento de retirada de PR #75 queda como referencia histórica.

## Componentes ejecutables y alcance

`commercial/live/policy.cjs` valida identidad Live contra el proyecto observado,
aplicación, origen, catálogo y versiones de secretos. Exige cuentas de servicio
separadas y rechaza los identificadores Sandbox fijados. La validación de catálogo
cubre cuenta, producto Aldante Premium, precio de $99 MXN mensuales con impuestos
incluidos y retorno del portal. Los objetos de catálogo deberán obtenerse con
una credencial Live vinculada a la cuenta por un adaptador futuro. El verificador
de ámbito de eventos se usa **después** de verificar firma y procedencia, con un
cliente Stripe acreditado para ese UID. Su clave determinista incluye proyecto,
cuenta Stripe, cliente y evento. El futuro almacén deberá guardar un recibo con
hash de payload para detectar conflictos entre dos cuerpos con el mismo ID.

La barrera local parte con despliegue, secretos, gestión, webhooks, Checkout y
admisiones desactivados. Las huellas vinculan cada comando con una acción, el
estado completo, la identidad, la release y las seis evidencias de revisión.
La igualdad de huellas comprueba integridad. La autorización humana y la
procedencia de sus referencias deberán verificarse en el ejecutor antes de que
la barrera pueda proteger operaciones reales.

`commercial/live/renewal.cjs` calcula fechas civiles de Ciudad de México.
Programa a siete días y pone en revisión las operaciones fuera del umbral de
cinco días naturales. El umbral sigue sujeto a validación jurídica. Distingue
programado, enviando, aceptado por el proveedor, entregado, fallo transitorio y
revisión. Limita los intentos a tres tras fallos transitorios confirmados.
Un envío incierto queda en `sending` hasta conciliarlo. La transición exige
revisión esperada y número de intento. Para usarla en producción aún hacen
falta persistencia compare-and-set, proveedor de correo, comprobantes
autenticados y una política aprobada cuando la entrega falle o llegue tarde.

## Camino crítico

| Bloque | Decisión del propietario | Implementación o aceptación pendiente |
| --- | --- | --- |
| Identidad, catálogo e impuestos | Aprobar sujeto responsable, clasificación, impuestos, facturación, precio final y datos públicos de Stripe | Vincular credenciales restringidas y catálogo Live a un proyecto nuevo. Verificar métodos efectivos, marca visible y configuración real de Portal. |
| Documentos, privacidad y soporte | Aprobar textos Live exactos, canal de soporte y operación ARCO, limitación, cambios del aviso y retención | Publicación autorizada por separado. Vincular hash legal al consentimiento Live. Aceptar que soporte pueda dar seguimiento a avisos, bajas y disputas. |
| Renovación y cancelación | Confirmar anticipación, evidencia de entrega, política en caso de fallo, cuándo procede la baja inmediata y efectos sobre el período pagado | Adaptador y registro de entrega. Reutilizar la interpretación Endive de PR #74. Implementar confirmación separada para terminación inmediata, conservación de datos y tratamiento de eventos desordenados. |
| Reembolsos y disputas | Aprobar condiciones, tiempos, alcance y cuándo revisar manualmente el acceso | El motor Sandbox ya coteja período facturado y distingue parcial, total y disputa. Para Live hay que validar lecturas canónicas, idempotencia y derechos en el nuevo ámbito, antes de ejecutar devoluciones. |
| Release y ensayo | Aprobar dotación, coste máximo operativo, responsables, autorizaciones y criterios de cierre | Runtimes, credenciales, secretos, reglas IAM y datos separados. Añadir Auth/App Check, almacén idempotente, observabilidad, límites y recuperación. Ejecutar ensayo Live autorizado con admisiones cerradas antes de abrir clientes. |

El 1 de enero de 2027 sigue condicionado a estos requisitos. Las rutas Sandbox
y los contratos históricos se conservan. Todavía no existe una ruta desplegable
Live en esta PR.

## Siguiente interacción

Desde la rama de esta PR, ejecutar localmente:

```sh
node tools/aldante-launch-readiness.cjs
node --test tests/aldante-live-policy.test.cjs tests/aldante-launch-readiness.test.cjs
```

Resolver en una sola revisión las cinco decisiones de la tabla. Compartir estados
y decisiones, sin nombres legales privados, credenciales ni datos de clientes.
Tras aprobarlas, preparar el candidato de producción con datos privados fuera
de Git. Autorizar separadamente publicación legal, montaje de secretos,
despliegue, gestión/webhooks, Checkout y admisiones. No reabrir FIN-02.

## Decisiones operativas del propietario para Live

El propietario aprobó implementar estas políticas. Sigue pendiente su revisión
jurídica y fiscal definitiva. La aprobación de implementación deja cerradas
la publicación legal, la activación, las admisiones y los cobros.

- Precio objetivo de $99 MXN mensuales, impuestos incluidos, sujeto a validación fiscal.
- Avisar con siete días naturales de anticipación. Validar jurídicamente el
  umbral de cinco días naturales. Ante prueba insuficiente o entrega tardía,
  impedir la renovación automática hasta que exista una solución válida y
  verificar que Stripe efectivamente quedó sin posibilidad de cobrar esa
  renovación. Una marca interna solo identifica el caso. Evitar cobros
  retroactivos y cualquier reactivación automática sin la base y el
  consentimiento exigibles.
- Cancelar la renovación de inmediato y sin penalización. Conservar Premium
  durante el período pagado. Ofrecer la terminación inmediata del servicio
  como operación diferenciada, con efectos económicos sujetos a las
  condiciones y derechos aplicables.
- Separar reembolso parcial, total y disputa. Conciliar el estado canónico,
  conservar recibos idempotentes y derivar los casos ambiguos a revisión.
  Preservar datos y avances ante incidencias financieras.
- Disponer de soporte y de un procedimiento operativo ARCO. Verificar
  monitorización, recuperación y capacidad de detener nuevos cobros antes
  de abrir al público.

### Matriz documental Live

Usar los [cinco borradores v3](legal-v3/README.md) como punto de partida para
otra revisión. Conservar las versiones y aprobaciones de FIN-02.

| Documento | Cambios a revisar para la versión Live |
| --- | --- |
| Términos | Sustituir alcance Sandbox por oferta comercial, identificar responsable y domicilio autorizado, explicar precio total, impuestos, CFDI y acceso. |
| Privacidad | Revisar datos reales, finalidades, proveedores y transferencias, ARCO y verificación de identidad, limitación de uso o divulgación, cambios del aviso y retención. |
| Suscripciones | Explicar consentimiento, calendario y entrega del aviso, bloqueo por falta de evidencia, cancelación de renovación, término del acceso pagado y terminación inmediata. |
| Reembolsos | Definir supuestos, efectos, plazos, derechos y solicitud. Separar parcial, total y disputa. Explicar los efectos sobre acceso y datos. |
| Soporte | Confirmar canal y capacidad operativa para facturación, bajas, privacidad y recuperación. Publicar horarios y plazos solo tras confirmarlos. |

### Ficha de decisiones para completar en privado

Partir de la ficha v3 privada y de las respuestas ya registradas en su guía.
Mantener el nombre, domicilio exacto, RFC y documentación de identidad en el
archivo privado del propietario. Compartir por PR solo decisiones, campos
pendientes y referencias de aprobación. Esta guía no leyó ni generó la ficha.

| Grupo | Dato disponible | Confirmar o completar |
| --- | --- | --- |
| Fiscal y CFDI | Persona física prevista en México. Precio objetivo inclusivo aprobado. La preparación v3 dejó abierta la clasificación SaaS. | Validar actividad y régimen aplicables, tratamiento fiscal, importe final, emisión de CFDI, responsable y flujo de correcciones con asesoría fiscal. Referenciar la identidad existente sin volver a copiarla. |
| Domicilio e identidad pública | Se propuso el domicilio habitual y una persona que puede comprobar correspondencia. La ficha v3 se revisó en privado. | Confirmar que la información sigue vigente y es adecuada y autorizada para publicación Live, o aprobar una alternativa real. Verificar datos públicos y contacto requerido por Stripe. |
| Soporte y privacidad | El propietario confirmó `contacto.aldante@gmail.com` para soporte y privacidad durante v3 y comprobó el buzón. | Confirmar continuidad y responsables de atención. Definir autenticación, seguimiento y prueba de respuesta ARCO, limitación y cambios del aviso. Aprobar horarios o plazos solo si se pueden cumplir. |
| Retención y operación | Existe separación entre archivo de actividades, copias, historial técnico y evidencia financiera. | Aprobar plazos por categoría, custodia, proveedor, registros fiscales, borrado y excepciones. Designar operador de alertas, bajas, reembolsos y disputas. Validar proveedor de avisos, prueba aceptable de entrega y plazos jurídicos. |

### Contrato técnico de la siguiente PR integrada

1. **Conectar un runtime cerrado y aislado.** Usar proyecto, catálogo,
   credenciales, secretos, colecciones y eventos Live separados. Validar
   identidad y catálogo contra lecturas autenticadas. Exigir Auth y App Check
   en el acceso de usuario, admisión explícita y límites.
2. **Autenticar cada transición.** `operationAllowed` comprueba integridad.
   El ejecutor debe autenticar al aprobador, verificar rol, origen y vigencia
   de cada autorización con registro auditable, vincularla a una acción y al
   estado leído, y consumirla de modo transaccional con protección contra
   replay. Comparar las huellas de configuración, evidencias y release
   realmente verificados. Para cierre, habilitar una ruta independiente que
   siga disponible cuando venza una apertura o fallen los prerrequisitos.
3. **Procesar únicamente eventos verificados.** Antes de efectos en Live,
   verificar firma sobre el cuerpo original, tolerancia temporal, procedencia
   y modo/cuenta Stripe. Comprobar la relación Customer/UID en el almacén
   interno, sin aceptar UID ni catálogo aportados por el navegador. Leer estado
   canónico y verificar el período afectado antes de cambiar derechos.
   Guardar recibos, hash del cuerpo, operaciones y avisos bajo ámbito de cuenta
   en transacciones. Reconciliar duplicados, datos desordenados y pérdida de
   acuse sin reintentos de escritura a ciegas.
4. **Acreditar avisos y detener cobros.** Programar por fecha civil y
   persistir bajo revisión esperada antes del envío. Verificar autenticidad
   del proveedor de correo y correlacionar mensaje, aviso e intento. Guardar
   por separado recepción y entrega acreditada. Una entrega fuera de orden
   puede acreditarse si es posterior al inicio del intento y anterior o igual
   a la recepción. Nunca retroceder un estado por un acuse tardío. Diseñar una
   barrera preventiva que impida que Stripe cobre si no hay evidencia suficiente
   a tiempo, con lectura canónica posterior, margen antes de facturación y
   alerta si el bloqueo queda incierto. Probar carreras con factura y cobro,
   errores del proveedor y recuperación. No levantar la barrera en automático.
5. **Cerrar el ciclo y probarlo.** Implementar cancelación de renovación,
   terminación inmediata, reembolsos parciales y totales y disputas con
   confirmación y efectos auditablemente distintos. Garantizar conservación
   de datos, apagado de Checkout/admisiones, reconciliación de pendientes y
   parada efectiva de nuevos cobros. Antes de abrir, exigir aceptación
   independiente del circuito Live y de las cinco versiones legales exactas.

La selección de un mecanismo Stripe verificable para impedir renovaciones,
el proveedor con evidencia autenticada de entrega y la fuente de
autorizaciones válidas son dependencias concretas del ejecutor. Las decisiones
legales y fiscales pendientes bloquean la apertura comercial. El adaptador,
la persistencia y las pruebas sintéticas pueden desarrollarse con defaults
cerrados mientras se revisan.
