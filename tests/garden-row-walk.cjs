// Keep one walker on the two outside lanes between the four cross streets.
// Visit both rows from the street, stopping in front of each closed gate.
const checkWalk=require('./check-walk.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const W=await import('../world.js');
  const {rowGardens}=await import('../garden-lane.js');
  const {gardenRowGateX}=await import('../garden-row-frontage.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  for(const id of [641,638,639,637]){
    const [[a,b],[c,d]]=W.roads[id].p;
    const lane=x=>b+(d-b)*(x-a)/(c-a);
    const gates=rowGardens.filter(g=>Math.abs(g.edge-lane(g.x))<5)
      .sort((g,h)=>Math.sign(c-a)*(gardenRowGateX(g)-gardenRowGateX(h)));
    assert.equal(gates.length,id===637?14:16);
    path.push([a,b]);
    for(const [i,g] of gates.entries()){
      const x=gardenRowGateX(g),z=lane(x);
      path.push([x,z],[x,g.edge+g.front*.55,i===0],[x,z]);
    }
    path.push([c,d]);
  }
  const start=[...path.shift(),Math.PI/2];
  // Follow the western lane back to the original Sixth Street turn.
  for(const id of [639,638,641]){
    const [x,z]=W.roads[id].p[id===638?1:0];
    path.push([x,z,id===641]);
  }
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:944,max:946,limit:.06});
})().catch(e=>{console.error(e);process.exitCode=1});
