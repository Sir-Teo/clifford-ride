// 鸿福路 beside 祈福缤纷汇 and the school, between 学院路 and the start of
// the underpass, from the street views of 28 December 2022. Stop IDs and
// what is inferred are in docs/street-view-hongfu.md.
import {streetEdge,streetHedge,ironFence} from './street-edge.js';
import {streetBarriers} from './street-barriers.js';
import {paint,strip,arrow} from './street-marks.js';
import {denseTree} from './street-planting.js';
import {slab} from './hongfu-plan.js';
import {underpassFrame,routeSigns} from './hongfu-signs.js';

const level=.165,up=[0,1,0],square=[[0,0],[0,1],[1,1],[1,0]];
const black='#24272a',cream='#dcd8ce',grey=[.62,.68,.74];
const lerp=(line,x)=>{
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    if(x<=c||i===line.length-1)return b+(d-b)*(x-a)/(c-a);
  }
};
// Face of the south kerb, from the rounded corner of 学院路.
const corner=[[246.2,-578.2],[246.9,-580.9],[248.6,-583.2],[251.6,-584.9],[256,-585.8],[262,-586.15]];
const southLine=[[262,-586.15],[302.4,-586.5],[389.6,-590.35]];
const southZ=x=>lerp(x<262?corner:southLine,x);
const wall=-580.5;
// Centre railing, and the railing between the underpass lanes and the
// eastbound carriageway.
const centre=[[270.5,-595.9],[292,-597.3],[302,-599.2],[318,-602.1],[335.6,-604.9],[352.1,-605.12]];
const inner=[[332.5,-596.5],[347,-597.3],[363.4,-598]];
const northIsland=[[351.8,-604.85],[379.4,-605.55]],southIsland=[[365.8,-597.95],[379.4,-598.5]];

const edges=[
  {line:corner,kerb:'plain',walk:[]},
  {line:southLine,kerb:'plain',walk:[]},
  {line:northIsland,out:-1,kerb:'plain',rise:.34,stone:.62,solid:true},
  {line:southIsland,out:1,kerb:'plain',rise:.34,stone:.5,solid:true}
];
const clip=[.5,.66,.3];
const hedges=[
  {a:249.6,b:254,z:x=>-580.9-(x-249.6)*.68,width:1.35,height:.66,colour:clip},
  {a:253.6,b:298.6,z:-583.95,width:1.05,height:.68,colour:clip},
  {a:346.4,b:351.6,z:-582.2,width:1.3,height:.42,colour:clip},
  {a:371,b:389.5,z:x=>southZ(x)+3.1,width:.95,height:.62,colour:clip},
  {a:357.6,b:361.5,z:-582.4,width:.9,height:.75,colour:[.3,.42,.2]}
];
const steel=[.42,.42,.39];
// The railing round the path that descends along the school wall.
const fences=[
  {line:[[248.5,-572.6],[248.7,-578.3],[250.9,-581],[254.4,-583.1],[298.8,-583.25]],base:0,iron:1.08,pier:null,tint:steel}
];
const barriers=[
  {type:'rail',line:centre},
  {type:'rail',line:[[352.2,-605.15],[363.4,-605.42],[379.2,-605.85]],base:level+.34},
  {type:'rail',line:inner},
  {type:'rail',line:[[366.2,-598.2],[379.2,-598.74]],base:level+.34},
  // Linked blocks hold the double yellow line back to 学院路, then follow
  // the edge of the brick forecourt.
  {type:'blocks',at:[[268.4,-595.7],[265.6,-595.6],[262.2,-595.5],[258.8,-595.4],[255.4,-595.3]],link:'bar'},
  {type:'blocks',line:[[277.4,-604.1],[299.2,-607.3],[310.6,-609.35]],pitch:3.5,link:'bar'},
  {type:'frame',at:[[339.2,-597.75,.05]],width:.8,height:1.55,legs:[.72,.72,.69]},
  {type:'cone',at:[[343.6,-598.1],[253.6,-595.2]]}
];
// Lids and gullies seen in the lanes.
const lids=[[281.3,-592.6],[304.6,-593.4],[307.8,-590.4],[327.6,-592.3],[321.6,-608.1],[343,-610.3],[356.3,-600.9]];
const grates=[[250.6,-586.9],[279.6,-588.3]];

// The forecourt of slabs between the kerb and the school wall.
const back=x=>x<254?-580.9-(x-249.6)*.68+.5:x<299?-583.4:wall;
export function mallLift(x,z){
  return x>246.6&&x<389.6&&z<-578.2&&z>southZ(x)&&z<back(x)?level+.11:0;
}
function forecourt({buf,ground}){
  const P=(x,z)=>[x,ground(x,z)+level+.11,z];
  for(let x=249.6;x<389.6;){
    const X=Math.min(389.6,x+2.5,x<254?254:x<299?299:1e3);
    const mid=(x+X)/2,a=southZ(x)+.16,b=southZ(X)+.16,A=back(mid<254?x:mid),B=back(mid<254?X:mid);
    const n=Math.ceil((A-a)/2.4);
    for(let i=0;i<n;i++){
      const p=[P(x,a+(A-a)*i/n),P(x,a+(A-a)*(i+1)/n),P(X,b+(B-b)*(i+1)/n),P(X,b+(B-b)*i/n)];
      buf('pave',x,a).quad(...p,up,p.map(([x,,z])=>[x*.45,z*.45]),grey);
    }
    x=X;
  }
  // Rounded corner, as a fan from its back edge.
  const B=buf('pave',248,-581),hub=[249.6,-577.4],ring=[[246.35,-577.4],...corner.slice(0,4).map(([x,z])=>[x+.1,z+.1]),[249.6,southZ(249.6)+.16]];
  for(let i=1;i<ring.length;i++){
    const o=B.nv;
    for(const [x,z] of [hub,ring[i],ring[i-1]])B.v(...P(x,z),0,1,0,x*.45,z*.45,...grey);
    B.tri(o,o+1,o+2);
  }
  // Carriageway in front of the curve.
  const C=buf('lane',248,-584),apex=[245.7,-586.4];
  const rim=[[245.7,-577.6],...corner,[262.3,-586.4]];
  for(let i=1;i<rim.length;i++){
    const o=C.nv;
    for(const [x,z] of [apex,rim[i-1],rim[i]])C.v(x,ground(x,z)+level-.004,z,0,1,0,x*.21,z*.21,...slab);
    C.tri(o,o+2,o+1);
  }
}

function surface(env){
  const {buf,ground,mats,cv,tx}=env,white=paint(env,[.68,.68,.65]),worn=paint(env,[.47,.47,.45]),yellow=paint(env,[.56,.36,.07],'white');
  const along=(draw,line,shift,w)=>{
    for(let i=1;i<line.length;i++)strip(draw,line[i-1][0],line[i-1][1]+shift,line[i][0],line[i][1]+shift,w);
  };
  const double=[[252,-595.2],...centre.slice(0,-1)];
  along(yellow,double,.17,.12);along(yellow,double,-.17,.12);
  const dashes=(line,a,b,on,pitch)=>{
    for(let x=a;x<b;x+=pitch)strip(worn,x,lerp(line,x),x+on,lerp(line,x+on),.14);
  };
  dashes([[252,-593.1],[300,-592.6],[316,-594.9],[332,-596.3]],255,330,2.2,6.2);
  dashes([[252,-589.7],[300,-589.6],[316,-591],[347,-592.95]],257,346,2.2,6.2);
  dashes([[303,-595.6],[317,-598]],304,316,2,6);
  strip(white,251.9,-595.1,251.9,-586.2,.34);
  for(const z of [-600.2,-596.6])arrow(white,316,z,1);
  for(const z of [-593.4,-589.6])arrow(white,258,z-1.2,1,z<-592?-1:0);
  // Lane names before the underpass.
  if(cv){
    if(!mats.laneNames){
      const k=96,[c,g]=cv(k*2,k*2);
      g.fillStyle='#d5d4cc';g.font='600 82px "Noto Sans SC","PingFang SC",sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      [...'祈福隧道'].forEach((t,i)=>g.fillText(t,k*(i%2+.5),k*((i>>1)+.53)));
      mats.laneNames=(mats.hongfuText??mats.paint).clone();
      mats.laneNames.map=tx(c);
    }
    const B=buf('laneNames',307,-597);
    for(const [z,x] of [[-597.3,307.5],[-594.2,305.5]]){
      const p=(u,v)=>[x+u,ground(x+u,z+v)+level+.02,z+v];
      B.quad(p(-1.9,-1.05),p(-1.9,1.05),p(1.9,1.05),p(1.9,-1.05),up,[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
    }
  }
  for(const [x,z] of lids){
    const P=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*.42,ground(x+u*.42,z+v*.42)+level+.014,z+v*.42]);
    buf('laneIron',x,z).quad(...P,up,square,[1,1,1]);
  }
  const dark=paint(env,[.05,.05,.05],'white');
  for(const [x,z] of grates)for(let i=0;i<6;i++)strip(dark,x+i*.16,z,x+i*.16,z+.5,.08);
}

// Square mast, open frame and flat head of the street's tall lamps.
export function portalLamp({box,ground,canopyLamps,solid},x,z,dir){
  const y=ground(x,z)+.25;
  box('metal',x,y-.15,z,.5,.2,.5,black);
  box('metal',x,y,z,.3,6.9,.3,black);
  for(const s of [-.13,.13]){
    box('metal',x+s,y+6.8,z,.055,2.3,.055,black);
    box('metal',x+s,y+9.02,z+.33*dir,.05,.9,.05,black,0,.82*dir);
  }
  box('metal',x,y+9.45,z+1.05*dir,.42,.1,1.15,black,0,-.3*dir);
  box('white',x,y+9.42,z+1.05*dir,.34,.03,1,'#e4e6e2',0,-.3*dir);
  box('metal',x,y+3.7,z,1.1,.07,.09,black);
  canopyLamps?.push({x,z:z+1.05*dir,h:9.4});
  solid(x,z,.34,.34);
}

function furniture(env){
  const {box,cyl,ground,solid,walls}=env;
  for(const [x,z] of [[266.4,-583.2],[284.6,-583.2],[303,-583.9],[324.5,-584.9],[346,-585.4],[367,-585.6],[388,-586.8]])portalLamp(env,x,z,-1);
  for(const [x,z] of [[258.3,-608.6],[284.6,-606],[321.2,-613.4],[339.4,-616.2]])portalLamp(env,x,z,1);
  const top=(x,z)=>ground(x,z)+.27;
  // Thin camera poles and the braced pole with its box behind the railing.
  for(const [x,z,h] of [[273.6,-583.2,3.4],[295.3,-584.2,4.4]])cyl('metal',x,top(x,z)-.1,z,.055,h,'#a7a69f',7);
  {
    const x=291.4,z=-582.7,y=top(x,z);
    cyl('metal',x,y-.1,z,.07,5,'#565a59',7);box('metal',x,y+4.75,z,1.5,.08,.08,'#565a59');box('metal',x-.05,y+2.4,z-.16,.7,.85,.26,'#2b2f30');
    for(const s of [-.65,.65])box('metal',x+s,y+4.6,z-.1,.16,.15,.34,'#cfcfc9');
  }
  // White seats with planting at the foot of the wall.
  for(const x of [304.2,311,320.1,334.6]){
    const z=-583.5,y=top(x,z);
    box('plain',x,y-.1,z,1.65,.6,.75,cream);box('plain',x,y+.48,z,1.48,.06,.58,'#4d4335');
    solid(x,z,1.65,.75);
    for(const s of [-.45,.4])env.items.push({k:2,x:x+s,z,s:.42,lift:.72,c:[.7,.9,.45],azimuth:x+s});
  }
  // Low white walls and painted railings at the steps of the lower level.
  for(const [a,b] of [[338.2,342.2],[343.7,345.6]]){
    const z=-583.3,m=(a+b)/2,y=top(m,z);
    box('plain',m,y-.1,z,b-a,.55,.22,'#e3e0d8');walls.push([a,z,b,z]);
    ironFence(env,{line:[[a,z],[b,z]],base:.72,iron:.8,pier:null,wall:'#e3e0d8',tint:[.5,.27,.24]});
  }
  for(const x of [342.2,343.7]){box('plain',x,top(x,-582)-.1,-582,.18,.9,2.7,'#e3e0d8');solid(x,-582,.2,2.7)}
  // Blue parking board facing the kerb, without its small text.
  {
    const x=326.4,z=-583.7,y=top(x,z);
    box('white',x,y+.12,z,1.75,1.05,.06,'#242a5c',0,.14);
    for(const s of [-.7,.7])box('metal',x+s,y-.05,z+.15,.06,.5,.5,'#8f9496');
    env.sign?.('',x,y+.66,z-.045,Math.PI,1.66,.96,{streetPlate:true,glow:.05,draw(g,w,h){
      g.fillStyle='#242a5c';g.fillRect(0,0,w,h);g.fillStyle='#e6e7ee';g.textAlign='center';g.textBaseline='middle';
      g.font='600 '+h*.25+'px "Noto Sans SC","PingFang SC",sans-serif';
      g.fillText('南区停车场',w/2,h*.34);g.fillText('往前50米',w/2,h*.64);
    }});
    solid(x,z,1.75,.3);
  }
  // Boards tied to the railings, and the flexible posts at the frame.
  for(const [x,z] of [[325.4,-611.1],[327.1,-611.4],[333.5,-612.9]])box('white',x,ground(x,z)+.62,z+.42,.62,.72,.03,'#dedccd',.18);
  for(const [x,z] of [[363.2,-598.9],[363.9,-598.75],[363.5,-598.55]]){
    const y=ground(x,z)+level;
    for(let i=0;i<5;i++)cyl('plain',x,y+i*.15,z,.045,.15,i%2?'#e7e2da':'#b9432f',7);
  }
  // White pots at the east end of the second bed.
  for(const [x,z,s] of [[293.6,-609.6,1.25],[294.5,-609.2,.9]]){
    const y=ground(x,z)+.1;
    cyl('plain',x,y,z,.2,.42,'#ece9e1',10,.42);solid(x,z,.6,.6);
    env.items.push({k:2,x,z,s,lift:.5,c:[.55,.75,.4],azimuth:x});
  }
  // Slim post lamp with a small globe at the kerb.
  cyl('metal',293,ground(293,-606.9)+.1,-606.9,.05,7.3,'#4a4d4c',7);cyl('white',293,ground(293,-606.9)+7.35,-606.9,.13,.3,'#efeee8',8);
  solid(293,-606.9,.15,.15);
  // Striped bins east of the piers.
  for(const [x,z] of [[362.2,-584.6],[365.6,-584.9]])for(let i=0;i<3;i++)
    box('plain',x,top(x,z)-.02+i*.2,z,.42-.05*i,.2,.42-.05*i,i%2?'#2a2a2b':'#cf9b2c');
}

function trees(){
  const items=[],green=[.5,.64,.4],bright=[.9,1.12,.48];
  const dense=(...a)=>items.push(...denseTree(...a));
  // Small round crowns in the hedge, then along the wall.
  for(const [i,x] of [261.5,269.4,277,285,293.8].entries())dense(x,-583.5,.64,green,{azimuth:i*2.2,n:3,stretch:1.05});
  for(const [i,x] of [307.7,314.2,320.3,327.6,335.6].entries())dense(x,-582.2,.46+.03*(i%3),[.95,.88,.4],{azimuth:i*1.7,n:3,stretch:1.45});
  for(const [i,x] of [371.8,378,384.6].entries())dense(x,-584.6,.6,green,{azimuth:i*2.9,n:3});
  // Forecourt: a dark round tree, a yellowing one, a terminalia in tiers
  // and a bright round crown beside it.
  dense(270.6,-612.6,1.3,[.42,.54,.34],{azimuth:.4,n:6});dense(263.2,-612.4,1.05,[1.05,1.1,.48],{azimuth:2.1});
  dense(266.8,-610.8,.6,green,{n:3});dense(273,-611,.6,green,{n:3});
  items.push({k:0,x:283.1,z:-610.6,s:1.05,crown:3,c:[.8,.9,.45],azimuth:.9,stretch:1.05});
  dense(288,-610.1,1.02,bright,{azimuth:1.9,n:5});dense(291.6,-609.8,.5,green,{n:3});
  items.push({k:1,x:345.4,z:-617.6,s:.98,azimuth:.7,c:[.8,1,.7]});
  return items;
}

export function hongfuMall(env){
  const r=env.roads[267];
  if(r?.finish!=='hongfu')return [];
  const items=[],E={...env,items};
  for(const e of edges)streetEdge(env,{...e,walls:env.walls});
  for(const h of hedges)streetHedge(env,h);
  for(const f of fences)ironFence(env,f);
  // Top tube of the steel railing.
  for(let i=1,p=fences[0].line;i<p.length;i++){
    const [a,b]=p[i-1],[c,d]=p[i],n=Math.ceil(Math.hypot(c-a,d-b)/6);
    for(let k=0;k<n;k++){
      const x=a+(c-a)*(k+.5)/n,z=b+(d-b)*(k+.5)/n;
      env.box('metal',x,env.ground(x,z)+1.07,z,Math.hypot(c-a,d-b)/n,.06,.06,'#b9b7b0',Math.atan2(b-d,c-a));
    }
  }
  forecourt(env);surface(env);
  streetBarriers(env,barriers);
  underpassFrame(E);routeSigns(E);furniture(E);
  return [...items,...trees()];
}
