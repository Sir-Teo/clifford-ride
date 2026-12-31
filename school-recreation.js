// Face east from 学院路. Lobby +X points south and +Z points back to
// the steps. Use the same transforms for floors, the lens and the exit.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {makeStudio,danceViews} from './school-dance.js';
import {makeFitness,fitnessViews} from './school-fitness.js';
import {makeStage,makeAlumni,makeFarAlumni,stageViews} from './school-stage.js';
import {chairZ,farSeats} from './school-assembly.js';
import {stairHeight,walkLevels} from './school-walk.js';
import {makeArena,arenaViews,apronOffset} from './school-arena.js';
import {hallViews,makeBadminton} from './school-badminton.js';
import {stairWell,stairY,stairPass,stairReturn,storey,topFloor,axis,entry,passage,northPassage,sportsStair} from './school-sports-stair.js';
import {courtHall,courtDoors} from './school-court-hall.js';
import {makeFoyer,doorFor,doorstep,foyerDoors,names} from './school-entries.js';
import {landings} from './school-landings.js';
import {rampLevel} from './school-apron.js';

export const recreationLayer=3;
export function recreationWalk(S,ground,compact){
  const outer=doorFor('sports'),{x:front,z:Z,h:angle}=outer;
  const X=front+3.7,y=rampLevel(front,Z,ground),layer=recreationLayer;
  const gym=X+40.5,weight=X+1.22,north=Z-7.82;
  // Fit the spring set between the studio and the south court door.
  // Its audience is 58 model centimetres below the performers.
  const cx=277.25,cz=-358.48,k=.85,apron=gym+apronOffset;
  const threshold=cz-8.5*k;
  const inConcert=(x,z)=>x>277.12&&x<287.02&&z>=threshold&&z< -351.25;
  const shots={};
  shots.stage=stageViews.map(([u,h,v,a,...opt],i)=>i<6?
    [cx+k*v,y+k*(h+.58),cz-k*u,a-90,...opt]:
    [apron-v,y+h,Z+u,a+90,...opt]);
  for(const [id,views] of [['dance',danceViews],['fitness',fitnessViews],['arena',arenaViews]]){
    shots[id]=views.map(([u,h,v,a,...rest])=>id==='fitness'?[weight+u,y+h,north+v,a,...rest]:
      [(id==='arena'?gym:X)-v,y+h,Z+u,a+90,...rest]);
  }
  const modelY=landings.hall[3],upperY=y+topFloor;
  shots.hall=hallViews.map(([x,h,...rest])=>[x,h-modelY+upperY,...rest]);
  const doors=foyerDoors('sports').filter(d=>d.id!=='hall'&&d.id!=='stage'),body={y:0};
  const place=(id,doors,exit)=>({id,labels:names(id),body,outer,doors,exit});
  const foyer=place('sports',doors,{x:0,z:3.99});
  const corridor=place('sports',courtDoors,{x:0,z:-9.63});
  corridor.hallway=true;
  const studio=place('dance',[],doors.find(d=>d.id==='dance'));
  const fitness=place('fitness',[],{x:1.91,z:5.55});
  const arena=place('arena',[],{x:0,z:22.51});
  const concert=place('stage',[],{x:8.9,z:9.235});
  const assembly=place('stage',[],{x:0,z:31.29});
  const hall4=place('hall',[],{x:entry-.36,z:axis});
  const stair=place('sports',[],{x:0,z:0});
  stair.stairs=true;
  function arrival(d,turn=0,id='dance',shot=0){
    const [u,v,a]=landings[id];
    const p=d?doorstep(d):doorstep({x:u,z:v,h:a*Math.PI/180},-1.16);
    if(id==='hall')return {...p,y:upperY,dx:0,dz:0};
    if(id==='stage'){
      // Both assembly photographs have a clear standing place in the
      // actual aisles. Keep the walker there when the lens closes.
      if(shot>=6){
        const [x,,z,a]=shots.stage[shot];
        return {x,y,z,h:a*Math.PI/180,dx:0,dz:0};
      }
      return {x:cx+k*p.z,y,z:cz-k*p.x,h:p.h-angle,dx:0,dz:0};
    }
    if(id==='fitness')return {x:weight+p.x,y,z:north+p.z,h:p.h,dx:0,dz:0};
    return {x:(id==='arena'?gym:X)-p.z,y,z:Z+p.x,h:p.h+angle+turn,dx:0,dz:0};
  }
  function upstairs(x,z){
    return x>=entry&&x<=324.8&&z>=-396.6&&z<=-356.6;
  }
  function inside(x,z){
    if(stairWell(x,z)||passage(x,z)||upstairs(x,z)||inConcert(x,z))return true;
    const u=z-Z,v=X-x;
    if(v<=-18.42)return v>=-58.72&&Math.abs(u)<18.02;
    if(v<=-14.42)return Math.abs(u)<9.2;
    if(u< -2.5)return x>weight-4.51&&x<weight+12.61&&z>north-5.21;
    if(u>2.51)return u<19.19&&v> -8.36&&v<3.29;
    return v<=3.705&&(v>=-10.21||Math.abs(u)<2.01);
  }
  function location(p){
    if(!inside(p.x,p.z))return;
    const h=p.y-y,u=p.z-Z,v=X-p.x;
    body.y=0;body.scale=1;
    if(stairWell(p.x,p.z)||h>topFloor-.5&&upstairs(p.x,p.z)||passage(p.x,p.z)){
      body.x=p.x;body.z=p.z;body.h=p.h;body.dx=p.dx;body.dz=p.dz;
      if(h>topFloor-.5&&upstairs(p.x,p.z))return hall4;
      [stair.exit.x,stair.exit.z]=stairReturn(p.x,p.z,h);
      stair.storey=1+Math.round(h/storey);
      return stair;
    }
    if(inConcert(p.x,p.z)){
      body.scale=k;body.x=(cz-p.z)/k;body.z=(p.x-cx)/k;body.y=h/k-.58;
      body.h=p.h+angle;body.dx=-p.dz/k;body.dz=p.dx/k;
      return concert;
    }
    if(u< -2.5&&v> -14.42){
      body.x=p.x-weight;body.z=p.z-north;
      body.h=p.h;body.dx=p.dx;body.dz=p.dz;
      return fitness;
    }
    body.x=u;body.z=v;body.h=p.h-angle;
    body.dx=p.dz;body.dz=-p.dx;
    if(v<=-18.42){
      if(p.x>gym+4&&Math.abs(u)<9.4){
        body.z=apron-p.x;
        return assembly;
      }
      body.z=gym-p.x;
      arena.exit.x=u<0?-5.25:5.25;
      return arena;
    }
    if(v<=-10.21){
      corridor.exit.z=Math.abs(u)>1.38?-16.4:-9.63;
      return corridor;
    }
    return u>2.51?studio:foyer;
  }
  function cover(x,z){
    if(x>=front)return inside(x,z)?1:0;
    return Math.max(0,Math.min(1,(x-front+9)/7,(4-Math.abs(z-Z))*.5));
  }
  function mount(draw,name,x=X,z=Z,turn=-angle,height=y,levels=[0]){
    const room=makeSchoolRoom(draw,compact,levels),group=new Group();
    group.position.set(x,height,z);group.rotation.y=turn;group.name=name;
    group.add(...room.scene.children.filter(m=>m.isMesh));
    group.traverse(o=>draw===lobby?o.layers.enable(layer):o.layers.set(layer));
    S.add(group);
    return {room,group};
  }
  function lobby(W){makeFoyer(W,'sports');courtHall(W)}
  let hall,dance,weights,court,lights,link,steps,badminton,music,event;
  function alumni(W){
    makeAlumni(W);
    // Share both display textures and the local light volume at any distance.
    W.mats.alumni.name=W.mats.marquee.name='screen';
    W.mats.far=W.mats.plain.clone();W.mats.far.name='far';
    farSeats(W);
    const far=f=>(_,...args)=>f('far',...args);
    makeFarAlumni({buf:far(W.buf),lin:W.lin,panel:far(W.panel),plane:far(W.plane)});
  }
  // The fourth floor above the 10.06 m arena leaves 13.5 m to the
  // parapet. Lower only the clerestory and lattice, never the nets,
  // doors, baskets or players. The lighting and floor remain in metres.
  function fourthFloor(){
    const space=mount(makeBadminton,'Badminton · 四楼羽毛球馆',0,0,0,upperY-modelY,[modelY]);
    for(const {geometry:g} of space.group.children){
      const pos=g.attributes.position;
      if(g.boundingBox.max.y<=modelY+4)continue;
      for(let i=0;i<pos.count;i++){
        const h=pos.getY(i);
        if(h>modelY+4)pos.setY(i,h-(h-modelY-4)*.071);
      }
      g.computeBoundingBox();g.computeBoundingSphere();
    }
    return space;
  }
  function release(p){
    if(p){S.remove(p.group);p.group.clear();p.room.dispose()}
  }
  function update(x,z,eye=y+1.6,time,rain){
    const d=front-x,r=d*d+(z-Z)**2,u=z-Z,v=X-x;
    if(!hall){
      if(eye>y+16||!inside(x,z)&&(eye>y+8||r>32**2||d<-.5))return;
      hall=mount(lobby,'Recreation Center · 体艺综合楼');
      lights=new Group();
      for(let i=0;i<2;i++){
        const lamp=new PointLight(0xfff3db,35,13,1.43);
        lamp.layers.enable(layer);lights.add(lamp);
      }
      hall.group.add(lights);
    }else if(eye>y+16||r>43**2&&!inside(x,z)){
      release(hall);release(dance);release(weights);release(court);
      release(steps);release(link);release(badminton);release(music);release(event);
      music=event=dance=weights=court=hall=lights=link=steps=badminton=null;
      return;
    }
    const h=eye-y,upper=h>8.5,well=stairWell(x,z),route=passage(x,z);
    // The concert doorway looks straight through the court corridor to
    // the turn for the stairs. Keep the opposite end of that view open.
    if(!link&&h<6&&(well||route||v< -10.15&&v> -20.9))
      link=mount(northPassage,'Court passage · 球场走廊',0,0,0,y,[]);
    if(!steps&&(well||route||upper&&upstairs(x,z)))
      steps=mount(sportsStair,'Sports stair · 体艺楼梯',0,0,0,y,[]);
    if(!badminton&&upper&&(well||upstairs(x,z)))badminton=fourthFloor();
    if(h<6.6){release(badminton);badminton=null}
    if(link&&(h>7.5||!well&&!route&&(v> -4||v< -29))){release(link);link=null}
    if(steps&&!upper&&!well&&!route&&(z> -377||x>289||x<264)){release(steps);steps=null}
    const above=upper||well||route;
    if(steps){steps.group.visible=well||route||upper;steps.room.setSky(time,rain)}
    if(link){link.group.visible=!upper;link.room.setSky(time,rain)}
    if(badminton){badminton.group.visible=upper;badminton.room.setSky(time,rain,true)}
    const south=!above&&inConcert(x,z);
    if(!music&&!upper&&(south||!above&&Math.abs(u)<9.24&&v< -14.21&&v> -19.6||route&&x>283.46)){
      music=mount(makeStage,'Spring concert · 春季音乐会',cx,cz,angle,y+.58*k,walkLevels('stage'));
      music.group.scale.setScalar(k);
    }
    if(music&&(well||upper||route&&x<281||v> -5)){release(music);music=null}
    // No court, workout gear or mirror on a street drive. Unload the
    // side rooms when a player crosses to the far side of the courts.
    // The west end of the concert stage overlaps the studio's preload
    // range. Skip it here or every update builds and releases the mirror.
    if(!above&&!south&&!dance&&d<1.64&&v> -12&&u> -2.6&&(Math.abs(u)<2.6||inside(x,z)))
      dance=mount(makeStudio,'Dance · 舞蹈室');
    if(!above&&!weights&&d<.2&&v> -14.42&&u<2.6&&inside(x,z))
      weights=mount(makeFitness,'Weight room · 健身室',weight,north,0);
    if(!above&&!south&&!court&&v< -7.2&&inside(x,z)&&(v< -14.42||Math.abs(u)<2.6))
      court=mount(makeArena,'First floor gym · 一楼球场',gym);
    if(south||d>9||v< -24||well||route&&z< -386||upper){release(dance);release(weights);dance=weights=null}
    if(court&&(v>1.5||well||route&&z< -387||upper)){
      release(court);release(event);court=event=null;
    }
    if(court&&!event&&!south&&v< -13.85)event=mount(alumni,'Alumni assembly · 校友会成立大会',apron,Z,-angle,y,[]);
    hall.group.visible=inside(x,z)||d>-.5&&Math.abs(u)<2.6+Math.max(d,0)*1.3;
    hall.room.setSky(time,rain);
    for(const p of [dance,weights,court,music,event])if(p){
      p.group.visible=d<.35;
      p.room.setSky(time,rain);
    }
    lights.visible=time===2;
    if(lights.visible){
      const k=Math.max(0,Math.min(1,(Math.abs(u)-1.2)/3.8));
      const west=Math.min(1,Math.max(0,(-v-6)/10));
      const [a,b]=lights.children;
      if(above){
        const high=upper&&!well;
        const t=high?1:well?Math.min(1,Math.max(0,(h-10.6)/1.1)):0;
        const point=(l,px,py,pz,qx,qz)=>{
          l.position.set(pz-Z+t*(qz-pz),py+t*(topFloor+7-py),X-px-t*(qx-px));
          l.intensity=16+t*109;l.distance=14+t*13;
        };
        point(a,270,Math.min(h+1.3,topFloor+3),axis,289,-382);
        point(b,route?285:274,h+.9,route?-387:axis,310,-370);
      }else if(south){
        a.position.set(12.3,4.39,-12);
        b.position.set(18.66,4.21,-15.5);
        a.intensity=b.intensity=49;a.distance=b.distance=14;
      }else if(v< -17){
        const t=Math.min(1,(-v-17)/6);
        a.position.set(-7*t,3+4*t,-15-13*t);
        b.position.set(7*t,3+4*t,-19-30*t);
        a.intensity=b.intensity=24+t*107;a.distance=b.distance=13+t*17;
      }else{
        const f=u<0;
        a.intensity=b.intensity=24-(f?12:5)*k*(1-west);a.distance=b.distance=13;
        a.position.set((f?-7:7)*k,3,-.28-2.57*k-14.72*west);
        b.position.set((f?-8:14.7)*k,3,-7.6+(f?-1.86:4.74)*k-11.4*west);
      }
    }
  }
  function level(x,z,feet=y){
    if(stairWell(x,z))return y+stairY(x,z,feet-y);
    if(feet>upperY-.45&&upstairs(x,z))return upperY;
    if(inConcert(x,z)){
      const u=(cz-z)/k,v=(x-cx)/k;
      return y+k*(.58+(stairHeight('stage',u,v)??(v<7.8?0:-.58)));
    }
    if(inside(x,z))return y;
  }
  function pass(x,z,eye,feet=y){
    const u=z-Z,v=X-x,camera=eye!=null;
    const h=feet-y,look=camera?eye-y:null;
    if(stairWell(x,z))return !!steps&&stairPass(x,z,h,look);
    if(h>topFloor-.45&&upstairs(x,z)){
      if(!badminton||camera&&(eye<upperY+.09||eye>upperY+11.12))return false;
      if(x<entry+.42&&Math.abs(z-axis)<(camera?.85:.696))return !camera||eye<upperY+2.21;
      return badminton.room.floors[0].safe(x,z,camera);
    }
    if(h>1.1&&x>=265&&x<334&&z>=-397.4&&z< -351.4)return false;
    if(x>277.12&&x<287.12&&z>=threshold-.49&&z< -351.25){
      if(!music||camera&&(look<.08||look>5.74))return false;
      if(z<threshold+.47)return Math.abs(x-285.1)<(camera?.739:.584)&&(!camera||look<2.39);
      const a=(cz-z)/k,b=(x-cx)/k,floor=level(x,z,feet)-y;
      if(camera?look<floor+.08:Math.abs(floor-h)>.128)return false;
      return stairHeight('stage',a,b)!=null||music.room.floors[b<7.8?1:0].safe(a,b,camera);
    }
    if(passage(x,z)||z< -382.73&&z> -383.15&&x>283.48&&x<286.72){
      if(!link||camera&&(look<.11||look>(z> -383.42?2.42:3.1)))return false;
      const d=camera?.195:.333;
      if(x<entry+d&&!steps)return false;
      return x<286.68-d&&z>axis-1.39+d&&
        (x>283.52+d||z<axis+1.39-d);
    }
    if(!hall||x<front-1.54||v< -59||u< -18.3||u>19.45)return;
    if(x<front+.37){
      if(Math.abs(u)>2.48&&x<front)return;
      if(x<front-.68&&Math.abs(u)>1.4)return;
      return Math.abs(u)<(camera?.76:.583)&&(!camera||eye>y+.075&&eye<y+2.33);
    }
    if(camera&&(eye<y+.1||eye>y+(v< -19?8.08:u>2.7?3.61:3.1)))return false;
    const clear=(space,a,b)=>space&&space.room.floors[0].safe(a,b,camera);
    // Bridge just the clearance margins where the separate meshes meet.
    if(v< -18.03){
      if(v> -18.91)return !!court&&Math.abs(Math.abs(u)-5.25)<(camera?.98:.82)&&(!camera||eye<y+2.42);
      return !!clear(court,u,gym-x);
    }
    if(v> -14.42&&u< -1.99){
      if(u> -2.99)return !!weights&&Math.abs(v+3.13)<(camera?.631:.468)&&(!camera||eye<y+2.31);
      return !!clear(weights,x-weight,z-north);
    }
    if(v> -10.2&&u>1.96){
      if(u<3.12)return !!dance&&Math.abs(v+6.91)<(camera?.498:.342)&&(!camera||eye<y+2.43);
      return !!clear(dance,u,v);
    }
    return clear(hall,u,v);
  }
  const view=new Frustum(),matrix=new Matrix4();
  const box=(x0,x1,z0,z1)=>new Box3(new Vector3(x0,y-.06,Z+z0),new Vector3(x1,y+2.68,Z+z1));
  const opening=box(front-.42,front+.2,-1,1);
  const side=box(X+6.11,X+7.71,2.15,2.75),training=box(X+2.17,X+4.09,-2.84,-2.13);
  const left=box(gym-22.3,gym-21.62,-6.56,-3.94),right=box(gym-22.3,gym-21.62,3.94,6.56);
  const topDoor=new Box3(new Vector3(entry-.12,upperY,axis-1.13),new Vector3(entry+.48,upperY+2.43,axis+1.13));
  const musicDoor=box(284.08,286.11,8.05,8.4);
  // All seats in a row occupy a contiguous range of the same buffer.
  // Clip the unused ends without splitting up the batch or collision map.
  const rows=chairZ.map(v=>new Box3(new Vector3(apron-v-.26,y,Z-5.26),new Vector3(apron-v+.26,y+.86,Z+5.26)));
  function trimSeats(m,near){
    let a=0,b=near?rows.length:0;
    while(a<b&&!view.intersectsBox(rows[a]))a++;
    while(b>a&&!view.intersectsBox(rows[b-1]))b--;
    m.visible=b>a;
    const n=m.geometry.index.count/rows.length;
    m.geometry.setDrawRange(a*n,(b-a)*n);
  }
  const backdrop=new Box3(new Vector3(apron-26.86,y,Z-8.7),new Vector3(apron-12,y+7.72,Z+8.7));
  const stairsIn=box(283.45,286.79,-9.32,-9.05);
  // Test all four corner rays against the west portico. From the
  // stairs the aperture still needs its frame and the outdoor light.
  // Once the entire picture fits between the handles we can draw the
  // interior alone, even with the chase camera just behind the sill.
  const ray=new Vector3();
  function fits(cam,width,low,high){
    const eye=cam.position;
    cam.updateMatrixWorld();
    for(let i=0;i<4;i++){
      ray.set(i&1?1:-1,i&2?1:-1,0).unproject(cam).sub(eye);
      if(ray.x<=0)return false;
      const t=Math.max(front-eye.x,0)/ray.x;
      const h=eye.y-y+t*ray.y;
      if(h<low||h>high||Math.abs(eye.z-Z+t*ray.z)>width)return false;
    }
    return true;
  }
  function approach(cam){
    const {x,z}=cam.position;
    return hall&&x<front&&x>front-16&&Math.abs(z-Z)<6&&fits(cam,13.16,-4.16,5.79);
  }
  function enclosed(cam){
    const {x,z,y:eye}=cam.position,u=z-Z,v=X-x;
    if(!hall)return false;
    const through=x>front-.75&&x<front+.96&&fits(cam,.842,.04,2.28);
    if(x<front+.18&&!through)return false;
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const upper=eye-y>8.5,well=stairWell(x,z),route=!upper&&passage(x,z);
    if(steps)steps.group.visible=well||(upper?view.intersectsBox(topDoor):route&&z<axis+2.36);
    const seeStairs=view.intersectsBox(stairsIn);
    if(link)link.group.visible=!upper&&(route||well&&eye-y<3.55&&x>268.46||v< -10.15&&v> -20.9&&seeStairs);
    if(badminton)badminton.group.visible=upper&&(!well||view.intersectsBox(topDoor));
    const south=!upper&&inConcert(x,z),visibleDoor=view.intersectsBox(musicDoor);
    if(music)music.group.visible=south||!upper&&!well&&(!route||seeStairs)&&v< -14.14&&v> -19.59&&visibleDoor;
    if(event)event.group.visible=false;
    if(south){
      if(link)link.group.visible=visibleDoor&&seeStairs;
      for(const p of [weights,court,dance])if(p)p.group.visible=false;
      for(const m of hall.group.children)if(m.isMesh)m.visible=visibleDoor;
      return true;
    }
    if(well||upper||route){
      for(const p of [weights,court,dance])if(p)p.group.visible=!!(p===court&&route&&z> -387&&seeStairs);
      for(const m of hall.group.children)if(m.isMesh)m.visible=route&&seeStairs;
      return true;
    }
    const inCourt=v<=-18.42,inStudio=u>2.51&&v> -10.21,inWeights=u< -2.5&&v> -14.42;
    const gymDoors=view.intersectsBox(left)||view.intersectsBox(right);
    const atDance=view.intersectsBox(side),atWeights=view.intersectsBox(training);
    // A sightline through both side doors must clear their nearest
    // opposite jambs. A wide lens alone can see the far door's box
    // through the wall, notably in the dance mirror and trophy views.
    if(dance)dance.group.visible=inStudio||v> -14.42&&atDance&&
      (!inWeights||atWeights&&-v<4.09+.36*(u+2.84));
    if(weights)weights.group.visible=inWeights||v> -14.42&&atWeights&&
      (!inStudio||atDance&&-v>6.11+.36*(u-2.75));
    if(court)court.group.visible=inCourt||v< -7.2&&!inStudio&&!inWeights&&gymDoors;
    const near=x>gym+2.1;
    if(court)for(const m of court.group.children)if(m.material.name==='chairs')trimSeats(m,near);
    if(event&&court.group.visible&&view.intersectsBox(backdrop)){
      event.group.visible=true;
      for(const m of event.group.children)m.visible=m.material.name==='screen'||(m.material.name==='far')!==near;
    }
    const show=inCourt?gymDoors:inStudio?atDance:inWeights?atWeights:true;
    for(const m of hall.group.children)if(m.isMesh)m.visible=show;
    return inCourt||inStudio||inWeights||v< -10.21&&Math.abs(u)>1+(-v-10.21)*.157||
      !view.intersectsBox(opening)||through;
  }
  function restore(){
    if(hall)for(const m of hall.group.children)if(m.isMesh)m.visible=true;
  }
  const west=new Matrix4(),outside=new Frustum();
  function street({x,y:h,z},cam){
    if(cam&&x<front){
      // Keep the portico. The foyer owns its own geometry, independent
      // of these static street batches, plants and parked cars.
      outside.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      outside.planes[4].setComponents(-1,0,0,front+1.1);
      return outside;
    }
    if(!hall||x<front+.21||!inside(x,z))return;
    west.set(0,0,-1,z, 0,1,0,-h, 1,0,0,-x, 0,0,0,1);
    matrix.makePerspective(z-Z-1.06,z-Z+1.06,y+2.55-h,y-.08-h,x-front,2300);
    return outside.setFromProjectionMatrix(matrix.multiply(west));
  }
  function reflect(renderer,cam){
    if(dance?.group.visible&&cam.position.z>Z+2.67&&cam.position.x<X+8.36)
      dance.room.scene.userData.reflect(renderer,S,cam,dance.group,layer);
  }
  return {layer,update,inside,location,cover,pass,arrival,shots,approach,enclosed,reflect,street,restore,
    depth:(_,x)=>x-front,level};
}
