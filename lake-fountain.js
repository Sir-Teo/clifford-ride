// North-bank clearing. The aerial resolves a pale blue circle and a
// small dark centre, but gives little detail below the tree canopy.
import {clippedHedge} from './street-hedge.js';
import {tiledPool} from './tiled-pool.js';

const x=268.5,z=398.3,tau=2*Math.PI,n=80;
const at=(a,r)=>[x+r*Math.cos(a),z+r*Math.sin(a)];
const ring=(a,r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
const up=[0,1,0];

function basin({buf,mats,ground,lin,cyl,walls},level){
  tiledPool(mats,'northPool',0x6ca5a6);
  const stone=buf('plain',x,z),pool=buf('northPool',x,z);
  const h=Math.max(level,...Array.from({length:n},(_,i)=>ground(...at(tau*i/n,9.02))))+.048;
  // Keep a single horizontal water plane. The wall becomes a low
  // retaining wall where the bank falls away towards the lake.
  const trim=['#867865','#ad9c84','#d0bca0','#ddccb0','#f2e4cc','#6c9292','#87b3b2'].map(lin);
  const profile=[[9.24,-1.9],[9.24,-.115,1],[9.18,-.078,0],[9.18,.026,1],
    [9.29,.026,0],[9.29,.149,2],[9.268,.174,4],[8.944,.174,3],
    [8.92,.152,4],[8.92,.044,2],[8.96,.044,5],[8.96,-.085,6]];
  const waterTint=[.71,.95,1.03,.96,.81,.51];
  const radii=[.89,1.24,4.4,7.92,8.77,8.98];
  const start=pool.nv;
  for(const [i,r] of radii.entries())for(let j=0;j<n;j++){
    const [u,v]=at(tau*j/n,r),c=waterTint[i];
    pool.v(u,h,v,0,1,0,u/2.94,v/2.94,c,c,c);
  }
  const edge=a=>profile.map(([r,y])=>ring(a,r,h+y)),first=edge(0);
  let left=first;
  for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n,m=(a+b)/2;
    const right=j+1===n?first:edge(b);
    walls.push([...at(a,9.29),...at(b,9.29)]);
    const shade=1-.081*((j*23)%13)/13;
    for(let i=1;i<profile.length;i++){
      const [r,y]=profile[i-1],[R,Y,index]=profile[i],l=Math.hypot(R-r,Y-y);
      const normal=[(Y-y)*Math.cos(m)/l,(r-R)/l,(Y-y)*Math.sin(m)/l];
      const q=[left[i-1],left[i],right[i],right[i-1]];
      const uv=q.map(([u,v,w])=>[(u+v)*.63,(w-v)*.67]);
      stone.quad(...q,normal,uv,trim[index],undefined,[shade,shade,shade,shade]);
    }
    left=right;
    // Fine joints in the retaining courses and the coping above.
    const joint=(r,y,R,Y,normal)=>{
      const q=[ring(a-.001,r,h+y),ring(a+.001,r,h+y),ring(a+.001,R,h+Y),ring(a-.001,R,h+Y)];
      stone.quad(...q,normal,q.map(([u,v,w])=>[u-v,w+v]),trim[0]);
    };
    joint(9.242,-.115,9.242,-1.48,[Math.cos(a),0,Math.sin(a)]);
    joint(8.944,.176,9.268,.176,up);
    // Darker at the skirt of the centre fitting and inside the coping.
    for(let i=1;i<radii.length;i++){
      const k=start+(i-1)*n,l=k+j,r=k+(j+1)%n;
      pool.tri(l,r,r+n,l,r+n,l+n);
    }
  }
  // A low dark fitting within the roughly two-metre central mark.
  // No tall bowl, spray or play equipment can be resolved here.
  cyl('plain',x,h-.16,z,.98,.22,'#758f8b',32,.89);
  cyl('metal',x,h+.06,z,.71,.085,'#586d67',32,.68);
  cyl('metal',x,h+.145,z,.34,.112,'#827864',20,.275);
  cyl('metal',x,h+.257,z,.248,.021,'#354342',20);
  // Low, overlapping stones break the blue edge in both road views.
  // Keep their inferred footprints inside the rim, away from the walk.
  for(const [u,v,r,H,c] of [[6.74,4.18,.96,.32,1],[6.31,4.92,.74,.22,2],[7.35,3.65,.64,.19,0]]){
    const base=stone.nv;
    for(let i=0;i<7;i++){
      const a=i*tau/7+u,s=Math.sin(a),t=Math.cos(a),R=r*(1+.1*Math.sin(i*4));
      for(const j of [0,1]){
        const d=j?R*.62:R,y=j?H*(1+.19*s):-.13;
        const [red,g,b]=trim[c],shade=j?1:.49;
        stone.v(x+u+d*s,h+y,z+v+d*t*.78,s*(j?.6:1),j?.8:0,t*(j?.6:1),0,0,red*shade,g*shade,b*shade);
      }
    }
    for(let i=0;i<7;i++){
      const a=base+2*i,b=base+2*((i+1)%7);
      stone.tri(a,b,b+1,a,b+1,a+1);
      if(i>0&&i<6)stone.tri(base+1,a+1,b+1);
    }
  }
}

// The reddish strip turns south around a clump of trees. The last
// metres are indistinct, so taper into the grove before the next clearing.
const trail=[[261.64,405.10,1.20],[258.5,409.9,1.24],[257.45,413,1.29],
  [257.19,416,1.21],[257.93,420.5,1.16],[259.46,425.1,1.32],
  [259.91,430.2,1.27],[259.94,433.2,1.25],[260.61,437.1,1.16],
  [260.89,439.85,1.03],[260.71,442.04,.58],[260.23,443.07,.15]];

// The entrance between the hedges is visible from 环湖北路. Fit the
// hidden part through the gap between the two mapped rows of trees.
const entry=[[272.92,376.66,.93],[272.43,380.6,.91],[272.21,384.1,.91],
  [272.06,387.2,.96],[271.94,388.65,1.01]];

// Use the same curved outline for turf removal and the ride surface.
export function fountainPaving(u,v,margin=0){
  if(u<255-margin||u>280+margin||v<376.66-margin||v>444+margin)return false;
  const r=Math.hypot(u-x,v-z);
  if(r>=9.12-margin&&r<=11.23+margin)return true;
  return onPath(entry,u,v,margin)||onPath(trail,u,v,margin);
}
function onPath(stations,u,v,margin){
  if(v<stations[0][1]-margin||v>stations.at(-1)[1]+margin)return false;
  for(let i=1;i<stations.length;i++){
    const [X,Z,W]=stations[i];
    if(v>Z&&i<stations.length-1)continue;
    const [a,b,w]=stations[i-1],t=Math.max(0,Math.min(1,(v-b)/(Z-b)));
    return Math.abs(u-(a+t*(X-a)))<=w+t*(W-w)+margin+1e-6;
  }
  return false;
}

function court({buf,ground,lin,items}){
  const path=buf('pave',x,z);
  const colour=['#c1a887','#ecd6ad','#b59876','#c39478','#d7ac88','#ccb28c'].map(lin);
  const P=([u,v],lift)=>[u,ground(u,v)+lift,v];
  const panel=(q,index,tone=1,inner=tone)=>{
    path.quad(...q,up,q.map(([u,,v])=>[u*.79,v*.79]),colour[index],undefined,[inner,inner,tone,tone]);
  };
  const bands=[9.16,9.47,9.58,10.91,11.04,11.21];
  // Fade the contact shadow from under the retaining wall across
  // the first course. Adjacent sectors share the same ground samples.
  const spoke=j=>bands.map(r=>P(at(tau*j/n,r),.065));
  const first=spoke(0);
  let left=first;
  for(let j=0;j<n;j++){
    const right=j+1===n?first:spoke(j+1),tone=1-(j%5)*.015;
    for(let i=1;i<bands.length;i++){
      panel([left[i-1],right[i-1],right[i],left[i]],[0,2,1,0,2,5][i],tone,i===1?tone*.36:tone);
    }
    left=right;
  }
  function section(a,b,t){
    const u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t,w=a[2]+(b[2]-a[2])*t;
    return [-w,-w+.105,w-.105,w].map(d=>P([u+d,v],.048));
  }
  for(const stations of [entry,trail])for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j],count=Math.ceil(b[1]-a[1]);
    let q=section(a,b,0);
    for(let i=0;i<count;i++){
      const p=section(a,b,(i+1)/count);
      for(let k=0;k<3;k++)panel([q[k],p[k],p[k+1],q[k+1]],stations===entry?(k===1?5:2):(k===1?3:4),1-(i%3)*.023);
      q=p;
    }
  }
  for(const d of [-1,1]){
    clippedHedge({ground,buf},v=>272.75-.084*(v-378)+d*1.57,378,385.9,.76,.63,lin('#58833c'));
  }
  if(!items)return;
  // Keep breaks for the east walk to the red shade and the older
  // southwest spur. Retain the clipped shrubs between them.
  const shrub=(u,v,k)=>items.push({x:u,z:v,k:2,s:.68+.24*Math.sin(k*2.13),
    stretch:.88,c:k%4?[.38,.53,.32]:[.48,.58,.32],crown:0,azimuth:k*.27});
  for(let j=0;j<56;j++){
    const a=tau*j/56;
    if(j<=1||j>=54||a>1.97&&a<2.86||j%11===3)continue;
    const [u,v]=at(a,12.32+.38*Math.cos(j*4.23));
    if(!onPath(entry,u,v,1.1))shrub(u,v,j);
  }
  for(let i=2;i<trail.length;i++){
    const [u,v,w]=trail[i];
    for(const d of [-1,1])shrub(u+d*(w+1.1),v,i*d);
  }
}
// Only the red slash and the layout are legible in the two road views.
function notice(g,w,h){
  g.save();g.scale(w/90,h/46);
  g.fillStyle='#eceee1';g.fillRect(0,0,90,46);
  g.strokeStyle='#b33238';g.lineWidth=3;
  g.beginPath();g.arc(19,23,15,0,tau);
  g.moveTo(8.5,12.5);g.lineTo(29.5,33.5);g.stroke();
  g.fillStyle='#43565a';
  // Two groups of print are visible. Leave their wording unspecified.
  for(let i=0;i<6;i++){
    const a=38+i*7.8;
    g.fillRect(a,10,6.4,3);
    g.fillRect(a+i%2,14,5,3.6);
  }
  for(const a of [38,49,60,72]){
    g.fillRect(a,24,9,2.8);
    g.fillRect(a,29,7,1.6);
  }
  g.fillRect(38,35,41,1);
  g.restore();
}
function entryBoard({box,ground,sign,walls}){
  if(!sign)return;
  const u=276.05,v=381.85,h=ground(u,v),dark='#253d35';
  box('plain',u,h-.08,v+.055,.063,1.55,.063,dark);
  box('plain',u,h+1.24,v,.9,.46,.048,dark);
  sign('',u,h+1.47,v-.031,Math.PI,.85,.42,{draw:notice,pixelsPerMetre:132});
  walls.push([u-.45,v,u+.45,v]);
}
export function fountainCourt(site,level){
  basin(site,level);
  court(site);
  entryBoard(site);
}
