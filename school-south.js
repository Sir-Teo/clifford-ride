// Single-storey entrances at the Administration stair and both dormitory
// porticos. The masks, door planes and cameras share the estate axes.
import {Group,Box3,Vector3,Matrix4,Frustum} from './lib/three.module.min.js';
import {schoolRooms} from './school-tour.js';
import {makeSchoolRoom} from './school-room.js';
import {walkLevels,stairHeight} from './school-walk.js';
import {landings} from './school-landings.js';
import {doorFor} from './school-entries.js';
import {entries,threshold,theatreBounds} from './school-south-plan.js';

export const southLayer=5;
export function southRooms(scene,ground,compact){
  const branches={},list=[];
  // East dorm has only 9.9 m to its courtyard. Fit the table rows
  // inside the surveyed bay without moving the outer wall or garden.
  for(const [id,x,z,w,lo,hi,ceiling,scale=1] of [
    ['theatre',...theatreBounds],
    ['boarding',entries.boarding.x-2.84,42.5,2.84,-3.24,3.24,3.207],
    ['cafeteria',346+5.9*.8,45,5.9,0,10.44,3.48,.8]
  ]){
    const [,en,zh,draw,views]=schoolRooms.find(r=>r[0]===id);
    const d=entries[id],dir=id==='boarding'?-1:1,y=threshold(d,ground);
    const body={},exit={x:(d.x-x-dir*.53)/scale,z:d.z-z};
    const place={id,labels:[en,zh],body,exit,outer:doorFor(id),doors:[]};
    // Every sight line out crosses the door plane. A box with the wall's
    // thickness left a corner in view with the door behind the camera.
    const opening=new Box3(new Vector3(d.x,y,d.z-.808),new Vector3(d.x,y+2.37,d.z+.808));
    list.push({id,x,y,z,w,lo,hi,ceiling,scale,dir,d,draw,place,opening});
    branches[id]=views.map(([u,h,v,...rest])=>[x+scale*u,y+h,z+v,...rest]);
  }
  const [theatre,boarding,cafeteria]=list;
  const near=(x,z)=>z<0?theatre:x<325?boarding:cafeteria;
  const depth=(z,x)=>{const r=near(x,z);return r.dir*(x-r.d.x)};
  function inside(x,z){
    if(z< -156||z>56||z> -140&&z<39)return false;
    const r=near(x,z),v=z-r.z;
    return v>r.lo&&v<r.hi&&depth(z,x)>=0&&(x-r.x)*r.dir<r.w*r.scale;
  }
  function cover(x,z){
    const u=depth(z,x),r=near(x,z);
    if(u>=0)return inside(x,z)?1:0;
    return Math.max(0,Math.min(1,(u+6)/5,(3.8-Math.abs(z-r.d.z))/2));
  }
  function update(x,z,time,rain){
    for(const r of list){
      const dist=(x-r.x)**2+(z-r.z)**2;
      if(!r.model&&dist>25**2)continue;
      // The survey wall has a single opening, facing the garden or
      // the Administration steps. From behind it the side streets see
      // only masonry. Leave a metre around the jamb for the chase camera.
      r.hidden=(x-r.d.x)*r.dir>1&&!inside(x,z);
      if(!r.model){
        if(r.hidden)continue;
        r.model=makeSchoolRoom(r.draw,compact,walkLevels(r.id));
        const g=r.group=new Group();
        g.name=r.place.labels.join(' · ');
        g.position.set(r.x,r.y,r.z);g.scale.x=r.scale;
        g.add(...r.model.scene.children.filter(m=>m.isMesh));
        g.traverse(m=>m.layers.enable(southLayer));
        scene.add(g);
      }
      if(dist>38**2){
        scene.remove(r.group);r.group.clear();r.model.dispose();
        r.group=r.model=null;
      }else{
        // Retain the existing unload radius so turning round the corner
        // never rebuilds a room simply because it slipped out of sight.
        r.group.visible=!r.hidden;
        if(!r.hidden)r.model.setSky(time,rain);
      }
    }
  }
  function level(x,z,feet){
    const r=near(x,z);
    if(!inside(x,z))return;
    if(r!==theatre)return r.y;
    const u=x-r.x,v=z-r.z,step=stairHeight('theatre',u,v);
    if(step!=null)return r.y+step;
    return r.y+(v>13.2||feet>r.y+.48&&v>12.98?.595:0);
  }
  function pass(x,z,eye,feet){
    const r=near(x,z),a=r.dir*(x-r.d.x),side=Math.abs(z-r.d.z);
    const cam=eye!=null,h=eye-r.y;
    // The opened leaves project under the dormitory canopy.
    if(r!==theatre&&a>-.99&&a<0&&side<1.11&&side>(cam?.59:.49))return false;
    if(a<-.36||a<0&&side>1.75)return;
    if(a<(r===cafeteria?.408:.44)&&side<1.12)
      return side<(cam?.585:.455)&&(!cam||h>.069&&h<2.24);
    if(!inside(x,z))return;
    if(!r.model||cam&&(h<.09||h>r.ceiling-.12))return false;
    const u=(x-r.x)/r.scale,v=z-r.z;
    if(r===theatre){
      const step=stairHeight('theatre',u,v);
      if(step!=null)return cam?h>step+.14:Math.abs(feet-r.y-step)<.24;
    }
    const i=r===theatre&&v>13.2?1:0;
    if(i&&(cam?h<.74:feet<r.y+.35))return false;
    return r.model.floors[i].safe(u,v,cam);
  }
  function location(p){
    if(!inside(p.x,p.z))return;
    const r=near(p.x,p.z),b=r.place.body;
    b.x=(p.x-r.x)/r.scale;b.z=p.z-r.z;b.y=p.y-r.y;b.h=p.h;b.scaleX=r.scale;
    return r.place;
  }
  function arrival(_,turn,id){
    const r=list.find(p=>p.id===id),[u,v]=landings[id];
    return {x:r.x+u*r.scale,y:r.y,z:r.z+v,h:r.place.outer.h,dx:0,dz:0};
  }
  const matrix=new Matrix4(),axes=new Matrix4(),frustum=new Frustum(),hidden=[];
  function enclosed(cam){
    const {x,z}=cam.position,r=near(x,z);
    cam.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(const p of list)if(p.group)p.group.visible=p===r;
    return !frustum.intersectsBox(r.opening);
  }
  // Cull the outdoors to the actual cone of sight through the open pair.
  function street({x,y,z}){
    const r=near(x,z),distance=depth(z,x),s=r.dir;
    if(distance<.75)return;
    axes.set(0,0,-s,z*s, 0,1,0,-y, s,0,0,-x*s, 0,0,0,1);
    const c=(z-r.d.z)*s;
    // Deep in the dorms the opposite building can fill the entire
    // opening. Only trim the view if even the top corners hit its wall.
    const span=42/distance,mid=r.d.z+(r.d.z-z)*span,edge=.92*(1+span);
    const garden=r!==theatre&&mid-edge>(r===boarding?32.4:-11)&&
      mid+edge<(r===boarding?56.2:57)&&2.49+(r.y+2.49-y)*span<16;
    matrix.makePerspective(c-.92,c+.92,r.y+2.49-y,r.y-.11-y,distance,garden?distance+55:2300);
    frustum.setFromProjectionMatrix(matrix.multiply(axes));
    // The ordinary camera frustum spans the whole wall. Test static
    // street batches against the narrower doorway as well. Vegetation
    // already uses this frustum in the instanced street renderer.
    for(const m of scene.children){
      if(!m.visible||!m.isMesh||m.isInstancedMesh||!m.frustumCulled||m.layers.isEnabled(southLayer))continue;
      if(!frustum.intersectsObject(m)){hidden.push(m);m.visible=false}
    }
    return frustum;
  }
  function restore(){
    for(const m of hidden)m.visible=true;
    hidden.length=0;
    for(const r of list)if(r.group)r.group.visible=!r.hidden;
  }
  return {inside,pass,location,arrival,cover,update,branches,level,depth,layer:southLayer,enclosed,street,restore};
}
