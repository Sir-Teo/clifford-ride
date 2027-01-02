// The corner of 鸿福路 and 学院路 as the December 2022 street views show it:
// a turning lane behind a paved island with the kiosk, a banyan in the white
// mosaic bed, and slabs round the curved school wall. See
// docs/street-view-hongfu.md.
import {lane,pavement,southKerb,island,railIsland} from './hongfu-corner-plan.js';
import {streetEdge,streetHedge,ironFence} from './street-edge.js';
import {clippedHedge} from './street-hedge.js';
import {paint,strip,arrow} from './street-marks.js';
import {slab} from './hongfu-plan.js';
import {looseStrip,tones} from './loose-planting.js';

const up=[0,1,0],flag=[.64,.78,.96],clip=[.82,1,.42],steel=[.42,.42,.39],black='#24272a',pi=Math.PI;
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
  // Roadway out to the round villa corner, where the old edge ran square.
  ribbon(env,'lane',[[[198,-585.8],[198,-584.2]],[[212,-585.8],[212,-584]],[[218,-585.8],[218,-583.2]],[[225,-585.8],[225,-581.5]],[[227.7,-585.8],[227.7,-580]],
    [[230.3,-585.8],[230.3,-578.2]],[[232.1,-585.8],[232.1,-575.6]],[[233.6,-585.8],[233.6,-573]],[[235.6,-585.8],[235.6,-573]]],level-.005,2,.21,slab);
  // The strip that keeps the slip lane apart from the way out of the garage.
  streetEdge(env,{line:[...railIsland,railIsland[0]],out:1,kerb:'plain',walk:[]});
  ribbon(env,'pave',[[[249.1,-546.4],[250.1,-546.3]],[[248.7,-545.4],[250.6,-545.4]],[[248.7,-541.2],[254.1,-541.2]],
    [[248.7,-533],[254.1,-533]]],walk,2.4,.24,flag);
  ribbon(env,'pave',[[[253.4,-533],[254.1,-533]],[[253.5,-531.4],[254.1,-531.4]]],walk,2.4,.24,flag);
  ribbon(env,'lane',[[[245.7,-567.6],[248.1,-567.6]],[[245.7,-575.6],[248.1,-575.6]]],level-.004,2,.21,slab);
  ribbon(env,'pave',pavement,walk,2.4,.24,flag);
  // The path that runs down along the school wall, drawn level here.
  ribbon(env,'pave',[[[269,-583.1],[269.3,-580.4]],[[299,-583.15],[299,-580.4]]],walk-.05,2.8,.24,flag);
  const B=buf('pave',250,-581),o=B.nv,v=(x,z)=>B.v(x,ground(x,z)+walk,z,0,1,0,x*.24,z*.24,...flag);
  v(250,-580.6);
  for(const [x,z] of island)v(x,z);
  for(let i=1;i<=island.length;i++)B.tri(o,o+i%island.length+1,o+i);
  streetEdge(env,{line:southKerb,out:1,kerb:'grey',walk:[],walls});
  streetEdge(env,{line:island,out:1,kerb:'grey',walk:[],walls});
}

function marks(env){
  const white=paint(env,[.6,.6,.57]),worn=paint(env,[.4,.4,.38]),dark=paint(env,[.05,.05,.05],'white');
  // Stripes across the turning lane below the kiosk, along the traffic.
  for(let i=0;i<5;i++){
    const t=(i+.5)/5,x=252.4+t*4.3,z=-576.3-t*.3;
    strip(white,x-.35,z+1.5,x+.55,z-1.5,.42);
  }
  // One bent arrow towards 鸿福路, half worn away.
  const turn=(pts)=>worn(pts.map(([u,v])=>{
    const c=Math.cos(.12),s=Math.sin(.12);
    return [253.3+u*c-v*s,-570.6+u*s+v*c];
  }));
  turn([[-.08,2],[.08,2],[.08,-.4],[-.08,-.4]]);turn([[-.08,-.4],[.08,-.4],[.75,-1.1],[.6,-1.2]]);
  turn([[.4,-1.35],[1,-.75],[1.25,-1.6],[1.2,-1.62]]);
  // Worn yellow hatching that parts the slip lane from the ahead lane.
  const gold=paint(env,[.5,.33,.07],'white'),A=t=>[247.2+1.3*t,-557-10.9*t],B=t=>[247.9+3.6*t,-556.9-10.8*t];
  for(const f of [A,B])for(let i=0;i<9;i++)if(i%4!==2)strip(gold,...f(i/9),...f((i+.93)/9),.15);
  for(let i=0;i<8;i++){const a=A((i+.3)/9),b=B((i+1)/9);strip(gold,...a,...b,.15)}
  strip(white,246.9,-556,247.75,-569.4,.15);
  for(let i=0;i<6;i++)strip(dark,259.3+i*.16,-584.6,259.5+i*.16,-584.1,.08);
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
  const front=[[261.7,-576.2],[261.9,-577.4],[263.5,-580],[265.6,-582],[268,-583.25]];
  // It juts out to a point before the door and ends by the lamp.
  const rear=[[265.9,-571.5],[264,-569.9],[261.2,-570.8],[260,-566.4],[259.7,-561.9],[259.9,-560.3]];
  const ramp=[[268.2,-579.6],[266.5,-574.9],[264.8,-573.1]];
  ironFence(env,{line:front,base:.2,iron:1.1,pier:null,tint:steel,wall:'#c9c6bd'});
  ironFence(env,{line:rear,base:.32,iron:1,pier:null,tint:steel,wall:'#dcd9d0'});
  ironFence(env,{line:ramp,base:.1,iron:1,pier:null,tint:steel});
  for(const r of [front,rear,ramp])tubes(env,r);
  walls.push([...rear[0],266.6,-571.2],[...rear.at(-1),262,-560.3]);
  // Ribbed black plate over the joint at the top of the path.
  box('metal',263.1,top(263.1,-573.1)-.02,-573.1,.75,.05,4.6,'#2f3234',-.7);
  strand(env);
  // Clipped bed that turns the corner with the rail.
  clippedHedge(env,z=>260.6-(z+576.6)*.72,-580.6,-576.6,1.15,.95,clip,-.1,false,'hedge',true);
  streetHedge(env,{a:263.1,b:268.3,z:x=>-580.9-(x-263.1)*.55,width:1.3,height:.95,colour:clip});
  walls.push([260.6,-576.6,263.5,-580.6],[263.5,-580.6,267.9,-583.6]);
  // Clipped square with a young tree, in the middle of the island.
  clippedHedge(env,()=>253.6,-581.75,-580.35,1.4,.72,[.95,1.12,.42],-.1,false,'hedge',true);
  solid(253.6,-581,1.5,1.5);
  // Green signal post with two heads, and the grey post of the cameras.
  let x=251.2,z=-583.3,y=top(x,z);
  box('white',x,y-.1,z,.2,5.6,.2,'#dfe2dd');box('metal',x-.105,y-.1,z,.03,5.6,.21,'#2f7d5b');box('metal',x,y-.1,z+.105,.2,5.6,.03,'#2f7d5b');
  for(const [u,v,a] of [[-.3,0,-pi/2],[0,-.3,pi]]){
    box('metal',x+u,y+3.9,z+v,.3,1.05,.3,'#1d2322',a);
    for(let i=0;i<3;i++)cyl('metal',x+u*1.5,y+4.03+i*.32,z+v*1.5,.1,.05,i===2?'#b02a22':i?'#8a6a1c':'#1f8a4b',8);
  }
  box('metal',x,y+2.3,z-.16,.32,.62,.12,'#1d2322');
  solid(x,z,.3,.3);
  x=248.5;z=-582.3;y=top(x,z);
  cyl('metal',x,y-.1,z,.085,6.8,'#73797b',9,.06);box('metal',x-.95,y+6.55,z,1.95,.07,.07,'#73797b',0,0,.07);
  box('white',x-1.75,y+6.35,z,.34,.14,.16,'#e2e4e1');box('metal',x,y+3.3,z+.14,.34,.5,.2,'#8f9698');solid(x,z,.25,.25);
  // Black lamp masts in the slabs. The second stands in grass by the wall,
  // behind five striped posts, with two small lights on the tiles.
  for(const [a,b] of [[262.2,-580.7],[259.7,-556.2]]){
    const h=top(a,b);
    box('metal',a,h-.1,b,.3,10,.3,black);box('metal',a-.5,h+9.9,b,1.2,.1,.42,black,0,0,-.2);
    env.canopyLamps?.push({x:a-.5,z:b,h:9.9});solid(a,b,.34,.34);
  }
  clippedHedge(env,()=>260.5,-559.9,-556.8,1.4,.5,clip,-.1,false,'hedge',true);
  looseStrip(env,t=>[259.2,top(259.2,-553.8+t),-553.8+t],8,[-1,0],{h:.22,w:.5,tone:tones.weed,seed:77});
  for(let i=0;i<5;i++)for(let k=0;k<5;k++)box('metal',257.4,top(257.4,-557+i*.5)+k*.19,-557+i*.5,.09,.19,.09,k%2?'#26272a':'#d9a02c');
  for(const h of [.3,.62])box('metal',257.4,top(257.4,-556)+h,-556,.04,.05,2,'#a6a7a3');
  walls.push([257.4,-557.1,257.4,-554.9]);
  // Loose golden leaves over the rim of the mosaic bed.
  for(const [f,l,o] of [[t=>[248.4+t,-568.5],2.7,[0,1]],[t=>[251.2,-569-t],6,[1,0]],[t=>[248.2,-575-t*-1],6,[-1,0]]])
    looseStrip(env,t=>{const [x,z]=f(t);return [x,env.ground(x,z)+.9,z]},l,o,{h:.5,w:.5,tone:[.42,.44,.08],both:true,seed:l*9+o[0]});
  box('plain',261.1,top(261,-555.9)+1.3,-555.9,.5,1.5,2.3,'#d8d5cb');
  for(const z of [-556.7,-555.1])box('metal',260.75,top(260.8,z)+1.75,z,.24,.26,.3,'#2b2e30');
  // White lamp post at the tip of the mosaic bed.
  cyl('white',249.2,top(249.2,-568.9)-.1,-568.9,.075,7.4,'#e3e4df',8,.05);
  // Lids and gully covers in the paving.
  for(const [a,b,w] of [[252.4,-584.5,.5],[253.6,-584.2,.45],[249.4,-584.6,.7]])box('metal',a,top(a,b)-.01,b,w,.02,w,'#77776f',.2);
  const c=252.9,d=-584.9;
  cyl('metal',c,ground(c,d)+.27,d,.38,.02,'#8b8878',14);
}

// Rails, red disc and camera pole on that strip, from stops 0820430466P and
// 0820488436P. The disc shows its painted back to the south.
function strand(env){
  const {box,cyl,ground,solid,walls,buf,lin}=env,top=(x,z)=>ground(x,z)+walk;
  const near=[[249.3,-533],[248.75,-533.1],[248.75,-545.4],[249.3,-546.3],[250,-546.2],[250.5,-545.3]],far=[[250.5,-545.3],[254.05,-541],[254.05,-531.5]];
  for(const line of [near,far]){ironFence(env,{line,base:0,iron:1.25,pier:null,tint:steel});tubes(env,line)}
  const x=253.5,z=-536.5,y=top(x,z);
  cyl('metal',x,y-.1,z,.035,2.5,'#8f9492',7);
  const P=(r,i,o)=>[x+o,y+2.1+r*Math.sin(i*Math.PI/9),z+r*Math.cos(i*Math.PI/9)],B=buf('metal',x,z),red=lin('#b8383c');
  for(const o of [-.045,.045])for(let i=0;i<18;i++)
    B.quad(...(o<0?[P(0,0,o),P(.3,i,o),P(.3,i+.5,o),P(.3,i+1,o)]:[P(0,0,o),P(.3,i+1,o),P(.3,i+.5,o),P(.3,i,o)]),[Math.sign(o),0,0],[[0,0],[1,0],[1,1],[0,1]],red);
  const u=250.6,v=-539.2,g=top(u,v);
  cyl('metal',u,g-.1,v,.11,6.6,'#8d918e',9,.07);box('metal',u-.3,g+5.3,v+.65,1.5,.06,.06,'#8d918e',-2);
  cyl('white',u-.58,g+4.95,v+1.25,.15,.3,'#dedfda',9);box('metal',u,g+1,v-.13,.3,.45,.16,'#9a9e9b');solid(u,v,.25,.25);
}

function trees(){
  const items=[];
  // The banyan in the mosaic bed comes from street-rows.js. Smaller street
  // trees stand in the square bed and the clipped hedge.
  items.push({k:0,x:253.6,z:-581,s:1.3,crown:1,c:[.56,.72,.38],azimuth:2.2});
  items.push({k:0,x:263.7,z:-578.3,s:.52,crown:1,c:[.75,.85,.36],azimuth:1.4,stretch:1.19});
  return items;
}

export function hongfuCorner(env){
  paving(env);marks(env);fittings(env);
  return trees();
}
