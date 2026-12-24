# FIN-02 · renovación programada con Stripe Endive

El propietario confirmó el pago Sandbox de 99 MXN, Premium en FIN-1, aislamiento
de FIN-2, factura, webhooks y cancelación desde Portal. El evento
`customer.subscription.updated` devolvió HTTP 200 y `received:true`. En el
objeto reportado, la suscripción seguía activa, con billing flexible,
`cancel_at_period_end:false` y `cancel_at` igual al fin del ítem. `canceled_at`
registraba la solicitud y `ended_at` seguía vacío.

El webhook usa el evento firmado para resolver el cliente y vuelve a leer el
inventario canónico. «Comprobar pago y plan» usa `reconcile` y la misma política.
El adaptador ya transformaba `cancel_at` a milisegundos y la política ya lo
usaba para limitar el acceso. Sin embargo, guardaba el indicador de renovación
a partir de `cancel_at_period_end` únicamente. El panel lee ese indicador del
estado del servidor. Por eso la reconciliación repetía el diagnóstico erróneo
aunque hubiese una fecha de cancelación acreditada.

Se conserva el campo v1 `cancelAtPeriodEnd` como indicador efectivo de
renovación cancelada para el panel ya publicado. Ahora reconoce una fecha
`cancel_at` válida o el indicador de fin de período. El acceso sigue acotado
por factura, período de Stripe y cancelación efectiva. Al desaparecer ambos
indicadores en la lectura canónica, se suprime la cancelación programada. Una
suscripción terminal conserva historial. Al vencer el acceso pagado, el panel
muestra finalización y deja de anunciar una próxima renovación. La política
ignora `canceled_at` aislado como indicador de agenda. Los recibos duplicados
conservan su idempotencia y los eventos atrasados proyectan el inventario actual.

## Aceptación autorizada después del merge

La corrección cambia los bytes de ambas Functions. Reutilizar Hosting,
`remoteV1`, cuentas, cliente Stripe, versión de cada secreto y configuración
original. Conservar los planes anteriores. Para desplegar la corrección,
preparar **otro candidato** del mismo FIN-02 desde el commit integrado, con
las aprobaciones técnicas de fuentes y exactamente el contenido legal original.
Usar el [bloque de preparación y despliegue de ambas Functions](COMMERCIAL_FIN02_CHECKOUT_ENDIVE.md#secuencia-operativa-preparada-para-fin-02).
En ese bloque, la referencia histórica es el plan Endive que se está
sustituyendo. Exigir `sameTrial:true`, aprobar sus hashes y cerrar los
controles financieros antes de actualizar. Aprobar y confirmar **7/7 por
Function** en los dos despliegues. Saltar los pasos de retiro de Checkout de esa
guía. El pago y sus recibos ya existen.

Verificar que la ventana original aún está vigente. Para FIN-02 rige el límite
más temprano entre el plan y el 24 de diciembre de 2026 a las 16:24 de Ciudad de
México. Si venció, detener los despliegues de ensayo y la reapertura. Las lecturas
y el cierre mantienen su vía autorizada. Haría falta una autorización operativa
nueva para reconciliar fuera de esa ventana.

1. Desde el checkout del plan corregido, con el helper `fin_action` de la guía,
   usar `fin_action inspect-controls` y preparar el comando `open-management`
   con el estado actual. Tras su autorización propia, ejecutar:

   ```bash
   FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_MANAGE_OK" \
     fin_action open-management --command "$FIN_MANAGE"
   ```

   Confirmar gestión y webhook abiertos y Checkout cerrado. Esta prueba solo
   necesita gestión.
2. En el mismo Hosting de FIN-02, entrar con FIN-1 y pulsar **Mi cuenta →
   Comprobar pago y plan**. Este paso solicita una nueva lectura de la relación
   existente y actualiza el estado canónico del servidor. Esperar Premium,
   **Renovación cancelada** y **Finaliza el** con la fecha del período pagado.
   No debe aparecer **Renovación prevista**. Cotejar que la factura, el cargo y
   la suscripción en Sandbox siguen siendo los del ensayo original. En FIN-2,
   confirmar Gratis y ausencia de datos financieros de FIN-1.
3. Si el resultado es incierto, guardar la evidencia y consultar el estado
   canónico. No reenviar el webhook ni usar Checkout. La reactivación y el
   vencimiento ya se cubren en las pruebas locales, sin tocar esta suscripción.
4. Consultar el estado administrativo, aprobar el comando nuevo de `close` y
   comprobar finanzas y ambos accesos cerrados. Conservar la evidencia del
   ensayo y seguir el cierre operativo con sus autorizaciones independientes.
