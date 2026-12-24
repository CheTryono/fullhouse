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
