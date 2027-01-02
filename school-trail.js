// An optional walk in the model. Follow the same narrow openings used
// by the walking tests. No steering or teleporting between waypoints.
import {frontX,frontZ,classX,steps,floors,libraryFloor,showcaseStops} from './international-plan.js';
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
  const inside=wing.inside(x,z);
  const here=inside&&local.x>classX-.15&&wing.lessonAt(x,floor);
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
    const path=wing.exitLine(x,z,floor,lesson);
    if(!path)return;
    const [u,v]=path[1];
    const instruction=path.length===2?(zh?'回到长廊':'Return to the gallery'):(zh?'走向教室门':'Find the door');
    return {line:path,goal:false,text:cue(u,v,instruction)};
  }
  // Keep the current aisle until the jamb or rail is behind us. A
  // nearest-point projection can otherwise pick the far side of a wall.
  // The two marked approaches around the east side of the building.
  const court=x>=334.6&&x<=396.2&&Math.abs(z+339.35)<.78;
  const corner=Math.abs(x-336.96)<.45&&z>=-339.35&&z<=-318.75;
  // The wide gate and the wicket share the same canopy, but a pier
  // and the booth separate them. Stay on the entry lane until clear.
  const wide=x>=239.4&&x<258.125&&Math.abs(z+307.75)<.85;
  const eastWalk=Math.abs(x-334)<.5&&z> -307.25&&z<=-290.5;
  const plaza=!corner&&x>=281&&x<=336.96&&Math.abs(x-entranceX)>.45&&
    (z>=-323.45&&z< -308.2||x>entranceX&&z>=-308.2&&z<=-307.25||eastWalk);
  const direct=inside||court||corner||plaza||wide;
  const end=up?foot:top;
  const atDoor=direct&&goal&&Math.abs(local.z-room.z)<.19&&local.x>=hall-.18;
  const entering=direct&&!goal&&Math.abs(local.x-rail)<.2&&
    (up?local.z>=foot-.19&&local.z<foot+1:local.z<=top+.19&&local.z>top-1);
  const atRail=direct&&!goal&&Math.abs(local.z-end)<.19&&local.x<=hall+.18;
  const offLane=Math.abs(local.x-hall)>.18;
  if(!direct){
    line.push(...street);
    add(hall,frontZ,'Into the lobby','进入大堂');
  }else if(wide||plaza){
    if(wide)line.push([258.125,-307.75,'Through Gate 5','穿过5号门']);
    if(eastWalk)line.push([334,-307.75,'To the plaza','前往小广场']);
    // Approach the central steps from in front of the two rows of pots.
    const lane=z< -321?-323:z< -313?-319.2:-307.75;
    line.push([entranceX,lane,'Across the plaza','穿过小广场'],street.at(-1).slice());
    add(hall,frontZ,'Into the lobby','进入大堂');
  }else if(!climbing&&!atDoor&&!atRail&&!entering){
    if(corner||!floor&&x>332.33&&offLane){
      // Turn inside the east doorway before climbing the short flight.
      if(corner&&!court)line.push([336.96,-339.35,'Court walk','篮球场步道']);
      if(corner||z< -338.38&&x>333.9)line.push([333.43,-339.35,'East stairs','东梯']);
      line.push([333.43,-329.26,'Back to the gallery','返回长廊']);
    }else if(x>331&&offLane){
      // Step out of the recess at the end wall before crossing the landing.
      add(local.x,top,'Clear the corner','绕过墙角');
      add(hall,top,'Around the rail','绕过扶手');
    }else if(floor===libraryFloor&&x<292.6&&z< -331.48){
      line.push([291.28,-329.26,'Back to the gallery','返回长廊']);
    }else{
      const west=local.z<frontZ+(steps.begin+steps.end)/2;
      const turn=west?foot:top;
      if(local.x<frontX+2.04&&Math.abs(local.z-turn)<1.1){
        if(Math.abs(local.z-turn)>.19)add(rail,turn,'Clear the rail','绕过扶手');
        add(hall,turn,'Around the rail','绕过扶手');
      }else if(offLane){
        if(!floor&&Math.abs(x-entranceX)<.68&&z>entranceZ-1.9)
          add(hall,frontZ,'Into the lobby','进入大堂');
        else add(hall,local.z,'Back to the gallery','返回长廊');
      }
    }
  }
  if(goal){
    if(!atDoor&&line.at(-1)?.[0]!==toCampus(hall,room.z).x)add(hall,room.z,'Along the gallery','沿长廊走');
    add(toGallery(target.x,target.z).x,room.z,'Through the door','走进教室');
  }else{
    if(!climbing&&!entering){
      if(!atRail)add(hall,end,up?'Stairs up':'Stairs down',up?'前往上行楼梯':'前往下行楼梯');
      add(rail,end,'Around the rail','绕过扶手');
    }
    const next=floor+(up?2:1);
    add(rail,up?top:foot,(up?'Up to ':'Down to ')+next+'F',(up?'上':'下')+'到'+next+'楼');
  }
  if(direct){
    // These points belong only to this update. Reuse their coordinate
    // pairs for the minimap rather than copying the whole route.
    let j=0;
    while(j<line.length-1&&Math.hypot(x-line[j][0],z-line[j][1])<.19)j++;
    const [u,v,en,cn]=line[j];
    line.splice(0,j,[x,z]);
    for(let k=1;k<line.length;k++)line[k].length=2;
    return {line,goal,text:cue(u,v,zh?cn:en)};
  }
  // Only the street approach needs projection onto the route.
  let best=Infinity,n=1,X,Z;
  for(let j=1;j<=street.length;j++){
    const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    const u=a+t*dx,v=b+t*dz,d=Math.hypot(x-u,z-v);
    if(d<=best){best=d;n=j;X=u;Z=v}
  }
  if(best>30)return;
  const range=j=>Math.hypot(x-line[j][0],z-line[j][1]);
  if(n<line.length-1&&range(n)<.29)n++;
  const path=[[X,Z],...line.slice(n).map(([u,v])=>[u,v])];
  const back=best>6;
  const [u,v]=back?path[0]:path[1];
  const instruction=back?(zh?'回到路线':'Back to the route'):line[n][zh?3:2];
  return {line:path,goal,text:cue(u,v,instruction)};

  function cue(u,v,instruction){
    const bearing=Math.atan2(u-x,z-v)-h;
    const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing*4/Math.PI)%8+8)%8];
    const metres=Math.max(1,Math.round(Math.hypot(u-x,v-z)))+(zh?' 米':' m');
    return arrow+' '+target.id+' · '+instruction+' · '+metres;
  }
}
