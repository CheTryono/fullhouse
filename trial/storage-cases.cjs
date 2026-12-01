'use strict';
// Shared synthetic-only dataset. No local Planner data, account IDs or credentials.
const PROJECT='fullhouse-staging',APP='1:664973716762:web:c8407ddc2d0dc3ef8090a3';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jGVEAAAAASUVORK5CYII=';
function fixtures(trialId,slot){
 if(!UUID.test(trialId)||!['A','B'].includes(slot))throw Error('Identidad de ensayo incompatible.');
 const ids=Object.fromEntries(['first','second','race1','race2','restore','freephoto','foreignrestore'].map(k=>[k,'trial_'+trialId.replaceAll('-','')+'_'+slot+'_'+k]));
 const data=note=>JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{['trial-'+trialId+'-'+slot+'@2026-01-01']:{completed:false,checkedSteps:[],note}}});
 const backups={first:data('Synthetic '+slot+' first'),second:data('Synthetic '+slot+' second'),race1:data('Synthetic '+slot+' concurrent one'),race2:data('Synthetic '+slot+' concurrent two')};
 const photo=JSON.parse(backups.second);Object.values(photo.logs)[0].evidences=[{id:'trial-photo',kind:'image',src:PNG,caption:'Synthetic only',createdAt:'2026-01-01T00:00:00Z'}];backups.freephoto=JSON.stringify(photo);
 return {ids,backups};
}
module.exports={PROJECT,APP,UUID,PNG,fixtures};
