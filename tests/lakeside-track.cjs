// Follow the gate axis before turning past the small west garden and
// the staff entrance. Use one walker out and back under the track roof.
const checkWalk=require('./check-walk.cjs');
const start=[686.55,713.43,1.0417];
const path=[[692.55,709.92,true],[695.41,708.25],[695.12,703.72],[693.4,701.93],
  [693.4,691.9],[693.4,679,true],[693.4,675.5],[698,675.5,true],[742,675.5,true]];
const route=[...path,...path.slice(0,-1).reverse(),start];
const distance=route.reduce((sum,[x,z],i)=>{
  const [u,v]=route[i-1]||start;
  return sum+Math.hypot(x-u,z-v);
},0);
checkWalk({bookmark:'kindergate',start,path:route,min:distance-.1,max:distance+.1,limit:.16})
  .catch(error=>{console.error(error);process.exitCode=1});
