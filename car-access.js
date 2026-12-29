// Passenger cars in the same 8 m spatial cells as foot contact. Four
// lookups cover the complete search square even at negative coordinates.
import * as T from './lib/three.module.min.js';
import {parkedPaint} from './player-car.js';

const empty=[];
function cells(things,x,z,r,visit){
  const a=x-r,b=x+r,c=z-r,d=z+r;
  const left=things.get(a,c,empty),right=things.get(b,c,empty);
  const bottom=things.get(a,d,empty),corner=things.get(b,d,empty);
  visit(left);
  if(right!==left)visit(right);
  if(bottom!==left)visit(bottom);
  if(corner!==bottom&&corner!==right)visit(corner);
}

export function closestCar(p,things,traffic,own,reachable){
  let result,best=Infinity;
  const fx=Math.sin(p.h),fz=-Math.cos(p.h);
  function consider(source,x,z,yaw){
    const dx=x-p.x,dz=z-p.z,d2=dx*dx+dz*dz;
    if(d2>15.21)return;
    // Facing breaks ties between two adjacent bays. Measure to the
    // body as well as its centre so a bumper is easy to approach.
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const a=Math.max(0,Math.abs(dx*s+dz*c)-2.18);
    const b=Math.max(0,Math.abs(dx*c-dz*s)-.92);
    const score=a*a+b*b+.15*d2-.49*(fx*dx+fz*dz);
    if(score>=best||!reachable(p,x,z,source))return;
    best=score;result=source;
  }
  cells(things,p.x,p.z,3.9,items=>{
    for(const t of items)if(t.k===4)consider(t,t.x,t.z,t.s);
  });
  for(const f of traffic)if(!f.bus&&f.x!=null)consider(f,f.x,f.z,f.h);
  if(own)consider(own,own.x,own.z,Math.PI-own.h);
  return result;
}

// Only cars left behind after a switch need extra rows. Share body
// attributes and paint across pages. Allocate no GPU objects on a walk.
function returnedCars(S,CARS,compact){
  const groups=new Map(),pageSize=16;
  let paint;
  function page(k){
    const g=new T.BufferGeometry(),src=CARS.cars[k][compact?1:0];
    for(const name in src.attributes)g.setAttribute(name,src.attributes[name]);
    g.setIndex(src.index);
    g.setAttribute('savedPlate',new T.InstancedBufferAttribute(new Float32Array(3*pageSize),3));
    paint??=parkedPaint(CARS.still);
    const m=new T.InstancedMesh(g,paint,pageSize);
    m.castShadow=m.receiveShadow=true;
    m.name='Returned cars';
    S.add(m);
    return m;
  }
  function update(x,z,air){
    for(const [k,{rows,pages}] of groups){
      let count=0;
      for(const t of rows){
        if((t.x-x)**2+(t.z-z)**2>(air?1500:compact?155:420)**2)continue;
        const n=Math.floor(count/pageSize),i=count++%pageSize;
        const m=pages[n]??=page(k),p=t.spec.plate;
        m.setMatrixAt(i,t.matrix);
        m.setColorAt(i,t.spec.color);
        m.geometry.attributes.savedPlate.setXYZ(i,p.x??0,p.z??0,typeof p==='number'?p:-1);
      }
      for(const m of pages){
        m.visible=count>0;
        m.count=Math.max(0,Math.min(count,pageSize));count-=pageSize;
        if(!m.visible)continue;
        m.instanceColor.needsUpdate=m.instanceMatrix.needsUpdate=true;
        m.geometry.attributes.savedPlate.needsUpdate=true;
        m.computeBoundingSphere();
      }
    }
  }
  function add(t){
    const k=t.spec.k;
    if(!groups.has(k))groups.set(k,{rows:new Set(),pages:[]});
    groups.get(k).rows.add(t);
  }
  return {add,remove:t=>groups.get(t.spec.k)?.rows.delete(t),update};
}

export function carAccess({S,CARS,compact,things,traffic,batches,parked,locals,refresh,reachable}){
  const saved=returnedCars(S,CARS,compact);
  const starter=()=>({quick:true,k:0,plate:18,color:new T.Color('#1ca5ad')});
  function nearby(p,own){
    const source=closestCar(p,things,traffic,own,reachable);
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
    cells(things,t.x,t.z,1.5,items=>{
      const i=items.indexOf(t);
      if(i>=0)items.splice(i,1);
    });
    t.taken=true;
    if(t.spec){
      if(!t.spec.vehicle)saved.remove(t);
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
    things.put(x-1.5,z-1.5,x+1.5,z+1.5,t);
    if(spec.vehicle){
      const entry=locals.find(o=>o.body===spec.body);
      entry.car=t;
      entry.body.matrix.copy(matrix);entry.body.matrixWorldNeedsUpdate=true;
    }else saved.add(t);
    refresh();
  }
  return {nearby,take,leave,starter,update:saved.update};
}
