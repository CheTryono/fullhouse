# Evidencia histórica pública, sin credenciales

`closed-1e930e8a/` conserva el lock/manifiestos del código cerrado desplegado como
`remotev1-00005-wag`. El lock contiene websocket-driver0.8.0 vulnerable y se retiene
**solo para verificar bytes/procedencia histórica**; nunca instalarlo ni volver a
desplegarlo. No contiene datos, UID, tokens o respaldos de usuarios. No es el lock
operativo de `remote/`, que contiene el parche nuevo.

`historical-closed-release.cjs` recomputa el SHA original, exige cada archivo y
configuración exactos y no devuelve comandos de despliegue. Un cambio histórico
incompatible se bloquea; no se reescriben hashes para simular equivalencia.
La candidata cerrada corregida y su aprobación están documentadas en
[la revisión comercial](../docs/COMMERCIAL_DEPENDENCY_REVIEW.md).

El propietario confirmó después el código corregido ad46e174…ffbe15 como
`remotev1-00006-pex`, base inicial del ensayo Premium. Al cerrar ese ensayo
confirmó el mismo código como **`remotev1-00008-mex`**, identidad cerrada
observada al concluir PR45, con rollback/observación 7/7. Las identidades completas y sus
límites están en la [guía Premium](../docs/COMMERCIAL_PREMIUM_ACCEPTANCE.md).
`approvedClosedRelease()` y las precondiciones conservan00006 y el lock corregido;
no se cambian aquí. La entrega posterior issue46 adoptó 00008, conservando foto
persistida, grant revocado y uso acumulado sin borrar ni resetear datos/cuotas.
El proveedor `closedRelease()` anterior permanece solo como evidencia
histórica; sus rutas de rollback retiradas no se reactivan. No cambiar este
snapshot ni confundirlo con el destino operativo de reversión de Premium.

Issue46 incorpora `private-beta-release.cjs` como proveedor operativo separado desde
00008, con los mismos bytes cerrados corregidos y preflight estricto. Los proveedores
y snapshots históricos no cambian. [Contrato y verificaciones](../docs/COMMERCIAL_PRIVATE_BETA.md).

El propietario confirmó después el cierre observado vigente PR47 como
**`remotev1-00010-nav`**, mismo código ad46e174, rollback/inspección 7/7.
La guía beta conserva su identidad completa y límites. El código continúa fijado
en 00008/00006; la próxima entrega deberá adoptar 00010 sin reiniciar datos,
reservas, cuotas o recibos. Este registro documental no modifica esos proveedores
ni los snapshots, y no repite inspecciones o pruebas.
