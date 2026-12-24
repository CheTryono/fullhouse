'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{main}=require('../tools/aldante-launch-readiness.cjs');
test('launch review stays closed, distinguishes notice targets from delivery and exposes no commands',()=>{
 const r=main([]);
 assert.equal(r.closed,true);assert.equal(r.liveImplemented,false);assert.equal(r.activationAuthorized,false);
 assert.equal(r.renewal.minimumCalendarDaysForLegalReview,5);
 assert.equal(r.renewal.targetCalendarDays,7);
 assert.equal(r.renewal.providerEventIsDelivery,false);
 assert(r.checks.every(c=>c.status==='pending'));
 assert.throws(()=>main(['--live']));
});

test('private evidence remains a reference and cannot activate or leak its digest',t=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-launch-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const file=path.join(dir,'evidence.json'),hash='ab'.repeat(32);
 fs.writeFileSync(file,JSON.stringify({'renewal-delivery':hash}),{mode:0o600});
 const result=main(['--evidence',file]);
 assert.equal(result.checks.find(c=>c.id==='renewal-delivery').status,'reference-for-review');
 assert.equal(result.activationAuthorized,false);
 assert(!JSON.stringify(result).includes(hash));
 fs.writeFileSync(file,JSON.stringify({secret:'unsafe'}));
 assert.throws(()=>main(['--evidence',file]));
});
