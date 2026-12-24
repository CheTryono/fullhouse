'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {buildSync}=require('esbuild');
const args=process.argv.slice(2);
if(args.length!==2||args[0]!=='--out')throw Error('Use --out NEW_DIRECTORY.');
const out=path.resolve(args[1]);
fs.mkdirSync(out);
buildSync({absWorkingDir:path.join(__dirname,'..'),entryPoints:['commercial/live/account-closed.ts'],
 bundle:true,platform:'browser',outfile:path.join(out,'account.js')});
fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; connect-src \'none\'; base-uri \'none\'"><title>Aldante · Mi cuenta</title><main></main><script src="account.js" defer></script></html>\n');
