'use strict';
// No real-project fallback. Tests only factory logic against demo SDK/emulators.
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const connected=process.argv[2]==='--connected-planner',premium=process.argv[2]==='--premium',beta=process.argv[2]==='--private-beta',lifecycle=process.argv[2]==='--lifecycle';
if(process.argv.length!==((connected||premium||beta||lifecycle)?3:2))throw Error('Solo un perfil opcional conectado/Premium: proyecto demo y puertos fijos.');
const config=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-storage-trial-emulators-')),env={...process.env,GCLOUD_PROJECT:'demo-fullhouse-remote',CI:'1',NO_UPDATE_NOTIFIER:'1',XDG_CONFIG_HOME:config,FIREBASE_EMULATORS_PATH:path.join(os.tmpdir(),'fullhouse-emulators'),METADATA_SERVER_DETECTION:'none'};
for(const k of Object.keys(env))if(['GOOGLE_APPLICATION_CREDENTIALS','FIREBASE_TOKEN','FIREBASE_CONFIG','GOOGLE_CLOUD_PROJECT'].includes(k)||/^CLOUDSDK_AUTH_|EMULATOR/.test(k)||k.includes('EMULATOR_HOST'))delete env[k];
env.FIREBASE_EMULATORS_PATH=path.join(os.tmpdir(),'fullhouse-emulators');
const child=spawn(process.execPath,[require.resolve('firebase-tools/lib/bin/firebase.js'),'emulators:exec','--project','demo-fullhouse-remote','--config','firebase.remote-staging-emulators.json','--only','auth,firestore,storage','node --test --test-concurrency=1 tests/remote/'+(lifecycle?'lifecycle.cjs':beta?'private-beta.cjs':premium?'premium-trial.cjs':connected?'connected-planner.cjs':'storage-trial.cjs')],{cwd:path.resolve(__dirname,'..'),env,stdio:'inherit'});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));child.on('error',()=>{console.error('Emuladores no disponibles; no usar servicios reales como alternativa.');process.exitCode=2;});child.on('exit',code=>{fs.rmSync(config,{recursive:true,force:true});process.exitCode=code??2;});
