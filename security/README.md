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
