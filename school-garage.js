// Clifford School's northern athletics deck. See docs/school-garage.md.
// Both the pitch decal and the street frontage share this absolute datum.
import {canopyEnds} from './canopy-ends.js';
import {MeshStandardMaterial} from './lib/three.module.min.js';

export const schoolDeckHeight=ground=>ground(240.3,-530)+.15+4.7;
// Approximate centre spacing from the two public Baidu access markers.
// North to south. The northern opening serves outbound traffic only.
export const garageOpenings=[[-541,-529],[-442,-420]];
const bays=[[-580,-541,6],[-529,-442,13],[-420,-404,2]];
export const blocksSchoolGarage=({x,z,k})=>k<3&&(
  x>=250.9&&x<=356.2&&z>=-580.5&&z<=-403.5||
  x>=245.8&&x<=251&&garageOpenings.some(([a,b])=>z>=a-.5&&z<=b+.5));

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
  for(const [a,b] of bays)block(251.3,258.5,a,b,low,ceiling,slate);
  block(251.05,356,-580.15,-403.85,ceiling,deck-.28,white,'white');
  block(251.2,355.9,-580,-404,deck-.28,deck-.035,'#a49d91','pave');
  wall(251.3,-580,355.8,-580);wall(355.8,-580,355.8,-404);
  wall(355.8,-404,251.3,-404);
  for(const [a,b] of bays)wall(251.3,b,251.3,a);
  for(const [a,b] of garageOpenings){
    wall(251.3,b,254.3,b);
    wall(254.3,b,254.3,a);
    wall(254.3,a,251.3,a);
  }

  // Pale tiled bays and horizontal ventilation blades along the field.
  for(const [a,b,count] of bays){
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

  laneSigns(env);
  for(const [a,b] of garageOpenings){
    const single=b-a<16,mid=(a+b)/2;
    // Dark aluminium cladding, pale soffit, square piers and canopy ribs.
    block(248.4,251.1,a,b,ceiling,deck-.24,white,'white');
    block(248.28,251.3,a-.2,b+.2,deck-.24,deck-.08,ash,'metal');
    block(248.19,248.4,a-.2,b+.2,deck-.76,deck-.1,dark,'metal');
    const ribs=single?9:16,pitch=(b-a+.4)/ribs;
    for(let i=0;i<ribs;i++){
      const z=a-.2+i*pitch;
      block(248.15,248.22,z+.016,z+pitch-.016,deck-.732,deck-.12,ash,'metal');
      block(248.2,251.06,z,z+.105,deck-.08,deck+.046,white,'metal');
    }
    for(const z of single?[a+.38,b-.38]:[a+.38,mid,b-.38]){
      for(const x of [249.52,253.6]){
        box('metal',x,low,z,.58,ceiling-low,.68,slate);
        box('metal',x-.296,low,z,.024,ceiling-low-.025,.61,'#707980');
        box('white',x,ceiling-.18,z,.8,.18,.94,white);
        wall(x-.3,z-.34,x-.3,z+.34);
      }
      block(249.51,258.5,z-.24,z+.24,low,deck-2.8,slate);
      block(249.49,258.5,z-.26,z+.26,deck-2.8,deck-2.71,'#e4bf54','white');
    }
    for(const [i,z] of (single?[mid]:[mid-5.3,mid+5.3]).entries()){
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
    const rampY=(x,z)=>{
      const curb=ground(245.85,z)+.15,crest=deck-2.95;
      const t=Math.min(1,(x-245.85)/8.15);
      const profile=curb+(crest-curb)*t-.077*Math.max(0,x-254);
      return Math.max(ground(x,z)+.064,profile);
    };
    for(let i=0;i<28;i++){
      const x=245.85+i*.45,X=x+.45;
      for(let j=0;j<10;j++){
        const step=(b-a-.2)/10,z=a+.1+step*j,Z=z+step;
        const p=[[x,z],[x,Z],[X,Z],[X,z]];
        buf('lane',x,z).quad(...p.map(([u,v])=>[u,rampY(u,v),v]),[0,1,0],
          p.map(([u,v])=>[u*.32,v*.32]),lin(i<10?'#cecbc4':i<20?'#918e88':'#555a5c'));
      }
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

// Pale, transverse canopy opposite 十八街, visible above 学院路 in the
// estate aerial and around 01:15–01:20 of BV1nP4y1F7Xw. The roof outline is
// estimated from overhead. The structural details are an interpretation.
// The booth stays within a narrow island between the two travel paths.
const west=228.5,east=250,north=-526.6,south=-520.3;
const centre=240.26;
const columns=[229.66,249.16],girders=[north+1.05,south-1.05],foot=.39;
const readers=[{x:centre+.49,z:-525.63,side:-1},{x:centre-.49,z:-521.27,side:1}];

// Clicking the map or recovering from a blocked route can otherwise
// put the bicycle on the centreline, inside the new traffic island.
// Snapshot the travel direction on entry, with traffic keeping right.
export function schoolLaneX(x,z,heading){
  if(z<north-3.5||z>south+3.5||Math.abs(x-centre)>1.65)return x;
  return centre+(Math.cos(heading)<0?-2.2:2.2);
}

export function blocksSchoolCanopy({x,z,k,s=1}){
  if(k>2)return false;
  if(k===2){
    // Clear the booth pad as well as the four support footings.
    if(Math.abs(x-centre)<=.85+.78*s&&z>=north-1&&z<=south+1)return true;
    if(readers.some(t=>Math.abs(t.x-x)<.34+.78*s&&Math.abs(t.z-z)<.8+.78*s))return true;
    const reach=foot+.78*s;
    return columns.some(X=>Math.abs(X-x)<reach)&&girders.some(Z=>Math.abs(Z-z)<reach);
  }
  // Include foliage overhanging the roof from beyond the drip line.
  const dx=Math.max(west-x,0,x-east),dz=Math.max(north-z,0,z-south);
  return dx*dx+dz*dz<=(3.8*s)**2;
}

export function schoolCanopy({ground,box,walls}){
  canopyEnds({ground,box,walls},columns[0],girders);
  const mid=(west+east)/2,z0=(north+south)/2,w=east-west,d=south-north;
  // The terrain slopes across both lanes. Size from the highest part of
  // the paved section including the raised pavements, not the lower verge.
  let high=-Infinity;
  for(let i=0;i<=32;i++)for(let j=0;j<=7;j++)
    high=Math.max(high,ground(232.5+i*.49,north+d*j/7));
  const soffit=high+.26+4.92;
  const cream='#eee9d9',ivory='#f9f6e9',aluminium='#b5b5aa',joint='#606666';
  const steel=(x,h,z,width,height,depth,c,rx=0,rz=0)=>
    box('metal',x,soffit+h,z,width,height,depth,c,0,rx,rz);

  for(const x of columns)for(const z of girders){
    const y=ground(x,z),h=soffit-y;
    box('plain',x,y-.24,z,2*foot,.63,2*foot,'#878781');
    box('metal',x,y+.39,z,.68,.058,.68,joint);
    box('white',x,y+.448,z,.58,h-.448,.58,cream);
    for(const s of [-1,1]){
      box('metal',x+s*.291,y+.48,z,.016,h-.58,.088,aluminium);
      box('metal',x,y+.48,z+s*.291,.088,h-.58,.016,aluminium);
    }
    box('white',x,soffit-.21,z,.79,.21,.76,ivory);
    // A short knee brace carries the edge of each crossbeam.
    const sign=x<mid?1:-1,angle=Math.atan2(.85,1.31);
    steel(x+sign*.92,-.514,z,Math.hypot(1.31,.85),.18,.25,aluminium,0,sign*angle);
    const p=[[x-foot,z-foot],[x+foot,z-foot],[x+foot,z+foot],[x-foot,z+foot]];
    for(let i=0;i<4;i++)walls.push([...p[i],...p[(i+1)%4]]);
  }
  for(const z of girders){
    steel(mid,0,z,w-.64,.075,.45,aluminium);
    steel(mid,.075,z,w-.64,.46,.183,cream);
    steel(mid,.535,z,w-.64,.06,.392,aluminium);
  }
  // Warm ceiling panels and square gridded luminaires above the approaches.
  steel(mid,.642,z0,w-.16,.092,d-.16,joint);
  const pitch=(w-.24)/20;
  for(let i=0;i<20;i++){
    const x=west+.12+pitch*(i+.5);
    for(let j=0;j<6;j++){
      const z=north+.12+(j+.5)*(d-.24)/6;
      steel(x,.595,z,pitch-.018,.047,(d-.24)/6-.017,i%3?cream:'#e5e2d8');
      if((i===4||i===8||i===12||i===16)&&(j===1||j===4)){
        steel(x,.539,z,.621,.056,.621,joint);
        box('white',x,soffit+.538,z,.57,.014,.57,'#fffbe3');
        for(let k=-2;k<=2;k++){
          steel(x+.096*k,.522,z,.013,.018,.57,joint);
          steel(x,.521,z+.096*k,.57,.018,.013,joint);
        }
      }
    }
  }
  // Low two-way fall with raised seams, fascia and a folded drip edge.
  const slope=.039,run=d/4;
  for(const s of [-1,1]){
    const edge=z0+s*(d/2-.043);
    steel(mid,.704,z0+s*run,w,.085,2*run/Math.cos(slope),cream,s*slope);
    steel(mid,.383,edge,w,.344,.084,cream);
    steel(mid,.348,edge,w,.035,.086,'#874639');
    steel(mid,.707,edge,w,.068,.086,aluminium);
    for(let i=0;i<=10;i++){
      const x=west+.08+(w-.16)*i/10;
      steel(x,.77,z0+s*run,i%2?.062:.116,i%2?.067:.121,
        2*run/Math.cos(slope),i%2?aluminium:ivory,s*slope);
    }
  }
  steel(mid,.828,z0,w,.06,.188,ivory);
  for(const x of [west+.035,east-.035]){
    steel(x,.382,z0,.07,.354,d-.174,cream);
    steel(x,.343,z0,.073,.043,d-.174,'#874639');
  }

  // Portal frames project above and beyond the canopy. The north face
  // has an unlettered red panel over the western half of the span.
  for(const x of [229.66,234.19,centre,245.92,249.16]){
    for(const z of [north,south]){
      steel(x,.17,z,.23,1.24,.23,ivory);
      steel(x,1.41,z,.25,.038,.25,aluminium);
    }
    steel(x,.94,z0,.198,.229,d+.27,ivory);
  }
  const band=(centre+229.66)/2;
  steel(band,.245,north-.165,centre-229.66,1.127,.096,'#8b433e');
  for(const h of [.218,1.372])steel(band,h,north-.166,centre-229.66+.072,.029,.118,aluminium);
  // The street view shows a low tiled booth, black-framed glazing and
  // barrier readers. Keep even the eaves inside the mirror clearance of
  // opposing buses (2.53 m from centreline, 1.50 m including mirrors).
  const X=centre,Y=ground(X,z0)+.22,tile='#d9cfb8',black='#26292b',glass='#384548';
  const unit=(u,v,h,W,H,D,c,m='metal')=>box(m,X+.607*u,Y+h,z0+v,.607*W,H,D,c);
  unit(0,0,-.21,2.28,.43,3.36,'#97938a','plain');
  unit(0,0,.22,2.18,.051,3.26,tile,'pave');
  unit(0,0,.271,1.95,.886,2.92,tile,'plain');
  unit(0,0,1.157,1.99,.067,2.97,black);
  unit(0,0,1.224,1.8,1.234,2.78,glass);
  unit(0,0,2.458,1.99,.054,2.97,black);
  unit(0,0,2.512,1.95,.46,2.92,tile,'plain');
  unit(-.11,0,2.972,2.53,.145,3.47,tile,'plain');
  unit(-.11,0,3.117,2.56,.049,3.5,ivory);
  for(const s of [-1,1]){
    for(const t of [-1,1])unit(s*.888,t*1.369,1.223,.186,1.235,.19,tile,'plain');
    for(const t of [-1,0,1])unit(s*.914,.672*t,1.224,.059,1.234,.051,black);
    unit(0,s*1.402,1.224,.065,1.234,.058,black);
    unit(s*.94,0,2.297,.052,.042,2.68,black);
  }
  unit(-1,.33,1.12,.197,.075,1.34,aluminium);
  // Sliding inspection window, narrow grille and a blue permit placard.
  unit(-.968,.33,1.244,.038,.848,.623,'#456161');
  unit(-.984,.33,2.088,.045,.047,.655,black);
  for(let i=0;i<7;i++)unit(-.954,-1.02,1.305+i*.126,.051,.017,.477,black);
  unit(-.986,-.493,.613,.032,.412,.593,'#175686');
  for(let i=0;i<3;i++)unit(-1.004,-.493,.701+i*.085,.009,.029,.422,ivory,'white');
  box('plain',X,Y-.32,z0,1.68,.45,6.58,'#8b887c');
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)
      box('white',X+.818*s,Y-.064,z0+(i-6)*.50,.057,.199,.50,i%2?'#2a2a25':'#cdb255');
    const z=z0+s*2.15;
    box('white',X,Y+.13,z,.32,soffit-Y-.13,.39,cream);
    box('metal',X,Y+.15,z,.4,.54,.457,joint);
    box('white',X,soffit-.28,z,.6,.28,.55,ivory);
  }
  const pad=[[X-.85,z0-3.29],[X+.85,z0-3.29],[X+.85,z0+3.29],[X-.85,z0+3.29]];
  for(let i=0;i<4;i++)walls.push([...pad[i],...pad[(i+1)%4]]);

  for(const {x,z,side} of readers){
    const y=Y+.13;
    const device=(u,v,h,W,H,D,c)=>box('metal',x-u*side,y+h,z+v*side,W,H,D,c);
    device(0,0,-.09,.49,1.23,.48,aluminium);
    device(0,0,1.14,.51,.072,.51,joint);
    device(.253,0,.98,.112,.157,.142,black);
    device(.284,0,1.091,.074,2.99,.108,ivory);
    for(let k=0;k<6;k++)device(.284,0,1.257+.484*k,.076,.212,.111,'#99352f');
    device(.03,.55,-.06,.082,1.86,.084,black);
    device(.03,.55,1.246,.465,.308,.136,black);
    for(let k=0;k<2;k++)device(.03,.621,1.342+k*.079,.274,.022,.01,'#98de9a');
    device(.03,.55,1.8,.182,.135,.312,ivory);
    device(.03,.708,1.823,.107,.089,.023,black);
  }
}
