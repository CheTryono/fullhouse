'use strict';
// Names inside the distribution are URL names, independent of the host OS.
const PUBLIC=new Set(['index.html','payment.html','demo.js','payment.js','demo-config.js',
 'demo-bootstrap.js','planner.html','legacy-fragment.js','app.js','styles.css',
 'commercial.css','subscription.css','logo.svg',
 'vendor/react.production.min.js','vendor/react-dom.production.min.js']);
function publicRelative(name){return typeof name==='string'&&PUBLIC.has(name.replaceAll('\\','/'));}
module.exports={publicRelative};
