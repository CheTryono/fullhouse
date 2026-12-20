# Aldante · documentos públicos de Staging con aprobación nueva

Base main `ac64bee05fb904a0169d1c3ee05055111398b1d8`, PR66 fusionada.
Una rama/PR resuelve contenido, generador, aprobación y candidato cerrado completos.
**No despliegue ni apertura autorizados.** No se leen archivos privados del propietario
por Codex. Los datos que llegarían al público requieren aprobación consciente.

## Evidencia previa del propietario

El propietario comunicó: protocolo `fin-privacy-v1` aceptado y validado, aprobación
exacta de cinco documentos v3 comprobada, candidato financiero cerrado generado y
verificado, candidato Hosting generado y **18/18 archivos verificados localmente**.
Los documentos conservaban avisos de revisión privada. Sin despliegue, cuentas FIN
o ventana48h. No se atribuyen a Codex estas operaciones ni verificaciones privadas.
No se modifica el protocolo aceptado ni su hash; quedan como evidencia de PR66.

## Ediciones separadas y protección

| Edición | Tratamiento |
| --- | --- |
| V2 | Generador, textos, CSS, hashes, contratos/consentimientos históricos intactos |
| Revisión privada v3 | `legal-content-v3.cjs`, cinco fuentes y revisiones conservados byte a byte. No se normaliza la ficha. Su recibo sigue acreditando ese contenido y su procedencia, **no HTML público** |
| `staging-public-v1` | Generador explícito `legal-staging-v3.cjs` y cinco fuentes separadas; mismo CSS e interpretación segura de Markdown. Marcado solo para Staging/Sandbox; ninguna aprobación automática |

Se revisaron los cinco textos completos: [cambios y decisiones por documento](legal-staging-v3/README.md).
No se quita solo un banner. La edición pública conserva limitaciones necesarias,
actualiza datos/procedimiento que ya no están «por aportar/aprobar», y retira notas
internas de herramientas/revisión. El responsable no se sustituye por la marca.

La revisión pública liga proyecto, versión3, presentación, hash de revisión privada,
datos/material público y los cinco HTML exactos. Necesita **otro recibo manual**.
Hosting rechaza selecciones privadas versiones1/2, aunque sus aprobaciones sean
válidas. Añadir un atributo o quitar el banner a HTML privado no lo autoriza.
Selección versión3 requiere aprobación pública nueva, adopción técnica actual,
publicación por candidato/plan exacto y, posteriormente, otro consentimiento para
desplegar el artefacto Hosting. `approved:true` no suple ningún archivo.

## Secuencia del propietario después del merge autorizado

Trabajar desde el main/commit final revisado, árbol limpio, dependencias existentes.
No reenviar ficha, HTML, rutas privadas completas ni aprobaciones a la PR/chat.
Usar permiso600 (`umask 077` antes del editor), carpetas nuevas ignoradas y conservar
los archivos anteriores. No iniciar FIN, fechas, UUID o cuentas durante estos pasos.

### 1. Comprobar procedencia y preparar cinco HTML nuevos

Solo el propietario ejecuta con sus archivos existentes:

```sh
node scripts/legal-publication-review.cjs --verify-review dist-legal-review-04 --approval billing/legal-publication-approval.local.json
node scripts/legal-staging-review.cjs --prepare --selection billing/fin-v3-selection.local.json --out dist-legal-staging-review-01
```

La selección antigua versión2 sirve aquí como referencia a ficha, revisión privada
y recibo de contenido; **no se usa su autorización técnica antigua para publicar**.
La nueva carpeta contiene cinco `DOCUMENTO/index.html` y
`staging-review.private.json`; sigue siendo privada/ignorada, no es Hosting.
La herramienta no escribe aprobación, datos de cuenta, fechas o planes.

Abrir localmente terms/privacy/subscriptions/refunds/support. Revisar todos los
textos, identidad al final, contactos, limitaciones, índices/enlaces y alcance
Staging. Nunca publicar esta carpeta (su manifiesto es privado). No editar HTML
generados para aprobarlos: corregir fuentes en la PR y generar otra revisión si
fuera necesario. `reviewHash` identifica exactamente los cinco archivos nuevos.

### 2. Aprobar contenido público exacto

Solo tras la revisión humana explícita, crear manualmente un archivo nuevo
`billing/fin-v3-public-content-approval.local.json`. El ejemplo es **inválido**
hasta completar el hash exacto de la revisión pública; no el de revisión04:

```json
{
  "format": "aldante-staging-public-approval",
  "version": 1,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "presentation": "staging-public-v1",
  "purpose": "approve-staging-public-content-only",
  "approvedReviewHash": ""
}
```

```sh
chmod 600 billing/fin-v3-public-content-approval.local.json
node scripts/legal-staging-review.cjs --verify --selection billing/fin-v3-selection.local.json --review dist-legal-staging-review-01 --approval billing/fin-v3-public-content-approval.local.json
node scripts/check-financial-legal-readiness.cjs --public-source-hash
```

Resultado esperado: `staging-public-content-approval-matches`, cinco HTML y
`publicationAuthorized:false`, `deploymentAuthorized:false`. El último comando
muestra hashes de fuentes públicas y del protocolo, no datos personales.

### 3. Adopción técnica independiente y selección versión3

Reutilizar el recibo de protocolo existente **solo si** siguen coincidiendo sus
bytes/hash. No reaprobarlo por Codex. Crear manualmente un archivo nuevo
`billing/fin-v3-public-technical.local.json` tras autorización técnica expresa:

```json
{
  "format": "aldante-financial-v3-authorization",
  "version": 2,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "presentation": "staging-public-v1",
  "purpose": "prepare-financial-v3-public-candidate",
  "approvedReviewHash": "",
  "approvedPublicReviewHash": "",
  "approvedProtocolHash": "",
  "approvedSourceHash": ""
}
```

`approvedReviewHash` es el privado original; `approvedPublicReviewHash` el público
nuevo. Las dos huellas no son intercambiables. Las otras corresponden al diagnóstico
actual. No pedirlas por chat ni reutilizar fuentes anteriores.

Guardar otra selección, `billing/fin-v3-public-selection.local.json`, sin reemplazar
la anterior. Copiar referencias existentes, nunca datos personales en este archivo:

```json
{
  "format": "aldante-financial-legal-selection",
  "version": 3,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "publicDataFile": "billing/legal-public-data.local.json",
  "reviewDirectory": "dist-legal-review-04",
  "approvalFile": "billing/legal-publication-approval.local.json",
  "expectedReviewHash": "",
  "protocolApprovalFile": "billing/fin-protocol-approval.local.json",
  "technicalAuthorizationFile": "billing/fin-v3-public-technical.local.json",
  "publicReviewDirectory": "dist-legal-staging-review-01",
  "publicApprovalFile": "billing/fin-v3-public-content-approval.local.json",
  "expectedPublicReviewHash": ""
}
```

```sh
chmod 600 billing/fin-v3-public-technical.local.json billing/fin-v3-public-selection.local.json
node scripts/check-financial-legal-readiness.cjs --selection billing/fin-v3-public-selection.local.json
nvm use 22.23.5
node scripts/prepare-financial-v3.cjs --closed-candidate --selection billing/fin-v3-public-selection.local.json --out dist-financial-staging-public-closed-01
node scripts/prepare-financial-v3.cjs --check-candidate --selection billing/fin-v3-public-selection.local.json --candidate dist-financial-staging-public-closed-01/candidate.private.json
```

Candidato sin fechas, cuentas o secretos. Mantiene `enabled:false`,
`clientEnabled:false`, deploy/montaje false y UIDs vacíos. Tiene un **candidateHash
nuevo**, ligado al contenido público y las autorizaciones actuales. No es un plan FIN.

### 4. Publicación preparada, despliegue todavía bloqueado

Tras otro consentimiento para preparar Hosting, escribir manualmente
`billing/fin-v3-public-publication.local.json`:

```json
{
  "format": "aldante-financial-v3-publication-authorization",
  "version": 2,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "presentation": "staging-public-v1",
  "purpose": "prepare-staging-public-hosting-v3",
  "approvedReviewHash": "",
  "approvedPrivateReviewHash": "",
  "approvedSourceHash": "",
  "approvedTargetHash": ""
}
```

Aquí `approvedReviewHash` es **público**, `approvedPrivateReviewHash` es el privado;
`approvedTargetHash` es el nuevo `candidateHash` del paso3. Formato deliberadamente
diferente de la aprobación de publicación de PR66.

```sh
chmod 600 billing/fin-v3-public-publication.local.json
nvm use 24.22.1
node scripts/prepare-financial-v3.cjs --hosting-candidate --selection billing/fin-v3-public-selection.local.json --candidate dist-financial-staging-public-closed-01/candidate.private.json --publication-authorization billing/fin-v3-public-publication.local.json --out dist-financial-staging-public-page-01 --config staging/firebase-config.local.json
node scripts/deploy-financial-hosting.cjs --verify --manifest dist-financial-staging-public-closed-01/hosting.private.json --selection billing/fin-v3-public-selection.local.json --publication-authorization billing/fin-v3-public-publication.local.json --target dist-financial-staging-public-closed-01/candidate.private.json
```

La última orden es **solo local**, Node22/24, sin red ni Firebase CLI. Comprueba todos
los archivos del manifiesto, cinco HTML, fuentes, configuración exclusiva de Hosting,
proyecto y candidato cerrado. Informa cantidad, presentación y deploy false.
Los datos públicos aprobados figuran en los HTML; ficha/recibos/manifiestos privados
no se copian al sitio. Revisar también los HTML de esa compilación.

**Detenerse aquí.** Publicar requiere otra autorización independiente, hash completo
del nuevo artefacto y runner `--deploy` con sus dos consentimientos de entorno.
No se proporciona una autorización automática por verificar localmente. Un hash de
PR66 no autoriza esta versión. No desplegar Functions, reglas o Hosting habitual por
estos pasos; las futuras operaciones siguen la guía financiera con selección versión3.

## Qué autorizaciones y evidencias se conservan

| Elemento anterior | Uso después del cambio |
| --- | --- |
| Ficha y revisión04, aprobación privada exacta | Procedencia vigente si coinciden; no autoriza la edición pública |
| Protocolo fin-privacy-v1 y recibo aceptado | Reutilizable si los bytes/hash siguen idénticos; el archivo del protocolo no cambia |
| Adopción técnica de PR66 | No sirve para fuente/presentación nueva. Crear autorización versión2 de propósito público |
| Aprobación de publicación de PR66 | Rechazada para Hosting nuevo; crear versión2 con ambas revisiones y candidato nuevo |
| Candidatos/manifest/hash/18 archivos previos | Evidencia intacta; no sobrescribir o recalcular como autorización de nuevos artefactos |
| Contratos, consentimientos y recibos históricos v2/v3 | Intactos. El nuevo documentHash no transforma intentos ni aceptaciones anteriores |

Después de este bloque, aún hay que autorizar por separado permisos/secretos,
registro de FIN-1/FIN-2, ventana48h, cada despliegue y activación, y el ensayo real
integrado con cierre/rollback. No se crea nada de ello en esta PR. Conservadas
cuentas/datos protegidos y observación cerrada `remotev1-00014-vog`; no auditoría nueva.

## Comprobaciones de Codex y límites

Resultados y reproducción en [el informe](COMMERCIAL_STAGING_PUBLIC_LEGAL_RESULTS.md).
Todas las aprobaciones de los tests son fixtures técnicos desechables, no recibos
del propietario. No hubo lectura de sus archivos ni operaciones reales. No se
certifica cumplimiento jurídico, atención ARCO real o aceptación integrada FIN.
