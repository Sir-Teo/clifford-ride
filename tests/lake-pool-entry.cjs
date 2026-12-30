// From the south edge of 环湖北路, circle the pool and return.
const entry=[[272.43,380.6],[272.21,384.1],[272.06,387.2],[271.94,388.55,true]];
const ring=Array.from({length:24},(_,i)=>{
  const a=-1.232+(i+1)*Math.PI/12;
  return [268.5+10.36*Math.cos(a),398.3+10.36*Math.sin(a)];
});
require('./check-walk.cjs')({start:[272.92,376.7,Math.PI],
  path:[...entry,...ring,...entry.slice(0,-1).reverse(),[272.92,376.7]],
  min:88,max:90,limit:.09}).catch(e=>{console.error(e);process.exitCode=1});
