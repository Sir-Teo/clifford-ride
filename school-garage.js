// Clifford School's northern athletics deck. See docs/school-garage.md.
// Both the pitch decal and the street frontage share this absolute datum.
import {MeshStandardMaterial} from './lib/three.module.min.js';

export const schoolDeckHeight=ground=>ground(240.3,-530)+.15+4.7;
export const blocksSchoolGarage=({x,z,k})=>k<3&&(
  x>=250.9&&x<=356.2&&z>=-580.5&&z<=-403.5||
  x>=245.8&&x<=251&&z>=-558.5&&z<=-535.5);

function laneSigns({cv,tx,mats,night}){
  if(mats.schoolParking)return;
  const [c,g]=cv(1024,256);
  g.fillStyle='#131811';g.fillRect(0,0,1024,256);
  for(const [k,name,label,arrow] of [[0,'出口','EXIT','↓'],[1,'入口','ENTRY','↑']]){
    const y=k*128;
    g.strokeStyle='#f8bc29';g.lineWidth=4;g.strokeRect(4,y+4,1016,120);
    g.fillStyle='#ffcb43';g.textBaseline='middle';g.textAlign='center';
    g.font='bold 92px sans-serif';g.fillText(arrow,93,y+60);
    g.font='bold 83px "Noto Sans CJK SC",sans-serif';g.fillText(name,355,y+62);
    g.font='bold 69px sans-serif';g.fillText(label,655,y+64);
    g.font='bold 92px sans-serif';g.fillText(arrow,931,y+60);
  }
  const map=tx(c);
  const panel=mats.schoolParking=new MeshStandardMaterial({map,emissiveMap:map,
    emissive:0xffffff,emissiveIntensity:.05,roughness:.48});
  night.push([panel,1.4]);
}

export function schoolGarage(env){
  const {box,buf,ground,lin,walls}=env,deck=schoolDeckHeight(ground);
  const white='#efede8',ash='#acb2b5',slate='#525c62',dark='#242b2e',black='#11171b';
  const block=(x0,x1,z0,z1,y,Y,c,m='plain')=>box(m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,Y-y,z1-z0,c);
  const wall=(x,z,u,v)=>walls.push([x,z,u,v]);
  const west=(m,x,z,Z,y,Y,c,uv=[[0,0],[1,0],[1,1],[0,1]])=>
    buf(m,x,z).quad([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],[-1,0,0],uv,c);
  const low=deck-6,ceiling=deck-.47;
  // Solid retaining walls support the pitch. The recessed driveway stops
  // at the back of the visible ramp and never opens into the terrain mesh.
  block(258.5,355.8,-580,-404,low,deck-.35,slate);
  block(251.3,258.5,-580,-558,low,ceiling,slate);
  block(251.3,258.5,-536,-404,low,ceiling,slate);
  block(251.05,356,-580.15,-403.85,ceiling,deck-.28,white,'white');
  block(251.2,355.9,-580,-404,deck-.28,deck-.035,'#a49d91','pave');
  wall(251.3,-580,355.8,-580);wall(355.8,-580,355.8,-404);
  wall(355.8,-404,251.3,-404);wall(251.3,-404,251.3,-536);
  wall(251.3,-536,254.3,-536);wall(254.3,-536,254.3,-558);
  wall(254.3,-558,251.3,-558);wall(251.3,-558,251.3,-580);

  // Pale tiled bays and horizontal ventilation blades along the field.
  for(const [a,b,count] of [[-580,-558,3],[-536,-404,20]]){
    const w=(b-a)/count;
    for(let i=0;i<count;i++){
      const z=a+i*w,Z=z+w;
      block(251.03,251.33,z+.02,Z-.02,low,ceiling-.07,'#cbc9bd');
      block(250.98,251.04,z+.2,Z-.2,ceiling-2.03,ceiling-.76,black,'metal');
      for(let j=0;j<8;j++){
        const h=ceiling-1.98+j*.158;
        block(250.89,251,z+.225,Z-.225,h,h+.046,slate,'metal');
      }
      for(let j=1;j<=3;j++){
        const u=z+j*w/4;
        block(250.88,250.99,u-.026,u+.026,ceiling-2.05,ceiling-.74,dark,'metal');
      }
      block(250.83,251.32,z-.12,z+.12,low,ceiling,white);
      block(250.8,251.04,z+.12,Z-.12,ceiling-2.18,ceiling-2.035,'#bab9af');
    }
  }

  // Dark aluminium cladding, pale soffit, square piers and canopy ribs.
  block(248.4,251.1,-558,-536,ceiling,deck-.24,white,'white');
  block(248.28,251.3,-558.2,-535.8,deck-.24,deck-.08,ash,'metal');
  block(248.19,248.4,-558.2,-535.8,deck-.76,deck-.1,dark,'metal');
  for(let i=0;i<16;i++){
    const z=-558.2+i*1.4;
    block(248.15,248.22,z+.016,z+1.384,deck-.732,deck-.12,ash,'metal');
    block(248.2,251.06,z,z+.105,deck-.08,deck+.046,white,'metal');
  }
  for(const z of [-557.62,-547,-536.38]){
    for(const x of [249.52,253.6]){
      box('metal',x,low,z,.58,ceiling-low,.68,slate);
      box('metal',x-.296,low,z,.024,ceiling-low-.025,.61,'#707980');
      box('white',x,ceiling-.18,z,.8,.18,.94,white);
      wall(x-.3,z-.34,x-.3,z+.34);
    }
    block(249.51,258.5,z-.24,z+.24,low,deck-2.8,slate);
    block(249.49,258.5,z-.26,z+.26,deck-2.8,deck-2.71,'#e4bf54','white');
  }
  laneSigns(env);
  for(const [i,z] of [-552.3,-541.7].entries()){
    const v=i?.015:.515;
    block(248.21,248.48,z-2.4,z+2.4,deck-1.31,deck-.73,black,'metal');
    west('schoolParking',248.19,z-2.38,z+2.38,deck-1.3,deck-.74,[1,1,1],
      [[.005,v],[.995,v],[.995,v+.47],[.005,v+.47]]);
    west('white',258.47,z-4.98,z+4.98,low,ceiling,lin('#10141a'));
    for(const x of [250.1,253.5,256.4])
      block(x-.047,x+.047,z-2,z+2,ceiling-.072,ceiling,'#f8f5db','white');
    // Barrier arms and ticket readers. The exit and entry arrows face the road.
    const stop=254.25;
    box('metal',stop,deck-3.68,z-3.76,.54,1.48,.52,'#b8b8b2');
    box('white',stop-.28,deck-2.58,z-3.76,.038,.22,.36,black);
    box('white',stop,deck-2.52,z-.03,.082,.121,7.21,white);
    for(let j=0;j<10;j++)box('white',stop-.05,deck-2.52,z-3.21+j*.712,.025,.121,.31,'#ce4733');
  }

  // Conform to the rising verge, crest just inside the canopy, then slope
  // gently down to the screened opening. The below-grade storeys are hidden.
  const rampY=(x,z)=>Math.max(ground(x,z)+.064,
    x<246.5?ground(x,z)+.18+(x-245.85)*.19:
    x<251?ground(x,z)+.304:deck-3.31+.058*Math.min(x-251,3)-.06*Math.max(0,x-254));
  for(let i=0;i<28;i++){
    const x=245.85+i*.45,X=x+.45;
    for(let j=0;j<10;j++){
      const z=-557.9+2.18*j,Z=z+2.18;
      const p=[[x,z],[x,Z],[X,Z],[X,z]];
      buf('lane',x,z).quad(...p.map(([u,v])=>[u,rampY(u,v),v]),[0,1,0],
        p.map(([u,v])=>[u*.32,v*.32]),lin(i<10?'#cecbc4':i<20?'#918e88':'#555a5c'));
    }
  }

  // Continuous safety rails at the perimeter of the raised field.
  for(const x of [251.57,355.57]){
    for(let j=0;j<=64;j++)box('metal',x,deck-.05,-579.6+j*2.7375,.064,1.31,.064,dark);
    for(const y of [.24,.72,1.24])box('metal',x,deck+y,-492,.071,.067,175.2,slate);
  }
  for(const z of [-579.6,-404.4]){
    for(let j=1;j<40;j++)box('metal',251.57+j*2.6,deck-.05,z,.064,1.31,.064,dark);
    for(const y of [.24,.72,1.24])box('metal',303.57,deck+y,z,104,.067,.071,slate);
  }
}
