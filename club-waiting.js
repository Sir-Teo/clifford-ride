// 半山会所 · the tiled walk between the shop bank and the waiting box.
// d increases towards the striped crossing, t towards the shops.
// See docs/club-street.md for the two views around the glass notice case.
import {yiyunPoint as pos} from './yiyun-parking.js';

const main=[692.27,732.97,10.34,12.246];
const paths=[main,[692.27,694.073,12.246,20.672],
  [708.53,720.19,9.3,10.34],[722.42,726.58,5.615,10.34]];
const height=(d,t)=>d>=722.42&&d<=726.58&&t<7.42?
  .171+.089*Math.max(0,Math.min(1,(7.42-t)/1.3)):.171;
export function waitingLift(d,t){
  if(d<main[0]||d>main[1]||t<5.615||t>20.672)return 0;
  for(const [a,b,l,r] of paths)if(d>=a&&d<=b&&t>=l&&t<=r)return height(d,t);
  return 0;
}

function walk(W,{strip,point,edge}){
  for(const [a,b,l,r] of paths){
    if(l>6){
      strip(a,b,l,r,.171,'pave',[.522,.464,.417]);
      for(const u of [a,b])edge(u,l,u,r);
    }else{
      const B=W.buf('pave',...pos(724.5,7));
      // Allow 4 mm over the existing pavement where the tiles lap its edge.
      const rim=(d,t)=>height(d,t)+.004*Math.max(0,Math.min(1,(6.77-t)/.65));
      const q=(d,t)=>point(d,t,rim(d,t));
      const T=[l,6.12,6.77,7.42,8.15,8.88,9.61,r];
      for(const u of [a,b])for(let i=1;i<T.length;i++)edge(u,T[i-1],u,T[i],rim);
      edge(a,l,b,l,rim);
      for(let i=0;i<T.length-1;i++)for(let j=0;j<8;j++){
        const u=a+(b-a)*j/8,v=a+(b-a)*(j+1)/8;
        const p=[q(u,T[i]),q(u,T[i+1]),q(v,T[i+1]),q(v,T[i])];
        B.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.643,z*.643]),[.522,.464,.417]);
      }
    }
  }
  for(const [a,b,t] of [[692.27,708.53,10.34],[720.19,722.42,10.34],[726.58,732.97,10.34],
    [694.073,695.1,12.246],[731.02,732.97,12.246]])edge(a,t,b,t);

  // Baidu 4_14 and 4_15. Pale kerbs against the clipped beds, not
  // across the open boarding strip. Close the gap behind the walk.
  const rim=()=>.279;
  for(const [a,b,l,r] of [[695.1,731.02,12.246,12.45],
    [709.36,714.28,6.648,6.76],[718.79,722.27,6.648,6.805]]){
    strip(a,b,l,r,rim(),'plain',[.392,.358,.321]);
    edge(a,l,b,l,rim);
    for(const d of [a,b])edge(d,l,d,r,rim);
  }
  // Narrow joints in the large grey slabs beneath the arch.
  const joint=[.107,.096,.084];
  for(let i=0;i<5;i++){
    const t=6.689+i*.622;
    strip(714.325,718.735,t,t+.026,.191,'plain',joint);
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const d=714.51+i*1.117+(j%2)*.5585,t=6.715+j*.622;
    strip(d,d+.018,t,t+.596,.191,'plain',joint);
  }
}

function notice(W,basis){
  const {block,solid,floor}=basis(W,712.04,12.66),y=floor(0,0);
  for(const s of [-1,1]){
    block(s*.661,0,y-.418,.052,2.06,.061,'#79776b');
    block(s*.689,0,y+.66,.073,1.039,.135,'#938f84');
  }
  block(0,0,y+.713,1.35,.955,.086,'#ae946c');
  for(const h of [.679,1.622])block(0,0,y+h,1.433,.066,.142,'#afa89b');
  block(0,0,y+1.687,1.517,.035,.23,'#9a9994');
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.301;
    block(u,-.047,y+1.358,.293,.242,.012,'#d0cfbf');
    for(let j=0;j<4;j++)block(u,-.055,y+1.409+j*.037,.201-.023*(j%3),.009,.007,'#868776');
  }
  block(-.029,-.054,y+.845,.352,.485,.019,'#9cae84');
  for(let i=0;i<7;i++)block(-.029,-.068,y+.922+i*.051,.212+.037*(i%3),.014,.008,'#617561');
  solid(0,0,1.433,.162);
}

function verge(W,basis){
  // Use the same road mitres for both faces of each band. Tops carry
  // the continuous fall from the uphill side door to the court.
  const green=W.buf('hedge',...pos(713,11));
  for(const [a,b,t,w,c] of [[695.1,731.02,12.996,1.125,'#abcb61'],
    [696.45,708.484,9.986,.626,'#adbd54'],[709.36,714.28,7.452,1.405,'#acc457'],
    [718.79,722.27,7.454,1.32,'#9cbc42'],[726.74,729.4,8.278,2.994,'#98ad45']]){
    const n=Math.ceil((b-a)/.62),pitch=(b-a)/n,col=W.lin(c);
    const face=(A,B,C,D,h=0)=>{
      const u=B[0]-A[0],v=B[2]-A[2],l=Math.hypot(u,v)||1;
      green.quad(A,B,C,D,h?[0,1,0]:[v/l,0,-u/l],[[0,0],[.32,0],[.32,.29],[0,.29]],col);
    };
    const section=(d,t,h)=>{const [x,z]=pos(d,t);return [x,W.ground(x,z)+h,z]};
    let last;
    for(let j=0;j<=n;j++){
      const d=a+pitch*j,h=.617+.014*Math.sin(.73*j),l=t-w/2,r=t+w/2;
      const lt=section(d,l,h),rt=section(d,r,h),lb=section(d,l,-.109),rb=section(d,r,-.109);
      if(j===0)face(rt,lt,lb,rb);
      if(j===n)face(lt,rt,rb,lb);
      if(j){
        const [A,B,C,D]=last;
        face(A,B,rt,lt,1);
        face(A,lt,lb,C);
        face(rt,B,D,rb);
      }
      last=[lt,rt,lb,rb];
    }
  }
  for(const [d,t] of [[705.93,9.86],[709.98,7.484],[712.03,7.455],[719.52,7.49],[721.11,7.47]]){
    const [x,z]=pos(d,t);
    W.ball?.('hedge',x,W.ground(x,z)+.869,z,.542,'#c2d277',.965);
  }
  for(const d of [696.51,699.43,702.35,705.28,708.22,711.14,713.7]){
    const {floor,block}=basis(W,d,d>708?8.153:10.076),y=floor(0,0);
    block(0,0,y-.241,.067,.923,.067,'#694d35');
    block(0,0,y+.578,.078,.048,.078,'#c0af83');
  }
}

function litterBin(W,basis){
  const {at,floor,solid,block}=basis(W,719.226,6.349),h=floor(0,0)+.012;
  W.cyl('metal',...at(0,0,h),.279,.628,'#626569',12,.236);
  W.cyl('metal',...at(0,0,h+.616),.31,.062,'#52575c',12);
  W.cyl('metal',...at(0,0,h+.674),.306,.242,'#777a79',12,.067);
  block(0,-.222,h+.388,.277,.171,.067,'#303539');
  solid(0,0,.521,.521);
}

export function waitingGarden(W,kit,basis){
  walk(W,kit);
  notice(W,basis);
  verge(W,basis);
  litterBin(W,basis);
}
