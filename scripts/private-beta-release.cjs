'use strict';
// A separate operational baseline: historical PR45/00006 preconditions stay immutable.
const approved=require('./approved-closed-release.cjs');
const IDENTITY=Object.freeze({revision:'remotev1-00008-mex',buildId:'d6d3daaa-88ba-4be1-ac52-609147ea6d6b',digest:'sha256:539e9b88ab8b1de785c06a3e066724de84a478aa6ecc529762500b402a049d6b',fingerprint:'f904a383683290c92bc8c5dda6f757d1e2055eef4bbcb58a5eca4255ab87a575',endpoint:approved.IDENTITY.endpoint});
function assertBaseline(observed){approved.assertVerified(observed);if(Object.entries(IDENTITY).some(([k,v])=>observed[k]!==v))throw Error('Solo la base cerrada observada00008 está autorizada para este plan.');return observed;}
module.exports={HASH:approved.HASH,IDENTITY,assertBaseline,closed:approved.approved};
