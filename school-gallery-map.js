// Same coordinates as the collision plan, including the step opening and
// all room-specific depths. Keep the door numbers upright while turning.
import {frontX,frontZ,classX,width,depth,doorZ,hallEnd,westEnd,floors,lastFloor,libraryFloor,steps,studioDoors} from './international-plan.js';
import {drawAtrium} from './international-atrium.js';
import {toGallery} from './international-axis.js';
import {drawTrail} from './school-trail-map.js';

const floor='#eadfbd',wall='#344843',entry='#68ebc9',gold='#f9bc57';
const scale=8.25;
// Shade the occupied rows only in the current classroom. Sample once
// at minimap resolution and let the floor release the path with its mesh.
function rows(mask,r){
  if(mask.rows)return mask.rows;
  const path=new Path2D(),left=r.z-doorZ;
  for(let z=.6;z<(r.depth??depth)-.4;z+=.4){
    let start;
    for(let x=.6;x<width;x+=.4){
      if(x<width-.4&&!mask.safe(x-width/2,z))start??=x;
      else if(start){
        path.rect(classX+start-.2,left+z-.2,x-start,.4);
        start=undefined;
      }
    }
  }
  return mask.rows=path;
}
export function galleryMap(g,player,i,guide,wing){
  const {x,z}=toGallery(player.x,player.z),h=player.h+Math.PI/2,rooms=floors[i];
  const lesson=x>classX-.15&&wing?.lessonAt(player.x,i);
  if(lesson&&!guide){
    const line=wing.exitLine(player.x,player.z,i,lesson);
    if(line)guide={line};
  }
  const finish=guide?.goal&&guide.line?.at(-1);
  const target=finish&&toGallery(...finish);
  g.save();
  g.clearRect(0,0,264,264);
  g.beginPath();g.arc(132,132,132,0,Math.PI*2);g.clip();
  g.fillStyle='#233a35';g.fillRect(0,0,264,264);
  g.translate(132,150);g.rotate(-player.h);g.scale(scale,scale);
  const upper=i===libraryFloor,top=i===lastFloor;
  if((!i||upper)&&player.z< -315){
    g.save();g.translate(-player.x,-player.z);drawAtrium(g,scale,upper);g.restore();
  }
  // Only the floor plan uses gallery coordinates. The trail comes from
  // the outdoor map and crosses the threshold in campus coordinates.
  g.save();g.rotate(-Math.PI/2);g.translate(-x,-z);
  const rect=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(x,z,w,d)};
  const a=westEnd(i),b=hallEnd[1];
  rect(frontX,frontZ+a,classX-frontX,b-a,floor);
  if(!i){
    rect(frontX-4,frontZ-1.01,4,2.02,entry);
    rect(frontX+1,frontZ+27.83,12.62,2.27,floor);
    rect(frontX+5.72,frontZ+27.94,4.75,2.04,gold);
    for(let n=1;n<8;n++)rect(frontX+5.72+n*4.75/8,frontZ+27.94,.12,2.04,wall);
    rect(frontX+11.2,frontZ+30.1,2.3,3.25,entry);
  }else if(upper){
    // The library passage meets the west end of the upper balcony.
    rect(classX,frontZ-14.45,9.85,2.46,floor);
    rect(classX+9.47,frontZ-13.99,.83,1.54,entry);
    rect(classX-.38,frontZ-14.04,.76,1.64,entry);
    rect(frontX+2.8,frontZ-28.95,8,14.15,'#9bcbb9');
  }else if(!top){
    const drama=studioDoors[i].id==='drama';
    rect(frontX+.79,frontZ+a-(drama?9.85:10.45),drama?9.6:11.8,drama?9.6:10.2,'#9bcbb9');
  }
  const door=studioDoors[i];
  if(door)rect(door.x-.63,door.z-.63,1.26,1.26,entry);
  const bottom=frontZ+steps.begin,run=steps.end-steps.begin;
  rect(frontX,bottom,steps.edge,run,gold);
  for(let i=0;i<9;i++)rect(frontX,bottom+i*run/9,steps.edge,.19,wall);
  for(const r of rooms){
    const left=r.z-doorZ;
    rect(classX+.16,left,width-.16,r.depth??depth,'#9bcbb9');
    rect(classX-.19,left,.53,r.depth??depth,wall);
    rect(classX-.56,r.z-.77,1.28,1.54,entry);
    // Door threshold and a short path into the room.
    rect(classX+.337,r.z-.75,width*.52,1.5,floor);
    if(r===lesson&&!guide?.goal){
      const mask=wing.lessonFloor(i,r);
      if(mask){g.fillStyle='#54897d';g.fill(rows(mask,r))}
      // The HUD already names this room. Keep its exit line clear.
      continue;
    }
    // Leave a gap between all three digits and the gold end marker,
    // including when the route approaches the door from the south.
    const marked=target&&Math.abs(target.z-r.z)<.1;
    g.save();g.translate(classX+width*(marked?.68:.51),left+(marked?6.15:4.86));
    g.rotate(h);g.scale(1/scale,1/scale);
    g.fillStyle='#132e2a';g.font='bold 27px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(r.no,0,0);g.restore();
  }
  // On intermediate floors the two landings lead in different
  // directions. Keep the arrows upright as the map turns under them.
  for(const up of [false,true]){
    if(up?i===lastFloor:!i)continue;
    g.save();g.translate(frontX+.87,bottom+(up?-1.28:run+1.28));
    g.rotate(h);g.scale(1/scale,1/scale);
    g.fillStyle=wall;g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.fill();
    g.fillStyle=up?gold:entry;g.font='bold 24px sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(up?'↑':'↓',0,0);g.restore();
  }
  // A gold pointer shows which end of the flight to approach, even
  // beyond the edge of the radar. It disappears on the flight itself.
  // Follow the passage to the hall before turning east. A straight
  // bearing to the stairs from the library would cross Room 502.
  const passage=upper&&player.x<292.6&&player.z< -331.48;
  const dx=frontX+.98-x,dz=bottom+(top?run+1:-1)-z;
  if(!guide&&!lesson&&!passage&&Math.hypot(dx,dz)>13&&!(z>=bottom&&z<=bottom+run&&x<frontX+steps.edge)){
    g.save();g.translate(x,z);g.rotate(Math.atan2(dx,-dz));
    g.translate(0,-Math.min(10.8,Math.hypot(dx,dz)));
    g.fillStyle=gold;g.strokeStyle=wall;g.lineWidth=.29;
    g.beginPath();g.moveTo(0,-1.56);g.lineTo(1.46,.94);g.lineTo(0,.45);g.lineTo(-1.46,.94);g.closePath();
    g.fill();g.stroke();g.restore();
  }
  g.restore();
  g.translate(-player.x,-player.z);
  if(guide)drawTrail(g,player,guide,scale);
  else if(passage)drawTrail(g,player,{line:[[291.28,player.z],[291.28,-329.26],[330.1,-329.26]]},scale);
  g.restore();
}
