# Fullhouse · primera experiencia comercial (demostración)

Datos, cuentas, notas e imágenes completamente sintéticos. Sin Firebase real,
credenciales válidas, importaciones o cambios al Planner público.

[Descargar ZIP de revisión](Fullhouse-Onboarding-PR53.zip) — contiene solo recursos
públicos y ejemplos ficticios, sin configuración Firebase ni credenciales.
Extraer antes de ejecutar; el servidor escucha únicamente en127.0.0.1.

SHA-256 del ZIP: `cd7a455bbda2de6ae93e4efd07c89149a945a7691842fbb95055a42f4877054d`.

Con el repositorio y dependencias existentes, Node24:

```sh
npm run build:onboarding -- --out /tmp/fullhouse-onboarding-review
node scripts/serve-commercial-onboarding.cjs /tmp/fullhouse-onboarding-review
```

Abrir **http://127.0.0.1:5173**. Elegir carpeta nueva si la anterior existe.
La distribución ZIP incorpora `serve.cjs`, `Iniciar Fullhouse.cmd` y `LEEME.txt`.
En Windows: **Extraer todo**, entrar en la carpeta y abrir **Iniciar Fullhouse.cmd**,
con Node22 o24 instalado. Mantener la consola abierta y abrir la dirección anterior.
Alternativa en PowerShell, desde esa carpeta: **`node .\serve.cjs`**.
Sin npm ni Internet. Ctrl+C detiene. El lanzador nuevo espera aceptación en Windows;
el propietario ya aceptó funcionalmente la versión anterior500a0b0 con Node22.14.0.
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
| Guía integrada | [Ver](welcome-1440.png) | [Ver](welcome-390.png) |
| Planner con guía minimizada | [Ver](planner-1440.png) | [Ver](planner-390.png) |
| Ayuda contextual con formulario | [Ver](context-help-1440.png) | [Ver](context-help-390.png) |
| Recuperación | [Ver](reset-1440.png) | [Ver](reset-390.png) |
| Enlace inválido | [Ver](invalid-link-1440.png) | [Ver](invalid-link-390.png) |

Las tres vistas de correo de la distribución están en `emails/`: HTML autónomos,
sin scripts, enlaces reales o envío. La plantilla visual es una previsualización,
no una promesa de que Firebase permita copiarla íntegramente.

Capturas de Chromium de escritorio, incluido viewport móvil; sin dispositivos
físicos. [Aceptación breve, resultados y configuración futura](../../docs/COMMERCIAL_ONBOARDING.md).

Escritorios adicionales: [1280](welcome-1280.png) · [1920](welcome-1920.png).
Planner principal, guía lateral y botones estables; en móvil la guía se minimiza
al abrir un formulario y puede reabrirse. La confirmación queda accesible. Los `?`
reutilizan el panel sin duplicar tutoriales. La paleta del Planner sigue siendo
independiente de la presentación comercial.

Codex verificó las cuatro anchuras, cinco paletas, errores de enlace y cierre
protegido con datos sintéticos. Aceptación visual de esta revisión pendiente.
