// Keep to the two edges of 479 through the open leaves as far as
// the painted threshold. Start and finish across the booth garden.
const checkWalk=require('./check-walk.cjs');
const W=require('../world.js'),{entryLane}=require('../qingyi-entry.js');
W.setData(require('../data/world.json'));
W.prepRoads();
const r=W.roads[479],path=[];
for(const side of [-1,1]){
  for(let i=0;i<=60;i++){
    const d=side<0?5+i*.5:35-i*.5;
    const [x,z]=entryLane(r,d,-side,side,true);
    path.push([x,z,i===24||i===60]);
  }
}
const start=path.shift().slice(0,2);
start.push(0);
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:68,max:80,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
