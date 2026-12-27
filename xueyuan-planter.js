// The white mosaic bed at the east end of the school crossing. The
// existing roadside tree and two shrubs project through the clipped top.
import {terraceMosaic} from './abc-mosaic.js';

export function xueyuanPlanter(env){
  const {ground,buf,lin,walls}=env;
  const x=249.025,w=.995,north=-583.73,south=-578.10,r=.38;
  const tile=buf(terraceMosaic(env),x,north),leaf=buf('hedge',x,north);
  // Sample both sides at matching stations. Turn the coping around each
  // corner and follow the change in grade near the end of the block.
  const half=side=>{
    const points=[];
    function add(z,angle){
      const dx=side*Math.cos(angle),dz=Math.sin(angle);
      const X=x+side*(w-r)+dx*r,Z=z+dz*r;
      const y=ground(X,Z),tip=.95+.021*Math.sin(17*Z+X)+.015*Math.sin(26*X);
      const p=(d,h)=>[X-d*dx,y+h,Z-d*dz];
      points.push([p(0,-.05),p(0,.18),p(0,.62),p(.073,.62),
        p(.064,tip-.099),p(.163,tip)]);
    }
    for(let j=-4;j<0;j++)add(north+r,j*Math.PI/8);
    for(let j=0;j<=10;j++)add(north+r+(south-north-2*r)*j/10,0);
    for(let j=1;j<=4;j++)add(south-r,j*Math.PI/8);
    return points;
  };
  const left=half(-1),right=half(1),loop=left.concat(right.slice().reverse());
  const up=[0,1,0],foot=lin('#b5aea1'),glaze=lin('#f6f4eb'),lip=lin('#edece3');
  let u=0;
  for(const [i,a] of loop.entries()){
    const b=loop[(i+1)%loop.length],[X,,Z]=a[0],[B,,C]=b[0];
    const dx=B-X,dz=C-Z,d=Math.hypot(dx,dz),normal=[-dz/d,0,dx/d];
    walls.push([X,Z,B,C]);
    const strip=(batch,k,scale,v,V,N,tint)=>{
      batch.quad(a[k],b[k],b[k+1],a[k+1],N,
        [[u,v],[u+d,v],[u+d,V],[u,V]].map(([s,t])=>[s/scale,t/scale]),tint);
    };
    strip(tile,0,2.56,-.23,0,normal,foot);
    strip(tile,1,2.56,0,.44,normal,glaze);
    strip(tile,2,2.56,.44,.513,up,lip);
    strip(leaf,3,1.55,0,.23,normal,[.76,.79,.59]);
    strip(leaf,4,1.55,.23,.37,[-.707*dz/d,.707,.707*dx/d],[.97,.99,.77]);
    u+=d;
  }
  for(let i=1;i<left.length;i++){
    const q=[left[i-1][5],left[i][5],right[i][5],right[i-1][5]];
    leaf.quad(...q,up,q.map(([X,,Z])=>[(X-x)/1.55,(Z-north)/1.55]),[1.12,1.07,.84]);
  }
}
