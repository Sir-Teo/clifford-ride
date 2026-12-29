import {gardenInset} from './kornville-inset.js';
// The four-house row behind the fountain, as seen in the May 2022
// Bilibili sequence. The use of the blue area is uncertain.
const blueX=-606.82,blueZ=449.4;
export const inBlueGarden=(x,z)=>Math.abs(x-blueX)<4.41&&Math.abs(z-blueZ)<4.82;
export function backGarden(env,sites){
  const {box,ground}=env;
  if(sites[29]?.row==='B'&&sites[54]?.row==='C')gardenInset(env);
  if(!sites.some(s=>s.index===91&&Math.abs(s.x-blueX)<.1&&s.row==='D'))return;
  const x=blueX,z=blueZ,h=ground(x,z)+.089;
  // A flat finish and a low pale margin. No simulated water or new
  // interaction given the partial view beneath the tree canopy.
  box('white',x,h-.265,z,7.66,.248,8.08,'#c4c5b9');
  box('plain',x,h-.036,z,7.12,.052,7.51,'#54a7b6');
  for(const side of [-1,1]){
    box('hedge',x+side*4.09,h-.22,z,.46,.983,8.41,'#83984a');
    box('hedge',x+side*2.6,h-.21,z+4.34,2.91,.88,.54,'#869742');
  }
}

// The low outer border has a distinct yellow-green edge outside the red
// planting. Fit short bollard lights to the turf, not to a level plane.
export function shellGarden({buf,ground,lin,box},roads){
  if(roads[453]?.p[0]?.join()!=='-593.9,530.4')return;
  const x=-593.35,z=511,b=buf('hedge',x,z);
  const green=lin('#b8c34b'),shadow=lin('#a5ac39');
  const uv=[[0,0],[.7,0],[.7,.36],[0,.36]];
  function point(t,r,h){
    const X=x+r*Math.sin(t),Z=z+r*Math.cos(t);
    return [X,ground(X,Z)+h,Z];
  }
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32,c=a+Math.PI/32,m=(a+c)/2;
    const p=point(a,14.72,.397),q=point(c,14.72,.397);
    b.quad(point(a,14.72,-.08),point(c,14.72,-.08),q,p,[Math.sin(m),0,Math.cos(m)],uv,shadow);
    b.quad(p,q,point(c,14.03,.397),point(a,14.03,.397),[0,1,0],uv,green);
    if(i%8!==4)continue;
    const [X,Y,Z]=point(a,15.45,0);
    box('metal',X,Y-.072,Z,.137,.46,.137,'#34443b');
    box('white',X,Y+.388,Z,.119,.15,.119,'#e5dec7');
    box('metal',X,Y+.538,Z,.152,.067,.152,'#34443b');
  }
}
