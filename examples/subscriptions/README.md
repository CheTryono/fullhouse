# Fullhouse · suscripción simulada

Capturas sintéticas de Chromium. No hubo Stripe/Firebase remoto ni cobros.
La fecha2030 corresponde al reloj ficticio del servidor local.

- [Premium · escritorio1440](premium-desktop.png)
- [Premium · móvil390](premium-mobile.png)
- [Período terminado · escritorio](ended-desktop.png)

[Guía de demostración, Windows y aceptación](../../docs/COMMERCIAL_SUBSCRIPTIONS.md).
Generar distribución en carpeta nueva: `npm run build:billing-demo -- --out dist-subscriptions-review`.
Incluye `serve.cjs`, `Iniciar Fullhouse.cmd`, LEEME y recursos locales. No requiere
npm ni conexión después de descargar y extraer. Mantener el servidor abierto;
exportar pendientes antes de detenerlo, pues su almacenamiento servidor es RAM.
