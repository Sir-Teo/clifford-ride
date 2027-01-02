// Clifford School's northern athletics deck. See docs/school-garage.md.
// Both the pitch decal and the street frontage share this absolute datum.
import {gateSigns} from './school-gate-signs.js';
import {schoolHongfu,schoolEntryPlant,schoolEntryLift} from './school-hongfu.js';
import {cornerDeck,cornerLine,cornerEnd,cornerSouth} from './school-corner.js';
import {schoolEastHedge} from './school-east-hedge.js';
import {schoolEastFront} from './school-east-front.js';
import {eastLaneLift,eastPlantBlocked} from './school-east-plan.js';
import {northWall} from './school-north-bend.js';
import {dividerLaneX} from './school-divider.js';
import {approachLaneX} from './school-approach.js';
import {boothPrint,boothTree,exitRailSigns} from './xueyuan-booth.js';
import {canopyEnds} from './canopy-ends.js';
import {MeshStandardMaterial} from './lib/three.module.min.js';

export const schoolDeckHeight=ground=>ground(240.3,-530)+.15+4.7;
// Open end of the internal divider by the volleyball courts. The two
// slabs meet at the same elevation. Keep the short return at the corner.
export const deckPassage={n:-414.4,s:-406.7};
// Short link to the paved approach from the south courts.
export const fieldGate={l:350,r:355,z:-404};
export function fieldApproachY(x,z,g){
  if(z>=-398)return g(x,z)+.085;
  const deck=schoolDeckHeight(g);
  return deck+Math.max(0,(z-fieldGate.z)/6)*(g(x,-398)+.085-deck);
}
// Approximate centre spacing from the two public Baidu access markers.
// North to south. The northern opening serves outbound traffic only.
export const garageOpenings=[[-541,-529],[-442,-420]];
const bays=[[cornerSouth,-541,1],[-529,-442,13],[-420,-404,2]];
export const blocksSchoolGarage=({x,z,k})=>k<3&&(
  schoolEntryPlant(x,z)||eastPlantBlocked({x,z,k})||
  x>=250.9&&x<=356.2&&z>=-580.5&&z<=-403.5||
  x>=245.8&&x<=251&&garageOpenings.some(([a,b])=>z>=a-.5&&z<=b+.5));

// The two ramps share a profile. The kerb crosses in front of the portals,
// then the deck over the cut-and-cover garage constrains the crest height.
const rampStart=245.85,cell=.45,columnsAcross=28;
function rampY(ground,deck,x,z){
  // Cross the pavement at its height. Limit the rise at the north
  // entrance, where the road sits lower than the southern approach.
  const toe=rampStart+3*cell,curb=ground(toe,z)+.282;
  const crest=Math.min(deck-2.95,curb+.81);
  if(x<toe)return ground(x,z)+.15+.132*Math.min(1,(x-rampStart)/cell);
  const t=Math.min(1,(x-toe)/(254-toe));
  const profile=curb+(crest-curb)*t-.077*Math.max(0,x-254);
  return Math.max(ground(x,z)+.064,profile);
}

export function schoolGarageLift(x,z,ground){
  if(x>396)return schoolEntryLift(x,z)||eastLaneLift(x,z);
  if(x<rampStart||x>rampStart+columnsAcross*cell||z< -541||z> -420)return 0;
  for(const [a,b] of garageOpenings){
    if(z<a+.1||z>b-.1)continue;
    // Use the same diagonal as the paving quads. In particular, the
    // crest falls between two samples just before the barrier.
    const deck=schoolDeckHeight(ground),step=(b-a-.2)/10;
    const i=(x-rampStart)/cell,j=(z-a-.1)/step;
    const I=Math.min(columnsAcross-1,Math.floor(i)),J=Math.max(0,Math.min(9,Math.floor(j)));
    const u=i-I,v=j-J;
    const at=(p,q)=>rampY(ground,deck,rampStart+(I+p)*cell,a+.1+(J+q)*step);
    const h=u>v?(1-u)*at(0,0)+(u-v)*at(1,0)+v*at(1,1)
      :(1-v)*at(0,0)+(v-u)*at(0,1)+u*at(1,1);
    return h-ground(x,z);
  }
  return 0;
}

// Powder-coated pavement rails on either side of the northern exit. Each
// section follows the kerb, with a local datum at the foot of each post.
function schoolRails({ground,box,walls}){
  const pale='#d4d6d1',silver='#abb2b4',post='#e4e5df';
  const curb=z=>240.4-.4*(z+590.3)/194.5+5.95;
  for(const [a,b,n] of [[-548.3,-541.88,3],[-528.05,-518.6,4]]){
    walls.push([curb(a),a,curb(b),b]);
    const pitch=(b-a)/n;
    for(let i=0;i<=n;i++){
      const z=a+i*pitch,x=curb(z),y=ground(x,z)+.26;
      box('metal',x,y-.074,z,.15,.132,.16,silver);
      box('white',x,y+.058,z,.067,1.038,.067,post);
      box('metal',x,y+1.096,z,.083,.032,.083,silver);
      if(i===n)continue;
      const Z=z+pitch*.5,X=curb(Z);
      const dy=ground(curb(z+pitch),z+pitch)+.26-y,Y=y+.5*dy;
      const rx=-Math.atan2(dy,pitch),length=Math.hypot(pitch,dy)-.061;
      box('white',X,Y+.146,Z,.04,.044,length,pale,0,rx);
      box('white',X,Y+1.008,Z,.05,.053,length,pale,0,rx);
      // Connect the pickets to the actual crossbars, even on a slope.
      for(let j=1;j<13;j++){
        const t=z+j*pitch/13;
        box('white',curb(t),y+j*dy/13+.188,t,.032,.822,.032,'#aeb4b4');
      }
      for(const s of [-1,1]){
        const t=s*(pitch*.5-.072);
        box('metal',curb(Z+t),Y+1.002+t*dy/pitch,Z+t,.054,.061,.08,silver,0,rx);
      }
    }
  }
}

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
  const white='#efede8',ash='#ced1d1',slate='#525c62',dark='#242b2e',black='#11171b';
  const block=(x0,x1,z0,z1,y,Y,c,m='plain')=>box(m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,Y-y,z1-z0,c);
  const wall=(x,z,u,v)=>walls.push([x,z,u,v]);
  const west=(m,x,z,Z,y,Y,c,uv=[[0,0],[1,0],[1,1],[0,1]])=>
    buf(m,x,z).quad([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],[-1,0,0],uv,c);
  const low=deck-6,ceiling=deck-.47;
  // Solid retaining walls support the pitch. The recessed driveway stops
  // at the back of the visible ramp and never opens into the terrain mesh.
  block(cornerEnd,355.8,-580,-404,low,deck-.35,slate);
  block(258.5,cornerEnd,cornerSouth,-404,low,deck-.35,slate);
  for(const [a,b] of bays)block(251.3,258.5,a,b,low,ceiling,slate);
  block(cornerEnd,356,-580.15,-403.85,ceiling,deck-.28,white,'white');
  block(251.05,cornerEnd,cornerSouth,-403.85,ceiling,deck-.28,white,'white');
  block(cornerEnd,355.9,-580,-404,deck-.28,deck-.035,'#a49d91','pave');
  block(251.2,cornerEnd,cornerSouth,-404,deck-.28,deck-.035,'#a49d91','pave');
  cornerDeck(env,deck,ceiling,lin(white),lin('#a49d91'));
  wall(cornerEnd,-580,355.8,-580);wall(355.8,-580,355.8,-404);
  wall(355.8,-404,fieldGate.r,-404);
  wall(fieldGate.l,-404,251.3,-404);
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
      // Twin projecting ribs with a shaded vertical chase between them.
      block(250.93,251.32,z-.16,z+.16,low,ceiling,'#abaea4');
      for(const side of [-1,1]){
        const u=z+.104*side;
        block(250.76,250.95,u-.067,u+.067,low,ceiling+.045,white);
      }
      block(250.84,251.04,z+.17,Z-.17,ceiling-.76,ceiling-.69,'#dcdacd');
      block(250.8,251.04,z+.12,Z-.12,ceiling-2.18,ceiling-2.035,'#bab9af');
    }
  }

  schoolHongfu(env,deck);
  schoolRails(env);
  laneSigns(env);
  schoolEastFront(env,deck);
  if(env.ground(405,-400)<env.ground(398,-388)-1)schoolEastHedge(env);
  const z0=(north+south)/2;
  boothPrint(env,centre,z0,north,soffitLevel(ground));
  gateSigns(env,centre,z0,north,soffitLevel(ground));
  exitRailSigns(env);
  boothTree(env,centre-.258,ground(centre,z0)+.22,z0-2.815);
  for(const [a,b] of garageOpenings){
    const single=b-a<16,mid=(a+b)/2;
    // Dark aluminium cladding, pale soffit, square piers and canopy ribs.
    block(248.4,251.1,a,b,ceiling,deck-.24,white,'white');
    block(248.28,251.3,a-.2,b+.2,deck-.24,deck-.08,ash,'metal');
    // Folded upper lip, reveal and coping above the dark band. The
    // pale panels are wider than the narrow joints between them.
    block(248.13,248.41,a-.24,b+.24,deck-.13,deck+.072,white,'white');
    block(248.09,248.18,a-.25,b+.25,deck+.06,deck+.103,ash,'metal');
    block(248.13,248.43,a-.22,b+.22,deck-.79,deck-.735,slate,'metal');
    block(248.19,248.4,a-.2,b+.2,deck-.76,deck-.1,dark,'metal');
    const ribs=single?9:16,pitch=(b-a+.4)/ribs;
    for(let i=0;i<ribs;i++){
      const z=a-.2+i*pitch;
      block(248.15,248.22,z+.009,z+pitch-.009,deck-.732,deck-.12,ash,'white');
      block(248.2,251.06,z,z+.105,deck-.08,deck+.046,white,'metal');
    }
    for(const z of single?[a+.38,b-.38]:[a+.38,mid,b-.38]){
      for(const x of [249.52,253.6]){
        const h=ground(x,z)+.66;
        box('metal',x,low,z,.58,h-low,.68,slate);
        box('white',x,h,z,.58,ceiling-h,.68,x<250?'#d0d3d4':'#929ca0');
        box('metal',x-.296,h,z,.024,ceiling-h-.025,.61,x<250?'#b5bdbf':'#707980');
        box('white',x,ceiling-.18,z,.8,.18,.94,white);
        wall(x-.3,z-.34,x-.3,z+.34);
      }
      block(249.51,258.5,z-.24,z+.24,low,deck-2.8,slate);
      block(249.49,258.5,z-.26,z+.26,deck-2.8,deck-2.71,'#e4bf54','white');
      // The yellow coping continues between the piers. Guard both
      // edges back to the barrier so a walker cannot cross the island.
      for(const s of [-1,1])wall(249.22,z+s*.26,254.3,z+s*.26);
    }
    for(const [i,z] of (single?[mid]:[mid-5.3,mid+5.3]).entries()){
      // The southern approach is uphill. Hang the exit sign at the
      // northern ramp, but set both southern signs against the fascia.
      const v=i?.015:.515,face=single?248.21:248.11,y=deck-(single?1.26:.72);
      block(face,248.48,z-2.4,z+2.4,y,y+.53,black,'metal');
      // Small hanging camera beside the sign and a pair of recessed
      // lamps under the leading edge. Keep the centre of the span free.
      const end=z-3.31,foot=deck-(single?1.18:.975);
      box('metal',248.38,foot+.07,end,.093,ceiling-foot-.07,.093,ash);
      box('white',248.27,foot,end,.34,.174,.212,white);
      box('metal',248.089,foot+.019,end,.034,.118,.158,dark);
      for(const s of [-1,1]){
        block(248.59,248.82,z+3*s-.56,z+3*s+.56,ceiling-.081,ceiling,slate,'metal');
        block(248.62,248.79,z+3*s-.5,z+3*s+.5,ceiling-.095,ceiling-.08,'#f7f2d9','white');
      }
      west('schoolParking',face-.02,z-2.38,z+2.38,y+.01,y+.464,[1,1,1],
        [[.005,v],[.995,v],[.995,v+.47],[.005,v+.47]]);
      // Shadowed returns and recessed header mark the descent behind
      // the barriers. Continue the edge stripe into the shade.
      west('white',258.47,z-4.98,z+4.98,low,ceiling,lin('#0e1419'));
      block(258.19,258.49,z-4.98,z+4.98,ceiling-.21,ceiling,'#2d3335');
      for(const s of [-1,1]){
        const t=z+s*4.51;
        block(257.51,258.49,t-.42,t+.42,low,ceiling-.21,'#272f32');
        block(257.47,257.52,t-.41,t+.41,deck-2.8,deck-2.71,'#84764f');
        block(257.98,258.49,t-.57,t+.57,ceiling-.35,ceiling-.21,'#373b39');
        block(258.35,258.46,z+s*2-.69,z+s*2+.69,ceiling-.48,ceiling-.44,'#9c9d8e','white');
      }
      for(const x of [250.1,253.5,256.4])
        block(x-.047,x+.047,z-2,z+2,ceiling-.072,ceiling,'#f8f5db','white');
      // Barrier arms and ticket readers. The exit and entry arrows face the road.
      const stop=254.25,base=rampY(ground,deck,stop,z-3.76),arm=base+.91;
      box('metal',stop,base-.09,z-3.76,.54,1.27,.52,'#b8b8b2');
      box('white',stop-.28,base+.81,z-3.76,.038,.22,.36,black);
      box('white',stop,arm,z-.03,.082,.121,7.21,white);
      // Painted bands on the road-facing surface of each arm.
      const red=lin('#ce4733');
      for(let j=0;j<10;j++){
        const u=z-3.21+j*.712;
        west('white',stop-.043,u-.155,u+.155,arm,arm+.121,red);
      }
    }

    // Conform to the rising verge, crest just inside the canopy, then slope
    // gently down to the screened opening. The below-grade storeys are hidden.
    for(let i=0;i<columnsAcross;i++){
      const x=rampStart+i*cell,X=x+cell;
      // Close both exposed ramp edges up to the masonry side walls.
      for(const [z,n] of [[a+.1,-1],[b-.1,1]]){
        const l=n>0?x:X,r=n>0?X:x;
        const h=rampY(ground,deck,l,z),H=rampY(ground,deck,r,z);
        buf('plain',x,z).quad([l,low,z],[r,low,z],[r,H,z],[l,h,z],[0,0,n],
          [[0,0],[.15,0],[.15,(H-low)/3],[0,(h-low)/3]],lin('#9e9b95'));
      }
      for(let j=0;j<10;j++){
        const step=(b-a-.2)/10,z=a+.1+step*j,Z=z+step;
        const p=[[x,z],[x,Z],[X,Z],[X,z]];
        buf('lane',x,z).quad(...p.map(([u,v])=>[u,rampY(ground,deck,u,v),v]),[0,1,0],
          p.map(([u,v])=>[u*.32,v*.32]),lin(i<10?'#cecbc4':i<20?'#918e88':'#555a5c'));
      }
    }
  }

  // The east rail doubles as a divider except at the shared approach.
  for(const [x,n,s] of [[251.57,cornerSouth,-404.4],[355.57,-579.6,deckPassage.n],[355.57,deckPassage.s,-404.4]]){
    const count=Math.ceil((s-n)/2.74);
    for(let j=0;j<=count;j++)box('metal',x,deck-.05,n+(s-n)*j/count,.064,1.31,.064,dark);
    for(const y of [.24,.72,1.24])box('metal',x,deck+y,(n+s)/2,.071,.067,s-n,slate);
  }
  // The solid bays at the north bend already carry their own handrail.
  for(const [z,l,r] of [[-579.6,cornerEnd+.3,northWall.left],[-579.6,northWall.right,355.57],
    [-404.4,251.57,fieldGate.l],[-404.4,fieldGate.r,355.57]]){
    const n=Math.ceil((r-l)/2.61);
    for(let j=1;j<n;j++)box('metal',l+(r-l)*j/n,deck-.05,z,.064,1.31,.064,dark);
    for(const y of [.24,.72,1.24])box('metal',(l+r)/2,deck+y,z,r-l,.067,.071,slate);
  }
  for(let i=1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i],L=Math.hypot(c-a,d-b),yaw=Math.atan2(b-d,c-a),x=(d-b)/L*-.3,z=(c-a)/L*.3;
    for(const y of [.24,.72,1.24])box('metal',(a+c)/2+x,deck+y,(b+d)/2+z,L,.067,.071,slate,yaw);
    for(const t of [0,.5])box('metal',a+(c-a)*t+x,deck-.05,b+(d-b)*t+z,.064,1.31,.064,dark,yaw);
  }
  block(fieldGate.l,fieldGate.r,-405,fieldGate.z,deck-.052,deck,'#c9bdab');
  for(const x of [fieldGate.l,fieldGate.r])
    box('metal',x,deck-.05,-404.4,.082,1.31,.082,dark);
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
  if(z<north-3.5&&(z<north-10.5||Math.cos(heading)>-.84))return approachLaneX(x,z,heading);
  if(z>south+7.4)return dividerLaneX(x,z,heading);
  if(Math.abs(x-centre)>1.65)return x;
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

// Follow the highest pavement under the roof. The same height locates
// the north-facing panel when its artwork is batched with the lane signs.
function soffitLevel(ground){
  let high=-Infinity;
  for(let i=0;i<=32;i++)for(let j=0;j<=7;j++)
    high=Math.max(high,ground(232.5+i*.49,north+(south-north)*j/7));
  return high+.26+4.92;
}

export function schoolCanopy({ground,box,walls}){
  canopyEnds({ground,box,walls},columns[0],girders);
  const mid=(west+east)/2,z0=(north+south)/2,w=east-west,d=south-north;
  const soffit=soffitLevel(ground);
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
  // Continuous bays with five transverse joints. The darker centre
  // joint is visible across the booth approach in the 2017 panorama.
  steel(mid,.642,z0,w-.16,.092,d-.16,joint);
  const pitch=(w-.24)/20,row=(d-.24)/6;
  for(let i=0;i<20;i++){
    const x=west+.12+pitch*(i+.5);
    steel(x,.595,z0,pitch-.014,.047,d-.24,i%3?cream:'#e5e2d8');
  }
  for(let j=-2;j<=2;j++)steel(mid,.59,z0+j*row,w-.24,.006,j?.012:.023,joint);
  // Three broad reflector rows behind finer transverse louvres.
  for(const i of [4,8,12,16]){
    const x=west+.12+pitch*(i+.5);
    for(const z of [z0-1.5*row,z0+1.5*row]){
      steel(x,.539,z,.621,.056,.621,joint);
      box('white',x,soffit+.537,z,.57,.014,.57,'#fffbe3');
      for(let k=-3;k<=3;k++)steel(x+.07125*k,.522,z,.009,.018,.57,joint);
      for(const s of [-1,1])steel(x,.518,z+.095*s,.57,.022,.026,joint);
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
  // carries a red banner. Sloped top chords return to the ridge.
  for(const x of [229.66,234.19,centre,245.92,249.16]){
    for(const z of [north,south]){
      steel(x,.17,z,.23,1.63,.23,ivory);
      steel(x,1.80,z,.25,.038,.25,aluminium);
      const drop=.83;
      steel(x,1.8-drop/2-.105,(z+z0)/2,.204,.21,
        Math.hypot(d/2,drop),ivory,Math.sign(z0-z)*Math.atan2(drop,d/2));
    }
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
  unit(-1.111,.33,1.12,.413,.075,1.34,aluminium);
  // Service ledge, sliding window, parking board and hooded bin.
  for(const t of [-.09,.636])unit(-.976,t,1.225,.042,1.07,.037,black);
  unit(-.981,.273,2.092,.051,.043,.77,black);
  unit(-.978,-.305,1.22,.05,.571,.41,'#182334');
  unit(-.983,.792,.491,.021,.615,.836,'#b08e28');
  unit(-.922,.297,1.634,.017,.306,.304,'#98332a');
  unit(-1.129,.221,1.195,.318,.022,.258,ivory,'white');
  unit(-1.163,.241,1.217,.25,.007,.192,'#b5b5af');
  unit(-1.141,-.913,.274,.311,.815,.572,'#686966');
  unit(-1.313,-.913,.491,.036,.432,.548,'#21252a');
  unit(-1.333,-.913,.788,.006,.061,.384,'#0d0e10');
  unit(-1.141,-.913,1.089,.354,.056,.602,aluminium);
  for(const s of [-1,1]){
    unit(s*.963,0,2.868,.022,.026,2.91,'#bbafa1');
    unit(s*.988,0,2.926,.071,.055,2.946,cream,'plain');
    unit(s*.88,0,1.165,.309,.041,2.94,'#4c4643');
  }
  box('plain',X,Y-.32,z0,1.68,.45,6.58,'#8b887c');
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)
      box('white',X+.818*s,Y-.064,z0+(i-6)*.50,.057,.199,.50,i%2?'#2a2a25':'#cdb255');
    const z=z0+s*2.15;
    box('white',X,Y+.13,z,.32,soffit-Y-.13,.39,cream);
    box('metal',X,Y+.15,z,.4,.54,.457,joint);
    box('white',X,soffit-.28,z,.6,.28,.55,ivory);
  }
  // The evergreen grows against the north post, within the island
  // collision boundary. Striped nosing returns across the entrance face.
  box('plain',X-.258,Y+.123,z0-2.815,.894,.159,.836,'#655042');
  box('plain',X-.258,Y+.234,z0-2.815,.112,3.51,.115,'#514334');
  for(let i=0;i<6;i++)
    box('white',X+(i-2.5)*.28,Y-.064,z0-3.272,.28,.199,.043,i%2?'#2a2a25':'#cdb255');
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
    // The reader opposite the booth can be seen from both directions.
    device(.03,.473,1.262,.422,.273,.028,'#121c1d');
    for(let i=0;i<4;i++)device(.03,.455,1.302+i*.049,i%2?.13:.26,.017,.01,'#8de596');
    device(.03,.393,1.823,.107,.089,.023,black);
    device(.03,.381,1.843,.052,.046,.006,'#456682');
  }
}
