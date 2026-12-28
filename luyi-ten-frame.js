// Shared frontages on 绿怡十街, in metres from the party wall.
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';
import {tenthStair} from './luyi-streets.js';
import {digit} from './yihu-one-garden.js';

// Each outer room on the last four pairs steps towards the street.
// Walk the two real edges either way from the existing door rather
// than treating the ten-metre central elevation as one long wall.
export function eastBay(l){
  if(l?.roadIndex!==593||l.edges?.length!==6||!l.door||l.span<14.29||l.span>14.41)return;
  const x=tenthStair(l),door=l.door;
  if(!(x>40))return;
  const side=Math.sign(l.cx-x),k=side*Math.sign(door.dx);
  const inner=l.edges.findIndex(e=>e.kind==='front'&&Math.abs(e.length-7)<.01);
  const outer=(inner+2*k+6)%6;
  const a=l.edges[inner],j=l.edges[(inner+k+6)%6],b=l.edges[outer];
  if(!a||b.kind!=='front'||Math.abs(b.length-7.25)>.06||Math.abs(j.length-1.85)>.06||
      a.count!==2||b.count!==2||![inner,outer].includes(door.edge))return;
  const distance=(door.bay+.5-(k<0?2:0))*door.width;
  const edge=(p,X,Z)=>({x:X,z:Z,dx:p.dx,dz:p.dz,nx:-p.dz,nz:p.dx});
  const [X,Z]=[door.x-door.dx*distance,door.z-door.dz*distance];
  const dx=k*(a.dx*a.length+j.dx*j.length),dz=k*(a.dz*a.length+j.dz*j.length);
  const outerDoor=door.edge===outer;
  const e=edge(a,outerDoor?X-dx:X,outerDoor?Z-dz:Z);
  const wing=edge(b,e.x+dx,e.z+dz);
  if(Math.abs(e.x-x)>.052)return;
  // Only extend the two final wings where the matching avenue survey
  // leaves room for their sills and shades beside road 580.
  const keep=x>70&&side>0&&!l.eastEnd;
  return {x,side,e,base:l.base,corner:true,outerDoor,inner,outer,keep,wing,length:b.length};
}

export function tenthBay(l,i){
  const east=eastBay(l);
  if(east)return east.inner===i||east.outer===i&&!east.keep?east:undefined;
  if(l?.roadIndex!==593||!l.door||l.door.edge!==i||l.frontEdge!==i||l.edges.length!==6)return;
  const edge=l.edges[i],x=tenthStair(l);
  if(edge.kind!=='front'||!edge.projects.every(Boolean))return;
  const side=Math.sign(l.cx-x),e=l.door,base=l.base;
  if(x< -40&&Math.abs(l.span-7.2)<.001&&edge.count===2)return {x,side,e,base};
  if(Math.abs(x)<25&&Math.abs(l.span-11.1)<.001&&edge.count===3&&e.bay===1&&
      edge.length>=9.899&&edge.length<=10.002)return {x,side,e,base,gallery:edge.length};
}

const uv=[[0,0],[1,0],[1,1],[0,1]],paneUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const glassTint=[[.047,.087,.076],[.132,.221,.207],[.086,.117,.134],[.194,.228,.189]];
const dark=[.038,.039,.032],rim=[.091,.077,.055];
const numbers=new Map([[-103.6,[39,37]],[-89.2,[35,33]],[-46,[23,21]],
  [-23.6,[null,17]],[-1.4,[15,13]],[20.8,[11,9]],[79.4,[3]]]);

export function tenthDigits({buf},{x,y,z}){
  const labels=numbers.get(x);
  if(!labels)return;
  // Small numerals between the horizontal courses just above each
  // lantern. Omit obscured numbers, including those beside 17 and 3.
  const panel=buf('metal',x,z);
  for(const [i,label] of labels.entries()){
    if(!label)continue;
    const u=x+(i?1:-1)*1.078;
    const digits=String(label);
    for(const [j,n] of Array.from(digits,Number).entries())
      digit(panel,n,(s,h)=>[u+(j-(digits.length-1)/2)*.077+s*.094,y+2.369+h*.097,z+.066],dark);
  }
}

export function tenthFrame(W,{x,side,e,base}){
  const {box,buf}=W;
  // u increases from the party line to the next service recess. Work
  // in the original wall plane, including the 10 cm step along sloping edges.
  const k=side*Math.sign(e.dx),start=(x-e.x)/e.dx;
  const point=(u,h,d)=>{
    const a=start+k*u;
    return [e.x+e.dx*a+e.nx*d,base+h,e.z+e.dz*a+e.nz*d];
  };
  const n=[e.nx,0,e.nz],yaw=Math.atan2(-e.dz,e.dx);
  const tag=Math.round(-10*x)*2+(side>0?1:0),m=buf('metal',e.x,e.z);
  const wall=(l,r,h,H,d,tint)=>box('plain',...point((l+r)/2,h,d/2),r-l,H,d,tint,yaw);
  const panel=(B,l,r,h,H,d,c,id)=>{
    const a=k<0?r:l,b=k<0?l:r;
    B.quad(point(a,h,d),point(b,h,d),point(b,H,d),point(a,H,d),n,
      id===undefined?uv:paneUV,c,id,id===undefined?undefined:[.69,.78,1,.93]);
  };
  const rail=(...args)=>panel(m,...args);
  function light(a,b,y,Y,d,index){
    const id=wallSeed(tag,593,index);
    const glass=buf(apartmentGlass(W,id),e.x,e.z);
    const colour=glassTint[id%4];
    rail(a-.062,b+.062,y-.06,Y+.061,d,dark);
    panel(glass,a,b,y,Y,d+.019,colour,id);
    return id;
  }
  function pane(a,b,y,Y,d,f,service=false){
    const w=b-a,s=w*.245;
    const id=light(a,b,y,Y,d,f*2+Number(service));
    // Slim casements either side of the undivided middle light.
    for(const u of [a+s,b-s])rail(u-.029,u+.029,y,Y,d+.039,rim);
    if(f){
      const v=y+(Y-y)*(service?.52:.405);
      for(const u of [a,b-s])rail(u,u+s,v,v+.057,d+.036,dark);
    }
    // Curtains across the broad centre light behind the narrow vents.
    if(!service&&(id%5===1||x===-46&&f===1||x===-59.7&&f===1)){
      const c=id%2?[.074,.135,.111]:[.113,.163,.144];
      for(let j=0;j<8;j++){
        const u=a+s+(w-2*s)*(j+.5)/8;
        rail(u-.023,u+.023,y+.016,Y-.021,d+.024,c);
      }
    }
    // Some ground-floor patios have a close iron grille across the glass.
    if(!f&&[-74.1,-45.3,-46].includes(x))
      for(let i=1;i<16;i++)rail(a+w*i/16-.012,a+w*i/16+.012,y,Y,d+.059,dark);
  }

  return {k,point,n,yaw,wall,panel,rail,pane,light};
}
