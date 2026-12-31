// Walk all three B区 garden links from 十三街 to 十七街 and back.
// Approach each of the six asphalt joints from both sides. The return
// passes closer to the bins and east hedge without resetting the walker.
const checkWalk=require('./check-walk.cjs');
const start=[691.876,-127.316,-1.5743];
const stations=[-123.47,-102,-88.17,-85.45,-82.67,-68,-47.37,-44.6,-41.87,-24,-6.63];
const leg=(z,dx)=>{
  const x=692.05+.0034*(z+85)+dx;
  if(z===-102||z===-68||z===-24)return [[x,z,z===-68,['Zone B','Garden walk']]];
  if(z===-85.45||z===-44.6)return [[x,z,true,[z===-85.45?'Fulin 15th Street':'Fulin 16th Street','Zone B']]];
  return [[x,z-.05],[x,z+.05]];
};
const out=stations.flatMap(z=>leg(z,0));
const back=stations.flatMap(z=>leg(z,.42)).reverse();
checkWalk({start,path:[...out,[692.34,-3.88,true],...back,start.slice(0,2)],
  min:246,max:248,limit:.025}).catch(e=>{console.error(e);process.exitCode=1});
