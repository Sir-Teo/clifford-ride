// An optional walk in the model. Follow the same narrow openings used
// by the walking tests. No steering or teleporting between waypoints.
import {frontX,frontZ,classX,width,steps,floors,lastFloor,showcaseStops,doorZ,depth} from './international-plan.js';
import {entranceX,entranceZ,toCampus,toGallery} from './international-axis.js';
import {streetStops} from './campus-street.js';

const booth=streetStops.find(s=>s.id==='booth28');
export function trailStart(hash){
  const target=showcaseStops.find(s=>hash==='#walkto/'+s.id);
  if(target)return {...booth,h:Math.PI,target};
}

const hall=frontX+2.26,rail=frontX+.98;
const foot=frontZ+steps.begin-1,top=frontZ+steps.end+1;
const street=[
  [booth.x,booth.z],
  [233.48,-391,'South along Xueyuan Rd','沿学院路向南'],
  [233.4,-355,'Follow the hedge','沿绿篱直走'],
  [233.51,-298.8,'To the zebra crossing','前往斑马线'],
  [247.1,-298.8,'Cross at the zebra','沿斑马线过街'],
  [247.1,-303.23,'To the small gate','走向小门'],
  [258.125,-303.23,'Under the canopy','穿过门廊'],
  [258.125,-307.75,'Left to the plaza','左转前往小广场'],
  [entranceX,-307.75,'Across the plaza','穿过小广场'],
  [entranceX,entranceZ,'Enter the building','走进白色山墙下的正门']
];

// Floor changes happen only at the ends of the stairs. At mid-flight
// the nearest floor has already switched, but the remaining line must
// still point up the same run, away from the lower landing.
export function trailGuide(target,body,wing,lang){
  const {x,z,y,h}=body;
  const local=toGallery(x,z);
  const climbing=wing.onSteps(x,z),floor=climbing?wing.flightAt(x,y):wing.storey(body);
  const room=floors[target.storey].find(r=>String(r.no)===target.id);
  const here=wing.inside(x,z)&&local.x>classX-.15&&wing.lessonAt(x,floor);
  const goal=floor===target.storey&&!climbing;
  if(goal&&here===room&&local.x>classX+.5)return;
  const lesson=here!==room&&here;
  const up=floor<target.storey,zh=lang==='zh';
  const line=[];
  // Keep one campus-space polyline across the street and gallery maps.
  const add=(u,v,en,cn)=>{
    const p=toCampus(u,v);
    line.push([p.x,p.z,en,cn]);
  };
  if(lesson){
    // A wrong classroom is a cul-de-sac. Return via its open door.
    const aisle=classX+width/2;
    add(aisle,lesson.z-doorZ+(lesson.depth??depth)-.5);
    add(aisle,lesson.z,'Find the door','走向教室门');
    add(hall,lesson.z,'Return to the gallery','回到长廊');
  }else if(climbing){
    add(rail,up?foot:top);
  }else if(!floor){
    line.push(...street);
    add(hall,frontZ,'Into the lobby','进入大堂');
  }else if(floor===lastFloor&&local.z<(goal?room.z:foot)){
    // Recover a guided walk after a detour towards the library or lifts.
    line.push([291.28,-341.5],[291.28,-329.26,'Back to the gallery','返回长廊']);
  }else{
    // Use the clear lane beside the handrail on the upper landings.
    add(rail,up||goal?top:foot);
    add(hall,up||goal?top:foot,'Around the rail','绕过扶手');
  }
  if(!lesson){
    if(goal){
      if(line.at(-1)[0]!==toCampus(hall,room.z).x)add(hall,room.z,'Along the gallery','沿长廊走');
      add(toGallery(target.x,target.z).x,room.z,'Through the door','走进教室');
    }else{
      if(!climbing){
        add(hall,up?foot:top,up?'Stairs up':'Stairs down',up?'前往上行楼梯':'前往下行楼梯');
        add(rail,up?foot:top,'Around the rail','绕过扶手');
      }
      const next=floor+(up?2:1);
      add(rail,up?top:foot,(up?'Up to ':'Down to ')+next+'F',(up?'上':'下')+'到'+next+'楼');
    }
  }
  // Project onto the polyline and trim everything behind the player.
  // On a landing the two lanes run only 1.28 m apart, so remove the
  // parallel stair segment from consideration until we reach its end.
  let best=Infinity,n=1,X,Z;
  for(let j=1;j<line.length;j++){
    if(!climbing&&!goal&&!lesson&&j===line.length-1&&Math.abs(local.z-(up?foot:top))>1.1)continue;
    const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    const u=a+t*dx,v=b+t*dz,d=Math.hypot(x-u,z-v);
    if(d<=best){best=d;n=j;X=u;Z=v}
  }
  if(best>30)return;
  const range=j=>Math.hypot(x-line[j][0],z-line[j][1]);
  if(n<line.length-1&&range(n)<.29)n++;
  const path=[[X,Z],...line.slice(n).map(([u,v])=>[u,v])];
  const back=best>(wing.inside(x,z)?3:6);
  const [u,v]=back?path[0]:path[1],distance=Math.hypot(u-x,v-z);
  const bearing=Math.atan2(u-x,z-v)-h;
  const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing*4/Math.PI)%8+8)%8];
  const instruction=back?(zh?'回到路线':'Back to the route'):line[n][zh?3:2];
  const metres=Math.max(1,Math.round(distance))+(zh?' 米':' m');
  return {line:path,goal:goal&&!lesson,text:arrow+' '+target.id+' · '+instruction+' · '+metres};
}
