// Reach the street from both sides of path 718 in each renderer.
const bays=require('./aisle-fixture.cjs')('环湖南路 south court',[325.73,332.87].map(x=>
  [5,x,862.85,[[19,.2,0],[37,.2,-1],[18,.2,0],[12,0,0]]]));
async function checkShore(page){
  await page.evaluate(()=>{
    const {thingH}=ride;
    if(!thingH.get(410.1,817.71,[]).some(t=>t.x===410.1&&t.z===817.71))throw Error('Landing tree missing');
    for(const x of [495.6,496.8,497.97])
      if(!thingH.get(x,859.52,[]).some(t=>t.x===x&&t.z===859.52))throw Error('Forecourt scooter missing');
  });
}
require('./drive-fixture.cjs')('survey/329.3/869/0/-26/84/4',[checkShore,bays],true,2);
