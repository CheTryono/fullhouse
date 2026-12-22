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

Los cambios que este documento identificó se implementan en la rama del
siguiente ensayo y se describen al final. La preparación histórica de PR68
sigue disponible desde su propio checkout.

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

## Implementación de la siguiente ventana

La rama nueva adopta el cierre de datos `remotev1-00016-gap` comunicado por el
propietario. La base exige siete controles y coincide con la revisión, build,
digest, fingerprint y endpoint completos. La release cerrada sigue siendo
`ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
`00014-vog` conserva su identidad histórica. Una restauración futura puede generar
otra revisión y fingerprint aunque use los mismos bytes.

El relevo reutiliza la colección de recibos administrativos. Una sola
transacción crea el archivo del control anterior en
`billingTrialArchives/<trialId anterior>`, sustituye el control global por otro
cerrado, crea dos accesos cerrados y registra el recibo. Lee antes el control
y accesos antiguos, el ámbito nuevo, el estado de datos y los documentos
protegidos. El hash esperado liga esas lecturas. El operador verifica que las
cuentas nuevas se crearon dentro de la ventana, estén activas y tengan correo
verificado. Los dos UID antiguos deben estar entre los protegidos. Sus accesos,
recibos, relaciones y datos permanecen intactos. El archivo incluye el control
y los dos accesos previos. El ejecutor requiere permisos del operador para leer,
crear y actualizar los documentos indicados y consultar las dos cuentas Auth.
Revisar el alcance antes de autorizar el ensayo. No se añade un rol ni se
solicita permiso de borrado desde esta rama.

El ejecutor financiero reconstruye las expectativas del plan en memoria y
verifica los archivos guardados. El plan incluye la configuración canónica, el
commit y las huellas de fuentes que ligan el ejecutor actual. Los comandos de
despliegue y sus rutas se reconstruyen y cotejan íntegramente. Se compara el
inventario exacto y SHA-256 de los archivos, el entorno y el filtro de subida.
Se rechazan enlaces simbólicos en las rutas del candidato. El ejecutor operativo
usa los bytes de las rutas verificadas y vuelve a comprobar el candidato antes
de enviar un despliegue. Mantener esas rutas privadas y estables. La verificación
local del plan y el inicio del despliegue son operaciones separadas.

La PR68 sigue siendo el lector de los planes del ensayo anterior en su propio
checkout. Esta rama cambia fuentes protegidas y necesita un plan nuevo de ensayo
y otro de recuperación cerrada, ambos aprobados para este commit. La PR69 queda
como referencia histórica. Se reutiliza su enfoque de lectura separada de
recibos, transacción sin reintentos, protección de cuentas y reinspección 7/7 por
función antes de abrir. El flujo de datos mantiene sus propios planes y permisos.

Antes de aprobar el reloj, ensayar localmente y revisar la nueva base y el
cierre anterior. Con las dos cuentas nuevas ya autorizadas, presentes en la
configuración privada, preparar una sola vez desde el commit revisado. Usar
archivos privados con modo 600 y rutas nuevas. Los planes usan identificadores y
versiones numéricas, sin valores de secretos. Los pasos siguientes son
instrucciones para una ejecución futura bajo autorizaciones independientes.

```bash
nvm use 22.23.5
umask 077
read -r -p 'Configuración financiera privada nueva: ' FIN_CONFIG
read -r -p 'Selección pública v3 aprobada: ' FIN_SELECTION
read -r -p 'Carpeta privada nueva para este ensayo: ' FIN_DIR
mkdir -m 700 "$FIN_DIR"
FIN_OPS=scripts/financial-staging-ops.cjs
node "$FIN_OPS" --plan --config "$FIN_CONFIG" --selection "$FIN_SELECTION" --out "$FIN_DIR/trial"
node "$FIN_OPS" --plan --closed --config "$FIN_CONFIG" --selection "$FIN_SELECTION" --out "$FIN_DIR/closed"
FIN_TRIAL="$FIN_DIR/trial/plan.private.json"
FIN_CLOSED="$FIN_DIR/closed/plan.private.json"
for FIN_PLAN in "$FIN_TRIAL" "$FIN_CLOSED"; do
  node "$FIN_OPS" --verify-saved --saved-plan "$FIN_PLAN" --config "$FIN_CONFIG" --selection "$FIN_SELECTION"
done
```

Aprobar los dos conjuntos de hashes completos. Guardar los candidatos y sus
archivos legales asociados con el commit y sus rutas originales. Preparar
Hosting y datos según la guía existente con esas aprobaciones nuevas.
El comando de relevo privado tiene cinco campos: `action` con valor `handoff`,
`previousTrialId`, `previousUIDs` en el orden del plan anterior, `operationId`
nuevo y `expectedStateHash`. La primera lectura `inspect-handoff` acepta una
huella provisional de 64 ceros para obtener el estado. Confirmar `eligible:true`
y copiar la huella observada al comando definitivo. El comando definitivo
requiere una nueva aprobación del hash completo además del consentimiento para
`handoff`. Ejecutarlo antes de abrir datos o admitir las cuentas nuevas. Tras
el relevo, las dos cuentas y las cuatro banderas se mantienen cerradas.

Para cada ejecución o lectura, usar exclusivamente los valores de autorización
comunicados para esa acción. Este ejemplo sirve para `inspect-handoff`, `handoff`,
`open-management`, `open-checkout`, `pause`, `close` e `inspect-receipt`.
Conservar una copia privada de cada comando autorizado. Para las transiciones
ordinarias, el comando contiene `action`, `operationId` y `expectedStateHash`
obtenido de `inspect-controls` con la aprobación de lectura correspondiente.

```bash
read -r -p 'Acción que se aprobó: ' FIN_ACTION
read -r -p 'Hash completo del plan trial aprobado: ' FIN_PLAN_APPROVED
read -r -p 'Hash completo del comando aprobado: ' FIN_COMMAND_APPROVED
read -r -p 'Ruta del comando privado aprobado: ' FIN_COMMAND
env FULLHOUSE_AUTHORIZE_FINANCIAL="fullhouse-staging:$FIN_ACTION" \
  FULLHOUSE_APPROVED_FINANCIAL_PLAN="$FIN_PLAN_APPROVED" \
  FULLHOUSE_APPROVED_FINANCIAL_COMMAND="$FIN_COMMAND_APPROVED" \
  node "$FIN_OPS" "--$FIN_ACTION" --saved-plan "$FIN_TRIAL" \
  --config "$FIN_CONFIG" --selection "$FIN_SELECTION" --command "$FIN_COMMAND"
```

Para un acuse incierto, usar `inspect-receipt` con su autorización de lectura
y el mismo archivo y hash originales. `receiptConfirmed` acredita el recibo.
`currentMatchesReceipt` compara su resultado con los controles actuales. Si
falta el recibo, dejar la operación en revisión. Ambas aperturas exigen una
inspección nueva 7/7 por Function. Checkout exige además el ámbito sintético,
datos activos para escritura, admisiones cerradas y aprobación legal. Gestión
habilita también webhooks. Aprobar cierre independientemente y confirmar
ambos accesos y las cuatro banderas cerrados. La recuperación financiera usa
`FIN_CLOSED`, los hashes de ese plan y release, aprobación del destino de cada
función y `FULLHOUSE_AUTHORIZE_SECRET_MOUNTS=none`. Esa variante sigue
disponible después de vencer, bajo su autorización de despliegue. Verificar
ambas funciones y Hosting antes de retirar permisos y credenciales temporales.

Diagnóstico previo de solo lectura del operador: [permisos y requisitos](COMMERCIAL_FINANCIAL_OPERATOR_PREFLIGHT.md).
