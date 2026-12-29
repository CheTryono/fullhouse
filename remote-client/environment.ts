// Environment capabilities are created only by the checked, isolated staging factory.
export const DEMO_PROJECT='demo-fullhouse-remote',STAGING_PROJECT='fullhouse-staging';
export interface Scope {readonly project:string;readonly database:string;readonly prefix:string;readonly preferencePrefix:string}
const demo=Object.freeze({project:DEMO_PROJECT,database:'fullhouse-lab-work-v1',prefix:'fullhouse-remote-lab-v1:',preferencePrefix:'fullhouse-remote-lab-pref:'}),known=new WeakSet<Scope>([demo]);
export interface StagingConfig {projectId:string;appId:string;authDomain:string;storageBucket:string;enabled:boolean;appCheckSiteKey:string|null}
export function stagingScope(c:StagingConfig,origin:string):Scope {
 if(!c||Object.keys(c).some(k=>!['projectId','appId','authDomain','storageBucket','enabled','appCheckSiteKey'].includes(k))||c.projectId!==STAGING_PROJECT||c.appId!=='1:664973716762:web:c8407ddc2d0dc3ef8090a3'||c.authDomain!==STAGING_PROJECT+'.firebaseapp.com'||c.storageBucket!==STAGING_PROJECT+'.firebasestorage.app')throw Error('Configuración real de staging incompatible; no se permiten proyectos demo o cruzados.');
 if(!['https://fullhouse-staging.web.app','https://fullhouse-staging.firebaseapp.com'].includes(origin))throw Error('El cliente real solo puede abrirse en los orígenes de staging autorizados.');
 if(c.enabled!==true||typeof c.appCheckSiteKey!=='string'||!c.appCheckSiteKey.trim())throw Error('La activación y App Check de staging siguen pendientes.');
 const scope=Object.freeze({project:STAGING_PROJECT,database:'fullhouse-staging-work-v1',prefix:'fullhouse-remote-staging-v1:',preferencePrefix:'fullhouse-remote-staging-pref:'});known.add(scope);return scope;
}
export function resolveScope(value:string|Scope=DEMO_PROJECT):Scope {if(value===DEMO_PROJECT)return demo;if(typeof value==='object'&&value&&known.has(value))return value;throw Error('Entorno remoto no autorizado.');}
// Opt-in commercial trial only. Existing account journals/local Planner are untouched.
export function stagingTrialScope(c:StagingConfig,origin:string,trialId:string):Scope {
 stagingScope(c,origin);
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(trialId))throw Error('Identidad de ensayo inválida.');
 const scope=Object.freeze({project:STAGING_PROJECT,database:'fullhouse-lab-storage-trial-'+trialId,prefix:'fullhouse-storage-trial:'+trialId+':',preferencePrefix:'fullhouse-storage-trial-pref:'+trialId+':'});known.add(scope);return scope;
}
// Separate from PR41 and ordinary account work: never adopts their pending work.
export function connectedPlannerScope(c:StagingConfig,origin:string):Scope {
 stagingScope(c,origin);
 const scope=Object.freeze({project:STAGING_PROJECT,database:'fullhouse-lab-connected-planner-v1',prefix:'fullhouse-connected-planner:v1:',preferencePrefix:'fullhouse-connected-planner-pref:v1:'});known.add(scope);return scope;
}
export function acceptanceScope(c:StagingConfig,origin:string,trialId:string):Scope {
 stagingScope(c,origin);if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(trialId))throw Error('Ensayo inválido.');
 const scope=Object.freeze({project:STAGING_PROJECT,database:'fullhouse-lab-premium-acceptance-'+trialId,prefix:'fullhouse-premium-acceptance:'+trialId+':',preferencePrefix:'fullhouse-premium-pref:'+trialId+':'});known.add(scope);return scope;
}
// Habitual private-beta workspace; never adopts old trial/account journals.
export function privateBetaScope(c:StagingConfig,origin:string):Scope {
 stagingScope(c,origin);
 const scope=Object.freeze({project:STAGING_PROJECT,database:'fullhouse-private-beta-v1',prefix:'fullhouse-private-beta:v1:',preferencePrefix:'fullhouse-private-beta-pref:v1:'});known.add(scope);return scope;
}
// Isolated downloadable payment demo: never adopts lab, staging or prior account journals.
export function subscriptionDemoScope(origin:string):Scope {
 if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('La demostración de pagos solo admite loopback.');
 const scope=Object.freeze({project:DEMO_PROJECT,database:'fullhouse-lab-billing-v1',prefix:'fullhouse-billing-demo:v1:',preferencePrefix:'fullhouse-billing-demo-pref:v1:'});known.add(scope);return scope;
}
// New financial demo never adopts PR55's pending journals on the same loopback port.
export function financialDemoScope(origin:string):Scope {
 if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error('La demostración financiera solo admite loopback.');
 const scope=Object.freeze({project:DEMO_PROJECT,database:'fullhouse-lab-financial-demo-v1',prefix:'fullhouse-financial-demo:v1:',preferencePrefix:'fullhouse-financial-demo-pref:v1:'});known.add(scope);return scope;
}

export function commercialDataScope(project:string):Scope {
 if(typeof project!=='string'||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project)||
    /(?:fullhouse|demo|staging|sandbox|test)/i.test(project))throw Error('Proyecto comercial de Datos inválido.');
 const scope=Object.freeze({project,database:'aldante-commercial-storage-v1:'+project,
  prefix:'aldante-commercial-storage-v1:',preferencePrefix:'aldante-commercial-storage-pref-v1:'});
 known.add(scope);return scope;
}
