import {streetCastings,inspectionHatch} from './street-castings.js';
import {breezeAnnex,annexLift} from './breeze-annex.js';
import {breezeNorthGate} from './breeze-north-gate.js';
// 3 May 2017, looking north from 09004800011705031025377789B and
// south from 09004800011705031025411559B. Fit the parking to road 20.
// The distances here follow its mapped bends. Positive x is east.
const axis=z=>z<418.4?-1112.3+(z-418.4)*4.4/36.5:
  z<436.6?-1109.4+(z-436.6)*2.9/18.2:
  z<457.2?-1109.4+(z-436.6)*3.8/20.6:-1105.6+(z-457.2)*4.5/20.5;
const white=[.88,.88,.855],silver=[.44,.45,.46],pearl=[.74,.72,.67],grey=[.135,.14,.15],
  dark=[.019,.022,.028],wine=[.089,.027,.035];
const paint=[white,silver,grey,dark,pearl,wine];
const concrete='#b7b4ae',chalk='#ebe6d7',gold='#ebae28',iron='#393737';
const pad=.157;
// Side, first divider, pitch, skew, model / colour / reversed.
const rows=[
  [1,394,3.14,-.51,[[0,4],[6,3],[3,0],null,[2,0],[1,1],[4,2],[6,3],[1,1],[0,0]]],
  [-1,393.2,3.08,.155,[[1,3],null,[3,0],[2,1],null,[6,0],[4,5],[0,1],[1,2],[2,5,1]]],
  [-1,448.2,3.07,.205,[[1,5,1],[0,2],[2,1],[6,3],[3,0]]],
  [1,447.05,3.05,-.565,[[1,1],[6,0],[3,2],[5,0],[2,4]]]
];
export function breezeParking(){
  const cars=[];
  for(const [dir,a,pitch,slope,bays] of rows)for(const [i,bay] of bays.entries()){
    if(!bay)continue;
    const [parkModel,col,reverse]=bay,z=a+pitch*(i+.5),x=axis(z)+6.76*dir;
    const s=Math.atan2(dir,dir*slope)+(reverse?Math.PI:0)+.026*Math.sin(z);
    cars.push({x,z,k:4,s,parkModel,c:paint[col]});
  }
  return cars;
}
export function atBreezeCorner({x,z,k}){
  if(z<391||z>466||x< -1126||x> -1087)return false;
  return Math.abs(x-axis(z))<11.1||z>=419&&z<=447&&x> -1105||k===3&&z>425&&z<446;
}
export const breezeCut=(x,z)=>z>=392&&z<=465&&x< -1097&&x> -1125&&
  (x<axis(z)||z<426||z>445);
export function cornerLift(x,z){
  if(z<260)return annexLift(x,z);
  if(z<392||z>465||x< -1125||x> -1094)return 0;
  const dx=x-axis(z);
  return dx< -3.68&&dx>=-9.82||dx>3.68&&dx<=9.82&&(z<=426||z>=445)?pad:0;
}

// The surface is gridded along the road to keep the paint and wheel
// contacts on the actual slope. Yellow hatching reserves the gate apron.
function parking(e){
  function tile(mat,a,b,c,d,h,color){
    const vertices=[a,b,c,d].map(([x,z])=>[x,e.ground(x,z)+h,z]);
    const [p,q,r,s]=vertices;
    if((q[2]-p[2])*(r[0]-p[0])<(q[0]-p[0])*(r[2]-p[2]))vertices.splice(0,4,p,s,r,q);
    e.buf(mat,...a).quad(...vertices,[0,1,0],
      vertices.map(([x,,z])=>[x*.21,z*.21]),e.lin(color));
  }
  const at=(u,z)=>[axis(z)+u,z];
  // Two wheel tracks and the grass strip visible behind the hatched box.
  for(const [a,b] of [[438.92,441.32],[442.44,444.84]]){
    for(let j=0;j<6;j++){
      const row=(z,t)=>[axis(z)-9.72+t*(-1122.07-axis(z)+9.72),z];
      tile('lane',row(a,j/6),row(b,j/6),row(b,(j+1)/6),row(a,(j+1)/6),.121,'#cec0ac');
    }
  }
  for(const [dir,a,b] of [[1,392,426],[1,445,465],[-1,392,465]]){
    const n=Math.ceil((b-a)/1.2);
    for(let i=0;i<n;i++){
      const z=a+(b-a)*i/n,Z=a+(b-a)*(i+1)/n;
      for(const [l,r] of [[3.68,6.7],[6.7,9.82]]){
        tile('lane',at(l*dir,z),at(l*dir,Z),at(r*dir,Z),at(r*dir,z),pad,concrete);
      }
    }
  }
  function line(u,z,v,Z,w,color=chalk){
    const n=Math.ceil(Math.hypot(u-v,z-Z));
    const end=(t,k)=>{
      const l=Math.hypot(v-u,Z-z);
      return at(u+t*(v-u)+(Z-z)*w*k/l,z+t*(Z-z)-(v-u)*w*k/l);
    };
    for(let i=0;i<n;i++)
      tile(color===gold?'plain':'paint',end(i/n,-.5),end(i/n,.5),end((i+1)/n,.5),end((i+1)/n,-.5),pad+.014,color);
  }
  for(const [dir,a,pitch,slope,bays] of rows)for(let i=0;i<=bays.length;i++){
    const d=a+pitch*i;
    line(dir*4,d-dir*2.7*slope,dir*9.4,d+dir*2.7*slope,.102);
  }
  for(const u of [-6.7,-4.16])line(u,436.8,u,446.96,.14,gold);
  for(let i=0;i<4;i++){
    const z=436.8+i*2.54;
    line(-4.16,z,-6.7,z+2.54,.105,gold);
    line(-6.7,z,-4.16,z+2.54,.105,gold);
  }
  for(const z of [436.8,446.96]){
    line(-6.7,z,-4.16,z,.14,gold);
    const x=axis(z)-4.74,y=e.ground(x,z)+pad;
    e.box('metal',x,y,z,.52,.08,.52,iron);
    for(let j=0;j<4;j++)e.box('metal',x,y+.08+j*.147,z,.39,.147,.39,j%2?gold:iron);
    e.solid(x,z,.48,.48);
  }
  const x=axis(441.88)-5.46,z=441.88,y=e.ground(x,z)+pad;
  e.cyl('metal',x,y,z,.32,.062,chalk);
  e.cyl('metal',x,y,z,.031,.91,chalk);
  e.box('metal',x,y+.56,z,.89,.56,.059,chalk,1.75);
  e.sign(['消防通道','禁止停车'],x+.035,y+.84,z-.006,1.75,.85,.52,
    {streetPlate:true,bg:'#20578a',fg:'#f6f6ef',glow:.09,fill:.75});
  e.solid(x,z,.4,.86);
}

// Square porch by the end of the tennis fence. Leave a straight lane
// between the folded barrier and the raised arm for the manual ride.
function lodge({ground,box,buf,lin,solid,canopyLamps}){
  const x=-1091.76,z=443.05,y=ground(x,z)+.25;
  const sand='#c8b7a5',stone='#e0d6c4',window='#395452';
  const b=(u,h,v,w,H,d,c,mat='plain')=>box(mat,x+u,y+h,z+v,w,H,d,c);
  b(0,-.52,0,3.67,1.22,3.76,sand);
  b(0,.7,0,3.54,1.87,3.63,window);
  b(0,2.57,0,3.72,.57,3.77,stone);
  b(0,3.14,0,4.08,.17,4.13,sand);
  b(0,3.31,0,4.36,.103,4.42,stone);
  // The tennis-side view shows a row of dark recesses above a
  // continuous pale lip. Repeat the pattern on the hidden returns.
  // Put the flush glazing bars and reveals into the same metal batch.
  const face=buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const panel=(u,h,w,H,t,c)=>{
      const p=(q,r)=>[x+a*t+b*q,y+r,z+b*t-a*q];
      face.quad(p(u-w/2,h),p(u+w/2,h),p(u+w/2,h+H),p(u-w/2,h+H),[a,0,b],uv,lin(c));
    };
    const windowFace=a?1.784:1.829,frieze=a?1.87:1.895;
    for(let j=-1;j<=1;j++)panel(j*.82,.70,.052,1.85,windowFace,stone);
    panel(0,2.21,3.14,.072,windowFace+.007,stone);
    // A second, finer grid lies behind the broad pale window frames.
    for(const h of [1.21,1.7])panel(0,h,3.12,.025,windowFace-.007,'#212f34');
    for(let j=-3;j<=3;j++){
      panel(j*.48,2.721,.307,.263,frieze,'#675b50');
      panel(j*.48,2.768,.307,.216,frieze+.006,'#403c36');
    }
    panel(0,2.635,3.68,.064,frieze+.009,chalk);
  }
  for(const s of [-1,1]){
    b(s*1.69,.48,-1.69,.338,2.18,.338,stone);
    b(s*1.69,.48,1.69,.338,2.18,.338,stone);
    for(const h of [.63,2.55]){
      b(s*1.81,h,0,.17,.052,3.73,sand,'metal');
      b(0,h,s*1.84,3.73,.052,.17,sand,'metal');
    }
  }
  solid(x,z,3.67,3.76);
  const post=-1096;
  for(const side of [-1,1]){
    const Z=436.3+3.32*side,Y=ground(post,Z)+.15;
    box('metal',post,Y,Z,.42,1.03,.39,gold);
    box('metal',post,Y+.82,Z,.435,.14,.401,iron);
    solid(post,Z,.43,.41);
    for(let i=0;i<8;i++)box('metal',post,Y+.99+i*.37,Z,.105,.373,.098,i%2?chalk:'#c24536');
    canopyLamps?.push({x:post,z:Z,h:3.96});
  }
  for(let j=0;j<3;j++){
    const X=-1093.39+j*1.41;
    box('metal',X,y+3.22,z-2.06,.36,.03,.17,'#fff8dc');
  }
}

function garden(e){
  const {ground,box,cyl,solid}=e;
  const items=[];
  function row(p,q,c,width,height){
    const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.28);
    for(let j=0;j<=n;j++){
      const x=p[0]+(q[0]-p[0])*j/n,z=p[1]+(q[1]-p[1])*j/n;
      cyl('plain',x,ground(x,z)-.04,z,width*.52,height+.035*Math.sin(j*5),c[j%3],7,width*.48);
    }
  }
  const lime=['#98ad42','#829f39','#8baf49'],red=['#792e40','#733140','#8c4051'];
  // The lower lime bed rounds the corner in front of the wine-coloured bed.
  for(const k of [0,1]){
    let prev;
    for(let i=0;i<=14;i++){
      const a=Math.PI*.5*i/14,r=7.52-.84*k;
      const p=[-1096.95-r*Math.cos(a),422.18+r*Math.sin(a)];
      if(prev)row(prev,p,k?red:lime,.73,.42+.14*k);
      prev=p;
    }
  }
  for(const [a,b] of [[[-1097,429.67],[-1090,429.44]],[[-1101.9,422.13],[-1095.65,423.75]],
    [[-1122,427.25],[-1119,427]],[[-1122.4,446.15],[-1119,446.3]]])row(a,b,lime,.82,.58);
  for(const [i,[x,z,k,s]] of [
    [-1101,421,1,1.17],[-1095.7,426.9,1,1.11],[-1090,425.9,1,.99],
    [-1120.16,432.13,1,.78],[-1120.22,437.94,1,.86],[-1122.2,427.65,1,1.28],
    [-1096.9,443.5,0,.84],[-1098.56,446.38,0,.87]
  ].entries())items.push({x,z,k,s,azimuth:i*.842,stretch:1.07,c:[.87,.96,.75]});
  // Palms behind the angled cars, opposite a low clipped border.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const z=394.68+6.07*i,x=axis(z)+side*10.86;
    items.push({x,z,k:side>0?1:0,s:.86+.16*Math.sin(3*i+.46),stretch:1.04,
      azimuth:i*1.67,c:[.89,.95,.83]});
  }
  // Low strap-leaf beds at the north end of the fire lane.
  for(const s of [-1,1]){
    for(let i=0;i<13;i++){
      const x=-1119.84-.38*Math.sin(i*3.82),z=435.64+s*(1.53+(s>0?.118:.169)*i);
      items.push({x,z,k:2,s:.55+.29*Math.cos(i*5),c:[.52,.91,.45]});
    }
    for(let j=0;j<33;j++){
      const z=441.88+s*(3.66+j*.206);
      box('metal',-1122.02,ground(-1122.02,z)+.08,z,.04,1.77,.026,iron);
    }
    for(const h of [.21,1.62,1.82]){
      const z=441.88+s*6.97;
      box('metal',-1122.02,ground(-1122.02,z)+h,z,.055,.056,6.71,iron,0,.035);
    }
    solid(-1122.02,441.88+s*6.97,.075,6.69);
  }
  // Upper loop of the western fire gate.
  for(const side of [-1,1]){
    const x=-1122.02,z=441.88+side*3.33,y=ground(x,z);
    box('plain',x,y-.26,z,.62,2.8,.62,'#cbb8a5');
    box('plain',x,y+2.54,z,.73,.15,.75,'#e2cfb4');
    solid(x,z,.62,.62);
  }
  for(let j=-13;j<=13;j++){
    const z=441.88+j*.212;
    box('metal',-1122.02,ground(-1122,z)+.055,z,.051,1.86,.028,iron);
  }
  for(const h of [.17,.31,1.57,1.78])box('metal',-1122.02,ground(-1122,441.88)+h,441.88,.08,.053,6.1,iron);
  solid(-1122.02,441.88,.11,6.11);
  return items;
}
export function makeBreezeJunction(e){
  breezeNorthGate(e);
  breezeAnnex(e);
  parking(e);
  lodge(e);
  return [...breezeParking(),...garden(e)];
}

// Looking south towards the fire lane, two round lids face a square hatch.
export function breezeCastings(r,surface,buf,lin){
  streetCastings(r,surface,buf,[],[[828.78,1.11],[830.39,1.04]]);
  inspectionHatch(buf('plain',-1112,427),surface,lin,830.91,-1.18);
}
