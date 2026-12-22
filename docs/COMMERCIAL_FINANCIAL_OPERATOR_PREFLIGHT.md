# Aldante · diagnóstico del operador antes de iniciar la ventana FIN

Ejecutar solo tras autorizar esta lectura, desde el checkout revisado y con la
sesión personal de gcloud ya configurada para `fullhouse-staging`. El bloque
reutiliza la comprobación de perfil, versión del SDK y token temporal del
repositorio. Consulta las capacidades del propio operador. Las llamadas POST
son únicamente `testIamPermissions`, un método de consulta sin mutaciones. El
informe muestra permisos y estados de API, sin imprimir el token, valores de
secretos, documentos, usuarios ni políticas. No requiere una cuenta FIN, un
plan de ensayo o iniciar el reloj.

```bash
nvm use 22.23.5
FIN_AUTHORIZE_PREFLIGHT_READ=fullhouse-staging node <<'NODE'
const {execFileSync}=require('node:child_process');
const {operator}=require('./scripts/storage-trial-ops.cjs');
const I=require('./scripts/remote-staging-build-identity.cjs');
const {CLOSED_APIS}=require('./scripts/audit-remote-staging-iam.cjs');
const billing=require('./billing/sandbox.json');

async function main(){
  if(process.versions.node.split('.')[0]!=='22'||
      process.env.FIN_AUTHORIZE_PREFLIGHT_READ!==I.PROJECT)
    throw Error('Requiere Node 22 y autorización independiente para esta lectura.');
  if(process.env.NODE_OPTIONS||process.env.GOOGLE_APPLICATION_CREDENTIALS||
     process.env.FIREBASE_TOKEN||
     (process.env.NODE_TLS_REJECT_UNAUTHORIZED&&process.env.NODE_TLS_REJECT_UNAUTHORIZED!=='1')||
     Object.keys(process.env).some(k=>process.env[k]&&
       /EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP/.test(k)))
    throw Error('El perfil contiene variables de credenciales, emulación o depuración incompatibles.');
  const {token}=operator(process.env,(args,opts)=>execFileSync('gcloud',args,opts));
  const location='projects/'+I.PROJECT+'/locations/'+I.REGION;
  async function request(label,url,body,projectResponse){
    try{
      const r=await fetch(url,{
        method:body?'POST':'GET',
        headers:{authorization:'Bearer '+token,'x-goog-user-project':I.PROJECT,'content-type':'application/json'},
        ...(body?{body:JSON.stringify(body)}:{}),credentials:'omit',redirect:'error',
        signal:AbortSignal.timeout(15000)
      });
      if(!r.ok){await r.body?.cancel();return {label,status:'unknown',http:r.status};}
      return {label,...projectResponse(await r.json())};
    }catch{return {label,status:'unknown'};}
  }
  function permissions(label,url,wanted,method='POST'){
    return request(label,url,method==='POST'?{permissions:wanted}:null,data=>{
      const returned=data.permissions??[];
      if(!Array.isArray(returned)||returned.some(p=>typeof p!=='string'))return {status:'unknown'};
      const confirmed=wanted.filter(p=>returned.includes(p));
      const notConfirmed=wanted.filter(p=>!returned.includes(p));
      return {status:notConfirmed.length?'review':'confirmed',confirmed,notConfirmed};
    });
  }

  const project='https://cloudresourcemanager.googleapis.com/v1/projects/'+I.PROJECT+':testIamPermissions';
  const report=await Promise.all([
    permissions('Firestore y Auth del operador',project,[
      'datastore.databases.get','datastore.entities.get','datastore.entities.create',
      'datastore.entities.update','firebaseauth.users.get']),
    permissions('Functions, Build y Service Usage del operador',project,[
      'cloudfunctions.functions.get','cloudfunctions.functions.update',
      'cloudfunctions.functions.sourceCodeSet','cloudbuild.builds.get','serviceusage.services.use']),
    permissions('Hosting, inspección y publicación futura',project,[
      'firebasehosting.sites.get','firebasehosting.versions.create','firebasehosting.versions.update',
      'firebasehosting.releases.create']),
    ...[I.RUNTIME,I.BUILD_EMAIL,billing.userServiceAccount,billing.webhookServiceAccount].map(account=>
      permissions('actAs '+account,'https://iam.googleapis.com/v1/projects/'+I.PROJECT+
        '/serviceAccounts/'+encodeURIComponent(account)+':testIamPermissions',['iam.serviceAccounts.actAs'])),
    ...['remotev1','billingv1','billingwebhookv1'].map(service=>
      permissions('Run '+service,'https://run.googleapis.com/v2/'+location+
        '/services/'+service+':testIamPermissions',['run.services.get','run.services.getIamPolicy','run.services.setIamPolicy'])),
    permissions('Subida de fuente dedicada','https://storage.googleapis.com/storage/v1/b/'+I.SOURCE_BUCKET+
      '/iam/testPermissions?permissions=storage.objects.create',['storage.objects.create'],'GET'),
    permissions('Lectura de ZIP administrado','https://storage.googleapis.com/storage/v1/b/gcf-v2-sources-'+
      I.NUMBER+'-'+I.REGION+'/iam/testPermissions?permissions=storage.objects.get',['storage.objects.get'],'GET'),
    permissions('Verificación de imagen','https://artifactregistry.googleapis.com/v1/'+I.REPOSITORY+
      ':testIamPermissions',['artifactregistry.dockerimages.get']),
    request('Firestore regional','https://firestore.googleapis.com/v1/projects/'+I.PROJECT+'/databases/(default)',null,
      data=>({status:data.name==='projects/'+I.PROJECT+'/databases/(default)'&&data.type==='FIRESTORE_NATIVE'&&
        data.locationId===I.REGION&&data.databaseEdition==='STANDARD'?'confirmed':'review'})),
    ...[...new Set([...CLOSED_APIS,'firestore.googleapis.com','identitytoolkit.googleapis.com',
      'firebasehosting.googleapis.com','secretmanager.googleapis.com'])].map(api=>{
      const name='projects/'+I.NUMBER+'/services/'+api;
      return request(api,'https://serviceusage.googleapis.com/v1/'+name,null,data=>({
        status:data.name!==name?'unknown':data.state==='ENABLED'?'confirmed':'review'
      }));
    })
  ]);
  console.log(JSON.stringify({project:I.PROJECT,readOnly:true,
    operatorChecks:report,needsReview:report.some(row=>row.status!=='confirmed')},null,2));
  if(report.some(row=>row.status!=='confirmed'))process.exitCode=2;
}
main().catch(()=>{console.error('Diagnóstico detenido. Revisar Node, autorización de lectura y perfil gcloud.');process.exitCode=2;});
NODE
```

Una respuesta `confirmed` confirma la capacidad que la API devolvió en ese
recurso y para esa identidad. `review` pide resolver el alcance o el permiso con
el responsable correspondiente. `unknown`, incluido HTTP 403 o 404, necesita
evidencia adicional. Los resultados a nivel proyecto o bucket pueden dejar
fuera permisos condicionados al recurso concreto. La capacidad de cambiar IAM
de Run solo es necesaria para el operador encargado de esa actuación separada.
El informe no acredita los permisos de las cuentas de servicio o del operador
que gestione secretos si es otra persona. Tampoco prueba una subida real, ni
una lectura de ZIP específica, ni que el plan esté autorizado. Comprobar cada
alcance antes de solicitar un grant y usar el de menor alcance documentado.

Antes de iniciar el reloj, cotejar también estos requisitos:

- Revisar la rama y las aprobaciones v3 exactas de contenido, privacidad,
  adopción técnica y publicación. Probar localmente la preparación con fixtures.
- Contrastar los recibos previos de cierre de datos y finanzas, los dos accesos
  anteriores y el Hosting habitual. Conservar datos, configuraciones y recibos.
  Los despliegues posteriores necesitan confirmación efectiva de sus bases.
- Identificar qué operador custodiará las nuevas versiones y qué runtime
  accederá a cada una, según `billing/iam-proposal.json`. Preparar por separado
  la confirmación Sandbox de cuenta, portal, precio, métodos y webhook. Conservar
  la revocación de las claves y versiones anteriores. La verificación real del
  proveedor, del montaje y del receptor requiere su propia autorización.
- Tener listas la revisión de los permisos de builder/runtimes, las dos altas
  sintéticas disjuntas, el procedimiento de relevo y el cierre independiente.
  Fijar las nuevas fechas con autorización antes de dar de alta a FIN-1/FIN-2.
  Generar y cotejar los planes después y conservarlos en el checkout revisado.

[Procedimiento de la siguiente ventana](COMMERCIAL_FINANCIAL_NEXT_TRIAL.md).

## Validación de la rama integrada y orden de revisión

La rama de PR70 incluye los cambios de PR68. Sobre el código de
`a45def6515ce76dc3f0394db86750a312da25f2e`, la suite general en Node 24.22.1
registró **1.159 aprobadas, 6 TODO históricos y cero fallos**, de 1.165 casos.
Los TODO corresponden a cinco escenarios del historial v2 y una decisión
de producto sobre medios y respaldos antiguos. La prueba BUG-05 pasó tanto
en PR70 como en la base PR68. No se atribuye esa prueba aprobada a este cambio.

Pasaron `npm run check`, `check:history-contract`, `check:auth`, `check:remote`,
`check:remote-client` y `check:billing`. En Node 22.23.5 pasaron los cinco
arranques financieros de `tests/runtime/financial-startup.test.cjs` y
`tests/runtime/financial-v3-startup.test.cjs`. El diagnóstico de esta guía
se comprobó con respuestas simuladas, incluida denegación HTTP 403 y bloqueo
sin autorización antes de solicitar un token.

El repositorio usa GitHub Actions como fuente de Pages. Su único workflow
activo, `.github/workflows/pages.yml`, se ejecuta solo con `workflow_dispatch`.
Verificados el diff de workflows y `firebase.staging.json` y los valores
predeterminados cerrados. La revisión y la fusión de estas PR no disparan ese
workflow ni ejecutan el despliegue financiero.

1. Revisar e integrar PR68 en `main` primero. Un merge commit, si está permitido,
   mantiene su historial como ancestro de PR70. Si se opta por squash o rebase,
   reconciliar la rama de PR70 con el nuevo `main` para conservar solo su delta.
2. Tras esa integración, cambiar la base de PR70 a `main` antes de borrar la rama
   base de PR68. Revisar el diff y comprobar que contiene solo los cambios para
   el nuevo ensayo. Confirmar los checks sobre el resultado antes de integrar.
3. Conservar PR69 en borrador como referencia. Para el siguiente ensayo, usar el
   commit final integrado y las autorizaciones correspondientes. Los planes
   históricos siguen vinculados a sus commits y se conservan como evidencia.
