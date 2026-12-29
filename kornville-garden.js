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
export function shellGarden({buf,ground,lin},roads){
  if(roads[453]?.p[0]?.join()!=='-593.9,530.4')return;
  const x=-593.35,z=511,b=buf('hedge',x,z);
  const lamp=buf('white',x,z),black=lin('#222a2e'),lens=lin('#c7c2ab');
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
    // Two narrow lens slots below the black cap in the Fang close-up.
    const rim=(j,h)=>[X+.087*Math.sin(j*Math.PI/3),Y+h,Z+.087*Math.cos(j*Math.PI/3)];
    for(let j=0;j<6;j++){
      const t=(j+.5)*Math.PI/3,n=[Math.sin(t),0,Math.cos(t)];
      let low=-.064;
      for(const [h,c] of [[.34,black],[.376,lens],[.45,black],[.484,lens],[.55,black]]){
        lamp.quad(rim(j,low),rim(j+1,low),rim(j+1,h),rim(j,h),n,uv,c);
        low=h;
      }
    }
    for(const j of [0,3])
      lamp.quad(rim(j,.55),rim(j+1,.55),rim(j+2,.55),rim(j+3,.55),[0,1,0],uv,black);
  }
  // Two ochre bands cross the north-west arc. Use the local 453
  // tangent halfway between its two bends and leave both kerbs clear.
  // The street cameras only resolve the teeth by the eastern gate, so
  // keep the banding flush here. See docs/kornville-ring.md.
  const arc=roads[453].p.slice(16,18);
  if(arc.join()!=='-598.3,492.3,-602.3,493.8'||roads[453].w!==5.5)return;
  const [[u,v],[U,V]]=arc;
  const len=Math.hypot(U-u,V-v),dx=(U-u)/len,dz=(V-v)/len;
  const paint=buf('kerb',u,v),gold=lin('#e8b54e');
  function mark(along,across){
    const X=(u+U)/2+dx*along-dz*across,Z=(v+V)/2+dz*along+dx*across;
    return [X,ground(X,Z)+.147,Z];
  }
  for(const start of [-.91,.29])for(let i=0;i<6;i++){
    const a=(i-3)*.81,b=a+.804;
    paint.quad(mark(start,a),mark(start,b),mark(start+.62,b),mark(start+.62,a),
      [0,1,0],uv,gold);
  }
}
