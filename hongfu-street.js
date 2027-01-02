// Edges, barriers, castings, planting and street furniture of 鸿福路 from
// the street views of 28 December 2022. Stop IDs, and what is inferred,
// are in docs/street-view-hongfu.md. Coordinates are game metres.
import {directionBoard} from './xueyuan-crossing.js';
import {turnClear} from './hongfu-corner-plan.js';
import {north as N,south as S,slab} from './hongfu-plan.js';
import {streetEdge,streetHedge,goldHedge,ironFence} from './street-edge.js';
import {streetBarriers} from './street-barriers.js';
import {paint,strip,arrow,disc,wornDouble} from './street-marks.js';
import {denseTree,bareTree,travellersPalm,limb} from './street-planting.js';
import {looseStrip} from './loose-planting.js';
import {streetMouth} from './hongfu-mouth.js';
import {huoli2Podium} from './huoli2-podium.js';
import {hongfuMall} from './hongfu-mall.js';
import {hongfuWest,westLids,westRepairs,westTrenches} from './hongfu-west.js';

const level=.165,up=[0,1,0],half=Math.PI/2;
const cement=[.9,.81,.69],soil=[.42,.33,.22],brick=[.5,.33,.27];
const leaf=[.86,1.02,.42],dark=[.52,.68,.32];
const walk=[[1.9,'lane',cement]];
const bed=[[1.9,'lane',soil,.1]];

// The south kerb swings in towards the 学院路 corner.
const southLine=[[-88,S],[196,S],[226,-585.3]];
const southZ=x=>x<196?S:S-(x-196)*1.1/30;
const edges=[
  // Yellow and black stones round both corners of the gate of 活力花园.
  {line:[[20.6,N],[29.3,N],[30.9,-604.9],[31.2,-608.6]],out:-1,kerb:'band',walk:bed},
  {line:[[46.2,-609],[46.6,-606],[47.8,-604.3],[49.6,N],[52.6,N]],out:-1,kerb:'band',walk},
  {line:[[52.6,N],[149.5,N],[151.6,-604.3],[152.2,-607],[152.2,-614]],out:-1,walk},
  // A stone-edged planter, with no footway, in front of 活力花园二期.
  {line:[[162.5,N-.6],[163.3,N],[199.4,N],[201.7,-604.1],[207.4,-608.45]],out:-1,kerb:'rose',rise:.4,walk:bed,solid:true},
  // Traffic island between the slip road and the stripes.
  {line:[[212.9,-603.9],[213.6,N],[222.3,N],[223.3,-604.2],[223.5,-612.6]],out:-1,kerb:'plain',walk:[]},
  {line:[[212.9,-603.9],[222.6,-612.8],[223.5,-612.6]],kerb:'plain',walk:[]},
  // Hedged island between 学院路 and the lane that turns into it, and the
  // rounded end of the strip between the two ways of 学院路.
  {line:[[244.3,-605],[244.7,-604.7],[252.6,-604.8],[253,-605.3],[244.7,-612.2]],out:-1,kerb:'plain',walk:[]},
  {line:[[244.3,-605],[244.3,-612],[244.7,-612.2]],kerb:'plain',walk:[]},
  {line:[[232.3,-618],[232.3,-605.6],[232.8,-604.9],[233.4,-604.9],[233.8,-605.6],[233.8,-618]],kerb:'worn',walk:[]},
  {line:[[-88,S],[50,S]],kerb:'worn',walk:[[1.9,'lane',cement]]},
  {line:[[50,S],[94.3,S]],kerb:'plain',walk:[[1.9,'lane',cement]]},
  {line:[[105.6,S],[196,S],[226,-585.3]],kerb:'plain',walk:[[1.9,'lane',[.5,.41,.32]]]}
];

// Tall leafy hedge through the railings of the villas: a dark body above
// the middle rail that hangs lower here and there, under sunlit new leaves.
function villaHedge(env,a,b,z){
  const {buf}=env,g=x=>env.ground(x,z(x)),step=3.6,n=Math.round((b-a)/step),w=(b-a)/n;
  for(let i=0;i<n;i++){
    const x=a+i*w,k=(i*7%5)/4,low=[.95,1.12,.5,1.02,.78][i*3%5],h=1.86+.2*k;
    streetHedge(env,{a:x,b:x+w+.02,z,width:.62,height:h,bottom:low,colour:[.24,.33,.12]});
    // Deep shade of the garden behind the lower half.
    buf('plain',x,z(x)).quad([x+w,g(x+w)+.3,z(x+w)+.45],[x,g(x)+.3,z(x)+.45],[x,g(x)+h-.2,z(x)+.45],[x+w,g(x+w)+h-.2,z(x+w)+.45],[0,0,-1],[[0,0],[1,0],[1,1],[0,1]],[.022,.03,.014]);
    const at=(y,o)=>t=>[x+t,g(x+t)+y,z(x+t)+o];
    looseStrip(env,at(low+.12,-.3),w,[0,-1],{h:.5,w:.2,tone:[.15,.24,.06],hang:true,seed:200+i,gaps:.25});
    looseStrip(env,at(h-.5,-.27),w,[0,-1],{h:.6,w:.2,tone:[.24,.36,.085],seed:300+i});
    looseStrip(env,at(h-.1,0),w,[0,-1],{h:.34,w:.3,tone:[.86,.84,.14],both:true,seed:400+i});
  }
}
const hedges=[
  {a:50.5,b:62.6,z:x=>N-2.05-Math.max(0,57-x)*.09,width:.75,height:.6,colour:dark},
  {a:66.6,b:73,z:N-2.0,width:.8,height:.5,gold:true},
  {a:89.4,b:96.6,z:N-2.0,width:.8,height:.8,gold:true},
  {a:96.6,b:106,z:N-2.0,width:.7,height:.42,colour:dark},
  {a:117,b:131,z:N-1.95,width:.95,height:.72,colour:leaf},
  {a:131,b:137.7,z:N-1.95,width:.95,height:.66,gold:true},
  {a:164.2,b:200.6,z:N-.8,width:.95,height:.98,gold:true},
  {a:201.2,b:206.9,z:x=>-604.9-(x-201.2)*.8,width:.95,height:.78,gold:true},
  {a:213.9,b:217.1,z:-604.35,width:1.2,height:.62,colour:dark},
  {a:220.9,b:223,z:-604.75,width:1.7,height:.66,colour:dark},
  {a:218,b:223,z:x=>-608.1-(x-218)*.62,width:1.1,height:.7,colour:dark},
  {a:244.65,b:245.75,z:-609.6,width:3.1,height:.72,gold:true},
  {a:246.4,b:251.9,z:-605.75,width:1.15,height:.74,gold:true},
  {a:33,b:66,z:S+2.1,width:.7,height:.5,colour:dark},
  {a:204.5,b:226,z:x=>southZ(x)+1.75,width:.7,height:.72,colour:dark},
  // Tall hedge grown through the railings of the villas, open at the
  // kindergarten gate.
  {a:121,b:204,z:x=>southZ(x)+2.15,width:.5,height:.34,colour:dark}
];
const fences=[
  {line:[[50.2,N-3.1],[76,N-3.1]],base:.5,iron:1.6,pitch:8.6,emblem:true},
  {line:[[80.7,N-3.1],[83.7,N-3.1]],base:.55,iron:1.55,pitch:12},
  {line:[[84.6,N-3.1],[92,N-3.1]],base:.55,iron:1.55,pitch:12,emblem:true},
  {line:[[92,N-3.1],[135.4,N-3.1]],base:.5,iron:1.6,pitch:7.23,emblem:true},
  // The walk-ups of 绿怡居 and their white tiled piers.
  {line:[[31.5,S+2.7],[91,S+2.7]],base:.6,iron:1.45,pitch:7.4,wall:'#d9d7d0',stone:'#e2e0d9'},
  {line:[[106.9,S+2.75],[120.1,S+2.95]],base:.35,iron:1.55,pitch:6.6,pier:[.5,.5,2.6],stone:'#cabd9f',courses:'#8f8468'},
  {line:[[120.1,S+2.95],[196,S+2.95],[226,-582.4]],base:.35,iron:1.55,pitch:9,pier:[.5,.5,2.6],stone:'#cabd9f',courses:'#8f8468'}
];

const blocks=(a,b,z,pitch,o)=>({type:'blocks',line:[[a,z],[b,z]],pitch,...o});
const barriers=[
  {type:'blocks',at:[[65.6,-602.8],[71.8,-602.5]]},
  {type:'blocks',at:[[76.1,-602.1],[80.4,-600.1],[85.2,-602.1],[89.1,-602.6],[93.5,-602.7],[97.6,-602.7],[101.6,-602.7]],
    link:'tape',height:.37},
  {type:'bars',line:[[86,N-.95],[90.3,N-.95]],base:.285},
  blocks(113.5,142.7,N+.7,3.5),
  blocks(54.4,92,S-.55,6.3,{link:'bar'}),
  blocks(107,160,S-.55,6.1,{link:'bar'}),
  blocks(166.1,193,S-.55,6.1,{link:'bar'}),
  {type:'blocks',line:[[199.5,S-.68],[224,-585.75]],pitch:6.1,link:'bar'},
  // Centre of the approach to 学院路, on the double yellow line.
  {type:'blocks',line:[[180.4,-595.85],[211.6,-595.85]],pitch:6.5,link:'bar'},
  {type:'frame',at:[[176.4,-595.7,half]],width:.9,height:1.25},
  {type:'frame',at:[[213,-595.9,half]],width:.62,height:1.15,board:[.03,.12,.33]},
  {type:'cone',at:[[213.5,-596.35],[213.9,-595.95],[233.1,-604.2]]},
  // Two cones and a striped post keep the brick drive of 活力花园 clear.
  {type:'cone',at:[[162.3,-607],[162.6,-604.4]]},
  // Mouth of 绿怡东路.
  {type:'cone',at:[[93.6,-583.3],[97.2,-583.6],[100.1,-584.1]]}
];

// Lids in the carriageway, [x, z], and gully grates.
const lids=[[61.7,-586.3],[69.9,-592.1],[74.5,-597.3],[77.3,-597.6],[79.5,-596.3],[94.3,-597.3],
  [96.2,-597.9],[99.3,-595.8],[93.2,-594.3],[92.3,-592.8],[98.7,-593],[118.3,-595.3],[126.7,-596.6],
  [106.5,-599.8],[136.3,-598.7],[138,-595.1],[132.6,-593.3],[134,-587.8],[157.8,-599.3],[161.5,-592.3],
  [165.7,-593.3],[171,-597.3],[216,-601.3],[218,-585.9],[250.6,-588.1]];
const trenches=[[83.9,87.8,-602.4,-599.7],[151.6,155.5,-601.1,-598.9],[163.8,167,-588.9,-586.6],[257.4,260.4,-588.9,-586.9]];
// Cut and filled slabs: x, z, x, z, shade.
const repairs=[[81,-601.4,117,-599.9,.56],[60.8,-587.2,62.7,-585.3,.8],[73.4,-598.5,80.6,-595.3,.86],
  [93,-598.9,97.4,-596.5,.74],[117.3,-596.3,119.3,-594.3,.82],[125.8,-597.5,127.7,-595.7,.72],
  [134.9,-599.8,139.2,-594,.9],[160.3,-593.6,167,-591.2,.8],[150.2,-600.9,159,-598.8,.7],[207,-593.1,211.2,-590.7,.86]];

// Broadleaf shade trees carry a crown, palms a fan flag.
const tree=(x,z,s,crown,c,o)=>({k:0,x,z,s,crown,c,...o});
export function hongfuTrees(){
  const green=[.5,.64,.4],items=[];
  const dense=(...a)=>items.push(...denseTree(...a));
  // Mango crowns on the south side meet over the kerb lane. Bushes grow
  // through the railings behind the clipped hedge.
  for(let i=0;i<14;i++){
    const x=115.6+i*7.1;
    if(x>206)break;
    dense(x,southZ(x)+2.5,1.5+.12*Math.cos(i*2.3),green,{crown:i%3===2?0:1,azimuth:i*2.1,n:4+i%2,stretch:1.03+.05*Math.sin(i*1.7)});
  }
  dense(220.5,-582.6,1.35,green,{azimuth:2});
  // Rubber trees and shrubs inside the last bays of railings.
  for(const [x,z,s] of [[211.5,-580.6,1.3],[201.5,-578.6,1.25],[216.5,-577.6,1.2]])dense(x,z,s,green);
  for(let i=0;i<14;i++)items.push({k:2,x:197+i*1.95,z:-579.9+.8*Math.sin(i*2),s:1.5+.35*(i%3),c:i%3?[.5,.68,.38]:[.8,.95,.45],azimuth:i*2.6,stretch:1.3});
  for(const x of [114.3,116.4,118.5])items.push({k:2,x,z:S+2.8,s:1.3,c:[.72,.85,.36],azimuth:x*2.1,stretch:1.1});
  for(const [i,x] of [33,41.5,49.5,61.6,69.2,77.5,86.5].entries())
    dense(x,S+1.5+(i%3)*.4,(x===61.6?1.75:1.5)+.1*Math.sin(i*2),green,{crown:i%3?1:0,azimuth:i*1.9,n:x===61.6?6:4});
  for(let i=0;i<14;i++)items.push({k:2,x:34+i*4.1,z:S+2.2+(i%3)*.15,s:.9+.35*((i*5)%3)/2,c:i%3?[.55,.72,.36]:[1.1,1.1,.45],azimuth:i*2});
  // Terminalia in flat tiers along the planter, turning in December.
  for(const [i,[x,s]] of [[169.2,1.22],[170.9,1.14],[177.6,1.02],[184.9,.92],[192.2,.95],[199.4,.9]].entries())
    items.push(tree(x,N-1.3,s,3,[2.05,1.25,.48],{azimuth:i*1.3,stretch:1+.08*(i%2)}));
  // One wide fig closes over the island.
  dense(214.6,-605.6,2.0,[.42,.56,.34],{azimuth:1.1,stretch:.92,n:6,spread:4.3});
  dense(232.2,-576.6,1.9,green,{azimuth:.5,n:6});dense(226.6,-575.4,1.5,green,{azimuth:2.5});
  // Estate side of the north fence: bright round crown, tall leaning
  // tree, then a closed screen east of the stripes.
  dense(57.8,N-4.2,.86,[1.0,1.3,.5],{azimuth:.4});
  items.push(tree(63.9,N-2.7,1.35,0,[1.05,1.2,.6],{azimuth:3.4,stretch:1.45}));
  for(const [i,x] of [53,73.2,91.5,97,103].entries())items.push(tree(x,N-4.9-(i%2)*1.5,1.05+.08*(i%3),3,[.75,.9,.42],{azimuth:i*2,stretch:1.25}));
  dense(88,N-6,1.55,[.6,.72,.4],{azimuth:1});dense(93.6,N-6.6,1.7,green,{azimuth:2});
  items.push(tree(110.4,N-2.6,.94,1,[.9,.95,.45],{azimuth:2.2}));
  for(const [i,x] of [108.5,114,119.5,124.5,129.5,134].entries())
    dense(x,N-5.4-(i%2)*1.6-(x>122?3.6:0),1.42+.08*(i%3),i%2?green:[.72,.9,.42],{azimuth:i*2,n:5});
  // Shrubs and broad banana leaves behind the railings.
  for(let i=0;i<8;i++)items.push({k:2,x:51.5+i*2.9,z:N-4.5-(i%2)*.7,s:1.15+.3*(i%3),c:i%4?[.8,1,.5]:[1.3,1.2,.4],azimuth:i*2});
  for(let i=0;i<17;i++)items.push({k:2,x:94.8+i*2.45,z:N-4.3-(i%3)*.6,s:1.9+.45*((i*5)%4),c:i%5?[.6,.82,.4]:[1.05,1.1,.4],azimuth:i*2.3,stretch:1.25});
  // Four silver fan palms, two by the steps and two tall ones by the shop.
  for(const [x,z,s,c,stretch=1] of [[49.3,N-4.6,1.42,[1.75,1.95,2.3]],[52.6,N-4.8,1.24,[1.75,1.95,2.3]],[131.9,N-3.9,1.12,[1.75,1.95,2.3],1.85],[136.5,N-3.9,1.06,[1.75,1.95,2.3],1.95]])
    items.push({k:1,fanBed:true,x,z,s,c,azimuth:x,stretch});
  // Young trees and shrubs between the clipped hedge and the railings.
  for(let i=0;i<10;i++)items.push({k:2,x:112.6+i*1.85,z:N-2.75+.2*Math.sin(i*2.2),s:1.5+.4*((i*3)%4)/3,lift:.15,c:i%3?[.62,.82,.36]:[1,1.1,.4],azimuth:i*2.3,stretch:1.3});
  for(const x of [76.4,79.4,82])items.push({k:1,x,z:N-5.3,s:.86+x%2*.1,azimuth:x});
  for(const [x,z] of [[72.3,-605.2],[74.2,-605.1]])items.push(tree(x,z,.5,0,green,{azimuth:x}));
  for(const [x,s] of [[20,157],[48,157],[82,157],[146,157]])items.push({k:3,x,z:x<100?S+1.35:S+.4,s:s/100});
  for(const [x,s] of [[53,471],[107,471]])items.push({k:3,x,z:N-.42,s:s/100});
  return items;
}
// Generic roadside planting and lamps that the pictures do not show.
export const hongfuClear=t=>t.k<4&&turnClear(t.x,t.z)||t.k<4&&t.x>-123&&t.z<-580.6&&
  (t.x<230&&t.z>-609.5||t.x<29&&t.z>-624||t.x>130&&t.x<209&&t.z>-624||t.x>230&&t.x<392&&t.z>-621.5);

function surface(env){
  const {buf,ground}=env,white=paint(env,[.70,.70,.67]);
  // Wide slotted covers over the cross drains.
  const dark=paint(env,[.16,.15,.14],'white');
  for(const [a,b,c,d] of [...trenches,...westTrenches]){
    const n=Math.round((b-a)/.42);
    for(let i=0;i<n;i++)strip(dark,a+.55+i*(b-a)/n,c,a+i*(b-a)/n,d,.045);
    strip(dark,a+.5,c,b+.3,c,.07);strip(dark,a-.1,d,b-.3,d,.07);
  }
  // Steel frame of a plain cover in two leaves.
  for(const [x,z,X,Z] of [[187.1,-588.8,190.8,-588.8],[187.1,-586.2,190.8,-586.2],[187.1,-588.8,187.1,-586.2],[190.8,-588.8,190.8,-586.2],[188.95,-588.8,188.95,-586.2]])
    strip(dark,x,z,X,Z,.05);
  for(const [a,b,x,z,shade] of [...repairs,...westRepairs]){
    const n=Math.ceil((x-a)/2.4),m=Math.ceil((z-b)/2.4);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=(s,t)=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t/m;return [X,ground(X,Z)+level+.007,Z]};
      const P=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf('lane',a,b).quad(...P,up,P.map(([x,,z])=>[x*.21,z*.21]),slab.map(v=>v*shade));
    }
  }
  strip(white,164,N+.28,200,N+.28,.12);
  wornDouble(env,[[179.6,-595.85,0],[212.4,-595.85,0]]);
  strip(white,186,-591.3,212,-591.3,.13);
  strip(white,186,-586.35,212,-586.35,.13);
  strip(white,212.3,-595.5,212.3,-585.2,.36);
  for(let x=184;x<211;x+=6)strip(white,x,-598.9,x+2.4,-598.9,.14);
  arrow(white,208.6,-597.3,-1);arrow(white,208.6,-601.2,-1);
  strip(white,212.4,-603.75,206.9,-603.1,.14);strip(white,212.1,-604,207.6,-606,.14);strip(white,206.9,-603.1,207.6,-606,.14);
  arrow(white,207,-593.5,1,-1);arrow(white,207,-588.8,1);
  arrow(white,197,-593.5,1,-1);arrow(white,197,-588.8,1);
  for(const [x,z] of [...lids,...westLids]){
    const P=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*.42,ground(x+u*.42,z+v*.42)+level+.013,z+v*.42]);
    buf('laneIron',x,z).quad(...P,up,[[0,0],[0,1],[1,1],[1,0]],[1,1,1]);
  }
}

// Brick landing beside the stripes and the service road behind the planter.
function paving({buf,ground}){
  const sheet=(a,b,x,z,h,tint)=>{
    const n=Math.ceil((x-a)/2.5),m=Math.ceil((z-b)/2.5);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=(s,t)=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t/m;return [X,ground(X,Z)+h,Z]};
      const P=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf('pave',a,b).quad(...P,up,P.map(([x,,z])=>[x*.45,z*.45]),tint);
    }
  };
  sheet(109,N-2.05,116.6,N-.17,level+.117,[.8,.66,.55]);
  // Herringbone brick across the island, drawn as a fan of its corners.
  for(const plan of [
    [[213.2,-603.9],[213.7,-603.6],[222.2,-603.6],[223.1,-604.3],[223.3,-612.4],[222.6,-612.6]],
    [[244.4,-605],[244.8,-604.8],[252.5,-604.9],[252.8,-605.3],[244.7,-612],[244.4,-611.9]],
    [[232.4,-618],[232.4,-605.7],[232.8,-605],[233.4,-605],[233.7,-605.7],[233.7,-618]]
  ]){
  const island=plan.map(([x,z])=>[x,ground(x,z)+level+.113,z]);
  const B=buf('pave',...plan[0]);
  for(let i=1;i<island.length-1;i++){
    const o=B.nv;
    for(const p of [island[0],island[i],island[i+1]])B.v(...p,0,1,0,p[0]*.45,p[2]*.45,...brick);
    B.tri(o,o+1,o+2);
  }
  }
  sheet(163.3,-614.6,207.4,N-3.2,.1,[.42,.27,.24]);
  // Concrete ramp from the carriageway to the brick at the gate.
  const lane=(a,b,x,z,y,Y)=>{
    const n=Math.ceil((x-a)/2);
    for(let i=0;i<n;i++){
      const P=[[i,0],[i,1],[i+1,1],[i+1,0]].map(([s,t])=>{const X=a+(x-a)*s/n,Z=b+(z-b)*t;return [X,ground(X,Z)+(t?Y:y),Z]});
      buf('lane',P[0][0],b).quad(...P,up,P.map(([x,,z])=>[x*.21,z*.21]),slab);
    }
  };
  lane(149.6,-604.05,163.2,N+.05,.121,level);lane(149.6,-608,152.45,-604.05,.118,.121);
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
  for(const [x,h] of [[143.2,2.5],[144.1,2.9],[146.1,2.8],[146.9,3.3],[147.7,2.9]])swordLeaves(env,x,N-5.3,h);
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
  const X=119.9,Z=S+1.1,y=ground(X,Z)+.2;
  box('metal',X,y-.1,Z,.07,4,.07,'#3f8f66');
  for(const s of [1,-1])sign('5.6 km',X+s*.03,y+3.4,Z-.5,s*half,.86,.86,{bg:'#1f7d62',fg:'#e9f3ee',glow:0,fill:.6,streetPlate:true});
}

function swordLeaves({buf,ground,cyl},x,z,h){
  const g=ground(x,z),B=buf('plain',x,z);
  cyl('plain',x,g-.1,z,.1,h*.45+.1,'#85745c',6,.07);
  for(let i=0;i<64;i++){
    const a=i*2.4,e=1.4-i*.03,l=.98+.14*(i%3),b=g+h*(.42+.22*(i%4)/3);
    const c=Math.cos(a),s=Math.sin(a),u=Math.cos(e)*l,v=Math.sin(e)*l,w=.045;
    B.quad([x-s*w,b,z+c*w],[x+s*w,b,z-c*w],[x+c*u+s*.01,b+v,z+s*u-c*.01],[x+c*u-s*.01,b+v,z+s*u+c*.01],
      [c*.3,.9,s*.3],[[0,0],[1,0],[1,1],[0,1]],i%3?[.13,.24,.06]:[.24,.36,.11]);
  }
}

// Parked hire bicycle, turquoise, without branding.
export function shareBike({box,buf,ground},x,z,yaw,teal=[.09,.5,.47],crate='#25605c'){
  const y=ground(x,z)+.285,c=Math.cos(yaw),s=Math.sin(yaw),B=buf('plain',x,z),grey=[.05,.055,.055];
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
  box('plain',x+c*.55,y+.72,z+s*.55,.34,.2,.3,crate,-yaw);
  box('plain',x+c*.3,y+1.02,z+s*.3,.05,.03,.52,'#26292a',-yaw);
}

function furniture(env){
  const {box,cyl,ground,solid,sign,walls}=env;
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
  // Blank rendered face with a pierced parapet and a narrow shelf.
  x=79.15;z=-604.62;y=at(x,z);
  box('plain',x,y-.1,z-.9,2.95,2.45,1.8,'#efece3');solid(x,z-.9,2.95,1.8);
  box('plain',x,y+2.33,z+.02,2.75,.24,.34,'#dcd5c6');
  for(const d of [-1.4,-.7,0,.7,1.4])box('plain',x+d,y+2.3,z-.08,.13,.62,.16,'#e9e5da');
  box('plain',x,y+2.86,z-.08,2.95,.13,.2,'#efece3');box('plain',x,y+2.3,z-1.7,2.95,.69,.16,'#dedacd');
  for(const s of [-1,1])box('plain',x+s*1.4,y+2.86,z-.9,.15,.13,1.8,'#e9e5da');
  walls.push([76.3,N-3.1,77.7,N-3.1]);
  // Grey pole, then the bus shelter: white tubes, a barrel roof with
  // arched ends, two white benches and one narrow case.
  box('metal',82,at(82,-605)-.1,-605,.13,8.2,.13,'#a5a49c');
  x=83.95;z=N-1.35;y=ground(x,z)+.27;
  for(const d of [-1.4,1.4])for(const v of [-.5,.55])box('white',x+d,y-.1,z+v,.08,2.35,.08,'#ecece8');
  for(let i=0;i<6;i++){
    const a=(i-2.5)*.36,r=.95;
    box('white',x,y+1.6+r*Math.cos(a)-.02,z+.03+r*Math.sin(a),3.2,.035,.36,'#a9bcc0',0,a);
  }
  for(const d of [-1.61,1.61])for(let i=0;i<6;i++){
    const a=(i-2.5)*.36;box('white',x+d,y+1.56+.97*Math.cos(a),z+.03+.97*Math.sin(a),.06,.09,.38,'#f0f0ec',0,a);
  }
  for(const v of [-.58,.64])box('white',x,y+2.2,z+v,3.2,.06,.06,'#ecece8');
  for(const d of [-.72,.68]){
    box('white',x+d,y+.44,z-.42,1.25,.07,.34,'#e9e6dd');for(const s of [-.5,.5])box('white',x+d+s,y-.05,z-.42,.12,.5,.28,'#dcd8ce');
    solid(x+d,z-.42,1.25,.34);
  }
  box('white',x+1.37,y+.95,z+.02,.09,1.05,.72,'#dcdcd6');box('white',x+1.32,y+1.02,z+.02,.02,.9,.6,'#8a7767');
  x=86.1;z=N-1.35;y=ground(x,z)+.27;
  box('plain',86.1,y-.05,z-.5,.42,.85,.42,'#2b64a0');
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
    box('white',223,y-.1,-604.5,.17,5.6,.17,'#486b60');box('metal',222.75,y+3.9,-604.3,.32,1.05,.26,'#1e2423');
    box('metal',219.2,y-.1,-611.1,.06,1.7,.06,'#3d8f63');box('metal',221.4,y-.1,-611.6,.06,1.7,.06,'#3d8f63');
    box('white',220.3,y+.45,-611.35,2.25,1.15,.05,'#3d8f63',.22);box('white',220.3,y+.5,-611.32,2.13,1.03,.06,'#dfe2dd',.22);
    box('white',247.1,y-.1,-605.9,.17,5.6,.17,'#486b60');box('metal',247.35,y+3.9,-606.1,.32,1.05,.26,'#1e2423');
    solid(247.1,-605.9,.3,.3);
    env.ball(goldHedge(env),233,y+.5,-609.4,.72,[1,1,1],.9);
    box('metal',217,y-.1,-608.9,.12,7.6,.12,'#8d918f');box('metal',217,y+7.4,-608.2,.09,.08,1.5,'#8d918f');
    solid(222.7,-606,.62,.2);solid(223,-604.5,.3,.3);solid(220.3,-611.35,2.3,.3);solid(x,z,.2,.2);
  }
  // Three striped hoops close the foot of the brick lane to cars.
  for(const [x,z] of [[209.5,-610.5],[210.2,-611],[210.9,-611.5]]){
    const y=ground(x,z)+.1;
    for(let i=0;i<5;i++)for(const s of [-.2,.2])box('metal',x+s,y+i*.15,z-s*.3,.07,.15,.07,i%2?'#26272a':'#d9a02c');
    box('metal',x,y+.72,z,.48,.07,.07,'#d9a02c',.29);solid(x,z,.5,.2);
  }
  plate(88,N-2.55);turrets(env);
  cameraPole(env,106.3,N-.5,1);cameraPole(env,182.8,S+.42,-1,4.3);
  box('plain',107.9,ground(107.9,N-.48)+.25,N-.48,.42,.86,.42,'#26282a');
  parkFront(env);
  for(const x of [167.4,193.2])slimLamp(env,x,N-1.6,1);
  // The direction board faces both ways at the head of the chain.
  for(const s of [1,-1])sign('',213+s*.03,ground(213,-595.9)+.92,-595.9,s*half,.5,.62,
    {bg:'#1e3052',draw:directionBoard,streetPlate:true,glow:.05});
  // Four upright red boards in the hedge at the corner. Their lettering is
  // left as plain strokes.
  for(const [x,z] of [[227.3,-580.9],[226.4,-581.3],[225.4,-581.6],[224.4,-582]]){
    const y=ground(x,z);
    box('plain',x,y+.1,z,.58,3.1,.12,'#9c4a42',-.5);
    for(let i=0;i<5;i++)box('plain',x-.032,y+.95+i*.38,z-.06,.26,.2,.03,'#d9cfc6',-.5);
  }
  for(const [x,z,h,a] of [[98.6,N-4.6,7.6,.2],[102.6,N-4.6,8,-.3],[118.6,N-4.5,7.6,.1],[126.9,N-3.9,7.4,.35],[129.2,N-3.7,8.2,-.2],[130.5,N-3.6,9,.12]])
    travellersPalm(env,x,z,h,a);
  bareTree(env,67.9,N-2.6,5.6);
  // Twisted trunk beside the stripes and the spreading fig across the road.
  for(const [x,z,k,t] of [[110.4,N-2.6,1,[.2,.155,.11]],[61.6,S+2.2,1.7,[.13,.1,.075]]]){
    const y=ground(x,z),p=(u,v,w)=>[x+u*k,y+v*k,z+w*k];
    for(const [a,b,r,q] of [[[0,-.1,0],[.1,1.5,.05],.3,.26],[[.1,1.5,.05],[-1.1,3.3,.2],.22,.15],[[.1,1.5,.05],[.9,3.4,-.2],.2,.13],[[-.55,2.4,.1],[-.5,4.7,-.3],.13,.04],[[-1.1,3.3,.2],[-1.9,5,.4],.15,.04],[[.9,3.4,-.2],[1.6,5.1,-.5],.13,.04],[[0,-.1,.1],[-.35,1.6,.15],.2,.14]])
      limb(env,p(...a),p(...b),r*k,q*k,t,7);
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

// The tall hedge of the villas leans out through its railings: loose new
// growth on top, leaves down the face, weeds and ground cover at the foot.
function looseHedges(env){
  const line=(off,rise)=>(from,to)=>t=>{
    const x=from+t;
    return [x,env.ground(x,southZ(x)+off)+rise,southZ(x)+off];
  };
  const lime=[.34,.44,.085],mid=[.15,.255,.06];
  let n=0;
  for(const [a,b] of [[107.3,113.6],[120.4,146],[146,172],[172,198.4]])
    for(const [off,rise,h,w,tone,gaps] of [[2.78,1.9,.6,.42,lime,.1],[2.62,.95,1.15,.3,mid,.06],[2.3,.06,.5,.55,mid,.2]])
      looseStrip(env,line(off,rise)(a,b),b-a,[0,-1],{h,w,tone,gaps,seed:++n});
}

// Clipped globes between the terminalia, two gold to one green.
function globes(env){
  const gold=goldHedge(env);
  for(let i=0;i<13;i++){
    const x=165.2+i*2.75,z=N-.95,r=.54+.06*(i%3);
    env.ball(i%3===1?'hedge':gold,x,env.ground(x,z)+1.04,z,r,i%3===1?[.66,.84,.36]:[1,1,1],.94);
  }
}

export function hongfuStreet(env){
  if(env.roads[569]?.finish!=='hongfu')return [];
  for(const e of edges)streetEdge(env,{...e,walls:env.walls});
  for(const h of hedges)streetHedge(env,h);
  villaHedge(env,107.3,113.6,()=>S+2.75);villaHedge(env,120.4,198.4,x=>southZ(x)+2.95);
  for(const f of fences)ironFence(env,f);
  surface(env);paving(env);
  streetBarriers(env,barriers);
  furniture(env);looseHedges(env);globes(env);
  const items=[];
  streetMouth({...env,items});huoli2Podium({...env,items});
  // Three parked scooters under the tree east of the slip road.
  for(const [x,z,a,c] of [[243.42,-605.34,.12,[.051,.062,.077]],[246.08,-604.87,.92,[.47,.024,.024]],[247.37,-604.91,.92,[.387,.019,.022]]])
    items.push({x,z,k:5,s:Math.PI+a,c});
  return [...hongfuTrees(),...hongfuWest(env),...items,...hongfuMall(env)];
}
