// Walk along the kiosk apron and into the narrow part of 绿怡南路.
const check=require('./check-walk.cjs');
const start=[-495.87581,355.20642,1.468216];
const path=[[-498,351.2],[-503,351.65,true],[-507,353.6],[-517,353.62],[-537,353.75,true]];
path.push(...path.slice(0,-1).reverse());
let from=start,length=0;
for(const p of path){
  length+=Math.hypot(from[0]-p[0],from[1]-p[1]);
  from=p;
}
check({start,path,min:length-.2,max:length+.2}).catch(e=>{console.error(e);process.exitCode=1});
