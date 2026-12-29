import {roadCell} from './road-surface.js';

// The northern end of 学院路 in Baidu's 2022 panoramas. See docs/school-garage.md.
// Distances run south from 鸿福路. Positive lateral offsets point west.
export function xueyuanSite(r){
  return r?.n==='学院路'&&r.w===11&&!r.one&&r.p[0][0]===240.4&&
    r.p[0][1]===-590.3&&r.p[1]?.[0]===240&&r.p[1][1]===-395.8;
}
const first=16.5,last=46.5,spacing=5;
export function approachLaneX(x,z,h){
  const d=z+590.3,centre=240.4-.4*d/194.5;
  return d>=first-1&&d<=last+1&&Math.abs(x-centre)<1?
    centre+(Math.cos(h)<0?-2.2:2.2):x;
}

const uv=[[0,0],[0,.2],[.2,.2],[.2,0]];
// Share the grade under the paint, the cones and the portable sign.
export function approachSurface({at,ground},r,y,compact){
  const [x,z,tx,tz]=at(r,0);
  const axis=(d,v)=>[x+tx*d-tz*v,z+tz*d+tx*v];
  const cells=new Map();
  return (d,v,h)=>{
    const mid=3*Math.floor(d/3)+1.5;
    if(!cells.has(mid))cells.set(mid,roadCell((u,v)=>axis(mid+u,v),r.w,(a,b)=>ground(a,b)+y,compact));
    return cells.get(mid)(d-mid,v,h);
  };
}

export function schoolApproach({at,ground,lin,buf,walls},r,y,compact){
  const [x,z,tx,tz]=at(r,0);
  const axis=(d,v=0)=>[x+tx*d-tz*v,z+tz*d+tx*v];
  const batch=buf('kerb',x,z),rubber=lin('#24262a'),silver=lin('#efeee3');
  const yellow=lin('#ffc031'),blue=lin('#255181'),up=[0,1,0];
  const road=approachSurface({at,ground},r,y,compact);
  // Both line strips lie in the central mesh column. Split each along
  // the pavement diagonal. At the north bend a single quad would sink
  // almost 25 mm below the middle of the compact road surface.
  const span=r.w/(compact?1:Math.ceil(r.w/2.6));
  for(let d=15;d<48;d+=3)for(const side of [-1,1]){
    const l=.16*side-.065,b=l+.13;
    const tint=yellow.map(c=>c*(.93+.055*Math.cos(d*1.7+side)));
    const diagonal=v=>road(d+1.5+3*v/span,v,.008);
    const a=diagonal(l),c=diagonal(b);
    batch.quad(road(d,l,.008),road(d,b,.008),c,a,up,uv,tint);
    batch.quad(a,c,road(d+3,b,.008),road(d+3,l,.008),up,uv,tint);
  }

  // The close view shows square pyramids, with the reflective tape
  // running diagonally around the faces. Alternate its slope at each seam.
  const sides=4;
  const ring=(p,radius,h,i)=>{
    const a=2*Math.PI*i/sides+Math.PI/4;
    return [p[0]+radius*Math.cos(a),p[1]+h,p[2]+radius*Math.sin(a)];
  };
  for(let d=first;d<=last;d+=spacing){
    const p=road(d,0,0);
    const foot=(h,i)=>ring(p,.277,h,i);
    batch.quad(...[3,2,1,0].map(i=>foot(.055,i)),up,uv,rubber);
    for(let i=0;i<4;i++){
      const a=(i+1)*Math.PI/2;
      batch.quad(foot(-.01,i),foot(.055,i),foot(.055,i+1),foot(-.01,i+1),
        [Math.cos(a),0,Math.sin(a)],uv,rubber);
    }
    const levels=[.055,.16,.23,.31,.38,.46,.53,.62];
    for(let i=0;i<sides;i++){
      const a=2*Math.PI*(i+.5)/sides+Math.PI/4;
      const edge=(h,j)=>{
        const level=h===levels[0]||h===levels.at(-1)?h:h+(j%2?.036:-.036);
        return ring(p,.207-.244*level,level,j);
      };
      for(let k=1;k<levels.length;k++){
        const l=levels[k-1],h=levels[k];
        batch.quad(edge(l,i),edge(h,i),edge(h,i+1),edge(l,i+1),
          [.985*Math.cos(a),.17,.985*Math.sin(a)],uv,k%2?(k===7?rubber:blue):silver);
      }
    }
    // Blunt rubber top above the last diagonal. Close the open ends
    // visible to a pedestrian looking down from close to the cord.
    batch.quad(...[3,2,1,0].map(i=>ring(p,.207-.244*.62,.62,i)),up,uv,rubber);
    if(d===last)break;
    // The kerb material is double-sided, so one ribbon shows the cord from both lanes.
    // A slack cord joins each pair. The collision line ends with the last
    // cone, leaving the garage turning area and crossing open.
    walls.push([...axis(d),...axis(d+spacing)]);
    const steps=compact?6:12;
    const cord=(i,h)=>{
      const t=i/steps;
      return road(d+spacing*t,0,.565-.86*t*(1-t)+h);
    };
    for(let i=0;i<steps;i++){
      const a=cord(i,0),b=cord(i+1,0),c=cord(i+1,.021),e=cord(i,.021);
      batch.quad(a,e,c,b,[tz,0,-tx],uv,i%2?blue:silver);
    }
  }
}
