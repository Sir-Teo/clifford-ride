import * as T from './lib/three.module.min.js';
import {parkedPaint} from './player-car.js';

const empty=[];
// One cell lookup per walk/tap. Also cover the largest driving probe
// (1.112 m half-width plus .043 m) around longer parked vehicles.
const reach=3.9;
const extent=t=>t.halfLength==null?reach:Math.max(reach,Math.hypot(t.halfLength-.2,.94)+1.2);
export function indexCar(things,t){
  const {x,z}=t,r=extent(t);
  things.put(x-r,z-r,x+r,z+r,t);
}
function unpark(things,t){
  // A long pickup may span three 8 m cells, including the middle.
  const {x,z}=t,r=extent(t);
  for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)
    for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
      const items=things.get(i*8,j*8,empty),k=items.indexOf(t);
      if(k>=0)items.splice(k,1);
    }
}

// Distance to the rotated body. A disc rounds each bumper corner.
export function parkedContact(t,dx,dz,r){
  if(t.halfLength==null&&dx*dx+dz*dz>reach*reach)return false;
  return parkedGapSq(t,dx,dz)<r*r;
}
export function parkedGapSq(t,dx,dz){
  const c=Math.cos(t.s),s=Math.sin(t.s);
  const u=Math.max(0,Math.abs(dx*s+dz*c)-((t.halfLength??2.6)-.2));
  const v=Math.max(0,Math.abs(dx*c-dz*s)-.94);
  return u*u+v*v;
}

// Wall bounds extend at least a metre. A seat can be up to eight
// metres away, so one lookup halfway can miss a fence across a cell edge.
export function seatPath(p,x,z,walls,blocked){
  const dx=x-p.x,dz=z-p.z,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/2));
  let previous;
  for(let i=0;i<n;i++){
    const f=(i+.5)/n,X=p.x+dx*f,Z=p.z+dz*f;
    if(blocked(X,Z))return false;
    const cell=walls.get(X,Z,empty);
    if(cell===previous)continue;
    previous=cell;
    for(const [a,b,c,d] of cell){
      const u=c-a,v=d-b,k=dx*v-dz*u;
      if(!k)continue;
      const t=((a-p.x)*v-(b-p.z)*u)/k,w=((a-p.x)*dz-(b-p.z)*dx)/k;
      if(t>0&&t<1&&w>=0&&w<=1)return false;
    }
  }
  return true;
}

export function closestCar(p,things,traffic,own,reachable,hit){
  let result,best=Infinity;
  const fx=Math.sin(p.h),fz=-Math.cos(p.h);
  function consider(source,x,z,yaw){
    const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;
    if(d2>reach*reach&&!(hit&&source===own&&d2<64))return;
    if(hit){
      const d=hit(source);
      if(d<best&&reachable(p,x,z,source)){best=d;result=source}
      return;
    }
    // Facing breaks ties between two adjacent bays. Measure to the
    // body as well as its centre so a bumper is easy to approach.
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const a=Math.max(0,Math.abs(dx*s+dz*c)-2.18);
    const b=Math.max(0,Math.abs(dx*c-dz*s)-.92);
    const score=a*a+b*b+.15*d2-.49*(fx*dx+fz*dz);
    if(score>=best||!reachable(p,x,z,source))return;
    best=score;result=source;
  }
  for(const t of things.get(p.x,p.z,empty))if(t.k===4)consider(t,t.x,t.z,t.s);
  for(const f of traffic)if(!f.bus&&f.x!=null)consider(f,f.x,f.z,f.h);
  if(own)consider(own,own.x,own.z,Math.PI-own.h);
  return result;
}

// Only cars left behind after a switch need extra rows. Share body
// attributes and paint across pages. Allocate no GPU objects on a walk.
function returnedCars(S,CARS,compact,proxy,near){
  const groups=new Map(),pageSize=16,far={pages:[],count:0};
  const meshes=[];
  let paint,pane;
  function page(k){
    let m,glass;
    if(k==null)m=new T.InstancedMesh(...proxy,pageSize);
    else{
      // A car just left stands beside the player, so it keeps its cabin.
      const levels=CARS.cars[k],shape=source=>{
        const g=new T.BufferGeometry();
        for(const name in source.attributes)g.setAttribute(name,source.attributes[name]);
        return g.setIndex(source.index);
      };
      const g=shape(levels[0]);
      g.setAttribute('savedPlate',new T.InstancedBufferAttribute(new Float32Array(3*pageSize),3));
      paint??=parkedPaint(CARS.near??CARS.still);
      m=new T.InstancedMesh(g,paint,pageSize);
      m.castShadow=true;
      if(levels.glass){
        const w=shape(levels.glass);
        w.setAttribute('savedPlate',g.attributes.savedPlate);
        pane??=parkedPaint(CARS.glass);
        glass=new T.InstancedMesh(w,pane,pageSize);
        glass.instanceMatrix=m.instanceMatrix;
        m.add(glass);
      }
    }
    m.receiveShadow=true;
    m.name='Returned cars';
    S.add(m);meshes.push(m);
    return {m,glass,slots:[],dirty:false};
  }
  function insert(batch,t,k){
    const i=batch.count++,slot=i%pageSize;
    const row=batch.pages[Math.floor(i/pageSize)]??=page(k);
    // A parked pose is immutable. Crossing a distance bucket usually
    // changes no visible rows, so skip the writes and GPU uploads.
    if(row.slots[slot]===t)return;
    row.slots[slot]=t;row.dirty=true;
    const {m}=row,p=t.spec.plate;
    m.setMatrixAt(slot,t.matrix);
    m.setColorAt(slot,t.spec.color);
    if(k!=null)m.geometry.attributes.savedPlate.setXYZ(slot,p.x??0,p.z??0,typeof p==='number'?p:-1);
  }
  function finish({pages,count}){
    for(const row of pages){
      const {m,glass,slots,dirty}=row;
      const n=Math.min(pageSize,count);count-=n;
      if(!dirty&&n===slots.length)continue;
      slots.length=m.count=n;
      m.visible=n>0;
      if(dirty){
        m.instanceColor.needsUpdate=m.instanceMatrix.needsUpdate=true;
        const plate=m.geometry.attributes.savedPlate;
        if(plate)plate.needsUpdate=true;
        row.dirty=false;
      }
      if(n)m.computeBoundingSphere();
      if(glass){glass.count=n;glass.instanceColor=m.instanceColor;glass.boundingSphere=m.boundingSphere}
    }
  }
  function update(x,z,air){
    const limit=(air?1500:compact?155:420)**2;
    far.count=0;
    for(const [k,batch] of groups){
      batch.count=0;
      for(const t of batch.rows){
        const d=(t.x-x)**2+(t.z-z)**2;
        if(d>limit)continue;
        // Close custom models already have a dedicated scene body.
        if(proxy&&(air||d>=near*near))insert(far,t);
        else if(!t.spec.vehicle)insert(batch,t,k);
      }
      finish(batch);
    }
    finish(far);
  }
  function add(t){
    const k=t.spec.k;
    if(!groups.has(k))groups.set(k,{rows:new Set(),pages:[]});
    groups.get(k).rows.add(t);
  }
  return {add,meshes,remove:t=>groups.get(t.spec.k)?.rows.delete(t),update};
}

export function carAccess({S,CARS,compact,proxy,near,things,traffic,batches,parked,locals,refresh,reachable,playerBody}){
  const saved=returnedCars(S,CARS,compact,proxy,near);
  const starter=()=>({quick:true,k:0,plate:18,color:new T.Color('#1ca5ad')});
  // The prompt needs one reachable car. Rank doors only on an actual
  // press or tap. Static paths depend on the floor, not the view angle.
  let px,py,pz,atBay;
  function available(p,own){
    if(p.x!==px||p.y!==py||p.z!==pz){
      px=p.x;py=p.y;pz=p.z;atBay=false;
      for(const t of things.get(px,pz,empty)){
        if(t.k===4&&(t.x-px)**2+(t.z-pz)**2<=reach*reach&&reachable(p,t.x,t.z,t)){
          atBay=true;
          break;
        }
      }
    }
    if(atBay||own&&(own.x-px)**2+(own.z-pz)**2<64&&reachable(p,own.x,own.z,own))return true;
    for(const f of traffic){
      if(!f.bus&&f.x!=null&&(f.x-px)**2+(f.z-pz)**2<=reach*reach&&reachable(p,f.x,f.z,f))return true;
    }
    return false;
  }
  // Pick against the real body triangles only on a deliberate tap.
  // Instance rows can shift as the camera turns, so use the simulation
  // pose, never a draw-list index or a ray through the whole estate.
  let probe;
  function pick(ray,t,own){
    if(t===own)return ray.intersectObject(playerBody)[0]?.distance??Infinity;
    const body=t.spec?.body??(t.vehicle&&locals.find(o=>o.car===t)?.body);
    if(body)return ray.intersectObject(body)[0]?.distance??Infinity;
    probe??=new T.Mesh(CARS.cars[0][0],CARS.still);
    if(t.s==null){
      batches[t.batch].getMatrixAt(t.i,probe.matrixWorld);
      probe.geometry=CARS.cars[t.batch][0];
    }else{
      if(t.matrix)probe.matrixWorld.copy(t.matrix);
      else probe.matrixWorld.fromArray(parked.m,16*t.slot);
      probe.geometry=CARS.cars[t.spec?.k??t.parkModel][0];
    }
    const distance=ray.intersectObject(probe,false)[0]?.distance??Infinity;
    // The removable sheet projects beyond the roof and mirrors. Test
    // both meshes so a tap on the sheet cannot reach the next car.
    if(t.sunshade||t.silverCover){
      const cover=locals.find(o=>o.car===t)?.body;
      if(cover?.visible)return Math.min(distance,ray.intersectObject(cover,false)[0]?.distance??Infinity);
    }
    return distance;
  }
  function nearby(p,own,ray){
    const source=closestCar(p,things,traffic,own,reachable,ray&&((t)=>pick(ray,t,own)));
    if(!source||source===own)return source;
    const {x,z}=source;
    if(source.s==null)return {x,z,h:Math.PI-source.h,k:source.batch,v:source.v,traffic:source};
    const k=source.spec?.k??source.parkModel;
    return {x,z,h:Math.PI-source.s,k,parked:source};
  }
  function take(spot){
    const color=new T.Color(),k=spot.k;
    if(spot.traffic){
      const f=spot.traffic,m=batches[f.batch],i=f.i;
      m.getColorAt(i,color);
      const plate=m.geometry.attributes.plate.getX(i);
      // Retire this AI pose immediately, even before the next traffic
      // tick. Its pool slot can then spawn outside the neighbourhood.
      f.x=f.z=f.r=null;f.v=0;
      m.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));
      m.instanceMatrix.needsUpdate=true;
      return {k,color,plate};
    }
    const t=spot.parked;
    // Keep the support plane already solved against the actual pavement
    // triangles. Read a single instance only when the door is used.
    const m=t.matrix?.elements??parked.m,j=t.matrix?0:16*t.slot;
    spot.support={y:m[j+13],pitch:Math.asin(m[j+9]),bank:Math.atan2(m[j+1],m[j+5])};
    unpark(things,t);
    px=undefined;
    t.taken=true;
    if(t.spec){
      saved.remove(t);
      refresh();
      return t.spec;
    }
    const i=t.slot;
    const plate={x:parked.m[16*i+12],z:parked.m[16*i+14]};
    const local=locals.find(o=>o.car===t);
    if(local)local.body.visible=false;
    refresh();
    return {k,color:color.fromArray(parked.c,i*3),plate,vehicle:t.vehicle,body:t.vehicle?local?.body:null};
  }
  function leave(car,spec,length){
    const {x,y,z,h,pitch,bank}=car,s=Math.PI-h;
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(-pitch,s,bank,'YXZ')).setPosition(x,y,z);
    const t={x,y,z,s,k:4,spec,matrix,halfLength:length+.15};
    indexCar(things,t);
    px=undefined;
    if(spec.vehicle){
      const entry=locals.find(o=>o.body===spec.body);
      entry.car=t;
      entry.body.matrix.copy(matrix);entry.body.matrixWorldNeedsUpdate=true;
    }
    saved.add(t);
    refresh();
  }
  // Ordinary cars out for the day. Their bays become free to drive into.
  function outing(cars){
    for(const t of cars){
      if(t.out){t.out=t.taken=false;indexCar(things,t)}
      else{unpark(things,t);t.out=t.taken=true}
    }
    if(cars.length){px=undefined;refresh()}
  }
  return {available,nearby,take,leave,outing,starter,reachable,returned:saved.meshes,update:saved.update};
}
