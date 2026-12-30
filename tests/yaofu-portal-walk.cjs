// From the southwest verge, pass the 洗车 sign and continue under the portal.
const start=[951.25,-501.96,1.32];
require('./check-walk.cjs')({
  start,bookmark:'bike/'+start.join('/'),min:23,max:25,
  path:[[954.17,-502.64],[956.38,-503.18,true],[961.98,-505.34,true],
    [964.13,-506.43],[966.79,-507.81,true],[968.62,-508.96],[972.79,-512.05,true]]
});
