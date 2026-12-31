// From the gate past the climbing frame, around the hedge and back.
const checkWalk=require('./check-walk.cjs');
const start=[686.55,713.43,1.0417];
const path=[[692.55,709.92,true],[695.41,708.25],[695.12,703.72],[695.12,699.13],[704.55,699.13],
  [706.95,700.67,true],[706.95,697.5,true],[706.95,700.67],[721.99,700.67,true],
  [721.99,695.5,true]];
const route=[...path,...path.slice(0,-1).reverse(),start];
const distance=route.reduce((sum,[x,z],i)=>{
  const [u,v]=route[i-1]||start;
  return sum+Math.hypot(x-u,z-v);
},0);
checkWalk({bookmark:'kindergate',start,path:route,min:distance-.1,max:distance+.1})
  .catch(error=>{console.error(error);process.exitCode=1});
