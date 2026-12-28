// The two narrow western blocks on 绿怡十街. See docs/luyi-ten-west.md.
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';
import {tenthStair} from './luyi-streets.js';
import {digit} from './yihu-one-garden.js';

export function westBay(l,i){
  if(l?.roadIndex!==593||!l.door||l.door.edge!==i||l.frontEdge!==i||l.edges.length!==6||
      Math.abs(l.span-7.2)>.001||l.edges[i].count!==2||l.edges[i].kind!=='front'||
      !l.edges[i].projects.every(Boolean))return;
  const x=tenthStair(l);
  if(x< -40)return {x,side:Math.sign(l.cx-x),e:l.door,base:l.base};
}

const uv=[[0,0],[1,0],[1,1],[0,1]],paneUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const glassTint=[[.047,.087,.076],[.132,.221,.207],[.086,.117,.134],[.194,.228,.189]];
const dark=[.038,.039,.032],rim=[.091,.077,.055];
const face='#e8e7de',lip='#d4d0c2',shadow='#a5a08f';
const numbers=new Map([[-103.6,[39,37]],[-89.2,[35,33]],[-46,[23,21]]]);

export function westDigits({buf},{x,y,z}){
  const labels=numbers.get(x);
  if(!labels)return;
  // Small numerals between the horizontal courses just above each
  // lantern. Only the three pairs legible from the north tiles.
  const panel=buf('metal',x,z);
  for(const [i,label] of labels.entries()){
    const u=x+(i?1:-1)*1.078;
    for(const [j,n] of [Math.floor(label/10),label%10].entries())
      digit(panel,n,(s,h)=>[u+(j-.5)*.077+s*.094,y+2.369+h*.097,z+.066],dark);
  }
}

export function westRooms(W,{x,side,e,base}){
  const {box,buf,fits}=W;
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
  function pane(a,b,y,Y,d,f,service=false){
    const id=wallSeed(tag,593,f*2+Number(service));
    const glass=buf(apartmentGlass(W,id),e.x,e.z);
    const colour=glassTint[id%4];
    const w=b-a,s=w*.245;
    rail(a-.062,b+.062,y-.06,Y+.061,d,dark);
    panel(glass,a,b,y,Y,d+.019,colour,id);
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

  // The shared stair and the two independent threshold positions stay
  // clear. The larger ground-floor light sits beside the existing door.
  const outer=Math.abs(e.x-x)>3;
  pane(outer?1.18:3.146,outer?4.116:6.842,.133,2.418,.037,0);
  wall(1.061,4.358,2.839,9.952,.536,face);
  wall(4.358,7.184,2.877,9.913,.109,face);
  for(let f=1;f<=3;f++){
    const h=3.1*f;
    wall(1.036,4.39,h-.263,.156,.594,lip);
    wall(1.026,4.409,h+.386,.108,.641,shadow);
    wall(1.023,4.417,h+.469,.074,.663,lip);
    pane(1.265,4.154,h+.589,h+2.636,.545,f);
    // The smaller paired windows sit back, with alternating condenser
    // shelves on the adjoining sides of the two rooms.
    wall(4.394,7.188,h+.592,.147,.205,lip);
    pane(4.569,6.946,h+.842,h+2.118,.12,f,true);
    const u=(f+(side>0?1:0))%2?4.991:6.473;
    wall(u-.526,u+.526,h+2.201,.106,.727,shadow);
    const [X,Y,Z]=point(u,h+2.637,.158);
    fits.push([3,X,Y,Z,yaw,1,1,[.799,.807,.781]]);
  }
  wall(1.059,7.173,12.193,.128,.682,shadow);
  wall(1.049,7.182,12.755,.21,.696,face);
  wall(1.04,7.192,13.069,.155,.769,lip);
}

// The left garden of 23 has a dark-framed canopy. A short rail hangs
// under the leading edge, leaving the fork of the path open behind it.
export function westLine({box,buf},g){
  if(g.x!==-46)return;
  const {x,y,z}=g,h=y+2.566,d=z-.269,q=buf('cloth',x,z);
  for(const u of [-3.648,-1.797])
    box('metal',x+u,h,d,.029,.192,.034,'#847668');
  box('metal',x-2.722,h,d,2.137,.033,.039,'#b09d86');
  const colours=[[.503,.477,.482],[.849,.787,.715],[.055,.039,.05],[.336,.033,.033]];
  for(const [j,c] of colours.entries()){
    const u=x-3.661+j*.464,v=u+.435,V=h-.614-(j%3)*.124,t=j/4;
    q.quad([u,V,d],[v,V+.046,d],[v,h,d],[u,h,d],[0,0,1],
      [[t+.004,0],[t+.246,0],[t+.246,1],[t+.004,1]],c);
  }
}
