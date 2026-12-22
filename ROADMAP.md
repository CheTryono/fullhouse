# Roadmap de Aldante

Documento vivo. Actualizar al cerrar cada etapa con PR y comprobaciones realizadas.
Estados: ✅ completado comprobado · 🔄 en curso · ⬜ pendiente.
No es un compromiso de fechas ni autorización de despliegue.

## Preparación comercial inicial · objetivo 3 diciembre 2026

| Estado | Trabajo | Evidencia / siguiente paso |
| --- | --- | --- |
| 🔄 | Continuidad administrativa FIN-1/FIN-2 sin regenerar plan | Basada en PR68, inspector y plan/release originales anclados. Herramienta independiente, nuevas autorizaciones de tool/estado/comando, ambas Functions7/7 antes de cada apertura, TX/recibos originales, datos/uso actuales y protegidos sin resets. Gestión incluye webhook/accesos; pausa no es cierre. Aperturas dentro de ventana; cierre y recuperación después de vencer, sin reintentos automáticos. Codex41/41 por Node22/24, sintéticos. Propietario comunicó ambos7/7 reales, guardado/recarga/aislamiento FIN y seis HTML de Hosting v3; pagos/Checkout cerrados. Revisar herramienta y autorizar cada lectura/apertura por separado: docs/COMMERCIAL_FINANCIAL_ADMIN.md. Sin operaciones remotas de Codex. |
| ✅ | Transición pública a Aldante · PR58 fusionada | Main7532968; nombre visible en presentación, acceso, bienvenida, Planner, informes nuevos y panel Premium. Pages solo workflow_dispatch, sin publicación por push. Identificadores internos y datos conservados; sin migraciones. Textos legales aceptados y recursos Stripe/Firebase externos intactos; resolver identidad, documentos y consentimiento antes de cobrar. Pruebas focalizadas y límites: docs/COMMERCIAL_ALDANTE_IDENTITY.md |
| ✅ | PR comercial 1: protección mínima del historial v1 | PR #19 fusionada; main d159fe6. Mitigación por bloqueo/copia, sin v2 |
| ✅ | PR comercial 2: cuentas y Hosting de pruebas | PR #20 fusionada; staging publicado por el propietario; autenticación real manual en curso |
| ✅ | PR comercial 3A: contrato/backend v1 aislado | PR #21 fusionada, main 89540d8; 9/9 emuladores en Cloud Shell según propietario; sin servicios reales |
| ✅ | PR comercial 3B inicial: integración asíncrona aislada | PR #22 fusionada, main 5955fb9; propietario informó 6/6 en Cloud Shell. 13 pruebas de cliente; público sigue local |
| ✅ | PR comercial 3B.2: candidatos y borradores durables (laboratorio) | PR #23 fusionada, main b06c691; propietario informó 7/7 con emuladores completos. Sin v2 ni activación pública. Resultados: docs/COMMERCIAL_DURABLE_WORK.md |
| ✅ | Comercial 3C.1: preparación de Firebase real | PR #24 fusionada, main 36aae0f. Backend/adapter preparados y bloqueados. Evidencia: docs/COMMERCIAL_REAL_STAGING.md |
| ✅ | Comercial 3C.2: preflight de ensayo y medios Premium | PR #25 fusionada, main f1cd384. Propietario informó reglas 3/3 y medios 4/4 en Cloud Shell. Backend/cliente cerrados. docs/COMMERCIAL_STAGING_TRIAL.md |
| ✅ | Comercial 3C.3: auditoría y ensayo IAM runtime | PR #26 fusionada, main f196350. Propietario confirmó probe efectivo aprobado, run c955a4a6-a4ac-4138-a415-51efb2ce3cc9, y retiro del grant temporal. No certifica IAM global/deploy. docs/COMMERCIAL_IAM_CLOSED_DEPLOY.md |
| ✅ | Preflight y diagnóstico para Functions cerrado | PR #27 fusionada, main 06d77e9. Probe/listeners documentados. Propietario informó siete APIs ENABLED, runtime mínimo y default Compute/Editor; no deploy. docs/COMMERCIAL_CLOSED_FUNCTIONS.md |
| ✅ | Propuesta y guardas de ejecutor dedicado | PR #28 fusionada, main ef897a9. Propietario confirmó SA, bucket, repo y grants acotados. Compute/Editor intacto; aún sin job real. docs/COMMERCIAL_DEDICATED_BUILD.md |
| 🔄 | Procedimiento gcloud de primer ensayo cerrado | SDK oficial 592 validado offline, ZIP por hash, ejecutor con gates y confirmación de metadata. Preflight real/subida/cuota/copia interna y autorización de deploy pendientes. Backend/cliente false. docs/COMMERCIAL_GCLOUD_CLOSED_DEPLOY.md |
| ✅ | Corrección de arranque con identidad explícita | PR #32 fusionada, main e57b408. Node22/Functions Framework verificados localmente sin exigir GCLOUD_PROJECT; sin validación real posterior. docs/COMMERCIAL_STAGING_RUNTIME_STARTUP.md |
| ✅ | Recuperación cerrada de remoteV1 FAILED | PR33 fusionada; propietario ejecutó CREATE autorizado y confirmó ACTIVE/Run Ready/build SUCCESS (issue #34). No repetir la recreación; verificación retrospectiva pendiente en fila siguiente. docs/COMMERCIAL_SINGLE_FUNCTION_RECREATE.md |
| ✅ | Verificación retrospectiva de remoteV1 ACTIVE | PR35 fusionada, main 9d68270. Propietario confirmó f12b138 / Node22.23.5, 34/34 obligatorios, sin bloqueos. Backend/cliente cerrados. docs/COMMERCIAL_DEPLOYED_RELEASE_VERIFICATION.md |
| ✅ | Negativos Auth/App Check del servicio cerrado | PR37 fusionada, main bd00f105. Propietario confirmó bc50d90 / Node22.23.5, locales 14/14 y negative-cases-confirmed, run 303e7ebb-8c46-40d9-8094-b73c41eec2ae, metadata estable y flags cerrados (30 nov 2026). Sin prueba de credenciales válidas/Auth ausente independiente/aislamiento remoto/ausencia de writes por HTTP. docs/COMMERCIAL_AUTH_APPCHECK_NEGATIVES.md |
| ✅ | Auth y App Check válidos con backend cerrado | PR39 fusionada, main b49c6082. Propietario confirmó 93e09f3, locales 11/11, cinco casos reales expected:true y closed-auth-appcheck-confirmed; run 89fd220c-d645-432f-9813-d5b06b536e0c, 10+10 controles, seis metadata HTTP200 y unchanged:true (30 nov 2026). Página temporal retirada (16→13 archivos, curl/cmp al index habitual); sin certificar datos/aislamiento/guardado/restore ni Auth ausente independiente. docs/COMMERCIAL_AUTH_APPCHECK_VALID.md |
| ✅ | Ensayo real de almacenamiento v1 de dos cuentas, cerrado | Issue40/PR41: propietario confirmó 77d27aa, emuladores finales 5/5 Node22/salida0; preflight10/10, guardado/recibos/aislamiento/Auth/conflicto/restore/A3/Free y pausa/cierre. Trial55c0d8f4; deploy/inspección7/7. Código cerrado1e930e8a, nueva revisión remotev1-00003-nul/build85bb2dbe/digest24d524d9: rollback/verificación7/7. Hosting13 sin laboratorio, curl/cmp al index. Público desconectado; PR41 fusionada en main 92a4646. docs/COMMERCIAL_STORAGE_TWO_ACCOUNT_TRIAL.md |
| ✅ | Planner v1 conectado — issue42 / PR43, ensayo cerrado con evidencia parcial conservada | PR43 fusionada. Propietario confirmó 2a13b5b, emuladores3/3, guardados A/B independientes, borrador recuperado y consulta/exportación. Restauración exacta, identidad de candidato/acuse y negativas UI quedaron parciales en PR43; las comprobaciones puntuales posteriores se satisficieron con evidencia nueva PR45, sin ampliar retroactivamente aquella. Cierre histórico00005-wag/1e930e8a, Hosting13 y retirada conservados. docs/COMMERCIAL_CONNECTED_PLANNER.md |
| ✅ | Ensayo Premium y aceptación puntual — issue44 / PR45, completado y cerrado | Propietario confirmó01c9134/trial505d657c: inventario sin incidencias, uso/cabezas conservados, deploy/inspect7/7; fotografía A/A2 con huellas, aislamiento B/Free/revocación y texto con foto conservada, restore exacto B, recuperación ID/base/hash antes de enviar y tras acuse descartado deliberadamente, tercer UID real y negativas UI pausa/cierre. photo-candidate parcial; sin ensayo real de expiración natural. Rollback/observación7/7: ad46e174/00008-mex, Hosting13/página retirada y autorizaciones retiradas. Informes cliente revisados, no certificación independiente. Preparación y pruebas previas de Codex conservadas, no repetidas. docs/COMMERCIAL_PREMIUM_ACCEPTANCE.md |
| ✅ | Planner habitual de beta privada — issue46 / PR47, ensayo real cerrado | Propietario confirmó a19ea3a: emuladores finales 3/3 Node 24.22.1, plan Node 22.23.5 c0f101fb…78955/release 71892514…96ce, deploy 00009-laz. A/B datos/reservas conservados, X sin admisión, C admitida: Planner/recarga/límite de metas/candidato/restore, HTML/JSON/v1 y foto offline, Premium/revocación/conservación/texto comprobados. Pausa con rechazo/candidato durable/existencia de datos; igualdad exacta tras recargar no comprobada por bloqueo de navegación. Cierre con estado actualizado/mismo ID, flags false/admitted:3/uso conservado y rechazo B. Rollback/inspección 7/7 a 00010-nav/ad46e174, Hosting 13/HTML exacto. Evidencia del propietario, no nuevas pruebas de Codex. docs/COMMERCIAL_PRIVATE_BETA.md |
| 🔄 | Base operativa y retención tras PR47 | PR49: propietario enc417aaee confirmó3/3 custodia y ensayo D/E; compactación D365d,23/23 objetos,22/22 revisiones/recibos/foto y crédito reconciliado2.763 B; A/B/C intactas. Cierre observado00012-baf/ad46, pines históricos00010 preservados. E seguía intacta al cerrar PR49; su eliminación se comprobó después en PR50. Corregido acceso local a fábrica capturada que App Check oculta del global, regresiones38/38 por Node y Chromium. Propietario confirmó7c4e67a en Staging: inventario/exportación E9 copias/una base/0 bytes foto local, JSON v1 con8 IDB+1 localStorage/hash y Hosting13/HTML comparado. Preparación/exportación verificadas; sin eliminación efectiva en PR49. Eliminación posterior E documentada en PR50; custodia/última copia y sostenibilidad/legal pendientes; externos cerrados. docs/COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md |
| ✅ | Aceptación de eliminación sintética E — PR50 fusionada | Propietario: emuladores2/2 Node24.22.1 sobre81371c3; cliente15eec4e confirmó informe en error/sin Planner, cancelación y positivo. Local:0 registros de trabajo/epoch1/alcance completo en fullhouse-private-beta-v1. Remoto v3:4 objetos/2741 B/17 documentos/0 globales adicionales; solicitud vigente/toolHash original/fases consentidas, verificación0 objetos/0 documentos/Auth ausente/protegidos intactos, prueba mínima/tombstone. Hosting13 restaurado/comparado y cinco grants retirados/verificados; roles/identidad conservados/runtime sin cambios. Backend cerrado00012 intacto. Evidencia del propietario, sin ejecuciones nuevas de Codex; límites legales/custodia/proveedor/costes y externos bloqueados. docs/COMMERCIAL_ACCOUNT_ERASURE.md |
| ✅ | Guardado continuo del Planner v1 — PR51, ensayo cerrado; pendiente revisión/fusión | Propietario sobre57f4259: Cloud Shell16/16 Node24.22.1, D exclusiva sin readmisiones/reset, red lenta sin bloqueo y persistencia tras recarga. Chrome offline no acreditó desconexión; desconexión física sí dejó candidato durable. Candidato inmutable/cola/huella/recuperación/sync y conflicto entre pestañas con dos exportaciones verificados, primera rama reconciliada. Informe confirmed/saved/asyncSaves:true/durable/hasPending:false. Cierre de controles false/admitted:4/uso conservado; rollback e inspección con siete controles, nueva observación00014-vog/ad46, Hosting comparado byte a byte y grant temporal de listado retirado. Evidencia del propietario separada de pruebas Codex; pines00012 intactos, detalle visual «Protegiendo» pendiente, sin externos autorizados. docs/COMMERCIAL_ASYNC_SAVE.md |
| ✅ | Archivo personal e informes históricos v1 — PR52 fusionada; aceptación del propietario conservada | Evidencia del propietario: 10/10 sobre6a5cfbd y aceptación visual final 7/7 sobre eadebcb73d1e4bceb091885a62a18952c4cfc091: lenguaje natural, espacio en PC, barra lateral, cinco temas, impresión blanca/con tema y controles offline. Márgenes negros de impresión a color aceptados; mejora estética aplazada. Pruebas previas de Codex25/25 Node24/22 y Chromium ocho vistas conservadas, sin repetirlas. Cierre solo documental, PR en borrador sin merge; backend observado00014/defaults cerrados intactos. docs/COMMERCIAL_HISTORY_REPORT.md |
| ✅ | Primera experiencia comercial v1 — PR53 fusionada con mejoras aplazadas | Main d8823c824184a6bc2532940f6dd2a864c8684e84 verificado. Propietario:8/15 sobre03b4dc6; acepta avanzar sin aprobar los casos restantes. Parpadeo y siete tareas de diseño siguen pendientes abajo. Pruebas históricas de Codex conservadas; cierre documental f04d3f1. Backend observado00014 y defaults cerrados intactos. docs/COMMERCIAL_ONBOARDING.md |
| ✅ | Auth y correos reales con cliente habitual de Staging — PR54, aceptación concluida; revisión/fusión pendiente | Propietario sobrebc90202:16/16 sin observaciones; Email/Password/dominios/proveedor integrado/controlador nativo/español/remitente Fullhouse confirmados, asuntos/cuerpos bloqueados y plantillas nativas conservadas. Cloud Shell Node24.22.1/Tools15.37.0, TS/12 Auth/4 inspector/13 archivos y hashes aprobados; Hosting autorizado/publicado, HTML byte a byte correcto, versión anterior663ff5. MAIL-1:ambos correos recibidos, verificación/bienvenida/contraseña anterior rechazada/nueva aceptada/enlace usado rechazado/meta local conservada. No sincronización remota ni apertura comercial. Evidencia del propietario separada de Codex; sin nuevas ejecuciones en el cierre, backend00014 cerrado. docs/COMMERCIAL_REAL_AUTH_EMAIL_ACCEPTANCE.md |
| 🔄 | Consulta y UX del Planner | Confirmados separados de candidato y eliminación local por cuenta preservados; PR49 corrige inventario/errores/procesamiento. Guardado continuo probado por el propietario en D; pendiente alinear el detalle «Protegiendo cambios» con IndexedDB durante desconexión, consulta de actividades pasadas, mejora estética aplazada de márgenes de impresión a color (informes PR52 ya aceptados), personalización avanzada de correos e información del plan sin duplicados |
| ⬜ | Beta comercial limitada con usuarios externos | Ensayos PR47/49/50/51 cerrados; eliminación sintética E verificada en su alcance, sin autorizar externos. Pendientes privacidad/condiciones/plazos legales, retención/capacidad/custodia, soporte/costes y publicación aprobada. Actualización de tooling (avisos altos/moderados y pin tar), personalización avanzada de correos, BUG05/seis TODO y pagos/suscripciones siguen pendientes |
| 🔄 | Revisión precomercial de dependencias — actualización compatible pendiente | Resultados históricos de PR45 conservados. Revisión focalizada previa a Hosting PR54: propietario17 entradas (12 moderadas/5 altas), posterior Codex19 (14/5); producción propietario0. Tar7.5.21 y cuatro dependientes heredan avisos altos; el pin ya no está exento. Excepción solo para publicación estática propia/configuración/herramientas revisadas, no otros despliegues. Sin cambios de dependencias/locks ni nueva auditoría en el cierre. OpenTelemetry/glob/minimatch, pin tar y migración compatible de tooling pendientes. docs/COMMERCIAL_DEPENDENCY_REVIEW.md |
| ⬜ | Activación remota y revisión de capacidad/privacidad | Autorizar servicios/costes/IAM; verificar runtime, cola local y suite completa antes de conectar usuarios |
| ⬜ | UX antes del lanzamiento: avisos de protección histórica | Explicar antes del rechazo qué fecha/registro impide reprogramar y cómo continuar con copia; conservar borradores. No cambiar motor en PR 2 |
| ✅ | Suscripciones v1 · PR55 fusionada, simulación aceptada funcionalmente | Sobre8f2341c: propietario14/15 Windows/Chrome, bienvenida opcional sin comprobar. Fases17/17 inicial con observaciones y5/14 con bloqueos conservadas por separado. Foto/guardado según su comprobación, sin atribuir hashes/recibos/informes técnicos. Administración desde Gratis y bienvenida aplazadas para avanzar. Seguridad comunicada: excepción retirada, protección/antivirus actualizados, examen completo sin pendientes; VirusTotal≈60 motores/0 no verificado, examen offline omitido, clasificación Microsoft pendiente; no certificado de falso positivo o ausencia absoluta. ZIP594dad0 sigue retirado.49/49 Node22/24, TS/Chromium son pruebas previas de Codex, sin repetir. Cierre solo documental;00014-vog/defaults cerrados. Sandbox, endpoints reales, política financiera/impuestos, custodia/baja, privacidad/soporte/tooling/UX/BUG05/seis TODO pendientes. docs/COMMERCIAL_SUBSCRIPTION_STABILITY.md |
| ✅ | Stripe Sandbox v1 · preparación cerrada e inspección de configuración aceptada; PR56 para revisión | Propietario sobre94426d4/plan807f2f37: dos diagnósticos de solo lectura, primero métodos extra y luego read-only-checks-confirmed tras desactivación manual en Dashboard. Cuenta/producto/precio inclusivo válidos, evento8/8, Portal11/11 y métodos8/8, solo tarjeta. Conciliación reconciled-default-MXN-tax-projection con Product y doble huella MXN coincidentes; solo dos diferencias netas fiscales. Archivos originales/incertidumbre preservados, sin GET históricos ni causa original totalmente reconstruida/ausencia de otros escritores demostrada. Claves temporales expiradas según propietario. Codex conserva46/48, escritor14/14 y diagnóstico15/15 sin repetir; no son ejecución real de Codex. Endpoints/UI desactivados,00014-vog histórico intacto. docs/COMMERCIAL_STRIPE_SANDBOX_RESULTS.md |
| ✅ | Candidato financiero PR57 aceptado localmente y fusionado | Propietario: fluidez 6/6 sobre c3030b21477839511658e25dac889dc1fc93f6a4. Carga, oferta estable, modal, consentimiento tras más de 35 segundos, regreso sin pagar/Free y reactivación sin pago nuevo aceptados. Pausa de comprobación al regresar de Checkout aceptada; paleta persistente local compatible con el ámbito comunicado, sin acreditar fallo de aislamiento. Inicial 12/12 sobre 11b8b7a, refinada 12/12 y emuladores finales 3/3 sobre 19c43a3 conservados. Codex12/12 Node22/24, Chromium1440/390, ZIP/candidato offline y seis TODO históricos preservados por separado. Cierre solo documental, sin pruebas nuevas; tres mejoras visuales aplazadas abajo. No aceptación integrada ni jurídica. docs/COMMERCIAL_FINANCIAL_STAGING_RESULTS.md |
| 🔄 | Documentos públicos Staging separados de revisión privada | Base PR66 fusionada mainac64bee. Propietario confirmó protocolo/aprobación privada/candidatos y18/18 archivos previos, sin despliegue/FIN/48h. Cinco textos públicos revisados completos y ruta explícita con nuevo recibo/hash; Hosting rechaza edición privada. Selección3 y permisos técnicos/publicación2 nuevos; defaults/deploy cerrados. Codex53/53 Node22/24 y126 controles Chromium1280/390; no aceptación jurídica o real. Revisión humana pública y candidatos nuevos tras merge: docs/COMMERCIAL_STAGING_PUBLIC_LEGAL.md. V2/privados/consentimientos/00014-vog y cuentas históricas intactos; sin repetir backend/auditorías. |
| 🔄 | Integración financiera v3 y protocolo manual FIN-1/FIN-2 | PR65 fusionada, base9b07684. Ruta explícita implementada: contenido exacto, protocolo, adopción, publicación y despliegue independientes; candidato cerrado sin fechas/cuentas. V2, recibos/consentimientos/planes históricos intactos. Ensayo local de dos cuentas con SDK Stripe para firmas, almacenamiento simulado y recuperación durable; resultados y límites en docs/COMMERCIAL_INTEGRATED_FIN_RESULTS.md. Protocolo propuesto, fuentes jurídicas no obtenidas por HTTP403; aceptación/cotejo privado04 y verificación real pendientes del propietario. Una sola secuencia en docs/COMMERCIAL_FINANCIAL_LEGAL_V3.md; no hay autorización FIN/48h/cuentas, secretos/IAM/deploy o cobros. Avisos5 días, cancelación inmediata, fiscalidad/custodia/privacidad/atención siguen abiertos. Defaults y observación histórica00014-vog cerrados; no repetición de auditorías históricas ni rediseño. |
| ⬜ | Gestiones de suscripción al volver a Gratis | Observación de PR55 aplazada por el propietario: distinguir administración activa, historial financiero y resolución de pagos sin impedir gestiones legítimas; sin modificar el comportamiento en el cierre |
| ⬜ | Aceptación manual de bienvenida opcional | PR55: ausencia observada, comprobación15 sin realizar; no aprobada ni corregida en este cierre. El propietario acepta avanzar y aplazar su revisión |

B.3c.1 permanece pausada en feature/history-scoped-events-shift-v2, commit 773c2d2.
No se utiliza como base comercial y no se autoriza B.3c.2/B.4/4C.

## Diseño y funcionalidades aplazados tras la aceptación parcial de PR53

El propietario acepta continuar hacia la comercialización sobre
`03b4dc6666a4c78f5dcc23aa835ed70a100f4a39`, con **8/15 comprobaciones aprobadas**.
Los casos restantes no se presentan como aprobados. Estas tareas quedan para
entregas posteriores; este cierre no cambia su implementación ni autoriza publicación,
activaciones o usuarios externos.

| Estado | Tarea pendiente |
| --- | --- |
| ⬜ | Hacer más notoria la transición de entrada al Planner e incorporar una pantalla de carga agradable. |
| ⬜ | Mejorar los tamaños y las familias tipográficas. |
| ⬜ | Utilizar las tonalidades actuales del modo completo como modalidad predeterminada y aplicar fondos de colores sólidos al activar «Aplicar a toda la interfaz». |
| ⬜ | Mencionar Mi cuenta al final de la guía introductoria. |
| 🔄 | Rediseñar visualmente Mi cuenta. PR55 reorganiza apartados y superficies dentro del alcance de suscripciones; diseño general pendiente; aceptación visual acotada de PR55 comunicada por el propietario. |
| ⬜ | Retirar los accesos mediante iconos de ajustes dentro de las ventanas de edición, preservando las protecciones y las vías necesarias de recuperación. |
| ⬜ | Corregir la desaparición momentánea de la tarjeta «Metas con dirección» durante el desplazamiento rápido. |

El parpadeo de «Metas con dirección» permanece abierto. Las pruebas sintéticas
anteriores no acreditan su resolución en las condiciones observadas por el propietario.

## Diseño aplazado tras la aceptación local de PR57

El propietario completó 6/6 sobre c3030b2 y acepta avanzar sin otra iteración
visual. Las siguientes mejoras quedan para la etapa general de diseño; no
sustituyen las siete tareas PR53 ni reabren la aceptación local de PR57.

| Estado | Tarea pendiente |
| --- | --- |
| ⬜ | Perfeccionar visualmente la pantalla de carga del candidato financiero. |
| ⬜ | Mejorar la estética del modal Premium. |
| ⬜ | Dar mayor énfasis al consentimiento y explicar con más claridad cuándo está disponible Continuar al pago. |

## Etapa A · desarrollo seguro

| Estado | Trabajo | Evidencia / siguiente paso |
| --- | --- | --- |
| ✅ | Base de regresión automatizada | PR #1; datos sintéticos y arnés sobre app.js |
| ✅ | Validación/importación de respaldos y recuperación local (BUG-02/03) | PR #2 fusionada; compatibilidad histórica 0.1–0.9 |
| ✅ | Guardado confirmado y cambios pendientes (BUG-01) | PR #3 fusionada; reintento, exportación y avisos |
| ✅ | Límites del día y dependencias (BUG-04) | PR #4 fusionada; base main 7a05350 |
| ✅ | Publicación actual del prototipo en GitHub Pages | Confirmada por el propietario; no es alojamiento comercial |
| ✅ | BUG-05 fase 1: contrato histórico, compatibilidad y pruebas | PR #5 fusionada; main 5e1f683; reproducción pública todavía fallida |
| ✅ | BUG-05 fase 2: motor y codec aislados | PR #6 fusionada; main 31f2ae3; sin activación pública |
| ✅ | BUG-05 fase 3: lectura y progreso históricos | PR #7 fusionada; main 4324abc. Laboratorio aislado; Planner sigue en v1 |
| ✅ | BUG-05 fase 4A: integración y persistencia simuladas | PR #8 fusionada; main 470212c; sin activación pública |
| ✅ | BUG-05 fase 4B.1: arquitectura y migración sintética | PR #9 fusionada; main 52dbe4d; IndexedDB aislado, sin activación |
| ✅ | BUG-05 fase 4B.2: base de compatibilidad experimental | PR #10 fusionada; main 35ca45c. Borrado físico y paridad React completa siguen abiertos |
| ✅ | BUG-05 fase 4B.3: preparación técnica aislada | PR #11 fusionada, main d1dae11; incremental/Worker, recuperación y capacidad. No preparado para 4C |
| ✅ | BUG-05 fase 4B.3b · A: autoridad persistente | PR #12 fusionada, main cc1d901; manifiesto/cadena, vigilancia y barrera física 2, solo laboratorio |
| ✅ | BUG-05 fase 4B.3b · B.1: metas y revisiones por alcance | PR #13 fusionada, main 0e9e25c; sin activación pública |
| ✅ | BUG-05 fase 4B.3b · B.2: rutinas por alcance | PR #14 fusionada, main 33bd80a; creación/edición/eliminación aisladas. Límites conservadores; centinela corregido en B.3a.1 y límites de captura documentados en CALENDAR_HARDENING |
| ✅ | BUG-05 fase 4B.3b · B.3a: demostración del calendario | PR #15 fusionada, main beff908; motor puro, sin activación pública |
| ✅ | BUG-05 B.3a.1: alternativas y garantías locales | PR #16 fusionada, main 13ee9d1; catálogo seguro, cobertura semanal local y guardas de captura/zona |
| ✅ | BUG-05 B.3b.1: creación por alcance | PR #17 fusionada, main c61e6ac; calendario, recuperación y capacidad aislados |
| ✅ | BUG-05 B.3b.2: edición y segmentación por alcance | PR #18 fusionada, main 721ce2d; solo infraestructura experimental |
| 🔄 | BUG-05 B.3c.1: desplazamiento experimental | Pausado y conservado en 773c2d2, rama independiente; sin integración comercial |
| ⬜ | BUG-05 fase 4B.3b · B.4: adopción por alcance | Tramo nuevo explícito, conservación de legado y evidencias |
| ⬜ | Otros bloqueos antes de 4C | Privacidad aprobada, paridad React, fuentes grandes/cadenas largas y otros motores/dispositivos |
| ⬜ | BUG-05 fase 4C: integración y activación por etapas | Solo tras cerrar matriz, previsualización, respaldos/reversión y autorización explícita |
| ⬜ | Automatizar pruebas en GitHub Actions | Separar pruebas que deben pasar y error conocido explícito; no ocultarlo |
| ⬜ | Entorno de previsualización por PR | Aislado de datos y publicación de producción |
| ⬜ | Organizar tareas y solicitudes de funcionalidades | Issues, prioridades, criterios de aceptación y relación con PR |
| ⬜ | Ampliar pruebas visuales, móviles y accesibilidad | Hay comprobaciones Chromium previas; falta cobertura amplia automatizada |
| ⬜ | Modularizar gradualmente | Extracciones pequeñas protegidas por regresión; sin refactorización general |
| ⬜ | Continuar funciones y diseños | Priorizar con usuarios tras estabilización, conservar accesibilidad y paletas |

## Etapa B · aplicación pública y comercial

| Estado | Trabajo | Decisiones necesarias |
| --- | --- | --- |
| ⬜ | Público objetivo y propuesta de valor | Validación de necesidades y posicionamiento |
| ⬜ | Free y Pro | Límites, precio y funciones; todavía no implementados |
| ⬜ | Onboarding y experiencia pública | Primera sesión, ayuda y recuperación comprensible |
| ⬜ | Dominio y alojamiento comercial | Disponibilidad, despliegues y operación |
| ⬜ | Cuentas, autenticación y seguridad | Modelo de identidad y amenazas, sesiones y acceso |
| ⬜ | Almacenamiento remoto, sincronización y recuperación | Conflictos, cifrado, copias y restauración; hoy los datos son locales |
| ⬜ | Suscripciones y pagos | Proveedor, facturación, impuestos y cancelaciones |
| ⬜ | Privacidad, cumplimiento legal y costes | Consentimiento, retención, derechos, proveedores y presupuesto |
| ⬜ | Beta pública | Soporte, métricas respetuosas con privacidad y criterios de salida |
| ⬜ | Difusión y lanzamiento | Canales y comunicación tras validar fiabilidad |
| ⬜ | Evolución comercial | Costes operativos, mantenimiento y nuevas necesidades |

La etapa B requiere decisiones de producto y seguridad propias. Este roadmap no
introduce cuentas, servicios externos, pagos ni sincronización de calendarios.
