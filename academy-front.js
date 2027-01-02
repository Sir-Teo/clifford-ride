// The villa fence, wicket opposite Clifford School and the two shoulders
// beside the sports fields. See docs/academy-front.md for source tiles.
import {CylinderGeometry,SphereGeometry,TorusGeometry} from './lib/three.module.min.js';
import {vanAxles,vanPail} from './xueyuan-van.js';
import {discs} from './college-gates.js';
import {schoolPergola,pergolaYard} from './school-pergola.js';
import {schoolParking,schoolVerge} from './college-road.js';
import {parkingBorder} from './xueyuan-planting.js';
import {noEntry} from './garden-traffic.js';
import {westRail,schoolRail} from './school-west-rail.js';
import {looseStrip} from './loose-planting.js';
import {schoolScooterBays} from './school-scooter-bays.js';
import {clippedHedge} from './street-hedge.js';

const green='#355444',ivory='#e4e3d8',steel='#838a85',up=[0,1,0];
const paint={
  pearl:[.96,.96,.91],silver:[.57,.59,.61],ink:[.021,.027,.036],ruby:[.326,.055,.047],
  rose:[.71,.288,.32],ash:[.182,.194,.211],champagne:[.512,.442,.323],bronze:[.147,.084,.067],navy:[.03,.06,.15],steel:[.12,.21,.26]
};
// Pairs of stalls interleaved with the beds in the 2017 views. Positive
// indices face into the school, negative ones face the road. Zero is vacant.
const courts=[
  // The south end, from −349 to −330, is read off two 2017 circles at
  // z −358 and −333. Three views along the Recreation Center show five cars nose in,
  // a clear strip, then three more. The last field is the width of the
  // opening between the light saloon and the dark one.
  {lo:-393,hi:-325,pairs:[
    [-387,2,'bronze',1,'silver'],[-377.8,1,'champagne',2,'pearl'],[-372.08,1,'silver',1,'bronze'],
    [-366.36,1,'silver',1,'ink',1.35],[-359.29,4,'champagne',2,'ash'],[-346.6,1,'ink',2,'navy'],
    [-338.2,1,'silver',1,'champagne'],[-332,2,'pearl',1,'silver']]},
  // The three pairs north of −265 and the colours follow the circles at
  // z −291, −274, −252 and −215.
  {lo:-295.4,hi:-183.04,rail:-184.25,pairs:[
    [-287.6,1,'ink',0],[-278.2,1,'ink',0],[-269.2,1,'bronze',4,'champagne'],
    [-260.1,-1,'silver',1,'silver'],[-249.6,3,'pearl',1,'ruby'],[-240.6,-2,'pearl',0],
    [-230.1,1,'pearl',4,'silver'],[-219.5,0,null,-1,'ink'],[-210.3,1,'ink',-2,'ruby'],
    [-198.5,3,'pearl',1,'pearl'],[-185.9,3,'bronze',1,'silver']]},
  {lo:-113.6,hi:-50,pairs:[
    [-108.9,1,'ink',1,'ink'],
    [-102.1,0,null,-2,'ash'],[-93.2,0,null,1,'ink'],[-84.1,1,'silver',-1,'ink'],
    [-75.1,3,'silver',1,'rose'],[-66.5,-3,'pearl',1,'ash'],[-56.5,5,'silver',3,'pearl']]},
  // East side opposite the last villa gardens. Leave islands of shade
  // between groups, with empty slots opening to the path behind them.
  // Re-read from the circles at z −36, −14, 8 and 35. One bay stood empty.
  {lo:pergolaYard.to,hi:56,gate:-12,pairs:[
    [-31.1,-1,'pearl',0],[-23.9,-1,'pearl',0],[-1.8,1,'ruby',1,'ink'],[9.6,1,'steel',0],
    [19.4,1,'champagne',0],[27.5,-1,'silver',0],[41,0,null,0],[51.3,-1,'pearl',1,'ink']]}
];
const bedWidth=2.86;
// Loose growth inside the clipped edge: wine red in every second bed, as at
// z −255 and 13, dark green in the rest. New shoots break the side faces.
function bedFilling(W,a,b){
  const {ground}=W,m=(a+b)/2,across=(z,h)=>t=>[246.9+t,ground(246.9+t,z)+h,z],n=Math.round(-a*10);
  looseStrip(W,across(m,.42),4.2,[0,1],{h:.36,w:Math.min(.95,(b-a)/2-.35),both:true,seed:Math.abs(n),
    tone:Math.round(m/5)%2?[.42,.075,.1]:[.3,.4,.1]});
  for(const s of [-1,1])looseStrip(W,across(m+s*((b-a)/2-.1),.12),4.5,[0,s],{h:.4,w:.14,tone:[.6,.68,.14],seed:Math.abs(n)+5+s});
}
// Double iron gate between two grey piers. It stays shut.
function ironGate(W,gate){
  const {box,ground,solid}=W,x=252.9,iron='#25282a';
  for(const s of [-1,1]){
    const z=gate+s*1.7,y=ground(x,z);
    box('white',x,y-.1,z,.5,2.35,.5,'#c3c0b8');box('white',x,y+2.25,z,.66,.12,.66,'#d3d0c8');solid(x,z,.5,.5);
    for(let i=0;i<9;i++){
      const u=gate+s*(.06+i*.168);
      box('metal',x,ground(x,u)+.12,u,.03,i%8?1.85:2,i%8?.03:.06,iron);
    }
    for(const h of [.2,1.1,1.9])box('metal',x,ground(x,gate+s*.7)+h,gate+s*.72,.04,.05,1.4,iron);
  }
  solid(x,gate,.12,3);
}
// Relocate the surveyed trees from the wheel tracks into the dividers.
// The new clipped hedges replace only shrubs on the two paved shoulders.
export function schoolPlant(t){
  if(t.k!==0&&t.k!==2&&t.k!==3)return false;
  // Keep the trees on the sloping grass either side of the bus lane.
  if(t.k===0&&t.x>262.5&&t.x<276.9&&t.z>=-301&&t.z< -184){
    if(t.x<267.5){
      if(t.z===-293.8||t.z===-289)t.x=261.95;
      if(t.z===-297.9||t.z===-194.3||t.z===-300.6)t.x=267.98;
    }else if(t.z===-289.9||t.z===-190.3)t.x=272.85;
    else if(t.z===-292.5)t.x=277.3;
  }
  // The north curve looks over these young roadside trees to 祈福食街
  // in the 01:17 race shot. Retain their positions and seeded variation.
  if(t.k===0&&t.x>295&&t.x<306&&t.z< -582&&t.z> -611)
    t.s=Math.min(t.s??1,t.z> -590?.47:.67);
  // The northern zebra path goes past two small public noticeboards.
  // Move the one generated shrub off that paving, into the hedge behind.
  if(t.k===2&&t.x===233.7&&t.z===-582.1)t.x=231.72;
  // Keep the westbound booth and parked two-wheelers free of shrubs.
  if(t.k===2&&((t.x===220.1&&t.z===-605)||(t.x===219.5&&t.z===-606.5)||
    (t.x===245.9&&t.z===-605.4)))t.z=-607.03;
  // Two mature trees frame the booth. Keep their branches above its roof.
  if(t.k===0&&((t.x===221.2&&t.z===-605.3)||(t.x===216.9&&t.z===-605.2))){
    t.crownPose={stretch:1.57};
    if(t.x===221.2)t.z=-606.23;
  }
  // Seat trunks on the west rail or the rear footway behind the plinth.
  if(t.k===0&&t.x===253.3&&(t.z===-217.3||t.z===-208.5))t.x=254.04;
  if(t.k===0&&t.x>=251.64&&t.x<254&&t.z>-393&&t.z<-325)t.x=254.04;
  // Retain the crowns over the lane inside Gate 5. Keep two trunks in
  // the plinth hedge and stagger the others along the planted east edge.
  if(t.k===0&&t.x>=254&&t.x<260.61&&t.z> -351.5&&t.z< -316){
    if(t.x===254)t.x=260.73;
    else if(t.x>254.1)t.x+=t.x<258?4.64:3.97;
  }
  // Retain all three trees displaced by the continuous runs of paving.
  if(t.k===0&&t.x===247.9){
    if(t.z===-374.9){t.x=250.24;t.z=-382.51}
    if(t.z===-367.7){t.x=249.62;t.z=-355.05}
    if(t.z===-361.8){t.x=250.78;t.z=-352.65}
  }
  // Keep the tree in the island rather than in the scooter recess.
  if(t.k===0&&t.x===247.8&&t.z===-348.8){t.x=254.04;return false}
  if(t.k===0&&t.x===247.8&&t.z===-343.3){t.x=248.6;t.z=-342.4}
  // Trees and shrubs of the lawn before the pergola.
  if(t.k===0&&t.x===257&&t.z===-43.2){t.x=264.6;t.z=-44.4}
  if(t.x>246&&t.x<250&&t.z>-50&&t.z< -34.8){
    if(t.k===2)return true;
    if(t.z===-48.6)t.z=-51.8;
    else if(t.z===-41.3){t.x=249.2;t.z=-36.2}
    else if(t.z===-34.9){t.x=264.9;t.z=-38}
    return false;
  }
  if(!schoolParking(t.x,t.z))return false;
  // The four poles on the front path already align with planted dividers.
  // Seat them inside the hedge so that the entire strip remains usable.
  if(t.k===3){t.x=246.87;return false}
  if(t.k===2)return true;
  const here=courts.find(r=>t.z>=r.lo&&t.z<=r.hi);
  if(!here)return false;
  const {pairs,lo,hi}=here;
  const slot=pairs.find(([z])=>Math.abs(z-t.z)<bedWidth+.51);
  if(slot){
    const z=slot[0]+(slot[0]>t.z?-1:1)*(bedWidth+.88);
    if(z<lo+.55||z>hi-.55||t.x>251.13||pairs.some(([v])=>Math.abs(v-z)<bedWidth))t.x=254.04;
    else t.z=z;
  }
  return false;
}

function court(W,{lo,hi,pairs,gate,rail},cars){
  const {ground,buf,lin,fence,solid}=W;
  const recreation=lo===-393;
  const P=buf('pave',248,lo),G=buf('westPaver',248,lo),grey=lin('#bfd1df');
  const stone=lin(recreation?'#a39f87':'#9a9473');
  // The slabs of the road run on to the bays. There is no side walk.
  const apron=buf('lane',248,lo),concrete=lin('#d6cfc4'),earth=lin('#6d6a48');
  const point=(x,z)=>[x,ground(x,z)+.143,z];
  // One continuous walking strip at the rear of the spaces and a
  // narrow concrete entrance strip between the blocks and the asphalt.
  function pave(B,x,X,z,Z,c,scale){
    const uv=[[x,z],[x,Z],[X,Z],[X,z]].map(([a,b])=>[a*scale,b*scale]);
    B.quad(point(x,z),point(x,Z),point(X,Z),point(X,z),up,uv,c);
  }
  if(rail)westRail(W,lo,rail);
  else if(recreation){
    schoolRail(W,lo,hi,true);
    // The low hedge is visible above the bonnets and stops at the gap.
    // Keep a metre of pavement between the greenery and the piers.
    const split=pairs[3][0],gap=pairs[3][5];
    for(const [a,b] of [[pairs[1][0]-bedWidth,split],[split+gap,pairs[4][0]+bedWidth]]){
      clippedHedge(W,()=>251.83,a,b,.25,.862,[.448,.706,.278]);
      solid(251.83,(a+b)/2,.25,b-a);
    }
  }else{
    // The pergola closes the run between these two rows of bays.
    fence(lo===-113.6?[[253.25,hi],[253.25,lo]]:[[250.5,hi],[253.25,hi],[253.25,-36.9]]);
    // Separately clipped boxes stand against the bars, a good step apart,
    // over one low hedge along the back of the bays. Seen at every stop
    // from z −106 to 35. The spacing is typical, not counted.
    const green=Object.assign([.5,.6,.17],{matched:true}),first=lo===-113.6?lo:-36.5;
    for(const [a,b] of gate?[[lo,gate-1.6],[gate+1.6,hi]]:[[lo,hi]]){
      clippedHedge(W,()=>252.03,a+.1,b-.1,.6,.6,[.4,.6,.22]);
      solid(252.03,(a+b)/2,.6,b-a-.2);
    }
    if(gate)ironGate(W,gate);
    for(let z=first+.5,i=0;z<hi-1.6;i++){
      if(gate&&Math.abs(z+.9-gate)<3.1)z=gate+2;
      const l=1.5+.8*Math.abs(Math.sin(i*2.13)),e=Math.min(hi-.3,z+l);
      clippedHedge(W,()=>252.78,z,e,.84,1.86+.14*Math.sin(i*1.7),green);
      solid(252.78,(z+e)/2,.84,e-z);
      z=e+1.1+.9*Math.abs(Math.sin(i*3.7));
    }
  }
  let prev=lo;
  for(const [z,a,A,b,B,gap=0] of [...pairs,[hi+bedWidth]]){
    const end=z-bedWidth;
    // On the south edge of the recreation island, two scooters stand
    // side by side on the same open blocks as the dark cars.
    const stop=recreation&&z===-346.6?end-2.26:end;
    if(stop-prev>1){
      const x=249.1;
      // The bed by the small school gate leaves a path open.
      const inside=gate>prev&&gate<stop;
      for(const [a,b] of inside?[[prev,gate-1.5],[gate+1.5,stop]]:[[prev,stop]]){
        parkingBorder(W,x,a+.08,b-.08);
        if(!W.compact&&!recreation)bedFilling(W,a,b);
        solid(x,(a+b)/2,4.91,b-a-.16);
      }
      if(inside)for(let j=0;j<6;j++)pave(P,246.575+j*1.1125,246.575+(j+1)*1.1125,gate-1.5,gate+1.5,grey,.41);
    }
    if(stop<end)for(let j=0;j<4;j++)
      pave(G,246.575+j*1.26625,246.575+(j+1)*1.26625,stop,end,stone,1.38);
    const last=Math.min(hi,z+bedWidth+gap);
    for(let v=prev;v<last;v+=1.24){
      const V=Math.min(last,v+1.24);
      // This shoulder follows the slight bend of 192. The default
      // apron overlapped the carriageway and surfaced through the iron.
      const lip=recreation?245.48-.2*(v+395.8)/90.3:244.58;
      pave(apron,lip,246.575,v,V,concrete,.175);
      if(recreation)pave(P,251.64,253.25,v,V,grey,.41);
      else pave(buf('hedge',252,lo),251.64,253.25,v,V,earth,.8);
    }
    if(z>hi)break;
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const x=246.575+j*1.26625,v=end+k*1.43+(k>=2?gap:0);
      pave(G,x,x+1.26625,v,v+1.43,stone,1.38);
    }
    if(gap)pave(apron,246.575,251.64,z,z+gap,concrete,.175);
    for(const [dir,c,d] of [[a,A,-1.43],[b,B,1.43+gap]]){
      if(!dir)continue;
      const car={x:249.1,z:z+d,k:4,s:Math.sign(dir)*Math.PI/2,parkModel:Math.abs(dir)-1,c:paint[c]};
      if(recreation){
        car.s+=.031*Math.cos(car.z*2.08);
        car.x-=.046*(1+Math.sin(car.z));
      }
      if(z===-56.5&&d<0){
        Object.assign(car,{vehicle:'xueyuanVan',axles:vanAxles});
        vanPail(W,car.x,car.z);
      }
      cars.push(car);
    }
    prev=last;
  }
}

function wicket(W){
  const {ground,box,solid,buf,lin}=W;
  const x=229.45,z=-128.4,y=ground(x,z)+.092;
  const bar=(h,v,w,H,L,c=ivory)=>box('metal',x,y+h,z+v,w,H,L,c);
  // A white tube curves over the square leaf. Its open ends meet at
  // the two bends, clear of the hinge barrels on the north stile.
  const bend=new TorusGeometry(.095,.03,8,4,Math.PI/2);
  const tube=L=>new CylinderGeometry(.03,.03,L,8,1,true),post=tube(2.204);
  for(const d of [-1,1]){
    W.put('metal',post,W.at(x,y+.952,z+.661*d),ivory,true);
    W.put('metal',bend,W.at(x,y+2.054,z+.566*d,-d*Math.PI/2),ivory,true);
    bar(.02,.578*d,.051,2.048,.064);
  }
  for(const h of [.019,.287,.566,2.012])bar(h,0,.051,.083,1.145);
  W.put('metal',tube(1.132),W.at(x,y+2.149,z,0,Math.PI/2),ivory,true);
  for(const h of [.334,1.784])W.cyl('metal',x+.014,y+h,z-.619,.021,.097,steel,7);
  bar(.646,0,.051,.304,1.139);
  bar(.949,.362,.051,1.063,.421);
  bar(.963,.553,.091,.238,.056,steel);
  W.put('metal',new SphereGeometry(.033,8,5),W.at(x+.057,y+1.046,z+.554),steel,true);
  const mesh=buf(W.mats?.clubMesh?'clubMesh':'rail',x,z);
  mesh.quad([x,y,z-.57],[x,y,z+.57],[x,y+2.026,z+.57],[x,y+2.026,z-.57],
    [1,0,0],[[0,0],[3,0],[3,5],[0,5]],lin(steel));
  solid(x,z,.116,1.364);
}

function garden(W){
  // Bushes and wire on either side of the small gate: xueyuan-verge.js.
  wicket(W);
  // The signed ends face the service lane inside the fence. They
  // identify the photographed approaches without changing routing.
  // South of 五街 the posts stand in villa-lane.js.
  for(const [i,go,d] of [[629,false,3.34],[637,true,3.34],[639,false,3.34],[638,true,4.5]]){
    const [x,z]=W.roads[i].p.find(([X])=>X>220),a=x-4.51,b=z-d;
    if(go){discs(W,a,b);continue}
    const h=W.ground(a,b);
    W.cyl('metal',a,h-.07,b,.04,2.37,green,8);
    noEntry(W,a+.064,h+2.023,b,Math.PI/2);
    W.solid(a,b,.094,.094);
  }
}

export function academyFront(W){
  const cars=[];
  if(!schoolVerge(W.roads))return cars;
  garden(W);
  for(const c of courts)court(W,c,cars);
  schoolPergola(W);
  schoolScooterBays(W);
  return cars;
}

// Planted beds between the bays, as [from, to] along the road.
export const schoolBeds=()=>courts.flatMap(({lo,hi,pairs})=>{
  let prev=lo;
  return [...pairs,[hi+bedWidth]].flatMap(([z,,,,,gap=0])=>{
    const bed=[prev,z-bedWidth];
    prev=z+bedWidth+gap;
    return bed[1]-bed[0]>1?[bed]:[];
  });
});
export const besideBays=z=>courts.some(({lo,hi})=>z>lo&&z<hi);
