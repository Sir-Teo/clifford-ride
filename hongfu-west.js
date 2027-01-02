// 鸿福路 between the roundabout and the gate of 活力花园, from the street
// views of 28 December 2022. Tables first, then the few fittings that no
// kit covers. Stop IDs and what is inferred: docs/street-view-hongfu.md.
import {north as N,south as S,slab} from './hongfu-plan.js';
import {streetEdge,streetHedge,ironFence} from './street-edge.js';
import {streetBarriers} from './street-barriers.js';
import {paint,strip,disc} from './street-marks.js';
import {denseTree,bareTree,travellersPalm} from './street-planting.js';
import {looseStrip} from './loose-planting.js';

const level=.165,half=Math.PI/2,cement=[.9,.81,.69],soil=[.42,.33,.22];
const walk=[[1.7,'lane',cement]];
// Kerb of the lay-by, west to east. The stone bed stands behind its walk.
const bay=[[-41.5,N],[-39.2,-604.3],[-37.6,-606.2],[.2,-606.4],[5,-605.1],[10,-604],[14.5,N],[20.6,N],[25.5,N]];
const edges=[
  // Nose of the long planted island, the slip lane behind it, then the road.
  {line:[[-120.5,-618.5],[-112,-611.9],[-107,-607.9],[-104.9,-606.6],[-103.5,-607.3],[-104.2,-609.4],[-116,-621.3]],out:-1,kerb:'worn',walk:[]},
  {line:[[-112,-627],[-103,-618.3],[-94.3,-609.8],[-90.4,-605.4],[-87,N],[-41.5,N]],out:-1,walk},
  {line:bay,out:-1,walk},
  {line:[[-120.5,-567],[-117.2,-573.5],[-114,-579],[-110,-582.4],[-104,-583.8],[-96,S],[-88,S]],kerb:'worn',walk:[[1.9,'lane',cement]]}
];
const fences=[
  {line:[[-53,N-5],[-.9,N-5],[9.5,-610.4],[18.5,-611.9],[28.6,-612.3]],base:.95,iron:2.1,pitch:9,pier:[.85,.6,3.7],
    stone:'#d6cdb9',emblem:true,slot:true,wire:true,tint:[.11,.095,.07]},
  {line:[[-88,S+2.7],[31.5,S+2.7]],base:.45,iron:1.75,pitch:6.35,pier:[.44,.44,2.75],wall:'#8f7d68',stone:'#d6d2c6',courses:'#a8a294',tint:[.085,.06,.04]}
];
const hedges=[
  {a:1,b:20.6,z:x=>-608.6+(x-1)*.13,width:1,height:.78,colour:[.5,.66,.27]},
  {a:20.6,b:28.6,z:x=>-606.05-Math.max(0,x-25)*.3,width:1,height:.78,colour:[.5,.66,.27]},
  {a:-37,b:.2,z:N-4.75,width:1,height:1.5,colour:[.4,.54,.24]},
  {a:-82.4,b:-77.6,z:-606,width:1.3,height:.62,gold:true},{a:-87,b:-85,z:-606,width:1.5,height:.68,gold:true},
  {a:-111.6,b:-104.2,z:x=>-608.4-(x+104.2)*-.55,width:.9,height:.55,colour:[.5,.64,.28]},
  {a:-120,b:-111.6,z:x=>-612.5+(x+111.6)*.78,width:.9,height:.55,colour:[.5,.64,.28]}
];
const pairs=[37.1,18.7,.4,-17.9,-36.3,-54.7];
const barriers=[
  {type:'blocks',at:[[21.2,-601.9],[15.6,-601.9]]},
  {type:'blocks',at:[[9,-601.8],[3.9,-601.5],[-1,-601.5],[-7.3,-601.5],[-13.6,-601.5],[-20.5,-601.5,2],[-25.5,-601.5],[-30.2,-601.5],
    [-35.4,-601.6],[-40.7,-602]],link:'tape',height:.37},
  {type:'bars',line:[[-18.9,-605.3],[-13.4,-605.3]]},
  {type:'blocks',at:[[43,S-.7],[48,S-.7],...pairs.flatMap(x=>[[x,S-.7,2],[x-6,S-.7],[x-12.2,S-.7]]),[-77.5,S-.7],[-84.7,S-.7],
    [-90.8,S-.7],[-98.4,-584.5],[-109.9,-583.2],[-113,-580.8],[-115.2,-577.8],[-118.2,-572.6]]},
  {type:'blocks',at:[[-92.2,-603.6],[-95.5,-604.9],[-98.6,-606.5],[-101.4,-608]]},
  {type:'cone',at:[[-91.5,-603.3],[-98.9,-584.2]]}
];
// Lids, slotted covers and cut slabs: see hongfu-street.js.
export const westLids=[[30.1,-598.9],[16.2,-597.2],[20.6,-598],[-9.3,-592.7],[-3.1,-597.8],[-26.7,-596.3],[-8.3,-592.1],
  [-30.4,-595.5],[-43.1,-592.4],[-57.5,-597.5],[-60,-588],[-84.5,-592.4],[-85.5,-597.3],[-102.8,-589.7],[-105.2,-599.1]];
export const westTrenches=[[21.3,25.2,-602.2,-599.6],[-35.2,-30.2,-602.6,-600],[-82.3,-79,-602.7,-600.4],[-119.6,-114.6,-582.3,-576.6]];
export const westRepairs=[[-40,-603,-27.3,-599.5,1.08],[24.5,-599.4,31.5,-597.4,.84],[-54.6,-598.4,-48.8,-595.2,1.07],
  [-44.5,-591.8,-41.4,-588,1.08],[-84,-595.4,-80,-592.3,1.08],[-99.5,-588.6,-96,-586.4,.84]];

const tree=(x,z,s,crown,c,o)=>({k:0,x,z,s,crown,c,...o});
const palm=(x,z,s,c,o)=>({k:1,x,z,s,c,azimuth:x*1.3,...o});
const shrub=(x,z,s,c,o)=>({k:2,x,z,s,c,azimuth:x*2.1,...o});
export function westTrees(){
  const green=[.5,.64,.4],dark=[.38,.5,.3],silver=[1.75,1.95,2.3],cane=[1.25,1.3,.5],rust=[2.3,1.05,.45],wine=[1.5,.5,.5],items=[];
  const dense=(...a)=>items.push(...denseTree(...a));
  // South side: one closed row of dark crowns over the walk, to the corner.
  for(let i=0;i<13;i++)dense(-87+i*9.2,S+1.6,1.38+.1*Math.sin(i*2.7),dark,{azimuth:i*2.6,crown:i%3?1:0,n:5});
  for(const [x,z,s] of [[-96,-579.5,1.5],[-103,-576.5,1.55],[-109,-573,1.5],[-98.5,-572,1.6]])dense(x,z,s,dark,{azimuth:x,n:5});
  // Ground cover and low growth under the railings there.
  for(let i=0;i<22;i++)items.push(shrub(-85+i*5.3,S+2.15+(i%3)*.12,.72+.3*((i*5)%3)/2,i%4?[.42,.56,.28]:[.8,.9,.4]));
  // Behind the lay-by: broad dark mangoes, one bright crown to the east.
  for(const [x,s] of [[-35,1.45],[-29,1.6],[-22.5,1.55],[-11.5,1.4]])dense(x,N-7.2,s,green,{azimuth:x,n:5,stretch:1.15});
  dense(-3.2,N-6.6,1.3,[.85,1.05,.42],{azimuth:2,n:5});dense(-44,N-7,1.1,[.95,1.05,.42],{azimuth:1});
  // A bed of loose shrubs fills the stone edge.
  for(let i=0;i<26;i++)items.push(shrub(-36.6+i*1.45,N-4.6+.15*Math.sin(i*2),1.2+.35*((i*7)%5)/4,i%4===1?[.95,1.1,.45]:[.6,.78,.36],{lift:.55,stretch:.95}));
  // Date and feather palms beyond the railings.
  for(const [x,z,s] of [[-9,-613,.95],[-5.5,-614,1.05],[3.5,-612.5,.8],[-48.6,-607.4,.95]])items.push(palm(x,z,s));
  // Garden before the gate: wine-red and green shrubs, a flowering tree in
  // thin tiers and two straight trunks.
  for(let i=0;i<17;i++)items.push(shrub(1.8+i*1.6,(i<12?-609.7+i*.2:-607.3)-(i%2)*.4,i%5===3?1.7:1.35+.3*(i%3),i%5===3||i%5===2?wine:green,{stretch:1.15}));
  for(const [x,z,s] of [[3,-610.6,2.4],[7.6,-610,2.7],[11.8,-609.3,2.5],[15.4,-609.8,2.6],[19,-608.7,2.2]])
    items.push(shrub(x,z,s,x===7.6?wine:[.62,.84,.34],{stretch:1.25}));
  items.push(tree(18.2,-609.4,1.15,3,[1.15,1.15,.42],{azimuth:1,stretch:1.1}),tree(9.8,-611.5,1.25,3,green,{azimuth:3,stretch:1.2}));
  for(const [x,z] of [[24.4,-608.3],[26,-609]])items.push(palm(x,z,1.05,undefined,{stretch:1.2}));
  // Rust-coloured tallow trees, then the palms before the low building.
  for(const [x,z,s] of [[-43.4,-608.3,.95],[-47.3,-609,1.05],[-50.4,-608.6,.9]])items.push(tree(x,z,s,3,rust,{azimuth:x,stretch:1.1}));
  for(let i=0;i<9;i++)items.push(shrub(-52+i*1.5,-606.5,1.05+.15*(i%3),wine,{stretch:.85}));
  for(const [x,z,s,t] of [[-82.6,-608.6,1.75,1.1],[-77.6,-609.4,1.5,1.2],[-71.6,-608,1.85,.95],[-67,-609.2,1.55,1.25],[-63.2,-608.2,1.5,1.2],[-86.2,-610,1.4,1.2]])
    items.push(palm(x,z,s,silver,{fanBed:true,stretch:t}));
  items.push(palm(-57.4,-607.6,1.1,[1.05,1.3,.75],{fanBed:true,stretch:1.5}));
  // Cane palms in close clumps, with their young growth, hide the low wall.
  for(const [i,x] of [-80.4,-78.3,-75.6,-73.6,-69.8,-65.6,-61.2,-59].entries()){
    for(const d of [-.8,0,.85])items.push(palm(x+d,-608-.5*Math.abs(d)-(i%2)*.6,.72+.09*((i*3+d*4)%3),cane,{stretch:.72+.13*((i+d*3+6)%3)}));
    items.push(shrub(x+.6,-609.3,2.3+.3*(i%3),[.9,1.05,.4],{stretch:1.5}),shrub(x-.9,-607.5,1.5,[.7,.95,.38],{stretch:1.3}));
  }
  for(let i=0;i<14;i++)items.push(shrub(-84+i*2.15,-606.6-(i%2)*.5,.9+.25*(i%3),i%4?[.5,.72,.3]:[.8,1,.4]));
  items.push(shrub(-51.9,-607.6,2.6,[.62,.86,.34],{stretch:1.5}));
  // Tall thin crowns and a bright feathery tree in the corner bed.
  for(const [x,z,s] of [[-97.4,-616.8,1.3],[-101,-622,1.45],[-106.5,-627,1.4],[-93.6,-622,1.3]])dense(x,z,s,[.45,.6,.4],{azimuth:x,n:5,stretch:1.55});
  dense(-90.6,-611.2,1.2,[.95,1.15,.45],{azimuth:2,n:4,stretch:1.1});items.push(shrub(-104.6,-608.6,1.5,green));
  for(let i=0;i<9;i++)items.push(shrub(-106.5+i*1.9,-624+i*1.85,1.7+.3*(i%3),[.42,.56,.3]));
  // Street lamps on the north kerb.
  for(const x of [13.2,-58])items.push({k:3,x,z:N-.42,s:4.71});
  return items;
}

// Shelter with a green barrel roof between two white arched ends. Each end
// is a ladder of two posts round a poster. Front side: dir.
function shelter({box,ground,solid},x,z,w,dir,benches){
  const y=ground(x,z)+.27,r=.98,arc=i=>(i-2.5)*.37;
  for(let i=0;i<6;i++){
    const a=arc(i);
    box('white',x,y+1.55+r*Math.cos(a),z+r*Math.sin(a),w,.03,.38,i%2?'#33705a':'#3f8068',0,a);
    for(const d of [-1,1])box('white',x+d*w/2,y+1.5+r*Math.cos(a),z+r*Math.sin(a),.09,.11,.4,'#e8eae5',0,a);
  }
  for(const d of [-1,1])box('white',x,y+2.06,z+d*.9,w,.07,.06,'#e8eae5');
  for(const d of [-1,1]){
    const X=x+d*(w/2-.1);
    for(const v of [-.42,.42])box('white',X,y-.1,z+v,.09,2.35,.09,'#e6e8e3');
    for(const h of [.62,1.62])box('white',X,y+h,z,.06,.07,.84,'#e6e8e3');
    box('white',X,y+.69,z,.035,.93,.72,'#c9cdbd');box('white',X,y+.85,z,.045,.62,.46,'#8f3f2c');
    solid(X,z,.15,.95);
  }
  if(benches){box('plain',x-.3,y+.4,z-dir*.35,1.35,.08,.4,'#bdbbae');for(const d of [-.5,.5])box('plain',x-.3+d,y-.05,z-dir*.35,.14,.46,.32,'#a9a79b');solid(x-.3,z-dir*.35,1.35,.4)}
}

// Green post with a plate that gives the distance along the walking route.
function milepost({box,ground,sign},x,z,text){
  const y=ground(x,z)+.2;
  box('metal',x,y-.1,z,.08,2.95,.08,'#2f9377');
  box('white',x-.5,y+2.02,z,.86,.5,.035,'#2b9a7e');
  for(const [u,h] of [[-.5,2.58],[-.2,2.64],[-.78,2.64]])box('metal',x+u,y+h,z,.3,.03,.03,'#2f9377',0,0,(u+.5)*2);
  for(const s of [1,-1])sign(text,x-.5,y+2.27,z+s*.022,s>0?0:Math.PI,.82,.46,{bg:'#2b9a7e',fg:'#eefaf4',glow:0,fill:.5,streetPlate:true});
}

// Low cream building behind the palms: louvred vents over a stone plinth.
// The survey has no outline for it, so its depth is an estimate.
function annex({box,buf,ground,solid,lin}){
  const a=-87,b=-53.6,z=-611.4,y=ground(-70,z),h=7.2,mid=(a+b)/2,w=b-a;
  box('plain',mid,y-.4,z-5,w,h+.4,10,'#efe6d3');box('plain',mid,y-.4,z-4.95,w+.16,1.55,10.1,'#a98a78');
  box('plain',mid,y+1.13,z-4.95,w+.24,.1,10.2,'#d9cdb8');
  for(const c of [2.9,4.7])box('plain',mid,y+c,z+.01,w,.05,.03,'#cbbfa8');
  box('plain',mid,y+h,z-4.9,w+.3,.22,10.3,'#f6f0e2');
  // Scrolled gables break the flat top.
  const B=buf('plain',mid,z),cream=lin('#f4eddd');
  for(const g of [-79,-70,-60.5])for(let i=0;i<8;i++){
    const at=t=>{const u=t*2-1;return [g+u*3,y+h+.2+1.25*Math.cos(u*half)**.8]},[p,q]=at(i/8),[P,Q]=at((i+1)/8),f=y+h+.15;
    B.quad([p,f,z+.1],[P,f,z+.1],[P,Q,z+.1],[p,q,z+.1],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],cream);
    B.quad([P,f,z-.2],[p,f,z-.2],[p,q,z-.2],[P,Q,z-.2],[0,0,-1],[[0,0],[1,0],[1,1],[0,1]],cream);
  }
  for(let i=0;i<9;i++){
    const x=-84.5+i*3.6;
    for(const [u,k] of [[1.75,1.5],[5,1.15]]){
      box('plain',x,y+u,z+.03,1.35,k,.05,'#5e5348');
      for(let j=0;j<7;j++)box('plain',x,y+u+(j+.4)*k/7,z+.07,1.35,.05,.05,'#8c8071');
    }
  }
  // Steps with a pale rail down to the walk.
  for(let i=0;i<5;i++)box('plain',-84.2+i*.34,y-.2,z+1,.36,1.1-i*.2,1.5,'#a79a8a');
  solid(mid,z-5,w,10);
  return [[a,z+1.7,b,z+1.7],y];
}

export function hongfuWest(env){
  const {box,buf,cyl,ground,solid,walls,sign}=env;
  for(const e of edges)streetEdge(env,{...e,walls});
  for(const f of fences)ironFence(env,f);
  for(const h of hedges)streetHedge(env,h);
  streetBarriers(env,barriers);
  const up=[0,1,0],sheet=(a,b,x,z,h,tint,mat='lane')=>{
    const n=Math.ceil((x-a)/2.4),m=Math.ceil((z-b)/2.4);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const P=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([s,t])=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t/m;return [X,ground(X,Z)+h,Z]});
      buf(mat,a,b).quad(...P,up,P.map(([x,,z])=>[x*.21,z*.21]),tint);
    }
  };
  // Lay-by, mouth of the closed lane and the beds behind the walks.
  sheet(-38.8,-606.5,15,-603.2,level-.004,slab);
  for(const [a,b,c,d] of [[[-104,-602.8],[-103.6,-609],[-94.3,-609.8],[-88,-602.8]],[[-103.6,-609],[-116,-621.3],[-112,-627],[-94.3,-609.8]]])for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const at=(s,t)=>{const p=k=>(a[k]*(1-t)+d[k]*t)*(1-s)+(b[k]*(1-t)+c[k]*t)*s,x=p(0),z=p(1);return [x,ground(x,z)+level-.005,z]};
    const P=[at(i/5,j/4),at(i/5,(j+1)/4),at((i+1)/5,(j+1)/4),at((i+1)/5,j/4)];
    buf('lane',a[0],a[1]).quad(...P,up,P.map(([x,,z])=>[x*.21,z*.21]),slab);
  }
  for(const [a,b,x,z] of [[-86.5,-611.2,-41.5,N-1.6],[1,-612.2,28.6,N-3.1]])sheet(a,b,x,z,.19,soil);
  // Pale stones behind the walk of the garden.
  for(let i=0;i<23;i++){const x=1.6+i*.85;box('plain',x,ground(x,-606)+.1,x<13?-608+(x-1.6)*.2:-605.6,.7,.19,.16,i%4?'#bdb6a6':'#a29b8c',-.18*(x<13))}
  // Wall of rough slabs round the bed of the lay-by.
  for(let i=0;i<76;i++){
    const x=-37.3+i*.5,z=N-4.15;
    box('plain',x,ground(x,z)-.1,z,.485,.98+.02*(i*7%3),.14,['#9c978b','#8b877d','#aaa498','#949084'][i*5%4]);
  }
  for(const x of [-37.5,.55])for(let i=0;i<2;i++)box('plain',x,ground(x,N-4.4)-.1,N-4.35-i*.5,.14,.98,.48,'#98938a');
  sheet(-37.4,N-5,.5,N-4.1,.85,soil,'pave');
  walls.push([-37.5,N-4.1,.6,N-4.1]);
  // New growth over the edge of that bed, in two layers.
  for(let a=-37;a<-1;a+=9.2)for(const [h,o,H] of [[.9,-3.98,.6],[1.35,-4.35,.5]])
    looseStrip(env,(t=>[a+t,ground(a+t,N-4)+h,N+o]),9.2,[0,1],{h:H,w:.5,tone:h>1?[.34,.45,.14]:[.19,.3,.08],seed:a*3+h*100});
  // Sheets and mesh that close some bays of the villa railings.
  for(let i=0;i<19;i++){
    const k=[0,1,1,2,0,2,1][i%7];
    if(k){const x=-85+i*6.29,z=S+2.84;box('plain',x,ground(x,z)+.42,z,5.8,1.72,.03,k===1?'#5d4634':'#2f5546')}
  }
  // Tufted ground cover along the kerb and ragged growth under the villas.
  const along=(z,h)=>(a,b)=>t=>[a+t,ground(a+t,z)+h,z];
  for(const [a,b] of [[-77,-69],[-69,-61],[-61,-53],[-53,-44]])
    looseStrip(env,along(N-2,.16)(a,b),b-a,[0,1],{h:.5,w:.7,tone:[.3,.38,.16],seed:a+500});
  for(let a=-87;a<30;a+=9)looseStrip(env,along(S+2.35,.1)(a,a+9),9,[0,-1],{h:.5,w:.5,tone:[.13,.2,.06],gaps:.25,seed:a+900});
  // Yellow and black triangles before the stripes, on a flat hump.
  {
    const dark=paint(env,[.05,.05,.045],'white'),gold=paint(env,[.56,.36,.06],'white'),a=-78.5,b=-76.7,m=(a+b)/2,n=17,w=(S-N-.5)/n;
    for(let i=0;i<n;i++){
      const z=N+.25+i*w,Z=z+w,c=z+w/2;
      dark([[a,z],[a,Z],[b,Z],[b,z]],.02);
      gold([[a,c],[a,Z],[m,Z],[m,Z]],.028);gold([[a,z],[a,z],[m,c],[m,z]],.028);
      gold([[m,z],[m,c],[b,c],[b,c]],.028);gold([[m,Z],[m,Z],[b,Z],[b,c+.05]],.028);
    }
  }
  shelter(env,-15.5,N-3.4,3.7,1);milepost(env,-12.4,N-3.4,'3.5公里');
  shelter(env,-102.5,S+2,3.1,-1,true);milepost(env,-100.2,S+1.7,'1.5公里');
  // Speed limit, no stopping and no horns on one green post.
  {
    const x=-105.5,z=S+1.9,y=ground(x,z)+.2;
    box('metal',x,y-.1,z,.08,3.3,.08,'#2f9377');
    for(const [h,c] of [[2.95,[.8,.8,.77]],[2.27,[.05,.13,.4]],[1.6,[.8,.8,.77]]]){
      disc(env,x,y+h,z,.32,[.55,.05,.04],.045,true);disc(env,x,y+h,z,.25,c,.053,true);
    }
    sign('30',x-.11,y+2.95,z,-half,.4,.36,{bg:'#e6e6e1',fg:'#22252b',glow:0,fill:.8,streetPlate:true});
    solid(x,z,.15,.15);
  }
  // Blue notice board at the corner, and its two leaves of small print.
  {
    const x=-87.7,z=-607.2,y=ground(x,z),yaw=-.42;
    box('white',x,y+.35,z,2.5,2.45,.07,'#4f9fc4',yaw);
    for(let i=0;i<9;i++)for(const d of [-.62,.62])box('white',x+d*Math.cos(yaw),y+.6+i*.23,z-d*Math.sin(yaw),.95-.13*(i*3%4),.05,.1,'#8cc4dc',yaw);
    for(const d of [-1.1,1.1])box('metal',x+d*Math.cos(yaw),y-.2,z-d*Math.sin(yaw)-.06,.06,2.9,.06,'#8a8f90');
    solid(x,z,2.3,.9);
    cyl('plain',-83.9,ground(-83.9,-605.4)+.1,-605.4,.11,.55,'#a3271f',8);cyl('plain',-83.9,ground(-83.9,-605.4)+.62,-605.4,.14,.1,'#8f211a',8,.08);
  }
  // Grey lamp post with a steel box, a thin post in the bed, banner posts
  // across the road and two camera posts at the corner.
  const post=(x,z,h,r=.07,k='#b4b6b2')=>{cyl('metal',x,ground(x,z)+.1,z,r,h,k,8,r*.7);solid(x,z,2*r,2*r)};
  post(-45.6,N-.45,8.4,.1);box('metal',-45.6,ground(-45.6,N)+3.6,N-.45,.42,.55,.3,'#a7a9a4');box('white',-45.6,ground(-45.6,N)+8.45,N+.35,.24,.1,1.5,'#dcdeda');
  post(-24.5,N-4.3,6.6,.05,'#73837b');
  for(const x of [-30.5,-60.3]){
    const z=S+.45,y=ground(x,z);post(x,z,7.5,.075,'#a9a79d');
    for(const [d,k,c] of [[-.42,'#4d86b5','#dfe7ea'],[.42,'#e7e6dd','#4f8f74']]){
      box('white',x+d,y+3.7,z,.7,2.5,.035,k);
      for(let i=0;i<4;i++)box('white',x+d,y+4+i*.52,z,.56,.3-.06*(i%2),.05,i%2?c:'#5b7fa8');
    }
    box('metal',x,y+6.22,z,1.6,.05,.05,'#a9a79d');
  }
  for(const [x,z,h] of [[-109.1,-576.4,6],[-110.6,-574,7.2]]){
    post(x,z,h,.07,'#cfd1ce');const y=ground(x,z);
    box('white',x,y+3.3,z+.2,.5,.75,.25,'#c9ccc9');box('white',x+.3,y+h,z,.75,.06,.06,'#cfd1ce');cyl('white',x+.65,y+h-.2,z,.13,.22,'#d8dad7',8,.16);
  }
  const [wall]=annex(env);walls.push(wall);
  bareTree(env,-54.6,-606.9,4.4);bareTree(env,-56,-607.3,4.8);
  travellersPalm(env,20.9,-609.4,6.4,.2);
  // Sword leaves beside the gate, then the row of red shared scooters.
  const items=[];
  for(let i=0;i<8;i++)items.push({x:-5+i*.55,z:-605.6-.1*(i%2),k:5,s:Math.PI+.18*Math.sin(i*3),c:[.62,.055,.03]});
  return [...westTrees(),...items];
}
