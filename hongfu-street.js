// Edges, barriers, castings, planting and street furniture of 鸿福路 from
// the street views of 28 December 2022. Stop IDs, and what is inferred,
// are in docs/street-view-hongfu.md. Coordinates are game metres.
import {directionBoard} from './xueyuan-crossing.js';
import {north as N,south as S} from './hongfu-plan.js';
import {streetEdge,streetHedge,ironFence} from './street-edge.js';
import {streetBarriers} from './street-barriers.js';

const level=.165,up=[0,1,0],half=Math.PI/2;
const cement=[.83,.81,.76],soil=[.34,.27,.19],brick=[.62,.38,.30];
const lime=[1.9,1.62,.3],leaf=[.86,1.02,.42],dark=[.52,.68,.32];
const walk=[[1.9,'lane',cement]];
const bed=[[1.9,'lane',soil,.1]];

// The south kerb swings in towards the 学院路 corner.
const southLine=[[-88,S],[196,S],[226,-585.3]];
const southZ=x=>x<196?S:S-(x-196)*1.1/30;
const edges=[
  {line:[[-88,N],[31,N]],out:-1,walk},
  {line:[[46.2,N],[149.5,N],[151.6,-604.3],[152.2,-607],[152.2,-614]],out:-1,walk},
  // A stone-edged planter, with no footway, in front of 活力花园二期.
  {line:[[162.5,N-.6],[163.3,N],[199.4,N],[201.7,-604.1],[207.4,-608.45]],out:-1,kerb:'brown',rise:.34,walk:bed,solid:true},
  // Traffic island between the slip road and the stripes.
  {line:[[212.9,-603.9],[213.6,N],[222.3,N],[223.3,-604.2],[223.5,-612.6]],out:-1,kerb:'plain',walk:[]},
  {line:[[212.9,-603.9],[222.6,-612.8],[223.5,-612.6]],kerb:'plain',walk:[]},
  {line:[[-88,S],[94.3,S]],kerb:'band',walk:[[1.9,'lane',cement]]},
  {line:[[105.6,S],[196,S],[226,-585.3]],kerb:'band',walk:[[1.9,'lane',cement]]}
];

const hedges=[
  {a:50.5,b:66,z:N-2.05,width:.75,height:.85,colour:lime},
  {a:95,b:106,z:N-2.05,width:.75,height:.8,colour:leaf},
  {a:117,b:137.7,z:N-1.95,width:.95,height:.85,colour:lime},
  {a:164.2,b:200.6,z:N-.78,width:.8,height:.78,colour:lime},
  {a:201.2,b:206.9,z:x=>-604.9-(x-201.2)*.8,width:.95,height:.78,colour:lime},
  {a:213.9,b:217.1,z:-604.35,width:1.2,height:.62,colour:dark},
  {a:220.9,b:223,z:-604.75,width:1.7,height:.66,colour:dark},
  {a:218,b:223,z:x=>-608.1-(x-218)*.62,width:1.1,height:.7,colour:dark},
  {a:33,b:66,z:S+2.1,width:.7,height:.62,colour:lime},
  {a:204.5,b:226,z:x=>southZ(x)+1.75,width:.7,height:.72,colour:dark},
  {a:113.4,b:204,z:x=>southZ(x)+2.15,width:1.05,height:1.78,colour:[1.3,1.34,.5]}
];
const fences=[
  {line:[[50.2,N-3.1],[75.6,N-3.1]],base:.5,iron:1.6,pitch:8,emblem:true},
  {line:[[82,N-3.1],[94.2,N-3.1]],base:.5,iron:1.6,pitch:12.2,emblem:true},
  {line:[[94.2,N-3.1],[135.4,N-3.1]],base:.5,iron:1.6,pitch:8.7,emblem:true},
  // The walk-ups of 绿怡居 and their white tiled piers.
  {line:[[31.5,S+2.7],[91,S+2.7]],base:.6,iron:1.45,pitch:7.4,wall:'#d9d7d0',stone:'#e2e0d9'},
  {line:[[113,S+2.95],[196,S+2.95],[226,-582.4]],base:.35,iron:1.55,pitch:10,pier:[.46,.46,2.35],stone:'#d6d2c6'}
];

const blocks=(a,b,z,pitch,o)=>({type:'blocks',line:[[a,z],[b,z]],pitch,...o});
const barriers=[
  {type:'blocks',at:[[65.6,-602.8],[71.8,-602.5]]},
  {type:'blocks',at:[[76.1,-602.1],[80.4,-600.1],[85.2,-602.1],[89.1,-602.6],[93.5,-602.7],[97.6,-602.7],[101.6,-602.7]],
    link:'tape',height:.09},
  {type:'rail',line:[[90,N-1.9],[95.7,N-1.9]],base:.285},
  blocks(113.5,142.7,N+.7,3.5),
  blocks(164,199,N+.5,7),
  blocks(-70,92,S-.55,6.4),
  {type:'blocks',line:[[107,S-.55],[196,S-.55],[224,-585.75]],pitch:6.1},
  // Centre of the approach to 学院路, on the double yellow line.
  {type:'blocks',line:[[180.4,-595.85],[211.6,-595.85]],pitch:6.5,link:'bar'},
  {type:'frame',at:[[176.4,-595.7,half]],width:.9,height:1.25},
  {type:'frame',at:[[213,-595.9,half]],width:.62,height:1.15,board:[.03,.12,.33]},
  {type:'cone',at:[[213.5,-596.35],[213.9,-595.95]]},
  // Mouth of 绿怡东路.
  {type:'cone',at:[[95.2,-584.9],[96.9,-583.6],[98.7,-583.1],[101.6,-583.5]]}
];

// Lids in the carriageway, [x, z], and gully grates.
const lids=[[61.7,-586.3],[69.9,-592.1],[74.5,-597.3],[77.3,-597.6],[79.5,-596.3],[94.3,-597.3],
  [96.2,-597.9],[99.3,-595.8],[93.2,-594.3],[92.3,-592.8],[98.7,-593],[118.3,-595.3],[126.7,-596.6],
  [106.5,-599.8],[136.3,-598.7],[138,-595.1],[132.6,-593.3],[134,-587.8],[157.8,-599.3],[161.5,-592.3],
  [165.7,-593.3],[171,-597.3],[216,-601.3],[218,-585.9],[250.6,-588.1]];
const trenches=[[83.9,87.8,-602.4,-599.7],[151.6,155.5,-601.1,-598.9],[163.8,167,-588.9,-586.6]];
// Cut and filled slabs: x, z, x, z, shade.
const repairs=[[81,-601.4,117,-599.9,.56],[60.8,-587.2,62.7,-585.3,.8],[73.4,-598.5,80.6,-595.3,.86],
  [93,-598.9,97.4,-596.5,.74],[117.3,-596.3,119.3,-594.3,.82],[125.8,-597.5,127.7,-595.7,.72],
  [134.9,-599.8,139.2,-594,.9],[160.3,-593.6,167,-591.2,.8],[150.2,-600.9,159,-598.8,.7],[207,-593.1,211.2,-590.7,.86]];

// Broadleaf shade trees carry a crown, palms a fan flag.
const tree=(x,z,s,crown,c,o)=>({k:0,x,z,s,crown,c,...o});
export function hongfuTrees(){
  const items=[],green=[.62,.76,.52],gold=[1.3,1.12,.5];
  // Mango-like crowns on the south side lean over the kerb lane.
  for(let i=0;i<21;i++){
    const x=114.8+i*5.6;
    if(Math.abs(x-215)<2.5)continue;
    items.push(tree(x,southZ(x)+2.35,1.24+.1*Math.cos(i*2.3),i%4===2?1:0,green,{azimuth:i*2.1,stretch:1.02+.06*Math.sin(i*1.7)}));
  }
  for(const [i,x] of [33,40.5,47,54,61,68.5,76,83,90].entries())
    items.push(tree(x,S+1.35+(i%3)*.5,1.34+.12*Math.sin(i*2),i%3?1:0,green,{azimuth:i*1.9}));
  for(let i=0;i<11;i++)items.push(tree(-84+i*10.4,S+1.35,1.0+.08*Math.sin(i*2.7),i%3?0:1,green,{azimuth:i*2.6}));
  // Layered terminalia in the planter, turning in December.
  for(let i=0;i<7;i++)items.push(tree(165.6+i*5.9,N-1.3,1.0+.05*(i%3),1,gold,{azimuth:i*1.3,stretch:.86}));
  items.push(tree(214.3,-604.5,1.5,0,green,{azimuth:1.1,stretch:.9}));
  items.push({k:2,x:217.5,z:-607.4,s:1.1,c:[1.2,1.15,.3],lift:.3,azimuth:1});
  // Estate side of the north fence.
  items.push(tree(61,N-3.9,.86,1,gold,{azimuth:.4}),tree(110.4,N-2.5,.94,1,[1.05,1.02,.5],{azimuth:2.2}));
  for(const [i,x] of [53,69,96.5,102.5,114,117.5,122,128,133.5].entries())
    items.push(tree(x,N-4.9-(i%2)*1.5,1.0+.08*(i%3),i%2,green,{azimuth:i*2}));
  for(let i=0;i<12;i++)items.push(tree(-80+i*9.6,N-3.2-(i%2),.84+.05*(i%3),i%2,green,{azimuth:i*1.7}));
  // Loose shrubs behind the railings, thicker east of the stripes.
  for(let i=0;i<9;i++)items.push({k:2,x:51.5+i*2.9,z:N-4.5-(i%2)*.7,s:1.15+.3*(i%3),c:i%4?[.8,1,.5]:[1.3,1.2,.4],azimuth:i*2});
  for(let i=0;i<17;i++)items.push({k:2,x:94.8+i*2.45,z:N-4.3-(i%3)*.6,s:1.9+.45*((i*5)%4),c:i%5?[.6,.82,.4]:[1.05,1.1,.4],azimuth:i*2.3,stretch:1.25});
  for(const x of [76,79.5,83])items.push({k:1,x,z:N-5.3,s:.66+x%2*.08,azimuth:x});
  for(const [i,x] of [165.4,168.3,171,174.4,177.2,180.5,183.3,186.6,189.5,192.6,194.8,198.4].entries())
    items.push({k:2,x,z:N-.95-(i%2)*.5,s:1.3+.2*(i%3),c:[2.1,1.7,.22],lift:.42,azimuth:i});
  for(const [x,s] of [[20,157],[48,157],[82,157],[146,157]])items.push({k:3,x,z:x<100?S+1.35:S+.4,s:s/100});
  for(const [x,s] of [[-20,471],[14,471],[53,471],[107,471]])items.push({k:3,x,z:N-.42,s:s/100});
  return items;
}
// Generic roadside planting and lamps that the pictures do not show.
export const hongfuClear=t=>t.k<4&&t.x>-92&&t.x<230&&t.z>-609.5&&t.z<-580.6;

function paint({buf,ground},colour,batch='paint'){
  return (pts,h=.016)=>{
    const p=pts.map(([x,z])=>[x,ground(x,z)+level+h,z]);
    buf(batch,...pts[0]).quad(...p,up,[[0,0],[0,1],[1,1],[1,0]],colour);
  };
}
function strip(draw,a,b,X,Z,w){
  const L=Math.hypot(X-a,Z-b),n=Math.ceil(L/1.5),nx=-(Z-b)/L*w/2,nz=(X-a)/L*w/2;
  for(let i=0;i<n;i++){
    const p=t=>[a+(X-a)*t,b+(Z-b)*t],[u,v]=p(i/n),[U,V]=p((i+1)/n);
    draw([[u-nx,v-nz],[u+nx,v+nz],[U+nx,V+nz],[U-nx,V-nz]]);
  }
}
// dir 1 points east. turn adds a hooked branch to the left or right.
function arrow(draw,x,z,dir,turn=0){
  const q=(...p)=>{
    const r=p.map(([u,v])=>[x+u*dir,z+v*dir]);
    draw(r);
  };
  q([-3,-.08],[-3,.08],[1,.08],[1,-.08]);
  if(turn>=0&&turn!==2)q([1,-.3],[1,.3],[3,.01],[3,-.01]);
  if(turn){
    const s=turn===2?1:turn;
    q([-.9,0],[-.9,.14*s],[.1,1*s],[.1,.8*s]);
    q([-.3,1.05*s],[.35,1.2*s],[.45,.5*s],[.3,.5*s]);
  }
}

function surface(env){
  const {buf,ground}=env,white=paint(env,[.70,.70,.67]),yellow=paint(env,[.56,.36,.07],'white');
  // Wide slotted covers over the cross drains.
  const dark=paint(env,[.045,.045,.045],'white');
  for(const [a,b,c,d] of trenches){
    const n=Math.round((b-a)/.42);
    for(let i=0;i<n;i++)strip(dark,a+.55+i*(b-a)/n,c,a+i*(b-a)/n,d,.085);
    strip(dark,a+.5,c,b+.3,c,.07);strip(dark,a-.1,d,b-.3,d,.07);
  }
  for(const [a,b,x,z,shade] of repairs){
    const n=Math.ceil((x-a)/2.4),m=Math.ceil((z-b)/2.4);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=(s,t)=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t/m;return [X,ground(X,Z)+level+.007,Z]};
      const P=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf('lane',a,b).quad(...P,up,P.map(([x,,z])=>[x*.21,z*.21]),[.43*shade,.44*shade,.45*shade]);
    }
  }
  for(const z of [-595.98,-595.72])strip(yellow,179.6,z,212.4,z,.13);
  strip(white,186,-591.3,212,-591.3,.13);
  strip(white,186,-586.35,212,-586.35,.13);
  strip(white,212.3,-595.5,212.3,-585.2,.36);
  for(let x=184;x<211;x+=6)strip(white,x,-598.9,x+2.4,-598.9,.14);
  arrow(white,208.6,-597.3,-1);arrow(white,208.6,-601.2,-1);
  strip(white,212.4,-603.75,206.9,-603.1,.14);strip(white,212.1,-604,207.6,-606,.14);strip(white,206.9,-603.1,207.6,-606,.14);
  arrow(white,207,-593.5,1,-1);arrow(white,207,-588.8,1);
  arrow(white,197,-593.5,1,-1);arrow(white,197,-588.8,1);
  for(const [x,z] of lids){
    const P=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*.42,ground(x+u*.42,z+v*.42)+level+.013,z+v*.42]);
    buf('laneIron',x,z).quad(...P,up,[[0,0],[0,1],[1,1],[1,0]],[1,1,1]);
  }
}

// Brick landing beside the stripes and the service road behind the planter.
function paving({buf,ground}){
  const slab=(a,b,x,z,h,tint)=>{
    const n=Math.ceil((x-a)/2.5),m=Math.ceil((z-b)/2.5);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=(s,t)=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t/m;return [X,ground(X,Z)+h,Z]};
      const P=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf('pave',a,b).quad(...P,up,P.map(([x,,z])=>[x*.45,z*.45]),tint);
    }
  };
  slab(109,N-2.05,116.6,N-.17,level+.117,[.8,.66,.55]);
  // Herringbone brick across the island, drawn as a fan of its corners.
  const island=[[213.2,-603.9],[213.7,-603.6],[222.2,-603.6],[223.1,-604.3],[223.3,-612.4],[222.6,-612.6]]
    .map(([x,z])=>[x,ground(x,z)+level+.113,z]);
  const B=buf('pave',218,-606);
  for(let i=1;i<island.length-1;i++){
    const o=B.nv;
    for(const p of [island[0],island[i],island[i+1]])B.v(...p,0,1,0,p[0]*.45,p[2]*.45,...brick);
    B.tri(o,o+1,o+2);
  }
  slab(163.3,-612.2,203.5,N-3.2,.1,[.62,.36,.29]);
  // Concrete ramp from the carriageway to the brick at the gate.
  const lane=(a,b,x,z,y,Y)=>{
    const n=Math.ceil((x-a)/2);
    for(let i=0;i<n;i++){
      const P=[[i,0],[i,1],[i+1,1],[i+1,0]].map(([s,t])=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t;return [X,ground(X,Z)+(t?Y:y),Z]});
      buf('lane',P[0][0],b).quad(...P,up,P.map(([x,,z])=>[x*.21,z*.21]),[.66,.65,.62]);
    }
  };
  lane(149.6,-604.05,163.2,N+.05,.121,level);lane(149.6,-608,152.45,-604.05,.118,.121);
}

// Two leaves of a travellers' palm face each other in one plane.
function ravenala({buf,ground,cyl},x,z,h,yaw){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw),B=buf('plain',x,z);
  cyl('plain',x,y-.1,z,.16,h*.38+.1,'#8c8467',6,.13);
  const p=(u,v,w=0)=>[x+c*u-s*w,y+v,z+s*u+c*w];
  for(let i=0;i<13;i++){
    const a=(i-6)*.2+.06*Math.sin(i*5),r=h*(.52+.1*Math.cos(a)),b=h*.38,u=Math.sin(a),v=Math.cos(a);
    const w=.25+.03*(i%3),t=i%2?.05:-.05,tint=i%3?[.075,.15,.03]:[.14,.21,.05];
    const q=(d,e,f=0)=>p(u*d-v*e,b+v*d+u*e-.12*Math.max(0,d-r*.5)*Math.abs(u),t+f);
    B.quad(q(0,-.035),q(0,.035),q(r*.5,.03),q(r*.5,-.03),[-s,0,c],[[0,0],[0,1],[1,1],[1,0]],[.42,.45,.2]);
    for(const k of [-1,1]){
      B.quad(q(r*.48,0),q(r*.62,w*k,.05),q(r*.9,w*k,.05),q(r,0),[-s,.3,c],[[0,0],[0,1],[1,1],[1,0]],tint);
    }
  }
}

// Fan palm with a bare trunk and stiff folded blades.
function fanPalm({buf,ground,cyl},x,z,h,r,tint){
  const y=ground(x,z)+h,B=buf('plain',x,z);
  cyl('plain',x,y-h-.1,z,.2,h+.1,'#8d867a',8,.15);
  for(let i=0;i<20;i++){
    const a=i*2.4,e=1.25-i*.096,c=Math.cos(a),s=Math.sin(a),R=r*(.9+.06*(i%4));
    const ce=Math.cos(e),se=Math.sin(e),o=B.nv,shade=.78+.3*((i*7)%5)/4,tilt=.5+.4*Math.sin(i*3);
    // Each blade is a folded fan on a stalk, turned a little to one side.
    const p=(u,v,w)=>{
      const V=v*Math.cos(tilt)-w*Math.sin(tilt),T=v*Math.sin(tilt)+w*Math.cos(tilt);
      return [x+c*(u*ce-T*se)-s*V,y+u*se+T*ce-.05*u*u,z+s*(u*ce-T*se)+c*V];
    };
    B.v(...p(R*.46,0,0),c*.3,.9,s*.3,0,0,...tint.map(k=>k*shade*.62));
    for(let k=0;k<=14;k++){
      const t=(k/14-.5)*3.9,q=R*(k%2?.55:.36),f=k%2?.05:-.05;
      B.v(...p(R*.46+Math.cos(t)*q,Math.sin(t)*q*.9,f-.16*q*q*Math.abs(Math.sin(t))),c*.3,.9,s*.3,0,0,...tint.map(k=>k*shade*(f>0?1.15:.82)));
    }
    // Wound to face down, where the street sees the lit underside.
    for(let k=1;k<=14;k++)B.tri(o,o+k+1,o+k);
    B.quad(p(0,-.025,0),p(R*.47,-.015,0),p(R*.47,.015,0),p(0,.025,0),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.4,.42,.25]);
  }
}

function slimLamp({box,ground},x,z,dir){
  const y=ground(x,z)+.2;
  box('metal',x,y-.1,z,.3,.25,.3,'#24272a');
  box('metal',x,y,z,.13,8.7,.13,'#24272a');
  box('metal',x,y+8.55,z+.75*dir,.11,.09,1.7,'#24272a',0,-.12*dir);
  box('white',x,y+8.58,z+1.25*dir,.2,.035,.72,'#e4e6e2',0,-.12*dir);
}
function cameraPole({box,ground},x,z,dir,h=6.2){
  const y=ground(x,z)+.2;
  box('white',x,y-.1,z,.17,h,.17,'#dddcd5');
  box('white',x,y+h-.3,z+.9*dir,.08,.08,1.9,'#dddcd5');
  for(const d of [.9,1.7])box('white',x,y+h-.52,z+d*dir,.14,.16,.34,'#efeee8');
  box('white',x+.15,y+1.9,z,.16,.5,.34,'#cfcec8');
}

// A round plate seen from both directions of the road, north and south.
function disc({buf},x,y,z,r,colour,lift=0){
  const B=buf('plain',x,z);
  for(const s of [1,-1]){
    const o=B.nv;
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      B.v(x+r*Math.cos(a),y+r*Math.sin(a),z+s*(.018+lift),0,0,s,0,0,...colour);
    }
    for(let i=2;i<14;i++)B.tri(o,o+(s>0?i-1:i),o+(s>0?i:i-1));
  }
}

// Shop and its bed at the gate of 活力花园二期, west of the water station.
function parkFront(env){
  const {box,cyl,ground,solid,walls}=env,F=-611,y=ground(142,F)+.12;
  const c=(x,b,z,w,h,d,k,m='plain')=>box(m,x,y+b,z,w,h,d,k);
  c(141.95,-.3,F-2.4,9.3,3.1,4.2,'#e9e5dc');
  // Fascia with three long slots, white return and a shallow canopy.
  c(141.95,2.75,F-2.2,9.5,.14,5.2,'#dcd8ce');
  c(141.95,2.89,F-2.2,9.3,.94,4.8,'#efece4');
  for(const x of [139.5,142,144.5]){
    c(x,3.3,F+.21,1.9,.27,.03,'#6f6d68');c(x,3.28,F+.24,1.9,.04,.05,'#f4f1ea');
  }
  // Brown plinth under the display window, stock behind the glass.
  c(141.5,-.1,F-.27,4.4,.86,.1,'#7d5f4f');c(141.5,.76,F-.22,4.5,.07,.2,'#d9d4c9');
  c(141.5,.83,F-.26,4.4,1.72,.07,'#39444a');
  for(let i=0;i<14;i++)c(139.5+i*.31,1.22,F-.2,.24,.32+.05*(i%3),.04,['#b9784d','#c9c3b4','#6d8f9d','#a5503f','#d2b86a'][i%5]);
  c(141.5,1.03,F-.19,4.4,.15,.03,'#3f9ac0');
  for(let i=0;i<5;i++)c(139.3+i*1.1,.83,F-.18,.06,1.72,.06,'#4a4742','metal');
  c(138.4,-.05,F-.25,1,2.5,.08,'#2e3131');c(137.5,.55,F-.24,.5,1.5,.06,'#e7e4da');
  c(144.9,-.1,F-.26,2,.86,.1,'#7d5f4f');c(144.9,.76,F-.27,2,1.8,.07,'#454f52');
  solid(141.95,F-2.4,9.3,4.2);
  // Round blue badge on a bracket.
  disc(env,146.6,y+3.35,F+.45,.45,[.05,.32,.52]);disc(env,146.6,y+3.35,F+.45,.33,[.62,.72,.74],.01);
  // White tiled panel that ends the railings.
  const Y=ground(136,N-3.1);
  box('plain',136,Y-.2,N-3.1,1.15,2.75,.42,'#e6e4dc');
  for(const h of [.55,1.05,1.55,2.05])box('plain',136,Y+h,N-2.88,1.15,.025,.02,'#bdbab1');
  solid(136,N-3.1,1.15,.42);
  // Low bed, clipped balls and three clumps of sword leaves.
  streetHedge(env,{a:139.6,b:149.6,z:N-3.2,width:2.3,height:.5,colour:[.5,.62,.3]});
  walls.push([139.6,N-2.05,149.6,N-2.05],[139.6,N-2.05,139.6,N-4.4],[149.6,N-2.05,149.6,N-4.4]);
  const ball=(x,z,r,k)=>{
    const g=ground(x,z);
    for(const [h,a,b] of [[0,.72,1],[.55,1,.93],[1.1,.93,.45]])cyl('hedge',x,g+.2+h*r,z,r*a,r*.56,k,9,r*b);
  };
  ball(144.5,N-5.4,.68,'#7f9a4d');ball(143.3,N-5.6,.6,'#5f4f45');
  for(const [x,h] of [[146,2.7],[147.4,2.5],[148.5,2.8]])swordLeaves(env,x,N-5.7,h);
  // Creeper over the east flank of the station.
  box('hedge',152.1,y-.3,F-4,1.1,3.1,4.6,'#7d9f50');
  // Two round plates on one post: no stopping, no entry for lorries.
  const px=146.8,pz=N-.42,p=ground(px,pz)+.2;
  box('metal',px,p-.1,pz,.07,2.75,.07,'#a9aba6');
  for(const [h,a] of [[2.4,[.05,.13,.4]],[1.78,[.8,.78,.74]]]){
    disc(env,px,p+h,pz,.3,[.52,.05,.04]);disc(env,px,p+h,pz,.235,a,.008);
  }
  for(const s of [1,-1])box('plain',px,p+2.37,pz+s*.045,.5,.05,.01,'#8f1f1a',0,0,.78);
  shareBike(env,144.4,N-1.74,.1);shareBike(env,145.7,N-1.76,-.06);
  // White street lamp with a short curved arm.
  const lx=135.2,ly=ground(lx,N-.45)+.2;
  cyl('white',lx,ly-.1,N-.45,.09,7.4,'#e3e3de',7,.055);
  box('white',lx,ly+7.2,N,.07,.07,1,'#e3e3de',0,-.35);box('white',lx,ly+7.36,N+.65,.2,.09,.55,'#eeeeea');
}

// Three play turrets look over the hedge of the kindergarten. The parts
// below the hedge are inferred from the faces above it.
function turrets(env){
  const {box,cyl,ground,solid,sign}=env,z=-574,g=ground(119,z);
  const b=(x,y,w,h,k,d=1.3,o=0)=>box('plain',x,g+y,z-o,w,h,d,k);
  for(const [x,h,tip] of [[121.6,4.25,5.45],[116.4,3.95,5.1]]){
    b(x,-.2,1.4,h-.05,'#a9c5d4');b(x,.9,1.42,.45,'#b7604b',1.32);b(x,h-.25,1.56,.2,'#b9a05c',1.46);
    cyl('plain',x,g+h-.05,z,1,tip-h,'#c9c3bd',4,.02);
    disc(env,x,g+h-.95,z-.66,.43,[.045,.035,.04]);
    solid(x,z,1.4,1.3);
  }
  const x=119.1;
  b(x,-.2,1.95,2.75,'#cf8038');b(x,2.55,1.96,.95,'#8f4d43',1.31);
  for(let i=0;i<5;i++)b(x,2.62+i*.18,1.98,.03,'#d2c3b0',1.33);
  b(x,3.5,1.96,1.15,'#c9a341',1.31);b(x,4.65,2.05,.36,'#d8d4cd',1.4);
  for(let i=0;i<5;i++)b(x-.86+i*.43,5,.24,.2,'#d8d4cd',1.4);
  for(const d of [-.48,.48]){b(x+d,3.1,.56,1.15,'#2b2624',.05,.67);b(x+d,1.5,.62,.9,d<0?'#d9d3c4':'#e1b04a',.05,.67)}
  b(x,1.35,1.9,.06,'#e6e0d4',.05,.68);b(x,1.4,.07,1.1,'#e6e0d4',.05,.68);
  cyl('plain',x+.35,g+5,z,.72,1.2,'#d3cfca',4,.02);cyl('plain',x-.62,g+5,z+.2,.36,.72,'#d3cfca',4,.02);
  solid(x,z,2,1.3);
  // Distance marker for the walking route on one green post.
  const X=117.4,Z=S+.42,y=ground(X,Z)+.2;
  box('metal',X-.5,y-.1,Z,.06,2.75,.06,'#3f8f66');
  for(const s of [1,-1])sign('5.6 km',X,y+2.3,Z+s*.03,s>0?0:Math.PI,.9,.5,{bg:'#1f7d62',fg:'#e9f3ee',glow:0,fill:.6,streetPlate:true});
}

function swordLeaves({buf,ground,cyl},x,z,h){
  const g=ground(x,z),B=buf('plain',x,z);
  cyl('plain',x,g-.1,z,.1,h*.45+.1,'#85745c',6,.07);
  for(let i=0;i<34;i++){
    const a=i*2.4,e=1.35-i*.055,l=.95+.12*(i%3),b=g+h*(.42+.22*(i%4)/3);
    const c=Math.cos(a),s=Math.sin(a),u=Math.cos(e)*l,v=Math.sin(e)*l,w=.045;
    B.quad([x-s*w,b,z+c*w],[x+s*w,b,z-c*w],[x+c*u+s*.01,b+v,z+s*u-c*.01],[x+c*u-s*.01,b+v,z+s*u+c*.01],
      [c*.3,.9,s*.3],[[0,0],[1,0],[1,1],[0,1]],i%3?[.13,.24,.06]:[.24,.36,.11]);
  }
}

// Parked hire bicycle, turquoise, without branding.
function shareBike({box,buf,ground},x,z,yaw){
  const y=ground(x,z)+.285,c=Math.cos(yaw),s=Math.sin(yaw),B=buf('plain',x,z),teal=[.09,.5,.47],grey=[.05,.055,.055];
  const p=(u,v,w)=>[x+c*u-s*w,y+v,z+s*u+c*w];
  const tube=(a,b,d,e,r,k)=>{
    const L=Math.hypot(d-a,e-b),m=-(e-b)/L*r,n=(d-a)/L*r;
    for(const w of [.022,-.022])B.quad(p(a+m,b+n,w),p(a-m,b-n,w),p(d-m,e-n,w),p(d+m,e+n,w),
      [-s*w*45,0,c*w*45],[[0,0],[1,0],[1,1],[0,1]],k);
  };
  for(const u of [-.52,.52]){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,b=a+Math.PI/6;
      tube(u+.3*Math.cos(a),.32+.3*Math.sin(a),u+.3*Math.cos(b),.32+.3*Math.sin(b),.025,grey);
    }
    for(let i=0;i<3;i++){const a=i*1.05;tube(u-.3*Math.cos(a),.32-.3*Math.sin(a),u+.3*Math.cos(a),.32+.3*Math.sin(a),.006,[.5,.5,.48])}
  }
  for(const l of [[-.52,.32,-.05,.3],[-.05,.3,.38,.62],[-.05,.3,-.2,.82],[-.52,.32,-.2,.68],[.52,.32,.36,.98]])tube(...l,.03,teal);
  tube(.36,.98,.28,1.04,.02,grey);tube(-.34,.84,-.06,.85,.04,grey);
  box('plain',x+c*.55,y+.72,z+s*.55,.34,.2,.3,'#25605c',-yaw);
  box('plain',x+c*.3,y+1.02,z+s*.3,.05,.03,.52,'#26292a',-yaw);
}

function furniture(env){
  const {box,ground,solid,sign,walls}=env;
  const at=(x,z)=>ground(x,z)+.02;
  // Green electrical cabinet.
  let x=67.4,z=N-2.6,y=at(x,z);
  box('plain',x,y,z,1.35,.18,.62,'#8f8b82');box('plain',x,y+.18,z,1.25,1.25,.52,'#3d7452');
  box('plain',x,y+1.43,z,1.35,.07,.62,'#356349');box('plain',x,y+.3,z+.27,.02,1,.02,'#24503a');
  solid(x,z,1.3,.6);
  // White pier with a narrow wicket, then the rendered booth beside it.
  x=76.6;z=N-3.1;y=at(x,z);
  box('plain',x,y-.1,z,.5,2.75,.5,'#dfdcd2');
  for(let i=0;i<6;i++)box('metal',x+.5+i*.16,y+.05,z,.03,2.1,.03,'#23282a');
  for(const h of [.12,1.1,2.1])box('metal',x+.9,y+h,z,1.05,.04,.04,'#23282a');
  x=80.1;box('plain',x,y-.1,z-.7,3.3,2.85,1.6,'#e7e5dd');box('plain',x,y+2.75,z-.7,3.6,.16,1.9,'#d4d1c8');
  for(let i=0;i<8;i++)box('plain',x-1.4+i*.4,y+2.05,z+.11,.24,.5,.03,'#5f605b');
  walls.push([76.3,z,78.5,z]);solid(x,z-.7,3.3,1.6);
  // Bus shelter: tube frame, curved roof, bench and one advertising case.
  x=86.1;z=N-1.35;y=ground(x,z)+.27;
  for(const d of [-2.1,0,2.1]){
    box('white',x+d,y-.1,z-.5,.09,2.55,.09,'#e9e9e4');
    box('white',x+d,y+2.3,z+.1,.07,.07,1.35,'#e9e9e4',0,-.16);
  }
  for(let i=0;i<3;i++)box('white',x,y+2.5-.06*(i-1)*(i-1)+.03*i,z-.45+i*.52,4.7,.035,.56,'#a9c3c6',0,-.16+.16*(i-1));
  box('metal',x-.6,y+.42,z-.3,2.6,.06,.36,'#9a9d9b');
  for(const d of [-1.7,.5])box('metal',x+d,y,z-.3,.05,.42,.3,'#9a9d9b');
  box('white',x+1.55,y+.35,z-.5,1.2,1.75,.14,'#dadcd8');box('white',x+1.55,y+.45,z-.42,1.04,1.55,.02,'#5d8ea6');
  solid(x,z-.5,4.3,.2);
  box('plain',88.9,y-.05,z-.3,.42,.85,.42,'#2b64a0');
  // Turquoise street names, one each way.
  const plate=(x,z,h=2.35)=>{
    const y=ground(x,z)+.2;
    for(const d of [-.62,.62])box('metal',x+d,y-.1,z,.06,h+.1,.06,'#b9bcb9');
    box('white',x,y+h-.52,z,1.35,.44,.05,'#1e8f8c');
    for(const s of [1,-1])sign('鸿福路',x,y+h-.3,z+s*.035,s>0?0:Math.PI,1.28,.38,{bg:'#178a88',fg:'#ffffff',glow:0,fill:.78,streetPlate:true});
  };
  // Hanging name plate, notice pillar, signal and blank board on the island.
  {
    const x=221.6,z=-605.3,y=ground(x,z)+.27;
    box('metal',x,y-.1,z,.1,3.3,.1,'#3a3f42');box('metal',x-.45,y+3.05,z,.95,.06,.06,'#3a3f42');
    box('white',x-.5,y+2.3,z,.86,.66,.04,'#5fb3ab');
    for(const s of [1,-1])sign('鸿福路',x-.5,y+2.66,z+s*.03,s>0?0:Math.PI,.8,.56,{bg:'#58aea6',fg:'#eefaf6',glow:0,streetPlate:true,draw:streetPlate});
    box('white',222.7,y-.1,-606,.62,1.85,.12,'#35408c');box('white',222.7,y+1.12,-606,.56,.56,.14,'#e6e6ee');
    box('white',223,y-.1,-604.5,.17,5.6,.17,'#3d8d72');box('metal',222.75,y+3.9,-604.3,.32,1.05,.26,'#1e2423');
    box('metal',219.2,y-.1,-611.1,.06,1.7,.06,'#3d8f63');box('metal',221.4,y-.1,-611.6,.06,1.7,.06,'#3d8f63');
    box('white',220.3,y+.45,-611.35,2.25,1.15,.05,'#3d8f63',.22);box('white',220.3,y+.5,-611.32,2.13,1.03,.06,'#dfe2dd',.22);
    box('metal',217,y-.1,-608.9,.12,7.6,.12,'#8d918f');box('metal',217,y+7.4,-608.2,.09,.08,1.5,'#8d918f');
    solid(222.7,-606,.62,.2);solid(223,-604.5,.3,.3);solid(220.3,-611.35,2.3,.3);solid(x,z,.2,.2);
  }
  plate(89.2,N-2.35);turrets(env);
  cameraPole(env,106.3,N-.5,1);cameraPole(env,182.8,S+.42,-1,4.3);
  box('plain',107.9,ground(107.9,N-.48)+.25,N-.48,.42,.86,.42,'#26282a');
  parkFront(env);
  for(const x of [167.4,193.2])slimLamp(env,x,N-1.6,1);
  // The direction board faces both ways at the head of the chain.
  for(const s of [1,-1])sign('',213+s*.03,ground(213,-595.9)+.92,-595.9,s*half,.5,.62,
    {bg:'#1e3052',draw:directionBoard,streetPlate:true,glow:.05});
  for(let i=0;i<3;i++)box('plain',231.9,ground(231.9,-583.6)+.1,-583-i*.62,.05,2.3,.5,['#a8474b','#b9655f','#a13f45'][i]);
  for(const [x,h,a] of [[98.6,7.2,.2],[102.6,7.8,-.3],[118.6,7.4,.1],[124.6,8.1,.35],[130.2,7.6,-.2]])
    ravenala(env,x,N-5.2,h,a);
  for(const [x,h,r] of [[49.3,10.6,3.3],[52.6,9.2,3.1]])fanPalm(env,x,N-4.6,h,r,[.5,.6,.54]);
  for(const [x,h,r] of [[136.7,11.6,3],[141.1,10.9,3]])fanPalm(env,x,N-5,h,r,[.33,.43,.34]);
  // Painted signs at the mouth of 绿怡东路: speed limit and no horn.
  for(const [x,c] of [[93.4,[.5,.04,.03]],[106.9,[.5,.04,.03]]]){
    const z=S+.42,y=ground(x,z)+.2;
    box('metal',x,y-.1,z,.07,2.9,.07,'#b4b6b2');
    for(const h of x<100?[2.45,1.8]:[2.4]){
      disc(env,x,y+h,z,.29,c);disc(env,x,y+h,z,.21,[.8,.8,.77],.008);
    }
  }
  // Blue and white name board between the corner hedge and the stripes.
  box('white',227.2,ground(227.2,-583.8)+.1,-583.8,.08,1.5,.9,'#2f6fb0');
}

function streetPlate(g,w,h){
  g.save();g.scale(w/80,h/56);
  g.fillStyle='#58aea6';g.fillRect(0,0,80,56);
  g.fillStyle='#effaf7';g.textAlign='center';g.textBaseline='middle';
  g.font='600 17px "Noto Sans SC","PingFang SC",sans-serif';
  for(const [i,c] of [...'鸿福路'].entries())g.fillText(c,16+i*24,22);
  g.font='600 9px Georgia,serif';g.fillText('GRAND ROAD',40,43);
  g.restore();
}

export function hongfuStreet(env){
  if(env.roads[569]?.finish!=='hongfu')return [];
  for(const e of edges)streetEdge(env,{...e,walls:env.walls});
  for(const h of hedges)streetHedge(env,h);
  for(const f of fences)ironFence(env,f);
  surface(env);paving(env);
  streetBarriers(env,barriers);
  furniture(env);
  return hongfuTrees();
}
