# Aldante · resultados de documentos públicos de Staging

Base mainac64bee, PR66 fusionada. Rama `feat/commercial-public-staging-legal-v3`.
No se accedió a ficha, carpetas o aprobaciones privadas reales. Los positivos usan
identificadores técnicos en carpetas temporales; no son aprobaciones del propietario.

## Evidencia comunicada por el propietario antes de esta entrega

Protocolo fin-privacy-v1 aceptado y validado; aprobación exacta de cinco documentos
privados comprobada, candidato financiero cerrado generado/verificado y Hosting
generado con18/18 archivos verificados localmente. Las cinco páginas contenían
avisos privados. No despliegue, cuentas FIN o ventana48h. Se conserva esa evidencia
como ejecución del propietario, sin ampliarla a estos nuevos HTML o a servicios reales.

## Ejecuciones de Codex

| Comprobación | Resultado |
| --- | --- |
| Node24.22.1 |53/53, cero fallos/cancelaciones/omisiones/TODO en la selección |
| Node22.23.5 |Los mismos53/53, no106 pruebas distintas |
| Chromium Linux |126 comprobaciones, cinco HTML y navegación entre documentos, índices/secciones/identidad, presentación pública y ausencia de bloques privados;1280×900 y390×844. Cero solicitudes externas y errores JS |
| Compilación |Candidato Node22 y Hosting cerrado generados por el recorrido sintético; verificación local de todo el inventario, cinco HTML y configuración exclusiva de Hosting, sin red |
| Compatibilidad |Diff sin cambios en v2/CSS/generador privado/fuentes privadas, backend, Auth/App Check, contratos financieros, datos/reglas, dependencias/locks/configuración activa o Pages. Hash histórico v2 comprobado por las pruebas |

Los53 incluyen cinco pruebas nuevas, tres recorridos de integración actualizados
para exigir edición pública y45 de compatibilidad legal/presentación financiera.
No suite general, auditorías históricas, ensayo financiero/Chromium de pagos o
emuladores: esos contratos y backend no se modifican. BUG05 y seis TODO globales
siguen pendientes; no se ejecutaron ni se presentan resueltos.

Las pruebas detectaron una expectativa incorrecta del arnés nuevo sobre una frase
fiscal que debe conservarse. Se corrigió la expectativa; no se retiró la advertencia
fiscal ni se relajó la validación. Los resultados finales anteriores no tienen fallos.

## Recorrido y rechazos comprobados

- Revisión privada técnica existente, preparación pública separada, procedencia/hash
  privados ligados a datos/versión, cinco fuentes completas nuevas y material/hash
distintos. No se alteran entradas o revisiones privadas anteriores.
- Aprobación pública sintética nueva: versión/presentación/proyecto/propósito/hash
  exactos. La privada no sirve, ni copiando un hash o añadiendo `approved:true`.
- Adopción técnica pública versión2 y publicación versión2 separadas. Rechaza
  autorizaciones antiguas, hashes/versiones/procedencia/HTML modificados y extras.
- Candidato financiero cerrado sin fecha/UUID/cuentas/secretos; Hosting con HTML
  idénticos a la revisión pública aprobada. Verificación local también por CLI;
  manifiestos/recibos privados y datos en bruto no se copian al sitio.
- Sustituir una página pública por HTML privado se rechaza; eliminar un banner no
  basta porque se cotejan todos los bytes. No se permite sobrescribir revisiones
  existentes o usar enlaces simbólicos para cruzarlas.
- El runner conserva consentimiento independiente de despliegue y hash completo;
  regresión de publicación con ejecutor/fetch ficticios, nunca Firebase CLI real.
- CSP restrictiva, contenido escapado, cinco documentos sin script, formularios,
  recursos remotos o notas internas. Nombre/domicilio una sola vez y al final;
  privacidad conserva el correo localizable. No se cambió el diseño/CSS aceptado.

## Reproducción focalizada

Con dependencias existentes, ejecutar la misma selección en Node22 y Node24:

```sh
node --test tests/legal-staging-v3.test.cjs tests/financial-v3-integration.test.cjs tests/financial-legal-v3.test.cjs tests/legal-v3.test.cjs tests/legal-publication.test.cjs tests/financial-experience.test.cjs
```

En Node24 y Chromium ya disponible:

```sh
node tests/browser/legal-staging-v3.cjs
```

El navegador recibe páginas técnicas desde RAM, con red deshabilitada. No acredita
apertura directa file://, Windows, recepción de correo o un despliegue. No requiere
instalar dependencias nuevas ni cambiar credenciales/configuración Firebase.

## Pendientes y siguiente acción

Propietario: revisar los cinco textos públicos completos, confirmar su fidelidad al
protocolo aceptado y aprobar sus HTML exactos; no es la aprobación privada anterior.
Después generar nuevas autorizaciones técnicas/publicación y candidatos con los
comandos de [la guía](COMMERCIAL_STAGING_PUBLIC_LEGAL.md), tras integrar el commit final.
No regenerar la revisión privada si su cotejo sigue vigente ni sobrescribir evidencias.

Contenido nuevo no equivale a dictamen jurídico o aceptación integrada FIN. Mantener
abiertos los límites de privacidad/proveedores, avisos/renovación/cancelación inmediata,
fiscalidad/custodia, atención a terceros, soporte/costes, tooling/UX/BUG05/seis TODO.
El protocolo no cambia ni se exige reabrir su diseño. No se consultó legislación
externa de nuevo; la limitación previa403 de Codex no se presenta como verificación.
Sin despliegues, cuentas FIN,48h, IAM, Stripe/Firebase, pagos o apertura de servicios.
Observación cerrada histórica00014-vog y datos protegidos intactos.
