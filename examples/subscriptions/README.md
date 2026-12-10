# Fullhouse · suscripción simulada

## ZIP corregido para nueva aceptación de PR55

[Descargar Fullhouse-Subscriptions-v1.zip](Fullhouse-Subscriptions-v1.zip)
· [Archivo SHA-256](Fullhouse-Subscriptions-v1.zip.sha256)

SHA-256: `8a5ddfa9fd3e04fe519814e273954252840de75f7c1b0a3ae6402ab54f3751d4`.
357202 bytes,20 archivos. El ZIP anterior con huella67980817… queda como evidencia
histórica del bloqueo; no usarlo para la nueva aceptación.

Extraer todo en una carpeta nueva. Con Node22/24 instalado, ejecutar **Iniciar
Fullhouse.cmd** o, desde PowerShell, `node .\serve.cjs`. Abrir
`http://127.0.0.1:5173` y pulsar el botón de acceso con `a@example.test` y una clave
inventada. No hay que registrarse ni verificar un correo: es automático, sin envíos.
Mantener el servidor abierto. Exportar trabajo anterior antes de detenerlo: los
datos del servidor simulado son RAM. No borrar datos del sitio ni copias anteriores.

Opcional en PowerShell: `Get-FileHash .\Fullhouse-Subscriptions-v1.zip -Algorithm SHA256`.
Si no carga, usar Reintentar apertura o Descargar diagnóstico de acceso; no enviar
contraseñas ni respaldos. El diagnóstico no incluye UID, correo o contenido.

## Capturas de la corrección

- [Acceso y Mi cuenta ·1920px](access-desktop.png)
- [Acceso y Mi cuenta ·390px](access-mobile.png)

Chromium156/Linux sobre el ZIP entregado, con rutas relativas de Windows simuladas.
No son capturas de Chrome/Windows físico: esa aceptación del propietario sigue pendiente.

## Capturas sintéticas anteriores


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
