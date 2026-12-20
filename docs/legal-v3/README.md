# Aldante · revisión de los cinco documentos legales v3

**Borradores para revisión humana. No aprobados, no publicados, sin vigencia
comercial.** Versión propuesta: `sandbox-terms-v3`. Base: PR60 fusionada en
`e0b9881a51208f7bdcacd1de3c4144bde67798fe`. No hay fecha de entrada en vigor.

Estos archivos desarrollan los cinco textos v2 y la propuesta del
[bloque A](../COMMERCIAL_FINANCIAL_BLOCK_A.md). No están conectados al generador,
al constructor de Hosting o a Checkout. Leerlos o fusionar esta propuesta no
activa v3 ni aprueba una publicación. V2 conserva íntegramente su contenido,
versión, hashes y evidencias.

## Decisiones recibidas y límites

El propietario comunicó estas decisiones; Codex no verificó su situación fiscal,
domicilio o buzón mediante consultas externas:

- Responsable previsto: persona física en México. No se incluye su inscripción
  fiscal personal en los borradores. La clasificación de Aldante/SaaS y sus
  obligaciones comerciales y fiscales siguen pendientes de revisión.
- Domicilio propuesto: residencia habitual, con una persona de confianza que puede
  comprobar correspondencia. Esto no acredita autorización, suficiencia jurídica
  o aptitud fiscal. Antes de hacerlo público, revisar recepción, privacidad y la
  decisión informada del propietario; no sustituirlo por una dirección ficticia.
- Soporte y privacidad: **contacto.aldante@gmail.com**. Envío, recepción y
  recuperación del buzón comprobados por el propietario; acepta utilizarlo.
  No es un ensayo de entrega de Codex ni se configura el remitente de Firebase.
- Solo FIN-1/FIN-2 nuevas, contenidos sintéticos y Stripe Sandbox, sin dinero real.
  No se crean aquí las cuentas ni comienza la ventana de 48 horas.
- Oferta prevista Premium: **$99 MXN mensuales**. En el ensayo es un importe de
  prueba inclusivo, no una declaración sobre impuestos o comprobantes comerciales.

El nombre legal y domicilio exactos **no se solicitan por Git o chat ni se incluyen
en esta PR**. Los marcadores visibles son deliberados y no permiten publicar.
No hay nuevas decisiones de retención, reembolso, cancelación o capacidad en estos textos.

## Lectura y decisión por documento

Abrir los enlaces siguientes en GitHub o en un lector Markdown. Revisar todo el
texto, incluidos los apartados de cuestiones abiertas; no basta aprobar un resumen.

| Documento | Qué debe revisar el propietario | Qué falta para considerarlo publicable |
| --- | --- | --- |
| [1. Términos y condiciones](terms.md) | Alcance de prueba, cuenta, guardado, precio, uso responsable y declaración fiscal propuesta | Identidad/domicilio privados, texto fiscal y aceptación expresa de estas condiciones |
| [2. Aviso de privacidad](privacy.md) | Datos/finalidades, proveedores, derechos, contacto y límites reales de conservación | Identidad/domicilio, inventario de proveedores/transferencias, procedimientos y plazos aplicables revisados |
| [3. Suscripción y cancelación](subscriptions.md) | Precio, consentimiento, renovación, avisos y efectos de cancelar/reactivar | Texto aprobado para Sandbox; entrega de avisos y diferencia de cancelación inmediata resueltas antes de live |
| [4. Reembolsos](refunds.md) | Revisión por factura/período, ausencia de dinero real y conservación de datos | Procedimiento aprobado para el ensayo; derechos, plazos y comprobantes comerciales revisados antes de live |
| [5. Ayuda y soporte](support.md) | Buzón compartido, atención manual, recuperación y gestión financiera | Compromisos de atención que pueda cumplir, sin prometer horarios o plazos no decididos |

### Evaluación comunicada por el propietario

| Documento | Evaluación del borrador y ajuste solicitado |
| --- | --- |
| Términos | Conforme con el alcance técnico del ensayo; solicita omitir la inscripción fiscal personal. Ajustado, conservando Sandbox sin dinero real y obligaciones comerciales pendientes. |
| Privacidad | Conservar estructura y precisar requisitos y procedimientos pendientes del artículo 15, especialmente ARCO, limitación de uso/divulgación y comunicación de cambios. Matriz incorporada, sin declarar cumplimiento. |
| Suscripción y cancelación | Conforme como borrador de ensayo; entrega efectiva de avisos y diferencia entre cancelación inmediata y fin del período pagado siguen pendientes. |
| Reembolsos | Conforme como borrador de ensayo; condiciones, plazos y derechos para cobros reales siguen pendientes. Se omite también la referencia fiscal personal. |
| Ayuda y soporte | Conforme como borrador de ensayo; atención manual y buzón confirmado conservados, sin horarios o plazos adicionales no aprobados. |

Esta evaluación procede del mensaje del propietario, separada de las pruebas
automatizadas anteriores. No constituye aprobación jurídica de los cinco documentos,
autorización de publicación o consentimiento financiero. Los ajustes se presentan
para revisión y merge documental, sin dar por aceptados requisitos aún abiertos.

## Separación entre ensayo y cobros reales

**Antes del ensayo autorizado:** aprobar los cinco textos y completar los datos
públicos reales por el flujo privado; integrar una versión v3 revisada conservando
v2; revisar los cinco HTML exactos y aprobar su hash. La identidad y enlaces
Stripe/Firebase y el ensayo integrado siguen la guía existente, con autorización
independiente de cada operación. No se ejecuta esa secuencia aquí.

**Antes de dinero real o clientes externos:** resolver clasificación fiscal SaaS,
obligaciones y comprobantes con asesoría; identidad/soporte verificable, teléfono y
datos que efectivamente exija Stripe México; privacidad, proveedores/transferencias,
custodia, derechos y plazos aplicables; cancelación accesible/inmediata y efectos
económicos; aviso de renovación con al menos cinco días naturales de anticipación
según la fuente comunicada y entrega probada. La meta interna de siete días y un
evento de Stripe no demuestran recepción. No basta cambiar el texto para cumplir.
La comercialización posterior se prevé para adultos en México, sin autorizarla aquí.

La política de Portal `at_period_end` conserva el período pagado y no prueba por
sí sola el mecanismo de cancelación inmediata de la norma. Deben distinguirse
solicitud, fin de renovaciones, cese del servicio y reembolsos. No se modifica la
lógica ni se declara esa diferencia resuelta.

## Datos privados, aprobación y continuidad

1. Comunicar las observaciones por documento sin nombre legal, dirección, RFC,
   identificaciones o datos bancarios en Git o chat.
2. Completar después la identidad y domicilio autorizados en la ficha privada,
   siguiendo la [barrera de publicación](../COMMERCIAL_LEGAL_PUBLICATION.md).
   No incluir KYC o datos bancarios allí. La ficha es privada, pero esos datos
   aparecerían en el HTML público: revisar esa decisión antes de publicar.
3. Tras revisar los textos, implementar v3 preservando v2 y probar el paso de
   versión. No basta cambiar `VERSION` o reutilizar aprobaciones. Revisar luego
   datos y cinco HTML exactos, sin reloj FIN, y aprobar manualmente su hash completo.
   Cualquier cambio exige otra revisión/aprobación; no equivale a permiso de deploy.
4. Solo tras lo anterior y autorizaciones propias: retomar el
   [procedimiento financiero A/B/C](../COMMERCIAL_FINANCIAL_STAGING.md).
   No generar ahora configuración FIN, fechas, UUID, planes o cuentas.

PR60 sigue bloqueando la publicación y revisión ejecutable de v3 inactiva. No hay
que eludirla para leer los Markdown. Recibos, consentimientos y planes históricos
conservan sus versiones. `remotev1-00014-vog` y controles cerrados no cambian.

## Fuentes y alcance jurídico

Se conserva la [atribución de PR60](../COMMERCIAL_LEGAL_PUBLICATION.md#fuentes-comunicadas-por-el-propietario-y-límites-de-acceso):
el propietario consultó LFPC 76 Bis VIII/IX, LFPDPPP artículo 15 y Stripe México.
Codex obtuvo HTTP 403 en los intentos anteriores, sin contenido; no los repite ni
afirma verificación independiente. No es asesoría ni aprobación jurídica/fiscal.
No se inventan plazos ARCO o de conservación. Textos, avisos, autorización de datos
y obligaciones para vender siguen teniendo su propia revisión y aceptación.

## Comprobaciones locales de esta propuesta

En el commit inicial `4add41ec79b9cbfb793e776ad9fe371546d8d065`, Codex ejecutó
los mismos **20/20 casos en Node 24.22.1 y 20/20 en Node 22.23.5**,
sin fallos, omisiones o TODO en la selección. Cubren preservación de v2, campos
rechazados, aprobación exacta y bloqueo previo a generar Hosting. No son una
aceptación jurídica, del buzón, del contenido por el propietario o del ensayo real.

```sh
node --test tests/legal-publication.test.cjs tests/financial-experience.test.cjs
```

No hay cambios de código que requieran reconstruir clientes o artefactos. No se
repiten compilaciones de producto, emuladores, navegadores, suites generales o
ensayos remotos. Esta revisión posterior comprueba solo diff y enlaces afectados,
sin repetir pruebas técnicas de componentes intactos. Los seis TODO históricos
y BUG05 no se declaran resueltos.
