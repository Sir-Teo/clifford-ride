// The corner of 鸿福路 and 学院路 as the December 2022 street views show it:
// a turning lane behind a paved island with the kiosk, a banyan in the white
// mosaic bed, and slabs round the curved school wall. See
// docs/street-view-hongfu.md.
import {lane,pavement,southKerb,island} from './hongfu-corner-plan.js';
import {cornerLine} from './school-corner.js';
import {streetEdge,streetHedge,ironFence} from './street-edge.js';
import {clippedHedge} from './street-hedge.js';
import {paint,strip,arrow} from './street-marks.js';
import {denseTree,limb} from './street-planting.js';
import {slab} from './hongfu-plan.js';

const up=[0,1,0],flag=[.64,.78,.96],clip=[.5,.66,.3],steel=[.42,.42,.39],black='#24272a',pi=Math.PI;
const level=.165,walk=.275;

// Paired stations as quads, split across into slabs about `size` wide.
function ribbon({buf,ground},mat,rows,h,size,f,tint){
  for(let i=1;i<rows.length;i++){
    const [[a,b],[c,d]]=rows[i-1],[[e,g],[u,v]]=rows[i],B=buf(mat,a,b);
    const long=Math.max(1,Math.ceil(Math.hypot((e+u-a-c)/2,(g+v-b-d)/2)/2.6)),n=Math.max(1,Math.ceil(Math.max(Math.hypot(c-a,d-b),Math.hypot(u-e,v-g))/size));
    const P=(s,t)=>{
      const x=(a+(c-a)*t)*(1-s)+(e+(u-e)*t)*s,z=(b+(d-b)*t)*(1-s)+(g+(v-g)*t)*s;
      return [x,ground(x,z)+h,z];
    };
    for(let j=0;j<long;j++)for(let k=0;k<n;k++){
      const q=[P(j/long,k/n),P(j/long,(k+1)/n),P((j+1)/long,(k+1)/n),P((j+1)/long,k/n)];
      B.quad(...q,up,q.map(([x,,z])=>[x*f,z*f]),tint);
    }
  }
}

function paving(env){
  const {buf,ground,walls}=env;
  ribbon(env,'lane',lane,level-.004,2,.21,slab);
  ribbon(env,'lane',[[[245.7,-567],[247.3,-567]],[[245.7,-575.6],[247.3,-575.6]]],level-.004,2,.21,slab);
  ribbon(env,'pave',pavement,walk,2.4,.24,flag);
  // The path that runs down along the school wall, drawn level here.
  ribbon(env,'pave',[[[267,-583.1],[267.4,-580.4]],[[299,-583.15],[299,-580.4]]],walk-.05,2.8,.24,flag);
  const B=buf('pave',250,-581),o=B.nv,v=(x,z)=>B.v(x,ground(x,z)+walk,z,0,1,0,x*.24,z*.24,...flag);
  v(250,-580.6);
  for(const [x,z] of island)v(x,z);
  for(let i=1;i<=island.length;i++)B.tri(o,o+i%island.length+1,o+i);
  streetEdge(env,{line:southKerb,out:1,kerb:'plain',walk:[],walls});
  streetEdge(env,{line:island,out:1,kerb:'plain',walk:[],walls});
}

function marks(env){
  const white=paint(env,[.6,.6,.57]),worn=paint(env,[.4,.4,.38]),dark=paint(env,[.05,.05,.05],'white');
  // Stripes across the turning lane below the kiosk, along the traffic.
  for(let i=0;i<5;i++){
    const t=(i+.5)/5,x=250+t*4.3,z=-576.3-t*.3;
    strip(white,x-.35,z+1.5,x+.55,z-1.5,.42);
  }
  // One bent arrow towards 鸿福路, half worn away.
  const turn=(pts)=>worn(pts.map(([u,v])=>{
    const c=Math.cos(.12),s=Math.sin(.12);
    return [251.1+u*c-v*s,-570.6+u*s+v*c];
  }));
  turn([[-.08,2],[.08,2],[.08,-.4],[-.08,-.4]]);turn([[-.08,-.4],[.08,-.4],[.75,-1.1],[.6,-1.2]]);
  turn([[.4,-1.35],[1,-.75],[1.25,-1.6],[1.2,-1.62]]);
  for(let i=0;i<6;i++)strip(dark,259.3+i*.16,-584.6,259.5+i*.16,-584.1,.08);
  // Slotted drain across the slabs at the head of the descending path.
  for(let i=0;i<9;i++)env.box('metal',258.5+i*.3,env.ground(258.5+i*.3,-576.3-i*.12)+.262,-576.3-i*.12,.24,.02,.62,'#3a3b3a',.38);
}

// Top tubes of the rails round the path, sloping with the ground.
function tubes({beam,ground},line){
  const at=(x,z)=>({x,y:ground(x,z)+1.33,z});
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(Math.hypot(c-a,d-b)/3),P=t=>at(a+(c-a)*t,b+(d-b)*t);
    for(let k=0;k<n;k++)beam('metal',P(k/n),P((k+1)/n),.06,.06,'#b9b7b0');
  }
}

function fittings(env){
  const {box,cyl,ground,solid,walls}=env,top=(x,z)=>ground(x,z)+walk;
  // The camera stands behind two rails: one along the hedge, one on a tiled
  // kerb in front of the wall.
  const front=[[259.9,-577.4],[261.5,-580],[263.6,-582],[266,-583.25]];
  const rear=cornerLine.slice(1,-2).map(([x,z],i,a)=>{
    const [p,q]=a[Math.max(0,i-1)],[u,v]=a[Math.min(a.length-1,i+1)],L=Math.hypot(u-p,v-q);
    return [x+(v-q)/L*1.35,z-(u-p)/L*1.35];
  });
  ironFence(env,{line:front,base:.2,iron:1.1,pier:null,tint:steel,wall:'#c9c6bd'});
  ironFence(env,{line:rear,base:.32,iron:1,pier:null,tint:steel,wall:'#dcd9d0'});
  tubes(env,front);tubes(env,rear);
  walls.push([...rear[0],...cornerLine[0]]);
  // Clipped bed that turns the corner with the rail.
  clippedHedge(env,z=>258.7-(z+576.6)*.72,-580.6,-576.6,1.15,.95,clip,-.1,false,'hedge',true);
  streetHedge(env,{a:261.2,b:266.4,z:x=>-580.9-(x-261.2)*.55,width:1.3,height:.95,colour:clip});
  walls.push([258.7,-576.6,261.6,-580.6],[261.6,-580.6,266,-583.6]);
  // Clipped square with a young tree, in the middle of the island.
  clippedHedge(env,()=>251.6,-581.75,-580.35,1.4,.72,[.7,.9,.36],-.1,false,'hedge',true);
  solid(251.6,-581,1.5,1.5);
  // Green signal post with two heads, and the grey post of the cameras.
  let x=249.2,z=-583.3,y=top(x,z);
  box('white',x,y-.1,z,.2,5.6,.2,'#dfe2dd');box('metal',x-.105,y-.1,z,.03,5.6,.21,'#2f7d5b');box('metal',x,y-.1,z+.105,.2,5.6,.03,'#2f7d5b');
  for(const [u,v,a] of [[-.3,0,-pi/2],[0,-.3,pi]]){
    box('metal',x+u,y+3.9,z+v,.3,1.05,.3,'#1d2322',a);
    for(let i=0;i<3;i++)cyl('metal',x+u*1.5,y+4.03+i*.32,z+v*1.5,.1,.05,i===2?'#b02a22':i?'#8a6a1c':'#1f8a4b',8);
  }
  box('metal',x,y+2.3,z-.16,.32,.62,.12,'#1d2322');
  solid(x,z,.3,.3);
  x=247;z=-582.3;y=top(x,z);
  cyl('metal',x,y-.1,z,.085,6.8,'#73797b',9,.06);box('metal',x-.95,y+6.55,z,1.95,.07,.07,'#73797b',0,0,.07);
  box('white',x-1.75,y+6.35,z,.34,.14,.16,'#e2e4e1');box('metal',x,y+3.3,z+.14,.34,.5,.2,'#8f9698');solid(x,z,.25,.25);
  // Black lamp masts in the slabs, with the clipped foot of the second.
  for(const [a,b] of [[262.2,-581.3],[252.7,-557.2]]){
    const h=top(a,b);
    box('metal',a,h-.1,b,.3,7,.3,black);box('metal',a,h+6.9,b,.1,2.2,.1,black);box('metal',a-.5,h+9,b,1.2,.1,.42,black,0,0,-.2);
    env.canopyLamps?.push({x:a-.5,z:b,h:9});solid(a,b,.34,.34);
  }
  clippedHedge(env,()=>252.7,-557.9,-556.5,1.2,.6,clip,-.1,false,'hedge',true);
  // Lids and gully covers in the paving.
  for(const [a,b,w] of [[250.3,-584.5,.5],[251.5,-584.2,.45],[248.1,-584.6,.7]])box('metal',a,top(a,b)-.01,b,w,.02,w,'#77776f',.2);
  const c=252.9,d=-584.9;
  cyl('metal',c,ground(c,d)+.27,d,.38,.02,'#8b8878',14);
}

function trees(){
  const items=[],green=[.5,.64,.38];
  // The banyan fills the north half of its bed. Smaller street trees stand
  // in the square bed and the clipped hedge.
  items.push(...denseTree(248.3,-572.3,2.05,[.46,.6,.34],{crown:1,azimuth:.8,n:7,spread:4.6}));
  items.push({k:0,x:251.6,z:-581,s:1.3,crown:1,c:[.56,.72,.38],azimuth:2.2});
  items.push(...denseTree(260.9,-578.6,.7,[.62,.78,.4],{azimuth:1.4,n:3}));
  items.push({k:0,x:255.2,z:-553.5,s:.8,crown:0,c:green,azimuth:2});
  return items;
}

// The trunk is a bundle of fused hanging roots about two metres across.
function banyan(env,x,z){
  const y=env.ground(x,z)+.45;
  env.cyl('plain',x,y,z,.62,4.4,'#57422f',9,.42);
  for(let i=0;i<15;i++){
    const a=i*2.4,r=i<8?.62:.95,w=i<8?.27:.15+.05*(i%3),tint=[[.3,.2,.13],[.38,.27,.18],[.22,.15,.1]][i%3];
    const p=(k,b,h)=>[x+r*k*Math.cos(a+b),y+h,z+r*1.4*k*Math.sin(a+b)];
    // Each root swells at the foot, twists in and ends within the crown.
    const q=p(.78,.45*(i%2?1:-1),1.7+.3*(i%3)),o=p(.62,.3,3.9+.4*(i%4));
    limb(env,p(1,0,-.1),q,w*1.15,w*.8,tint);limb(env,q,o,w*.8,w*.6,tint);limb(env,o,p(1.5,.5,6.3+.3*(i%3)),w*.6,.05,tint);
  }
  env.solid(x,z,2,2.9);
}

export function hongfuCorner(env){
  paving(env);marks(env);fittings(env);banyan(env,248.3,-572.3);
  return trees();
}
