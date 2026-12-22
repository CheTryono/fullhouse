'use strict';
// Reproducible local preparation. No provider client or credential is initialized.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..'),ID=require('./remote-staging-build-identity.cjs'),{canonical}=require('./remote-staging-recovery.cjs'),{legalBundle}=require('../commercial/legal-content.cjs');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex'),CONFIG=path.join(ROOT,'billing/financial-staging.local.json');
const SECRET_NAMES=['FULLHOUSE_STRIPE_SANDBOX_USER_KEY','FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY','FULLHOUSE_STRIPE_SANDBOX_WEBHOOK'];
const ACCOUNT='acct_1Ukyj3JZxBh02Pkh',UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function exact(v,keys){if(!v||Array.isArray(v)||Object.keys(v).sort().join(',')!==[...keys].sort().join(','))throw Error('Campos privados no admitidos; no introducir claves o credenciales.');}
function configCheck(c){
 exact(c,['version','trialId','createdAtMs','expiresAtMs','stripeAccountId','testUIDs','protectedUIDs','secretVersions','legal']);
 const uid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
 if(c.version!==1||!UUID.test(c.trialId)||c.stripeAccountId!==ACCOUNT||!Number.isSafeInteger(c.createdAtMs)||!Number.isSafeInteger(c.expiresAtMs)||c.expiresAtMs<=c.createdAtMs||c.expiresAtMs-c.createdAtMs>48*3600000)throw Error('Identidad/ventana Sandbox incompatible.');
 if(!Array.isArray(c.testUIDs)||c.testUIDs.length!==2||c.testUIDs.some(u=>!uid(u))||new Set(c.testUIDs).size!==2||!Array.isArray(c.protectedUIDs)||c.protectedUIDs.length<5||c.protectedUIDs.length>16||c.protectedUIDs.some(u=>!uid(u)||c.testUIDs.includes(u))||new Set(c.protectedUIDs).size!==c.protectedUIDs.length)throw Error('Solo FIN-1/FIN-2 nuevas y cuentas históricas protegidas disjuntas.');
 exact(c.secretVersions,SECRET_NAMES);if(Object.values(c.secretVersions).some(v=>typeof v!=='string'||! /^[1-9][0-9]{0,6}$/.test(v)))throw Error('Solo versiones numéricas concretas; no latest ni valores secretos.');
 exact(c.legal,['approved','details']);if(typeof c.legal.approved!=='boolean')throw Error('Aprobación legal explícita requerida.');legalBundle(c.legal);return c;
}
function load(file=CONFIG){const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||st.size>12000)throw Error('Configuración privada incompatible.');return configCheck(JSON.parse(fs.readFileSync(file,'utf8')));}
function write(file,bytes){fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});if(fs.existsSync(file)&&(!fs.lstatSync(file).isFile()||fs.lstatSync(file).isSymbolicLink()||!fs.readFileSync(file).equals(Buffer.from(bytes))))throw Error('Archivo anterior distinto; conservarlo y elegir carpeta nueva.');fs.writeFileSync(file,bytes,{mode:0o600});}
function sourceHashes(){const files=['firebase.staging.json','docs/COMMERCIAL_FIN_PRIVACY_PROTOCOL.md',...Object.values(require('../commercial/legal-content-v3.cjs').SOURCES),...Object.values(require('../commercial/legal-staging-v3.cjs').SOURCES),'package.json','package-lock.json','remote/package.json','remote/package-lock.json','billing/package-lock.json',...['billing','commercial','remote-client','auth','remote','beta','scripts'].flatMap(dir=>fs.readdirSync(path.join(ROOT,dir)).filter(n=>/\.(cjs|ts|css|json|html)$/.test(n)&&!n.endsWith('.local.json')).map(n=>dir+'/'+n)),...['financial-staging-plan.cjs','financial-staging-ops.cjs','financial-staging-observe.cjs','financial-staging-controls.cjs','financial-data-release.cjs','build-financial-staging-page.cjs','prepare-stripe-sandbox.cjs','remote-staging-source-zip.cjs','remote-staging-release-shapes.cjs','storage-trial-ops.cjs'].map(n=>'scripts/'+n)];return Object.fromEntries([...new Set(files)].sort().map(n=>[n,hash(fs.readFileSync(path.join(ROOT,n)))]));}
function legalFor(c,legalSelection){return legalSelection===undefined?legalBundle(c.legal):require('../commercial/financial-legal-v3.cjs').forCandidate(legalSelection,c.legal);}
function buildPlan(c,{out=path.join(ROOT,'dist-financial-staging',c.trialId),variant='trial',legalSelection,savedPlan}={}){
 if(legalSelection!==undefined){require('../commercial/financial-legal-v3.cjs').assertCandidateAllowed(legalSelection);if(variant==='trial'&&legalSelection.version!==3)throw Error('Un plan v3 de ensayo requiere edición pública de Staging, no revisión privada.');}
 configCheck(c);if(!['trial','closed'].includes(variant))throw Error('Variante desconocida.');out=path.resolve(out);
 const settings=structuredClone(require('../billing/settings.json')),config=structuredClone(require('../billing/sandbox.json'));
 if(settings.enabled||settings.clientEnabled||config.deploymentAuthorized||config.secretMountAuthorized||config.testUIDs.length)throw Error('Defaults del repositorio deben permanecer cerrados.');
 const legal=legalFor(c,legalSelection),enabled=variant==='trial';Object.assign(settings,{enabled,clientEnabled:enabled,stripeAccountId:c.stripeAccountId,legal:{approved:legal.approved,documentHash:legal.documentHash,urls:legal.urls,...(legal.material.version==='sandbox-terms-v3'?{version:legal.material.version}:{})}});
 Object.assign(config,{deploymentAuthorized:true,secretMountAuthorized:enabled,testUIDs:enabled?c.testUIDs:[]});
 const env={FIREBASE_CONFIG:JSON.stringify({projectId:ID.PROJECT})};require('../billing/runtime.cjs').runtimeCheck(settings,config,env,'22.0.0');
 const ignore='*\n!.\n!index.cjs\n!package.json\n!package-lock.json\n!LICENSE-Stripe.txt\n!.gcloudignore\n';
 const artifact=path.join(out,'functions'),runtimeFile=path.join(out,'runtime.json');
 const names=['.gcloudignore','LICENSE-Stripe.txt','index.cjs','package-lock.json','package.json'];
 if(savedPlan){
  const {privatePath}=require('./legal-publication-review.cjs');
  privatePath(artifact,true);
  if(!fs.lstatSync(artifact).isDirectory()||canonical(fs.readdirSync(artifact).sort())!==canonical(names))
   throw Error('Inventario del artefacto distinto.');
  for(const file of [runtimeFile,...names.map(name=>path.join(artifact,name))]){
   privatePath(file);
   if(!fs.lstatSync(file).isFile())throw Error('Archivo del artefacto incompatible.');
  }
  if(fs.readFileSync(runtimeFile,'utf8')!==canonical(env)||fs.readFileSync(path.join(artifact,'.gcloudignore'),'utf8')!==ignore)
   throw Error('Entorno o filtro de subida distinto.');
 }else{
  require('./prepare-stripe-sandbox.cjs').bundle(out,{settings,config});
  write(path.join(artifact,'.gcloudignore'),ignore);
  write(runtimeFile,canonical(env));
 }
 const files=Object.fromEntries(names.map(n=>{const b=fs.readFileSync(path.join(artifact,n));return[n,{sha256:hash(b),size:b.length}];}));
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim(),sources=sourceHashes(),releaseHash=hash(canonical({files,settings,config,env,sources,commit}));
 const functions=[{name:config.userFunction,runtime:config.userServiceAccount,secrets:enabled?[config.userSecretName]:[]},{name:config.webhookFunction,runtime:config.webhookServiceAccount,secrets:enabled?[config.reconcileSecretName,config.webhookSecretName]:[]}].map(f=>({...f,endpoint:`https://${ID.REGION}-${ID.PROJECT}.cloudfunctions.net/${f.name}`,args:['functions','deploy',f.name,`--project=${ID.PROJECT}`,`--billing-project=${ID.PROJECT}`,`--region=${ID.REGION}`,'--gen2','--runtime=nodejs22',`--entry-point=${f.name}`,`--source=${artifact}`,`--stage-bucket=${ID.SOURCE_BUCKET}`,`--build-service-account=${ID.BUILD_RESOURCE}`,`--docker-repository=${ID.REPOSITORY}`,`--run-service-account=${f.runtime}`,'--trigger-http','--memory=512Mi','--cpu=0.3333','--min-instances=0','--max-instances=1','--concurrency=1','--timeout=120s','--ingress-settings=all',`--env-vars-file=${path.join(out,'runtime.json')}`,'--set-build-env-vars=GOOGLE_NODE_RUN_SCRIPTS=',...(f.secrets.length?[`--set-secrets=${f.secrets.map(n=>`${n}=projects/${ID.PROJECT}/secrets/${n}:${c.secretVersions[n]}`).join(',')}`]:['--clear-secrets']),`--update-labels=fullhouse-financial=${releaseHash.slice(0,32)}`,'--quiet','--format=json']}));
 const content={version:1,mode:'PLAN_ONLY_NO_NETWORK',variant,project:ID.PROJECT,region:ID.REGION,trialId:c.trialId,createdAtMs:c.createdAtMs,expiresAtMs:c.expiresAtMs,commit,sourceHashes:sources,configHash:hash(canonical(c)),artifact,files,releaseHash,env,settings,config,functions,secretVersions:enabled?c.secretVersions:{},legalReady:legal.approved,legalHash:legal.documentHash,protectedUIDs:c.protectedUIDs,externalUsersAuthorized:false,historicalObservedDataRevision:'remotev1-00014-vog',...(legalSelection?{legalSelectionBinding:legal.authorizationBinding}:{})};
 const plan={...content,planHash:hash(canonical(content))};
 if(savedPlan){
  if(canonical(savedPlan)!==canonical(plan))throw Error('Plan guardado, configuración, fuentes, argumentos o bytes distintos.');
 }else write(path.join(out,'plan.private.json'),JSON.stringify(plan,null,2)+'\n');
 return {plan,legal,privateConfig:c,...(legalSelection?{legalSelection}:{})};
}
function prepare(c,{out,variant,legalSelection}={}){
 return buildPlan(c,{out,variant,legalSelection});
}
function verifySaved(savedPlan,c,{out,legalSelection}){
 if(!savedPlan||typeof savedPlan!=='object')throw Error('Plan guardado requerido.');
 return buildPlan(c,{out,variant:savedPlan.variant,legalSelection,savedPlan});
}
module.exports={verifySaved,ROOT,CONFIG,SECRET_NAMES,ACCOUNT,hash,canonical,configCheck,load,write,sourceHashes,legalFor,prepare};
