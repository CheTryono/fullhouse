# Aldante · preparación del siguiente ensayo FIN-1/FIN-2

El propietario confirmó el cierre operativo. El ciclo de suscripción y pago
quedó pendiente. Los planes, recibos y aprobaciones del ensayo anterior se
conservan como evidencia histórica. [Registro del cierre](COMMERCIAL_FINANCIAL_INSPECTOR.md).

## Qué se resuelve con la PR68

El observador financiero acepta la cadena exacta `LOG_EXECUTION_ID="true"`
en las representaciones previstas de Functions y Run. La anotación JSON de
procedencia sigue vinculada al contenedor y build correctos, con su contexto
verificado. Los siete controles siguen siendo obligatorios. La corrección se
probó con ZIP, imagen, builds, secretos, identidades e IAM sintéticos. El
propietario confirmó después 7/7 para ambas funciones cerradas.

El CLI operativo prepara un plan antes de despachar la acción y `act()` vuelve
a comprobar su frescura. El commit, las fuentes y la ruta forman parte del
resultado. Usar ese CLI para inspeccionar una release guardada desde un checkout
corregido podía generar otros hashes o detenerse por una aprobación anterior.
El lector de PR68 resuelve ese caso leyendo el plan guardado por ruta explícita.
Valida el archivo y la release contra sus anclajes y usa los mismos siete
controles. Cada selección tiene su consentimiento de lectura. Después del
cierre, la selección correspondiente a ambas funciones es el plan cerrado.

Puede comprobarse la preparación sin red en un checkout de la PR68 revisada,
separado de `~/fullhouse`, con Node 22 y la ruta privada original:

```sh
read -r -p 'Ruta absoluta del plan cerrado conservado: ' ALDANTE_CLOSED_PLAN
node scripts/inspect-financial-staging-release.cjs --plan \
  --saved-plan "$ALDANTE_CLOSED_PLAN"
```

El resumen esperado incluye `PLAN_ONLY_NO_NETWORK`, ambas funciones y el hash
cerrado `fbbed741bce5d1fcb76f4e801bc570d6f1591ceb40dc1c2c1fa9badc7cd7812f`.
El resultado es local. La evidencia 7/7 anterior a la retirada de IAM ya está
registrada, así que no hace falta conceder acceso otra vez para repetirla.

## Qué recuperar de la PR69

La rama en borrador `49e445f2ea6fa61b0047adcde00763f3ef4b5aaa` fija el lector
`b5cf0113…c4775a`. La PR68 lo sustituyó por `135c54ea…8cd66`. Su validador de
fuentes rechaza ese cambio. Retocar únicamente el pin dejaría el administrador
ligado al plan del ensayo anterior y a su variante trial. La release cerrada
observada tampoco satisface las comprobaciones de apertura de aquel plan.

Para otra ventana conviene reutilizar la lectura de estado financiero, datos,
cuentas protegidas y recibo, y la transacción con estado esperado, lista acotada
de escrituras y un solo intento. Conservar el mismo ID y sobre cuando se pierde
el acuse. Separar el recibo histórico del estado actual. Mantener el cierre
disponible tras vencer, con autorización propia. La pausa solo detiene Checkout
y no sustituye el cierre. Gestión habilita también webhook y acceso financiero
para las dos cuentas de ensayo y requiere autorización que cubra ese efecto.

En la siguiente implementación, separar el cálculo de las expectativas de la
escritura de artefactos. Generar una vez los planes en un checkout revisado.
El ejecutor de una ventana nueva deberá cargar el plan, la configuración y el
artefacto guardados, cotejar hashes completos, commit/fuentes, configuración,
argumentos esperados y bytes del paquete y del entorno antes de obtener
credenciales. La validación de frescura puede volver a calcular las expectativas
en memoria. Ante diferencias debe detenerse con los originales intactos. No
transferir la lista cerrada de hashes históricos de la PR68 al ejecutor general
ni usar la inyección de dependencias como sustituto de esas comprobaciones.

## Requisitos antes de iniciar el reloj

1. **Actualizar la base de datos de Staging.** `financial-data-release.cjs`
   fija la identidad completa de `remotev1-00014-vog`. Adoptar en una revisión
   posterior la nueva identidad completa verificada, con revisión, build,
   digest, fingerprint y endpoint. El número de revisión por sí solo no basta.
   Preparar las pruebas de rollback y conservar la identidad histórica.
2. **Preparar un relevo de control financiero.** El inicializador actual exige
   un documento global ausente. `billingControl/sandbox` conserva el ensayo
   anterior aun cuando sus banderas estén cerradas. Preparar una transición
   propia que exija el estado esperado del control anterior, cuatro banderas
   y dos accesos antiguos cerrados y dos cuentas nuevas verificadas y disjuntas.
   Archivar el control anterior, preservar accesos antiguos deshabilitados,
   recibos, relaciones financieras y datos protegidos. Probar concurrencia,
   repetición del mismo recibo y pérdida del acuse antes de habilitarla. El
   cierre anterior no autoriza reemplazar el control ni borrar Firestore.
3. **Ensayar sin red.** Probar con datos sintéticos el relevo, la comprobación de
   planes sin escrituras, la inspección 7/7 de ambas variantes, y el camino
   de pago a cierre. Congelar el commit y dejar listo el registro privado de
   aprobaciones. Preparar las identidades/roles existentes y un inventario
   de lo que necesitará nuevas versiones de secretos. Las claves revocadas y
   las versiones deshabilitadas quedan como evidencia del cierre previo.

Los puntos 1 a 3 son trabajo previo al nuevo despliegue. La PR68 mantiene el
alcance de inspección y la PR69 permanece en borrador como referencia técnica.

## Recorrido agrupado para una ventana nueva

| Bloque | Operación y criterio antes de continuar |
| --- | --- |
| Preparación autorizada | Fijar un ID y una ventana nuevos antes de registrar dos cuentas sintéticas nuevas. Autorizar por separado el alta, el IAM temporal y las nuevas credenciales Sandbox. Conservar las cuentas del ensayo anterior como protegidas. Generar una vez los planes de datos, financiero de ensayo, financiero cerrado y Hosting. Registrar hashes, destinos y procedimiento de cierre antes de desplegar. |
| Despliegue con controles cerrados | Autorizar datos, cada destino financiero, sus montajes y Hosting por separado. Verificar `remoteV1` y ambas Functions 7/7. Verificar el Hosting por bytes. Confirmar cuentas y aislamiento con Auth/App Check, admisiones externas cerradas y cuentas protegidas intactas. |
| Gestión y pago | Autorizar gestión con webhook y los dos accesos. Verificar el receptor y el estado esperado. Reinspeccionar ambas Functions 7/7 y autorizar Checkout por separado con aprobación legal exacta y datos listos. Ejecutar un pago Sandbox exitoso en FIN-1, confirmar evento firmado, recibo idempotente y Premium desde servidor, y comprobar que FIN-2 conserva Free y sus propios datos. Probar Portal y el efecto de cancelar renovación respecto del período pagado. |
| Salida y recuperación | Pausar Checkout con autorización propia cuando corresponda. Si falta un acuse, consultar primero con el mismo ID, sobre y estado actual. No repetir automáticamente, sustituir el ID o deducir pago a partir de un redirect. Autorizar el cierre total independientemente y confirmar cuatro banderas y dos accesos cerrados. Conciliar Stripe Sandbox y registrar qué suscripciones/sesiones quedaron activas o fueron cerradas. Restaurar y verificar releases cerradas y Hosting antes de retirar IAM, deshabilitar versiones y revocar claves. |

Conservar los detalles de permisos, publicación legal y aceptación en la
[guía del ensayo financiero](COMMERCIAL_FINANCIAL_STAGING.md). Si vence la ventana,
las aperturas se detienen. La lectura, recuperación de recibos y cierre siguen
disponibles con su consentimiento. Cerrar los controles no cancela por sí solo
una suscripción en Stripe. Las operaciones del proveedor tienen su propio alcance.

Revisión local de Codex: 32/32 pruebas focalizadas del lector y contratos en la
PR68 y 15/15 del administrador en la PR69, en cada una de las versiones
Node 22.23.5 y 24.22.1. Se probó cada rama con sus fuentes propias y con datos
sintéticos. Estos resultados no acreditan compatibilidad entre ramas ni un ensayo
Sandbox nuevo.
