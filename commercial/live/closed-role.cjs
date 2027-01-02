'use strict';
const {onRequest}=require('firebase-functions/v2/https');
const {closed}=require('./runtime.cjs');

exports[ALDANTE_CLOSED_ENTRY]=onRequest({
 region:'us-central1',minInstances:0,maxInstances:1,concurrency:1,
 memory:'256MiB',timeoutSeconds:30,invoker:'private'
},closed().user);
