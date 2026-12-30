// Walk all fourteen 康怡雅园 lanes on one character. Follow the road
// vertices, including both short links either side of the fountain.
const assert=require('node:assert/strict');
const checkWalk=require('./check-walk.cjs');

(async()=>{
  const W=await import('../world.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const start=[-851.87171,385.56727,1.5327524],path=[];
  const seen=new Set();
  function follow(id,from=0,to=W.roads[id].p.length-1,view=false){
    const p=W.roads[id].p,dir=Math.sign(to-from);
    if(path.length)assert.deepEqual(path.at(-1).slice(0,2),p[from],`road ${id} join`);
    else path.push(p[from].slice());
    for(let i=from;i!==to;i+=dir){
      seen.add(id+'/'+Math.min(i,i+dir));
      path.push(p[i+dir].slice());
    }
    if(view)path.at(-1).push(true);
  }
  // North row, outer western bends and both cross streets.
  follow(1093);follow(1093,5,1);
  follow(1104,0,3);follow(1094,0,2);
  follow(1100,1,0);follow(1100,0,4,true);
  follow(1095,3,0);follow(1104,5,3);follow(1104,3,7);
  follow(1096);follow(1100,7,4);follow(1100,4,10,true);
  // West edge down to the southern fork and the last two stub roads.
  follow(1097,1,0);follow(1104,9,7);follow(1104,7,15,true);
  follow(1104,15,13);follow(1099);follow(1099,2,0);
  follow(1103,5,2);follow(1098,2,0);follow(1098);follow(1098,3,2);
  follow(1103,2,1);follow(1097,2,1);follow(1097,1,3);follow(1097,3,2);
  // South arm round the fountain to row E, then back to the northern villas.
  follow(1103,1,0);follow(1102);follow(1102,1,0);
  follow(1106,1,0);follow(453,0,15,true);follow(1105);
  follow(1101,2,3);follow(1101,3,0);follow(1094,3,4);follow(1094,4,2);
  for(let id=1093;id<=1106;id++)
    for(let j=1;j<W.roads[id].p.length;j++)assert.ok(seen.has(id+'/'+(j-1)),`missing ${id} segment ${j}`);
  await checkWalk({start,path,min:3582,max:3582.2,limit:.06});
})().catch(e=>{console.error(e);process.exitCode=1});
