# Aldante · protocolo manual propuesto para FIN-1/FIN-2

Versión `fin-privacy-v1`. **Pendiente de aceptación del propietario.** Solo dos
cuentas sintéticas nuevas, contenido inventado y Stripe Sandbox, sin dinero real.
No habilita clientes externos, publicación o borrado. El diseño legal ya está cerrado.

## Recepción y registro privado

Recibir en contacto.aldante@gmail.com, indicando Privacidad y el derecho solicitado.
No pedir contraseñas, tokens, enlaces de acción, tarjetas, respaldos o identificaciones
por correo ordinario. Acusar recepción manualmente sin confirmar todavía identidad
o ejecución. No resolver una petición únicamente porque conoce una dirección de correo.

Registro fuera de Git, en un archivo privado con acceso solo del propietario:
referencia opaca, cuenta sintética o referencia mínima, derecho/alcance, recepción,
estado de identidad, representante si aplica, responsable de atención, plazo calculado,
actuaciones, respuesta/motivo, notificación y fecha de cierre. No copiar contenido de
actividades/fotografías ni documentos de identidad al registro. Guardar justificantes
solo si son necesarios, separados, con acceso y conservación revisados.

Estados manuales: recibida → identidad/alcance por aclarar → en revisión → respuesta
comunicada → ejecución autorizada si procede → resultado comprobado → cerrada.
No marcar ejecución por enviar un correo o por aceptar la solicitud.

## Titular o representante

Para el titular: partir de una sesión autenticada y verificada de su cuenta; comprobar
UID/proyecto y solicitar reautenticación reciente para operaciones sensibles cuando
la función existente lo exija. Coordinar por el buzón la referencia mínima de petición,
sin trasladar códigos/tokens. Una sesión o un email solos no autorizan revelar cualquier
dato o ejecutar un borrado. Si falta sesión, acordar una alternativa segura y proporcional
antes de entregar información; no inventar un flujo de identidad inexistente.

Para un representante: revisar identidad y facultades por una vía privada segura,
sin aceptar una simple afirmación por email. Criterios/documentos proporcionales,
canal de recepción y custodia deben ser aprobados por el propietario. Si no puede
acreditarse la representación, comunicar la información faltante y los motivos;
no entregar datos de FIN-1 a FIN-2 ni de cuentas históricas.

## Capacidades reales y actuación propuesta

| Petición | Capacidad existente y límite que debe comunicarse |
| --- | --- |
| Acceso/exportación | Planner conectado: revisión confirmada, JSON/HTML offline/respaldo v1 y archivos históricos disponibles por tramos. No presentar candidatos como confirmados ni una revisión como archivo total. Entregar por vía privada al titular verificado; comprobar alcance/UID e integridad de lo exportado |
| Rectificación | El titular edita datos actuales desde Planner con guardado confirmado. Historial protegido PR19 no se reescribe: preservar registro y preparar anotación/copia futura si corresponde. Cambios de identidad/correo no tienen un flujo comercial implementado; revisar por separado, sin editar registros directamente como atajo |
| Cancelación/eliminación | Hay solicitud con Auth reciente, exportación local y mantenimiento reanudable de datos por UID. `account-erasure.cjs` está fijado a E: **no sirve como comando para FIN**. El ejecutor general tiene guardas de cuentas sintéticas; requiere manifiesto propio y autorización física posterior, no ejecución desde un email |
| Oposición o limitación | Se puede recibir y evaluar manualmente, pausar acceso/escrituras mediante controles existentes con consentimiento operativo y conservar/exportar lo necesario. No existen un panel general de preferencias de tratamiento, prohibición automática de proveedores o borrado selectivo legal por finalidad. No prometerlos ni usar pausa como prueba de cumplimiento de una oposición |
| Revocación | Revisar fundamento, alcance, efectos y obligaciones de conservación. No tratarla como borrado retroactivo automático, devolución o cancelación de renovación |

Antes de una eliminación: separar almacenamiento de usuario, copias locales de otros
dispositivos y registros financieros. El inventario actual de borrado no elimina
`billingAccounts`, `billingCustomers`, operaciones ni recibos webhook; tampoco cancela
Stripe. No borrar Auth dejando renovaciones o vínculos sin resolución. Política de
conservación financiera y procedimiento de baja comercial pendientes, sin inventar
un plazo universal. Para el ensayo se conservan las cuentas hasta autorización posterior.
Las pruebas mínimas/tombstones, soft-delete y copias del proveedor no acreditan
destrucción física absoluta. No retirar la última copia sin consentimiento propio.

## Plazos, respuesta y seguimiento

Referencia legal que debe contrastarse al aprobar el protocolo: LFPDPPP, regla
de respuesta ARCO de 20 días y ejecución procedente en 15 días después de comunicar
la respuesta, con posible ampliación única de igual duración justificada conforme
al régimen aplicable. **No se presenta como plazo verificado independientemente
en esta entrega ni como política ya aprobada.** Confirmar artículos, cómputo de días
hábiles, festivos, aclaraciones y suspensión de plazos con el texto vigente y reglamento
aplicable; no suponer días naturales ni alterar fechas para obtener un plazo nuevo.

El propietario debe aprobar esa ficha de plazos antes de atender solicitudes reales.
Registrar recepción original, vencimiento y base de cálculo, revisar pendientes cada
día hábil y escalar antes del vencimiento. Un fallo técnico no permite dar por cumplida
la solicitud. No aplicar automáticamente el plazo ARCO a todas las otras peticiones.

Respuesta manual: referencia y alcance, acreditación revisada, decisión por cada derecho,
forma/fecha de ejecución o motivos específicos de no procedencia total/parcial y vías
de seguimiento/revisión que correspondan. No inventar negativas: contrastar falta de
acreditación, datos no localizados, afectación de terceros, impedimento legal o conservación
obligatoria con sus reglas aplicables. Distinguir aclaración pendiente de rechazo definitivo;
conservar constancia de comunicación y resolver la ejecución con comprobación posterior.

## Aviso de privacidad y cambios

Conservar versión, cinco HTML exactos, hash, datos públicos y aprobación de contenido.
Para un cambio material: describir qué cambia, alcance/finalidades afectadas, revisar
si requiere consentimiento adicional, aprobar una versión nueva y comunicar por el canal
que acepte el propietario (propuesta: Mi cuenta más aviso al buzón de ensayo). Comprobar
entrega/consulta cuando corresponda; publicar un archivo no demuestra notificación.
No reinterpretar consentimientos previos como v3 ni aprobar nuevos términos por silencio.

## Aprobaciones y evidencia pendientes

El propietario debe aceptar responsable de atención/custodia, vía segura de identidad y
representación, cómputo legal de plazos, medios/respuestas, registro mínimo y conservación,
comunicación de cambios y límites de ejecución. La aprobación técnica del protocolo
vincula su versión/hash para estas dos cuentas; no es dictamen jurídico o autorización de
publicación, borrado o cobro. No se crea una aprobación en nombre del propietario.

Capacidades contrastadas con `remote-client/planner-workspace.ts`, `local-erasure.ts`,
`lifecycle/erase-batches.cjs`, `scripts/lifecycle-maintenance.cjs` y controles financieros.
La integración sintética verifica acceso/exportación, rectificación actual confirmada,
aislamiento, pausas y conservación. No acredita representación humana, respuestas ARCO
reales, entrega de correo, borrado de FIN o plazos legales transcurridos.

Fuentes oficiales de referencia: https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf
y reforma LFPC76Bis comunicada por el propietario. La consulta de Codex en esta entrega
no obtuvo los PDF: `URLError`, túnel HTTP403. No se sustituye por una supuesta verificación.
Antes de cobros reales siguen abiertos avisos con al menos cinco días naturales según la
fuente comunicada, cancelación inmediata frente al fin del período pagado, fiscalidad,
Stripe live, custodia financiera y atención a terceros. No forzar reloj para probarlos.
