// The two ends of building 5776 face opposite plazas. Keep each
// furnished classroom in its original metres and turn the entire group.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {secondaryWalk} from './school-secondary-walk.js';
import {readingWalk} from './school-reading.js';
import {makeSchoolRoom} from './school-room.js';
import {makeClassroom,classViews} from './school-classroom.js';
import {secondaryWing,wingViews} from './school-ca-link.js';
import {doorstep,doorFor,foyerDoors,names,openRooms} from './school-entries.js';
import {landings} from './school-landings.js';
import {upperY} from './upper-entry.js';
import {highY,secondaryStair,hallDepth,rise,stairY,stairPass,stairsBack} from './secondary-stair.js';

export const secondaryLayer=2;
export function teachingWalk(S,ground,compact,layer){
  const high=layer===secondaryLayer,sign=high?-1:1,angle=high?Math.PI:0;
  const id=high?'high':'upper',outer=doorFor(id),{x:X,z:front}=outer,lesson=Object.keys(openRooms).find(key=>openRooms[key]===id);
  const base=high?highY(ground):upperY(ground);
  const y=base+(high?rise:0),Z=front+(high?hallDepth:0);
  const shots=(high?wingViews:classViews).map(([u,h,v,a,...rest])=>
    [X+sign*u,y+h,Z+sign*v,a+(high?180:0),...rest]);
  const doors=foyerDoors(id),body={y:0};
  const place=(id,doors,exit)=>({id,labels:names(id),outer,body,doors,exit});
  const branch=(high?secondaryWalk:readingWalk)(X,y,Z,mount,release,place,body);
  const foyer=place(id,high?[doors.at(-1)]:[doors[0]],{x:0,z:.34});
  const discussion=high&&place(id,[],{x:1.88,z:-3.13});
  const classroom=place(lesson,[],doors.find(d=>d.id===lesson));
  const stair=high&&place(id,[],{x:0,z:hallDepth+.28});
  const [startX,startZ,bearing]=landings[lesson],a=bearing*Math.PI/180;
  function arrival(d,turn=0,room=lesson){
    if(room!==lesson)return branch.arrival(room);
    const p=d?doorstep(d):doorstep({x:startX,z:startZ,h:a},-1.16);
    return {x:X+sign*p.x,y,z:Z+sign*p.z,h:p.h+turn+angle,dx:0,dz:0};
  }
  function mount(draw,name,height,z,exterior,x=X,rotation=angle){
    const room=makeSchoolRoom(draw,compact,draw===secondaryStair?[]:[0]);
    const group=new Group();
    group.name=name;
    group.position.set(x,height,z);group.rotation.y=rotation;
    group.add(...room.scene.children.filter(o=>o.isMesh));
    group.traverse(o=>exterior?o.layers.enable(layer):o.layers.set(layer));
    S.add(group);
    return {room,group};
  }
  let landing,space,lamps;
  function release(p){
    if(p){S.remove(p.group);p.group.clear();p.room.dispose()}
  }
  function update(x,z,eye=base+1.6,time,rain){
    const range=(x-X)**2+(z-front)**2,t=(z-front)*sign;
    if(!lamps){
      if(eye>y+12||(range>39**2||t< -1)&&!inside(x,z))return;
      if(high)landing=mount(secondaryStair,'Secondary stairs · 中学楼梯',base,front,true);
      else space=mount(makeClassroom,'Upper Elementary · 高年级教学楼',y,Z,true);
      lamps=new Group();
      for(let i=0;i<2;i++){
        const bulb=new PointLight(0xfff2d9,33,12,1.45);
        bulb.layers.enable(layer);lamps.add(bulb);
      }
      (landing||space).group.add(lamps);
    }else if(range>54**2||eye>y+24){
      release(space);release(landing);branch.clear();
      space=landing=lamps=null;
      return;
    }
    // The stair core hides the entire upper floor from the plaza.
    // Build the desks only when the walker arrives at the threshold.
    if(high&&!space&&(t<1.5&&Math.abs(X-x)<9||branch.inside(X-x,Z-z)))space=mount(secondaryWing,'Secondary · 中学部',y,Z,false);
    branch.update((x-X)*sign,(z-Z)*sign,time,rain);
    const visible=eye<y+9&&(inside(x,z)||t> -1&&Math.abs(x-X)<3+Math.max(0,t)*1.6);
    if(landing){
      landing.group.visible=visible;
      landing.room.setSky(time,rain);
    }
    if(space){
      space.group.visible=visible;
      space.room.setSky(time,rain);
    }
    lamps.visible=visible&&time===2&&(high||z< -156.5);
    if(lamps.visible){
      const [l,r]=lamps.children;
      if(!high){
        const u=x-X,k=Math.max(0,Math.min(1,(Math.abs(u)-1.85)/4,( -t-3)/3));
        const special=t< -21,at=special?u:u*k;
        l.position.set(at,2.93,special?t:-5-k*2.8);
        r.position.set(special?u-1:2.8+(u-2.8)*k,2.93,special?t+3:-14.36+k*Math.min(6,t+12));
      }
      else if(x>X+2.4){
        const k=Math.min(1,(x-X-2.4)/4);
        l.position.set(k*(X-x),rise+2.83,-2.78+k*(Z-z-5.22));
        r.position.set((1-k)*5.14+k*(X-x+1.34),rise+2.83,-5+k*(Z-z-5.12));
        l.intensity=r.intensity=33;
      }
      else{
        // Ease between the stair and classroom lights across the landing.
        const k=Math.min(1,Math.max(0,(-t-5)/3.4));
        l.intensity=r.intensity=15+18*k;
        l.position.set(0,2.78+3.74*k,-2.88-9.12*k);
        r.position.set(5.14+1.86*k,5.36+1.21*k,-5-12*k);
      }
    }
    return lamps.visible;
  }
  function inside(x,z){
    const u=(x-X)*sign,v=(z-Z)*sign;
    if(branch.inside(u,v))return true;
    if(!high)return v<=.005&&v>=-18.95&&(v> -10.22?Math.abs(u)<2.41:u> -1.49&&u<7.93);
    if(v>hallDepth+.005||v< -15.25)return false;
    if(v>0)return Math.abs(u)<2.41||u>2.3&&u<7.89&&v>.52&&v<5.48;
    return Math.abs(u)<2.41&&v> -10.22||u>=2.4&&(u<12.13&&v< -5.42||u<8.2&&v<-.52);
  }
  // Use local axes for the compass and door labels only. The player,
  // camera and collision tests stay in the outdoor coordinate system.
  function location(p){
    if(!inside(p.x,p.z))return;
    body.x=(p.x-X)*sign;body.z=(p.z-Z)*sign;body.h=p.h-angle;
    body.dx=p.dx*sign;body.dz=p.dz*sign;
    const local=branch.location();if(local)return local;
    if(high&&body.z>0){
      const [x,z]=stairsBack(body.x,body.z);
      stair.exit.x=x;stair.exit.z=z;
      stair.stairs=true;
      return stair;
    }
    if(high&&body.x>2.35&&body.z> -5.42){
      // Lead back to the clear aisle before pointing through the side door.
      discussion.exit.x=body.z> -2.79||body.z< -3.57?body.x:1.88;
      return discussion;
    }
    return (high?body.x>2.41:body.z< -10.2)?classroom:foyer;
  }
  function cover(x,z){
    const t=(z-front)*sign;
    if(t<=0)return inside(x,z)?1:0;
    return Math.max(0,Math.min(1,(12-t)/10,(5-Math.abs(x-X))*.5));
  }
  function level(x,z){
    if(inside(x,z))return high&&z<Z&&x<X+2.41?base+stairY(X-x,z-front):y;
    if(!high&&z>Z&&z<Z+2.45&&Math.abs(x-X)<1.97){
      const base=ground(x,z)+.116;
      if(z>Z+1.52)return base;
      return base+(y-base)*Math.min(1,Math.max(0,(Z+1.04-z)/.39));
    }
  }
  function pass(x,z,eye){
    const u=(x-X)*sign,v=(z-Z)*sign,camera=eye!=null;
    if(lamps&&(high?(u< -1.91||u<1.95&&v< -10.28)&&u> -27&&v<6.92&&v> -29.3:v<=-5.66&&v> -32.1&&u> -23&&u<24)){
      if(camera&&(eye<y+.09||eye>y+3.14))return false;
      const ok=branch.pass(u,v,eye);
      if(ok!=null)return ok;
    }
    if(!lamps||v>(high?hallDepth:0)+.69||v< -19.24||u< -2.6||u>(high?12.42:8.12))return;
    if(v>-.43){
      if(Math.abs(u)>2.35&&v>(high?hallDepth:0)+.02)return;
      if(high)return stairPass(u,z-front,camera?eye-base:null);
      return Math.abs(u)<(camera?.81:.627)&&(!camera||eye>y+.075&&eye<y+2.42);
    }
    if(!space||camera&&(eye<y+.12||eye>y+3.12))return false;
    const floor=space.room.floors[0];
    return camera?floor.clear(u,v):floor.safe(u,v);
  }
  const view=new Frustum(),matrix=new Matrix4();
  const opening=new Box3(new Vector3(X-1.03,base-.06,front-.32),new Vector3(X+1.03,base+2.61,front+.56));
  const top=high&&new Box3(new Vector3(X-1,y-.08,Z-.46),new Vector3(X+1,y+2.58,Z+.06));
  function enclosed(cam){
    const {x,z}=cam.position,depth=(front-z)*sign;
    if(!lamps||depth<.34)return false;
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    if(high){
      // Keep the lights when looking away from the stair opening.
      if(space)space.group.visible=depth>4.8||x<X-5.6;
      // Looking diagonally through the CA doorway can reveal the far
      // side of the stair wall even after crossing the burgundy jamb.
      const downHall=space&&branch.visible(view,X-x,Z-z,space.group);
      const show=!downHall&&(z<Z+.4||view.intersectsBox(top));
      for(const o of landing.group.children)if(o.isMesh)o.visible=show;
      // The side wall from the entrance to the first step also clips
      // the view from the far end of the stair. Test the outermost
      // sight line to the opposite jamb before drawing the estate.
      return downHall||depth>5||X-x>2.34&&(depth-.56)*3.37<1.99*(X-x+1.03)||!view.intersectsBox(opening);
    }
    if(branch.visible(view,x-X,z-Z,space.group)||!view.intersectsBox(opening))return true;
    return depth>10.68&&Math.abs(x-X)*10.2>.77*depth+1.08*(depth-10.2);
  }
  // The two entrances look in opposite directions. Only the street
  // needs the narrower view through the open doors.
  const outside=new Frustum(),axes=new Matrix4(),hidden=[];
  function street({x,y:h,z}){
    const distance=(front-z)*sign,u=(x-X)*sign;
    if(distance<(high?2.5:1))return;
    let far=2300;
    if(high){
      // The International facade spans x=274..334.6, 43 m north.
      // Keep its entire rear court. Leave the view unrestricted by
      // the threshold, on the stairs or when a corner or roof is visible.
      const scale=43/distance,centre=X+u*scale,radius=1.03*(1+scale);
      if(distance>4.9||Math.abs(u)>2.34||h<=base||h>base+3.12||
        centre-radius<275||centre+radius>333||2.61+(base+2.61-h)*scale>16)return;
      far=distance+95;
    }
    axes.set(-sign,0,0,x*sign, 0,1,0,-h, 0,0,-sign,z*sign, 0,0,0,1);
    matrix.makePerspective(u-1.03,u+1.03,base+2.61-h,base-.06-h,distance,far);
    outside.setFromProjectionMatrix(matrix.multiply(axes));
    for(const m of S.children){
      if(high&&m.castShadow||!m.visible||!m.isMesh||m.isInstancedMesh||!m.frustumCulled||m.layers.isEnabled(layer))continue;
      if(!outside.intersectsObject(m)){hidden.push(m);m.visible=false}
    }
    return outside;
  }
  function restore(){
    for(const mesh of hidden)mesh.visible=true;
    hidden.length=0;
    if(landing||space)for(const o of (landing||space).group.children)if(o.isMesh)o.visible=true;
  }
  return {update,location,arrival,inside,cover,level,pass,shots,branches:branch.shots,enclosed,street,restore,layer,
    depth:z=>(front-z)*sign};
}
