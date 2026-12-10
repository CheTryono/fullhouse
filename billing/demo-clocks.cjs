'use strict';
// Separate fictitious paid periods from real elapsed safety windows. No HTTP override.
function demoClocks({wall=Date.now,monotonic=()=>performance.now()}={}){
 const epoch=wall(),start=monotonic();let financialMs=Date.UTC(2030,0,7),last=epoch;
 function operational(){const value=epoch+Math.max(0,Math.floor(monotonic()-start));last=Math.max(last,value);return last;}
 return {financial:()=>financialMs,operational,advanceTo(value){if(!Number.isSafeInteger(value)||value<financialMs)throw Error('El reloj financiero no puede retroceder.');financialMs=value;}};
}
module.exports={demoClocks};
