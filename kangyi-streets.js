import {ovalWalk} from './kangyi-oval-walk.js';
// 康怡居, inside the estate. The first and third streets reach the avenue.
// The second and fifth stop behind the same line of fence and vegetation.
import {fifthWalk,fifthWalkLift} from './kangyi-fifth-walk.js';
import {kangyiStreetHedge} from './kangyi-verge.js';

const streets=[
  [494,'康怡一街',-150.6,809.7],[492,'康怡二街',-171.1,728.6],
  [490,'康怡三街',-151.3,647.1],[488,'康怡五街',-172.2,566],
  [496,'康怡六街',-381.9,481.8]
];
const chalk='#e6e4da',grey='#a7a69f',iron='#2d3437',rim='#616667';
const up=[0,1,0],fenceX=-167.19;
const walk=.096,parking=.084;
const pavement=[ // Bends around the trunks alongside the parked cars.
  [549,-164.42],[584,-164.42],[596.4,-163.35],[604,-164.42],[640,-164.42],
  [643.8,-165.52],[651,-164.47],[735,-164.47],[740.3,-163.88],[746,-164.47],
  [769,-164.47],[774.3,-163.84],[789.9,-163.69],[795,-164.32],[801.7,-165.55],
  [807,-164.47],[824,-164.47]
];
const width=.74;
const gateRows=[[644.46,649.98],[807.21,812.47]];
const runs=[[549,gateRows[0][0]],[gateRows[0][1],gateRows[1][0]],[gateRows[1][1],824]];
const sixth=[[-442.4,-436.4],[-432.7,-426.1],[-416.1,-410.1],[-410.1,-404.6],[-404.6,-399.05],[-395.05,-389.2]];
const sixthEdge=x=>482.2-(x+454)*.4/72.1-8.83;
function centre(z){
  let i=1;
  while(i<pavement.length-1&&pavement[i][0]<z)i++;
  const [a,x]=pavement[i-1],[b,X]=pavement[i];
  return x+(X-x)*(z-a)/(b-a);
}

export function kangyiStreetLift(x,z,site){
  if(!site||z<472||z>824||x> -162||x< -448)return 0;
  if(z>=553&&z<=559&&x< -230)return fifthWalkLift(x,z);
  if(z<475){
    const d=z-sixthEdge(x);
    return d>=-.52&&d<=0&&sixth.some(([a,b])=>x>=a&&x<=b)?parking:0;
  }
  if(x< -167||!runs.some(([a,b])=>z>=a&&z<=b))return 0;
  return Math.abs(x-centre(z))<=width?walk:0;
}

// Keep the generated shrubs in the planted gaps and clear the bays.
export function overKangyiBay({x,z,k},roads){
  if(k!==2||roads[496]?.n!=='康怡六街')return false;
  return kangyiParkingCut(x,z)||kangyiStreetLift(x,z,true)>0;
}

function point(W,x,z,h){return [x,W.ground(x,z)+h,z]}
function strip(W,m,pts,c){
  W.buf(m,pts[0][0],pts[0][2]).quad(...pts,up,pts.map(([x,,z])=>[x*.43,z*.43]),c);
}
function edge(W,a,b){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  const toe=([x,,z])=>point(W,x,z,-.05);
  W.buf('plain',a[0],a[2]).quad(toe(a),toe(b),b,a,[-dz/l,0,dx/l],
    [[0,0],[1,0],[1,1],[0,1]],[.48,.42,.38]);
}

function gardenPath(W){
  for(const [start,end] of runs){
    const row=(z,d,h=walk)=>point(W,centre(z)+d,z,h);
    for(let z=start;z<end;){
      const Z=Math.min(z+1.26,pavement.find(([b])=>b>z)?.[0]??end,end);
      for(const [a,b,c] of [[-width,-.64,[.49,.44,.35]],[-.64,.64,[.85,.78,.65]],[.64,width,[.49,.44,.35]]])
        strip(W,'pave',[row(z,a),row(Z,a),row(Z,b),row(z,b)],c);
      edge(W,row(z,-width),row(Z,-width));
      edge(W,row(Z,width),row(z,width));
      z=Z;
    }
    edge(W,row(start,width),row(start,-width));
    edge(W,row(end,-width),row(end,width));
  }
}

function pier(W,x,z,entry){
  const y=W.ground(x,z),w=entry?.43:.29,h=entry?1.95:1.58;
  const box=(d,H,b,c)=>W.box('plain',x,y+d,z,b,H,b,c);
  // Keep all faces of a pier in the same detail tile. The coping
  // closes the shaft. Keep the exposed shoulder of the wider plinth.
  const B=W.details?.batch('plain',x,z,W.Buf)??W.buf('plain',x,z);
  for(const [r,a,b,c] of [[w/2,-.18,h,chalk],[w/2+.04,-.1,.29,grey]]){
    const tint=W.lin(c),u=2*r/3,v=(b-a)/3;
    const uv=[[0,0],[u,0],[u,v],[0,v]];
    for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const p=(s,d)=>[x+r*i+j*s,y+d,z+r*j-i*s];
      B.quad(p(-r,a),p(r,a),p(r,b),p(-r,b),[i,0,j],uv,tint);
    }
    if(c===grey){
      const Y=y+b;
      B.quad([x-r,Y,z+r],[x+r,Y,z+r],[x+r,Y,z-r],[x-r,Y,z-r],up,
        [[0,0],[u,0],[u,u],[0,u]],tint);
    }
  }
  box(h-.1,.067,w+.06,grey);
  box(h,.106,w+.17,chalk);
  box(h+.106,.045,w+.073,grey);
  if(entry){
    box(h+.151,.064,w+.213,chalk);
    box(h+.215,.046,.28,iron);
    box(h+.261,.268,.18,'#bec8c3');
    box(h+.529,.064,.317,iron);
    for(const d of [-.097,.097])
      W.box('metal',x+.094,y+h+.26,z+d,.027,.268,.027,iron);
    W.box('metal',x+w*.5+.014,y+1.24,z,.043,.17,.11,iron);
    W.box('metal',x+w*.5+.043,y+1.32,z,.016,.037,.06,grey);
  }
}

function boundary(W){
  for(const [a,b] of runs){
    const count=Math.ceil((b-a)/5);
    for(let i=0;i<=count;i++){
      const z=a+(b-a)*i/count,Z=a+(b-a)*(i+1)/count,x=fenceX;
      const end=i===count||i===0;
      pier(W,x,z,end&&z!==549&&z!==824);
      if(i===count)break;
      const y=W.ground(x,z),Y=W.ground(x,Z);
      W.walls.push([x,z,x,Z]);
      W.box('plain',x,(y+Y)*.5-.19,(z+Z)*.5,.186,.66,Z-z,grey,0,Math.atan2(y-Y,Z-z));
      W.buf('walkupIron',x,z).quad([x,y+.45,z],[x,Y+.45,Z],[x,Y+1.53,Z],[x,y+1.53,z],
        [1,0,0],[[0,0],[(Z-z)/1.2,0],[(Z-z)/1.2,1],[0,1]],[.034,.031,.027]);
    }
    kangyiStreetHedge(W,[fenceX+.01,a+.25],[fenceX+.01,b-.25],1,0);
  }
}

function bench(W,z){
  const x=centre(z)-1.05,y=W.ground(x,z);
  for(const d of [-.64,.64])W.box('plain',x,y-.18,z+d,.35,.603,.132,grey);
  W.box('plain',x,y+.423,z,.416,.098,1.92,chalk);
  W.solid(x,z,.42,1.92,0);
}

// The photographs show closed leaves. Fold them against the inside
// verges so the original route through the gates remains rideable.
function openGate(W,[a,b],compact){
  for(const z of [a,b]){
    const x=fenceX-.2,L=(b-a)*.5-.184,y=W.ground(x,z)+.19;
    const bar=(d,h,w,H,D,c=iron)=>W.box('metal',x-d,y+h,z,w,H,D,c);
    for(const h of [0,.17,1.35,1.58])bar(L/2,h,L,.054,.062);
    for(const d of [0,L])bar(d,0,.083,1.65,.09);
    const n=compact?11:15;
    for(let i=1;i<n;i++)bar(L*i/n,.012,.032,1.602,.034);
    for(const h of [.22,1.29])bar(-.043,h,.19,.09,.102,rim);
    bar(L-.06,.81,.19,.25,.12,rim);
    W.walls.push([x-L,z,x+.24,z]);
  }
  // Move the striped marker from the painted box onto the shoulder.
  const X=-160.95,Z=a<700?a-.38:b+.38,Y=W.ground(X,Z);
  W.box('plain',X,Y-.09,Z,.46,.18,.46,iron);
  for(let i=0;i<5;i++)W.cyl('metal',X,Y+.09+i*.108,Z,.199-.025*i,.108,
    i%2?chalk:'#314359',10,.174-.025*i);
  W.solid(X,Z,.46,.46,0);
  // Yellow keep-clear box at the opening, between the angled cars.
  const z=(a+b)*.5,x=-159.41,h=1.34,w=1.88;
  function dash(u,v,U,V){
    const n=Math.ceil(Math.hypot(U-u,V-v)/.44),l=Math.hypot(U-u,V-v);
    const p=(i,d)=>point(W,x+u+(U-u)*i/n-(V-v)*d/l,z+v+(V-v)*i/n+(U-u)*d/l,.145);
    for(let i=0;i<n;i++)strip(W,'plain',[p(i,-.055),p(i,.055),p(i+1,.055),p(i+1,-.055)],[.82,.548,.083]);
  }
  for(const k of [-1,1]){
    dash(k*w,-h,k*w,h);dash(-w,k*h,w,k*h);
    dash(-w,k*h,w,-k*h);
  }
}

// Drainage at the back of the angled bays. Follow the road's
// shallow turn in z and the deeper setbacks in kangyi-parking.js.
function sixthStreet(W){
  for(const [a,b] of sixth){
    for(let i=0;i<8;i++){
      const row=(j,d,h=parking)=>{
        const x=a+(b-a)*j/8;
        return point(W,x,sixthEdge(x)+d,h);
      };
      for(const [d,e,c] of [[-.52,-.34,[.44,.409,.345]],[-.34,-.16,[.095,.102,.11]],[-.16,0,[.5,.487,.448]]])
        strip(W,'plain',[row(i,d),row(i,e),row(i+1,e),row(i+1,d)],c);
      edge(W,row(i+1,-.52),row(i,-.52));
      edge(W,row(i,0),row(i+1,0));
      if(!i&&!sixth.some(([,x])=>a===x))edge(W,row(0,-.52),row(0,0));
      if(i===7&&!sixth.some(([x])=>b===x))edge(W,row(8,0),row(8,-.52));
      if(i===2||i===6)for(let j=0;j<8;j++){
        const u=i+j/8;
        strip(W,'metal',[row(u,-.345,.089),row(u,-.155,.089),row(u+.06,-.155,.089),row(u+.06,-.345,.089)],
          [.27,.266,.248]);
      }
    }
  }
}

export function kangyiStreets(W,compact){
  if(!W.D.kangyi||!streets.every(([i,name,x,z])=>{
    const r=W.roads[i];
    const end=r?.p.at(-1);
    return r?.n===name&&r.p.length===(i===494?3:2)&&end[0]===x&&end[1]===z;
  }))return;
  boundary(W);
  gardenPath(W);
  fifthWalk(W);
  ovalWalk(W);
  for(const z of [566.85,729.12])bench(W,z);
  for(const opening of gateRows)openGate(W,opening,compact);
  sixthStreet(W);
  avenueBays(W);
  return true;
}

// Angled parking beside the avenue. Bay centres keep the survey's
// 2.9 m spacing, with breaks at the palms and the two gate mouths.
const groups=[[567.6,1],[576.3,1],[590.8,3],[602.4,9],[631.4,4],
  [669.1,9],[706.8,7],[732.9,6],[767.7,1],[782.2,2],[796.7,2],[817,3]];
const pitch=2.9,west=-162.18,lean=.377;
function east(z){
  if(z<647.1)return -156.59+(z-647.1)*1.2/333;
  if(z<809.7)return -156.59+(z-647.1)*.7/162.6;
  return -155.89+(z-809.7)*.1/39.8;
}
export function kangyiParkingCut(x,z){
  if(x<west||x> -155.8||z<564||z>826||x>east(z))return false;
  const u=z+lean*(x+159.4)+pitch*.5;
  for(const [start,n] of groups)if(u>=start&&u<=start+n*pitch)return true;
  return false;
}

function avenueBays(W){
  const pointAt=(s,u,h)=>{
    // u=0 is the back kerb, u=1 meets the outer edge of the avenue.
    const e=east(s-lean*(east(s)+159.4));
    const x=west+u*(e-west);
    return point(W,x,s-lean*(x+159.4),h);
  };
  function course(a,b,n,h,m,c){
    for(let i=0;i<n;i++){
      const A=i/n,B=(i+1)/n;
      strip(W,m,[pointAt(a,A,h),pointAt(b,A,h),pointAt(b,B,h),pointAt(a,B,h)],c);
    }
  }
  for(const [start,n] of groups){
    const left=start-pitch/2;
    for(let i=0;i<=n;i++){
      const s=left+i*pitch;
      if(!i||i===n){
        const u=i===0?1:0;
        edge(W,pointAt(s,u,.138),pointAt(s,1-u,.138));
      }
      const mark=s+(i===0?.052:i===n?-.052:0);
      course(mark-.05,mark+.05,5,.147,'paint',[.87,.854,.82]);
      if(i===n)break;
      course(s,s+pitch/2,5,.138,'lane',[.78,.757,.72]);
      course(s+pitch/2,s+pitch,5,.138,'lane',[.78,.757,.72]);
      const [,h,z]=pointAt(s,0,0),[,H,Z]=pointAt(s+pitch,0,0);
      W.box('plain',west-.072,(h+H)*.5-.15,(z+Z)*.5,.15,.371,Z-z,grey,0,Math.atan2(h-H,Z-z));
    }
  }
}
