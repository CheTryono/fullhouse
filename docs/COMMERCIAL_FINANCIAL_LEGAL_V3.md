# Aldante · integración financiera v3 protegida

**Actualización posterior a PR66:** para todo Hosting nuevo seguir
[la edición pública de Staging](COMMERCIAL_STAGING_PUBLIC_LEGAL.md). La selección
privada versión2 y los recibos de esta guía se conservan como historia/procedencia;
**ya no pueden preparar Hosting**. La nueva presentación requiere revisión/aprobación
públicas, selección3 y autorizaciones técnicas/publicación2. El protocolo y los cinco
HTML privados anteriores no se modifican ni necesitan regeneración si siguen vigentes.
Los comandos de publicación de los pasos3–4 de esta guía quedan como referencia
histórica bloqueada, no como procedimiento actual.


Base main9b07684, PR65 fusionada. Diseño de los cinco documentos cerrado por el
propietario; no se reescriben los textos ni se accede a `dist-legal-review-04`.
Su conformidad visual no es aprobación jurídica, de contenido exacto, publicación
o consentimiento financiero. **Servicios, cliente, admisiones y defaults cerrados.**

## Funcionalidad y permisos separados

La selección explícita versión2 reutiliza ficha, generador, revisión y recibo de
contenido de PR60–65. Exige coincidencia de proyecto, versión, datos, cinco HTML y
huellas. Añade aceptación del protocolo manual y adopción técnica independientes,
ligadas a sus bytes/fuentes. Sin archivos exactos se detiene antes de crear candidato.
`approved:true` o un diagnóstico favorable nunca bastan.

Se puede preparar un **candidato financiero cerrado sin reloj, cuentas ni secretos**.
No se inicia FIN: `enabled:false`, `clientEnabled:false`, `deploymentAuthorized:false`,
`secretMountAuthorized:false`, `testUIDs:[]`. Posteriormente el plan de ensayo utiliza
la misma selección, conserva su vinculación al regenerarse y exige su propia ventana,
cuentas nuevas, versiones de secretos y autorizaciones operativas existentes.

Preparar Hosting exige otro archivo manual ligado al hash exacto de ese candidato
o plan. Publicarlo exige Node24, consentimiento independiente y el hash completo del
artefacto Hosting, validado de nuevo antes de ejecutar Firebase CLI exclusivamente
con `--only hosting`. Se comprueban los seis HTML servidos. No hay despliegue por
construir, aceptar documentos o ejecutar el diagnóstico; tampoco reintento automático.
Un resultado incierto obliga a inspeccionar antes de repetir.

La ruta antigua continúa bloqueada; `CANDIDATE_ENABLED:false` expresa el default,
no un interruptor global. La ruta explícita autorizada sí está implementada.
V2 permanece por defecto: generador/CSS/textos, hash del borrador
`ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733`, recibos y
consentimientos intactos. Un intento v2 pendiente no se transforma en v3.
La identidad histórica cerrada `remotev1-00014-vog` no cambia ni se recalcula.

## 1. Contenido exacto y privacidad: sin iniciar FIN

Estos pasos corresponden al propietario tras revisar esta PR; **no fueron ejecutados
por Codex con datos reales**. No enviar datos personales, archivos o hashes privados
al chat/PR. Conservar archivos anteriores y utilizar nombres nuevos si ya existen.
Ejecutar desde la raíz del repositorio, en el commit final revisado, árbol limpio.

```sh
node scripts/check-financial-legal-readiness.cjs
node scripts/legal-publication-review.cjs --check billing/legal-public-data.local.json
node scripts/legal-publication-review.cjs --verify-review dist-legal-review-04 --approval billing/legal-publication-approval.local.json
node scripts/check-financial-legal-readiness.cjs --public-source-hash
```

El segundo comprueba estructura, no identidad. El tercero requiere **antes** el recibo
manual de contenido exacto descrito en [la guía privada](COMMERCIAL_LEGAL_PUBLICATION.md).
Si no existe o ya no coincide, revisar los cinco HTML y crear otro recibo manual con
su hash exacto; no aprobar por la aceptación visual ni modificar revisiones anteriores.
Los cinco textos/HTML no cambian en esta entrega: se puede reutilizar revisión04 solo
si el cotejo exacto confirma su vigencia. La última orden muestra únicamente hashes
de fuentes públicas y del protocolo, sin leer la ficha privada.

Revisar y aceptar [el protocolo manual](COMMERCIAL_FIN_PRIVACY_PROTOCOL.md): atención,
identidad/representación, plazos contrastados, registro privado mínimo, comunicación
ordinaria y de cambios, conservación y límites reales. No es un portal ARCO ni un
certificado de cumplimiento. Verificar la referencia de plazos con legislación vigente;
Codex no obtuvo los PDF oficiales por túnel HTTP403. Cuentas históricas protegidas.

## 2. Adopción técnica: archivos manuales privados

Usar `umask 077` antes del editor. Todos estos archivos son `billing/*.local.json`,
ignorados por Git, permiso600 (en Windows, ACL privada). No sobrescribir anteriores.
**Los ejemplos siguientes son inválidos hasta completar hashes exactos**. No hay
herramienta que los apruebe o rellene automáticamente por el propietario.

`billing/fin-protocol-approval.local.json`, tras aceptar el protocolo:

```json
{
  "format": "aldante-fin-privacy-protocol-approval",
  "version": 1,
  "project": "fullhouse-staging",
  "purpose": "FIN-synthetic-protocol-only",
  "protocolVersion": "fin-privacy-v1",
  "approvedProtocolHash": ""
}
```

`billing/fin-v3-technical-authorization.local.json`, tras consentimiento técnico
independiente; hashes del cotejo privado y de `--public-source-hash`:

```json
{
  "format": "aldante-financial-v3-authorization",
  "version": 1,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "purpose": "prepare-financial-v3-candidate",
  "approvedReviewHash": "",
  "approvedProtocolHash": "",
  "approvedSourceHash": ""
}
```

`billing/fin-v3-selection.local.json`, referencias a los archivos aprobados:

```json
{
  "format": "aldante-financial-legal-selection",
  "version": 2,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "publicDataFile": "billing/legal-public-data.local.json",
  "reviewDirectory": "dist-legal-review-04",
  "approvalFile": "billing/legal-publication-approval.local.json",
  "expectedReviewHash": "",
  "protocolApprovalFile": "billing/fin-protocol-approval.local.json",
  "technicalAuthorizationFile": "billing/fin-v3-technical-authorization.local.json"
}
```

```sh
chmod 600 billing/fin-protocol-approval.local.json billing/fin-v3-technical-authorization.local.json billing/fin-v3-selection.local.json
node scripts/check-financial-legal-readiness.cjs --selection billing/fin-v3-selection.local.json
```

Esperado: tres cotejos privados y dos autorizaciones `verified-locally`,
`legalSelectionReady:true`, `canPrepareClosedCandidate:true`. Aun así,
`canPrepareFIN:false`, `publicationAuthorized:false`, sin red ni escritura.
No certifica identidad, autor humano del archivo ni cumplimiento operativo.
Version1 solo sirve como diagnóstico histórico y no prepara un candidato.

## 3. Candidato y publicación separados, todavía sin ventana/cuentas

Node22 y dependencias instaladas según la guía financiera existente:

```sh
nvm use 22.23.5
node scripts/prepare-financial-v3.cjs --closed-candidate --selection billing/fin-v3-selection.local.json --out dist-financial-staging-v3-closed
node scripts/prepare-financial-v3.cjs --check-candidate --selection billing/fin-v3-selection.local.json --candidate dist-financial-staging-v3-closed/candidate.private.json
```

Salida privada: artefacto Node22 cerrado y `candidate.private.json`, hash completo
`candidateHash`. No fechas/UUID/cuentas FIN. Elegir carpeta nueva si ya existe.
Revisar candidato, permisos y [matriz financiera](COMMERCIAL_FINANCIAL_STAGING.md#matriz-stripe-y-google-cloud);
no conceder IAM ni crear secretos por generar archivos locales.

Solo al autorizar preparar páginas públicas, crear manualmente
`billing/fin-v3-publication.local.json` con ese `candidateHash` como `approvedTargetHash`:

```json
{
  "format": "aldante-financial-v3-publication-authorization",
  "version": 1,
  "project": "fullhouse-staging",
  "legalVersion": "sandbox-terms-v3",
  "purpose": "prepare-hosting-v3",
  "approvedReviewHash": "",
  "approvedSourceHash": "",
  "approvedTargetHash": ""
}
```

```sh
chmod 600 billing/fin-v3-publication.local.json
nvm use 24.22.1
node scripts/prepare-financial-v3.cjs --hosting-candidate --selection billing/fin-v3-selection.local.json --candidate dist-financial-staging-v3-closed/candidate.private.json --publication-authorization billing/fin-v3-publication.local.json --out dist-financial-staging-v3-closed-page --config staging/firebase-config.local.json
```

Produce `hosting.private.json` y `hosting.firebase.local.json` privados junto al
candidato, con rutas legales exactas y cliente remoto/financiero cerrado. La ficha
y los recibos no entran en Hosting; **los datos del responsable aprobados sí forman
parte de los cinco HTML públicos**, por lo que requieren autorización consciente.

El despliegue no está autorizado por estas instrucciones. Solo después de otro
consentimiento explícito del propietario para esos bytes, con el hash completo del
manifiesto, podría ejecutar en Node24:

```sh
ALDANTE_AUTHORIZE_HOSTING_DEPLOY=fullhouse-staging \
ALDANTE_APPROVED_HOSTING_ARTIFACT=HASH_COMPLETO_APROBADO \
node scripts/deploy-financial-hosting.cjs --deploy --manifest dist-financial-staging-v3-closed/hosting.private.json --selection billing/fin-v3-selection.local.json --publication-authorization billing/fin-v3-publication.local.json --target dist-financial-staging-v3-closed/candidate.private.json
```

Los literales de ejemplo no autorizan nada. Sin argumentos el runner solo describe
el plan, sin red. No publica Functions ni toca GitHub Pages. Conservar versión previa
de Hosting para rollback autorizado desde Console si la comprobación queda incierta.

## 4. Una sola ventana integrada, únicamente tras autorización posterior

Seguir [A/B/C de la guía financiera](COMMERCIAL_FINANCIAL_STAGING.md#procedimiento-único-del-propietario):
credenciales separadas/Secret Manager, IAM mínimo e identidades dedicadas, webhook
firmado, Auth/App Check, admisión financiera y de datos por separado. No reutilizar
claves expiradas, planes, fechas o autorizaciones históricas.

Solo tras autorizar la ventana real: configurar inicio/fin48h y registrar FIN-1/FIN-2
**nuevas**, verificadas, sintéticas; no A/B/C/D/MAIL-1 ni recrear E. Usar datos legales
exactos y versiones numéricas en la configuración privada existente. Entonces:

```sh
nvm use 22.23.5
node scripts/financial-staging-ops.cjs --plan --selection billing/fin-v3-selection.local.json
node scripts/financial-staging-ops.cjs --plan --closed --selection billing/fin-v3-selection.local.json
```

Los planes conservan v3 y sus autorizaciones. Cada operación de la guía A/B/C debe
llevar también `--selection billing/fin-v3-selection.local.json`, incluido cierre y
rollback; conserva todos sus consentimientos por acción/release/estado/secretos.
Para Hosting de la ventana usar **otra autorización de publicación**, ahora ligada
al `planHash` del plan trial, no al antiguo `candidateHash`. En Node24:

```sh
node scripts/prepare-financial-v3.cjs --hosting-plan --selection billing/fin-v3-selection.local.json --publication-authorization billing/fin-v3-trial-publication.local.json --out dist-financial-staging-v3-trial-page --config staging/firebase-config.local.json --site-key-file staging/private-beta-public.local.json
```

Lee el plan/configuración vigentes del flujo habitual `dist-financial-staging`,
no crea una segunda ventana. Autorizar por separado su nuevo `artifactHash` y
publicar con el mismo runner, `--manifest dist-financial-staging/hosting.private.json`,
`--target dist-financial-staging/plan.private.json` y la aprobación trial correspondiente.
Un cambio de fuentes, documentos, ficha, commit, configuración o secretos requiere
planes y aprobaciones nuevos; no sobrescribir evidencias.

Aceptación agrupada: dos Gratis aisladas → Checkout sin pagar/Gratis → pago Sandbox
y webhook real firmado/Premium solo en esa cuenta → reintento de la misma operación
sin suscripción duplicada → guardado/foto, recarga/conflicto/recuperación explícita →
Portal cancela renovación conservando período → reactiva sin nuevo pago cuando
proceda → cierre financiero y de datos independiente → rollback cerrado y Hosting
habitual, usos/datos/recibos conservados. No borrar cuentas ni la última copia.

Solo publicar informe seguro: estados, cantidades, hashes autorizados del plan y
resultados sin UID, email, contenido, tokens, enlaces de pago o datos personales.
Datos privados/candidatos se exportan aparte. Si falla, parar y conservar ID/recibo;
no crear otra suscripción, resetear cuotas o repetir deploy automáticamente.

## Pendientes antes de terceros o dinero real

Aceptar protocolo y legislación vigente, decidir comunicación/custodia y ejecutar
el recorrido real autorizado. No están probadas en esta entrega la representación
humana, recepción/respuesta ARCO, entrega de avisos de renovación o los cinco días
naturales comunicados por el propietario. `at_period_end` no acredita cancelación
inmediata ni equivalencia jurídica. Fiscalidad SaaS, CFDI/impuestos, Stripe live,
conservación/baja financiera, soporte, límites/costes y privacidad siguen abiertos.
El borrado por UID actual no cancela Stripe ni borra las colecciones financieras.
Tooling/dependencias/pin tar, UX aplazada, BUG05 y seis TODO históricos conservados.

## Evidencia histórica y de esta entrega

PR65:45/45 Node22 y45/45 Node24, sin ficha real, planes, navegador o servicios; se
conserva como evidencia de su commit. La ruta nueva se prueba con fixtures técnicos
desechables, **no aprobaciones del propietario**. Resultados actuales, comandos y
límites de simulación en [el informe integrado](COMMERCIAL_INTEGRATED_FIN_RESULTS.md).
El cotejo positivo con revisión04 y la aceptación real siguen pendientes.
