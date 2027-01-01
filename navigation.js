import {lakeviewStreet,thresholdDrop} from './lakeview-grade.js';
import {stationDrop,stationRoad} from './station-return.js';
import {clubZebraRoad,clubZebraDrop} from './office-landing.js';
import {villaMargins,villaPaved} from './fuyi-verge.js';
import {laneWidth} from './kornville-lane.js';
import {dropAt} from './pavement-drops.js';
import {canReverse} from './road-direction.js';
// Pure map queries shared by the browser and the offline route audit.
import {at, clamp} from './road-surface.js';

export function spatialHash(size) {
  // Most wall and tree cells are never visited. Allocate the grid in
  // 16×16 pages, with the estate centred on page 32 in each direction.
  // Until first use a cell holds a chain of insertion IDs. Zero ends it.
  const pages=[],values=[null],previous=[0];
  return {
    put(x0,z0,x1,z1,value) {
      const x=Math.floor(Math.min(x0,x1)/size),X=Math.floor(Math.max(x0,x1)/size);
      const z=Math.floor(Math.min(z0,z1)/size),Z=Math.floor(Math.max(z0,z1)/size);
      // Adjacent untouched cells often have the same chain. Share that
      // immutable prefix until each cell materialises its own array.
      let prior=-1,link;
      for(let i=x;i<=X;i++){
        const column=pages[Math.floor(i/16)+32]??=[];
        for(let j=z;j<=Z;j++){
          const page=column[Math.floor(j/16)+32]??=new Array(256);
          const slot=(i&15)*16+(j&15),head=page[slot];
          // Planting and parking also interleave queries and inserts.
          // A previously returned bucket must keep its identity.
          if(Array.isArray(head))head.push(value);
          else{
            if(head!==prior){
              prior=head;link=values.length;
              values.push(value);
              previous.push(head||0);
            }
            page[slot]=link;
          }
        }
      }
    },
    // Repeated read-only lookups may supply a shared empty result. Keep
    // returning a fresh, mutable array for callers that stage candidates.
    get(x,z,empty) {
      const i=Math.floor(x/size),j=Math.floor(z/size);
      const page=pages[Math.floor(i/16)+32]?.[Math.floor(j/16)+32];
      const slot=(i&15)*16+(j&15),head=page?.[slot];
      if(typeof head!=='number')return head||empty||[];
      // Fill backwards so narrow-lane and corner collisions retain the
      // original survey order. Subsequent reads reuse the exact-size array.
      let n=0;
      for(let k=head;k;k=previous[k])n++;
      const bucket=page[slot]=new Array(n);
      for(let k=head;k;k=previous[k])bucket[--n]=values[k];
      return bucket;
    }
  };
}

// One candidate cell per collision probe. Keep polygon holes (including
// the lake island) and the original order of overlapping water surfaces.
export function waterIndex(waters,inside){
  const grid=spatialHash(96);
  for(const w of waters){
    const [x,X,z,Z]=w.b;
    grid.put(x,z,X,Z,w);
  }
  return (x,z)=>{
    for(const w of grid.get(x,z,none)){
      const b=w.b;
      if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&inside(w.o,x,z)&&!w.h.some(h=>inside(h,x,z)))return w;
    }
    return null;
  };
}

export function segmentDistance(x,z,a,b,out) {
  const dx=b[0]-a[0], dz=b[1]-a[1], lengthSq=dx*dx+dz*dz || 1;
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/lengthSq,0,1);
  const X=a[0]+dx*t, Z=a[1]+dz*t;
  if(out){out[1]=X;out[2]=Z;out[3]=t}
  return Math.hypot(x-X,z-Z);
}

export function seg(x,z,a,b){
  const out=[0,0,0,0];
  out[0]=segmentDistance(x,z,a,b,out);
  return out;
}

const none=[],projection=[0,0,0,0];
// Reuse the projection of (x,z) on this segment from the distance test.
function pavementDrop([a,b,r,k],x,z,onKerb){
  const side=(b[0]-a[0])*(z-projection[2])-(b[1]-a[1])*(x-projection[1]);
  const list=r.drops[(side>0?1:0)+(onKerb?2:0)];
  return list?.length?dropAt(list,r.L[k-1]+projection[3]*(r.L[k]-r.L[k-1])):0;
}
function pastEnd([a,b,r,k],x,z){
  const t=projection[3];
  if(t>0&&t<1||t===0&&k>1||t===1&&k<r.p.length-1)return false;
  const [u,v]=t?b:a,s=t?1:-1,dx=b[0]-a[0],dz=b[1]-a[1];
  return s*((x-u)*dx+(z-v)*dz)>.01*Math.hypot(dx,dz);
}
export function roadLift(roadH,x,z,height){
  // Collision cells include a 22 m search margin. Most segments have
  // neither asphalt nor pavement beneath this wheel. Test their extent
  // before projecting, keeping the precise distance at every kerb.
  let deck=0,path=0,walk=0;
  const cell=roadH.get(x,z,none);
  for(let i=0;i<cell.length;i++){
    const q=cell[i],a=q[0],b=q[1],r=q[2],villa=r.i===649&&x< -496&&villaMargins(r,z);
    const reach=r.w/2+(villa?3.401:2.101);
    if(x<Math.min(a[0],b[0])-reach||x>Math.max(a[0],b[0])+reach||
       z<Math.min(a[1],b[1])-reach||z>Math.max(a[1],b[1])+reach)continue;
    const d=segmentDistance(x,z,a,b,r.widths||r.drops?projection:null);
    const half=(r.widths?laneWidth(projection[1]):r.w)/2;
    // Include the landward coping where the forecourt lawn meets 713.
    if(d<half||r.i===713&&x>494&&x<506&&z>823&&d<half+.24){
      if(r.c>8)path=Math.max(path,height(r.c));
      else deck=Math.max(deck,height(r.c));
      if((r.i===715||r.i===719)&&x>119&&x<125.4&&thresholdDrop(z))walk=Math.max(walk,.156);
    }else if(r.s&&(villa?villaPaved(villa,d-half):d<half+2.1)){
      // Slabs stop square at either end of a street. The distance test
      // alone would carry them around the end in a half circle.
      if(r.drops&&pastEnd(q,x,z))continue;
      // The north pavement of 环湖南路 drops to the forked lawn at
      // 豪景西路. Follow both lowered shoulders to the 5.5 m lane.
      if(r.i===5&&z<865.61&&x>160.45&&x<168.75){
        walk=Math.max(walk,.13+.13*clamp((Math.abs(x-164.6)-2.75)/1.4,0,1));
      }else{
        // The tiled 湖景路 gates fill their own openings.
        const gate=x>119&&lakeviewStreet(r)?thresholdDrop(z):0;
        const drop=gate||(clubZebraRoad(r)?clubZebraDrop(x,z):z<849&&stationRoad(r)?stationDrop(x):0);
        walk=Math.max(walk,height(r.c)+.11-(r.drops&&!gate?Math.max(drop,pavementDrop(q,x,z,d-half<.17)):drop));
      }
    }
  }
  // Only vehicle roads cut the kerb, so they take precedence at a
  // junction. Footpaths pass under the slabs, as at the 湖景路 gates and
  // along the west bank of 祈福湖.
  return deck||Math.max(path,walk);
}

// Test parked vehicles once in insertion order, even if the car straddles
// two cells. A deflection changes where the next probe is made. Callers
// immediately destructure the scratch point before the next query.
export function parkedAvoidance(things,gateLane){
  const seen=[],point=[0,0];
  return function dodge(X,Z,tx,tz,cx,cz,need,reach=6.5,returnedOnly=false){
    if(!returnedOnly&&tz>.99)X=gateLane(X,Z);
    let n=0;
    for(let a=-4;a<=4;a+=4){
      const cell=things.get(X+tx*a,Z+tz*a,none);
      for(let i=0;i<cell.length;i++){
        const t=cell[i];
        // Fitted kerbs already account for the surveyed parking rows.
        // Cars left by the player carry their saved rendering spec.
        if(t.k!==4||returnedOnly&&!t.spec)continue;
        let j=0;
        while(j<n&&seen[j]!==t)j++;
        if(j<n)continue;
        seen[n++]=t;
        const s=Math.sin(t.s),c=Math.cos(t.s),dx=X-t.x,dz=Z-t.z,w=dx*c-dz*s;
        if(Math.abs(dx*s+dz*c)<reach&&Math.abs(w)<need){
          // A car parked nose-in can be close along its own axis yet
          // entirely clear of the travel lane. Project its body onto
          // the lane normal before steering around the end of the bay.
          if(need>=2&&Math.abs(dx*tz-dz*tx)>need+2.6*Math.abs(s*tz-c*tx))continue;
          const g=Math.sign((cx-t.x)*c-(cz-t.z)*s)||1,e=g*need-w;
          X+=e*c;Z-=e*s;
        }
      }
    }
    point[0]=X;point[1]=Z;
    return point;
  };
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
export function narrowLaneTarget(x,z,tx,tz,offset,width,things,margin=.45) {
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
      const lateral=dz*tx-dx*tz,clearance=2.6*across+1.2*along+margin;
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
  const roadH=spatialHash(24),pad=22;
  roadH.padding=pad;
  for(const r of roads) for(let k=1;k<r.p.length;k++){
    const a=r.p[k-1], b=r.p[k];
    roadH.put(Math.min(a[0],b[0])-pad,Math.min(a[1],b[1])-pad,
              Math.max(a[0],b[0])+pad,Math.max(a[1],b[1])+pad,[a,b,r,k]);
  }
  const all=()=>true;
  function nearRoad(x,z,ok=all) {
    let best=null;
    const cell=roadH.get(x,z,none);
    for(let i=0;i<cell.length;i++){
      const q=cell[i],r=q[2];
      if(!ok(r))continue;
      // Keep the seg() projection in scalars to avoid allocating a
      // temporary result for every candidate.
      const a=q[0],b=q[1],dx=b[0]-a[0],dz=b[1]-a[1];
      const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
      const u=a[0]+dx*t,v=a[1]+dz*t,half=(r.widths?laneWidth(u):r.w)/2;
      // The larger axis distance is a lower bound on the Euclidean
      // distance. Compare edges, including any taper at the projection.
      // Ties stay with the first segment in survey order.
      if(best&&Math.max(Math.abs(x-u),Math.abs(z-v))-half>=best.e)continue;
      const d=Math.hypot(x-u,z-v),e=d-half;
      if(!best||e<best.e){
        const k=q[3];
        best={e,d,x:u,z:v,r,at:r.L[k-1]+t*(r.L[k]-r.L[k-1]),tx:dx,tz:dz};
      }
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
    const reverse=canReverse(r,d) && (h!=null ? tx*Math.sin(h)-tz*Math.cos(h)<0 : d>r.len/2);
    const dir=reverse?-1:1, offset=(r.widths?laneWidth(X):r.w)*.2*dir;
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
  ['倚云居','Hillside towers',2,'z','祈福新邨倚云居'],
  ['千色园','Qianse Garden',2,'p']];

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
  // The lead vehicle can leave the forward cone while its rear still
  // blocks the bend. Measure along the shared route through the exit.
  if(f.plan?.next && (f.r.i===457&&f.plan.next.r.i===459 || f.r.i===20&&f.plan.next.r.i===1049 ||
      f.r.i===1049&&f.plan.next.r.i===20 || f.r.i===458&&f.dir<0&&f.plan.next.r===f.r)){
    const p=f.plan,n=p.next,left=(p.exit-f.d)*f.dir;
    // Start braking before the bend hides the queue at the 22 m line.
    if(left<(f.r.i===20?45:36)){
      const same=f.r===other.r&&f.dir===other.dir;
      const ahead=same?(other.d-f.d)*f.dir:
        n.r===other.r&&n.dir===other.dir&&(other.d-n.d)*n.dir>=0?left+(other.d-n.d)*n.dir:Infinity;
      if(ahead>0&&ahead<32){
        // Hold outside the U-turn until the returning tail has cleared.
        const hold=n.r===f.r&&ahead-left<13?(left-18)*.88:Infinity;
        const spacing=(f.bus?5.3:2.5)+(other.bus?5.3:2.5)+3.5;
        return Math.max(0,Math.min(hold,(ahead-spacing-water*1.2)*.8));
      }
    }
  }
  const along=dx*hx+dz*hz;
  if(along<=0 || along>=range || Math.abs(dx*hz-dz*hx)>=1.9 ||
     Math.cos(other.h-f.h)<=.3)return Infinity;
  const spacing=bus?(f.bus?5.3:2.5)+(other.bus?5.3:2.5)+1.4:6;
  return Math.max(0,(along-spacing-water*1.2)*.8);
}

// Resolve the shortest penetration of a bike point into a vehicle's padded
// rectangle. A nose or tail contact should not throw the rider sideways.
export function vehicleContact(x,z,car) {
  const dx=x-car.x,dz=z-car.z;
  const halfLength=car.bus?5.7:2.6, halfWidth=car.bus?1.6:1.3;
  // The whole fleet participates in each walking step. Only rotate
  // points inside the circle through the padded bumper corners.
  if(dx*dx+dz*dz>halfLength*halfLength+halfWidth*halfWidth)return null;
  const s=Math.sin(car.h),c=Math.cos(car.h);
  const along=dx*s+dz*c, across=dx*c-dz*s;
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
  // Allow a small margin at the nose of a vehicle crossing the bike lane.
  return x*fx+z*fz<length+crossingBuffer && Math.abs(x*fz-z*fx)>=width-.01;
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
