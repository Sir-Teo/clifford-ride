import {LatheGeometry,Vector2,CircleGeometry} from "./lib/three.module.min.js";

// The one-way return from the fountain reaches the middle of an unsplit
// segment of 青怡路. Insert the missing junction without moving that road.
export function joinKangyiApproach(roads){
  const avenue=roads[85],exit=roads[618];
  if(avenue?.n!=='青怡路'||exit?.one!==1||exit.p.join()!=='-261.5,478.7,-300.6,478.9')return;
  const i=avenue.p.findIndex(([x,z])=>x===-300.5&&z===489);
  if(i<0||avenue.p[i+1]?.join()!=='-300.9,467.9')return;
  const [x,z]=avenue.p[i],[u,v]=avenue.p[i+1],y=exit.p[1][1],t=(y-z)/(v-z);
  const point=[x+(u-x)*t,y];
  avenue.p.splice(i+1,0,point);
  avenue.L.splice(i+1,0,avenue.L[i]+t*(avenue.L[i+1]-avenue.L[i]));
  exit.p[1]=point.slice();
  exit.len=exit.L[1]=Math.hypot(point[0]-exit.p[0][0],y-exit.p[0][1]);
}

// The compact scene omitted the full scene's fountain on road 447.
// Match its 16 collision chords and three bowls, omitting animated spray.
export function compactKangyiBasin({ground,cyl,walls,put,at,water}){
  const x=-247.4,z=483.8,r=8.5,y=ground(x,z);
  const rim=[[r+.23,-.43],[r+.23,.63],[r+.14,.74],[r-.23,.74],[r-.23,.37]];
  put('plain',new LatheGeometry(rim.map(([a,b])=>new Vector2(a,b)),32),at(x,y,z),'#ddd6c8');
  const disk=new CircleGeometry(r-.18,32).rotateX(-Math.PI/2),uv=disk.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r/4,uv.getY(i)*r/4);
  water(disk,x,y+.42,z);
  const edge=i=>[x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)];
  for(let i=0;i<16;i++)walls.push([...edge(i),...edge(i+1)]);
  for(let i=0;i<3;i++){
    const radius=r*(.42-.12*i),h=y+.4+i;
    cyl('plain',x,h,z,.32-.06*i,1.05,'#e3dccd',8);
    cyl('plain',x,h+1,z,radius*.45,.32,'#e9e2d4',16,radius);
  }
}
