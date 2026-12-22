# Candidato financiero integrado · Staging / PR57

> Para la siguiente ventana, usar el [procedimiento actualizado](COMMERCIAL_FINANCIAL_NEXT_TRIAL.md).
> Los ejemplos históricos de operación financiera requieren ahora rutas explícitas de plan
> guardado, configuración y, cuando corresponda, selección legal y comando. La preparación
> es una acción separada. El flujo de datos y Hosting mantiene sus propias autorizaciones.


**Ruta legal actual:** [documentos públicos Staging](COMMERCIAL_STAGING_PUBLIC_LEGAL.md).
Antes de los bloques operativos de esta guía, completar revisión/aprobación pública
nueva y selección versión3. Para las futuras órdenes financieras usar
`--selection billing/fin-v3-public-selection.local.json`; no reutilizar permisos o
hashes del candidato privado PR66. No iniciar ahora cuentas/ventana ni ejecutar
servicios. Se conserva todo el procedimiento financiero existente y sus consentimientos.


**Preparación funcional, no autorización de operaciones reales.** Base PR56
fusionada en `d8ff752784472fabc9b37de471aaceb93b83cfdb`. Rama
`feat/commercial-financial-staging-v1`. No hay claves nuevas, cuentas, recursos,
lecturas autenticadas de Stripe, despliegues o pagos ejecutados por Codex.

La inspección real de configuración aceptada por el propietario en PR56 se
[conserva íntegra](COMMERCIAL_STRIPE_SANDBOX_RESULTS.md). No se repite ni se
convierte en aceptación de estos endpoints. `remotev1-00014-vog` continúa como
observación histórica cerrada, sin auditoría nueva ni modificación de su identidad.
La [propuesta anterior](COMMERCIAL_FINANCIAL_STAGING_PLAN.md) se concreta aquí;
no se considera una autorización previa de este candidato.

**Cierre local:** el propietario aprobó 6/6 comprobaciones de fluidez sobre
`c3030b21477839511658e25dac889dc1fc93f6a4`. Junto a las aceptaciones anteriores,
completa la aceptación local de PR57; el candidato está listo para su revisión y
merge por el propietario, manteniendo la PR en borrador. La siguiente etapa es
la preparación legal y operativa de FIN-1/FIN-2 mediante el procedimiento A/B/C
existente. No equivale a aceptación integrada de Stripe/Firebase ni jurídica.

## Componentes y límites

Continuación tras PR64: diseño de los cinco documentos v3 cerrado visualmente por
el propietario. [Selección protegida y diagnóstico local](COMMERCIAL_FINANCIAL_LEGAL_V3.md)
preparados, sin activar v3 para FIN o Hosting. La conformidad visual no sustituye
datos/aprobación exacta, procedimientos operativos o permisos independientes.
Por defecto esta preparación sigue seleccionando v2 y no cambia los planes anteriores.

- `financial-staging-plan.cjs`: artefactos Node22 de ensayo y recuperación cerrada,
  manifiesto privado con commit, fuentes, locks, bytes, proyecto, identidades,
  catálogo, versiones numéricas de secretos, condiciones y permiso de apertura/deploy
  de hasta48h. No es cierre automático del servicio o de suscripciones.
  Misma configuración/ruta/commit produce el mismo plan; cambios bloquean la
  reutilización. Los archivos anteriores distintos se conservan; no se sobrescriben.
- `financial-staging-ops.cjs`: solo planificación por defecto. Cada acción exige
  Node22, árbol limpio, plan fresco, consentimiento propio y hashes completos.
  Deploy exige además release y montaje de secretos aprobados. Sin reintentos,
  borrado, ampliación IAM o rollback automáticos. Consulta previa por hash del
  recurso;404 solo es ausencia si el proveedor devuelve `NOT_FOUND`;403 es desconocido.
- Transporte gcloud: builder dedicado, runtime propio por función, repo/fuentes
  existentes fijados, Node22/us-central1,512MiB,CPU0.3333,min0/max1/concurrencia1,
  timeout120s. Firebase CLI **no** despliega Functions. No se cambian Actions/Pages.
- Inspección de cada función: Function/Build, SA/secretos/capacidad, revisión única
  Ready, ambiente efectivo, ZIP aprobado, digest/procedencia de Run/Artifact
  Registry e invocación de transporte. Reutiliza equivalencias estrictas ya
  verificadas en PR35; no imprime valores de entorno. Datos inesperados bloquean.
- Secretos separados y proveedor webhook sin `createCustomer`, `createCheckout`
  o `portal`. Las claves de runtime deben ser restringidas `rk_test_`; no se
  admite una clave de usuario en la variable de conciliación ni ambas variables
  presentes. El contenido de una clave no permite inspeccionar sus permisos:
  **el propietario debe revisar la matriz en Stripe**; no se afirma que el código
  pueda certificar la granularidad de una credencial cruzada con el mismo formato.
- Controles financieros `billingControl/sandbox` y `billingAccess/{uid}` con CAS,
  recibos de administración y comandos estables. No modifican datos/admisiones.
  El recibo está vinculado a configuración/UID y permite recuperar el mismo comando, sin inventar otro ID
  para eludir un estado incierto. Un recibo recuperado se compara además con el
  estado actual: si hubo otra transición, se informa la diferencia sin afirmar
  que el cierre antiguo sigue vigente. Solo initialize admite cuentas nuevas verificadas
  creadas después de la fecha de preparación, sin relaciones o membresías previas.
- `financial-data-release.cjs`: plan y autorizaciones **de datos separados**, base
  cerrada observada00014, presupuesto/política existentes, admisión solo FIN-1/FIN-2.
  El artefacto limita por UID aun si un miembro histórico siguiera marcado enabled.
  No reinicia reservas, cuotas, recibos o miembros; no amplía el máximo20 existente.
- Mi cuenta reutiliza el panel de PR55, puerto Firebase/Auth/App Check real y
  journal durable por cuenta. Una operación enviada conserva ID y consentimiento
  tras pérdida de respuesta/recarga; otra pestaña no sustituye su contenido.
  Sin IndexedDB no inicia un nuevo comando financiero; consulta e informe siguen
  independientes del montaje del Planner. No persiste tokens o URLs de Stripe.
- Solo la respuesta del servidor muestra el plan confirmado; el redirect no otorga
  Premium. El permiso de nueva foto siempre se vuelve a consultar al almacén y
  este valida el derecho v1 `payments-backend`. Se conservan fotografías previas y
  texto al perder beneficios. Gestión financiera legítima puede seguir con datos
  pausados; no depende de la disponibilidad de IndexedDB para consultar el estado.

Defaults de `billing/settings.json`, `billing/sandbox.json`, beta y cliente
habitual cerrados; no se importa el puerto financiero en Hosting habitual.
La variante de ensayo es otra compilación revisada, no un cambio a esos defaults.

## Revisión de contratación y actualización del plan

Mi cuenta no pide aceptar por adelantado. Obtener Premium, también con un Checkout abierto,
abre una revisión nativa de Fullhouse con precio99MXN/mes inclusivo, beneficios,
renovación, gestión y documentos. La casilla empieza vacía; abrir/cerrar, marcarla
o consultar los textos no crea Customer, sesión Checkout o comando financiero.
Solo Continuar al pago comprueba el estado vigente, protege el comando durable
y realiza la petición. Una ventana de preparación informa mientras se comprueba;
si se cierra antes de enviar, no se inicia otro pago.
Privacidad está disponible separadamente del consentimiento contractual.

La presentación y la autorización de envío son distintas. Una oferta previamente
validada permite abrir el modal aunque haya vencido su consulta. El mero foco o
visibilidad no invalida esa presentación ni el consentimiento de los mismos
textos/cuenta. La consulta ordinaria no cambia el estado canónico por un aviso
persistente ni deshabilita la oferta. Solo una invalidación real, error,
autorización perdida o condiciones distintas bloquea el paso correspondiente.

Antes de enviar, se exige respuesta vigente, cuenta activa, precio/política/hash
legal/permisos y consentimiento coincidentes. Se comprueba de nuevo tras proteger
el intento durable; una carrera no envía ni sustituye su contenido. Si la respuesta
cambia política o documentos, la casilla se desmarca y debe revisarse. Recuperar
una consulta idéntica rehabilita la acción automáticamente, sin alternar la casilla.

Siguen vigentes la expiración30s, deduplicación, epochs, separación automática
mínima5s y backoff60s. Foco/visibilidad y el ciclo visible30s consultan solo cuando
hace falta; un canal del mismo UID/proyecto invalida cambios pertinentes. Una
respuesta anterior a una invalidación no autoriza. No hay consultas de otras
cuentas, nuevas cuotas o sincronización en tiempo real. Los errores se explican
también dentro del modal; no se presentan copias antiguas como pago confirmado.

El servidor diferencia Free inicial, Checkout abierto, suscripción pendiente,
pagada/cancelación programada y suscripción terminada con historial. Un Customer
por sí solo no muestra Administrar suscripción. Un Checkout abierto se recupera,
no se duplica; una suscripción sin resolver abre gestión y evita otra contratación.
El historial financiero sigue disponible al terminar cuando está acreditado.
Los permisos de foto siguen dependiendo del almacén, nunca de esta caché.

Reactivar renovación **abre el Portal existente**, sin un nuevo método monetario
ni permisos Stripe adicionales. Solo se ofrece para un período pagado vigente
con cancelación programada y sin bloqueos de revisión. La interfaz no declara
reactivación hasta recibir el estado del servidor. El simulador conserva la misma
suscripción, factura y fechas. La capacidad efectiva del Portal Sandbox requiere
la futura aceptación; si no ofrece reactivación, detener ese paso y comunicarlo,
sin cambiar configuración ni simular éxito.

La gestión general del Portal es secundaria frente a Reactivar renovación cuando
existe cancelación programada. Ambas rutas usan la misma relación y operación
portal; no se añadió un método de escritura Stripe. Mi cuenta muestra **Membresía
activa**, **Renovación cancelada** o **Membresía finalizada** según el servidor,
sin llamar nuevo pago a una reactivación. El Portal simulado solo confirma la
reactivación tras la respuesta y lectura canónica coincidente del mismo período.
Un redirect o una apertura no prueban una acción: el candidato real conserva
solo el estado canónico mientras no tenga evidencia causal suficiente.

## Arranque financiero sin destello

Solo el demo financiero y el candidato financiero real incluyen el logotipo y
carga desde su HTML inicial. La CSS oculta la presentación mientras se resuelve
el acceso y el Planner. El pequeño controlador se sirve en los archivos de
configuración **ya existentes**, sin nuevas rutas públicas ni cambios del servidor.
Se libera al resolver, sin duración mínima; la transición respeta movimiento
reducido. A los10s ofrece recuperación explícita. Hay explicación sin JavaScript.

Se distinguen sesión ausente, restaurada, inválida, conexión fallida y recuperación.
El fallo de conexión conserva la capacidad ficticia y permite reintentar; una
respuesta de sesión inválida retira solo esa capacidad, nunca las bases/candidatos.
La persistencia de Firebase Auth sigue siendo browserSessionPersistence; el
arranque equivalente del candidato fue preparado y compilado, sin sesión real
nueva ni publicación. El laboratorio público y el Hosting habitual no cambian.

## Condiciones y páginas

**Integración actual tras PR65:** la [ruta v3 protegida](COMMERCIAL_FINANCIAL_LEGAL_V3.md)
reutiliza los cinco HTML revisados, sin cambiar v2 por defecto. Requiere contenido
exacto, protocolo manual, adopción técnica, publicación y despliegue independientes.
Permite preparar primero un candidato cerrado **sin** ventana ni cuentas; después
el mismo flujo A/B/C admite la selección explícita para el ensayo autorizado.
Pruebas y límites de integración local: [informe](COMMERCIAL_INTEGRATED_FIN_RESULTS.md).
Los párrafos v2 siguientes conservan el contexto histórico, no autorizan publicarlo.

Se generan `/terms/`, `/privacy/`, `/subscriptions/`, `/refunds/` y `/support/`.
Versión sandbox-terms-v2, fecha12dic2026, índice navegable y secciones numeradas.
Textos revisables en español en `commercial/legal-content.cjs`; HTML escapado,
sin JavaScript o recursos externos propios. Son **borradores**, no certificación
normativa ni condiciones comerciales definitivas.

Antes de abrir Checkout el propietario debe aportar y aprobar privadamente:
responsable, domicilio, soporte, contacto de privacidad e información fiscal.
Faltan decisiones sobre obligaciones aplicables, comprobantes, plazos de custodia
financiera y ejercicio de derechos. No se inventan estos datos. La aprobación
se limita al ensayo sintético Sandbox; los flags de validación legal/fiscal
comercial de la política siguen pendientes.

El precio es99MXN/mes inclusivo, renovación automática consentida, sin prueba o
descuentos. Cancelar la renovación impide el siguiente período y conserva el
período pagado; una terminación inmediata/legal se tramita por separado. Reembolso
parcial conserva servicio; total vigente obliga a resolver próximas renovaciones
sin borrar avances. El servidor exige el hash de la política **y del conjunto de
textos/datos legales**; borrador, consentimiento ausente o versión distinta bloquean.

El refinamiento19c43a3 introdujo los textos v2. Esta revisión de fluidez
**conserva esos cinco documentos y su huella**, aceptados favorablemente por el
propietario como borradores; no es aprobación jurídica definitiva. Cambian los
bytes del cliente y la fuente/commit fijados en los planes. **Regenerar
artefactos y planes** después del commit final, revisar sus hashes completos y
obtener autorizaciones nuevas. Los planes anteriores quedan como historia,
sin autorizar esta versión. La aceptación3/3 del contrato backend sobre19c43a3
se conserva porque no se editaron servidor, permisos o contrato emulado. Un intento pendiente conserva ID, base legal
y contenido originales: si no coinciden con las condiciones nuevas, se bloquea
su sustitución y requiere exportación/revisión explícita; no se reescribe.
La base cerrada histórica ad46/00014-vog y sus locks no se recalculan.

Publicar y revisar las páginas aprobadas antes de Checkout y configurar en Stripe
sus URLs reales. Este código no modifica el perfil, precio, Portal o métodos ya
verificados. Opciones de aviso/`invoice.upcoming` no acreditan entrega de correo ni
el plazo exacto7d; conservar esa comprobación independiente y soporte verificable.

## Matriz Stripe y Google Cloud

| Credencial de Secret Manager | Operaciones del SDK / permiso requerido en Stripe |
| --- | --- |
| `FULLHOUSE_STRIPE_SANDBOX_USER_KEY` | Read de Account, Products, Prices, Portal/configuración, Payment Method Configurations; Customer/Subscription/Invoice/InvoicePayments/PaymentIntent/Charge/Refund/Dispute y Checkout para consultas canónicas. Write necesario para crear Customer, Checkout Session y Customer Portal Session |
| `FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY` | **Solo Read**: Account, Customer, Checkout Session, Subscription, Invoice/InvoicePayments, PaymentIntent, Charge, Refund y Dispute. Sin creación de sesiones/clientes |
| `FULLHOUSE_STRIPE_SANDBOX_WEBHOOK` | Firma del destino Dashboard aprobado, no una clave API ni secreto de Stripe CLI |

Seleccionar Sandbox `acct_1Ukyj3JZxBh02Pkh`, no live. Las categorías de permisos
pueden agrupar varios métodos: no se presume un permiso «solo crear» que Stripe
no ofrezca. Customer Portal Write puede incluir más operaciones que crear sesión;
revisar la agrupación exacta en la interfaz y conservar únicamente la necesaria.
InvoicePayments puede estar agrupado con Invoices. No crear permisos inventados;
si aparece una dependencia no cubierta, detener y revisar ese diff. No conceder
Products/Prices/Subscriptions/Refunds/Tax Write. Events Read no es necesario para
el runtime, aunque se utilizó en los diagnósticos históricos.

| Identidad / recurso | Diff mínimo propuesto, todavía no aplicado |
| --- | --- |
| `fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com` | Cuatro permisos Firestore de la propuesta existente: databases.get, entities.get/create/update. `firebaseauth.users.get` para revocación. Secret Accessor solo en USER |
| `fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com` | Los mismos cuatro permisos Firestore; Secret Accessor solo en RECONCILE y WEBHOOK; sin Auth/Storage/delete |
| Operador | actAs sobre ambas SA; permisos Functions get/create/update/sourceCodeSet/operaciones y uso de servicios, Run get/getIamPolicy y, por autorización aparte, setIamPolicy sobre cada servicio financiero. Reads Build/Artifact Registry/fuentes y permisos de subida existentes; Auth get para verificar FIN-1/FIN-2; cuatro permisos Firestore para controles financieros |
| Preparación de secretos | Crear cada secreto y añadir su versión con autorización propia; revisión de metadata de secretos/versiones. No requiere darle al builder acceso a los valores |
| Builder/servicios administrados | Reutilizar builder dedicado, repositorio y bucket existentes. No fallback Compute/Editor ni grants supuestos a Functions/Run/Build/otras SA |

Firestore IAM no restringe estas colecciones; es un alcance de base/proyecto con
código confiable. Mantener deny-all cliente para documentos financieros. Ningún
rol Owner/Editor/Token Creator, claves JSON, Storage o eliminación para los nuevos
runtimes. Las cinco páginas son públicas; secretos y manifiestos privados jamás
forman parte de Hosting. El binding público de invocación debe aprobarse sobre
cada servicio, con Auth/App Check o firma exigidos por la aplicación.

## Procedimiento único del propietario

Son tres bloques operativos. **Los comandos siguientes no deben ejecutarse ahora**:
requieren aprobar el commit final, recursos, permisos y cada acción que muta o
lee servicios reales. No pedir secretos por chat ni reutilizar las claves expiradas.

### A. Preparación y decisiones antes de cualquier apertura

**Preparación sin reloj, etapa actual:** seguir los pasos1–3 de la
[guía integrada v3](COMMERCIAL_FINANCIAL_LEGAL_V3.md), con revisión privada04 y
consentimientos independientes. No generar ahora configuración temporal, cuentas,
fechas o ventana48h. Codex no lee la ficha o revisión reales. El protocolo manual
propuesto requiere revisión/aceptación, no solo conformidad visual.

El recorrido A/B/C posterior se conserva para una única ventana integrada. Sus
órdenes `financial-staging-ops.cjs` deben añadir
`--selection billing/fin-v3-selection.local.json` (también cierre y recuperación),
tras las autorizaciones de la guía nueva. No usar `build:financial-staging` para v3:
su CLI histórico sigue bloqueado. Preparar Hosting mediante
`prepare-financial-v3.cjs --hosting-plan`, ligado al plan y aprobación trial exactos.
El runner `deploy-financial-hosting.cjs` exige otro consentimiento para publicar esos
bytes. Nada se ejecuta por seguir la documentación o por aceptar el diseño.

1. Solo después de aprobar textos/datos, versión y preparación operativa, y de
   autorizar expresamente iniciar la ventana, usar en Cloud Shell el commit
   final comunicado, sin descartar cambios; conservar configs privadas anteriores.
   Crear la configuración antes de registrar FIN-1/FIN-2 para fijar el inicio real
   de la ventana. No usar A/B/C/D/MAIL-1 ni recrear E.

   Las pruebas locales y la aceptación del propietario ya están completadas.
   Los comandos de comprobación siguientes quedan como referencia reproducible;
   no requieren repetición por este cierre documental. Reutilizar la evidencia
   de componentes intactos y preparar las decisiones legales/operativas antes de
   solicitar cada autorización real.

   ```sh
   cd ~/fullhouse
   git status --short
   git fetch origin
   git switch --detach COMMIT_APROBADO_POR_EL_PROPIETARIO
   git log -1 --format='%H'
   nvm install 24.22.1
   nvm use 24.22.1
   npm ci --ignore-scripts
   npm ci --prefix billing --ignore-scripts
   nvm install 22.23.5
   nvm use 22.23.5
   npm ci --prefix remote --ignore-scripts --engine-strict
   nvm use 24.22.1
   npm run check:billing
   npm run check:remote-client
   npm run test:financial-fluency
   ```

   Backend ya aceptado por el propietario3/3 sobre19c43a3,12337.355286ms,
   solo demo-fullhouse-remote. No repetir emuladores en esta revisión cliente.
   Si los locks ya están instalados, no se requiere otra instalación por estos
   cambios: solo se ampliaron comandos de pruebas. Mantener la evidencia anterior
   y el bloqueo de cualquier operación real hasta su autorización independiente.

2. Copiar el ejemplo **solo si no existe** la configuración privada:

   ```sh
   test ! -e billing/financial-staging.local.json && node <<'NODE'
   const fs=require('node:fs'),crypto=require('node:crypto');
   const c=JSON.parse(fs.readFileSync('billing/financial-staging.example.json','utf8'));
   c.trialId=crypto.randomUUID();c.createdAtMs=Date.now();c.expiresAtMs=c.createdAtMs+48*3600000;
   fs.writeFileSync('billing/financial-staging.local.json',JSON.stringify(c,null,2)+'\n',{flag:'wx',mode:0o600});
   NODE
   git check-ignore billing/financial-staging.local.json
   ```

   Aún no es un plan ejecutable. **Antes de generar el plan final**, obtener
   autorización independiente para registrar y verificar FIN-1/FIN-2 mediante
   el cliente Auth habitual con buzones controlados. Su creación debe ser posterior
   al createdAtMs ya fijado; no hay admisión de datos o financiera por registrarse.
   No realizar esta alta durante la preparación de Codex. Editar después el
   archivo privadamente: UID de esas dos cuentas nuevas verificadas; UID históricos
   protegidos A/B/C/D/MAIL-1, opcionalmente E; versiones numéricas previstas de los
   tres secretos; `legal.details` con responsible/address/supportEmail/privacyEmail/
   fiscalDisclosure reales revisados y `legal.approved:true` únicamente tras aprobar
   textos/datos. No escribir contraseñas, claves o tokens allí. No renovar fechas
   de un ensayo iniciado para eludir una expiración; conservar su plan/evidencia.

3. Con dependencias ya instaladas y los identificadores definidos, generar planes:

   ```sh
   nvm use 22.23.5
   node scripts/financial-staging-ops.cjs --plan --selection billing/fin-v3-selection.local.json
   node scripts/financial-staging-ops.cjs --plan --closed --selection billing/fin-v3-selection.local.json
   npm run plan:financial-data
   npm run test:financial-staging:startup
   ```

   La muestra no crea cuentas ni admite los UID de ejemplo. No hay red en esos planes. Revisar los JSON privados de
   `dist-financial-staging/plan.private.json` y `dist-financial-staging-closed/`;
   el plan de datos imprime hashes separados y base00014. Anotar los hashes
   **completos**, commit y variantes. Un cambio de commit, configuración, fuentes,
   textos o versiones exige carpeta/planes y consentimiento nuevos; no sobrescribir
   un plan previo distinto. Sin IDs nuevos válidos no se genera un plan de ensayo.

   Para Hosting, usar el paso4 de la guía v3: Node24, archivo Web público y
   `staging/private-beta-public.local.json` con `siteKey` de Fraud Defense. Su
   autorización de publicación debe señalar el **planHash trial**, no el candidato
   cerrado previo. Construir no publica; otro consentimiento/hash habilita el runner
   específico exclusivamente de Hosting. No introducir secretos en la compilación.

   Conservar carpetas y evidencias anteriores. Los defaults y el CLI histórico
   permanecen cerrados. Ni `legal.approved:true` ni el recibo de contenido exacto
   sustituyen las autorizaciones técnicas/de publicación/despliegue separadas.

### B. Ventana autorizada: recursos, identidad y despliegues cerrados

Aprobar primero el diff `billing/iam-proposal.json`. Confirmar solo recursos nuevos
afectados; no repetir auditorías generales. Ejemplos de comandos manuales,
**cada bloque de mutación requiere consentimiento independiente**:

```sh
gcloud iam service-accounts create fullhouse-billing-user --project=fullhouse-staging
gcloud iam service-accounts create fullhouse-billing-webhook --project=fullhouse-staging
```

Reutilizar un rol personalizado existente solo después de comprobar que contiene
exactamente los cuatro permisos indicados; si no, crear uno específico con esos
cuatro permisos, sin añadir list/delete o un rol amplio para resolver errores.
El permiso de Auth get es otro rol personalizado de un permiso para la SA
user. Tras revisar/aprobar la propuesta, generar solo sus descriptores locales:

```sh
node <<'NODE'
const fs=require('node:fs'),p=require('./billing/iam-proposal.json');
for(const [name,key] of [['state','runtimeFirestoreRole'],['auth','userAuthRole']])
  fs.writeFileSync('billing/financial-'+name+'-role.local.json',JSON.stringify(p[key],null,2)+'\n',{flag:'wx',mode:0o600});
NODE
```

Comandos concretos de IAM propuestos; no ejecutados y no autorizados por esta guía.
Si un rol o binding ya existe, inspeccionarlo en lugar de modificarlo ciegamente:

```sh
gcloud iam roles create fullhouseBillingStateV1 --project=fullhouse-staging --file=billing/financial-state-role.local.json
gcloud iam roles create fullhouseBillingAuthReadV1 --project=fullhouse-staging --file=billing/financial-auth-role.local.json
gcloud projects add-iam-policy-binding fullhouse-staging --member=serviceAccount:fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com --role=projects/fullhouse-staging/roles/fullhouseBillingStateV1
gcloud projects add-iam-policy-binding fullhouse-staging --member=serviceAccount:fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com --role=projects/fullhouse-staging/roles/fullhouseBillingStateV1
gcloud projects add-iam-policy-binding fullhouse-staging --member=serviceAccount:fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com --role=projects/fullhouse-staging/roles/fullhouseBillingAuthReadV1
```

ActAs del operador **sobre cada SA**, con identidad real introducida privadamente,
no publicada en Git:

```sh
IFS= read -r -p 'Correo de la cuenta operadora autorizada: ' fullhouse_operator_email
gcloud iam service-accounts add-iam-policy-binding fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com --project=fullhouse-staging --member="user:$fullhouse_operator_email" --role=roles/iam.serviceAccountUser
gcloud iam service-accounts add-iam-policy-binding fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com --project=fullhouse-staging --member="user:$fullhouse_operator_email" --role=roles/iam.serviceAccountUser
unset fullhouse_operator_email
```

Secret Accessor **sobre cada secreto concreto**, después de crear las versiones
por el procedimiento siguiente:

```sh
gcloud secrets add-iam-policy-binding FULLHOUSE_STRIPE_SANDBOX_USER_KEY --project=fullhouse-staging --member=serviceAccount:fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com --role=roles/secretmanager.secretAccessor
gcloud secrets add-iam-policy-binding FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY --project=fullhouse-staging --member=serviceAccount:fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com --role=roles/secretmanager.secretAccessor
gcloud secrets add-iam-policy-binding FULLHOUSE_STRIPE_SANDBOX_WEBHOOK --project=fullhouse-staging --member=serviceAccount:fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com --role=roles/secretmanager.secretAccessor
``` No copiar
roles del runtime de datos al financiero ni modificar sus grants históricos.

Para cada secreto nuevo aprobado (si ya existe, inspeccionar metadata y detener
la creación en vez de sustituir versiones):

```sh
gcloud secrets create FULLHOUSE_STRIPE_SANDBOX_USER_KEY --project=fullhouse-staging --replication-policy=user-managed --locations=us-central1
gcloud secrets create FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY --project=fullhouse-staging --replication-policy=user-managed --locations=us-central1
gcloud secrets create FULLHOUSE_STRIPE_SANDBOX_WEBHOOK --project=fullhouse-staging --replication-policy=user-managed --locations=us-central1
```

Crear las dos claves restringidas Sandbox con la matriz anterior, solo después
de autorización. Introducir cada valor mediante prompt oculto, sin archivos ni
historial; el nombre del secreto no es un secreto:

```sh
(
  set +x
  IFS= read -r -s -p 'Valor privado USER: ' fullhouse_private_key
  printf '\n'
  printf '%s' "$fullhouse_private_key" | gcloud secrets versions add FULLHOUSE_STRIPE_SANDBOX_USER_KEY --project=fullhouse-staging --data-file=-
  unset fullhouse_private_key
)
```

Repetir por separado para RECONCILE y WEBHOOK cambiando exclusivamente el nombre
fijo, con consentimiento propio; no pasar el valor como argumento o exportarlo.
No crear WEBHOOK con un valor ficticio. Registrar su destino Dashboard
`https://us-central1-fullhouse-staging.cloudfunctions.net/billingWebhookV1`, API
`2026-11-18.endive`, eventos de la [lista existente](COMMERCIAL_FINANCIAL_STAGING_PLAN.md#orden-dentro-de-la-ventana-autorizada), inicialmente deshabilitado,
y guardar **ese** secreto de firma. Si Dashboard exige un endpoint ya existente,
aprobar primero el deploy de recuperación cerrada sin secretos; después registrar
el destino y preparar el ensayo. No usar Stripe CLI/debug como aceptación real.

Verificar las versiones creadas sin mostrar valores, grants exactos de
`billing/iam-proposal.json` y permisos del operador. Si difieren de las previstas,
conservar el plan y preparar otro; nunca usar latest. Preservar identidades
administradas/build/fuentes actuales. El operador utilizará sesión gcloud, sin ADC
JSON ni impersonación del runtime.

Autorizar después cada acción financiera. Para una lectura prevista:

```sh
FULLHOUSE_AUTHORIZE_FINANCIAL=fullhouse-staging:inspect-controls \
FULLHOUSE_APPROVED_FINANCIAL_PLAN=HASH_PLAN_TRIAL_64 \
node scripts/financial-staging-ops.cjs --inspect-controls
```

Inicializar controles financieros deshabilitados **antes** de admitir las cuentas
en datos. FIN-1/FIN-2 ya deben estar registradas/verificadas según A2, sin publicar
UID/correos y sin relaciones o membresías previas. Initialize comprueba su fecha
de creación posterior a la preparación y su condición de cuentas nuevas. El archivo ignorado `billing/financial-command.local.json` contiene solo:

```json
{"action":"initialize","operationId":"UUID_NUEVO_ESTABLE","expectedStateHash":"STATE_HASH_64"}
```

Obtener su hash sin modificarlo:

```sh
node -e "const fs=require('node:fs'),p=require('./scripts/financial-staging-plan.cjs');console.log(p.hash(p.canonical(JSON.parse(fs.readFileSync('billing/financial-command.local.json','utf8')))))"
```

Ejecutar `--initialize` con consentimiento independiente de esa acción,
`FULLHOUSE_APPROVED_FINANCIAL_PLAN` y `FULLHOUSE_APPROVED_FINANCIAL_COMMAND` igual
al hash anterior. Repetir el mismo archivo para recuperar un recibo incierto;
si hay conflicto de estado, inspeccionar antes de preparar otro consentimiento.
Un resultado `financial-receipt-recovered-current-state-differs` conserva el recibo
pero informa los flags actuales por separado; no demuestra que el cierre antiguo
continúe vigente ni vuelve a aplicar la transición.

Describir `--describe-user` / `--describe-webhook`, cada una con su autorización
`fullhouse-staging:describe-user` o `:describe-webhook`. Revisar `targetHash` y
estado; no sustituir recursos desconocidos. Para el deploy autorizado de usuario:

```sh
FULLHOUSE_AUTHORIZE_FINANCIAL=fullhouse-staging:deploy-user \
FULLHOUSE_APPROVED_FINANCIAL_PLAN=HASH_PLAN_TRIAL_64 \
FULLHOUSE_APPROVED_FINANCIAL_RELEASE=HASH_RELEASE_TRIAL_64 \
FULLHOUSE_AUTHORIZE_SECRET_MOUNTS=HASH_RELEASE_TRIAL_64 \
FULLHOUSE_APPROVED_FINANCIAL_TARGET=HASH_TARGET_64 \
node scripts/financial-staging-ops.cjs --deploy-user
```

Repetir explícitamente con `deploy-webhook` y su targetHash. No hay retries, IAM
ni borrados automáticos. Si el despliegue queda creado pero falta invocación,
`financial-deployed-awaiting-invoker-authorization` y `readyForActivation:false`
indican **publicación aún no aceptada**, no un nuevo deploy necesario. Autorizar
entonces exclusivamente el binding de transporte correspondiente:

```sh
gcloud run services add-iam-policy-binding billingv1 --project=fullhouse-staging --region=us-central1 --member=allUsers --role=roles/run.invoker
gcloud run services add-iam-policy-binding billingwebhookv1 --project=fullhouse-staging --region=us-central1 --member=allUsers --role=roles/run.invoker
```

Después `--inspect-user` y `--inspect-webhook` con sus aprobaciones propias deben
confirmar los siete controles de cada función. Un deploy interrumpido se inspecciona;
no se reintenta ni se elimina. Cuentas, datos y controles deben seguir cerrados.
Publicación Hosting exclusivamente con consentimiento propio:
`npx firebase deploy --project fullhouse-staging --config firebase.financial-staging.json --only hosting`.
Comparar artefacto y rutas legales servidas; usar únicamente fullhouse-staging.web.app.

### C. Un recorrido FIN-1/FIN-2, seguido del cierre

Antes de abrir pagos, iniciar FIN-1 y usar «Ensayo de acceso financiero» en el
panel, aceptar la comprobación de cuatro respuestas y pulsar Comprobar Auth y
App Check. Con controles financieros cerrados: valid-both503; Auth ausente con
App Check válido401; App Check ausente/inválido con Auth válido401. Descargar
comprobación segura; no contiene credenciales ni demuestra ausencia de escrituras.
Resultados inesperados bloquean apertura. No se reutiliza la aceptación Auth de
remoteV1 como prueba de estos endpoints financieros.

Abrir datos requiere una aprobación **distinta**. Usar
`node scripts/financial-data-release.cjs --ACCION`, con el contrato existente de
variables `FULLHOUSE_AUTHORIZE_PRIVATE_BETA=fullhouse-staging:ACCION`,
`FULLHOUSE_APPROVED_BETA_PLAN`, `FULLHOUSE_APPROVED_BETA_RELEASE` y, para cambios,
`FULLHOUSE_BETA_SYNTHETIC_POLICY_APPROVED=1`, `FULLHOUSE_APPROVED_BETA_STATE` y
`FULLHOUSE_APPROVED_BETA_COMMAND`. El comando privado de datos sigue siendo
`staging/private-beta-command.local.json`, formato `{action,uid,operationId}` y
hash canónico. Secuencia: `inspect-base`, `deploy`, `admissions`, `admit` FIN-1,
`admit` FIN-2, `pause-admissions`, `open-write`. Cada estado/hash se vuelve a leer
para el paso siguiente; no ejecutar initialize ni volver a admitir cuentas viejas.
El wrapper rechaza comandos de admisión/revocación dirigidos a otros UID. El plan
incluye la allowlist efectiva nueva y base00014; no usar el runner genérico con
sus precondiciones históricas00008. Global usage/reservas anteriores no se reinician.

Controles financieros: `open-management` y después `open-checkout`, cada acción
con comando `{action,operationId,expectedStateHash}`, hash propio y autorización
como initialize. Opening exige ambas funciones verificadas y condiciones completas;
Checkout exige además datos abiertos/admisiones cerradas y los dos miembros nuevos.
No falsear esos controles mientras remoteV1 está cerrado.

| Hacer | Observar y comunicar, sin contenido privado |
| --- | --- |
| Acceder FIN-1/FIN-2 desde la interfaz habitual | Free inicial y espacios independientes; ninguna cuenta histórica abierta |
| FIN-1 abre Obtener Premium, revisa el modal, consulta documentos >30s, vuelve y acepta Continuar al pago |99MXN/mes, tarjeta **de prueba** y renovación clara; abrir/volver/cancelar Checkout no otorga Premium |
| Pago de prueba aprobado aparte; esperar webhook firmado | Mi cuenta confirma Premium por servidor; evento/recibo/derecho vinculados, sin aceptar el redirect como prueba |
| Repetir el mismo evento y recuperar una respuesta perdida | Mismo ID de operación, sin segunda suscripción; ante incertidumbre usar la acción original o exportar su comando durable, nunca otro ID para eludirla |
| Guardar foto nueva en FIN-1; intentar en FIN-2 | Guardado confirmado/lectura privada y Free rechazado sin perder el original; las cuentas permanecen aisladas |
| Customer Portal de FIN-1: cancelar renovación | Premium permanece durante el período pagado. Gestión disponible si se pausan datos; no acceso a Customer de FIN-2 |
| Portal: intentar reactivar antes del fin pagado, con autorización propia | Misma suscripción/fechas, sin cobro duplicado; opción real pendiente de comprobar. Si no existe, detener; no cambiar Portal |
| Consultar recibos/avisos y buzón controlado | Separar configuración, evento y entrega efectiva; no afirmar expiración o recepción de avisos no observados |
| Cerrar y recuperar | Informe de controles/operaciones y snapshots protegidos; datos, reservas, uso y recibos conservados |

El informe del cliente es una observación segura para revisar, no certificación
independiente. La comparación protegida financiera cubre membresía/uso/cabeza,
relación/derecho y stagingAccess de los UID listados; **no** vuelve a recorrer cada
objeto/revisión histórica ni acredita igualdad física de todo un catálogo.
La custodia, expiración natural y obligaciones comerciales no se aceptan por inferencia.

## Cierre y recuperación

1. Acción financiera `pause` con comando/hash propios: solo cierra nuevos Checkout.
   Conciliar operaciones inciertas con sus IDs y recursos canónicos; no reembolsar
   o cancelar automáticamente. Cerrar Fullhouse no cancela renovaciones Stripe.
2. Resolver por acciones autorizadas las suscripciones/sesiones **de prueba**.
   Mantener gestión/webhook solo durante la conciliación aprobada. Después `close`
   financiero y deshabilitar el destino Dashboard, sin perder eventos pendientes.
3. Pausa/cierre de datos separados; no revocar miembros históricos ni reiniciar
   global usage. Rollback de datos con `financial-data-release.cjs --rollback`
   exige controles cerrados, su plan y release ad46 aprobados; anotar la nueva
   revisión observada sin reescribir la identidad histórica00014.
4. Describir targets financieros actuales y usar el **plan cerrado** para cada
   deploy de recuperación con autorizaciones nuevas, `--closed`, hash de esa
   variante, release cerrada y `FULLHOUSE_AUTHORIZE_SECRET_MOUNTS=none`.
   La variante no monta secretos; inspeccionar ambos endpoints con `--closed`.
   No usar el hash ad46 de remoteV1 como artefacto financiero.
Para la inspección cerrada7/7 se conserva el binding de transporte existente;
retirarlo después requiere aprobación propia y hará responder403. No presentar
ese estado posterior como la misma verificación7/7. No hay handoff automático
de billingControl/sandbox a otra pareja/ensayo: conservar registros y revisar un
nuevo alcance, sin borrar o reiniciar el control para repetir.

5. Restaurar Hosting habitual por `firebase.staging.json` con autorización propia,
   comparar HTML y ausencia del candidato. Retirar solo IAM temporal aprobado.
   Revocar claves de ensayo y deshabilitar sus versiones tras conciliar; no destruir
   evidencia ni borrar datos/Customers/recibos o tombstones. Conservar roles/SA que
   se haya aprobado reutilizar, sin prometer limpieza física de copias del proveedor.

Los cambios de código no revierten pagos ya aceptados. Un STOPPED se investiga
con lectura y recibos; no hay rollback, reintento o cambio de permisos automático.

## Costes y pendientes

Dos Functions nuevas min0/max1 más el runtime de datos existente; escalado puede
sobrepasar brevemente límites, no son topes monetarios.20 consultas/minuto/UID,
lease3min, horizonte idempotencia23h, Checkout1h, SDK15s sin retries monetarios,
cliente30s; inventarios20 y hasta5 facturas pertinentes. Exceso bloquea para revisión.
No se introducen cuotas comerciales de guardados.

Pueden facturar Run/Functions, Firestore/recibos, Secret Manager/accesos/versiones,
compilación, fuentes/Artifact Registry/logs/red y App Check/Fraud Defense. Sandbox
no mueve dinero real; Google Cloud sí puede cobrar. Presupuesto/alertas existentes
no garantizan100MXN/5USD máximos; registrar consumo de la ventana. No se realizó
una nueva auditoría de precios o infraestructura.

Siguen pendientes aceptación remota integrada, permisos efectivos, correos financieros,
privacidad/custodia/baja, obligaciones fiscales/legales, soporte, tooling/tar,
UX aplazada PR53/PR55, BUG05 y seis TODO. Usuarios externos, live y pagos reales
siguen fuera del alcance. Resultados exactos: [informe](COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).

## Demostración local sin servicios reales

Node24 para instalar/construir; Node22 o24 para ejecutar. El destino debe ser una
carpeta nueva; si ya existe, preservarla y elegir otra ruta:

```sh
npm run build:financial-demo -- --out dist-financial-staging-demo-fluency
node dist-financial-staging-demo-fluency/serve.cjs
```

Abrir `http://127.0.0.1:5173`, entrar con a@example.test y una contraseña
inventada; la verificación ficticia es automática y no hace falta registrarse.
b@example.test es la otra cuenta ficticia. No hay registro real ni
envíos de correo. Mi cuenta abre la revisión de condiciones sintéticas y permite confirmar
o rechazar el pago en la ventana local. Las páginas y la firma son simuladas,
no Checkout alojado ni aceptación de Stripe Sandbox. El servidor guarda en RAM;
detenerlo pierde su lado remoto simulado. Exportar pendientes antes de detenerlo.
La nueva base local financiera es distinta de PR55 y nunca adopta sus candidatos
o preferencias; las copias anteriores se conservan, sin importar o borrar nada.
El lanzador Windows existente se incluye. Las pruebas de Codex corresponden a
Chromium Linux; la aceptación del propietario se registra separadamente abajo.
No ejecutar el ZIP retirado594dad0 ni añadir excepciones antivirus.

La sesión ficticia de PR57 se recuerda solo en sessionStorage de esa pestaña y
se valida otra vez contra el servidor local al recargar. No guarda contraseñas
ni tokens Firebase/Stripe y no adopta sesiones de PR55. Otro inicio de sesión no
sustituye la cuenta de la primera pestaña. Logout revoca esa capacidad; cerrar la
pestaña o reiniciar el servidor puede exigir acceder de nuevo, sin borrar IndexedDB.
Una pestaña duplicada por el navegador puede heredar su sessionStorage: no se
presenta como una frontera entre perfiles. Usa pestaña nueva/perfil independiente
para comprobar aislamiento. La persistencia real de Firebase no cambia.

### Aceptación de fluidez completada (solo demo local)

El propietario aprobó **6/6 sobre c3030b21477839511658e25dac889dc1fc93f6a4**:
carga inicial sin destello, Obtener Premium estable al cambiar de pestaña,
nuevo modal, consentimiento conservado tras más de 35 segundos consultando documentos,
regreso sin pagar conservando Free/Obtener Premium y reactivación sin anunciar
un nuevo pago ni perder el período pagado. No se requiere repetir este recorrido.
Se conservan la aceptación inicial 12/12 sobre 11b8b7a, la refinada 12/12 y los
emuladores finales 3/3 sobre 19c43a3; son evidencias del propietario, no de Codex.
El contenido/diseño favorable de los cinco documentos sigue siendo provisional.

El propietario acepta que Obtener Premium se desactive temporalmente al volver
de Checkout mientras se comprueba su resultado. La paleta persiste localmente
entre versiones ZIP aunque se reinicie el servidor RAM; la revisión comunicada
del ámbito entorno/proyecto/UID es compatible con esa persistencia del navegador.
Esa observación por sí sola no acredita un fallo de aislamiento ni añade una
prueba independiente.

Se aplazan a diseño general el perfeccionamiento visual de la carga, la estética
del modal Premium y el énfasis del consentimiento/explicación de disponibilidad
de Continuar al pago. No se modifican ahora ni sustituyen las tareas amplias PR53.

El candidato queda aceptado localmente y listo para revisión y merge del
propietario. Continuar después con la preparación legal y operativa del
[procedimiento A/B/C](#procedimiento-único-del-propietario). FIN-1/FIN-2, secretos,
IAM, Hosting, admisiones y pagos Sandbox necesitan autorizaciones independientes;
la capacidad real de reactivación del Portal y la integración siguen pendientes.
No hay aceptación jurídica ni apertura comercial. Evidencia y límites completos:
[resultados](COMMERCIAL_FINANCIAL_STAGING_RESULTS.md).

### ZIP local y Windows

La entrega incluye Fullhouse-PR57-Fluidez.zip con26 archivos, serve.cjs,
Iniciar Fullhouse.cmd y cinco documentos. SHA-256:
`221aedf107137f5575858bf65659a780b7e854d5b6d795d4255aaa9066c4fedc`.
Los archivos se comprobaron tras extraerlos; no es certificación antivirus.

En Windows, extraer **todo** a una carpeta nueva (no ejecutar dentro del ZIP).
Con Node22 o24 instalado, doble clic en Iniciar Fullhouse.cmd y abrir
http://127.0.0.1:5173. Alternativa PowerShell desde la carpeta extraída:

```powershell
node --version
node .\serve.cjs
```

Mantener la consola abierta; Ctrl+C termina el servidor RAM. No requiere npm ni
Internet después de descargar. No usar datos reales, no borrar el sitio y no
sobrescribir otras demos. Si aparece una alerta antivirus, detenerse y conservar
el registro; no añadir excepciones. Para verificar el archivo descargado:

```powershell
Get-FileHash .\Fullhouse-PR57-Fluidez.zip -Algorithm SHA256
```

La aceptación local del propietario quedó completada 6/6 sobre c3030b2. El
recorrido técnico y las capturas de Codex corresponden a Chromium Linux; no son
una ejecución nueva en Windows. Este cierre no reconstruye ni reemplaza el ZIP.
