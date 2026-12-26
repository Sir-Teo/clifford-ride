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
export function blocksTravelLane(x,z,roadH,angle) {
  return roadH.get(x,z).some(([a,b,r,k])=>{
    if(!cruiseRoad(r))return false;
    const [distance,,,fraction]=seg(x,z,a,b);
    if(distance<1.2)return true;
    if(angle==null || distance>3 || fraction===0 || fraction===1)return false;
    // The end of an angled car can project into the next segment. Check
    // the padded corners within a car length of a bend of at least 45°.
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const tx=dx/length,tz=dz/length,c=Math.cos(angle),s=Math.sin(angle);
    if(distance>2.6*Math.abs(tx*c-tz*s)+1.2*Math.abs(tx*s+tz*c)+.05)return false;
    for(const i of [k-1,k]){
      if(i<=0 || i>=r.p.length-1)continue;
      const [X,Z]=r.p[i];
      if(Math.hypot(X-x,Z-z)>3.2)continue;
      const u=X-r.p[i-1][0],v=Z-r.p[i-1][1],m=r.p[i+1][0]-X,n=r.p[i+1][1]-Z;
      if(u*m+v*n<=Math.SQRT1_2*Math.hypot(u,v)*Math.hypot(m,n))return true;
    }
    return false;
  });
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
      const name=data.estatesSchool&&full==='祈福新村学校'?'祈福新邨学校':full;
      const item=(kind==='p'?data.pois:data.zones).find(v=>v[0]===name);
      if(!item) continue;
      [x,z]=kind==='p'?item.slice(2,4):item.slice(1,3);
    }
    const zh=data.estatesSchool&&n==='祈福新村学校'?'祈福新邨学校':n.replace('祈福新邨','');
    pins.push({x,z,pr,en,zh});
  }
  return pins.sort((a,b)=>a.pr-b.pr);
}

// Follow a queue by bumper clearance. A car can be shorter than half
// a bus. Allow earlier braking when either vehicle has the longer body.
export function queueSpeed(f,other,hx,hz,water=0){
  const dx=other.x-f.x,dz=other.z-f.z;
  const bus=f.bus||other.bus,range=bus?26:16;
  if(Math.abs(dx)>range+1 || Math.abs(dz)>range+1)return Infinity;
  const along=dx*hx+dz*hz;
  if(along<=0 || along>=range || Math.abs(dx*hz-dz*hx)>=1.9 ||
     Math.cos(other.h-f.h)<=.3)return Infinity;
  const spacing=bus?(f.bus?5.3:2.5)+(other.bus?5.3:2.5)+1.4:6;
  return Math.max(0,(along-spacing-water*1.2)*.8);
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

// Find the interval in which the bike could be between the bumpers, then
// test whether its sideways motion enters the lane during that interval.
// A centre-to-centre prediction misses the front corner of a long bus.
export function crossingAhead(car,bike,fx,fz) {
  const dx=bike.x-car.x,dz=bike.z-car.z;
  const ahead=dx*fx+dz*fz,side=dx*fz-dz*fx;
  if(ahead<=0 || ahead>=18 || Math.abs(side)<1.9)return false;
  const bx=Math.sin(bike.h),bz=-Math.cos(bike.h);
  const parallel=bx*fx+bz*fz;
  // Avoid squeezing past a rider on the same road as the lane narrows.
  if(car.r && bike.on?.r===car.r && parallel>.8 && Math.abs(side)<3)return true;
  const lateral=(bx*fz-bz*fx)*bike.v;
  if(side*lateral>=0)return false;
  const closing=car.v-parallel*bike.v;
  if(closing<=0)return false;
  const length=car.bus?5.7:2.6;
  const entry=Math.max(0,(ahead-length)/closing);
  const exit=Math.min(1.5,(ahead+length)/closing);
  if(entry>exit)return false;
  const across=Math.abs(side),speed=Math.abs(lateral);
  return across-speed*exit<1.9 && across-speed*entry> -1.9;
}

const crossingBuffer=.25;

// A long vehicle can have its nose across a junction while its centre is
// still metres short of the rider. Once past the front bumper, stopping the
// driver for a rider beside the vehicle traps both against the side panel.
export function besideVehicle(bus,bike,fx,fz){
  const x=bike.x-bus.x,z=bike.z-bus.z;
  const length=bus.bus?5.7:2.6,width=bus.bus?1.6:1.3;
  // Use the same buffer as the rider. Otherwise both can wait with the
  // nose a few centimetres inside the intended crossing line.
  return x*fx+z*fz<length+crossingBuffer && Math.abs(x*fz-z*fx)>=width-.01;
}

// At an oblique crossing, the guide can be stopped for a projected bumper
// while still ahead of the real one. After three seconds of mutual standstill
// let that driver clear the waiting rider. Keep the release through acceleration
// only while the rider remains stopped, outside the vehicle and yielding.
export function clearMutualWait(car,bike,automatic,dt){
  if(!automatic || bike.v!==0 || (car.v!==0 && car.wait<3) ||
      !yieldAtCrossing(car,bike)){
    car.wait=0;
    return false;
  }
  const side=Math.abs((bike.x-car.x)*Math.cos(car.h)-(bike.z-car.z)*Math.sin(car.h));
  if(side<(car.bus?1.6:1.3) || side>=1.9){
    car.wait=0;
    return false;
  }
  if(car.wait<3 && car.wait+dt>=3){
    // A bus turning toward a stationary rider can sweep its rear corner
    // into the bike. Require enough straight road to clear the whole body
    // before the next vertex, where the driver could choose a new turn.
    const fx=Math.sin(car.h),fz=Math.cos(car.h);
    const along=(bike.x-car.x)*fx+(bike.z-car.z)*fz;
    const required=along+(car.bus?5.7:2.6)+.5;
    const [,,tx,tz]=at(car.r,car.d);
    if((tx*fx+tz*fz)*car.dir<.9999 || car.r.L.some(d=>{
      const gap=(d-car.d)*car.dir;
      return gap>=0 && gap<required;
    })){
      car.wait=0;
      return false;
    }
  }
  car.wait=Math.min(3,car.wait+dt);
  return car.wait===3;
}

// Yield to a crossing vehicle that already occupies the rider's line, or is too
// close to stop short of it. Use the bus's own axes for an oblique crossing.
// At 5.6 m/s a rider braking at 6 m/s² needs 2.62 m plus a margin.
export function yieldAtCrossing(bus,bike){
  const x=bike.x-bus.x,z=bike.z-bus.z;
  if(Math.abs(x)>19||Math.abs(z)>19)return false;
  const fx=Math.sin(bus.h),fz=Math.cos(bus.h);
  const dx=Math.sin(bike.h),dz=-Math.cos(bike.h);
  const lateral=x*fz-z*fx,rate=dx*fz-dz*fx;
  if(Math.abs(rate)<.48 || lateral*rate>=0)return false;
  const length=bus.bus?5.7:2.6,width=bus.bus?1.6:1.3;
  // If already crossing in front of a vehicle, finish the crossing.
  // Braking on its nose would leave both drivers waiting indefinitely.
  if(Math.abs(lateral)<width-.01)return false;
  const clearance=(Math.abs(lateral)-width)/Math.abs(rate);
  if(clearance>1.4+Math.max(0,bike.v)**2/12)return false;
  const along=x*fx+z*fz+Math.max(0,clearance)*(dx*fx+dz*fz);
  // Account for the position smoothing in traffic() as well as braking.
  return along> -length-.4 && along<length+crossingBuffer+bus.v*(bus.v/14+.2);
}

// Limit the right-hand offset when a mapped facade encroaches on a lane.
// Clip each wall segment to a short strip across the bike's direction.
// Wall normals may face either way. Measure the two sides independently.
export function facadeOffset(x,z,tx,tz,offset,walls){
  let left=-Infinity,right=Infinity;
  for(const side of [-1,1]){
    for(const [a,b,c,d] of walls.get(x-tz*side*1.4,z+tx*side*1.4)){
      const u=(a-x)*tx+(b-z)*tz,du=(c-a)*tx+(d-b)*tz;
      if(Math.min(u,u+du)>2 || Math.max(u,u+du)<-2)continue;
      const v=(b-z)*tx-(a-x)*tz,dv=(d-b)*tx-(c-a)*tz;
      const t0=du?clamp((-2-u)/du,0,1):0,t1=du?clamp((2-u)/du,0,1):1;
      const lo=v+Math.min(t0*dv,t1*dv),hi=v+Math.max(t0*dv,t1*dv);
      if(lo>0)right=Math.min(right,lo);
      if(hi<0)left=Math.max(left,hi);
    }
  }
  // Leave room for the 0.6 m collider, steering and interpolation.
  return right-left<1.9?(right+left)/2:clamp(offset,left+.95,right-.95);
}

export function constrainBike(x,z,box){
  return [clamp(x,box[0]+1,box[1]-1),clamp(z,box[2]+1,box[3]-1)];
}
