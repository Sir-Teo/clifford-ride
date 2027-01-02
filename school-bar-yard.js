// Exercise-bar yard between the athletics deck and the south basketball
// courts. Slab, equipment rows and edges are fitted to the school's
// photograph and the aerial. See docs/school-bar-yard.md.
import {clippedHedge} from './street-hedge.js';
import {groundFinish} from './school-ground.js';

// North edge over the deck path, south edge along the court margin.
export const yard={l:358.4,r:398.2,n:-399.6,s:-384.85};
export const courtTop=-384;
// Steps from the north-east corner down to the path beside the deck.
export const yardSteps={l:395.9,r:397.8,foot:-405.35,count:22};
export const yardLevel=g=>g(376,-380)+.085;
const south=d=>yard.s-d;
// Distances from the south edge come from the photograph's perspective.
// Eye height 1.63 m, 2.6 m ladders, standing at the west edge.
export const ladders=[361.75,368.9,388,394.85].map(x=>({x,X:x+2.6,z:south(2.85),Z:south(1.9)}));
// high arches reach 1.84 m and the low ones 1.38 m.
export const arches=[
  {x:374,h:1.84,from:[2.1,3.9]},{x:383.3,h:1.38,from:[2.3,4.1]},
  {x:383.75,h:1.84,from:[7.6,9.4]},{x:364.4,h:1.84,from:[7.9,9.7]}
].flatMap(({x,h,from})=>from.map(d=>({x,h,z:south(d+1.62),Z:south(d)})));
export const parallels=[[368.95,5.4],[375.6,6],[390.6,8.6]].map(([x,d])=>({x,X:x+2,z:south(d+.7),Z:south(d)}));
// Rails leave the south side open where the photograph shows a gap.
export const southRails=[[yard.l+.2,366.9],[368.3,373.9],[384.7,yard.r-.15]];

const green='#0d9263',cream='#e6e2d6',steel='#b3b5b2',bronze='#6d5b4c';
const inside=(x,z)=>x>=yard.l&&x<=yard.r&&z>=yard.n&&z<=yard.s;
export function barYardLift(x,z,g){
  if(inside(x,z))return yardLevel(g)-g(x,z);
  const {l,r,foot}=yardSteps;
  if(x<l||x>r||z>yard.n||z<foot)return;
  const low=g(x,foot)+.045,t=(z-foot)/(yard.n-foot);
  return low+(yardLevel(g)-low)*t-g(x,z);
}
// Everything a walker can bump into, in metres on the plan.
export function barYardBlocks(add){
  for(const {x,X,z,Z} of ladders)for(const u of [x,X])for(const v of [z,Z])add(u,v,.15,.15);
  for(const {x,z,Z} of arches)for(const v of [z,Z])add(x,v,.15,.15);
  for(const {x,X,z,Z} of parallels)for(const v of [z,Z])add((x+X)/2,v,X-x-.1,.09);
  for(const [a,b] of southRails)add((a+b)/2,yard.s+.07,b-a,.07);
  add((yard.l+yardSteps.l)/2,yard.n-.1,yardSteps.l-yard.l,.3);
  add((yardSteps.r+yard.r)/2+.06,(yardSteps.foot+yard.n)/2,yard.r-yardSteps.r+.12,yard.n-yardSteps.foot);
  add(yardSteps.l-.12,(yardSteps.foot+yard.n)/2,.24,yard.n-yardSteps.foot);
  add(yard.r+.1,(yard.n+yard.s)/2,.28,yard.s-yard.n);
  add(yard.l-.1,(yard.n-388.5)/2,.24,-388.5-yard.n);
  add(hedge.x,(hedge.n+hedge.s)/2,hedge.w,hedge.s-hedge.n);
}
const hedge={x:393.9,n:-384.1,s:-378.9,w:2.9};

const uv=[[0,0],[1,0],[1,1],[0,1]];
// Round bar along a bent line. The cross-section stays in the plane of
// each corner, so the runs meet without gaps.
function tube(W,pts,r,colour,sides=8,m='metal'){
  if(W.compact)sides=r>.03?6:4;
  const b=W.buf(m,pts[0][0],pts[0][2]),c=W.lin(colour),n=pts.length;
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dir=i=>unit(sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]));
  // Pick the axis the whole line bends around, or any normal.
  let axis=[0,0,0];
  for(let i=1;i<n-1;i++)axis=axis.map((v,k)=>v+cross(sub(pts[i],pts[i-1]),sub(pts[i+1],pts[i]))[k]);
  if(Math.hypot(...axis)<1e-5)axis=cross(dir(0),Math.abs(dir(0)[1])>.9?[1,0,0]:[0,1,0]);
  axis=unit(axis);
  const ring=i=>{
    const t=dir(i),v=unit(cross(t,axis));
    const a=i?unit(sub(pts[i],pts[i-1])):t,k=1/Math.max(.5,dot(a,t));
    return Array.from({length:sides},(_,j)=>{
      const u=(j+.5)*2*Math.PI/sides,p=Math.cos(u)*r,q=Math.sin(u)*r*k;
      return {p:pts[i].map((w,e)=>w+axis[e]*p+v[e]*q),n:axis.map((w,e)=>w*Math.cos(u)+v[e]*Math.sin(u))};
    });
  };
  let prev=ring(0);
  for(let i=1;i<n;i++){
    const next=ring(i);
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      b.quad(prev[j].p,prev[k].p,next[k].p,next[j].p,unit(prev[j].n.map((v,e)=>v+prev[k].n[e])),uv,c);
    }
    prev=next;
  }
  for(const [i,s] of [[0,-1],[n-1,1]]){
    const e=ring(i),t=dir(i).map(v=>v*s);
    for(let j=1;j<sides-2;j+=2)b.quad(e[0].p,e[j].p,e[j+1].p,e[j+2].p,t,uv,c);
  }
}

// Ladder on four domed posts. Under each long rail hangs a second one
// with short uprights, its ends bent up into the first.
function ladder(W,y,{x,X,z,Z},few){
  const top=y+2.2,n=few?7:10;
  for(const u of [x,X])for(const v of [z,Z]){
    W.cyl('metal',u,y,v,.064,2.02,green,n);
    W.cyl('metal',u,y+2.02,v,.072,.035,green,n);
    W.cyl('metal',u,y+2.055,v,.042,.13,green,n);
    if(!few)W.cyl('metal',u,y+2.16,v,.056,.045,green,n,.05);
    W.cyl('metal',u,y+2.205,v,.05,.035,green,n,.022);
    if(!few)W.cyl('metal',u,y-.002,v,.09,.008,'#40474b',n);
  }
  const a=x+.05,b=X-.05;
  for(const v of [z,Z]){
    tube(W,[[a,top,v],[b,top,v]],.024,cream);
    const h=top-.2,d=.09;
    tube(W,[[a+.12,top-.02,v],[a+.125,h+.06,v],[a+.15,h+.015,v],[a+.15+d,h,v],
      [b-.15-d,h,v],[b-.15,h+.015,v],[b-.125,h+.06,v],[b-.12,top-.02,v]],.019,cream,6);
    for(let i=1;i<7;i++)W.box('metal',a+.12+(b-a-.24)*i/7,h,v,.042,.2,.014,cream);
  }
  for(let i=0;i<9;i++){
    const u=a+.2+(b-a-.4)*i/8;
    tube(W,[[u,top,z],[u,top,Z]],.017,cream,5);
  }
}
// Cream bar bent down into two green posts with pale collars.
function arch(W,y,{x,h,z,Z},few){
  const p=h-.17;
  for(const v of [z,Z]){
    W.cyl('metal',x,y,v,.066,p,green,few?7:10);
    W.cyl('metal',x,y+p,v,.071,.022,cream,few?7:10);
    W.cyl('metal',x,y-.002,v,.092,.008,'#40474b',few?7:10);
  }
  const r=.15,end=(v,s)=>Array.from({length:5},(_,i)=>{
    const a=i*Math.PI/8;
    return [x,y+p+.01+r*Math.sin(a),v+s*r*(1-Math.cos(a))];
  });
  tube(W,[...end(z,1),...end(Z,-1).reverse()],.019,cream);
}
// Two round pale bars on cast posts with a bare steel slide between the
// collars and a flared four-sided foot.
function parallel(W,y,{x,X,z,Z},few){
  for(const v of [z,Z]){
    tube(W,[[x,y+1.43,v],[X,y+1.43,v]],.033,'#ddd0ab',few?8:10);
    for(const u of [x+.3,X-.3]){
      const c=(h,r,H,R=r,col=green)=>W.cyl('metal',u,y+h,v,r,H,col,few?5:8,R);
      for(const s of [-1,1]){
        W.box('metal',u+s*.03,y,v,.018,.26,.1,green,0,0,s*.13);
        W.box('metal',u,y,v+s*.03,.1,.26,.018,green,0,-s*.13);
      }
      c(.0,.062,.25,.036);c(.24,.047,.022);c(.26,.033,.58);
      if(!few){c(.83,.043,.022);c(.89,.043,.02)}
      c(.85,.038,.25);c(1.09,.044,.022);
      c(1.11,.021,.13,.021,bronze);
      if(!few)c(1.22,.042,.02);
      c(1.24,.035,.07);c(1.3,.043,.022);c(1.32,.027,.085);
      W.box('metal',u+.05,y+.98,v,.036,.036,.036,green);
    }
  }
}
// Brushed tube rail. The ends turn down into the last posts.
function rail(W,pts,height=.95){
  for(let i=1;i<pts.length;i++){
    const [a,b]=[pts[i-1],pts[i]],L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(L/1.15));
    const at=(t,h)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+h,a[2]+(b[2]-a[2])*t],e=.06/L;
    tube(W,[at(0,height-.1),at(e*.3,height-.03),at(e,height),at(1-e,height),at(1-e*.3,height-.03),at(1,height-.1)],.024,steel,6);
    tube(W,[at(0,height*.5),at(1,height*.5)],.016,steel,6);
    for(let j=0;j<=n;j++){
      const [x,y,z]=at(j/n,0);
      W.cyl('metal',x,y-.02,z,.021,height-.05,steel,W.compact?4:5);
      if(!W.compact)W.box('metal',x,y,z,.08,.012,.08,'#9b9c97');
    }
  }
}

// The photograph's tiles are half a metre square, laid in straight
// courses, with crumb rubber, small colour steps and pale dust.
const rubber=`
  {
    vec2 g=groundPoint,w=fwidth(g);
    float px=max(w.x,w.y);
    vec2 t=(g-vec2(${yard.l.toFixed(2)},${yard.s.toFixed(2)}))*2.,id=floor(t),f=abs(fract(t)-.5);
    float tile=cellHash(id),drift=soft(g*.31)*.6+soft(g*1.3+5.)*.4;
    float crumb=cellHash(floor(g*310.))-.5;
    float shade=.94+.13*(tile-.5)+.3*(drift-.5)+.55*crumb*resolved(.0032,px)+.16*(soft(g*88.)-.5)*resolved(.011,px);
    // Each tile sits a little proud of the next. Dust settles in the joint.
    vec2 gap=(.5-f)*.5;
    float joint=max(paintLine(gap.x,.0035,w.x),paintLine(gap.y,.0035,w.y));
    float lip=1.-smoothstep(.004,.022,min(gap.x,gap.y));
    shade*=(1.-.58*joint)*(1.+.13*lip*(tile-.35));
    vec3 dust=vec3(.235,.225,.205);
    diffuseColor.rgb*=shade;
    diffuseColor.rgb=mix(diffuseColor.rgb,dust,.2*smoothstep(.5,.9,soft(g*.62+19.)*.7+soft(g*3.7)*.35));
    groundSheen=.1*(tile-.5);
  }
`;

export function barYard(W){
  const {box,ground,lin,walls}=W,Y=yardLevel(ground),few=W.compact;
  const {l,r,n,s}=yard,wall='#c9c5ba',cope='#efeee6',kerb='#d5d0c4';
  // Rubber floor. A few samples a metre carry only the two cross lines
  // and the worn run-ups. The finish draws every joint.
  const floor=W.patch(l,n,r,s,few?2:4,(g,w,d)=>{
    g.fillStyle='#5d656d';g.fillRect(0,0,w+1,d+1);
    for(const {x,X,z,Z} of ladders){g.fillStyle='#8c919440';g.fillRect(x-l-.4,z-n-.1,X-x+.8,Z-z+.2)}
    for(const {x,z,Z} of arches){g.fillStyle='#8c919438';g.fillRect(x-l-.5,z-n+.2,1,Z-z-.4)}
    g.fillStyle='#a9aaa4';
    for(const x of [374.7,384.9])g.fillRect(x-l-.06,.7,.12,d-1.9);
  },.085,.93,true,Y);
  groundFinish(floor,'rubber',{extra:rubber,name:'-yard'});

  // Retaining faces. The slab is level with the courts, as in the photo,
  // while the path along the deck runs below it.
  const face=(a,b,nn)=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L/3.3));
    for(let i=0;i<k;i++){
      const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[x,z]=p(i/k),[X,Z]=p((i+1)/k);
      const lo=Math.min(ground(x,z),ground(X,Z))-.35,B=W.buf('white',x,z),h=Y-.02-lo;
      if(h<.1)continue;
      const len=L/k,tone=i%3===1?'#bfbab0':wall;
      B.quad([x,lo,z],[X,lo,Z],[X,Y-.02,Z],[x,Y-.02,z],nn,[[0,0],[len/3,0],[len/3,h/3],[0,h/3]],lin(tone),undefined,[.7,.7,1,1]);
      // Movement joint and a weep hole with its stain.
      const q=(t,y)=>{const [u,v]=p(t);return [u+nn[0]*.006,y,v+nn[2]*.006]},e=.008/len/k;
      W.buf('metal',x,z).quad(q(i/k,lo),q(i/k+2*e,lo),q(i/k+2*e,Y-.02),q(i/k,Y-.02),nn,uv,lin('#97958c'));
      const c=(i+.5)/k,o=.03/L,base=Math.max(ground(x,z),ground(X,Z))+.3;
      if(base<Y-.5){
        W.buf('metal',x,z).quad(q(c-o,base),q(c+o,base),q(c+o,base+.06),q(c-o,base+.06),nn,uv,lin('#3e4345'));
        W.buf('white',x,z).quad(q(c-.6*o,base-.28),q(c+.6*o,base-.28),q(c+o,base),q(c-o,base),nn,uv,lin('#b9b2a0'));
      }
    }
  };
  face([r,n-.2],[l-.2,n-.2],[0,0,-1]);
  face([l-.2,n-.2],[l-.2,-388],[-1,0,0]);
  face([r+.2,s+.2],[r+.2,n-.2],[1,0,0]);
  // Pale copings: the white line around three sides in the aerial.
  const open=yardSteps;
  for(const [a,b] of [[l-.24,open.l],[open.r,r+.24]])box('white',(a+b)/2,Y-.07,n-.1,b-a,.13,.3,cope);
  box('white',l-.1,Y-.07,(n-388)/2,.28,.13,-388-n-.02,cope);
  box('white',r+.1,Y-.07,(n+s)/2+.1,.28,.13,s-n+.16,cope);
  // South side: pale kerb, then a slotted drain cover beside the paint.
  const strip=(z,Z,c,h,m='white')=>box(m,(l+r)/2,Y-.16,(z+Z)/2,r-l,.16+h,Z-z,c);
  strip(s,-384.25,kerb,.003);
  strip(-384.25,courtTop,'#8f8d86',-.004);
  const slots=W.buf('metal',(l+r)/2,courtTop),ink=lin('#33373a'),seam=lin('#a29d92');
  for(let x=l+.06;x<r-.05;x+=.115)
    slots.quad([x,Y+.001,-384.06],[x+.035,Y+.001,-384.06],[x+.035,Y+.001,-384.19],[x,Y+.001,-384.19],[0,1,0],uv,ink);
  for(let x=l+1.2;x<r;x+=1.2)
    slots.quad([x,Y+.005,-384.26],[x+.012,Y+.005,-384.26],[x+.012,Y+.005,s+.01],[x,Y+.005,s+.01],[0,1,0],uv,seam);

  for(const q of ladders)ladder(W,Y,q,few);
  for(const q of arches)arch(W,Y,q,few);
  for(const q of parallels)parallel(W,Y,q,few);
  for(const [a,b] of southRails)rail(W,[[a,Y,s+.07],[b,Y,s+.07]]);
  const edge=Y+.06;
  rail(W,[[l-.1,edge,-388.5],[l-.1,edge,n-.1],[open.l-.1,edge,n-.1]]);
  rail(W,[[r+.1,edge,n-.1],[r+.1,edge,s-.05]]);

  // Steps at the north-east corner. The aerial shows a striped flight
  // here. Its rise is estimated from the two levels in the game.
  const {foot,count}=open,x=(open.l+open.r)/2,low=ground(x,foot)+.045,w=open.r-open.l;
  const rise=(Y-low)/count,run=(n-foot)/count;
  for(let i=0;i<count;i++){
    const z=n-(count-i-.5)*run,h=low+(i+1)*rise,bottom=ground(x,z)-.3;
    box('white',x,bottom,z,w,h-bottom,run+.01,i%2?'#c8c4b8':'#cec9bd');
    box('metal',x,h-.001,z-run/2+.03,w-.1,.006,.03,'#8e8a80');
  }
  for(const [u,v] of [[open.l-.12,1],[r+.1,-1]]){
    // Sloping cheeks in two courses, each following the flight.
    const B=W.buf('white',u,(n+foot)/2),c=lin(wall),t=v>0?.12:.14;
    for(const q of [-t,t]){
      const at=(z,h)=>[u+q,h,z],lo=ground(u,foot)-.3,e=[at(foot,lo),at(n-.24,lo),at(n-.24,Y+.02),at(foot,low+.22)];
      B.quad(...(q>0?[e[1],e[0],e[3],e[2]]:e),[Math.sign(q),0,0],[[0,0],[1.8,0],[1.8,1.2],[0,.1]],c);
    }
    const k=(Y+.02-low-.22)/(n-.24-foot),m=1/Math.hypot(1,k);
    W.buf('white',u,foot).quad([u-t-.02,low+.24,foot-.02],[u-t-.02,Y+.04,n-.24],[u+t+.02,Y+.04,n-.24],[u+t+.02,low+.24,foot-.02],[0,m,-k*m],uv,lin(cope));
    B.quad([u+t,ground(u,foot)-.3,foot],[u-t,ground(u,foot)-.3,foot],[u-t,low+.24,foot],[u+t,low+.24,foot],[0,0,-1],uv,c);
    rail(W,[[u,low+.24,foot+.1],[u,Y+.04,n-.3]],.9);
  }

  // Shrubs soften the foot of the north wall. The clipped hedge at the
  // court corner is about 1.15 m high in the photograph.
  clippedHedge(W,()=>n-.66,l+.3,open.l-.5,.62,.78,[.5,.74,.38],-.2,true);
  const at={...W,ground:()=>Y-.085};
  clippedHedge(at,()=>hedge.x,hedge.n,hedge.s,hedge.w,1.17,[.52,.78,.36]);
  barYardBlocks((x,z,w,d)=>W.solid(x,z,w,d));
}

// Dark slab for the street map.
export function barYardMap(g,s){
  const {l,r,n}=yard;
  g.fillStyle='#8b959c';g.fillRect(l,n,r-l,yard.s-n);
  g.fillStyle='#ebdfca';g.fillRect(yardSteps.l,yardSteps.foot,yardSteps.r-yardSteps.l,n-yardSteps.foot);
  if(s<2)return;
  g.fillStyle='#3f8f6f';
  for(const {x,X,z,Z} of ladders)g.fillRect(x,z,X-x,Z-z);
  for(const {x,z,Z} of arches)g.fillRect(x-.1,z,.2,Z-z);
  for(const {x,X,z,Z} of parallels)for(const v of [z,Z])g.fillRect(x,v-.06,X-x,.12);
}
