// Tie the two ends of the rose-tiled walk into the plaza, hall and
// court. Use the existing batches and sample the grade at the turns.
import {courtTop} from './school-bar-yard.js';

export function courtPaths(W){
  function run(x,X,z,Z,color,lift=.085,m='pave'){
    const buf=W.buf(m,(x+X)/2,(z+Z)/2),tone=W.lin(color);
    const point=(u,v)=>[u,W.ground(u,v)+lift,v];
    const n=Math.ceil((Z-z)/2);
    for(let i=0;i<n;i++){
      const a=z+i*(Z-z)/n,b=z+(i+1)*(Z-z)/n;
      const q=[point(X,a),point(x,a),point(x,b),point(X,b)];
      buf.quad(...q,[0,1,0],q.map(([u,,v])=>[u*.46,v*.46]),tone);
    }
  }
  const stone='#cfc5b4',deck='#b27366';
  run(334.6,334.73,-350.4,-337,stone,.044);
  for(const [a,b] of [[334.6,335],[335,338],[338,338.75]])run(a,b,-337,-327,stone,.044);
  run(338.75,396.5,-336.53,-336,stone);
  const edge=z=>[338.75,W.ground(338.75,z)+.044,z],a=edge(-337),b=edge(-336.53);
  const up=([x,y,z])=>[x,y+.041,z];
  W.buf('pave',338.75,-336.8).quad(a,b,up(b),up(a),[-1,0,0],[[0,0],[1,0],[1,1],[0,1]],W.lin(stone));
  for(const [a,b] of [[339.53,341],[392,395.69]])run(a,b,b>341?courtTop:-388,-341.34,deck,.085,'plain');
  run(395.69,396,courtTop,-341.34,stone);
}
