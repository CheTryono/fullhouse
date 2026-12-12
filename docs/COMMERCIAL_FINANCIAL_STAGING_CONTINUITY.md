# Continuidad · candidato financiero de Staging

Estado provisional recuperado desde la rama `feat/commercial-financial-staging-v1`,
base `d8ff752784472fabc9b37de471aaceb93b83cfdb` (PR56 fusionada).
**No está listo para desplegarse ni autoriza operaciones remotas.**

## Componentes conservados

- Tres nombres de secretos separados; proveedor webhook sin creación de Customers,
  Checkout o Portal. Propuesta IAM, runtime y manifiestos actualizados.
- Preparador/runner de variantes trial/cerrada, inspección focalizada y controles
  financieros CAS/idempotentes; admisión de datos independiente FIN-1/FIN-2.
- Mi cuenta con puerto financiero, consentimiento vinculado a condiciones,
  comandos durables por cuenta y recuperación del mismo ID.
- Cinco páginas comerciales en borrador y demostración local sin servicios reales.

## Evidencia local conservada (Codex, no propietario)

- `/tmp/fullhouse-financial-focused24.log`: 53/53 aprobados en Node24.22.1;
  incluye 14 casos nuevos más 39 del área Stripe afectada. No sumar14 nuevamente.
- `/tmp/fullhouse-financial-new-tests.log`: 14/14 en una ejecución anterior.
- `/tmp/fullhouse-financial-startup.log`: 4/4 en Node22.23.5. Una validación de
  catálogo se añadió después; falta comprobar el arranque final afectado.
- `/tmp/fullhouse-financial-browser.log`: ejecución incompleta; llegó a pago,
  recuperación del ID y Portal en1440px, pero falló al localizar Condiciones tras
  contratar. No acredita aprobación integral ni móvil.
- Emuladores: intento detenido antes de ejecutar los casos por descarga de
  Firestore v1.22.0 bloqueada (CONNECT HTTP403). No aprobado; no eludir la red.
- TypeScript comercial/cliente remoto aprobado en la ejecución anterior.

Los registros temporales son evidencia de esta máquina, no artefactos públicos.
No hay pruebas autenticadas nuevas de Stripe/Firebase ni aceptación real.

## Siguiente acción

Corregir accesibilidad de los enlaces legales del panel Premium, terminar
Chromium1440/390, pruebas finales Node22 y regresión general; documentar el
procedimiento agrupado y permisos, generar demo local y actualizar PR en borrador.
Para los emuladores en Cloud Shell: Node24.22.1 y
`npm run test:financial-staging:emulator` (proyecto demo-fullhouse-remote únicamente).

Todos los defaults continúan cerrados. No se alteraron cuentas históricas,
credenciales, IAM, datos, dependencias o locks. `remotev1-00014-vog` se conserva
como observación histórica; no hay inspección nueva. La recuperación no ejecuta
borrados, deploys, activaciones, cobros o merge. Consultar el último commit
publicado en la rama para identificar el checkpoint de recuperación.
