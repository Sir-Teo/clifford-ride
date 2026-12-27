// The original estate art specified approximate locations along north/south
// streets. Resolve those against the current centre lines before drawing.
import {D,at,buf,ground,lin,roadY} from './world.js';
import {seg,spatialHash} from './navigation.js';

const north=[-480,-326,-107,5], south=[165,263,361,459,557,655,753];
const fuyi=[-98,-2,67,240,420,600];
const sites=[
  [7,'',north],[8,'祈福大道',north],[18,'祈福大道',south],[17,'祈福大道',south],
  [192,'学院路',[-405,-245,-165,-128,20,150,290]],
  [224,'福怡路',fuyi],[649,'福怡路',fuyi]
];

export function speedHumps(roads,roadH,crossings){
  const strips=[];
  for(const [id,name,targets] of sites){
    const r=roads[id];
    if(!r || r.n!==name || r.c!==5)continue;
    for(const z0 of targets){
      const k=r.p.findIndex((p,i)=>i && (p[1]-z0)*(r.p[i-1][1]-z0)<=0 && p[1]!==r.p[i-1][1]);
      if(k<1)continue;
      const d0=r.L[k-1]+(r.L[k]-r.L[k-1])*(z0-r.p[k-1][1])/(r.p[k][1]-r.p[k-1][1]);
      // Fit whole half-metre modules. Leave the gutter and inlet on each side clear.
      const count=Math.floor((r.w-1.2)/.5), half=count*.25;
      for(const offset of [0,3,-3,6,-6,9,-9,12,-12]){
        const d=3*Math.floor(d0/3)+1.5+offset;
        if(d<15 || d>r.len-15 || r.L.some(l=>Math.abs(l-d)<2))continue;
        const [x,z,tx,tz]=at(r,d);
        if(crossings.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<R+half+2))continue;
        const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
        // Stay out of side streets across the full strip, including its ends.
        const overlap=roadH.get(x,z).some(([a,b,q])=>{
          if(q===r || q.c>8)return false;
          for(let v=-half;v<=half;v+=.5)if(seg(...point(0,v),a,b)[0]<q.w/2+.5)return true;
          return false;
        });
        if(overlap)continue;
        strips.push({x,z,tx,tz,half,count,point,r,d});
        break;
      }
    }
  }
  // Short strips at two estate corners and just west of the gate on 十八街.
  // Use the same three-metre mesh grid as the avenue strips.
  for(const [enabled,id,name,vertex,offset] of [
    [D?.bqu,261,'福华十一街',1,17],
    [D?.aqu,251,'福华八街',2,14],
    [D?.academy,628,'绿怡花园十八街',0,69]
  ]){
    const r=roads[id];
    if(!enabled||r?.n!==name)continue;
    const d=3*Math.floor((r.L[vertex]+offset)/3)+1.5;
    const [x,z,tx,tz]=at(r,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    strips.push({x,z,tx,tz,half:2,count:8,point,r,d});
  }
  return strips;
}

const black=lin('#252629'),yellow=lin('#e6ad26'),recess=lin('#151617');
const uv=[[0,0],[0,.1],[.1,.1],[.1,0]];
const profile=[[-.175,.004],[-.115,.032],[-.055,.046],[0,.05],[.055,.046],[.115,.032],[.175,.004]];

export function drawHump(strip,batch=buf('kerb',strip.x,strip.z)){
  const {point,half,count,r,tx,tz}=strip;
  // Match the diagonal and three-metre spacing of world.ribbon. Sampling
  // the terrain directly can sink a strip into a road spanning a slope break.
  const n=Math.ceil(r.w/2.6), span=r.w/n;
  const row=u=>Array.from({length:n+1},(_,i)=>ground(...point(u,i*span-r.w/2))+roadY(r.c));
  const a=row(-1.5),b=row(1.5);
  function vertex(u,v,h){
    const [x,z]=point(u,v),t=u/3+.5,p=(v+r.w/2)/span,i=Math.floor(p),s=p-i;
    const y=a[i]*(1-Math.max(t,s))+b[i+1]*Math.min(t,s)+(s<t?b[i]*(t-s):a[i+1]*(s-t));
    return [x,y+h,z];
  }
  for(let i=0;i<count;i++){
    const v=i*.5-half+.25,l=v-.247,rgt=v+.247,color=i%2?yellow:black;
    for(let j=1;j<profile.length;j++){
      const [u,h]=profile[j-1],[w,k]=profile[j],slope=(h-k)/(w-u),m=1/Math.hypot(slope,1);
      const normal=[tx*slope*m,m,tz*slope*m];
      batch.quad(vertex(u,l,h),vertex(u,rgt,h),vertex(w,rgt,k),vertex(w,l,k),normal,uv,color);
      for(const side of [-1,1]){
        const e=side<0?l:rgt;
        batch.quad(vertex(u,e,0),vertex(w,e,0),vertex(w,e,k),vertex(u,e,h),[-tz*side,0,tx*side],uv,black);
      }
    }
    // Recessed mounting holes represented by a dark inset on the crown.
    for(const j of [v-.16,v+.16]){
      batch.quad(vertex(-.017,j,.051),vertex(0,j+.017,.052),vertex(.017,j,.051),
                 vertex(0,j-.017,.052),[0,1,0],uv,recess);
    }
  }
}

// A rounded tyre starts rising before its contact patch reaches the rubber.
// Keep the same footprint for motion and sound, including angled crossings.
export function humpField(strips){
  const index=spatialHash(8);
  for(const s of strips){
    const r=s.half+1;
    index.put(s.x-r,s.z-r,s.x+r,s.z+r,s);
  }
  return function lift(x,z){
    for(const s of index.get(x,z)){
      const dx=x-s.x,dz=z-s.z,u=dx*s.tx+dz*s.tz;
      if(Math.abs(u)>=.255 || Math.abs(dz*s.tx-dx*s.tz)>s.half)continue;
      return .05*(1-(u/.255)**2);
    }
    return 0;
  };
}

// Rotate the fork around the head tube instead of the rider's hips. The
// handlebar and front tyre must pivot about the same point on tight turns.
const stem=.84;
export function steerBar(bar){
  const a=bar.rotation.y;
  bar.position.set(stem*Math.sin(a),0,stem*(Math.cos(a)-1));
}

// Axle offsets are those of the rendered bicycle. Sample the swept path
// even at the 50 ms frame cap. No force is fed into guidance or hill grade.
export function wheelResponse(lift,impact){
  const front={},rear={};
  function wheel(w,x,z,dt){
    const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz);
    if(!dt || !Number.isFinite(d) || d>1.5){
      w.y=lift(x,z);
      w.on=w.y>0;
    }else{
      const n=Math.max(1,Math.ceil(d/.075)),mix=1-Math.exp(-dt*34/n);
      for(let i=1;i<=n;i++){
        const h=lift(w.x+dx*i/n,w.z+dz*i/n);
        if(!w.on && h>.012 && d/dt>.65)impact(d/dt);
        w.on=h>.012 || (w.on && h>0);
        w.y+=(h-w.y)*mix;
      }
      if(w.y<.00001)w.y=0;
    }
    w.x=x;
    w.z=z;
    return w.y;
  }
  return function respond(bike,dt,barAngle=0){
    const dx=Math.sin(bike.h),dz=-Math.cos(bike.h);
    const trail=1.07-stem,a=bike.h-barAngle;
    const f=wheel(front,bike.x+dx*stem+trail*Math.sin(a),bike.z+dz*stem-trail*Math.cos(a),dt);
    const b=wheel(rear,bike.x-dx*.42,bike.z-dz*.42,dt);
    return {rise:(f*.42+b*1.07)/1.49,pitch:Math.atan2(f-b,1.49)};
  };
}
