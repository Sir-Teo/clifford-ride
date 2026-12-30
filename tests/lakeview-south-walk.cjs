// Walk behind all three banks, around the back row and out again.
const start=[-8,849.42,0];
const path=[[-8,861.32],[-80,861.32,true],[-8,861.32],[-8,871.2],
  [-21,872.5],[-73,872.5,true],[-73,875.1],[-23,875.1],[-8,871.2],
  [-8,866.1],[33,866.1,true],[33,861.32],[74,861.32],[33,861.32],[33,849.42],start];
let distance=0,prev=start;
for(const point of path){
  distance+=Math.hypot(point[0]-prev[0],point[1]-prev[1]);
  prev=point;
}
require('./check-walk.cjs')({start,path,min:distance-.25,max:distance+.25,
  limit:.11,bookmark:'bike/'+start.join('/')}).catch(e=>{console.error(e);process.exitCode=1});
