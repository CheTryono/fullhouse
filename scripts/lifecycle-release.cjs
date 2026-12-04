'use strict';
// Revised operational baseline; earlier closed observations remain explicit history.
const approved=require('./approved-closed-release.cjs');
const HISTORICAL_00010=Object.freeze({revision:'remotev1-00010-nav',buildId:'dc2a97e3-16f9-45f5-b9df-e074fbaf58c1',digest:'sha256:f016289e004cfd7bbb430b6063cbe4a996b1f574bd9916caf47b444a6febe74c',fingerprint:'d8b85be94799a0115dbd42a04c5bf414b484e44410faafd3b6809e54b68b13f6',endpoint:approved.IDENTITY.endpoint});
const IDENTITY=Object.freeze({revision:'remotev1-00012-baf',buildId:'ae4e3525-5284-44fb-bb8c-653ee10150af',digest:'sha256:7cda325934e85d0aba253765bec3abd1bb3f8f9b129f9bbbae692cbb02fc8d3a',fingerprint:'76071f63219495ffc58a0c910f4414ac3c039a589f09eb784d83e76d25a62b29',endpoint:approved.IDENTITY.endpoint});
function assertBaseline(observed){approved.assertVerified(observed);if(Object.entries(IDENTITY).some(([k,v])=>observed[k]!==v))throw Error('La base operativa debe coincidir exactamente con el cierre observado00010.');return observed;}
module.exports={HASH:approved.HASH,IDENTITY,HISTORICAL_00010,assertBaseline,closed:approved.approved};
