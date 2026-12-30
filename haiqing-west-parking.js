// 海晴居 western drives. Original centreline and parked vehicle signatures,
// followed by fitted centres in decimetres. Keep both ends of each walk
// and the steep approaches at the west end free. See docs/haiqing-west.md.
import * as T from './lib/three.module.min.js';
import {haiqingBlocked} from './haiqing-site.js';
import {segmentDistance} from './navigation.js';

const rows=[
  [470,-1179379390,-1925451357,15, [
    -8870,1366,-8855,1478,-8721,1367,-8713,1479,-8677,1480,-8650,1368,
    -8449,1481,-8330,1482,-8323,1370,-8275,1370,-8256,1482,-8111,1371,
    -8110,1483,-8073,1371,-8063,1484]],
  [471,-233915384,-1980266515,13, [
    -8810,1818,-8805,1930,-8680,1930,-8600,1930,-8582,1818,-8477,1930,
    -8369,1818,-8360,1930,-8250,1818,-8243,1930,-8164,1930,-8070,1818,
    -8045,1930]],
  [472,-233399637,139295293,14, [
    -8753,2365,-8690,2366,-8597,2366,-8597,2254,-8532,2367,-8460,2367,
    -8453,2255,-8424,2368,-8311,2368,-8240,2369,-8204,2369,-8180,2257,
    -8044,2370,-8008,2370]],
  [478,-1610728497,-1847526855,19, [
    -8841,1088,-8835,999,-8743,1088,-8660,1089,-8640,1000,-8550,1089,
    -8442,1090,-8351,1091,-8316,1002,-8260,1091,-8195,1002,-8155,1092,
    -8044,1092,-7984,1004,-7981,1093,-7884,1311,-7773,1191,-7772,1260,
    -7772,1346]],
  [457,517256436,1451620897,11, [
    -7448,1396,-7402,1396,-7410,1529,-7515,1530,-7700,1531,-7970,1617,
    -7837,1640,-7970,1674,-7837,1700,-7970,1742,-7837,1765,-7970,1803,
    -7968,1973,-7968,2033,-7835,2038,-7835,2093,-7968,2103,-7967,2160,
    -7834,2170,-7967,2220,-7834,2229,-7966,2421,-7833,2450,-7966,2497,
    -7833,2510,-7965,2547,-7832,2574,-7965,2627,-7832,2630,-7964,2825,
    -7831,2852,-7964,2885,-7830,2940,-7963,2970]],
];
const signature=a=>a.reduce((n,x)=>Math.imul(n,31)+x|0,0);
const local=([x,z])=>x>=-9120&&x<=-7280&&z>=890&&z<=3070;

// Reuse the established planting, including the line of trees along 457.
// Slide displaced shrubs back to the nearest available piece of verge.
function replant(data,bays,moves){
  const plants=data.items.filter(t=>t[2]<3&&local(t)&&
    !haiqingBlocked({x:t[0]/10,z:t[1]/10,k:t[2],s:t[3]/100}));
  const roads=[],court=[...(data.haiqingBays??[])];
  for(let i=454;i<=478;i++){
    const [,w,,,,p]=data.roads[i];
    for(let j=2;j<p.length;j+=2)roads.push([p.slice(j-2,j),p.slice(j,j+2),5*w]);
  }
  const onPad=(x,z,r)=>bays.some(([u,v,a])=>{
    if(Math.abs(x-u)>43||Math.abs(z-v)>43)return false;
    const dx=Math.max(0,Math.abs(x-u)-(a?29:17.5)),dz=Math.max(0,Math.abs(z-v)-(a?17.5:29));
    return dx*dx+dz*dz<(r+.7)**2;
  });
  for(const plant of plants){
    const [u,v,k,m]=plant,r=m/10;
    if(k!==2||!onPad(u,v,r))continue;
    search:for(let d=8;d<=126;d+=6){
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8,x=u+Math.round(d*Math.cos(a)),z=v+Math.round(d*Math.sin(a));
        if(onPad(x,z,r)||haiqingBlocked({x:x/10,z:z/10,k,s:m/100})||
          roads.some(([p,q,w])=>segmentDistance(x,z,p,q)<w+r+2)||
          court.some(([X,Z])=>(x-X)**2+(z-Z)**2<(35+r)**2))continue;
        if(plants.some(t=>{
          const [X,Z]=moves.get(t)??t;
          return t!==plant&&(x-X)**2+(z-Z)**2<(r+5)**2;
        }))continue;
        moves.set(plant,[x,z,k,m]);
        break search;
      }
    }
  }
}

export function haiqingWestParking(data,graded){
  if(data.haiqingWestBays||!data.haiqing||!data.items||!data.bays)return data;
  const nearby=data.items.filter(t=>t[2]===4&&local(t)),oldBays=data.bays.filter(local);
  const moves=new Map(),extra=[],added=[],marked=[],haiqingWestPavers=new Set();
  for(const [id,path,cars,n,points] of rows){
    const road=data.roads?.[id],p=road?.[5];
    if(!p||signature(p)!==path||road[1]!== (id===457?7.6:5.5))return data;
    const line=[];
    for(let j=2;j<p.length;j+=2)line.push([p.slice(j-2,j),p.slice(j,j+2)]);
    const source=nearby.filter(([x,z])=>line.some(([a,b])=>segmentDistance(x,z,a,b)<32));
    source.sort(([x,z],[u,v])=>id===457?z-v:x-u);
    if(source.length!==n||signature(source.flat())!==cars)return data;
    for(let j=0;j<points.length;j+=2){
      const x=points[j],z=points[j+1],car=source[j/2];
      const a=id===478||id===457&&z>1570?157:0;
      const bay=[x,z,a];
      marked.push(bay);
      if(id===457||id===478&&z>1100)haiqingWestPavers.add(bay);
      // The two photographed rows face the lane. Vary a few nose-in
      // spaces and retain the source order of the existing car models.
      const flip=id===457?(z>1570?x>-7900:z>1460)!==(j%10===0&&z!==1765&&z!==2229):Math.cos(car[3]/100-a/100)<0;
      const moved=[x,z,4,flip?a+314:a];
      if(car)moves.set(car,moved);
      else added.push(moved);
      const old=car&&oldBays.find(t=>t[0]===car[0]&&t[1]===car[1]);
      if(old)moves.set(old,bay);
      else extra.push(bay);
    }
  }
  replant(data,marked,moves);
  for(const b of marked)graded.add(b);
  const move=t=>moves.get(t)??t;
  return {...data,items:data.items.map(move).concat(added),bays:data.bays.map(move).concat(extra),
    haiqingWestPavers,haiqingWestBays:new Set(marked)};
}

// A single cutout over each sloping pad. Reuse the slab corners so the
// white spacers and grass pockets follow the same plane as all four tyres.
export function haiqingWestPavers([x,z],corners,buf,mats){
  if(!mats.haiqingLawn){
    if(typeof document==='undefined')return;
    const tile=document.createElement('canvas');
    tile.width=256;tile.height=512;
    const g=tile.getContext('2d');
    for(let i=0;i<16;i++)for(let j=0;j<28;j++){
      const u=i*16,v=j*512/28;
      g.fillStyle=['#665b44','#63643e','#61553f','#535532'][(i*7+j*11+i*j)%4];
      g.fillRect(u+2,v+2,12,14);
      g.fillStyle='#443d2e';g.fillRect(u+2,v+2,12,1.8);
      g.fillStyle='#85794e';g.fillRect(u+4,v+14,9,1.8);
    }
    for(const u of [26,230]){
      g.clearRect(u-4,0,8,512);
      for(let j=0;j<27;j++){
        g.fillStyle=j%4===0?'#b5aa91':'#d2cabc';
        g.fillRect(u-3,19*j,6,16);
      }
    }
    const map=new T.CanvasTexture(tile);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    mats.haiqingLawn=new T.MeshStandardMaterial({map,roughness:1,alphaTest:.25,polygonOffset:true,
      polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  }
  buf('haiqingLawn',x/10,z/10).quad(...corners,[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
}
