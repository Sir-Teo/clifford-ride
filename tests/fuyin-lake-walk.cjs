// Follow the painted crossing, turn by the west tree, and walk all the
// way out to the lake rail without relocating at the road centre.
const {walks}=require('../data/map.json');
const shore=walks.find(r=>r.title?.[0]==='北岸观景台');
const turn=walks.find(r=>r.campus==='fuyin'&&r.p.at(-1).join()===shore.p[0].join());
const zebra=walks.find(r=>r.campus==='fuyin'&&r.p[0].join()===turn.p[0].join()&&r.p[1][0]>418);
const start=[...zebra.p[1],-Math.PI/2];
const path=[...turn.p,...shore.p.slice(1)].map(([x,z])=>[x,z,z===377.8||z===412.7]);
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),zebra.p[1]],min:175,max:190,limit:.16})
  .catch(e=>{console.error(e);process.exitCode=1});
