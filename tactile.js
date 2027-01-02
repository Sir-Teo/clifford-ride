import {eastCrossings} from './east-approach.js';
import {clubZebraRoad,clubZebraDrop} from './office-landing.js';
import {westZebra} from './qingyi-west.js';
import {jointZebra} from './qingyi-junction.js';
import {qiRoad,qiZebra} from './qingyi-south.js';
import {schoolVerge,gardenGates,southRoad,collegeRoad,collegeStripe,schoolStreet} from './college-road.js';
import {springRoad} from './spring-lane.js';
import {breezeRoad} from './breeze-kerb.js';
import {yiyunRoad} from './yiyun-parking.js';
import {xiaofengRoad} from './xiaofeng-parking.js';
// Warning tiles at the ends of the existing pedestrian crossings.
import * as T from './lib/three.module.min.js';
import {yueLoop,yueCrossing} from './yue-stop.js';
import {luyiCrossings} from './luyi-crossings.js';
import {fuyiCrossings,middleStripe,schoolTurn,schoolStripe,westStripe} from './fuyi-crossings.js';
import {zhongyunCrossings} from './zhongyun-verge.js';
import {bendCrossings} from './mingwang-bend.js';
import {spatialHash} from './navigation.js';
import {hongfuCrossings} from './hongfu-plan.js';
import {driveCrossings} from './lake-drive-plan.js';
import {dropsWithin} from './pavement-drops.js';
import {at,ground,roadY,kerbCuts,Buf} from './world.js';

// Both the paint and the tiles must follow the same endpoints in road order.
export function zebraCrossings(roads){
  const key=p=>Math.round(p[0])+','+Math.round(p[1]);
  const nodes=new Map(),crossings=new Map();
  for(const road of roads)if(road.c<=7)road.p.forEach((p,i)=>{
    const k=key(p),node=nodes.get(k)||{arms:0,width:0};
    node.arms+=i&&i<road.p.length-1?2:1;
    node.width=Math.max(node.width,road.w);
    nodes.set(k,node);
  });
  for(const road of roads){
    if(road.c>=7||!road.s||road.w<6.4||road.len<=45||Math.hypot(...road.p[0])>=1700)continue;
    if(road.len<400&&key(road.p[0])===key(road.p.at(-1)))continue;
    const marks=[];
    for(const end of [false,true]){
      // At the Lakeside Point turn both May 2017 views show a bare
      // concrete arm. Keep the zebra at the opposite end by 鸿福路.
      if(end&&schoolStreet(road))continue;
      // 福华路 has no stripes inside the north gate or at 福临路. Stops
      // 09004800121705021545196919B and 09004800121705021545312359B.
      if(end&&(road.n==='福华路'||road.n==='福临路'))continue;
      const node=nodes.get(key(road.p[end?road.p.length-1:0]));
      if(node.arms<3)continue;
      const d=(node.width||8)/2+5;
      marks.push(end?road.len-d:d);
    }
    if(marks.length)crossings.set(road,marks);
  }
  // The pedestrian arm of the 海晴居 bend is now class 8. Retain
  // the two crossing sites on the adjoining carriageways.
  const turn=roads[458],side=roads[459],lane=roads[462];
  if(turn?.w===7.6&&side?.w===7.6&&lane?.c===8&&lane.w===3&&
    turn.p[0]?.join()==='-628,311.4'&&side.p.at(-1)?.join()===turn.p[0].join()&&
    lane.p[0]?.join()===turn.p[0].join()&&lane.p.at(-1)?.join()==='-512.8,313.3'){
    for(const [r,d] of [[turn,8.8],[side,side.len-8.8]]){
      const ds=crossings.get(r)??[];
      if(!ds.includes(d))crossings.set(r,[...ds,d].sort((a,b)=>a-b));
    }
  }
  // The two carriageways on 迎福路 have a mid-block crossing west of
  // the office bridge. The 2021 street survey shows the stripes on both
  // sides. Register them together so lane paint and walkers share the site.
  const west=roads[333],east=roads[724];
  const spans=[[west,1,716.6,-906.4,617.7,-908.2],[east,6,618.6,-898.1,708.8,-897.4]];
  if(spans.every(([r,i,x,z,X,Z])=>r?.c===5&&r.one===1&&r.w===7.6&&r.s&&
    r.p[i]?.[0]===x&&r.p[i][1]===z&&r.p[i+1]?.[0]===X&&r.p[i+1][1]===Z)){
    for(const [road,i,x,,X] of spans){
      const d=road.L[i]+(road.L[i+1]-road.L[i])*(656.85-x)/(X-x);
      const ds=crossings.get(road)??[];
      crossings.set(road,[...ds,d].sort((a,b)=>a-b));
    }
  }
  // The southwest corner is all brick. Two crossings instead serve
  // the garden entrances farther up the same bank (May 2017).
  const lake=roads[621];
  if(lake?.n==='环湖西路'&&lake.w===9&&lake.p[0].join()==='238.3,369.9'&&
    lake.p.at(-1).join()==='237.6,870.1'&&roads[716]?.p.some(([x,z])=>x===238.2&&z===441.9))
    crossings.set(lake,[9.5,68.4,166.2]);
  // Four arms by the colonnade. The yellow speed tables on the
  // approaches lie outside these stripes. The north arm is already
  // registered at the road end. See docs/east-tables.md.
  const avenue=roads[4],north=roads[48],south=roads[705];
  if(avenue?.w===10&&avenue.p[7]?.join()==='1169.8,81.6'&&
    north?.w===8.5&&north.p.at(-1).join()===avenue.p[7].join()&&
    south?.w===8.5&&south.p[0].join()===avenue.p[7].join()){
    const mid=avenue.L[7],ds=crossings.get(avenue)??[];
    crossings.set(avenue,[...ds,mid-7.65,mid+7.65].sort((a,b)=>a-b));
    crossings.set(south,[9.25,...(crossings.get(south)??[]).slice(1)]);
  }
  if(southRoad(avenue)&&collegeRoad(roads[192]))
    crossings.set(avenue,[...crossings.get(avenue)??[],collegeStripe].sort((a,b)=>a-b));
  const school=roads[192];
  if(gardenGates(roads))
    crossings.set(school,[...crossings.get(school)??[],291.5].sort((a,b)=>a-b));
  if(schoolVerge(roads))crossings.set(school,[...crossings.get(school)??[],468.5].sort((a,b)=>a-b));
  const westLoop=roads[20];
  if(yueLoop(westLoop)&&roads.some(r=>r.p[0]?.join()==='-996.1,692'&&r.w===3.75))
    crossings.set(westLoop,[...crossings.get(westLoop)||[],yueCrossing].sort((a,b)=>a-b));
  if(xiaofengRoad(westLoop))crossings.set(westLoop,[...crossings.get(westLoop)||[],124.1].sort((a,b)=>a-b));
  // South of the club steps, where the shelter bay ends.
  if(yiyunRoad(westLoop))crossings.set(westLoop,[...crossings.get(westLoop)||[],724.5].sort((a,b)=>a-b));
  if(breezeRoad(westLoop))crossings.set(westLoop,[...crossings.get(westLoop)||[],923.78].sort((a,b)=>a-b));
  if(springRoad(westLoop))crossings.set(westLoop,[...crossings.get(westLoop)||[],1102.5].sort((a,b)=>a-b));
  zhongyunCrossings(roads,crossings);
  bendCrossings(roads,crossings);
  fuyiCrossings(roads,crossings);
  luyiCrossings(roads,crossings);
  eastCrossings(roads,crossings);
  // The west arm of the lawn circle passes between the hydrant and the sign.
  const qi=roads[6],arm=crossings.get(qi);
  if(qiRoad(qi)&&arm?.length===2){
    arm[1]=qiZebra;
    if(qi.p.some(([x,z])=>x===-313.3&&z===89.5))arm.splice(1,0,westZebra,jointZebra);
    if(schoolTurn(roads)){
      arm.splice(1,0,westStripe);
      const r=roads[649];
      crossings.set(r,[...crossings.get(r)??[],schoolStripe].sort((a,b)=>a-b));
    }
  }
  hongfuCrossings(roads,crossings);
  driveCrossings(roads,crossings,at);
  return crossings;
}

// Fit ten 300 mm tiles entirely on a raised pavement. Reject curved spans,
// interrupted kerbs and slopes where the tiles would clip or float.
export function warningStrip(road,d,side,cut,blocked){
  if(middleStripe(road,d,side)||!road.s||road.c<3||Math.hypot(...at(road,road.len/2).slice(0,2))>1900)return;
  const [x,z,tx,tz]=at(road,d),h=road.w/2;
  const point=(u,v)=>[x+tx*u-tz*side*(h+v),z+tz*u+tx*side*(h+v)];
  const step=road.len/Math.round(road.len/1.5);
  const first=Math.floor((d-1.5)/step),last=Math.ceil((d+1.5)/step);
  if(road.L.some(l=>l>=first*step-.4&&l<=last*step+.4))return;
  // Parking bays and aprons fitted after the survey also open the slabs.
  if(dropsWithin(road.drops?.[side>0?1:0],d-1.5,d+1.5))return;
  const y=ground(...point(0,.45));
  const du=(ground(...point(1.5,.45))-ground(...point(-1.5,.45)))/3;
  const dv=(ground(...point(0,1.2))-ground(...point(0,.17)))/1.03;
  const plane=(u,v)=>y+du*u+dv*(v-.45);
  // These are the two rows of vertices delimiting the first paving band
  // in world.js. A plane within 6 mm of each corner bounds both triangles.
  for(let i=first;i<=last;i++){
    const u=i*step-d;
    if(cut(...point(u,.08),road,-.05)||cut(...point(u,1.1),road,.2))return;
    for(const v of [.17,1.2])if(Math.abs(ground(...point(u,v))-plane(u,v))>.006)return;
  }
  for(let i=-5;i<=5;i++){
    const p=point(i*.3,.45);
    if(cut(...p,road,.4)||blocked(...p))return;
  }
  // The back corners at the lattice on 绿怡东路 reach an overhanging
  // facade even with the strip centre line clear.
  for(const u of [-1.5,1.5])for(const v of [.3,.6])if(blocked(...point(u,v)))return;
  const vertex=(u,v)=>{
    const [X,Z]=point(u,v);
    return [X,plane(u,v)+roadY(road.c)+.12-(clubZebraRoad(road)?clubZebraDrop(X,Z):0),Z];
  };
  return [vertex(-1.5,.3),vertex(-1.5,.6),vertex(1.5,.6),vertex(1.5,.3)];
}

// One repeatable tile. A normal map keeps the relief responsive to the sun
// without building hundreds of tiny cylinders at every crossing.
export function warningMaterial(){
  const size=96,colour=new Uint8Array(size*size*4),normal=new Uint8Array(colour.length);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+y*size),u=x%16-7.5,v=y%16-7.5,r=Math.hypot(u,v);
    const rim=Math.max(0,1-Math.abs(r-4.3)/1.5);
    const joint=Math.min(x,y,size-1-x,size-1-y)===0;
    const light=joint?.60:1-.18*rim+.04*Math.sin(i*13.3);
    colour.set([229*light,173*light,51*light,255],i);
    normal.set([128+90*rim*u/r,128+90*rim*v/r,128+127*Math.sqrt(1-.5*rim*rim),255],i);
  }
  const tile=bytes=>{
    const t=new T.DataTexture(bytes,size,size);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
    return t;
  };
  const map=tile(colour);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,normalMap:tile(normal),roughness:.86});
}

export function crossingTiles(crossings,{bays=[],items=[]},blocked){
  const batch=new Buf(),cut=kerbCuts(bays);
  // Index the small number of candidate strips, then visit each lamp,
  // shrub and tree once. Parked cars are already removed around CROSS.
  const index=spatialHash(8),candidates=[];
  for(const [road,marks] of crossings)for(const d of marks)for(const side of [-1,1]){
    const strip=warningStrip(road,d,side,cut,blocked);
    if(!strip)continue;
    const [a,,b]=strip,[,,tx,tz]=at(road,d);
    const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
    const candidate={x,z,tx,tz,strip};
    index.put(x-2.2,z-2.2,x+2.2,z+2.2,candidate);
    candidates.push(candidate);
  }
  for(const [X,Z,k] of items)if(k!==4){
    for(const p of index.get(X/10,Z/10)){
      const x=X/10-p.x,z=Z/10-p.z;
      if(Math.abs(x*p.tx+z*p.tz)<2&&Math.abs(z*p.tx-x*p.tz)<.65)p.obstructed=true;
    }
  }
  for(const {strip,obstructed} of candidates)if(!obstructed){
    batch.quad(...strip,[0,1,0],[[0,0],[0,1],[10,1],[10,0]],[1,1,1]);
  }
  if(!batch.nv)return;
  const mesh=new T.Mesh(batch.geo(),warningMaterial());
  mesh.receiveShadow=true;
  mesh.matrixAutoUpdate=false;
  return mesh;
}
