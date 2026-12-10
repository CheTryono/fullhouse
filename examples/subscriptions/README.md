# Fullhouse · suscripciones simuladas

## ZIP actual: permisos y presentación

[Descargar Fullhouse-Subscriptions-v1.zip](Fullhouse-Subscriptions-v1.zip)
· [Archivo SHA-256](Fullhouse-Subscriptions-v1.zip.sha256)

**SHA-256:** `22026c80592296ae14462b56f85277d1dd951ec699b3bba28852690e528f5300`.
365295 bytes,20 archivos. Incluye `serve.cjs`, lanzador Windows y LEEME.

El propietario accedió en Windows y comunicó17/17 favorables sobre e8d8dea, con
observaciones y permisos obsoletos del Planner. **No es aceptación final.** Este
ZIP nuevo corrige ese fallo y añade recuperación explícita; requiere nueva revisión.

1. Exportar trabajo del servidor anterior antes de detenerlo. No borrar datos del
   navegador ni copias anteriores. El servidor de la demo conserva datos en RAM.
2. Descargar y **extraer todo** en una carpeta nueva; no abrirlo dentro del ZIP.
3. Con Node22/24 instalado, ejecutar **Iniciar Fullhouse.cmd**. Alternativa: abrir
   PowerShell en la carpeta que contiene `serve.cjs` y ejecutar `node .\serve.cjs`.
4. Abrir `http://127.0.0.1:5173`. Mantener la consola abierta; Ctrl+C detiene.
5. Entrar con `a@example.test` y una clave inventada. No registrarse antes: la
   verificación es automática y no se envía correo. No usar credenciales reales.
6. En el Planner, **Mi cuenta → Suscripciones → Obtener Premium**. La ventana nueva
   es una simulación, sin tarjetas o dinero. El ensayo plegable permite renovar,
   reembolsar o terminar el período y probar la bienvenida sin cambiar preferencias.

Comprobar el ZIP en PowerShell antes de extraer:

```powershell
Get-FileHash .\Fullhouse-Subscriptions-v1.zip -Algorithm SHA256
```

Al terminar Premium, Mi cuenta y nuevas fotos deben cambiar sin recargar. Las
fotos anteriores se conservan. Esperar confirmación de servidor, sin confundirla
con una foto visible o una copia local. **Guardado y recuperación** permite
exportar originales/secuencia y preparar, con consentimiento, una copia nueva
para texto y fotos confirmadas; nunca modifica el candidato rechazado.
[Recorrido breve y resultados](../../docs/COMMERCIAL_SUBSCRIPTIONS.md).

Si no carga, usar **Reintentar apertura** o **Descargar diagnóstico de acceso**;
no borrar datos para forzar el inicio. Los informes seguros no contienen UID,
correo, contenido o tokens. El servidor reiniciado no importa/reconcilia
pendientes automáticamente. Usar únicamente perfiles descartables y datos nuevos
ficticios. El reloj2030 es compartido entre sus cuentas simuladas.

## Capturas de esta entrega

- [Mi cuenta ·1440px ·Medianoche completo](account-desktop.png)
- [Mi cuenta ·390px](account-mobile.png)
- [Mi cuenta ·Aurora, superficies neutras](account-neutral.png)
- [Contratación ·escritorio](checkout-desktop.png) · [móvil](checkout-mobile.png)
- [Administración ·escritorio](portal-desktop.png) · [móvil](portal-mobile.png)

Chromium156/Linux sobre el ZIP exacto entregado. Matriz comprobada de cinco
paletas y dos superficies,1440/390, además de permisos y recuperación real contra
el servidor local. Sin Firebase o Stripe remoto. No son capturas de Windows/Chrome
ni teléfono físico; esa aceptación nueva permanece pendiente del propietario.

## Evidencia histórica conservada

- ZIP67980817…: bloqueo por rutas de Windows, antes de e8d8dea.
- ZIP8a5ddfa9… (357202 bytes): acceso Windows corregido y17/17 favorables del
  propietario, pero caché de fotos obsoleto; no usar para esta nueva aceptación.
- [Acceso Windows simulado ·1920px](access-desktop.png) y [390px](access-mobile.png).
- [Premium anterior ·escritorio](premium-desktop.png), [móvil](premium-mobile.png),
  [fin de período anterior](ended-desktop.png): aspecto previo, no capturas nuevas.

Recrear solo para desarrollo, en una carpeta nueva:
`npm run build:billing-demo -- --out dist-subscriptions-review`.
La distribución final no requiere npm, Python ni conexión después de descargar.
Ningún pago, despliegue, admisión o cambio de infraestructura se ejecuta aquí.
