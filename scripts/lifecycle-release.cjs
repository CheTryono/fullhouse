'use strict';
// New operational baseline only. Historical 00006/00008 providers stay unchanged.
const approved=require('./approved-closed-release.cjs');
const IDENTITY=Object.freeze({revision:'remotev1-00010-nav',buildId:'dc2a97e3-16f9-45f5-b9df-e074fbaf58c1',digest:'sha256:f016289e004cfd7bbb430b6063cbe4a996b1f574bd9916caf47b444a6febe74c',fingerprint:'d8b85be94799a0115dbd42a04c5bf414b484e44410faafd3b6809e54b68b13f6',endpoint:approved.IDENTITY.endpoint});
function assertBaseline(observed){approved.assertVerified(observed);if(Object.entries(IDENTITY).some(([k,v])=>observed[k]!==v))throw Error('La base operativa debe coincidir exactamente con el cierre observado00010.');return observed;}
module.exports={HASH:approved.HASH,IDENTITY,assertBaseline,closed:approved.approved};
