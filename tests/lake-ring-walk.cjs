// From 环湖西路 cross both paths at the palms, turn onto the western
// promenade, then come back over the crest of the short entrance ramp.
const walk=require('./check-walk.cjs');
const way=[[242.17,826],[245.1,825.85,true],[251,824.9],[261,822.7],
  [273,823],[282.8,817,true]];
walk({start:[239.6,826,1.57],bookmark:'bike/239.6/826/1.57',
  path:[...way,...way.slice(0,-1).reverse(),[239.6,826]],min:87,max:95,limit:.055})
  .catch(e=>{console.error(e);process.exitCode=1});
