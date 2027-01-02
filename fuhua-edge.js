// The west side of 福华路 from 一街 to 七街 and the club front opposite, as
// seen on 2 May 2017. Here the footway runs at the kerb: plain cement, a row
// of loose slabs over the drain, then the hedge with the trees in it, then
// whatever closes each gable. Further south the hedge moves to the kerb and
// only a narrow paved strip is left behind it. Stops and the inferred parts: docs/fuhua-courts.md.
import {sideDoor,wallFrame} from './facade-kit.js';
import {looseStrip,smallTree,climber,tones} from './loose-planting.js';
import {bins,card} from './cqu-corners.js';
import {bquGate} from './bqu-gardens.js';
import {cquGate,gardenIron} from './cqu-gardens.js';
import {domedBin,lawnBoard,parasol} from './cqu-lawn.js';
import {makeYard,yardBed} from './cqu-mouths.js';

export const footwayAtKerb=run=>run.side<0&&run.n<=5;
// Distance of the planted line from the road centre.
export const hedgeLine=run=>footwayAtKerb(run)?6.85:5.06;

const unit=[[0,0],[.01,0],[.01,.01],[0,.01]];
// Loose slabs beside the hedge, each a little off its neighbours.
export function drainSlabs(W,{axis,a,b}){
  const {ground,buf,lin,compact}=W,tones=['#8b8d8c','#7c7f7f','#959694','#727676'].map(lin);
  const pitch=compact?2.4:.6,gap=compact?.04:.03,B=buf('kerb',axis(a)-6.2,(a+b)/2);
  const at=(z,d,h)=>{const x=axis(z)-d;return [x,ground(x,z)+h,z]};
const bed=buf('plain',axis(a)-6.2,(a+b)/2),gap0=lin('#34332e');
  for(let i=0,z=a-.6;z+pitch<b+.6;i++,z+=pitch){
    const f=Math.sin(i*12.99+a)*43758.5,r=f-Math.floor(f),h=.275+.007*r,Z=z+pitch-gap,q=.03*(r*7%1);
    bed.quad(at(z,6.45,.263),at(Z+gap,6.45,.263),at(Z+gap,5.92,.263),at(z,5.92,.263),[0,1,0],unit,gap0);
    B.quad(at(z,6.44,h),at(Z,6.44,h),at(Z,5.93+q,h),at(z,5.93+q,h),[0,1,0],[[0,i*.31],[pitch*.5,i*.31],[pitch*.5,i*.31+.25],[0,i*.31+.25]],tones[r*31%4|0]);
  }
  // Two cast covers in the corner footway, and the double gully by it.
  for(const [z,d,w,l] of [[b+.5,5.05,.5,.66],[b-.25,5.5,.5,.66]])W.box('metal',axis(z)-d,ground(axis(z)-d,z)+.24,z,w,.032,l,'#4b4c49');
  if(!compact)for(const e of [0,.5]){
    const z=b-1.9-e,x=axis(z)-4.22,y=ground(x,z)+.15;
    W.box('metal',x,y-.02,z,.36,.026,.46,'#1d1e1d');
    for(let i=0;i<6;i++)W.box('metal',x,y,z-.19+i*.076,.34,.016,.026,'#55574f');
  }
}

// What stands between the hedge and each gable, by strip and side.
const closing={'2:1':'spear','4:1':'low','5:-1':'low','5:1':'bamboo','3:-1':'shrubs','3:1':'low','4:-1':'rails'};
export function gableEdge(W,run,s){
  const kind=closing[s.n+':'+s.side];
  if(!kind)return;
  const {ground,compact,walls}=W,{axis}=run,end=s.side<0?run.a+.05:run.b-.05,z0=s.side<0?s.z-.2:s.z+.2;
  const a=Math.min(end,z0),b=Math.max(end,z0),x=z=>axis(z)-7.26,F=wallFrame(W,x((a+b)/2),0,1,0),u=z=>-z;
  const level=z=>ground(x(z),z)+.25,tile=W.mats?.bquTile?'bquTile':'plain',y=Math.max(level(a),level(b));
  const low=(h,c)=>{F.block(tile,u((a+b)/2),0,level(a)-.3,b-a,y+h-level(a)+.3,.15,c);F.block('plain',u((a+b)/2),0,y+h,b-a,.04,.19,'#c9c9c2')};
  if(kind==='low')low(.62,'#dfe1dd');
  if(kind==='spear'){
    low(.12,'#dfe1dd');
    if(!compact&&W.cv)gardenIron(W);
    const n=2,w=(b-a)/n,mat=W.mats?.cquIron?'cquIron':'rail';
    for(let i=0;i<=n;i++)F.block(tile,u(a+w*i),0,level(a+w*i)-.1,.34,1.52,.34,'#e1e3e0');
    for(let i=0;i<n;i++){
      const l=u(a+w*i+w-.17),r=u(a+w*i+.17);
      F.sheet(mat,l,r,y+.12,y+1.34,.02,'#1b1a18',[[0,0],[Math.round(w/.32),0],[Math.round(w/.32),1],[0,1]]);
      for(const h of [.2,.66,1.08])F.block('metal',(l+r)/2,.02,y+h,r-l,.035,.03,'#191817');
      // Gilt rings between the uprights, at two heights.
      if(!compact)for(let t=l+.16;t<r-.1;t+=.32)for(const h of [.52,.86])F.sheet('metal',t-.04,t+.04,y+h,y+h+.07,.03,'#b48a34',unit);
    }
    const tree=(z,h)=>smallTree(W,x(z)-.42,ground(x(z)-.42,z)+.1,z,{h,r:.62,crown:1.3,girth:.035,tone:tones.dark,seed:11});
    tree(-504.5,2.9);
  }
  if(kind==='rails')for(const z of [b-3,b-1.9])if(z>a&&!compact){
    // Steel hoops at the edge of the paved corner on 五街.
    for(const h of [.3,.55,.8])F.block('metal',u(z),.1,level(z)+h-.02,1,.035,.035,'#9ea4a3');
    for(const t of [-.5,.5])F.block('metal',u(z)+t,.1,level(z)-.1,.04,.92,.04,'#8c9291');
  }
  if(kind==='bamboo'){
    const c=['#7f7460','#8b806b','#6e6454'];
    if(compact)F.sheet('plain',u(b),u(a),y-.1,y+1.5,0,'#756b58',unit);
    else{
      for(let z=a+.06,i=0;z<b;z+=.14,i++)F.sheet('plain',u(z)-.032,u(z)+.032,y-.2,y+1.45+.09*Math.sin(i*2.3),.02,c[i%3],unit);
      for(const h of [.35,1.1])F.block('plain',u((a+b)/2),-.01,y+h,b-a,.05,.03,'#5f5646');
    }
    climber(W,t=>[x(a+.8+t)+.02,y+1.45,a+.8+t],3.6,[1,0],{soil:y-.2,h:.7,w:.34,tone:tones.rust,seed:5});
  }
  if(kind==='shrubs'||kind==='low'){
    const thick=kind==='shrubs',l=thick?b-a-.6:(b-a)*.45,from=thick?a+.3:s.side<0?a+.5:b-.5-l;
    for(const [d,h] of thick?[[-.1,1.5],[-.4,2.15]]:[[-.35,1.45]])
      looseStrip(W,t=>[x(from+t)+d,y-.25,from+t],l,[1,0],{h,w:.5,tone:d<-.2?tones.dark:tones.weed,seed:s.index,both:thick});
  }
  if(kind==='spear')walls.push([x(a),a,s.x+s.width/2,a],[x(b),b,s.x+s.width/2,b]);
}

// Bed on the lawn between 一街 and 二街: turf at the footway, a dark red
// band, then green cover under the palms and a thicket against the houses.
function cornerBed(W,axis,side,z0,z1){
  const {ground,buf,lin,D}=W,L=z1-z0;
  const line=d=>t=>{
    const q=t/L,e=Math.min(q,1-q)*L,in_=1.9*Math.max(0,1-e/3.2)**2,z=z0+t,x=axis(z)+side*(d+in_);
    return [x,ground(x,z)+.03,z];
  };
  const bed=buf('lane',602+side*9,-555),soil=lin('#574a3a'),n=10;
  for(let i=0;i<n;i++){
    const p=(d,i)=>line(d)(L*i/n);
    const q=[p(10.9,i),p(10.9,i+1),p(7.5,i+1),p(7.5,i)];
    if(side>0)q.reverse();
    bed.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.31,z*.31]),soil);
  }
  const red=[.2,.055,.06],rows=[[7.55,.3,red],[7.95,.34,red],[8.5,.42,tones.weed],[9.2,.5,tones.moss],[9.95,.6,tones.weed]];
  for(const [d,h,tone] of W.compact?[rows[0],rows[2],rows[4]]:rows)looseStrip(W,line(d),L,[-side,0],{h,w:.5,tone,seed:d*9|0});
  if(side<0)for(const s of D.cqu.sites)if(s.n===1&&s.last&&s.x+s.width/2>570){
    const x=s.x+s.width/2+.7,a=s.z+s.slope*s.width/2+s.side*.4;
    for(const [o,h] of [[0,2.3],[.9,1.5]])looseStrip(W,t=>{const z=Math.min(a,a+s.side*10.2)+t;return [x+o,ground(x+o,z)-.05,z]},10.2,[1,0],{h,w:.7,tone:o?tones.moss:tones.dark,seed:s.index+o*3|0,both:true});
  }
}

// Bins, service banners, a low stone planter to sit on and the striped posts
// at the kerb, between the clam pool and the shops. Wording stays general.
function clubFront(W,axis){
  const {box,cyl,ground,solid,walls,lin,buf}=W,at=(z,d)=>axis(z)+d;
  const g=(z,d)=>ground(at(z,d),z);
  const a=-490.6,b=-480.2;
  for(let i=0;i<4;i++){
    const z=a+(b-a)*(i+.5)/4,x=at(z,6.85);
    box('plain',x,g(z,6.85)-.1,z,.34,.55,(b-a)/4+.01,['#b39a6e','#a88f66','#b9a276','#ad9469'][i]);
  }
  walls.push([at(a,6.85),a,at(b,6.85),b]);
  looseStrip(W,t=>[at(a+t,7.4),g(a+t,7.4)+.2,a+t],b-a,[-1,0],{h:.55,w:.4,tone:tones.dark,seed:61,both:true});
  const cloth=['#2f9c95','#3f8fc4','#2d6b4a','#b7bfd0','#2b7fbd','#3a9148'];
  for(const [i,z] of [-489.4,-488.45,-487.4,-486.2,-485.1,-484.0].entries()){
    const x=at(z,7.5),y=g(z,7.5);
    cyl('metal',x,y-.1,z+.34,.02,2.55,'#c9ccca',5);
    card(W,[x-.03,y+.55,z],0,1,.56,1.85,'green');
    box('plain',x-.05,y+.56,z,.012,1.83,.55,cloth[i]);
    // Broad pale strokes stand for the lettering.
    for(let k=0;k<4;k++)box('plain',x-.06,y+.95+k*.3,z,.01,.2,.2,'#e6ebe6');
    box('plain',x-.06,y+2.18,z,.01,.14,.3,'#e6ebe6');
  }
  for(const [i,c] of ['#2a5fae','#33373b','#2a5fae'].entries())bins(W,at(-494.5,6.95),-494.5+i*.66,1,.05,[c]);
  // Notice board on two posts.
  {
    const z=-481.3,x=at(z,7.6),y=g(z,7.6);
    for(const t of [-.75,.75])cyl('metal',x,y-.1,z+t,.03,2.3,'#9aa09f',6);
    box('metal',x,y+1,z,.05,1.15,1.44,'#8f9594');box('plain',x-.03,y+1.06,z,.01,1.02,1.3,'#c9d4d6');
  }
  for(const z of [-486.4,-481.6,-476.8]){
    const x=at(z,4.98),y=g(z,4.98)+.25;
    for(let i=0;i<5;i++)cyl('plain',x,y-.02+i*.15,z,.055,.151,i%2?'#1f2120':'#e0b12c',8);
    walls.push([x-.06,z,x+.06,z]);
  }
  // Blue oval signs of the club on two lamp columns, with the swirl of their
  // picture in three strokes.
  for(const [x,z] of [[606,-501.8],[606.2,-437.8]]){
    const y=ground(x,z),S=buf('white',x,z);
    for(const f of [1,-1])for(const [dy,dz,r,c,k] of [[0,0,1,'#2763ab',0],[.1,-.05,.6,'#cfe0ea',.012],[.02,.03,.44,'#3f9a4c',.024],[-.12,-.06,.3,'#e3bf35',.036]]){
      const p=t=>[x-.12-f*(.012+k),y+3.6+dy+.5*r*Math.sin(t),z+dz+.33*r*Math.cos(t)];
      for(let i=0;i<12;i+=2){
        const q=[p(0),p(i*Math.PI/6),p((i+1)*Math.PI/6),p((i+2)*Math.PI/6)];
        q[0]=[x-.12-f*(.012+k),y+3.6+dy,z+dz];
        S.quad(...(f>0?q:q.reverse()),[-f,0,0],unit,lin(c));
      }
    }
  }
}

export function fuhuaEdge(W,runs){
  const first=runs.find(r=>footwayAtKerb(r)&&r.n===2);
  if(!first)return;
  cornerBed(W,first.axis,-1,-569.5,-541);
  cornerBed(W,first.axis,1,-566,-554);
  clubFront(W,first.axis);
  // Litter bins with a domed lid and the small green C区 boards by them.
  for(const z of [-498.35,-350.5,-262.6]){
    const run=z<-400?first:runs.find(r=>r.side<0&&r.a<z&&r.b>z)??runs.find(r=>r.side<0&&r.n===8);
    const x=run.axis(z)-(z<-400?6.75:6.3);
    domedBin(W,x,z,W.ground(x,z)+(z<-400?.2:.1));
    lawnBoard(W,x,z+.8,.1);
  }
  // The same by the corner opposite 八街, and one blue wheelie bin at 一街.
  {
    const x=first.axis(-283.7)+5.5,y=W.ground(x,-283.7);
    domedBin(W,x,-283.7,y+.24);
    lawnBoard(W,x+.3,-282.3,.1,1);
    bins(W,first.axis(-570.6)-7.7,-570.6,1,.05);
  }
  gardens(W,runs);
  lastGardens(W);
  oddments(W,first.axis);
}

// Single things along the road, each placed from the bearing and rough
// distance in its view, so give or take a metre. Ending digits of the stops:
// 1546136809B lean-to, hedge and bay. 1546226939B lean-to and gate.
// 1546304049B patch. 1545312359B board. 1546032219B parasols.
function oddments(W,axis){
  const {box,cyl,ground,buf,lin,compact}=W,tile=W.mats?.bquTile?'bquTile':'plain';
  // Tiled lean-to roofs that show over the east court walls.
  for(const z of [-343.6,-281.2]){
    const x=axis(z)+11.25,y=ground(x,z)+3.4;
    box('plain',x,y,z,1.5,.06,2.3,'#a4533f',0,0,-.5);
    box('plain',x,y-.09,z,1.52,.07,2.34,'#d9d9d3',0,0,-.5);
  }
  // Low wall with a dense hedge over it, south end of the first east court.
  {
    const x=z=>axis(z)+10.4,a=-336.1,b=-333.7,m=(a+b)/2,g=ground(x(m),m);
    box(tile,x(m),g-.2,m,.16,1.05,b-a,'#dfe1dd');
    looseStrip(W,t=>[x(a+t)-.25,ground(x(a+t),a+t)-.05,a+t],b-a,[-1,0],{h:1.75,w:.6,tone:tones.dark,seed:17,both:true});
    W.walls.push([x(a),a,x(b),b]);
  }
  // Glazed bay in a white frame on the wall end at 八街.
  {
    const x=axis(-337.5)-8.5,z=-337.6,y=ground(x,z)+1.75;
    box(tile,x,y-2,z,.86,2,2.1,'#dfe1dd');
    box('foyer',x,y,z,.84,1.35,2.05,'#93a5a3');
    for(const h of [-.06,.62,1.33])box('white',x,y+h,z,.94,.07,2.16,'#e7e9e6');
    for(const u of [-.44,.44])for(const v of [-1.04,-.35,.35,1.04])box('white',x+u,y,z+v,.05,1.35,.05,'#e7e9e6');
  }
  // Double iron gate between two piers in front of a villa court.
  {
    const z=-298.3,x=axis(z)+7.5,y=ground(x,z)+.2;
    box('plain',x+.1,y-.1,z,.04,2.05,1.9,'#3a3b38');
    for(const d of [-1.08,1.08])box(tile,x,y-.2,z+d,.36,2.35,.36,'#e1e3e0');
    for(let i=0;i<(compact?5:13);i++){
      const t=-.9+1.8*i/(compact?4:12);
      box('metal',x+.04,y,z+t,.03,1.95+.22*Math.cos(t*1.7),.03,'#191817');
    }
    for(const h of [.12,1.05,1.85])box('metal',x+.03,y+h,z,.035,.05,1.86,'#191817');
  }
  makeYard(W);
  // Lattice boxes with a clipped hedge in them stand along the yard, and
  // ferns and shrubs fill the strip behind, up to the terrace.
  {
    const [a,b,c,d]=yardBed,z=d-.25;
    buf('plain',618,-382).quad([a,ground(a,c)+.1,c],[a,ground(a,d)+.1,d],[b,ground(b,d)+.1,d],[b,ground(b,c)+.1,c],[0,1,0],unit,lin('#5d5040'));
    for(const x of [612.7,615.3,618.6,621.2,624.6]){
      const y=ground(x,z)+.12,w=2.15;
      box('plain',x,y+.1,z,w-.12,.86,.42,'#3d2d22');
      for(const q of [-1,1])box('plain',x+q*(w/2-.05),y-.1,z,.1,1.2,.52,'#7d4a33');
      for(const h of [.06,.95])box('plain',x,y+h,z,w,.1,.52,'#7d4a33');
      if(!compact)for(const t of [-1,1])for(let k=0;k<7;k++)box('plain',x-.78+k*.26,y+.15,z+.225+.006*t,.045,.95,.012,'#8a5238',0,0,t*.62);
      looseStrip(W,t=>[x-w/2+t,ground(x,z)+1.08,z],w,[0,1],{h:.38,w:.42,tone:tones.dark,seed:x|0,both:true});
      W.solid(x,z,w,.52);
    }
    for(const [q,h,tone,seed] of [[c+.6,.7,tones.moss,31],[c+1.9,1,tones.weed,37],[c+2.9,.8,tones.dark,41]])
      looseStrip(W,t=>[a+.4+t,ground(a+.4+t,q)+.08,q],b-a-.8,[0,1],{h,w:.9,tone,seed,both:true,gaps:.15});
  }
  // Pale sealed patch in the southbound lane.
  {
    const a=-229.3,b=-226.9,y=(W.roadY?.(5)??.15)+.008,P=(d,z)=>{const x=axis(z)+d;return [x,ground(x,z)+y,z]};
    buf('lane',axis(a),a).quad(P(-3.4,a),P(-3.4,b),P(-.5,b),P(-.5,a),[0,1,0],[[0,0],[0,.7],[.9,.7],[.9,0]],lin('#dfe1e0'));
  }
  // White square parasols behind two stone planters with a hedge, in front
  // of the restaurant.
  for(const [a,b] of [[-410.2,-405.4],[-403.3,-384.7]]){
    const m=(a+b)/2,x=()=>608.55;
    box('plain',x(m),ground(x(m),m)-.1,m,.86,.62,b-a,'#b8ab8e');
    looseStrip(W,t=>[x(a+t),ground(x(a+t),a+t)+.46,a+t],b-a,[-1,0],{h:.5,w:.8,tone:tones.dark,seed:23,both:true});
    W.walls.push([x(a),a,x(b),b]);
  }
  {
    for(const z of [-407.9,-398.4,-393.9,-389.4,-386]){
      const u=611.1,y=30.69,B=buf('plain',u,z),c=lin('#eceae2'),d=lin('#c9c8c0');
      cyl('metal',u,y-.1,z,.03,2.7,'#8c8f8d',6);
      for(const [r,h,R,H,tint] of [[1.45,2.12,1.45,2.3,d],[1.45,2.3,.42,2.66,c],[.55,2.66,0,2.86,c]])for(let i=0;i<4;i++){
        const p=(k,q,v)=>{const s=[[-1,-1],[1,-1],[1,1],[-1,1]][k&3];return [u+s[0]*q,y+v,z+s[1]*q]},n=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][i];
        B.quad(p(i+1,r,h),p(i,r,h),p(i,R,H),p(i+1,R,H),H-h>.19&&r!==R?[n[0]*.35,.94,n[2]*.35]:n,unit,tint);
      }
      B.quad([u-1.4,y+2.14,z-1.4],[u+1.4,y+2.14,z-1.4],[u+1.4,y+2.14,z+1.4],[u-1.4,y+2.14,z+1.4],[0,-1,0],unit,d);
      cyl('plain',u,y,z,.4,.72,'#77624b',8);W.solid(u,z,.7,.7);
    }
  }
}

// Two gardens on the east side that are open to the road. Bamboo over wire
// mesh north of 福临四街, and a pair of low hedges before the next gable,
// with a tiled hood and a vine on wires across its door.
export const openGarden=(run,s)=>run.side>0&&(run.n===3&&s===run.south?'bamboo':run.n===4&&s===run.north?'hedge':null);
// A pair of light iron leaves, swung a radians into the yard.
function leaves(W,x,z,y,a,c){
  if(!W.compact&&W.cv)gardenIron(W);
  for(const d of [1,-1]){
    const F=wallFrame(W,x-d*.79,z,Math.sin(a),Math.cos(a)*d);
    F.sheet(W.mats?.cquIron?'cquIron':'rail',0,.8,y+.08,y+1.1,0,c,[[0,0],[3,0],[3,1],[0,1]]);
    for(const h of [.08,.62,1.08])F.block('metal',.4,0,y+h,.8,.03,.03,c);
  }
}
// What sets the last gardens of 三街, 六街, 七街 and 十一街 and the first of
// 福临四街 apart. Stops in docs/cqu-corners.md.
function lastGardens(W){
  const {D,box,cyl,ground,compact}=W,wall=(road,side)=>{
    const s=D.cqu.sites.find(s=>s.road===road&&s.side===side&&s.last&&s.x+s.width/2>590),v=cquGate(s).v;
    return x=>s.z+s.slope*(x-s.x)+side*v;
  };
  const bank=(z,o,a,l,h,tone)=>{for(const [d,k] of compact?[[o,1]]:[[o,.7],[o-.3,1]])
    looseStrip(W,t=>[a+t,ground(a+t,z(a+t)+d)+(1-k)*h,z(a+t)+d],l,[0,1],{h:h*k,w:.55,tone,seed:a|0,both:true})};
  const n3=wall(695,1),s3=wall(695,-1),n6=wall(697,1),s6=wall(697,-1),n7=wall(174,1),n11=wall(261,1);
  const at=(x,z)=>ground(x,z)+.2;
  leaves(W,594.5,n3(594.5),at(594.5,n3(594.5)),0,'#1b1a18');
  box('plain',593.5,at(593.5,n3(593.5))-.4,n3(593.5),.42,1.5,.42,'#b9aca4');
  parasol(W,583.2,n3(583)-1.3,.1,'#b4486a');
  bank(s3,.25,587.2,7,2.1,tones.dark);
  bank(n6,-.3,578.6,6,2.2,tones.moss);
  const y=at(588.6,n6(588.6))+.95,z=n6(588.6)-.35;
  box('plain',588.6,y,z,2.7,.07,.42,'#6b665c');
  for(const [x,r,h] of [[587.6,.13,.42],[588.6,.1,.34],[589.5,.17,.2]])cyl('plain',x,y+.07,z,r*.8,h,'#5d4c3e',8,r*.6);
  for(const u of [0,1.15,2.3])for(const h of [.3,.6])box('metal',590.6+u,at(591,s6(591)-1)-.1+h,s6(591)-1.35,1.05,.03,.03,'#1f1f1e');
  bank(n7,.2,584.9,7.4,2,tones.lime);
  leaves(W,583.6,n7(583.6)+.1,at(583.6,n7(583)),0,'#e4e5df');
  if(!compact)for(let i=0;i<14;i++)box('plain',576+i*.42,at(577,n7(577))+.45,n7(577)-.1,.025,1.5,.025,'#a39a70',0,0,i%2?.75:-.75);
  bins(W,595,n11(595)+1.6,1,.125,['#2a5fae','#33373b']);
  // White balusters before the first garden south of 福临四街.
  const b=D.bqu.sites.find(s=>s.side<0&&s.first&&Math.abs(s.z-12.9+248)<7);
  if(b){
    const Z=b.z-bquGate(b).v-.25,X=b.x-b.width/2,g=at(X,Z);
    for(let i=0;i<(compact?8:16);i++)cyl('plain',X+.3+i*(compact?.6:.3),g-.1,Z,.07,.62,'#dcdcd4',6,.045);
    for(const h of [-.12,.5])box('plain',X+2.5,g+h,Z,4.9,.1,.2,'#dcdcd4');
  }
}
// The alleys behind those gardens, where they open on 福临四街. White scroll
// leaves between marble piers in the bamboo to the north, black ones between
// brick piers to the south. Stop 09004800121705021626397669B.
function fourthGate(W,z,x,north){
  const {box,ground,buf,lin,walls,compact}=W,white=north>0,y=ground(x+2,z)+.1,tile=white?'#b59a92':'#8f817a';
  const n=5,P=(u,i)=>[x+.4+u,ground(x+.4+u,z-north*i*1.8)+.11,z-north*i*1.8],B=buf('pave',x+2,z);
  for(let i=0;i<n;i++){const q=[P(0,i),P(0,i+1),P(3.1,i+1),P(3.1,i)];if(white)q.reverse();B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.6,z*.6]),lin(tile))}
  for(const u of [.95,2.95]){
    box(white?'white':'plain',x+u,y-.3,z,.42,1.25,.42,white?'#c9c6c0':'#9b8d80');box('plain',x+u,y+.95,z,.52,.07,.52,white?'#8f8a84':'#6f675f');
    W.solid?.(x+u,z,.42,.42);
  }
  leaves(W,x+1.95,z,y,north*.9,white?'#d9d5c8':'#1b1a18');
  walls.push([x+.95,z,x-.1,z],[x+2.95,z,x+4.2,z]);
  for(const [a,l] of white?[[-.25,1],[3.25,1.5]]:[[3.25,1.2]])for(const [o,v,h] of white?[[0,0,2],[.25,1.3,2.1],[.45,2.5,1.8]]:[[0,0,1.2]])
    looseStrip(W,t=>[x+a+t,y-.1+v,z-north*.3],l,[0,north],{h,w:.5+o,tone:white?tones.lime:tones.dark,seed:a*8+v*5+40|0,both:true,step:.5});
  // A curtain of bamboo along the north kerb hides the gardens beyond.
  if(white)for(const s of W.D.bqu.sites)if(s.side>0&&Math.abs(s.z+s.side*13-z)<5&&s.x<650)for(const d of [-1,1]){
    const gate=bquGate(s).u,w=s.width/2-d*gate-1.4;
    for(const [v,h] of [[0,1.9],[1.4,2.2]])looseStrip(W,t=>{const X=s.x+gate+d*(1.4+t),Z=s.z+s.slope*(X-s.x)+bquGate(s).v+.3;return [X,ground(X,Z)+v,Z]},w,[0,1],
      {h,w:.6,tone:v?tones.lime:tones.moss,seed:s.index+d+v*9|0,step:compact?1.3:.7});
  }
}
function gardens(W,runs){
  const {ground}=W;
  for(const run of runs)for(const s of [run.north,run.south]){
    const kind=openGarden(run,s);
    if(!kind)continue;
    const mid=(run.a+run.b)/2,x=z=>run.axis(z)+7.3,g=z=>ground(x(z),z)+.2;
    if(kind==='bamboo'){
      const a=mid+.1,b=run.b-.2,F=wallFrame(W,x(mid),0,-1,0);
      F.sheet('plain',a,b,g(a)-.3,g(a)+2.6,-.12,'#1f2a1c',unit);
      for(const [o,y,h,tone,step] of [[0,0,1.9,tones.dark,.6],[.05,1.25,2,tones.moss,.6],[.3,2.3,1.9,tones.weed,.7]])
        looseStrip(W,t=>[x(a+t)+o,g(a+t)-.2+y,a+t],b-a,[-1,0],{h,w:.55,tone,seed:o*40+y*8|0,both:y>2,...(W.compact?{}:{step})});
      fourthGate(W,run.b-.3,run.axis(run.b)+7.5,1);
      if(!W.compact)for(let i=0;i<9;i++){
        const z=a+.8+i*(b-a-1.6)/8,h=3.2+.7*Math.sin(i*5.1);
        W.box('plain',x(z)+.2,g(z)-.2,z,.035,h,.035,i%2?'#7d8a4b':'#96985c',0,.06*Math.sin(i*3),.05*Math.cos(i*7));
      }
    }else{
      const a=run.a+.3,b=mid-.2;
      fourthGate(W,run.a+.3,run.axis(run.a)+7.5,-1);
      looseStrip(W,t=>[x(a+t)+.35,g(a+t)-.2,a+t],b-a,[-1,0],{h:1.15,w:.5,tone:tones.dark,seed:91,both:true});
      const F=wallFrame(W,run.x,0,-1,0),z=-235.2,y=ground(run.x-.3,z)+.1;
      sideDoor(F,z,y,{width:2.5,tint:'#8a4b3c',bronze:true});
      for(const h of [0,.3])F.block('metal',-234,1.5+h,y+2.45,6.4,.02,.02,'#50564f');
      for(const u of [-237.1,-230.9])F.block('metal',u,1.65,y-.1,.05,2.6,.05,'#767c74');
      looseStrip(W,t=>[run.x-1.6,y+2.36,-237.1+t],6.2,[-1,0],{h:.5,w:.5,tone:tones.weed,seed:33,both:true,gaps:.25});
    }
  }
}
