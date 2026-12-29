'use strict';
const {onRequest}=require('firebase-functions/v2/https');
const {closed}=require('./runtime.cjs');
const options={region:'us-central1',minInstances:0,maxInstances:1,concurrency:1,memory:'256MiB',timeoutSeconds:30,invoker:'private'};
const h=closed();
exports.aldanteBillingLiveV1=onRequest(options,h.user);
exports.aldanteBillingLiveWebhookV1=onRequest(options,h.webhook);
exports.aldantePlannerStorageV1=onRequest(options,h.user);
