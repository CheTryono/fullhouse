# Fullhouse · suscripciones simuladas

## ZIP de revisión: estabilidad y reapertura

[Descargar Fullhouse-Subscriptions-v1.zip](Fullhouse-Subscriptions-v1.zip)
· [SHA-256](Fullhouse-Subscriptions-v1.zip.sha256)
· [Investigación de seguridad y estabilidad](../../docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md)

**SHA-256:** `7a9535c65917150cfb2db41c661604a5a5a66d16212c9f45e6be94009606b072`.
368359 bytes,20 archivos, con `serve.cjs`, lanzador Windows y LEEME.

**El ZIP anterior de594dad0 (huella22026c80…5300) fue señalado por Defender y
queda retirado de la aceptación. No ejecutarlo, restaurarlo ni añadir excepciones.**
La investigación estática de Codex comprobó correspondencia con las fuentes;
no incluyó un análisis antivirus ni confirmó un falso positivo. El archivo nuevo incorpora correcciones
funcionales; no se alteró para eludir detecciones. Ante cualquier alerta nueva,
detenerse y conservar el registro, sin desactivar protecciones.

El propietario aceptó funcionalmente esta simulación **14/15** en Windows/Chrome
sobre8f2341c. La bienvenida opcional sigue sin comprobar; la administración
cuando ya se está en Gratis queda para revisar, sin impedir gestiones legítimas.
Las fases previas17/17 con observaciones y5/14 con bloqueos permanecen históricas.
No se le atribuyen verificaciones técnicas no comunicadas.

Seguimiento de seguridad **comunicado por el propietario**: amenaza retirada de
permitidas, protección en tiempo real activa, antivirus actualizado y examen
completo sin amenazas pendientes. VirusTotal≈60 motores/0 detecciones comunicado,
no verificado por Codex. Examen sin conexión omitido; clasificación Microsoft
pendiente. No es un certificado de falso positivo o de ausencia absoluta de malware.
Este cierre no modifica ni reconstruye el ZIP.

En Windows, una vez revisada la descarga sin permitir alertas:

1. Exportar el trabajo del servidor anterior antes de detenerlo: sus datos son
   RAM. No borrar datos del navegador ni copias anteriores.
2. Conservar el ZIP y verificar su huella en PowerShell:

   ```powershell
   Get-FileHash .\Fullhouse-Subscriptions-v1.zip -Algorithm SHA256
   ```

3. Extraer **todo** en una carpeta nueva y abrir **Iniciar Fullhouse.cmd**, con
   Node22/24 instalado. Alternativa: PowerShell en la carpeta con `serve.cjs`:

   ```powershell
   node .\serve.cjs
   ```

4. Abrir `http://127.0.0.1:5173`. Mantener la consola abierta; Ctrl+C detiene.
   Usar `a@example.test` y contraseña inventada. No registrarse ni verificar
   correo: es automático y no se envía nada. No usar credenciales reales.
5. El [recorrido de referencia](../../docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md#recorrido-local-de-referencia-sin-solicitud-de-repetición)
   se conserva sin solicitar repetir la aceptación ya comunicada.
   Premium debe conservar su nombre durante consultas; un fallo marca el último
   plan como antiguo y no concede permisos. Las esperas técnicas se recuperan,
   sin repetir pagos o cancelaciones. El guardado confirmado es independiente.

Si el servidor fue reiniciado y falta la base del candidato: exportar paquete y
originales. **Usar versión del servidor** exige consentimiento y archiva toda la
secuencia anterior; no importa ni borra automáticamente las copias. Puede abrir
un espacio vacío del servidor nuevo, sin declarar que el candidato esté vacío.

Informes seguros separan errores de consultas, almacén y copias; no incluyen UID,
correo, contenido o tokens. La demo necesita un servidor local: no es nube ni
Stripe Sandbox. Usar perfiles descartables y datos ficticios; el reloj financiero
2030 es compartido, los límites técnicos usan tiempo real transcurrido. El ZIP no
requiere npm, Python o Internet después de descargar. No crear excepciones antivirus.

## Capturas del diseño conservado

- [Mi cuenta ·1440px ·Medianoche completo](account-desktop.png)
- [Mi cuenta ·390px](account-mobile.png)
- [Mi cuenta ·Aurora, superficies neutras](account-neutral.png)
- [Contratación ·escritorio](checkout-desktop.png) · [móvil](checkout-mobile.png)
- [Administración ·escritorio](portal-desktop.png) · [móvil](portal-mobile.png)

Capturas de la revisión visual anterior, Chromium156/Linux. Matriz de cinco
paletas y dos superficies,1440/390, además de permisos y recuperación real contra
el servidor local. Sin Firebase o Stripe remoto. No son capturas de Windows/Chrome
ni teléfono físico. La aceptación Windows/Chrome14/15 del propietario está
registrada aparte; no convierte las capturas en evidencia de su equipo.

## Evidencia histórica conservada

- ZIP22026c80…5300 de594dad0: retirado por la alerta comunicada. No ejecutar.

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
