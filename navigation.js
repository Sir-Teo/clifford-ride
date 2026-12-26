// Pure map queries shared by the browser and the offline route audit.
import {at, clamp} from './world.js';

export function spatialHash(size) {
  const cells = new Map();
  const cell = v => Math.floor(v / size);
  return {
    put(x0,z0,x1,z1,value) {
      for(let i=cell(Math.min(x0,x1)); i<=cell(Math.max(x0,x1)); i++){
        for(let j=cell(Math.min(z0,z1)); j<=cell(Math.max(z0,z1)); j++){
          const key=i*4096+j;
          if(!cells.has(key)) cells.set(key,[]);
          cells.get(key).push(value);
        }
      }
    },
    get(x,z) { return cells.get(cell(x)*4096+cell(z)) || []; }
  };
}

export function seg(x,z,a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1], lengthSq=dx*dx+dz*dz || 1;
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/lengthSq,0,1);
  const X=a[0]+dx*t, Z=a[1]+dz*t;
  return [Math.hypot(x-X,z-Z),X,Z,t];
}

export const rideable = r => r.c>=3 && r.c<=8;
export const cruiseRoad = r => r.c>=3 && r.c<=7 && r.len>8;

// At the inside of a bend a parking space may sit across the next segment.
// Reject car centres within one collision half-width of its centreline.
export function blocksNarrowLane(x,z,roadH) {
  return roadH.get(x,z).some(([a,b,r])=>r.w<=5.5 && cruiseRoad(r) && seg(x,z,a,b)[0]<1.2);
}

// Project parked cars onto the road axes. An angled car can point into the
// lane even when its centre is off the pavement. The half-extents match
// the parked car collider in ride(). Leave 3 m along the lane to steer
// around each end, and keep the target within the road edges.
export function narrowLaneTarget(x,z,tx,tz,offset,width,things) {
  const edge=width/2-.6;
  let left=-edge,right=edge;
  // The 8 m spatial hash can split a row of parked cars across cells.
  // Repeated candidates are safe because each side only tightens.
  for(let i=-6;i<=6;i+=6)for(let j=-6;j<=6;j+=6){
    for(const car of things.get(x+i,z+j)){
      if(car.k!==4)continue;
      const dx=car.x-x,dz=car.z-z;
      const s=Math.sin(car.s),c=Math.cos(car.s);
      const along=Math.abs(tx*s+tz*c),across=Math.abs(tx*c-tz*s);
      if(Math.abs(dx*tx+dz*tz)>2.6*along+1.2*across+3)continue;
      const lateral=dz*tx-dx*tz,clearance=2.6*across+1.2*along+.45;
      if(lateral>0)right=Math.min(right,lateral-clearance);
      else left=Math.max(left,lateral+clearance);
    }
  }
  const lane=left<=right?clamp(offset,left,right):clamp((left+right)/2,-edge,edge);
  return [x-tz*lane,z+tx*lane];
}

// For offline/one-time place selection. The fast road index only visits a
// single cell, so it can't answer a radius query beyond its padding.
export function withinRoadDistance(roads,x,z,radius) {
  for(const r of roads) {
    if(!rideable(r)) continue;
    for(let i=1;i<r.p.length;i++) {
      const a=r.p[i-1], b=r.p[i];
      if(x<Math.min(a[0],b[0])-radius || x>Math.max(a[0],b[0])+radius ||
         z<Math.min(a[1],b[1])-radius || z>Math.max(a[1],b[1])+radius) continue;
      if(seg(x,z,a,b)[0]<=radius) return true;
    }
  }
  return false;
}

export function roadIndex(roads) {
  const roadH=spatialHash(24);
  for(const r of roads) for(let k=1;k<r.p.length;k++){
    const a=r.p[k-1], b=r.p[k];
    roadH.put(Math.min(a[0],b[0])-22,Math.min(a[1],b[1])-22,
              Math.max(a[0],b[0])+22,Math.max(a[1],b[1])+22,[a,b,r,k]);
  }
  function nearRoad(x,z,ok=()=>true) {
    let best=null;
    for(const [a,b,r,k] of roadH.get(x,z)) {
      if(!ok(r)) continue;
      const [d,X,Z,t]=seg(x,z,a,b);
      const e=d-r.w/2;
      if(!best || e<best.e) best={e,d,x:X,z:Z,r,at:r.L[k-1]+t*(r.L[k]-r.L[k-1]),
                                 tx:b[0]-a[0],tz:b[1]-a[1]};
    }
    return best;
  }
  function landing(x,z,h) {
    let best=null;
    for(let radius=0;radius<=900 && !best;radius+=20) {
      for(let k=0;k<(radius?12:1);k++) {
        const angle=k/12*6.283;
        const n=nearRoad(x+Math.cos(angle)*radius,z+Math.sin(angle)*radius,r=>rideable(r)&&r.len>15);
        if(n && (!best || Math.hypot(n.x-x,n.z-z)<Math.hypot(best.x-x,best.z-z))) best=n;
      }
    }
    if(!best) return null;
    const r=best.r,d=clamp(best.at,4,r.len-4);
    const [X,Z,tx,tz]=at(r,d);
    const reverse=!r.one && (h!=null ? tx*Math.sin(h)-tz*Math.cos(h)<0 : d>r.len/2);
    const dir=reverse?-1:1, offset=r.w*.2*dir;
    return {x:X-tz*offset,z:Z+tx*offset,h:Math.atan2(tx*dir,-tz*dir)};
  }
  return {roadH,nearRoad,landing};
}

const destinations = [['祈福大道','Clifford Avenue',0,'r'],
  ['祈福新邨A区','Zone A villas',1],
  ['祈福医院','Clifford Hospital',0,'p'],
  ['祈福英语实验学校','Clifford School',0,'p'],
  ['祈福新村学校','Clifford Estates School',1,'p'],
  ['祈福大道正门','Main gate',0,'p'],
  ['祈福湖','Clifford Lake',0,'p'],
  ['市广路站','Metro, Line 22',1,'p'],
  ['祈福水上世界','Clifford Wonderland',1,'p'],
  ['祈福酒店','Clifford Hotel',2,'p'],
  ['湖景居','Lakeview homes',0,'z','祈福新邨湖景居'],
  ['倚湖湾','Lakeside towers',0,'z','祈福新邨倚湖湾'],
  ['天湖居','Hilltop towers',0,'z','祈福新邨天湖居'],
  ['祈福缤纷世界','Mall and towers',0,'p'],
  ['青怡居','Tiled-roof homes',1,'z','祈福新邨青怡居'],
  ['康怡居','Kangyi homes',1,'z','祈福新邨康怡居'],
  ['祈福新邨E区','Zone E villas',1],
  ['祈福名都','Mingdu towers',2],
  ['倚云居','Hillside towers',2,'z','祈福新邨倚云居']];

export function mapPlaces(data,roads) {
  const pins=[];
  for(const [n,en,pr,kind='z',full=n] of destinations) {
    let x,z;
    if(kind==='r') {
      const r=roads.filter(r=>r.n===n).sort((a,b)=>b.len-a.len)[0];
      if(!r) continue;
      [x,z]=at(r,r.len/2);
    } else {
      const item=(kind==='p'?data.pois:data.zones).find(v=>v[0]===full);
      if(!item) continue;
      [x,z]=kind==='p'?item.slice(2,4):item.slice(1,3);
    }
    pins.push({x,z,pr,en,zh:n.replace('祈福新邨','')});
  }
  return pins.sort((a,b)=>a.pr-b.pr);
}

// Resolve the shortest penetration of a bike point into a vehicle's padded
// rectangle. A nose or tail contact should not throw the rider sideways.
export function vehicleContact(x,z,car) {
  const s=Math.sin(car.h), c=Math.cos(car.h), dx=x-car.x, dz=z-car.z;
  const along=dx*s+dz*c, across=dx*c-dz*s;
  const halfLength=car.bus?5.7:2.6, halfWidth=car.bus?1.6:1.3;
  if(Math.abs(along)>=halfLength || Math.abs(across)>=halfWidth)return null;
  const side=Math.sign(across||1)*halfWidth-across;
  const end=Math.sign(along||1)*halfLength-along;
  return Math.abs(end)<Math.abs(side)?[x+end*s,z+end*c]:[x+side*c,z-side*s];
}

// Traffic also needs to see a rider who is turning across its lane. Measure
// the lateral separation at the projected meeting time in the car's frame.
export function crossingAhead(car,bike,fx,fz) {
  const dx=bike.x-car.x,dz=bike.z-car.z;
  const ahead=dx*fx+dz*fz,side=dx*fz-dz*fx;
  if(ahead<=0 || ahead>=18 || Math.abs(side)<1.9)return false;
  const vx=Math.sin(bike.h)*bike.v,vz=-Math.cos(bike.h)*bike.v;
  const closing=car.v-vx*fx-vz*fz;
  if(closing<=0 || ahead>closing*1.5)return false;
  return Math.abs(side+(vx*fz-vz*fx)*ahead/closing)<1.9;
}
