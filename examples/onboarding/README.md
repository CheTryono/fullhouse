# Fullhouse · primera experiencia comercial (demostración)

Datos, cuentas, notas e imágenes completamente sintéticos. Sin Firebase real,
credenciales válidas, importaciones o cambios al Planner público.

Con el repositorio y dependencias existentes, Node24:

```sh
npm run build:onboarding -- --out /tmp/fullhouse-onboarding-review
node scripts/serve-commercial-onboarding.cjs /tmp/fullhouse-onboarding-review
```

Abrir **http://127.0.0.1:5173**. Elegir carpeta nueva si la anterior existe.
La distribución ZIP incorpora `serve.cjs`: basta ejecutar `node serve.cjs` dentro
de la carpeta descomprimida, con Node22 o24; sin npm ni Internet. Ctrl+C detiene.
No se puede usar el acceso simulado fuera de loopback. No publicar el laboratorio.

Usar un correo inventado `@example.test` y una contraseña sin valor real.
«Controles de demostración» permite representar fallos y correo confirmado.
La demostración vive en memoria: **recargar pierde sus cambios ficticios**.
Las cuentas reales continúan usando los mecanismos existentes; no se sustituye
Firebase por este simulador ni se conecta el simulador a sus espacios.

| Vista | Escritorio | Ventana móvil |
| --- | --- | --- |
| Presentación | [1440](landing-1440.png) | [390](landing-390.png) |
| Registro | [Ver](register-1440.png) | [Ver](register-390.png) |
| Verificación | [Ver](verification-1440.png) | [Ver](verification-390.png) |
| Bienvenida | [Ver](welcome-1440.png) | [Ver](welcome-390.png) |
| Recuperación | [Ver](reset-1440.png) | [Ver](reset-390.png) |
| Enlace inválido | [Ver](invalid-link-1440.png) | [Ver](invalid-link-390.png) |

Las tres vistas de correo de la distribución están en `emails/`: HTML autónomos,
sin scripts, enlaces reales o envío. La plantilla visual es una previsualización,
no una promesa de que Firebase permita copiarla íntegramente.

Capturas de Chromium de escritorio, incluido viewport móvil; sin dispositivos
físicos. [Aceptación breve, resultados y configuración futura](../../docs/COMMERCIAL_ONBOARDING.md).
