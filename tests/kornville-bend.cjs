// Follow the public path 475 landing and walk around the planted corner,
// one pass down the centre and two along opposite sides of the bend.
const checkWalk=require('./check-walk.cjs');
const start=[-493.01235,757.99435,3.138749];
const path=[[-496.81,758],[-496.81,771.5],[-500.55,771.5],[-506.26,772.4],[-500.55,771.5]];
for(const offset of [0,.63,-.63]){
  const r=15+offset,x=-515.55+r;
  const points=[[x,775],[x,789],[x,825,true]];
  for(let i=1;i<=18;i++)points.push([-515.55+r*Math.cos(i*Math.PI/36),825+r*Math.sin(i*Math.PI/36)]);
  points.push([-515.55,844.8,true],[-521,844.8]);
  path.push(...points,...points.slice(0,-1).reverse(),[-500.55,771.5]);
}
path.push([-496.81,771.5],[-496.81,758],start);
checkWalk({start,path,min:577,max:578,limit:.12}).catch(err=>{console.error(err);process.exitCode=1});
