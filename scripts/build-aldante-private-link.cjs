'use strict';
const fs=require('node:fs'),path=require('node:path');
const {build}=require('esbuild');
const {readPrivate}=require('./aldante-bootstrap03.cjs');
const PROJECT='aldante-data';

function validate(config){
 const f=config?.firebase;
 if(!f||Object.keys(config).sort().join(',')!=='firebase,origin,siteKey,uidA,uidB'||
    Object.keys(f).sort().join(',')!=='apiKey,appId,authDomain,projectId'||
    f.projectId!==PROJECT||f.appId!=='1:540357680294:web:0c412cb9616ef4ec13e867'||
    !/^AIza[\w-]{35}$/.test(f.apiKey??'')||!/^6L[\w-]{20,200}$/.test(config.siteKey??'')||
    ![config.uidA,config.uidB].every(uid=>typeof uid==='string'&&/^[\w-]{1,128}$/.test(uid))||config.uidA===config.uidB)
  throw Error('Invalid private setup.');
 const origin=new URL(config.origin);
 if(origin.origin!==config.origin||!(origin.protocol==='https:'||origin.protocol==='http:'&&origin.hostname==='localhost')||
    ![PROJECT+'.firebaseapp.com',origin.hostname].includes(f.authDomain))throw Error('Invalid origin.');
 return config;
}
async function main([input,output,...extra]){
 if(!input||!output||extra.length)throw Error();
 const config=validate(JSON.parse(readPrivate(input)));
 const parent=fs.realpathSync(path.dirname(path.resolve(output))),root=fs.realpathSync(path.resolve(__dirname,'..'));
 if(parent===root||parent.startsWith(root+path.sep))throw Error();
 fs.mkdirSync(output,{mode:0o700});
 await build({entryPoints:[path.join(root,'auth/private-google-link.mjs')],bundle:true,minify:true,legalComments:'none',
  outfile:path.join(output,'link.js'),define:{ALDANTE_PRIVATE_LINK_CONFIG:JSON.stringify(config)}});
 fs.writeFileSync(path.join(output,'index.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="referrer" content="no-referrer">
<title>Aldante · vinculación privada</title><h1>Vinculación privada de Google</h1><p role="status">Comprobando el origen…</p>
<main hidden><form><label>Cuenta <select name="account"><option>A</option><option>B</option></select></label>
<label>Correo <input type="email" name="email" autocomplete="username" required></label>
<label>Contraseña <input type="password" name="password" autocomplete="current-password" required></label>
<button type="submit">Acceder con contraseña existente</button></form>
<button id="link">Vincular Google con A</button><button id="google">Comprobar acceso con Google</button>
<button id="logout">Cerrar sesión</button></main><script src="./link.js" defer></script></html>`,{mode:0o600,flag:'wx'});
}
if(require.main===module)main(process.argv.slice(2)).catch(()=>{console.error('Preparación privada de enlace rechazada.');process.exitCode=1;});
module.exports={validate};
