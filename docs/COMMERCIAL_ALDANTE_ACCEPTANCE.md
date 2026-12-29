# Aldante · aceptación externa del pago individual

## Evidencia y fiscalidad

PR #89 se fusionó en `1ab6bc6`. Para `6027173b50f837941bcd3ea5fe91387b8d0f2336`, Codex reportó 216/216 pruebas por versión de Node, TypeScript, Chromium y compilaciones reproducibles, con 503 y cero secretos. El propietario reportó **1/1** en Firestore, «individual fiscal ledger authorizes exact pages and records corrections with unique CFDI», salida 0 y apagado ordenado. Esta evidencia corresponde a la PR #89.

El propietario acreditó la actualización ante el SAT con el acuse y la Constancia de Situación Fiscal del 28 de diciembre de 2026, custodiados de forma privada. Actividad **766**, participación **100%** e inicio **28/12/2026**. Contribuyente activo en RESICO 626; ISR mensual, IVA definitivo mensual y obligación anual existente. Buzón Tributario habilitado, e.firma vigente y acceso a facturación gratuita. Quedan pendientes el tratamiento definitivo de IVA, clave CFDI, facturación individual y global, fiscalidad de Stripe Live y los cinco documentos aprobados para publicación. El inspector refleja lo acreditado por el propietario y no consulta el SAT ni activa controles. No introducir RFC, CURP, domicilio o documentos fiscales en Git.

## Vínculo entre sesiones

La variante autorizada abre dos sesiones con **la misma cuenta de Google**, sin pedir otra contraseña ni generar otro correo de verificación. Firebase mantiene un UID distinto por proyecto; los servidores comprueban App Check separado, correo verificado y el identificador estable del proveedor Google coincidente. Se necesitan dos diálogos de consentimiento de Google la primera vez. En recargas, la interfaz consulta ambos servidores antes de abrir. Ante una respuesta perdida, «Comprobar o recuperar vínculo» reutiliza el mismo par. Para cambiar de cuenta, cerrar ambas. La desvinculación requiere reautenticación reciente en ambos accesos y revoca Datos antes de Finanzas. No borra recibos, Planner ni derechos históricos. El Planner local queda asociado al UID de Datos y Mi cuenta al UID de Finanzas.

Habilitar Google en ambos proyectos es una decisión externa pendiente. No se recomienda duplicar contraseñas ni asociar cuentas solo por un correo coincidente. Si el propietario conserva Email/Password como única modalidad comercial, hace falta un intercambio de identidad con token personalizado y aprovisionamiento seguro de datos, o unificar el proyecto Auth conservando proyectos de infraestructura separados. No migra cuentas históricas ni se habilita un proveedor automáticamente.

La vinculación inicial requiere el control `identityLinkEnabled` y la admisión explícita de ambos UIDs. En Finanzas se consultan `aldanteLiveV1_control/active` y el miembro financiero; en Datos, `aldanteCommercialIdentityControl/active` y `aldanteCommercialIdentityMembers/<uid>`. Ambos administradores usan sus propias colecciones. El vínculo existente es verificable después de cerrar admisiones. El runtime exige un vínculo financiero vigente antes de autorizar la apertura de Checkout.

## Configuración y verificación por fases

Usar el [bootstrap y host de PR #89](COMMERCIAL_ALDANTE_EXECUTION.md#1-inventario-y-bootstrap). Separar **solo lectura**, **aprovisionamiento con coste**, **deploy cerrado**, **aceptación privada** y **apertura**. El candidato de esta PR no modifica ninguno de ellos. Antes de preparar un despliegue, verificar el sitio y App IDs, los permisos reales y los buckets. Confirmar la ubicación de Firestore y del bucket con el propietario antes de crearlos.

Tras autorización de lectura, en Cloud Shell:

```sh
: "${ALDANTE_FINANCE:?Proyecto confirmado}"
: "${ALDANTE_DATA:?Proyecto confirmado}"
: "${ALDANTE_LOCATION:?Ubicación aprobada de Scheduler}"
for project in "$ALDANTE_FINANCE" "$ALDANTE_DATA"; do
  firebase apps:list WEB --project "$project"
  gcloud firestore databases describe --database='(default)' --project="$project"
  gcloud functions list --gen2 --project="$project"
  gcloud projects get-iam-policy "$project" --format=json
done
firebase hosting:sites:list --project "$ALDANTE_FINANCE"
gcloud storage buckets list --project="$ALDANTE_DATA"
gcloud scheduler jobs list --location="$ALDANTE_LOCATION" --project="$ALDANTE_FINANCE"
```

Contrastar Firebase Console → Authentication → Proveedores de acceso y Dominios autorizados, App Check → Aplicaciones y APIs, Firestore → Reglas e índices, Storage → Reglas. Registrar metadata, no claves ni usuarios. Configurar el remitente según el [procedimiento de correo](COMMERCIAL_ALDANTE_OPERATIONS.md#firebase-auth-remitente-y-aceptación-de-correo). Probar con buzones controlados de dos proveedores cuando se autoricen envíos. El acceso Google no repite la verificación de un correo que el proveedor ya acreditó.

El verificador offline `scripts/verify-aldante-commercial-resources.cjs` contrasta una ficha privada de observaciones con el manifiesto. Ejecutar `node scripts/verify-aldante-commercial-resources.cjs "$ALDANTE_PRIVATE/manifest.json" "$ALDANTE_PRIVATE/observed.json"`. La ficha contiene `finance` y `data` con `projectId`, `appId`, `approvedLocation`, `database:{type,location}`, `auth:{googleEnabled,authorizedOrigin}` y `appCheck:{provider,appId}`; además `finance.hosting:{projectId,origin,site}`, `data.approvedBucketLocation` y `data.bucket:{projectId,location,publicAccessPrevention,uniformAccess}`. Anotar `roles` con cuenta y `ingressVerified` por rol, `secretVersions` con `reference,state` por rol, `publisherSubject`, `jobs` con worker/publisher y `state,method,uri,audience,subject`, `monitoring:{policyEnabled,channelsConfirmed}` y `controls:{checkout:false,admissions:false}`. Cada booleano de observación requiere evidencia de consola o API; completar la ficha no prueba IAM.

Para aprovisionamiento autorizado, crear primero recursos cerrados. Firestore y Storage requieren consentimiento sobre ubicación y cargos. Usar los pasos de PR #89 y restringir el bucket a acceso uniforme y prevención de acceso público. Revisar el alcance de Firebase App Check en ambos proyectos, incluidas las lecturas cruzadas para revocación de Auth. Cada host usa su propia cuenta y los secretos de su rol. Probar Scheduler pausado, audiencias OIDC y alertas antes de habilitarlos. Publicar reglas, índices, Hosting y Functions únicamente mediante sus autorizaciones independientes; no desplegar todo el proyecto con un comando genérico.

## Revisión y construcción legal

Copiar las cinco fuentes de `docs/legal-individual` a una carpeta privada. Completar y revisar las decisiones pendientes en esas copias. Usar un JSON privado con los cinco datos públicos exactos, fuera de Git. El constructor rechaza las instrucciones editoriales conocidas. Generar una vista previa con **los mismos bytes de presentación pública** en un directorio privado nuevo:

```sh
umask 077
node scripts/prepare-aldante-individual-legal.cjs prepare "$ALDANTE_PRIVATE/legal-data.json" \
 "$ALDANTE_PRIVATE/legal-final" "$ALDANTE_ORIGIN" "$ALDANTE_PRIVATE/legal-public-review"
node scripts/prepare-aldante-individual-legal.cjs review "$ALDANTE_PRIVATE/legal-public-review" "$ALDANTE_PRIVATE/manifest.json"
node scripts/prepare-aldante-individual-legal.cjs review "$ALDANTE_PRIVATE/legal-public-review" "$ALDANTE_PRIVATE/manifest.json" \
 "$ALDANTE_PRIVATE/legal-review.approval.json" "$ALDANTE_PRIVATE/owner-public.pem"
```

Poner el `reviewHash` exacto en `manifest.legalHash`. La primera revisión imprime el contexto para que el propietario firme los cinco HTML; la segunda genera el contexto de autorización independiente de publicación. Un cambio de un byte exige otra revisión. Ninguna de las dos autorizaciones autoriza cobros o despliegues. El builder también exige una aprobación de construcción distinta. Obtener su contexto con el export `browserContext(manifest, config)` de `scripts/build-aldante-live-planner.cjs`, usando los dos JSON privados. `config` contiene `finance`, `data` (solo API key pública, authDomain, projectId y appId), `financeSiteKey`, `dataSiteKey` y `hostingSite`; los IDs coinciden con el manifiesto.

El bundle privado contiene `manifest, config, folder, source, publicData, trustedKey, reviewApproval, publicationApproval, hostingApproval`. Las rutas refieren la revisión, textos y ficha exactos. Construir fuera de Git y revisar el byte final, sin publicar:

```sh
node scripts/build-aldante-live-planner.cjs --out "$ALDANTE_PRIVATE/web-approved" \
 --approved-bundle "$ALDANTE_PRIVATE/hosting.bundle.json"
```

El builder vuelve a renderizar y verifica los cinco hashes. Genera el archivo hermano `web-approved.firebase.json` para una **futura** publicación exclusiva de Hosting, cuando se autoricen el proyecto, sitio, archivos y operación exactos. La versión histórica v2/v3 permanece separada.

## Aceptación y matriz de salida

| Bloque | Implementación y prueba local | Configuración y aceptación pendientes |
| --- | --- | --- |
| Identidad | Dos pruebas Google de igual sujeto, respuesta parcial recuperable y tombstone de Datos. Pruebas con transporte simulado. | Habilitar proveedor y App Check de cada proyecto, aprobar IAM, comprobar dos cuentas reales de ensayo, diálogos, acceso vencido y revocación. |
| Planner y pago | Mi cuenta consulta el host financiero; reserva durable, pago único, retorno, extensión, vencimiento e historial probados con proveedores simulados. Enlace a soporte y solicitud de factura. | Validar que el cliente comercial se conecta al backend de datos elegido. Esta variante del Planner sigue conservando su espacio local; publicar derechos entre proyectos no conecta por sí solo la sincronización del Planner. Validar Stripe, webhook, alertas y entrega OIDC real. |
| Mercado | Admisión mexicana antes de Checkout, conciliación de dirección y caso de revisión. | Acordar cómo acredita un comprador país antes de ofrecerle Checkout. SDK Endive dispone de dirección de facturación y lista de países de **envío**; la consulta directa de la documentación oficial devolvió 403. No se ha acreditado un bloqueo de cargo por país de facturación. |
| Textos y fiscal | Hashes ligados a datos, revisión, autorización de publicación y construcción. Cambio de actividad acreditado por el propietario. | Aprobar textos, política de incidencias, IVA, clave CFDI, procedimiento y Stripe Live fiscal. |
| Infraestructura | Artefactos cerrados y rutas diferenciadas; diagnóstico de evidencia offline. | Aprovisionamiento, pruebas efectivas de IAM, correo, trabajos y alertas. |

Una discrepancia de país permanece en revisión, sin segundo cargo o devolución automática. Soporte pide solo la referencia de operación por el canal aprobado; el operador confirma sesión y cargo canónicos, abre un caso, informa el siguiente paso y lo escala al responsable fiscal/comercial. El plazo y desenlace económico son decisiones pendientes. El correo de soporte no debe solicitar contraseñas, tokens ni datos de tarjeta.

En la aceptación autorizada, usar dos cuentas nuevas y proveedores aislados, empezando por Sandbox independiente. Comprobar Gratis inicial, primer pago, retorno sin concesión por URL, Premium acreditado, extensión anticipada, expiración, aislamiento, historial, solicitud de factura y parada sin pérdida de derechos. Simular pérdida de acuse y confirmar un único cargo antes de una segunda orden. Cualquier cargo Live requiere otro consentimiento. Mantener FIRST-01 intacto hasta su cierre autorizado; FIN-02 y REN-01 permanecen retirados.

Para Firestore, reutilizar el comando loopback de [PR #88](COMMERCIAL_ALDANTE_OPERATIONS.md#verificación-de-esta-entrega), cambiando el filtro a `paired identity writes`:

```sh
firebase emulators:exec --only firestore --project demo-aldante-live \
 --config "$demo_cfg/firebase.json" \
 'node --test --test-name-pattern="paired identity writes" tests/emulator/aldante-live-firestore.test.cjs'
```
