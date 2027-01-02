// The east bend of 环湖北路: the litter bank under leaning trees, the exercise
// yard, the service building, the parking recess and the planted lake side
// down to the toilets. Positions come from lake-bend-plan.js.
import {streetEdge,walkLine} from './street-edge.js';
import {paint,strip} from './street-marks.js';
import {limb} from './street-planting.js';
import {looseStrip,looseCrown,tones} from './loose-planting.js';
import {philodendron,fernCard} from './lake-growth.js';
import {wheelie} from './shan-walk-kit.js';
import {inlet} from './road-wear.js';
import {draped,lamp,kit,stripedPosts} from './lake-drive.js';
import {shareBike} from './hongfu-street.js';
import * as B from './lake-bend-plan.js';

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]],level=.165,top=.285,half=Math.PI/2;
const soil=[.3,.235,.15],moss=[.2,.25,.1],litter=[.42,.3,.17],cement=[.84,.76,.64],worn=[.95,.87,.74];
const {eastX,centreAt,recess:R,yard:Y}=B;

// Points along a kerb with the unit vector away from the road.
function rows(line,step,out){
  return walkLine(line,step).map(p=>({...p,nx:-p.tz*out,nz:p.tx*out}));
}
function edges(env){
  const {ground,buf}=env,line=(l,out,o)=>streetEdge(env,{line:l,out,kerb:'old',rise:.1,...o});
  line(B.west,1);for(const l of B.eastLines)line(l,-1);
  const open=z=>B.openings.some(([a,h])=>Math.abs(z-a)<h);
  const bed=(l,out,steps,tint,skip)=>{
    const q=rows(l,2.4,out),at=(p,o,h)=>{const x=p.x+p.nx*o,z=p.z+p.nz*o;return [x,ground(x,z)+h,z]};
    for(let i=1;i<q.length;i++)for(let k=1;k<steps.length;k++){
      const [a,h]=steps[k-1],[b,H]=steps[k],u=q[i-1],v=q[i];
      if(skip?.(u,v,k))continue;
      const e=.86+.16*Math.sin(i*1.7+k*2.1);
      draped(env,'lane',out>0?[at(u,a,h),at(u,b,H)]:[at(u,b,H),at(u,a,h)],out>0?[at(v,a,h),at(v,b,H)]:[at(v,b,H),at(v,a,h)],tint(u,k).map(c=>c*e));
    }
  };
  bed(B.west,1,[[.16,top-.01],[1.2,top],[2.6,.03],[5,.035],[7.6,.035]],(p,k)=>p.z<402?litter:k<2?moss:p.z<474?soil:moss,
    (u,v,k)=>k<4&&open((u.z+v.z)/2)||k>2&&v.z>474);
  // The outer bank climbs to the yard; elsewhere it runs out into the slope.
  const bankTop=p=>p.z>Y.z0&&p.z<Y.z1;
  const q=rows(B.eastLines[0].slice(0,6),2.4,-1);
  for(let i=1;i<q.length;i++){
    const [u,v]=[q[i-1],q[i]],at=(p,o,h)=>{const x=p.x+p.nx*o,z=p.z+p.nz*o;return [x,ground(x,z)+h,z]};
    const far=p=>bankTop(p)?[Y.x0+.05,B.yardY(ground),p.z]:at(p,6,.04),mid=p=>bankTop(p)?[(p.x+Y.x0)/2+.1,ground((p.x+Y.x0)/2,p.z)+.5,p.z]:at(p,2.6,.24);
    const t=u.z>Y.lush?moss:litter;
    draped(env,'lane',[at(u,1.1,top+.05),at(u,.16,top-.01)],[at(v,1.1,top+.05),at(v,.16,top-.01)],t);
    draped(env,'lane',[mid(u),at(u,1.1,top+.05)],[mid(v),at(v,1.1,top+.05)],t.map(c=>c*.92));
    draped(env,'lane',[far(u),mid(u)],[far(v),mid(v)],t.map(c=>c*.84));
  }
  bed(B.eastLines[0].slice(6),-1,[[.16,top-.01],[1.2,top],[3,.03]],()=>soil);
  bed(B.eastLines[1].slice(0,2),-1,[[.16,top-.01],[2.9,top]],()=>moss);
  bed(B.eastLines[1].slice(4),-1,[[.16,top-.01],[1.2,top],[3,.05],[6,.05],[9,.05],[12.5,.05],[16,.05]],(p,k)=>k>2?[.24,.2,.1]:soil);
  {const q=(d,z)=>{const x=eastX(z)+d;return [x,ground(x,z)+top-.008,z]};draped(env,'lane',[q(.22,452.85),q(.22,454.5)],[q(3,452.15),q(3,455.3)],moss)}
  // Paved floor of the recesses: old concrete, grass pavers in the north.
  for(const [a,b,w,v] of B.bays){
    const n=Math.ceil((b-a)/2.5),m=Math.ceil(Math.max(w,v)/2.7);
    for(let i=0;i<n;i++)for(let k=0;k<m;k++){
      const f=(i,k)=>{const z=a+(b-a)*i/n,x=eastX(z)-.25+((w+(v-w)*i/n)+.3)*k/m;return [x,ground(x,z)+.152,z]};
      draped(env,'lane',[f(i,k),f(i+1,k)],[f(i,k+1),f(i+1,k+1)],(k&&a<440&&i<6&&a>420?[.56,.57,.36]:worn).map(c=>c*(.78+.1*Math.sin(i*2.3+k*1.9))));
    }
  }
}
function yard(env){
  const {ground,buf,box,cyl,walls,solid}=env,y=B.yardY(ground),sand=[1.05,.9,.66],{x0,x1,z0,z1}=Y;
  for(let x=x0;x<x1-.01;x+=3.4)for(let z=z0;z<z1-.01;z+=3.9){
    const X=x+3.4,Z=z+3.9;
    draped(env,'lane',[[x,y,z],[x,y,Z]],[[X,y,z],[X,y,Z]],sand.map(v=>v*(.94+.06*Math.sin(x*3+z))));
  }
  for(const [x,z,w,d] of [[(x0+x1)/2,z0,x1-x0+.2,.2],[(x0+x1)/2,z1,x1-x0+.2,.2],[x1,(z0+z1)/2,.2,z1-z0]])box('plain',x,y-.8,z,w,.92,d,'#9b9180');
  // Worn treads from the kerb up through the bank.
  for(const {z,w,n} of B.flights){
    const a=eastX(z)+.14,run=(x0-a)/n,lo=ground(a,z)+.2;
    for(let i=0;i<n;i++){
      const h=lo+(y-lo)*(i+1)/n;
      box('plain',a+(i+.5)*run,h-.5,z,run+.03,.5,2*w+.1*Math.sin(i*3+z),i%2?'#aba08a':'#9c917c',.03*Math.sin(i*5));
    }
  }
  // Bars and benches in blue, green and yellow. Kinds read from the road.
  const post=(x,z,h,c)=>cyl('metal',x,y-.05,z,.045,h,c,7),bar=(a,b,c)=>limb(env,a,b,.024,.024,c,5);
  const blue='#2c5f9a',grass='#2f8060',gold=[.62,.45,.06],steel=[.35,.4,.42];
  for(const [x,z,w,h,c] of [[560.3,391.3,1.7,2.2,grass],[562.6,384.6,1.5,2.1,blue],[559.2,397.5,1.5,2.1,blue],[559.2,400.6,1.5,2.4,grass],[561.5,404,2.2,2.2,blue],[563.8,399.4,1.6,1.3,grass]]){
    for(const s of [-1,1])post(x,z+s*w/2,h,c);
    bar([x,y+h-.1,z-w/2],[x,y+h-.1,z+w/2],gold);if(h>2)bar([x,y+h-.6,z-w/2],[x,y+h-.6,z+w/2],steel);
    walls.push([x,z-w/2,x,z+w/2]);
  }
  for(const s of [-.28,.28]){
    for(const u of [-1.1,1.1])post(560.3+u,407.4+s,1.35,grass);
    bar([559.1,y+1.3,407.4+s],[561.5,y+1.3,407.4+s],gold);
  }
  solid(560.3,407.4,2.3,.7);
  for(const [x,z,c] of [[563.6,408.6,blue],[564.6,404.6,grass],[562.2,412.4,blue]]){
    post(x,z,1.1,c);for(const s of [-1,1]){limb(env,[x,y+1,z],[x+.35*s,y+1.35,z+.1],.022,.02,gold,4);limb(env,[x,y+.35,z],[x+.4*s,y+.2,z],.03,.03,steel,4)}
    solid(x,z,.5,.5);
  }
  for(const [x,z] of [[566.2,398],[566.2,409],[566.2,386]]){box('plain',x,y+.38,z,.36,.07,1.5,'#5c4a36');for(const s of [-.55,.55])box('plain',x,y,z+s,.3,.38,.1,'#8d8676');solid(x,z,.4,1.5)}
}
function buildings(env){
  const {ground,box,buf,walls,solid,cyl}=env,b=B.building,y=ground(b.x-b.w/2,b.z)+.1,white='#e4e2d9';
  box('plain',b.x,y-.5,b.z,b.w,b.h+.5,b.d,white);solid(b.x,b.z,b.w,b.d);
  box('plain',b.x,y+b.h,b.z,b.w+.5,.16,b.d+.5,'#d3d0c5');
  box('plain',b.x,y+b.h+.16,b.z,b.w+.1,.1,b.d+.1,'#aaa698');
  box('plain',b.x,y-.45,b.z,b.w+.24,.62,b.d+.24,'#a9a597');
  // Two wide louvres to the road and a grey door in the south end.
  const x=b.x-b.w/2;
  for(const z of [b.z-1.9,b.z+.9]){
    box('plain',x-.01,y+2.05,z,.05,.62,1.7,'#8b8a82');
    for(let i=0;i<5;i++)box('plain',x-.045,y+2.1+i*.11,z,.05,.05,1.6,'#cdcbc1');
  }
  box('plain',b.x-.6,y+.1,b.z+b.d/2,1,2.05,.06,'#87898a');
  box('metal',x-.06,y+2.75,b.z-4.1,.12,.16,.22,'#3a3c3b');cyl('white',x-.09,y+.1,b.z+4.3,.04,3.1,'#dedcd2',6);
  // The rubble wall goes on behind the trees in two courses with a ledge. The
  // third piece stands behind the path and closes the view through its gap.
  for(const [a,d,c,e] of [[541,364,548.4,364.45],[550.9,364.9,554.9,366.3],[551.9,355.5,551,364.95]]){
    const L=Math.hypot(c-a,e-d),n=[-(e-d)/L,0,(c-a)/L],g=ground(a,d)-.3,G=ground(c,e)-.3,h=Math.max(g,G)+.3;
    const q=(x,z,y,o)=>[x+n[0]*o,y,z+n[2]*o],face=(m,lo,LO,hi,o,s,t)=>buf(m,a,d).quad(q(a,d,lo,o),q(a,d,hi,o),q(c,e,hi,o),q(c,e,LO,o),n,[[a/8.8,1-(hi-lo)/4.4],[a/8.8,1],[(a+L)/8.8,1],[(a+L)/8.8,1-(hi-LO)/4.4]],t);
    face('driveRubble',g,G,h+1.9,.24,1,[.8,.8,.76]);face('driveRubble',h+1.9,h+1.9,h+3.8,.13,1,[.62,.62,.6]);box('plain',(a+c)/2+n[0]*.17,h+1.84,(d+e)/2+n[2]*.17,L,.1,.3,'#8b877c',Math.atan2(d-e,c-a));
    box('plain',(a+c)/2,h+3.8,(d+e)/2,L,.16,.5,'#aaa79c',Math.atan2(d-e,c-a));
    box('plain',(a+c)/2,g,(d+e)/2,L,h+3.8-g,.2,'#8e8c83',Math.atan2(d-e,c-a));
    walls.push([a,d,c,e]);
  }
  // Gabled shelter on two posts with a table and seats, and the worn slabs
  // that lead from it down to the corner of the yard.
  {const x=562.8,z=364,g=ground(x,z),ux=.42,uz=-.908,p=(u,v,h)=>[x+ux*u-uz*v,g+h,z+uz*u+ux*v],r=buf('plain',x,z),c=[.42,.4,.34];
    for(const u of [-.95,.95]){const [a,,d]=p(u,0,0);box('plain',a,g-.5,d,.13,3,.13,'#b9b19c');solid(a,d,.2,.2);
      limb(env,p(u,-1.25,2.05),p(u,1.25,2.05),.05,.05,c,4);for(const s of [-1,1])limb(env,p(u,1.3*s,2),p(u,0,2.72),.05,.05,c,4)}
    for(const s of [-1,1]){const q=[p(-1.5,1.5*s,1.98),p(-1.5,0,2.82),p(1.5,0,2.82),p(1.5,1.5*s,1.98)],N=[-uz*s*.49,.87,ux*s*.49];
      if(s>0)q.reverse();r.quad(...q,N,uv,c.map(v=>v*.9));r.quad(...[...q].reverse(),N.map(v=>-v),uv,c.map(v=>v*.45))}
    const yaw=Math.atan2(-uz,ux);
    for(const [v,h,w] of [[0,.72,.7],[-.85,.4,.32],[.85,.4,.32]]){const [a,,d]=p(0,v,0);box('plain',a,g+h,d,1.5,.07,w,'#a39a84',yaw);box('plain',a,g-.3,d,.9,h+.3,.12,'#7b7466',yaw)}
    solid(x,z,1.5,1.5);
  }
  for(const [i,[x,z,a]] of [[561.4,367.2,.5],[560.7,368.6,.6],[560,370,.7],[559.3,371.4,.8],[558.6,372.7,.9],[557.9,374,1],[557.2,375.3,1]].entries())
    box('plain',x,ground(x,z)-.3,z,1.25,.4,.72,i%2?'#a2967f':'#94886f',a-1.2);
}
function plants(env){
  const {ground,compact,buf}=env,leaf=buf('plain',548,440),fern=buf('dquFoliage',548,440);
  const open=z=>B.openings.some(([a,h])=>Math.abs(z-a)<h+.25);
  // Rows along a kerb, broken at the openings.
  const row=(l,out,d,h,o,from=-1e9,to=1e9)=>{
    const q=rows(l,2.9,out);
    for(let i=1;i<q.length;i++){
      const u=q[i-1],v=q[i],m=(u.z+v.z)/2;
      if(m<from||m>to)continue;
      const a=[u.x+u.nx*d,u.z+u.nz*d],b=[v.x+v.nx*d,v.z+v.nz*d],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=(o.face??-1);
      const put=(p,q)=>looseStrip(env,t=>{const x=a[0]+(b[0]-a[0])*(p+t)/L,z=a[1]+(b[1]-a[1])*(p+t)/L;return [x,ground(x,z)+h,z]},q-p,[u.nx*n,u.nz*n],{both:true,seed:(i*7+d*13)|0,...o});
      // Lake side planting stops at both edges of a path.
      let p=0;
      if(out>0&&d<6)for(const [g,w] of B.openings){
        const s=(g-w-.1-a[1])/(b[1]-a[1])*L,e=(g+w+.1-a[1])/(b[1]-a[1])*L;
        if(!(b[1]-a[1]>1)||e<=p||s>=L)continue;
        if(s>p)put(p,s);p=Math.max(p,e);
      }
      if(p<L)put(p,L);
    }
  };
  const deep=[.09,.185,.05],mid=[.13,.25,.065];
  // Lake side: mondo grass by the bend, then ginger and lilies, then grass.
  row(B.west,1,.5,top,{h:.24,w:.34,tone:[.07,.13,.04],gaps:.1},0,414);
  row(B.west,1,1.15,top-.02,{h:.3,w:.36,tone:[.08,.14,.045],gaps:.2},395,414);
  for(const [d,h,s,t] of [[.5,.62,top,deep],[1.1,.85,top-.02,mid],[1.8,.82,.16,deep],[2.6,.72,.04,mid],[3.5,.62,.03,deep],[4.4,.5,.03,mid]])
    {row(B.west,1,d,s,{h,w:.42,tone:t,gaps:.05},414,446);row(B.west,1,d,s,{h:h*.8,w:.42,tone:t.map((v,i)=>v*[1.9,1.5,1.2][i]),gaps:.08},446,d>3?457:464)}
  row(B.west,1,7.9,.02,{h:.55,w:.45,tone:[.3,.06,.12],gaps:.1},440,456);
  row(B.west,1,.5,top,{h:.34,w:.38,tone:mid,gaps:.15},464,B.end);
  row(B.west,1,1.5,.2,{h:.3,w:.38,tone:[.1,.19,.05],gaps:.3},464,B.end);
  for(const d of [1.2,2.1,3,3.9])row(B.west,1,d,.15,{h:.38,w:.44,tone:mid,gaps:.1},505,512);
  row(B.west,1,7.1,.02,{h:.55,w:.4,tone:deep,gaps:.03},384,460);row(B.west,1,7.3,.02,{h:.52,w:.4,tone:mid,gaps:.06},384,460);
  // Brown and purple leaf beds in the bend, sparse over litter.
  for(const [i,d] of [1.7,2.5,3.3,4.1,4.9].entries())row(B.west,1,d,.1,{h:.36,w:.46,tone:i%2?[.2,.11,.085]:[.17,.13,.07],gaps:.24},376,408);
  // Pink cordylines in front of the toilets and by the lamps.
  for(const [a,b,d] of [[514,519.6,1.3],[514,519.6,2],[514,519.6,2.8],[514,519.6,3.6],[464.5,469.5,3]])row(B.west,1,d,.1,{h:.5,w:.4,tone:[.3,.075,.11],gaps:.05},a,b);
  // Lily turf on the yard bank, loose hedge down the slope side.
  const [north,south]=B.eastLines,curve=north.slice(0,6);
  row(curve,-1,.55,top,{h:.34,w:.38,tone:[.085,.16,.045],gaps:.08},Y.lush,Y.z1);
  for(const d of [1.3,2.1])row(curve,-1,d,.42,{h:.4,w:.4,tone:[.07,.14,.04],gaps:.1},Y.lush+1,Y.z1);
  for(const [d,h] of [[.6,.2],[1.5,.3],[2.5,.34],[3.6,.3]])for(const [s,a,b] of [[.24,0,Y.z0],[.42,Y.z0,Y.lush]])
    row(curve,-1,d,d>1?s:top,{h,w:.44,tone:d<1?[.1,.14,.05]:[.11,.13,.05],gaps:.3},a,b);
  row(curve,-1,5,.05,{h:.6,w:.5,tone:deep,gaps:.25},0,Y.z0-3);
  // Bright creeper on the open slope above the yard.
  for(let i=0;i<8;i++)for(let z=373.6;z<417;z+=6.2){
    const x=568.6+i*2.3+.5*Math.sin(z+i);
    looseStrip(env,t=>[x,ground(x,z+t)+.02,z+t],6.2,[-1,0],{h:.8+.3*Math.sin(i*2.1+z),w:.9,tone:i%3?[.28,.48,.09]:[.2,.38,.075],gaps:.06,seed:i*9+(z|0)});
  }
  const down=south.slice(7);
  row(down,-1,.5,top,{h:.42,w:.44,tone:mid,gaps:.16});row(down,-1,.8,top,{h:.5,w:.42,tone:[.15,.28,.08],gaps:.26,seed:3});
  // Young trees and tall scrub close behind it.
  for(let i=0;i<(compact?13:30);i++){const z=456.5+i*(compact?5.7:2.47),x=eastX(z)+(z<477?4:0)+2.6+2.6*((i*.618034)%1);if(Math.abs(z-480.3)>3.4)looseCrown(env,x,ground(x,z)+.05,z,.9+.35*Math.sin(i*2.3),2.2+.9*Math.sin(i*1.7),i%2?deep:mid,i)}
  for(const [d,h] of [[2.2,.7],[4.4,.9],[6.6,1]])row(down,-1,d,.05,{h,w:.6,tone:d>3?[.085,.17,.05]:[.1,.2,.055],gaps:.3});
  row(south.slice(4,8),-1,.6,top,{h:.5,w:.42,tone:mid,gaps:.1},455,477);row(south.slice(4,8),-1,1.5,.2,{h:.8,w:.5,tone:deep,gaps:.15},455,477);
  for(const d of [2.6,4,5.6])row(south.slice(4,8),-1,d,.08,{h:.85,w:.6,tone:d>3?[.085,.17,.05]:[.12,.23,.06],gaps:.25},455,477);
  row(south.slice(0,3),-1,.6,top,{h:.45,w:.42,tone:deep,gaps:.1});row(south.slice(0,2),-1,1.6,top,{h:.5,w:.45,tone:mid,gaps:.1});
  if(!compact)for(const [x,z,i] of [[553.4,453.8,1],[555.2,453.6,2],[557.8,453.9,3],[556.6,458.8,4],[556,466.2,5]])for(let k=0;k<9;k++)fernCard(fern,x,ground(x,z)+.25,z,k*2.4+i,.8,[.3,.37,.3],{rise:.7});
  for(const [x,z,r,h,i] of [[532.8,383.4,1.1,1.6,1],[551.8,384.3,.8,.9,2],[565.9,373.6,1.3,1.6,3],[568.9,383,1.2,1.5,4],[568.6,398,1.3,1.8,5],[568.8,404,1.4,2,6],[568.7,410.5,1.3,1.8,7],[564,418.6,1.2,1.5,8],[563.8,426,.9,1.4,9],[564,434,1.2,1.8,10],
    [562.6,438.5,1.3,2,11],[562.8,443,1.4,2.2,12],[562.9,447.6,1.3,2,13]])looseCrown(env,x,ground(x,z)+.05,z,r,h,i%2?deep:mid,i);
  for(let i=0;i<(compact?12:30);i++){
    const z=415.5+(i*.618034%1)*31,d=.9+(i*.7548777%1)*3.6;
    if(open(z)||B.lakeTrees.some(([a,b])=>Math.hypot(a-z,b-d)<.7))continue;
    philodendron(leaf,centreAt(z)-B.half-d,ground(centreAt(z)-B.half-d,z)+.15,z,1.05+.3*Math.sin(i*1.9),compact?5:9,i);
  }
}
function paths(env){
  const {ground}=env;
  // The long walk, as worn concrete panels.
  {const q=walkLine(B.inner,1.6).map(p=>[p.x,p.z,-p.tz,p.tx]);
    const f=([x,z,a,b],s)=>[x+a*s,ground(x+a*s,z+b*s)+.1,z+b*s];
    for(let i=1;i<q.length;i++)draped(env,'lane',[f(q[i-1],.8),f(q[i],.8)],[f(q[i-1],-.8),f(q[i],-.8)],worn.map(v=>v*(.84+.08*Math.sin(i*1.9))));}
  for(const [z,w,l] of B.openings){
    const k=centreAt(z)-B.half-.16,slab=z>500,n=Math.round(l/(slab?1.1:.62));
    for(let i=0;i<n;i++){
      const a=k-l*i/n-(slab?.01:.05),b=k-l*(i+1)/n,h=x=>{const d=k-x;return ground(x,z)+Math.max(.085,top+.01-Math.max(0,d-1.1)*.19)};
      draped(env,'lane',[[b,h(b),z-w],[b,h(b),z+w]],[[a,h(a),z-w],[a,h(a),z+w]],cement.map(v=>v*(.92+.1*Math.sin(i*3+z))));
    }
  }
}
function furniture(env){
  const {ground,box,cyl,solid}=env,{both,post,sign}=kit(env,(x,z)=>ground(x,z)+(B.westOf(x,z)>=0?B.bendLift(ground,x,z):B.eastOf(x,z)>=0?top:level));
  const at=(z,d)=>[centreAt(z)-B.half-d,z];
  for(const [z,d] of B.lamps){const [x]=at(z,d);lamp(env,x,z,B.bendLift(ground,x,z))}
  {const [x,z]=at(413.4,3.1);sign('ways',x,z,half+.5,.62,.84,.55)}
  sign('notice',556.7,412.9,-half,.9,1.1,.9,'#1f2b2a');
  {const [x,z]=at(525.4,2.7);sign('wc',x,z,half,.7,.5,1)}
  {const x=552.3,z=453.5,Y=ground(x,z)+top;for(const s of [0,1.08])box('metal',x+s,Y-.2,z,.075,2.92-s*.5,.075,'#2f8c69');box('metal',x+.53,Y+2.66,z,1.17,.075,.075,'#2f8c69');both('park',x+.55,Y+2.3,z,0,.98,.62);solid(x+.5,z,1.2,.15)}
  // Camera pole by the court, blue bins, hydrant.
  {const [x,z]=at(479,.45),Y=ground(x,z)+top;cyl('white',x,Y-.2,z,.08,5.4,'#8e908d',8,.06);box('white',x-.16,Y+1.3,z,.22,.5,.36,'#c9cac6');box('white',x,Y+5,z-.3,.05,.05,.7,'#c9cac6');box('white',x,Y+4.82,z-.6,.14,.13,.34,'#e9e9e6');solid(x,z,.24,.24)}
  const road={...env,ground:(x,z)=>ground(x,z)+level};
  for(const [z,o] of [[398.9,.35],[399.6,.35],[470.6,.3],[471.3,.3],[520.2,.3],[520.9,.3]])wheelie(road,at(z,-o)[0],z,'blue',1,half);
  {const x=eastX(472)+R.wide+.5,z=472,Y=ground(x,z)+top;cyl('metal',x,Y-.1,z,.09,.62,'#a8292a',8);cyl('metal',x,Y+.5,z,.13,.14,'#b5302f',8,.06);box('metal',x,Y+.3,z,.36,.1,.1,'#a8292a');solid(x,z,.3,.3)}
  // A yellow shared bike leans by the planted stub.
  shareBike(road,eastX(456)+.75,456.05,.35,[.62,.42,.02],'#2b2b28');
  stripedPosts(env,B.posts);
}
function road(env){
  const {ground,buf,mats}=env,white=paint(env,[.72,.7,.64]),yellow=paint(env,[.62,.43,.1],'plain');
  const q=rows(B.west,3,1);
  for(let i=1;i<q.length;i++)if(q[i].z<399)strip(yellow,q[i-1].x-.13*q[i-1].nx,q[i-1].z-.13*q[i-1].nz,q[i].x-.13*q[i].nx,q[i].z-.13*q[i].nz,.13);
  // Nose-in strokes, and short ones between the kerbside bays.
  for(let z=435.9;z<452;z+=3.3)strip(white,eastX(z)+.4,z,eastX(z)+5.6,z+.05,.1);
  for(let z=458;z<476;z+=5.9)strip(white,eastX(z)+.2,z,eastX(z)+2.3,z+.05,.1);
  for(let z=420;z<530;z+=5.9)strip(white,centreAt(z)-B.half+.3,z,centreAt(z)-B.half+2.1,z+.05,.1);
  for(let z=487.6;z<530;z+=5.4)strip(white,eastX(z)-2,z,eastX(z)-.3,z+.05,.1);
  for(const [x,z,w,d,e] of [[550.4,441.4,3.4,2.2,1.02],[547.2,441.8,2.4,1.6,.98]])
    draped(env,'lane',[[x,ground(x,z)+level+.006,z],[x,ground(x,z+d)+level+.006,z+d]],[[x+w,ground(x+w,z)+level+.006,z],[x+w,ground(x+w,z+d)+level+.006,z+d]],worn.map(v=>v*e));
  const plate=(mat,x,z,w,d,c,U,code)=>buf(mat,x,z).quad(...[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*w,ground(x+u*w,z+v*d)+level+.012,z+v*d]),up,U,c,code);
  if(mats.laneIron)for(const [x,z] of B.lids)plate('laneIron',x,z,.42,.42,[1,1,1],uv);
  for(const [x,z] of B.grates)plate('kerb',x,z,.27,.42,[.5,.5,.5],[[-.42,-.27],[.42,-.27],[.42,.27],[-.42,.27]],inlet);
}
const bark=[[.9,1,.66],[.82,.96,.6],[.98,1.04,.66],[.76,.9,.58]];
function items({ground}){
  const out=[];
  for(const [i,[z,d,s,a]] of B.lakeTrees.entries()){
    const x=centreAt(z)-B.half-d;
    out.push({x,z,k:0,s:s*.94,crown:i%4===1?0:1,c:bark[i%4],azimuth:i*2.1,stretch:1.3+.12*Math.sin(i*1.7),lift:d<2.6?.16:0,lean:[.05*Math.sin(i*2.3),a],drive:true});
  }
  for(const [i,[x,z,s,a]] of B.bankTrees.entries())
    out.push({x,z,k:0,s:s*(z<392?1.3:1.1),crown:i%3?1:0,c:bark[(i+1)%4],azimuth:i*1.8,stretch:1.15+.1*Math.sin(i*2.2),lift:z<400?.16:.05,lean:[a,.06*Math.sin(i*1.9)],drive:true});
  for(const [i,[x,z,s]] of B.gums.entries())out.push({x,z,k:0,s:s*1.02,crown:1,c:[1.05,1.1,.72],azimuth:i*2.6,stretch:2.15+.2*Math.sin(i*2.3),lift:0,lean:[.03*Math.sin(i*1.3),.03*Math.cos(i*2.1)],drive:true});
  const rgb=a=>[1,3,5].map(i=>{const v=parseInt(a.slice(i,i+2),16)/255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4}),models=[0,4,1,2,0,5,3,6];
  for(const [i,[x,z,s,c]] of B.cars.entries())out.push({x,z,s:s+half,k:4,parkModel:i===8?2:models[i*3%8],c:rgb(c),drive:true,...(i===8&&{silverCover:'plain'})});
  return out;
}
export function lakeBend(env){
  if(!env.roads?.[620]?.lakeDrive)return [];
  edges(env);yard(env);buildings(env);plants(env);paths(env);furniture(env);road(env);
  const list=items(env);
  for(const {x,z,k} of list)if(!k)env.solid(x,z,.34,.34);
  return list;
}
