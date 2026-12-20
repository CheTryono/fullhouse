# Continuidad · integración financiera v3

Rama `feat/commercial-integrated-fin-v3`, base main9b07684 (PR65).
Estado provisional: **no listo para desplegar**. Ninguna operación real autorizada.

Implementado: selección v3 explícita con contenido/protocolo/adopción/publicación
independientes, candidato cerrado sin reloj ni cuentas, comprobación de Hosting y
consentimiento separado de despliegue. Demo RAM reutiliza los cinco textos v3.
Protocolo manual propuesto, pendiente de aprobación humana y contraste jurídico.

Codex: 47/47 pruebas focalizadas Node24, cero fallos. Compilación inicial de demo
v3 correcta. Pendientes: integración financiera funcional representativa, navegador,
Node22, regresiones afectadas y guía agrupada final. No acceder a ficha real ni
`dist-legal-review-04`. Fixtures técnicos solo en carpetas temporales.

Siguiente acción: completar prueba integrada de dos cuentas con Auth/App Check
simulados, webhook firmado con SDK Stripe y almacenamiento/candidatos durables.
No abrir PR hasta completar el candidato funcional y sus comprobaciones.
