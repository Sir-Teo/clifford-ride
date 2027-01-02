import {villaRoad} from './fuyi-verge.js';
import {northTurn,northZebra} from './fuyi-turn.js';
import {westZebra} from './qingyi-west.js';
import {jointZebra} from './qingyi-junction.js';
import {westStripe,courtStripes,middleStripe} from './fuyi-crossings.js';
import {qiRoad,qiZebra} from './qingyi-south.js';
import {southRoad,collegeGap,collegeStripe,schoolStreet} from './college-road.js';
import {springRoad} from './spring-lane.js';
import {breezeRoad} from './breeze-kerb.js';
import {yiyunRoad} from './yiyun-parking.js';
import {xiaofengRoad} from './xiaofeng-parking.js';
// Paint in the road mesh's own frame. UVs run across the lane and along
// the centreline in metres. This keeps the paint on the underlying triangle
// even at a crest where the compact mesh spans the entire road width.
import {luyiStripe} from './luyi-crossings.js';
import {eastRows,eastDividers} from './luyi-east-parking.js';
import {yueLoop} from './yue-stop.js';
import {clearCrests} from './road-relief.js';
import {at} from './road-surface.js';

// Intersect one rectangle with the diagonal of a cell, then emit two fans
// sharing the diagonal vertices. T and V are fractions of a single cell.
function panel(target,source,a,stride,t,T,v,V){
  const b=a+stride*3,c=b+3,d=a+3;
  const left=[],right=[];
  function add(t,v){
    const sample=i=>source[a+i]*(1-Math.max(t,v))+source[c+i]*Math.min(t,v)+
      (t>v?source[b+i]*(t-v):source[d+i]*(v-t));
    const x=sample(0),z=sample(2);
    const k=target.v(x,sample(1)+.009,z,0,1,0,x,z,1,1,1);
    if(t>=v)left.push(k);
    if(t<=v)right.push(k);
  }
  add(t,v);
  if(t<v&&v<T)add(v,v);
  add(T,v);
  if(v<T&&T<V)add(T,T);
  add(T,V);
  if(t<V&&V<T)add(V,V);
  add(t,V);
  if(v<t&&t<V)add(t,t);
  for(const side of [left,right])
    for(let i=2;i<side.length;i++)target.tri(side[0],side[i-1],side[i]);
}

export function paintRect(target,{batch,first,stations,cols,field},a,b,l,r){
  const n=cols.length,start=target.ni;
  let low=0,high=stations.length-1;
  while(high-low>1){
    const i=(low+high)>>1;
    if(stations[i]<=a)low=i;
    else high=i;
  }
  for(let i=low;i<stations.length-1&&stations[i]<b;i++){
    const d=stations[i],length=stations[i+1]-d;
    const t=Math.max(0,(a-d)/length),T=Math.min(1,(b-d)/length);
    if(T-t<1e-6)continue;
    for(let j=0;j<n-1;j++){
      const x=cols[j][0],width=cols[j+1][0]-x;
      const v=Math.max(0,(l-x)/width),V=Math.min(1,(r-x)/width);
      // A repair can share the road's own batch. Grow it before its points
      // are read, since the old array is emptied when the batch moves.
      if(V-v>1e-6){
        target.room?.(8);
        panel(target,batch.P,(first+i*n+j)*3,n,t,T,v,V);
      }
    }
  }
  if(field)clearCrests(target,start,field,.009);
}

// Each zebra has its own 3.2 m painted footprint. End the dashes before
// the crossing and put a short transverse bar on the approaching side only.
// Preserve the hand-painted school, hospital and gate approaches.
const custom=new Set([7,8,11,192,267,282,332,568,571,649]);
export function laneMarks(r,crossings=[],school=false){
  const marks=[],half=r.w/2;
  const dash=(offset,start,end,length,space)=>{
    for(let d=start;d<end;d+=length+space){
      // The ramp at the north exit joins this lane along the solid
      // taper in jinshan-merge.js. Leave the through lane unchanged.
      if(r.i===188&&r.n==='金山大道西'&&offset>0&&d>=182&&d<206)continue;
      // The lake's west side and the brick junction under the towers
      // are undivided. The white dashes resume by the southern taxi bay.
      if(r.i===621&&r.n==='环湖西路'||r.i===5&&r.n==='环湖南路'&&d>94&&d<136)continue;
      // The private drive behind 16座 joins the brick circle.
      if(r.i===5&&r.n==='环湖南路'&&r.p.at(-5)?.[0]===621.6&&d+length>578.4&&d<593.1)continue;
      if(r.i===20&&d<514&&d+length>509&&yueLoop(r))continue;
      // On the west drive through 海晴居 the centre stripe breaks
      // at the yellow teeth, just before the lifting panels.
      if(r.i===457&&r.w===7.6&&r.p[10]?.[1]===277&&d<206.55&&d+length>204.45)continue;
      if(collegeGap(r,d,length))continue;
      if(r.i===20&&springRoad(r)&&(d<1034.54&&d+length>1032.46||d<1124&&d+length>1056))continue;
      if(r.i===20&&d<911.54&&d+length>909.46&&breezeRoad(r))continue;
      if(r.i===20&&[649.5,736.5].some(x=>d<x+1.04&&d+length>x-1.04)&&yiyunRoad(r))continue;
      if(xiaofengRoad(r)&&[172.5,211.5,256.5].some(x=>d<x+1.04&&d+length>x-1.04))continue;
      if((d+length>342||d+length>181&&d<219&&crossings.includes(westStripe))&&qiRoad(r))continue;
      if((r.i===649&&d+length>966&&d<1417||r.i===224&&d+length>293&&d<742)&&
        courtStripes.some(([i,z])=>i===r.i&&crossings.includes(z)))continue;
      if(r.i===649&&d+length>1417&&d<1621&&villaRoad(r))continue;
      if(r.i===224&&d+length>91.33&&d<293&&r.p[1]?.join()==='-475.8,523.2')continue;
      if(r.i===649&&d+length>936&&d<966&&r.p[13]?.join()==='-492.9,88.9')continue;
      if(d+length>18&&d<633&&eastRows(r))continue;
      // No lane dividers from the crossing north of 青怡六街
      // past 绿怡十二街 to the table by garden walk 578.
      if(r.i===8&&d>=296&&d<=366&&r.n==='祈福大道'&&r.w===10.6&&r.one===1&&
        r.p.some(([x,z])=>x===-129.6&&z===-307.3))continue;
      // Leave the painted table opposite the garden walk unstriped.
      if(r.i===8&&d===376&&r.n==='祈福大道'&&r.w===10.6&&r.one===1&&
        r.p.some(([x,z])=>x===-129.7&&z===-338.2))continue;
      let a=d,b=Math.min(d+length,end);
      for(const z of crossings){
        if(b<=z-3.25||a>=z+3.25)continue;
        if(a<z-3.25)b=z-3.25;
        else a=z+3.25;
      }
      if(b-a>.36)marks.push([a,b,offset-.07,offset+.07]);
    }
  };
  // The two parking aisles south of the roundabout have no lane
  // dividers in either direction. Keep the end crossings independent.
  const aisle=(r.i===17||r.i===18)&&r.n==='祈福大道'&&r.one===1&&r.w===10.6;
  // At the school the painted strokes are about two metres long.
  // They narrow along the centre joint of the darker southern slabs.
  // Nothing crosses the tables. Beyond the last pair of side streets
  // the concrete carries only joints, covers and old utility repairs.
  if(schoolStreet(r)){
    for(const [a,b,len,period] of [
      [81.25,183.33,2.02,4.54],[185.69,290.34,2.02,4.54],
      [293.9,432.31,2.02,4.54],[434.74,480.32,2.02,4.54],[482.73,657.19,2.02,4.54],
      [697.43,753.39,1.95,4.63],[755.68,837.31,1.95,4.63],[839.72,897.46,1.95,4.63]
    ])dash(0,a,b,len,period-len);
  }else if(!r.one&&r.w>6)dash(0,school?75.5:8,r.len-8,3,4.5);
  else if(!aisle&&r.w>9)for(let o=-half+3.3;o<half-2;o+=3.3)dash(o,6,r.len-6,4,6);

  if(r.i===20&&springRoad(r))for(const offset of [-.51,.51])
    for(const [a,b] of [[1056,1083.43],[1085.57,1100.56],[1104.44,1123.6]])
      marks.push([a,b,offset-.065,offset+.065]);

  if(r.c>=3&&!custom.has(r.i))for(const d of crossings){
    if((d===qiZebra||d===jointZebra||d===westZebra||d===westStripe)&&qiRoad(r))continue;
    if(d===northZebra&&northTurn(r)||middleStripe(r,d)||courtStripes.some(([i,z])=>i===r.i&&z===d))continue;
    if(d===1102.5&&springRoad(r))continue;
    if(luyiStripe(r,d)||d===collegeStripe&&southRoad(r))continue; // neither approach shows a transverse stop line
    // A mid-block zebra is approached along the direction of travel,
    // even when it falls on the first half of a one-way street.
    const interior=d>crossings[0]&&d<crossings.at(-1);
    // Both crossings at 倚湖街 lie in the first half of the ring.
    // Put the south bar before the turn for northbound traffic.
    const northbound=r.i===620&&d===169.4&&crossings.includes(186.4);
    const dir=northbound||(r.one&&interior)||d>r.len/2?1:-1;
    if(r.one&&dir<0)continue;
    const a=d-2.95*dir;
    if(r.L.some(l=>Math.abs(a-l)<1.8))continue;
    const l=r.one||dir<0?.31-half:.18,h=dir<0?-.18:half-.31;
    marks.push([a-.13,a+.13,l,h]);
  }
  return marks;
}

// Narrow private lane through 倚湖湾. The centre line stops before the
// brick junction on the east and leaves a gap over the rubber strip.
export function yihuMarks(surface,{buf,lin}){
  const dash=buf('paint',332,920);
  for(let d=631.72;d<714;d+=4.56){
    if(d<674&&d+1.45>673)continue;
    paintRect(dash,surface,d,d+1.45,-.064,.064);
  }
  // The parking access has two yellow-edged covers and a break in the line.
  const edge=buf('plain',327,922),first=edge.nv;
  for(const [a,b] of [[631.72,664.41],[671.26,714.23]])
    paintRect(edge,surface,a,b,-2.48,-2.36);
  const ochre=lin('#e1a938').map(t=>t*32768);
  for(let i=first;i<edge.nv;i++)edge.C.set(ochre,i*4);
}

export function eastYihuMarks(surface,{buf,lin}){
  const dash=buf('paint',471,920);
  for(const [a,b] of [[451.1,495],[513.8,609]])
    for(let d=a;d+1.48<b;d+=4.57)paintRect(dash,surface,d,d+1.48,-.064,.064);
  // The two opposed arrows just outside 7 and 9 follow the road mesh,
  // including at the small change of heading opposite the ninth island.
  for(const [d,sign] of [[580.36,1],[472.1,-1]]){
    const v=sign*1.31;
    paintRect(dash,surface,d-1.079,d+1.079,v-.091,v+.091);
    for(let i=0;i<24;i++){
      const u=d+sign*(1.078+i*.034),w=.443*(1-i/24);
      paintRect(dash,surface,sign>0?u:u-.034,sign>0?u+.034:u,v-w,v+w);
    }
  }
  const edge=buf('plain',471,922),first=edge.nv;
  for(const [a,b] of [[513.21,550.61],[576.4,612.6]])
    paintRect(edge,surface,a,b,-2.48,-2.36);
  const yellow=lin('#d7a742').map(t=>t*32768);
  for(let i=first;i<edge.nv;i++)edge.C.set(yellow,i*4);
}

export function paintLanes(buf,r,surface,crossings,school){
  if(eastRows(r))eastDividers((d,side)=>{
    const [x,z]=at(r,d),v=side*3.413;
    paintRect(buf('paint',x,z),surface,d-.047,d+.047,v-.995,v+.995);
  });
  for(const [a,b,l,h] of laneMarks(r,crossings,school)){
    const [x,z]=at(r,a);
    paintRect(buf('paint',x,z),surface,a,b,l,h);
  }
}

// The 10–12座 bend carries short dashes with a break across the brick walk.
// A pair of arrows points away from the two ends of the island at 11.
export function riseMarks(surface,{buf}){
  for(const [a,b,x,z] of [[256,315,711,886],[333,375,658,911],[375,435.4,594,917]]){
    const B=buf('paint',x,z);
    for(let d=a;d+1.48<b;d+=4.57)paintRect(B,surface,d,d+1.48,-.064,.064);
  }
  for(const [d,sign] of [[357.25,-1],[362.34,1]]){
    const B=buf('paint',645,912),v=sign*1.315;
    paintRect(B,surface,d-1.079,d+1.079,v-.088,v+.088);
    for(let j=0;j<24;j++){
      const u=d+sign*(1.078+j*.034),w=.423*(1-j/24);
      paintRect(B,surface,sign>0?u:u-.034,sign>0?u+.034:u,v-w,v+w);
    }
  }
}
