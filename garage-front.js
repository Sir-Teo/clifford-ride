// West front of the school garage as it stood in December 2022. The rounded
// tiled wall is in school-corner.js. South of it an open undercroft stands on
// square white columns under a tiled parapet with wire along the top.
// Street view stops 09004800122212280820370606P, …546096P, …430466P and
// …488436P. South of z = −505 no picture shows the front after 2019.
// North of −526 the front stands seven metres further back, along the plan
// in school-corner.js.
import {terraceMosaic} from './abc-mosaic.js';
import {clippedHedge} from './street-hedge.js';
import {looseStrip,looseCrown,tones} from './loose-planting.js';
import {kerbBin} from './cuihu-gates.js';
import {schoolVerge} from './college-road.js';
import {bayRuns} from './xueyuan-edges.js';
import {cornerLine,cornerSouth,cornerX,cornerEnd,openFront} from './school-corner.js';

export const undercroft=[[cornerSouth,-505]];
const columns=[-523.3,-518,-512.7,-507.4];
// Columns of the recessed part, read from three circles.
const inner=[[260.8,-551.7],[260.1,-544.5],[259.7,-537.4],[259.7,-530.6]];
const X=251.3,back=258.5,uv=[[0,0],[1,0],[1,1],[0,1]];

export function garageFront(W,deck){
  if(!schoolVerge(W.roads))return;
  const low=deck-6,ceiling=deck-.47;
  const {box,buf,ground,lin,walls}=W,tile=W.tx&&W.cv?terraceMosaic(W):'white';
  const white=lin('#e9e9e4'),stain=lin('#b9bab2'),soffit=lin('#8f9291'),dark=lin('#33383a');
  const top=deck+.84;
  // Tile sheets repeat every 2.56 m. Long faces are cut at the columns.
  const west=(m,x,z,Z,y,Y,c,shade)=>buf(m,x,z).quad([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],[-1,0,0],
    [[z/2.56,y/2.56],[Z/2.56,y/2.56],[Z/2.56,Y/2.56],[z/2.56,Y/2.56]],c,undefined,shade);
  // A steel door with a hood in the rounded wall.
  const doorZ=-561.7,i=cornerLine.findIndex(([,z])=>z<doorZ),[ax,az]=cornerLine[i-1],[bx,bz]=cornerLine[i];
  const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,yaw=Math.atan2(-uz,ux),foot=ground(cornerX(doorZ),doorZ)+.1;
  const onWall=(t,o)=>[cornerX(doorZ)+ux*t+uz*(o+.2),doorZ+uz*t-ux*(o+.2)];
  const put=(t,o,w,h,d,c)=>{const [x,z]=onWall(t,o);box('metal',x,foot,z,w,h,d,c,yaw)};
  put(0,.03,1.5,2.12,.06,'#3a3532');
  for(const t of [-.8,.8])put(t,.05,.09,2.2,.09,'#6c6a66');
  // Parapet in front of the deck. The drip edge is streaked with grey.
  for(let z=cornerSouth;z<-505;z+=5.625){
    const Z=Math.min(z+5.625,-505);
    west(tile,X-.28,z,Z,ceiling-.05,top,white);
    west('plain',X-.3,z,Z,ceiling-.13,ceiling+.14,stain,[.8,.86,1,1]);
  }
  buf('plain',X,-514).quad([X-.28,ceiling-.13,-505],[X-.28,ceiling-.13,cornerSouth],[X+.1,ceiling-.13,cornerSouth],[X+.1,ceiling-.13,-505],[0,-1,0],uv,soffit);
  box('plain',X-.13,top,-514.5,.34,.07,19,'#c9c9c3');
  // Galvanised posts lean out over the road with five wires between them.
  const n=W.compact?4:8,post=i=>-523.8+18.6*i/n;
  for(let i=0;i<=n;i++)W.beam('metal',W.V(X-.1,top,post(i)),W.V(X-.34,top+1.28,post(i)),.05,.05,'#6f7574');
  for(let k=0;k<(W.compact?3:5);k++){const h=.24+.24*k*(W.compact?1.8:1);
    box('metal',X-.1-.19*h,top+h,-514.5,.018,.018,18.6,'#8a908f')}
  recess(W,deck,low,ceiling,tile,stain,soffit);
  // Under the deck: floor, soffit, side walls, columns and a white downpipe.
  for(const [a,b] of undercroft){
    for(let z=a;z<b-.01;z+=4){
      const Z=Math.min(b,z+4),p=(x,v,h)=>[x,ground(X,v)+h,v];
      buf('plain',X,z).quad(p(X,z,.2),p(X,Z,.2),p(back,Z,.2),p(back,z,.2),[0,1,0],[[0,z/3],[0,Z/3],[2.4,Z/3],[2.4,z/3]],lin('#8c8b86'),undefined,[1,1,.42,.42]);
    }
    buf('plain',X,a).quad([X,ceiling,b],[X,ceiling,a],[back,ceiling,a],[back,ceiling,b],[0,-1,0],uv,soffit,undefined,[1,1,.45,.45]);
    west('plain',back-.03,a,b,low,ceiling,dark);
    for(const [z,s] of [[a,1],[b,-1]])buf('plain',X,z).quad(...(s>0?[[back,low,z],[X,low,z],[X,ceiling,z],[back,ceiling,z]]:
      [[X,low,z],[back,low,z],[back,ceiling,z],[X,ceiling,z]]),[0,0,s],uv,soffit,undefined,s>0?[.5,1,1,.5]:[1,.5,.5,1]);
    walls.push([back-.1,a,back-.1,b],[X,a,back,a],[X,b,back,b]);
  }
  for(const z of columns){
    const y=ground(X+.6,z)+.1;
    box('white',X+.62,y,z,.72,ceiling-y,.72,'#e4e5e0');
    W.solid(X+.62,z,.72,.72);
  }
  W.cyl('white',X-.34,ceiling-.1,-522.6,.055,top-ceiling,'#eceee9',7);
}

// The recessed front: a tall tiled parapet on a stained drip edge, bare
// columns behind it, and the dark hall under the deck.
function recess(W,deck,low,ceiling,tile,stain,soffit){
  const {box,buf,ground,lin,walls}=W,crown=deck+2.4,foot=ceiling-.16,warm=lin('#e3e1d8');
  for(let i=1;i<=openFront;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i],L=Math.hypot(c-a,d-b),n=[(d-b)/L,0,(a-c)/L],m=Math.ceil(L/4.4),yaw=Math.atan2(b-d,c-a);
    for(let k=0;k<m;k++){
      const p=(t,y,o)=>[a+(c-a)*t/m+n[0]*o,y,b+(d-b)*t/m+n[2]*o],S=L/m;
      const face=(B,y,Y,o,tint,u,shade)=>buf(B,a,b).quad(p(k+1,y,o),p(k,y,o),p(k,Y,o),p(k+1,Y,o),n,
        [[S*(k+1)/u,y/u],[S*k/u,y/u],[S*k/u,Y/u],[S*(k+1)/u,Y/u]],tint,undefined,shade);
      face(tile,foot,crown,.02,warm,2.56,[.86,.86,1,1]);
      face('plain',foot-.05,foot+.2,.07,stain,3,[.78,.84,1,1]);
      const [x,,z]=p(k+.5,0,-.1);
      W.beam('metal',W.V(x,crown,z),W.V(x+n[0]*.2,crown+1.3,z+n[2]*.2),.06,.06,'#5b6160');
    }
    const at=(o)=>[(a+c)/2+n[0]*o,(b+d)/2+n[2]*o],[x,z]=at(-.1),[u,v]=at(-.22);
    box('plain',x,crown,z,L+.2,.07,.36,'#bdbcb4',yaw);
    box('plain',u,foot,v,L,crown-foot,.3,'#d5d3ca',yaw);
    for(let k=0;k<4;k++){const [e,f]=at(.02+.045*k);box('metal',e,crown+.28+k*.3,f,L,.02,.02,'#7d8382',yaw)}
  }
  const e=cornerEnd-.02,N=-554.2,uv=[[0,0],[1,0],[1,1],[0,1]];
  buf('plain',e,-540).quad([e,low,N],[e,low,cornerSouth],[e,ceiling,cornerSouth],[e,ceiling,N],[-1,0,0],uv,lin('#1d2122'));
  buf('plain',262,N).quad([e,low,N],[259.9,low,N],[259.9,ceiling,N],[e,ceiling,N],[0,0,1],uv,soffit,undefined,[.35,.8,.8,.35]);
  buf('plain',262,-526).quad([258.5,low,cornerSouth-.1],[e,low,cornerSouth-.1],[e,ceiling,cornerSouth-.1],[258.5,ceiling,cornerSouth-.1],[0,0,-1],uv,soffit,undefined,[.8,.35,.35,.8]);
  for(let z=N;z<cornerSouth-.1;z+=4){
    const Z=Math.min(cornerSouth,z+4),p=(x,v)=>[x,ground(261,v)+.175,v];
    buf('plain',263,z).quad(p(259.4,z),p(259.4,Z),p(e,Z),p(e,z),[0,1,0],[[0,z/3],[0,Z/3],[2.3,Z/3],[2.3,z/3]],lin('#77766f'),undefined,[1,1,.3,.3]);
  }
  walls.push([e,N,e,cornerSouth]);
  for(const [x,z] of inner){
    const y=ground(x,z)+.1;
    box('white',x,y,z,.78,ceiling-y,.78,'#dcdbd2');W.solid(x,z,.78,.78);
  }
}

// The bays along the school fence, read off the 3 May 2017 circles
// 09004800011705030930003149B to …930213189B. The garage came later and
// its southern drive (z −442 to −420) replaces the bays that stood there.
const lip=z=>240.4-.4*(z+590.3)/194.5+5.3,rear=250.28;
// [z, model, colour, turn], noses to the fence unless turned.
const silver=[.52,.54,.55],pearl=[.86,.87,.84],ink=[.022,.025,.03],slate=[.13,.145,.16],wine=[.24,.02,.03],
  bronze=[.13,.1,.075],cream=[.62,.6,.52];
const stalls=[[-478.9,0,ink],[-476.3,1,slate],[-473.9,1,silver],[-469.6,0,pearl,.12],[-466.9,0,ink,.1],[-463.9,0,pearl,.05],
  [-458.9,1,wine],[-456.3,1,silver],[-453.8,0,cream],[-449.4,2,silver,.1],[-446.9,0,slate,.05],[-444.4,0,ink],
  [-417.9,2,silver],[-415.1,2,bronze],[-409.2,0,pearl,.1],[-406.5,1,slate,.08],[-403.9,1,silver,.1]];
// Planted islands [from, to] with a mature tree in most of them.
const beds=[[-482.4,-480.6],[-472.6,-471.2],[-462.3,-460.4],[-452.4,-450.9],[-443.2,-442.9],[-411.9,-410.6]];
const mature=[[-481.4,246.9,1.28],[-479.8,249.6,.86],[-475.5,249.7,.84],[-471.9,247.3,1.36],[-470.6,249.7,.8],[-461.5,247.6,1.12],
  [-460.1,249.5,.86],[-455.3,249.7,.8],[-451.7,246.9,1.3],[-448.9,249.7,.82],[-443.1,246.9,1.2],[-418.9,249.5,.95],[-414.8,249.7,.8],
  [-411.3,247,1.24],[-410.2,249.7,.84],[-402.3,247.2,1.2],[-508.3,249.4,1],[-495,249.3,1.05],[-487.8,249.5,.95]];
const scooters=[[-490.9,249,1.9,slate],[-486.6,248.4,2.4,[.05,.16,.24]],[-485.5,248.7,1.2,ink],[-484.6,248.2,1.5,[.3,.32,.3]],[-483.6,248.9,1.7,[.05,.2,.33]]];
// Motorbikes in a row behind the bars of the bus yard, read at z −273.6.
// The yard itself stood about a metre higher than the road. See
// docs/street-view-school.md.
const yardBikes=[[-283.2,ink],[-281.7,wine],[-280.4,slate],[-279.3,ink],[-278.3,wine],[-277.1,silver],[-276.1,ink],[-274.8,[.05,.16,.24]],[-273.9,silver],[-271.1,ink],[-270,wine]];

export function garageBays(W){
  if(!schoolVerge(W.roads))return [];
  const {ground,buf,lin,box,cyl,solid}=W,items=[],up=[0,1,0];
  const p=(x,z,h=.143)=>[x,ground(x,z)+h,z];
  const brick=buf('westPaver',248,-470),clay=lin('#a79e88');
  for(const [lo,hi] of bayRuns)for(let z=lo;z<hi-.01;z+=2){
    const Z=Math.min(hi,z+2);
    for(let k=0;k<3;k++){
      const at=(t,v)=>lip(v)+(rear-lip(v))*t/3,c=clay.map(v=>v*(.9+.12*Math.sin(z*1.7+k*2)));
      brick.quad(p(at(k,z),z),p(at(k,Z),Z),p(at(k+1,Z),Z),p(at(k+1,z),z),up,[[at(k,z),z],[at(k,Z),Z],[at(k+1,Z),Z],[at(k+1,z),z]].map(([a,b])=>[a*1.38,b*1.38]),c);
    }
    // Flush kerb stones along the carriageway.
    const B=buf('kerb',lip(z),z),e=(v,o,h)=>p(lip(v)+o,v,h);
    B.quad(e(z,-.1,.158),e(Z,-.1,.158),e(Z,.06,.165),e(z,.06,.165),up,[[0,0],[1,0],[1,.1],[0,.1]],lin('#9b978c'));
  }
  const green=[.26,.42,.11];
  for(const [a,b] of beds){
    clippedHedge(W,()=>247.9,a,b,4.5,.44,green);
    looseStrip(W,t=>[245.9,ground(245.9,a+t)+.2,a+t],b-a,[-1,0],{h:.45,w:.4,tone:tones.weed,seed:Math.round(-a)});
    solid(247.9,(a+b)/2,4.5,b-a);
  }
  // The long bed south of the gate: a lime border round dark red shrubs,
  // two clipped balls, coming to a point towards the gate.
  const border=(x,a,b,w)=>clippedHedge(W,typeof x==='function'?x:()=>x,a,b,w,.47,[.4,.56,.12]);
  const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
  const west=z=>lip(z)+.55+2.25*ease((-490.3-z)/5);
  // Concrete runs up to the kerb of the bed where the road flares out.
  const slab=buf('lane',246.5,-497),tone=lin('#b9b4a6');
  for(let z=-504;z<-490;z+=2){
    const q=[[lip(z),z],[lip(z+2),z+2],[west(z+2)-.35,z+2],[west(z)-.35,z]];
    slab.quad(...q.map(([x,v])=>p(x,v,.151)),up,q.map(v=>v.map(t=>t*.175)),tone);
    const k=(o,h,v)=>p(west(v)-o,v,h),K=buf('kerb',west(z),z),c=lin('#a9a597');
    K.quad(k(.35,.14,z),k(.35,.27,z),k(.35,.27,z+2),k(.35,.14,z+2),[-1,0,0],[[0,0],[0,.13],[2,.13],[2,0]],c);
    K.quad(k(.35,.27,z),k(.1,.27,z),k(.1,.27,z+2),k(.35,.27,z+2),up,[[0,0],[.2,0],[.2,2],[0,2]],c);
  }
  border(west,-503.6,-489.9,.62);border(()=>249.75,-503.6,-489.9,.5);
  clippedHedge(W,z=>(west(z)+249.75)/2,-503.2,-490.2,1.1,.4,[.16,.06,.075]);
  clippedHedge(W,()=>247.9,-490.2,-489.6,4.3,.47,[.4,.56,.12]);
  // Leaves over the clipped bodies: bright lime round a wine red middle.
  const over=(o,h,tone,seed,w=.5)=>looseStrip(W,t=>{const v=-503.4+t,x=west(v)+o;return [x,ground(x,v)+h,v]},13.3,[-1,0],{h:.36,w,tone,seed});
  over(-.18,.2,[.62,.78,.16],61);over(.62,.24,[.4,.1,.14],62,.6);over(1.1,.26,[.34,.08,.12],63,.6);over(1.55,.3,[.58,.74,.16],64);
  for(const [x,z,r] of [[249.1,-496.2,.5],[248.2,-492.3,.6]])looseCrown(W,x,ground(x,z)+.4,z,r,.75,tones.dark,Math.round(-z));
  solid(249.3,-499.5,1.9,8.2);solid(248.95,-492.3,2.6,5.4);
  cyl('metal',246.6,ground(246.6,-490.4)-.05,-490.4,.045,3.1,'#2f7a5c',8);solid(246.6,-490.4,.1,.1);
  // Blue rain canopy on one of the electric bikes.
  const y=ground(248.4,-486.6)+.15,B=buf('white',248.4,-486.6),blue=lin('#1f86b5');
  for(let i=0;i<5;i++){
    const q=(t,s)=>[248.4+s*.42,y+1.78+.28*Math.sin(Math.PI*(.12+.8*t)),-487.5+1.85*t];
    const a=i/5,b=(i+1)/5,o=[q(a,-1),q(b,-1),q(b,1),q(a,1)];
    B.quad(...o,up,[[0,0],[1,0],[1,1],[0,1]],blue);B.quad(...o.slice().reverse(),[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],blue.map(v=>v*.5));
  }
  for(const s of [-1,1])cyl('metal',248.4+s*.3,y+.9,-486.1,.012,1.05,'#8d9294',5);
  kerbBin({...W,ground:(x,z)=>ground(x,z)+.143},246,-443.6,false);
  // The compact school has no fence of its own here. Give the creepers
  // the same bars and piers that the full build draws at x 250.5.
  if(W.compact&&W.fence){
    W.fence([[250.5,-505],[250.5,-442]],1.7,3.3);
    W.fence([[250.5,-420],[250.5,-402]],1.7,3.3);
  }
  // Creepers over the school fence, thickest along the top rail.
  for(const [a,b] of [[-504.6,-442.6],[-419.4,-402.4]])for(let z=a;z<b;z+=8){
    const l=Math.min(8,b-z),line=h=>t=>[250.62,ground(250.62,z+t)+h,z+t];
    looseStrip(W,line(1.35),l,[-1,0],{h:.62,w:.3,tone:tones.lime,both:true,gaps:.2,seed:Math.round(-z)});
    looseStrip(W,line(1.6),l,[-1,0],{h:.7,w:.24,tone:tones.dark,hang:true,gaps:.45,seed:Math.round(-z)+3});
    looseStrip(W,line(.02),l,[-1,0],{h:.8,w:.4,tone:tones.dark,gaps:.25,seed:Math.round(-z)+5});
  }
  // Bare earth under the big trees between the last bay and the courts.
  const earth=buf('lane',248,-397),loam=lin('#7a6249');
  for(let z=-402.6;z<-393.05;z+=1.6){
    const Z=Math.min(-393,z+1.6),q=(x,v)=>p(x,v,.16-.05*Math.max(0,(x-246)/4.4));
    for(let k=0;k<3;k++){
      const u=(t,v)=>lip(v)+.08+(250.4-lip(v))*t/3,c=loam.map(v=>v*(.86+.2*Math.sin(z*2.1+k*1.9)**2));
      earth.quad(q(u(k,z),z),q(u(k,Z),Z),q(u(k+1,Z),Z),q(u(k+1,z),z),up,[[k,z],[k,Z],[k+1,Z],[k+1,z]].map(([a,b])=>[a*.3,b*.3]),c);
    }
  }
  items.push({x:247.95,z:-397.4,k:4,parkModel:1,c:[.03,.033,.04],s:Math.PI/2});
  for(const [z,parkModel,c,turn=0] of stalls)items.push({x:247.95,z,k:4,parkModel,c,s:Math.PI/2+turn});
  for(const [z,x,s,c] of scooters)items.push({x,z,k:5,s,c});
  yardBikes.forEach(([z,c],i)=>items.push({x:254.35+.12*Math.sin(i*2.3),z,k:5,s:-1.57+.16*Math.sin(i*1.7),c}));
  return items;
}
export const matureTrees=mature;
