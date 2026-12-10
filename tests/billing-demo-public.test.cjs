'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{publicRelative}=require('../billing/demo-public.cjs');
test('distribution allows the same two React files with Windows or POSIX relative paths',()=>{
 for(const p of [path.posix,path.win32])for(const file of ['react.production.min.js','react-dom.production.min.js']){
  const root=p.resolve('demo'),relative=p.relative(root,p.join(root,'vendor',file));assert.equal(publicRelative(relative),true,relative);
 }
});
test('portable allowlist still blocks server/config, unknown vendor scripts, absolute and traversal paths',()=>{
 for(const name of ['serve.cjs','settings.json','runtime-config.js','.env','vendor/extra.js','vendor\\extra.js','../vendor/react.production.min.js','..\\vendor\\react.production.min.js','C:\\vendor\\react.production.min.js','/vendor/react.production.min.js',null])assert.equal(publicRelative(name),false,String(name));
});
