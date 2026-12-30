// The short covered section of 耀福街, distinct from the Hongfu underpass.
import {at,clamp} from './road-surface.js';
import {northMouth,southMouth} from './yaofu-grade.js';
import {yaofuAtlas,billboard,portalSigns} from './yaofu-art.js';
import {MeshBasicMaterial} from './lib/three.module.min.js';
import {yaofuGate,gateSpace} from './yaofu-gate.js';

const half=6.04,soffit=4.86,length=southMouth-northMouth,period=length/5;
const faceUV=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];

// Exclude the generic road lamps, vegetation and parked cars, retaining
// the two outdoor verges all the way up to the portal piers.
export function yaofuBlocked({x,z},road){
  if(gateSpace(x,z))return true;
  if(x<944||x>1048||z< -585||z> -482||road?.n!=='耀福街')return false;
  for(let i=1;i<road.p.length;i++){
    const d0=road.L[i-1],d1=road.L[i];
    if(d1<northMouth)continue;
    if(d0>southMouth)break;
    const [a,b]=road.p[i-1],[c,d]=road.p[i],u=(c-a)/(d1-d0),v=(d-b)/(d1-d0);
    const t=clamp(u*(x-a)+v*(z-b),Math.max(northMouth,d0)-d0,Math.min(southMouth,d1)-d0);
    if(Math.hypot(x-a-t*u,z-b-t*v)<13)return true;
  }
  return false;
}

function section(road,ground,d){
  const [x,z]=at(road,d),[a,b]=at(road,d-3),[c,f]=at(road,d+3);
  const norm=Math.hypot(c-a,f-b),u=(c-a)/norm,v=(f-b)/norm;
  const y=ground(x,z)+.165;
  // Positive offsets are on the southeast side looking towards 福宁路.
  const point=(o,h,along=0)=>[x+v*o+along*u,y+h,z-u*o+along*v];
  return {x,z,y,d,u,v,point};
}

function mouth({box,cyl,sign,walls,ground,buf,lin},frame,south,plants){
  const {u,v,x,y,z,point}=frame,dir=south?1:-1,ry=Math.atan2(u*dir,v*dir);
  function beam(off,h,depth,w,H,D,col,mat='plain'){
    const p=point(off*dir,h,depth*dir);
    box(mat,...p,w,H,D,col,ry);
  }
  beam(0,soffit,-.08,13.2,1.2,.66,'#b3a292');
  for(const s of [-1,1]){
    beam(s*6.38,-.6,-.08,.64,5.47,.66,'#ad9f91');
    beam(s*6.38,-.38,.26,.48,5.25,.06,'#bcae9f');
    beam(s*5.95,soffit+.15,-.38,.12,4.02,.15,'#68645c','metal');
    const [a,b,c]=point(s*6.45,-.5),[e,,f]=point(s*12.7,-.5);
    const top=point(s*6.45,soffit+1.19);
    const tip=[e,ground(e,f)-.28,f];
    buf('plain',x,z).quad([a,b,c],tip,[e,tip[1]+.1,f],top,
      [dir*u,0,dir*v],faceUV,lin('#9b968b'));
    walls.push([a,c,e,f]);
    // Thick planting over the triangular ends of the embankment.
    for(let i=0;i<8;i++){
      const [X,,Z]=point(s*(7.18+i*.71),0,dir*(.62+.22*Math.sin(i*5)));
      plants.push({x:X,z:Z,k:2,s:south?1.36:.91,c:[.74,.76,.58]});
    }
    if(s===1){
      const [X,,Z]=point(9,0,-2*dir);
      plants.push({x:X,z:Z,k:0,s:1.14,y:y+3.42});
    }
  }
  const h=soffit+1.2;
  beam(0,h,-.06,12.27,3.15,.18,'#504e48');
  sign('',...point(0,h+1.58,.04*dir),ry,12.26,3.14,{bg:'#355858',glow:.26,
    pixelsPerMetre:81,draw:(g,w,h)=>billboard(g,w,h,south)});
  sign('',...point(0,soffit+.63,.27*dir),ry,13.18,1.12,{bg:'#c7b7a9',glow:.19,
    pixelsPerMetre:78,draw:(g,w,h)=>portalSigns(g,w,h,south)});
  if(south){
    const [X,,Z]=point(-9.9,0,2.4),H=ground(X,Z);
    box('plain',X,H+.26,Z,3.18,1.69,.1,'#266498',ry);
    for(const side of [-1,1])beam(-9.9+side*1.32,-.64,2.32,.072,2.2,.072,'#645c4e','metal');
    sign('',X+u*.06,H+1.12,Z+v*.06,ry,3.16,1.65,
      {bg:'#148ac4',glow:.1,pixelsPerMetre:77,draw(g,w,h){
        g.save();
        g.scale(w/316,h/165);
        g.textAlign='center';g.textBaseline='middle';
        g.font='900 106px sans-serif';
        g.fillStyle='#573299';g.fillText('洗车',164,72);
        g.strokeStyle='#bc3535';g.lineWidth=5;g.strokeText('洗车',158,66);
        g.fillStyle='#fff2cf';g.fillText('洗车',158,66);
        g.font='bold 30px sans-serif';g.fillStyle='#ffdf33';
        g.fillText('←  向前80米',158,143);
        g.restore();
      }});
    // The red hydrant and round cover sit in the verge, clear of the raised walk.
    const [a,,b]=point(-7.39,0,2.12),base=ground(a,b);
    cyl('plain',a,base-.04,b,.112,.66,'#c32d25',8);
    cyl('plain',a,base+.62,b,.158,.12,'#df392d',8,.055);
    box('plain',a,base+.39,b,.38,.14,.15,'#9f2822',ry);
    const [c,,e]=point(-7.2,0,4.04),lid=ground(c,e);
    cyl('plain',c,lid-.12,e,.36,.16,'#565853',12);
    cyl('plain',c,lid+.04,e,.31,.01,'#888982',12);
  }else{
    // Vine-covered retaining wall on the left and the low boundary
    // following the hedge on the right of the estate-bound lane.
    const first=point(-9,0),end=point(-9,0,-21);
    const [x,,z]=first,[X,,Z]=end;
    const top=(a,b,h)=>[a,ground(a,b)+h,b];
    buf('plain',x,z).quad(top(x,z,-.42),top(X,Z,-.42),top(X,Z,2.41),top(x,z,2.41),
      [v,0,-u],faceUV,lin('#c7c2b7'));
    walls.push([x,z,X,Z]);
    for(let j=0;j<25;j++){
      const [x,,z]=point(-8.18,0,-.84*(j+1));
      plants.push({x,z,k:2,s:.74,c:[.74,.81,.68]});
    }
    beam(-6.94,-.39,.97,.12,6.14,.12,'#918d85','metal');
    beam(-6.1,5.67,.97,1.77,.09,.09,'#989a95','metal');
    beam(-5.36,5.32,.97,.26,.37,.26,'#4d4c4a','metal');
  }
}

export function makeYaofu(W){
  const {roads,ground,box,buf,lin,walls,cyl}=W,road=roads[567],plants=[];
  if(road?.n!=='耀福街'||road.w!==9)return plants;
  yaofuAtlas(W);
  yaofuGate(W);
  const atD=d=>section(road,ground,d),n=60;
  const first=atD(northMouth),last=atD(southMouth);
  // Reduce the line-of-sight contrast at the mouth as the rider's eye
  // adjusts. Only the painted wall/ceiling and shadow overlay respond.
  const paint=W.mats.yaofuPaint,shade=W.mats.yaofuShade=new MeshBasicMaterial({
    transparent:true,depthWrite:false,vertexColors:true,color:'#e9e2ce'
  });
  W.night.push([shade,1]);
  const exposure=(_renderer,_scene,camera)=>{
    const {x,z}=camera.position;
    const inside=Math.min((x-first.x)*first.u+(z-first.z)*first.v,
      (last.x-x)*last.u+(last.z-z)*last.v);
    const t=clamp((inside+6)/15,0,1),adapt=t*t*(3-2*t),night=shade.emissiveIntensity||0;
    paint.color.setScalar(.029+.72*adapt+night*(.23-.41*adapt));
    shade.opacity=(.87-.55*adapt)*(1-night)+.28*night;
    shade.color.setScalar(.017+.081*night);
  };
  paint.onBeforeRender=shade.onBeforeRender=exposure;
  let a=first;
  for(let i=1;i<=n;i++){
    const b=atD(northMouth+length*i/n),A=a.point,B=b.point;
    const batch=buf('yaofuPaint',a.x,a.z),slab=buf('plain',a.x,a.z);
    const uv=(lo,hi)=>[[p,lo],[q,lo],[q,hi],[p,hi]],
      p=(a.d-northMouth)/period,q=(b.d-northMouth)/period;
    const roof=soffit+1.16;
    batch.quad(A(-half,soffit),B(-half,soffit),B(half,soffit),A(half,soffit),
      [0,-1,0],uv(.004,.371),[1,1,1]);
    const floor=(P,o,h)=>{
      const [x,,z]=P(o,0);
      return [x,ground(x,z)+h,z];
    };
    const shadow=buf('yaofuShade',a.x,a.z);
    shadow.quad(floor(A,-4.5,.218),floor(B,-4.5,.218),floor(B,4.5,.218),floor(A,4.5,.218),
      up,faceUV,[1,1,1]);
    slab.quad(A(-6.5,roof),B(-6.5,roof),B(6.5,roof),A(6.5,roof),up,faceUV,lin('#536038'));
    for(const s of [-1,1]){
      const inner=[-a.v*s,0,a.u*s];
      const step=s*half,[l,,m]=A(step,0),[r,,t]=B(step,0);
      walls.push([l,m,r,t]);
      batch.quad(A(step,-.15),B(step,-.15),B(step,soffit),A(step,soffit),inner,
        uv(.39,.999),[1,1,1]);
      shadow.quad(floor(A,4.5*s,.331),floor(B,4.5*s,.331),floor(B,step,.331),floor(A,step,.331),
        up,faceUV,[1,1,1]);
      const edge=P=>{
        const [x,,z]=P(12.7*s,0);
        return [x,ground(x,z)-.28,z];
      };
      const E=edge(A),F=edge(B);
      slab.quad(A(s*6.5,roof),B(s*6.5,roof),F,E,
        [.68*s*a.v,.73,-.68*s*a.u],faceUV,lin('#57633d'));
      walls.push([E[0],E[2],F[0],F[2]]);
      if(i%2){
        const toe=P=>{
          const [x,,z]=P(s*4.475,0),y=ground(x,z)+.165;
          return [[x,y+.018,z],[x,y+.108,z]];
        };
        const [l,L]=toe(A),[r,R]=toe(B);
        slab.quad(l,r,R,L,inner,faceUV,lin('#e8cf44'));
      }
    }
    a=b;
  }
  mouth(W,first,false,plants);mouth(W,last,true,plants);
  for(let i=0;i<15;i++){
    const {point,u,v,x,y,z}=atD(northMouth+period*(i+.5)/3);
    const ry=Math.atan2(u,v);
    for(const s of [-1,1]){
      box('plain',...point(s*5.72,soffit-.16),.51,.17,.56,'#414446',ry);
      box('yaofuLamp',...point(s*5.72,soffit-.19),.4,.061,.43,'#fbffff',ry);
    }
    // Flexible striped lane separators are scenery only.
    box('plain',x,y-.022,z,.34,.055,.34,'#222424',ry);
    for(let k=0;k<4;k++)cyl('plain',x,y+.033+.102*k,z,.133-k*.024,.102,
      k%2?'#eceae0':'#232628',8,.109-k*.024);
  }
  // Keep trunks on the slope itself. The prop collision grid is 2D,
  // so trees rooted directly above the lanes would block riders below.
  for(let i=0;i<19;i++){
    const {point}=atD(northMouth+4+i*4.5),off=8.55+Math.sin(i*4)*1.15;
    const [x,top,z]=point(off,soffit+1.16),[a,,b]=point(12.7,0);
    const y=top+(ground(a,b)-.28-top)*(off-6.5)/6.2-.23;
    plants.push({x,y,z,k:0,s:.74+.18*Math.cos(i*7)});
  }
  return plants;
}
