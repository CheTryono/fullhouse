'use strict';
const {onRequest}=require('firebase-functions/v2/https');
const {ENDPOINTS,roleHandler}=require('./individual-host.cjs');
const bundle=ALDANTE_APPROVED_ROLE;
exports[ENDPOINTS[bundle.role]]=onRequest({region:'us-central1',invoker:'private',minInstances:0,
 maxInstances:1,concurrency:1,timeoutSeconds:120,serviceAccount:bundle.manifest.accounts[bundle.role]},roleHandler(bundle));
