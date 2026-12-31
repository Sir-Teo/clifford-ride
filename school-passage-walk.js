// The long library faces west. The small teaching room and clinic fit
// across the passage. Each keeps its original floor mask and photo axes.
import {Box3,Frustum,Group,Matrix4,Vector3} from './lib/three.module.min.js';
import {passageRooms,passageX as X,passageZ as Z,passageWidth,sill,fairZ} from './school-passage.js';
import {names,doorstep} from './school-entries.js';
import {landings} from './school-landings.js';
import {makeSchoolRoom} from './school-room.js';
import {makeLibrary,libraryViews} from './school-library.js';
import {makeMusic,musicViews} from './school-music.js';
import {courtWalk} from './school-yard-walk.js';
import {makeClinic,clinicViews} from './school-clinic.js';

export const passageLayer=4;
const spaces={
  library:[makeLibrary,libraryViews,0,-6,7.51,12,0,14],
  music:[makeMusic,musicViews,180,-4.125,1.46,8.25,0,7.61],
  clinic:[makeClinic,clinicViews,90,1.41,5.4,5.4,-2.7,2.7]
};
export function passageWalk(S,y,compact,base=y-.27){
  const box=(x,z,a,b)=>new Box3(new Vector3(x-a,y,z-b),new Vector3(x+a,y+2.48,z+b));
  const branches={},view=new Frustum(),matrix=new Matrix4();
  const rooms=passageRooms.filter(d=>spaces[d.id]).map(outer=>{
    const {id,z}=outer,[draw,views,deg,u,v,depth,lo,hi]=spaces[id];
    const angle=deg*Math.PI/180,s=Math.round(Math.sin(angle)),c=Math.round(Math.cos(angle));
    const side=Math.sign(outer.x-X),x=X+side*sill,gap=passageWidth[id];
    const world=(a,b)=>[x+c*(a-u)+s*(b-v),z+c*(b-v)-s*(a-u)];
    const local=(a,b)=>[u+c*(a-x)-s*(b-z),v+s*(a-x)+c*(b-z)];
    const [ox,oz]=world(0,0),mid=s?u:v;
    function contains(a,b){
      const d=(a-x)*side,t=mid+side*(b-z);
      return d>=0&&d<=depth&&t>=lo&&t<=hi||d<0&&d>=2.34-sill&&Math.abs(b-z)<gap;
    }
    branches[id]=views.map(([a,h,b,bearing,...rest])=>{
      const [wx,wz]=world(a,b);
      return [wx,y+h,wz,bearing-deg,...rest];
    });
    const body={y:0},exit={x:u-.42*Math.abs(c),z:v+.42*s};
    const place={id,outer,body,exit,doors:[],labels:names(id)};
    return {id,x,z,ox,oz,side,angle,c,s,world,local,draw,contains,gap,place,
      opening:box(x-side*.16,z,.18,gap)};
  });
  const courts=courtWalk(y,base,prepare,release,branches);
  const at=(x,z)=>rooms.find(d=>d.contains(x,z));
  const inside=(x,z)=>z<Z?z>=-125.1&&x>299.36&&x<309.11:
    z< -95.4&&(Math.abs(x-X)<2.34||!!at(x,z))||!!courts.at(x,z);
  function location(p){
    const r=at(p.x,p.z);
    if(!r)return courts.location(p);
    const b=r.place.body;
    [b.x,b.z]=r.local(p.x,p.z);
    b.h=p.h+r.angle;
    b.dx=r.c*p.dx-r.s*p.dz;b.dz=r.s*p.dx+r.c*p.dz;
    return r.place;
  }
  function arrival(_,turn,id){
    const r=rooms.find(d=>d.id===id);
    if(!r)return courts.arrival(id);
    const [a,b,h]=landings[id],p=doorstep({x:a,z:b,h:h*Math.PI/180},-1.16);
    const [x,z]=r.world(p.x,p.z);
    return {x,y,z,h:p.h-r.angle,dx:0,dz:0};
  }
  let sky,wet,resident=0;
  function prepare(r){
    if(!r.model){
      resident++;
      r.model=makeSchoolRoom(r.draw,compact,r.levels);
      const g=r.group=new Group();
      g.name=r.name||r.place.labels.slice(0,2).join(' · ');
      g.position.set(r.ox,r.height??y,r.oz);g.rotation.y=r.angle;
      g.add(...r.model.scene.children.filter(o=>o.isMesh));
      g.traverse(m=>m.layers.set(passageLayer));
      S.add(g);
    }
    r.model.setSky(sky,wet,r.id==='garden'||r.id==='atrium');
  }
  function release(r){
    if(!r.model)return;
    resident--;S.remove(r.group);r.group.clear();r.model.dispose();
    r.group=r.model=null;
  }
  function update(x,z,time,rain,eye=y+1.62){
    sky=time;wet=rain;
    courts.update(x,z,eye);
    // Give both ends of the passage a camera-length buffer. Once the
    // walker returns to the classroom, only a diagonal through the
    // doorway needs any of the three furnished rooms to stay resident.
    const away=z<Z-2.4||z> -93;
    const walk=!away&&eye<y+6&&z< -95.4&&x<324&&inside(x,z);
    if(!resident&&!walk)return;
    for(const r of rooms){
      const d=Math.abs(z-r.z),u=(x-X)*r.side,here=r.contains(x,z);
      if(!walk&&(eye>y+9||z< -127||away&&!r.seen||z> -40||Math.abs(x-X)>15)){
        release(r);
      }else if(r.model||walk&&(here||d<2.6&&u>-.44&&u<=2.34))prepare(r);
    }
  }
  function pass(x,z,eye,feet){
    if(z> -104){
      const ok=courts.pass(x,z,eye,feet);
      if(ok!=null)return ok;
    }
    const camera=eye!=null,u=Math.abs(x-X);
    if(z<Z||z>=-95.4||u<1.12)return;
    if(x>X+1.19&&x<X+2.5&&Math.abs(z-fairZ)<1.59&&!camera)return false;
    for(const r of rooms){
      const t=(x-r.x)*r.side,a=Math.abs(z-r.z);
      if(t>-.92&&t<.43&&a<r.gap+.12)
        return !!r.model&&a<r.gap-(camera?.16:.31)&&(!camera||eye<y+2.31&&eye>y+.09);
      if(r.contains(x,z)){
        if(!r.model||camera&&(eye>y+(r.id==='library'?5.18:3.1)||eye<y+.1))return false;
        return r.model.floors[0].safe(...r.local(x,z),camera);
      }
    }
  }
  const ends=[box(X,Z,.73,.16),box(X,-95.48,.82,.16)];
  // A room camera can see an end of the passage only through the
  // nearby doorway. Project the end opening onto its nearer jamb.
  function endVisible(i,here,x,z){
    if(!view.intersectsBox(ends[i]))return false;
    if(!here)return true;
    const t=Math.max(0,(x-here.x)*here.side);
    const shift=Math.abs((i?-95.48:Z)-z)*t;
    const d=Math.abs(x-X),s=Math.sign((i?-95.48:Z)-z);
    return s*(z-here.z)+shift/(d+.84)<here.gap+.08&&
      s*(z-here.z)+shift/(d-.84)>-here.gap-.08;
  }
  const frontDoor=box(X,-125.1,.75,.2),outside=new Frustum(),axes=new Matrix4();
  let classroom,hall,side;
  // Only the patch of estate framed by the open doorway can be seen.
  // Reuse the outdoor renderer’s existing cell and tree visibility tests.
  function street({x,y:h,z}){
    if(!side)return;
    const near=side>0?-95.8-z:z+124.77;
    if(near<.86)return;
    const a=(x-X)*side;
    axes.set(-side,0,0,x*side, 0,1,0,-h, 0,0,-side,z*side, 0,0,0,1);
    matrix.makePerspective(a-1,a+1,y+2.68-h,y-.21-h,near,2300);
    return outside.setFromProjectionMatrix(matrix.multiply(axes));
  }
  function connect(group,passage){
    classroom=group;hall=passage;
  }
  function restore(){
    if(!hall)return;
    for(const mesh of classroom.children)if(mesh.isMesh)mesh.visible=true;
    hall.visible=true;
  }
  function enclosed(cam){
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const {x,z}=cam.position,here=at(x,z);
    const inClass=z<Z,court=courts.at(x,z),h=cam.position.y;
    const corridor=court?courts.hallView(view,x,z,h,court):inClass?view.intersectsBox(ends[0]):!here||view.intersectsBox(here.opening);
    const lesson=inClass||corridor&&(!court||Math.abs(x-X)<1.6)&&endVisible(0,here,x,z);
    if(hall){
      hall.visible=corridor;
      for(const mesh of classroom.children)if(mesh.isMesh)mesh.visible=lesson;
    }
    // Both door leaves are folded against the wall. At an oblique
    // angle the nearer jamb can still hide the entire opposite room.
    for(const r of rooms){
      let show=r===here;
      if(!show&&corridor&&(!here||here.side!==r.side)&&view.intersectsBox(r.opening)){
        const d=(r.x-x)*r.side;
        show=d>0&&Math.abs(r.z-z)*.316<(d*2-.316)*r.gap;
        if(show&&(court||inClass)){
          // Sight lines from the far end also have to clear the
          // courtyard or classroom opening at the end of the passage.
          const end=inClass?Z:-95.4;
          const dz=r.z-z;
          if(Math.abs(dz)>r.gap+.1){
            const u=(end-z)/dz;
            show=u>=-.06&&Math.abs(x+u*(r.x-x)-X)<.83+Math.abs(d*u*r.gap)/(Math.abs(dz)-r.gap);
          }
        }
        if(show&&here){
          const t=(here.x-x)/(r.x-x);
          show=Math.abs(z+t*(r.z-z)-here.z)<=here.gap+t*r.gap;
        }
      }
      // A gap between the piers can still frame an open classroom.
      r.seen=!!show&&(inClass||!!court);
      if(show)prepare(r);
      if(r.group)r.group.visible=show;
    }
    // To see the lawn the ray must pass through both classroom doors.
    const front=!court&&lesson&&view.intersectsBox(frontDoor)&&(inClass||!here&&Math.abs(x-X)*9.6<(z-Z)*1.42+6.8);
    const yard=!court&&corridor&&endVisible(1,here,x,z)&&(!inClass||Math.abs(x-X)*20.1<(Z-z)*1.53+14.68);
    courts.visible(view,x,z,h,court,corridor,yard);
    side=front?-1:0;
    return !front;
  }
  return {inYard:courts.inYard,inside,pass,update,location,arrival,branches,enclosed,street,level:courts.level,layer:passageLayer,
    cover:(x,z)=>inside(x,z)?Math.min(1,z+125.1):0,
    depth:z=>z+125.1,connect,restore};
}
