// 第十九街 at the Tianhu crossing. Matched across the two 2017
// views in docs/east-tables.md. Keep the portable chain out of traffic.
import {speed20} from './aqu-corner.js';
import {hydrant,hydrantCoupling} from './lakeview-verges.js';
import {clippedHedge} from './street-hedge.js';

export function nineteenthCorner(W){
  const {buf,ground,cyl,solid,sign,lin,drawDrain}=W;
  const x=1308.64,z=88.46,y=ground(x,z);
  cyl('metal',x,y-.11,z,.041,2.34,'#43896c',9);
  solid(x,z,.12,.12);
  // The face looks down the hill. A plain metal back remains visible
  // on the return, with a narrow gap between the plate and the post.
  const h=y+2.29,angle=-1.96,c=Math.cos(angle),s=Math.sin(angle);
  const plate=buf('metal',x,z),tint=lin('#64726e');
  const p=i=>[x+.046*s+.342*c*Math.cos(i),h+.342*Math.sin(i),z+.046*c-.342*s*Math.cos(i)];
  for(let i=1;i<19;i+=2){
    const a=Math.PI/10;
    plate.quad(p(0),p((i+2)*a),p((i+1)*a),p(i*a),[-s,0,-c],
      [[0,0],[0,1],[1,1],[1,0]],tint);
  }
  sign('',x+.062*s,h,z+.062*c,angle,.69,.69,{draw:speed20,streetPlate:true,pixelsPerMetre:166,glow:.07});

  clippedHedge(W,()=>88.89,1302.4,1308.27,1.03,.69,[.67,.79,.45],-.12,true);
  hydrant(W,1310.41,88.71,.018);
  hydrantCoupling(W,1310.41,ground(1310.41,88.71)+.018,88.71);
  // The reverse angle places the grate beside the last yellow tooth.
  drawDrain(buf('kerb',1308.77,86),(u,v)=>{
    const X=1308.77+u,Z=86+(1322.8-X)*.6/153-v;
    return [X,ground(X,Z)+.163,Z];
  });
}
