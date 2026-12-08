# Fullhouse · demostración de primera experiencia comercial (PR53)

Solo datos/cuentas ficticios, sin SDK o Firebase real, credenciales, importación de
fullhouse-v01 o cambios a sus datos. [Descargar ZIP](Fullhouse-Onboarding-PR53.zip).

En Windows, con Node22 o24 instalado:

1. Descargar, elegir **Extraer todo** y entrar en la carpeta.
2. Abrir **Iniciar Fullhouse.cmd**, mantener la consola abierta y visitar
   **http://127.0.0.1:5173/**. Alternativa desde PowerShell: `node .\serve.cjs`.
3. Usar direcciones inventadas @example.test y claves sin valor real. Los controles
   de demostración permiten simular correo confirmado y fallos. Una vez dentro
   están en **Mi cuenta**, junto al acceso y recuperación.
4. Ctrl+C detiene. No necesita npm ni Internet ni doble clic en index.html.
   Recargar pierde datos/preferencias de la demo: viven en RAM, no en Firebase.

El propietario aprobó el lanzador de7945104 (sin cambios en esta distribución) y
10/14 comprobaciones de esa revisión. Su tercera aceptación, sobre722aeaa, fue14/18;
se conserva separada de las pruebas de Codex. Sobre `03b4dc6666a4c78f5dcc23aa835ed70a100f4a39`,
el propietario informa **8/15 aprobadas** y acepta avanzar hacia la comercialización
aplazando las mejoras visuales. Los casos restantes no están declarados aprobados.
Sigue pendiente la desaparición momentánea de «Metas con dirección» al desplazarse
rápido. [Diseño y funcionalidades aplazados](../../docs/COMMERCIAL_ONBOARDING.md#diseño-y-funcionalidades-pendientes-aplazados-por-el-propietario).

El ZIP y las capturas de03b4dc6 se conservan sin reconstruir en este cierre documental.

| Vista | Escritorio | Ventana móvil |
| --- | --- | --- |
| Presentación | [1440](landing-1440.png) | [390](landing-390.png) |
| Registro | [1440](register-1440.png) | [390](register-390.png) |
| Verificación | [1440](verification-1440.png) | [390](verification-390.png) |
| Primera bienvenida central | [1440](first-welcome-1440.png) | [390](first-welcome-390.png) |
| Mi cuenta | [1440](account-1440.png) | [390](account-390.png) |
| Planner y guía flotante | [1440](welcome-1440.png) | [390](welcome-390.png) |
| Planner con guía minimizada | [1440](planner-1440.png) | [390](planner-390.png) |
| Ayuda y formulario | [1920](context-help-1920.png) | [390](context-help-390.png) |
| Recuperación de contraseña | [1440](reset-1440.png) | [390](reset-390.png) |
| Enlace agotado | [1440](invalid-link-1440.png) | [390](invalid-link-390.png) |

Otros anchos de guía: [1280](welcome-1280.png) · [1920](welcome-1920.png).
Primera bienvenida: [1280](first-welcome-1280.png) · [1920](first-welcome-1920.png).
Cuenta: [1280](account-1280.png) · [1920](account-1920.png).
La guía no reserva espacio; destaca controles reales. Navega a la sección y permite
al usuario crear por sí mismo. La guía tiene nueve áreas independientes. Si la ayuda específica no cabe junto al
formulario, se presenta en un diálogo con Volver al formulario; Escape no cierra
el editor. La guía general puede minimizarse para dejar libres los controles.
Los ? reutilizan el contenido de ayuda existente.

SHA-256 del ZIP: `31871e06a8787f3c5b6e45ef51ba01734e2efc987990dd0599602ccbac6ce81d`.19 archivos públicos/sintéticos; contenido leído
de nuevo y comparado con la distribución. El lanzador coincide byte a byte con el aceptado.

## Cinco paletas, dos modalidades desde Ajustes

| Paleta | Fondos y paneles con paleta | Superficies neutras |
| --- | --- | --- |
| Aurora | [Ver](theme-aurora-full.png) | [Ver](theme-aurora-neutral.png) |
| Océano | [Ver](theme-ocean-full.png) | [Ver](theme-ocean-neutral.png) |
| Atardecer | [Ver](theme-sunset-full.png) | [Ver](theme-sunset-neutral.png) |
| Bosque | [Ver](theme-forest-full.png) | [Ver](theme-forest-neutral.png) |
| Medianoche | [Ver](theme-midnight-full.png) | [Ver](theme-midnight-neutral.png) |

El fondo principal y los paneles se comprueban mediante colores calculados y
píxeles realmente capturados, además de los atributos de apariencia. Las cuatro
paletas claras tienen superficies distinguibles; neutro conserva sus acentos.
La apariencia de la cuenta proviene del Planner. Antes de entrar, el selector
comercial solo cambia la presentación. Las preferencias no se comparten entre cuentas.
Las capturas son estáticas: el movimiento de tarjetas, decoración y progreso ficticio
se observa ejecutando la demo, con movimiento reducido desactivado en el sistema.

Los tres modelos de correo están en emails/ y se pueden abrir directamente.
No se envían mensajes ni se promete copiar todo ese diseño a Firebase. Las vistas
sin cambios siguen aceptadas por el propietario; están dentro del ZIP, en emails/.

Construcción reproducible, Node24 y dependencias existentes; elegir carpeta nueva:

```sh
npm run build:onboarding -- --out /tmp/fullhouse-onboarding-review
node scripts/serve-commercial-onboarding.cjs /tmp/fullhouse-onboarding-review
```

Codex comprobó Chromium en1280/1440/1920/390 y las diez combinaciones; no fueron
pruebas en teléfonos físicos, Firefox o WebKit. [Aceptación breve y límites](../../docs/COMMERCIAL_ONBOARDING.md).
