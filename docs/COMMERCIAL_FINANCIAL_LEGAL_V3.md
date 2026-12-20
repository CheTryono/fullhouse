# Aldante · documentos v3 y candidato financiero protegido

Base: PR64 fusionada en `185b7f708d671dfefb78dd380abf006f8307a637`.
El propietario considera satisfactoria la presentación de los cinco documentos;
**fase de diseño cerrada**. No comunica una aprobación jurídica, de publicación,
admisión o consentimiento financiero. No se vuelven a redactar o diseñar los textos.

## Qué está preparado y qué permanece cerrado

- `commercial/financial-legal-v3.cjs` reutiliza ficha, generador, aprobación manual
  y verificación de los cinco HTML. No reconstruye un sistema de contratos.
- `financial-staging-plan.cjs` tiene una opción interna `legalSelection` para la
  selección futura. Está **deshabilitada** antes de leer datos privados, validar
  configuración FIN o escribir un artefacto/plan. Sin esa opción, conserva v2.
- La selección v3, cuando se autorice en otra revisión, exigirá que la ficha actual,
  versión, hash esperado, aprobación manual, cinco archivos y configuración del
  candidato coincidan exactamente. Ni `approved:true` ni la conformidad visual bastan.
- El constructor Hosting y la barrera PR60 no se abren. Los defaults financieros,
  el generador/CSS v2, consentimientos, recibos y contratos anteriores no cambian.
- Los cinco Markdown entran en el inventario de fuentes de futuros planes. Cambian
  las huellas de futuros candidatos financieros, nunca se recalculan o sobrescriben
  planes/releases históricos. **No se genera ninguno en esta entrega.**
- El generador solo expone internamente su material ya calculado; no cambia los
  cinco HTML o sus hashes de revisión. Una carpeta que corresponda a PR64 puede
  reutilizarse para el cotejo exacto; una anterior o modificada deberá regenerarse.

## Diagnóstico inmediato: sin archivos privados

Desde la raíz del repositorio, con Node 22 o 24:

```sh
node scripts/check-financial-legal-readiness.cjs
```

Lee solo fuentes/configuraciones públicas. No busca siquiera si existen fichas
locales; no crea archivos, reloj, UUID, cuentas, planes o conexiones. No imprime
identidades, rutas privadas, credenciales o hashes privados. Estado inicial esperado:

| Requisito | Estado y alcance |
| --- | --- |
| `visual-design` | `owner-accepted`: presentación cerrada, sin efecto jurídico o financiero |
| `reviewed-texts` | `prepared`: cinco borradores disponibles, no certificado legal |
| `historical-v2` | `preserved`: versión y hash histórico del borrador v2 comprobados |
| `private-data`, `exact-content-approval`, `five-htmls` | `not-inspected`: desconocidos, no se declaran ausentes ni completos |
| `v3-candidate-route` | `disabled`: necesita autorización y revisión independientes |
| `hosting-publication` | `blocked`: barrera existente, sin abrir el constructor |
| `financial-defaults` | `closed`: cliente/backend/deploy/montaje/admisiones predeterminados cerrados |

`canPrepareFIN`, `publicationAuthorized`, `financialConsentAccepted`, `writes` y
`network` permanecen en false. Un código de salida 0 significa que se produjo el
diagnóstico, **no que se pueda preparar FIN**. Consultar `checks` y `finBlockers`.

## Cotejo privado opcional del propietario

No ejecutado por Codex con la ficha real. Reutilizar la
[guía privada](COMMERCIAL_LEGAL_PUBLICATION.md#procedimiento-privado-del-propietario):
comprobar ficha completa, cinco HTML de la versión correcta y, solo tras revisarlos,
escribir una aprobación manual por el hash exacto. No crear esa aprobación a partir
de la mera conformidad visual ni sobrescribir evidencias anteriores.

Para cotejarlos con el futuro ámbito FIN, guardar privadamente una selección en
`billing/legal-candidate-selection.local.json` (ignorada por Git, permiso 600 o
ACL privada). Es una referencia sin fechas/cuentas/secretos, **no configuración FIN**.
El ejemplo tiene el hash vacío deliberadamente inválido; completarlo solo con el
hash de la revisión privada exacta, sin enviarlo al chat o a la PR:

```json
{
  "format": "aldante-financial-legal-selection",
  "version": 1,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "publicDataFile": "billing/legal-public-data.local.json",
  "reviewDirectory": "dist-legal-review-PRIVACIDAD",
  "approvalFile": "billing/legal-publication-approval.local.json",
  "expectedReviewHash": ""
}
```

Ajustar las rutas a los archivos privados conservados, sin copiar su contenido a Git.
Usar un archivo nuevo si ya existe una selección/aprobación que deba preservarse.

```sh
node scripts/check-financial-legal-readiness.cjs --selection billing/legal-candidate-selection.local.json
```

Solo esta opción explícita lee la ficha actual, revisión y aprobación. Se comprueba
primero la ficha/textos, después el hash y aprobación, y finalmente los cinco archivos.
`verified-locally` es coincidencia técnica; no prueba identidad, autor de la aprobación
o cumplimiento. Una etapa no superada deja las posteriores sin inspeccionar.
No se muestran valores, hashes, rutas o mensajes de excepción privados en el informe.
Incluso si las tres verificaciones coinciden, **FIN y publicación siguen bloqueados**.

## Decisiones operativas pendientes, sin rehacer el diseño

La lista es una revisión pendiente, no nuevos procedimientos aprobados o mecanismos
implementados. No exige construir un portal ARCO para las dos cuentas sintéticas:
el propietario debe definir y revisar la atención manual realmente disponible.

| Antes de | Decisión/evidencia pendiente |
| --- | --- |
| Revisar apertura Sandbox | Identidad/domicilio públicos y alcance de privacidad: datos/finalidades, proveedores/transferencias, conservación y límites de copias. La ficha válida no los aprueba jurídicamente |
| Revisar apertura Sandbox | ARCO: quién atiende el buzón, solicitud/representación, vía segura y proporcional de identidad, seguimiento, respuesta y plazos aplicables contrastados. No solicitar identificaciones por un canal público |
| Revisar apertura Sandbox | Limitación de uso/divulgación: opciones que existen, alcance/restricciones, recepción, registro y respuesta. No prometer un interruptor o acción automatizada inexistentes |
| Revisar apertura Sandbox | Cambios del aviso: dónde se consulta cada versión, cómo se comunican cambios y consentimientos necesarios. Subir archivos no demuestra entrega |
| Cobros reales | Aviso de renovación: cálculo y entrega con al menos cinco días naturales según la fuente comunicada; objetivo interno siete. Ni Dashboard ni `invoice.upcoming` prueban recepción. No forzar fechas para simularlo en 48 horas |
| Cobros reales | Cancelación inmediata frente a `at_period_end`: distinguir solicitud, fin de renovaciones, fin del servicio y efectos económicos. No se cambia la lógica financiera ni se declara equivalencia |

Las dos últimas cuestiones siguen en el contrato del ensayo como limitaciones;
no se presentan como resueltas por una prueba Sandbox sin dinero real. Fiscalidad,
Stripe live, requisitos de clientes externos y demás obligaciones siguen pendientes.
Se conserva la atribución de fuentes al propietario y el HTTP 403 anterior de Codex,
sin consultas nuevas ni certificación jurídica.

## Secuencia corta del propietario

1. Ejecutar el diagnóstico sin argumentos ahora. Diseño cerrado; no abrir otra
   iteración visual. La ficha sigue desconocida para Codex.
2. Completar/cotejar privadamente ficha y revisión PR64; aprobar solo sus datos y
   cinco HTML exactos cuando corresponda, conservar evidencias y ejecutar el cotejo
   opcional con la selección privada. No iniciar reloj o cuentas.
3. Resolver las cuatro decisiones operativas del ensayo de la tabla y comunicar
   su revisión sin datos personales ni secretos. Una casilla o aprobación de texto
   no hace que el diagnóstico declare cumplimiento operativo.
4. Autorizar separadamente la adopción técnica de v3 para FIN/Hosting en una revisión
   posterior. La constante de selección sigue cerrada; el archivo de selección no
   la cambia y no se debe modificar el generador histórico v2 para abrirla.
5. Solo con esa revisión y las autorizaciones operativas: retomar el
   [procedimiento A/B/C existente](COMMERCIAL_FINANCIAL_STAGING.md#procedimiento-único-del-propietario)
   para secretos/IAM/endpoints, publicación, ventana real, FIN-1/FIN-2 nuevas y ensayo
   integrado. No ejecutar sus comandos todavía ni reutilizar planes anteriores.

## Evidencia local y límites

Codex: **45/45 en Node 24.22.1 y 45/45 en Node 22.23.5**, mismos casos, cero fallos,
cancelaciones, omisiones o TODO en la selección. Diez casos nuevos de integración,
rechazo de versiones/aprobaciones/hashes antiguos, booleans insuficientes, v2 por
defecto, gate previo a leer/escribir, inventario y diagnóstico sin filtraciones.
Positivos con bytes/metadatos técnicos, sin inventar una identidad para validarla.
El cotejo positivo completo con la ficha y aprobación reales queda para el propietario.
Sin planes reales o simulados escritos por estos nuevos tests; sin navegador nuevo,
porque no hay cambios de HTML/CSS/textos. BUG05 y seis TODO históricos pendientes.
