import {courtEntryLift} from './lake-access.js';
import {boothStep,boothVerge} from './lake-garden-entry.js';
import {westBayLift,westBayVerge,westBays} from './lake-grid.js';
// Western shore of 祈福湖. The open areas in tools/places.py locate the
// round lookout and the southern bend. The approach through the trees
// from 环湖西路 and the short bend behind Photo 1 are estimates.
import * as T from './lib/three.module.min.js';
export {westApproach} from './lake-approach.js';
import {approachHeight,approachPlants,approachPaving,paveApproach} from './lake-approach.js';
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';
import {westLights} from './lake-lighting.js';
import {sailApproach,sailFloor,clearSailWalk} from './lake-sails.js';
import {clearCircuit} from './lake-circuit-plan.js';
import {seg,spatialHash} from './navigation.js';
import {clearLakePaths} from './lake-path-trees.js';
import {shoreShrubs} from './lake-shrubs.js';
import {galleryLift,galleryVerge} from './lake-gallery.js';
import {southFan,fanLift,fanPlants} from './lake-forecourt.js';
import {fireWalk,ringEntry,entryRise,moveRingVerge,paveRingEntry} from './lake-ring-entry.js';
import {ringWalk,ringRamp,ringPlants,paveRingWalk} from './lake-ring-walk.js';

const smooth=T.MathUtils.smoothstep;
const line=new T.CatmullRomCurve3([
  [244.32,697],[252,697],[258.7,700.8],[264,713.5],[263,724],
  [266.4,733.4],[274.1,738.1],[278.1,740.4],[279.1,745.6],
  [277.98,755.1],[276.65,767.8],[274.7,780.5],[270.45,790.8],
  [274,799.1],[283.45,814.6],[282.8,823.4],[278.1,834.4]
].map(([x,z])=>new T.Vector3(x,0,z)));
line.arcLengthDivisions=2048;
const length=line.getLength(),steps=Math.ceil(length/.85);
export const lakeRoute=line.getSpacedPoints(steps).map(({x,z})=>[x,z]);
const index=spatialHash(8);
for(let i=1;i<lakeRoute.length;i++){
  const [x,z]=lakeRoute[i-1],[u,v]=lakeRoute[i];
  index.put(Math.min(x,u)-4,Math.min(z,v)-4,Math.max(x,u)+4,Math.max(z,v)+4,i);
}
const radius=(x,z)=>Math.hypot(x-283,z-768);
function near(x,z,pad){
  if(x<239||x>292||z<692||z>839)return false;
  if(radius(x,z)<6.67+pad||approachPaving(x,z,pad))return true;
  for(const i of index.get(x,z)){
    if(seg(x,z,lakeRoute[i-1],lakeRoute[i])[0]<1.34+pad)return true;
  }
  return false;
}
export const lakePaving=(x,z)=>near(x,z,0)||sailApproach(x,z)||ringWalk(x,z)||ringEntry(x,z)||fireWalk(x,z)>0||southFan(x,z)||galleryLift(x,z)>0||westBayLift(x,z)>0||courtEntryLift(x,z)>0||boothStep(x,z);

// The original straight footpath is read from the survey, including the
// bend near the crossing. Leave a flush connection to its eastern edge.
export function bankLimits(water,walk){
  const bounds=new Map();
  for(let z=701;z<=800;z++){
    const cross=points=>{
      let x=Infinity;
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[u,v]=points[i];
        if(z<Math.min(b,v)||z>Math.max(b,v)||b===v)continue;
        const p=a+(u-a)*(z-b)/(v-b);
        if(Math.abs(p-282)<Math.abs(x-282))x=p;
      }
      return x;
    };
    const a=cross(walk.p)+walk.w*.5,b=cross(water.o)-.24;
    if(!Number.isFinite(a+b)||a>=b)throw new Error('Invalid west shore at '+z);
    bounds.set(z,[a,b]);
  }
  return bounds;
}

// The western lookout is level. Replant the bank between the original
// footpath and the retaining wall instead of exposing the low terrain grid.
const back=z=>z<769.1?272.5+(769.1-z)*3.9/57.9:272.5-(z-769.1)*6.9/11.6;
// The clipped grass rises toward the low hedge in Photo 1, with a
// narrow return over the stones at the water. Keep the cycle path level.
export const hedgeLine=z=>285.067-.039*(z-740);
function lawnRise(x,z){
  if(z<731||z>748||x<281.1||x>285.46)return 0;
  const edge=hedgeLine(z);
  return (.245+.17*smooth(z,739,744))*smooth(z,731,738)*(1-smooth(z,745,748))*
    smooth(x,281.1,284.31)*(1-smooth(x,edge-.255,edge));
}
const grade=(x,z,g,level)=>{
  const shore=smooth(x-back(z),1,8)*smooth(z,701,712)*(1-smooth(z,787,800));
  const apron=1-smooth(radius(x,z),6.7,15);
  const hill=smooth(z,725,739)*(1-smooth(z,773,799))*smooth(x-back(z),1,4.6);
  const crest=level+.51+.19*smooth(x,276.5,278.4)*(1-smooth(x,279,283))*(1-smooth(z,750,763));
  return g+lawnRise(x,z)+Math.max(0,(level+.42-g)*shore,(crest-g)*Math.max(apron,hill));
};
export function lakeFloor(x,z,ground,level){
  if(boothStep(x,z))return ground(x,z)+.15;
  const h=fireWalk(x,z)||galleryLift(x,z)||westBayLift(x,z)||courtEntryLift(x,z);
  if(h)return ground(x,z)+h;
  if(southFan(x,z))return ground(x,z)+fanLift(z);
  if(ringEntry(x,z,.001))return ground(x,z)+entryRise(z);
  const ramp=ringRamp(x,z);
  if(ramp!=null)return ground(x,z)+ramp;
  if(sailApproach(x,z))return sailFloor(x,z,ground,level);
  const crest=.034*smooth(z,739,743)*(1-smooth(z,754,761))*smooth(x,275.5,277.5);
  const joins=.159*(1-smooth(x,244.45,247.4))-.018*smooth(z,831.2,834.1);
  const g=ground(x,z);
  return approachHeight(x,z,g,level,grade(x,z,g,level)+.101+crest+joins);
}
export function bankFloor(x,z,ground,level){
  const g=ground(x,z);
  if(x<=250||x>=310||z<=701||z>=800)return g;
  const turf=grade(x,z,g,level);
  return approachHeight(x,z,g,level,turf+.101)-.101;
}
// Short, closely cut grass on the foreground lawn. Bake interleaved
// blades into one small repeating texture to avoid grass popping when
// the camera switches between the photograph and the bicycle.
export function lawnMaterial(rng){
  const r=rng(281740),n=256,p=new Uint8Array(n*n*4);
  const ink=(x,z,L,w)=>{
    const i=4*((x&255)+(z&255)*n);
    p[i]=L*.92*w;p[i+1]=L*w;p[i+2]=L*.43*w;p[i+3]=255;
  };
  for(let i=0;i<n*n;i++)ink(i,i>>8,71+r()*58,1);
  for(let i=0;i<22400;i++){
    const x=r()*n,z=r()*n,h=2+r()*5;
    const a=r()*Math.PI*2,d=Math.sin(a),f=Math.cos(a),L=56+107*r()+i*.0015;
    for(let j=0;j<h;j++){
      const t=j/h,u=Math.floor(x+d*j),v=Math.floor(z+j*(f+.28*t));
      ink(u,v,L,.7+.52*t);
      if(t<.6)ink(u+1,v,L,.62+.44*t);
    }
  }
  // Scatter darker clumps and patches of new growth on the seamless tile.
  for(let j=0;j<236;j++){
    const x=Math.floor(n*r()),z=Math.floor(n*r()),radius=3+Math.floor(17*r());
    const tint=(r()-.59)*.48;
    for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
      const w=1-(a*a+b*b)/(radius*radius);
      if(w<=0)continue;
      const i=4*(((x+a)&255)+n*((z+b)&255));
      for(let k=0;k<3;k++)p[i+k]=Math.min(255,p[i+k]*(1+tint*w*w));
    }
  }
  const map=new T.DataTexture(p,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  map.needsUpdate=true;
  return new T.MeshStandardMaterial({vertexColors:true,map,roughness:.94});
}
function plantBank({buf,ground,mats,rng},level,bounds){
  if(mats&&rng)mats.lakeTurf=lawnMaterial(rng);
  const rows=[],stride=37;
  for(const [z,[a,b]] of bounds){
    const row=[];
    for(let j=0;j<stride;j++){
      const x=a+(b-a)*j/(stride-1);
      const y=bankFloor(x,z,ground,level);
      // Bring the original mottled turf through the mesh at its inland edge.
      const feather=smooth(y-ground(x,z),0,.15);
      row.push([x,y-.07+.092*feather,z]);
    }
    rows.push(row);
  }
  // Dark collars below the shrubs and trunks soften into the lawn.
  const shade=([x,,z])=>{
    const trunk=Math.min(Math.hypot(x-284.35,z-743.37),Math.hypot(x-284.31,z-738.09));
    const edge=hedgeLine(z);
    const planted=smooth(z,731,737)*(1-smooth(z,745,748));
    // The inland lawn lies under the canopy. The crown thins toward
    // the hedge, leaving a lighter strip just above the water.
    const opening=.52+.64*smooth(x,282.61,284.14);
    const cover=1-planted*(1-opening*(.77+.23*smooth(z,739.3,740.7)));
    return cover*(1+.09*Math.sin(x*2.5+z*3.3)+.08*Math.cos(x*5.9-z*1.3))*
      (1-.45*planted*smooth(x,edge-.66,edge-.36))*(.43+.57*smooth(trunk,0,.58));
  };
  // The bank fits a single lakeTurf cell. Share each shaded corner
  // across adjacent squares, keeping the diagonal used by the grass.
  const turf=buf('lakeTurf',284,741),base=turf.nv;
  for(const row of rows)for(const p of row){
    const [x,y,z]=p,f=shade(p);
    const k=turf.v(x,y,z,0,1,0,x*.63+z*.28,z*.63-x*.28,.215,.224,.052)*4;
    turf.C[k]*=f;turf.C[k+1]*=f;turf.C[k+2]*=f;
  }
  for(let i=1;i<rows.length;i++)for(let j=1;j<stride;j++){
    const k=base+i*stride+j;
    turf.tri(k-stride-1,k-1,k,k-stride-1,k,k-stride);
  }
  // Short foreground blades follow the same triangle as the turf below.
  if(!rng||!bounds.has(738)||!bounds.has(744))return;
  const grass=turf,random=rng(4481);
  for(let i=0;i<1960;i++){
    const target=282.26+2.19*random(),z=738.42+5.43*random(),cell=Math.floor(z)-rows[0][0][2];
    const a=rows[cell],b=rows[cell+1],t=z-Math.floor(z);
    const u=(target-a[0][0])/(a.at(-1)[0]-a[0][0])*(a.length-1);
    const j=Math.floor(u),v=u-j;
    const sample=k=>a[j][k]*(1-Math.max(t,v))+b[j+1][k]*Math.min(t,v)+
      b[j][k]*Math.max(0,t-v)+a[j+1][k]*Math.max(0,v-t);
    const x=sample(0),y=sample(1);
    const height=.017+.039*random(),tint=shade([x,y,z])*(.73+.42*random());
    for(let k=0;k<4;k++){
      const angle=2.4*k+i,s=Math.sin(angle),c=Math.cos(angle);
      const w=.003+.004*random(),l=height*(.42+random());
      const point=(a,h,b,f)=>grass.v(x+s*a+c*b,y+h,z+c*a-s*b,-.5*s,.866,-.5*c,
        x*.63+z*.28,z*.63-x*.28,.215*f*tint,.24*f*tint,.054*f*tint);
      grass.tri(point(0,-.006,-w,.42),point(l,height*(.41+.47*random()),0,1.33),point(0,-.006,w,.47));
    }
  }
}

export function lakePlants(items,ground,level,bounds,roads,lake){
  approachPlants(items,ground,(x,z)=>lakeFloor(x,z,ground,level));
  // Move existing trees out of the paving, keeping their colours and
  // random sequence elsewhere in the estate.
  for(const t of items){
    clearSailWalk(t);
    boothVerge(t);
    if(t.k>3||!near(t.x,t.z,.92))continue;
    const x=t.x,z=t.z;
    for(let d=1;d<=15;d++){
      const u=x-d;
      if(u>246&&!near(u,z,1.03)){t.x=u;break}
      if(x+d<281&&z<730&&!near(x+d,z,1.03)){t.x=x+d;break}
      if(!near(x,z-d,1.03)){t.z=z-d;break}
    }
  }
  ringPlants(items);
  moveRingVerge(items);
  fanPlants(items);
  if(roads)galleryVerge(items);
  if(roads)clearLakePaths(items,roads,ground);
  westBayVerge(items,roads);
  clearCircuit(items);
  for(const t of items)if(t.k<3&&t.y==null&&t.x>250&&t.x<310&&t.z>701&&t.z<800){
    const [a,b]=bounds.get(Math.floor(t.z));
    if(t.x>a&&t.x<b)t.y=bankFloor(t.x,t.z,ground,level)-.085;
  }
  const plant=(x,z,s,i)=>{
    if(near(x,z,.24))return;
    items.push({x,z,y:bankFloor(x,z,ground,level)-.07,k:2,s,azimuth:i*2.1,c:[.63,.79,.58]});
  };
  for(const [z,[,x]] of bounds){
    if(z>=730&&z<=749||z%11===0)continue;
    plant(x-.58,z,.83+.27*Math.sin(z*.7),z);
    plant(x-.77,z+.47,.63+.27*Math.sin(z*.7),z+1);
  }
  // Plant the narrow verge where the two paved paths converge.
  for(let i=0;i<=46;i++){
    const z=754.2+i*.68,x=back(z)+1.62+.08*Math.sin(i);
    if(x<270||near(x,z,.28))continue;
    items.push({x,z,k:2,y:bankFloor(x,z,ground,level)-.04,s:.67+.18*Math.cos(i),
      stretch:.7,azimuth:i*2.41,c:[.82,.96,.56]});
  }
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48,r=7.23+.29*Math.cos(i);
    const x=283+r*Math.cos(a),z=768+r*Math.sin(a);
    if(x>back(z)+1.6)plant(x,z,.86+.35*Math.sin(i*.57),i);
  }
  if(lake&&roads)shoreShrubs(items,lake,roads,near,(x,z)=>bankFloor(x,z,ground,level));
}

export function lakeWalk(W,level,bounds){
  const {ground,lin,mats,night}=W;
  plantBank(W,level,bounds);
  westBays(W);
  const sources=westLights(level),receivers=new Set();
  const buf=(name,x,z)=>{
    if(name==='lakeLens')return W.buf(name,x,z);
    const b=W.buf(name==='kerb'?'lakeKerb':'lakePave',x,z);
    receivers.add(b);
    return b;
  };
  if(mats?.kerb){
    for(const [name,key] of [['lakeKerb','kerb'],['lakePave','pave']]){
      const material=mats[name]=mats[key].clone();
      material.onBeforeCompile=mats[key].onBeforeCompile;
      material.customProgramCacheKey=mats[key].customProgramCacheKey;
      gardenReceiver(material,night,.82);
    }
    mats.lakeLens=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffdc9f,emissiveIntensity:0});
    night.push([mats.lakeLens,2.18]);
  }
  const floor=(x,z)=>lakeFloor(x,z,ground,level);
  paveApproach({buf,lin,ground},floor,sources);
  paveRingWalk({buf,lin,ground},floor);
  paveRingEntry({buf,lin,ground});
  const up=[0,1,0],tau=Math.PI*2;
  const stripe=lin('#a29b8e'),band=lin('#6e726d'),pale=lin('#d1c9c2');
  const part=(m,points,c,u,v,w,h,n=up)=>{
    const [x,,z]=points[0];
    buf(m,x,z).quad(...points,n,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],c);
  };
  // The paving follows arc length. Keep narrow border stones aligned to
  // the curves so the joints never slide across the path on the bends.
  const offsets=[-1.34,-1.2,-1.11,0,1.11,1.2,1.34];
  const rows=lakeRoute.map(([x,z],i)=>{
    const {x:tx,z:tz}=line.getTangentAt(i/steps);
    return offsets.map(q=>{
      const a=x-tz*q,b=z+tx*q;
      return [a,floor(a,b),b];
    });
  });
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    for(let j=0;j<6;j++){
      const edge=j===0||j===5,trim=j===1||j===4;
      part(edge||trim?'kerb':'pave',[a[j],a[j+1],b[j+1],b[j]],edge?stripe:trim?band:pale,
        offsets[j]/2.22,(i-1)*length/steps/2.22,(offsets[j+1]-offsets[j])/2.22,length/steps/2.22);
    }
    // Stagger the markers along the two 14 cm outer strips. Interpolate
    // the exact triangles of the stone below each lens, including on bends.
    if(i%4===3){
      const j=i%8===3?0:5;
      const point=(u,v,h)=>a[j].map((x,k)=>x+(a[j+1][k]-x)*Math.max(0,u-v)
        +(b[j+1][k]-x)*Math.min(u,v)+(b[j][k]-x)*Math.max(0,v-u)+(k===1?h:0));
      const [x,y,z]=point(.5,.5,.012);
      if(radius(x,z)>7){
        const plate=(name,u,v,h,c)=>part(name,[point(u,v,h),point(1-u,v,h),
          point(1-u,1-v,h),point(u,1-v,h)],lin(c),0,0,.05,.11);
        plate('kerb',.07,.33,.004,'#504537');
        plate('lakeLens',.19,.37,.008,'#dbc9a7');
        sources.push([x,y,z]);
      }
    }
    for(const j of [0,6]){
      const lower=([x,,z])=>[x,ground(x,z)-.1,z];
      const p=j?b[j]:a[j],q=j?a[j]:b[j];
      const dx=q[0]-p[0],dz=q[2]-p[2],d=Math.hypot(dx,dz);
      part('kerb',[p,lower(p),lower(q),q],band,0,i,1,1,[-dz/d,0,dx/d]);
    }
  }
  // Sandstone plaza. A dark double band separates the plinth from the
  // outside apron. A small lip covers the join with the walk.
  const at=(a,r,y)=>[283+r*Math.cos(a),y,768+r*Math.sin(a)];
  const rings=[0,3.93,4.06,4.36,4.45,6.39,6.65];
  for(let i=0;i<64;i++){
    const a=i*tau/64,b=(i+1)*tau/64;
    const point=(t,r)=>{
      const [x,,z]=at(t,r);
      return [x,floor(x,z)+.018,z];
    };
    for(let j=1;j<rings.length;j++){
      const u=rings[j-1],v=rings[j];
      const pts=[point(a,u),point(b,u),point(b,v),point(a,v)];
      const stone=j%2?lin(i%2?'#d8c3a3':'#d4bf9f'):j===6?stripe:band;
      if(j===1){
        const batch=buf('pave',283,768),k=batch.nv;
        for(const [x,y,z] of pts.slice(1))batch.v(x,y,z,0,1,0,x*.45,z*.45,...stone);
        batch.tri(k,k+1,k+2);
      }else part('kerb',pts,stone,0,0,1,1);
    }
    part('kerb',[point(a,6.65),point(b,6.65),at(b,6.65,level-2.1),at(a,6.65,level-2.1)],
      stripe,0,0,1,1,[Math.cos(a),0,Math.sin(a)]);
  }
  for(const b of receivers){
    bakeGardenLight(b,sources);
    // The kerb wear shader reserves the four lowest codes for stone IDs.
    for(let k=3;k<b.nv*4;k+=4)b.C[k]=Math.max(4,b.C[k]);
  }
}

// The round west shelter, previously full-only. The column circle, roof
// span and location are retained. Rib profile and mouldings are estimates.
export function westLookout({cyl,solid,beam,V,buf},level){
  const x=283,z=768,y=level+.628,ivory='#f0e9dc',honey='#d7c0a3';
  const ring=(angle,r,h)=>V(x+r*Math.cos(angle),y+h,z+r*Math.sin(angle));
  for(let i=0;i<8;i++){
    const angle=(i+.5)*Math.PI/4,p=ring(angle,3.3,0);
    cyl('plain',p.x,y-.08,p.z,.31,.33,honey,12);
    cyl('white',p.x,y+.25,p.z,.214,2.94,ivory,12,.168);
    cyl('plain',p.x,y+3.08,p.z,.19,.18,honey,12,.34);
    solid(p.x,p.z,.49,.49);
    // Rest the five slats on short bearers over the stone feet.
    if(i===1||i===5){
      const a=ring(angle,3.3,.42),b=ring(angle+Math.PI/4,3.3,.42);
      const plank=(p,d,h)=>V(p.x-Math.sign(p.x-x)*.186,y+h,p.z+d);
      for(const p of [a,b])
        beam('plain',plank(p,-.246,.329),plank(p,.246,.329),.095,.158,'#64412e');
      for(let j=-2;j<=2;j++)
        beam('plain',plank(a,.103*j,.44),plank(b,.103*j,.44),.087,.065,j%2?'#794c31':'#99684d');
      solid((a.x+b.x)/2,(a.z+b.z)/2,a.distanceTo(b),.5);
    }
  }
  cyl('plain',x,y+3.24,z,3.8,.18,honey,48,4.02);
  cyl('white',x,y+3.42,z,4.04,.22,ivory,48);
  cyl('plain',x,y+3.64,z,3.94,.09,'#794738',48);
  // Continuous tile courses and folded ribs, ending inside the finial.
  // Only the tile wrap needs a duplicate seam at the back.
  const roof=buf('tile',x,z),rib=buf('plain',x,z);
  const red=new T.Color('#e3ad92'),clay=new T.Color('#a97663');
  function join(B,stride){
    const k=B.nv-1;
    B.tri(k-stride-1,k-1,k,k-stride-1,k,k-stride);
  }
  for(let j=0;j<=10;j++){
    const t=j*Math.acos(.14/3.8)/10,r=3.8*Math.cos(t),h=y+3.73+2.09*Math.sin(t);
    const slope=Math.atan2(3.8*Math.sin(t),2.09*Math.cos(t)),n=Math.cos(slope),m=Math.sin(slope);
    for(let i=0;i<=48;i++){
      const a=i*Math.PI/24,c=Math.cos(a),s=Math.sin(a);
      roof.v(x+r*c,h,z+r*s,n*c,m,n*s,i/8,j*.32,red.r,red.g,red.b);
      if(i&&j)join(roof,49);
      if(i===48||i%3)continue;
      for(const d of [-1,0,1]){
        const lift=d?-.009:.052,R=r+n*lift,w=d*Math.min(.046,r*.13);
        const f=d?.8:1,g=.6*d;
        rib.v(x+R*c-w*s,h+m*lift,z+R*s+w*c,f*n*c-g*s,f*m,f*n*s+g*c,
          d*.02,j*.16,clay.r,clay.g,clay.b);
        if(j&&d!==-1)join(rib,48);
      }
    }
  }
  cyl('plain',x,y+5.78,z,.23,.21,honey,16,.12);
}
