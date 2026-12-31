// Keep all window lights and frontage panels in the two existing home
// sheets. The upper 128 pixels hold five kinds of street-level details.
import {wallSeed} from './architecture.js';
import {gateLights,lampID,lampUV} from './compact-lanterns.js';
import {villas} from './garden-lane.js';
import {onNinth} from './garden-ninth.js';
import {doorX as gardenDoor,gardenRowGateX,gardenRowGateHalf,gardenApronRun} from './garden-row-frontage.js';
import {bquDoor} from './bqu-site.js';
import {bquApproaches,bquGate,fulinEntrance,terraceGarden} from './bqu-gardens.js';
import {streetRelief} from './cqu-compact.js';
import {cquGate,cquApproaches} from './cqu-gardens.js';
import {hujingGate,hujingPaths} from './hujing-gardens.js';
import {rowDoors} from './equ-row.js';
import {terraceFences,glazedVerge} from './equ-gardens.js';
import {equPoint} from './equ-site.js';
import {hupanOpenings} from './compact-hupan.js';
import {hujingCover} from './hujing-survey.js';
import {terraceSurvey} from './cqu-roofs.js';

export function frontagePaint(g,lamp){
  const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const iron='#34302f';
  fill(0,0,512,128,'#eeeae0');
  for(let x=0;x<512;x+=4)fill(x,0,.42,128,'#5147345c');
  for(let y=0;y<128;y+=4)fill(0,y,512,.46,'#483f3c61');
  // Black and brass gate, blue nameplate, recessed glass blocks.
  for(const [x,w,y,h] of [[14,68,13,111],[230,84,0,70]]){
    g.clearRect(x,y,w,h);
    for(let i=x;i<x+w;i+=7){
      fill(i,y,1.85,h,iron);
      fill(i+.2,y,.42,h,'#aeae9f');
    }
    for(const j of [y+7,y+19,y+h-14,y+h-4])fill(x,j,w,2.5,iron);
    for(let i=x+4;i<x+w-1;i+=7){
      g.beginPath();g.ellipse(i,y+h-9,3.36,5,0,0,7);
      g.lineWidth=.87;g.strokeStyle=iron;g.stroke();
    }
  }
  for(const x of [14,46,79])fill(x,13,3,110,iron);
  for(const x of [42,51])fill(x,62,2.5,13,'#d5aa5c');
  for(const x of [2,83,98,211,224,314,320,408]){
    fill(x,1,11,126,'#f2f0e9');
    fill(x+9,3,2,123,'#bfbfb8');
    fill(x,3,11,3,'#6b655e59');
    fill(x,1,11,2,'#fffefa');
  }
  gateLights(g,lamp);
  fill(83,13,10,9,'#145591');fill(85,16,6,2,'#ffffda');
  fill(108,26,104,46,'#767f7b');
  for(let i=0;i<11;i++)for(let j=0;j<4;j++){
    const x=110+i*9,y=28+j*10;
    fill(x,y,8,9,'#9db9b1');fill(x+1,y+1,6,7,'#4c7878');
    fill(x+1,y+7,6,1,'#c1d3c7');fill(x+2,y+2,3,2,'#ffffff46');
  }
  const glass=g.createLinearGradient(328,10,333,45);
  glass.addColorStop(0,'#46656a');glass.addColorStop(.28,'#87b0b8');
  glass.addColorStop(.86,'#aec7c0');glass.addColorStop(1,'#799997');
  fill(328,9,81,39,'#384741');fill(329,10,79,33,glass);
  for(let x=330;x<410;x+=19)fill(x,10,1.4,34,'#d4ddd7');
  fill(328,43,81,3,'#575653');
  // Ribbed roll-up door with a narrow strip of clerestory glass.
  fill(416,0,96,128,'#565855');fill(420,8,88,117,'#c4c3b7');
  for(let i=12;i<126;i+=12){
    fill(420,i,88,1.6,'#898379');fill(420,i+2,88,1,'#e8e5d5');
  }
  for(let i=425;i<500;i+=16)fill(i,15,14,6,'#435555');
  fill(416,2,95,7,'#363533ab');fill(0,117,416,11,'#37372f21');
}

// Round exactly as tools/compact-map.mjs does. A revised outline gets the
// generic facade until its site and the export agree again.
const ring=s=>s.p.map(([x,z])=>[Math.round(x*100),Math.round(z*100)]).join(' ');
export function frontageIndex(D,tops){
  const map=new Map(),present=new Set(tops.filter(t=>t.st===0&&!t.street18&&t.p?.length>=3).map(ring));
  for(const kind of ['aqu','bqu','cqu','hujing','equ','hupan','garden']){
    const entries=kind==='garden'?villas:D?.[kind]?.sites;
    if(!entries)continue;
    const keys=entries.map(ring);
    for(const [i,s] of entries.entries()){
      if(!present.has(keys[i]))continue;
      // A door at the edge of a mirrored pair opens by its shared pier.
      const terrace=kind==='aqu'||kind==='bqu';
      const row={kind,s,door:terrace?bquDoor(s):0};
      if(terrace||kind==='cqu'){
        if(present.has(keys[i-1]))row.west=s.westBase;
        if(present.has(keys[i+1]))row.east=s.eastBase;
      }
      map.set(keys[i],row);
    }
  }
  return t=>t.st===0&&!t.street18?map.get(ring(t)):undefined;
}

const tile=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];
const spans={gate:[1,95],blocks:[97,223],rail:[225,319],glass:[321,415],garage:[417,511]};
const coverColours={pale:'#e6e2d8',blue:'#97a6ab',dark:'#6d615a'};

// Mirrored garden walls often end on exactly the same post. The two
// outside corners are the second and third vertices of the last quad.
// Check each separately because adjacent rail heights can differ. Compare
// packed values including the ambient shading and night-light selector.
function sharePost(B){
  const {P,N,U,C,I,ni}=B,k=B.nv-4;
  if(k<1||!U)return;
  function match(j){
    outer:for(let i=k-1;i>=0&&i>=k-32;i--){
      if(P[3*i]!==P[3*j]||P[3*i+2]!==P[3*j+2]||P[3*i+1]!==P[3*j+1]||
         U[2*i]!==U[2*j]||U[2*i+1]!==U[2*j+1])continue;
      for(let m=0;m<4;m++)
        if(N[i*4+m]!==N[j*4+m]||C[i*4+m]!==C[j*4+m])continue outer;
      return i;
    }
    return -1;
  }
  const low=match(k+1),high=match(k+2);
  if(low<0&&high<0)return;
  let next=k+1;
  function keep(i){
    const j=next++;
    if(i!==j){
      P.copyWithin(3*j,3*i,3*i+3);
      N.copyWithin(4*j,4*i,4*i+4);
      U.copyWithin(2*j,2*i,2*i+2);
      C.copyWithin(4*j,4*i,4*i+4);
    }
    return j;
  }
  I[ni-5]=low<0?keep(k+1):low;
  I[ni-4]=I[ni-2]=high<0?keep(k+2):high;
  I[ni-1]=keep(k+3);
  B.nv=next;
}

export function frontage({kind,s},t,B,R,{ground,lin,walls,canopyLamps,roadGap,D}){
  const wall=lin(kind==='hujing'?'#e9f6ff':'#f7f6ed'),v=s.side,step=lin('#e3d9c5');
  const point=(u,d)=>[s.x+u,s.z+s.slope*u+v*d];
  const at=([x,z],h)=>[x,h,z];
  // Store only the outward face. The gate is a cut-out texture, so
  // daylight, parked cars and the recessed door show between the bars.
  function panel(a,b,n,style,height,base,finish=wall){
    const [u,U]=spans[style].map(i=>i/512);
    const y=base??ground(...a)-.11,Y=base??ground(...b)-.11;
    const id=style==='gate'?lampID(a[0],a[1]):undefined;
    B.quad(at(a,y),at(b,Y),at(b,Y+height),at(a,y+height),n,
      [[u,.756],[U,.756],[U,.995],[u,.995]],finish,id,[.56,.57,.99,.98]);
    if(base==null&&style!=='gate'&&style!=='garage'&&kind!=='equ')sharePost(B);
    if(style!=='garage')walls?.push([...a,...b]);
  }
  function deck(u,d,width,depth,c){
    const y=t.top+.064;
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(point(u+i*width/2,d+j*depth/2),y));
    R.quad(...p,[0,1,0],[[0,0],[width/3,0],[width/3,depth/3],[0,depth/3]],lin(c));
  }
  if(kind==='hupan'){
    const f=s.front,w=s.width,{west,car,half,door,front}=hupanOpenings(s);
    const X=u=>[front,s.z+f*u],n=[f,0,0];
    const y=west?Math.min(t.lo,ground(front,s.z)+.42):t.lo;
    // Solid backing hides the stock sill below elevated doors.
    const low=Math.min(...s.p.map(q=>ground(...q)))-.24;
    const strip=(l,r,h,H,d=0)=>{
      const p=(u,y)=>[front+f*d,y,s.z+f*u];
      R.quad(p(l,h),p(r,h),p(r,H),p(l,H),n,tile,wall,undefined,[.67,.67,.94,.95]);
    };
    strip(-w/2,w/2,low,t.lo+3.13,-.022);
    const tones=west?['#f7f6ed','#e5e5dd','#9dadae','#f5f3ec']:['#dddccf','#b7c2c0','#688185','#b7aba0'];
    panel(X(car-half),X(car+half),n,'garage',t.lo-y+2.65,y-.04,lin(tones[s.index%4]));
    const l=X(door-.86),r=X(door+.86);
    B.quad(at(l,t.lo),at(r,t.lo),at(r,t.lo+2.63),at(l,t.lo+2.63),n,
      [[.297,.001],[.453,.001],[.453,.16],[.297,.16]],wall);
    if(!west){
      const a=X(-.406*w),b=X(-.216*w);
      B.quad(at(a,t.lo+.57),at(b,t.lo+.57),at(b,t.lo+2.57),at(a,t.lo+2.57),n,
        [[.025,.038],[.225,.038],[.225,.16],[.025,.16]],wall);
    }
    strip(-w/2,w/2,t.lo+2.94,t.lo+3.14,.275);
    // The slim houses on the west have a straight side terrace. Opposite
    // them the dark balustrade bows out above the garage.
    const y1=t.lo+3.13,y2=y1+.87,reach=west?.41:.67;
    const bay=(u,h,d)=>[front+f*d,h,s.z+f*u];
    const a=west?.088*w:car-half-.2,b=west?.47*w:car+half+.2;
    const points=west?[[a,reach],[b,reach]]:[[a,.14],[(a+b)/2,reach],[b,.14]];
    const screen=west||s.index%3!==1;
    const [left,right]=screen?[.638,.79]:[.448,.605];
    const guard=(p,q,r,s,n)=>B.quad(p,q,r,s,n,
      [[left,.891],[right,.891],[right,.989],[left,.989]],screen?lin('#accaca'):wall);
    for(let i=1;i<points.length;i++){
      const [u,d]=points[i-1],[U,D]=points[i];
      const p=bay(u,y1,d),q=bay(U,y1,D),nx=U-u,nz=d-D,len=Math.hypot(nx,nz);
      guard(p,q,bay(U,y2,D),bay(u,y2,d),[f*nx/len,0,f*nz/len]);
      R.quad(bay(u,y1,0),p,q,bay(U,y1,0),[0,1,0],tile,step);
    }
    for(const [u,d] of [points[0],points.at(-1)])
      guard(bay(u,y1,0),bay(u,y1,d),bay(u,y2,d),bay(u,y2,0),[0,0,u===a?-f:f]);
    return;
  }
  if(kind==='equ'){
    if(!s.side)return;
    // A single elevation over a 75 m run buries some doors on the
    // incline. Keep a separate sill at every surveyed entrance.
    const villa=s.k==='V',doors=rowDoors(s,ground),w=s.w/s.n;
    const depth=v*(s.d/2-(villa?0:1.41));
    const n=[-v*Math.sin(s.a),0,v*Math.cos(s.a)];
    const panelAt=(a,b,y,Y,u,U)=>{
      const l=equPoint(s,a,depth),r=equPoint(s,b,depth);
      const id=wallSeed(Math.round(l[0]*100),Math.round(l[1]*100));
      B.quad(at(l,y),at(r,y),at(r,Y),at(l,Y),n,[[u,.001],[U,.001],
        [U,t.floors*3/16-.002],[u,t.floors*3/16-.002]],wall,id,[.66,.66,1,1]);
    };
    for(const [i,{u,base}] of doors.entries()){
      const a=i*w-s.w/2,b=a+w,y=base-.06;
      if(s.k==='V'){
        const mirror=u<(a+b)*.5;
        panelAt(a,b,y,t.top,mirror?.5:0,mirror?0:.5);
      }else{
        // Leave the second and third-floor arch tiles to C区. Each
        // rectangular bank sits behind an open balcony. The ground
        // course and projecting stair core are built with the paths.
        if(s.k==='L'){
          // A separate bedroom lies between the lounge and stairs.
          panelAt(a,a+3.24,y,t.top,.802,.948);
          panelAt(a+3.24,u,y,t.top,.806,.991);
          panelAt(u,b-3.24,y,t.top,.991,.806);
          panelAt(b-3.24,b,y,t.top,.948,.802);
        }else{
          panelAt(a,u,y,t.top,.784,.966);
          panelAt(u,b,y,t.top,.966,.784);
        }
        const p=equPoint(s,u-1.057,v*(s.d/2+.062)),q=equPoint(s,u-.963,v*(s.d/2+.062));
        if(lampID(...p)&1)canopyLamps?.push({x:p[0],z:p[1],h:base+1.825-ground(...p)});
        B.quad(at(p,base+1.73),at(q,base+1.73),at(q,base+1.92),at(p,base+1.92),
          n,[lampUV,lampUV,lampUV,lampUV],wall,lampID(...p));
        continue;
      }
      const L=equPoint(s,a,depth),H=equPoint(s,b,depth);
      R.quad(at(L,ground(...L)-.2),at(H,ground(...H)-.2),at(H,y),at(L,y),n,tile,
        lin('#b8ad9c'),undefined,[.6,.6,.93,.93]);
    }
    // The glazed plinths share physical panes with full mode.
    if(!glazedVerge(s))for(const {l,r,d} of terraceFences(s,doors))
      panel(equPoint(s,l,d),equPoint(s,r,d),n,'rail',1.85);
    return;
  }
  if(kind==='garden'){
    for(const g of s.quarters??[s]){
      const x=gardenRowGateX(g),h=gardenRowGateHalf(g),z=g.edge,f=g.front;
      const n=[0,0,f],l=g.x-g.width/2,r=g.x+g.width/2;
      panel([x-h,z],[x+h,z],n,'gate',1.83);
      for(const [a,b] of [[l,x-h],[x+h,r]])panel([a,z],[b,z],n,'rail',1.68);
      for(const sign of [-1,1]){
        // The western quarter already supplies the shared partition.
        if(g.partition===1&&sign===-1)continue;
        const X=sign===1?r:l;
        panel([X,z],[X,g.z+f*(g.depth/2-.24)],[sign,0,0],'blocks',1.21);
      }
      // The paired gates stay closed. Beyond them the concrete tapers
      // to the door recess, or to the existing bottom tread on 九街.
      const run=gardenApronRun(x,z,roadGap),k=R.nv;
      const pair=(u,v,w,H=.078)=>{
        for(const X of [u-f*w,u+f*w])R.v(X,ground(X,v)+H,v,0,1,0,256,0,...step);
      };
      pair(x,z+f*run,h+.16,.13);
      pair(x,z,h);
      // Tuck the last few centimetres beneath the 1.694 m wide tread.
      if(onNinth(g))pair(gardenDoor(g),z-f*1.96,.847,.024);
      else pair(gardenDoor(g),g.z+f*(g.depth/2-(g.partition?0:2.2)),.811);
      R.tri(k,k+1,k+3,k,k+3,k+2,k+2,k+3,k+5,k+2,k+5,k+4);
    }
    return;
  }
  if(kind==='bqu'&&fulinEntrance(s))return;
  const lake=kind==='hujing',shared=kind==='cqu';
  const {u=0,v:d,half}=lake?hujingGate(s):shared?cquGate(s):bquGate(s);
  const form=!lake&&!shared&&terraceGarden(s),screen=form==='screen',open=form==='open';
  const a=s.width/2,n=[-s.slope*v,0,v],height=lake?2.03:shared&&s.pitched?1.53:open?1.65:2.24;
  // Keep the old outside corners for the return walls and light seeds.
  const start=point(u-half+a<.36?-a:u-half,d),end=point(a-u-half<.36?a:u+half,d);
  let canopy=-Infinity;
  // The paths already run through the gates. Reuse the two halves of
  // the ironwork and keep the switched lights on their respective hinges.
  const id=lampID(...start,lake),paths=lake?hujingPaths:shared?cquApproaches:bquApproaches;
  const {entries}=paths(D[kind].sites,ground),{surface}=entries[s.index];
  const back=d-(lake?.84:shared?.96:.71);
  for(const sign of [-1,1]){
    // Lake View has a short sill. The bottom rail follows the ramp
    // while the upper edge stays level with the full stair door.
    const edge=u+sign*(lake?.905:half);
    const frontY=surface(edge,d),backY=surface(edge,back);
    const y=lake?frontY+.085:Math.max(frontY,backY)+.08;
    const Y=lake?backY+.085:y,top=lake?s.base+1.85:y+height-.32;
    canopy=Math.max(canopy,top+.13);
    const left=sign<0,hinge=point(edge,d),tip=point(lake||shared?edge:u+sign*.71,back);
    const a=left?hinge:tip,b=left?tip:hinge;
    const dx=(b[0]-a[0])*v,dz=(b[1]-a[1])*v,len=Math.hypot(dx,dz);
    const t=(left?1:47)/512,T=(left?49:95)/512;
    const h=left?y:Y,H=left?Y:y;
    const l=v>0?.76:.973,L=v>0?.973:.76;
    B.quad(at(a,v>0?h:top),at(b,v>0?H:top),at(b,v>0?top:H),at(a,v>0?top:h),
      [-dz/len,0,dx/len],[[t,l],[T,l],[T,L],[t,L]],wall,id,v>0?[.56,.56,1,1]:[1,1,.56,.56]);
    walls?.push([...hinge,...tip]);
    if(!lake&&canopyLamps&&(id&(left?1:2)))canopyLamps.push({
      x:hinge[0],z:hinge[1]-v*.14,h:y-ground(...hinge)+(top-y)*.8});
  }
  // The western house supplies the single tiled pier between two
  // mirrored doors. A row end keeps only its own 21 cm return.
  if(!shared&&s.width<7&&(u>0||s.first)){
    const pair=u>0&&!s.last,x=u>0?a:-a;
    const l=point(x-(u>0?.21:0),d),r=point(x+(pair||u<0?.21:0),d);
    const y=ground(...point(x,d))-.16;
    let h=canopy;
    if(pair){
      const next=entries[s.index+1],edge=next.centre-half;
      const floor=Math.max(next.surface(edge,d),next.surface(edge,back));
      h=Math.max(h,floor+(terraceGarden(next.s)==='open'?1.54:2.13));
    }
    B.quad(at(l,y),at(r,y),at(r,h),at(l,h),n,
      [[98/512,.756],[108/512,.756],[108/512,.995],[98/512,.995]],wall,0,[.57,.57,1,1]);
    walls?.push([...l,...r]);
  }
  const style=lake?'glass':screen?'blocks':shared||open||s.seed%3===1?'rail':'blocks';
  const fenceHeight=screen?2.21:height-.32;
  for(const sign of [-1,1]){
    // The photographed A corners carry their own low walls.
    if(sign===-Math.sign(u)&&kind==='aqu'&&[399,585,586].includes(s.index))continue;
    const far=point(sign*a,d),near=sign<0?start:end;
    if(Math.abs(near[0]-far[0])>.36)panel(near,far,n,style,fenceHeight,undefined,screen?[1.27,1.29,1.34]:wall);
    if(sign<0?s.first:s.last)
      panel(far,point(sign*a,lake?4.05:11.4),[sign,0,0],lake?'glass':open?'rail':'blocks',fenceHeight);
    if(lake){
      const q=hujingCover(s,sign);
      if(q.width)deck(q.u,q.v,q.width,q.depth,coverColours[q.kind]);
    }
  }
  // Short clay awnings alternate with converted open doorways.
  if(!lake&&!open&&s.seed%6===0&&!(shared&&streetRelief(s))){
    const p=(a,z,h)=>at(point(a,d+z),canopy+h);
    R.quad(p(u-half,-.32,.074),p(u+half,-.32,.074),p(u+half,.33,-.077),p(u-half,.33,-.077),
      [0,.974,v*.226],[[0,.5],[1,.5],[1,0],[0,0]],lin('#bb7050'));
  }
  if(shared){
    const survey=terraceSurvey(s);
    if(survey)for(const sign of [-1,1]){
      const tint=sign<0?survey.west:survey.east;
      if(tint.startsWith('#'))deck(sign*a*.57,5.7,a*.77,8.64,tint);
    }
  }
}

// 湖景居 has two handed flats sharing a stair. A short cheek carrying
// condensers steps in from the blind tiled end. See hujing-block.js and
// docs/hujing-evidence.md. Keep one quad per edge of the 28-point plan.
export function hujingWall(s,t,i,bottom){
  // Both sides step from 0 to 13 in hujing-site.js. The service court
  // runs along the single remaining edge, facing the opposite stair row.
  const edge=i===27?27:Math.min(i,26-i);
  // Use the rectangular casements, utility shelves, loggias and entrance
  // from the existing tower sheet. The very narrow jambs stay plain.
  // 8 and 10 run back towards the wall. The broad projecting front
  // and recessed inner bay are the two edges parallel to the street.
  const type=edge===5?4:edge===2||edge===27?5:edge===9||edge===11?9:edge===13?2:0;
  if(!type){
    // The roof sheet has 8 horizontal courses and 16 ribs. Turn it a
    // quarter turn on the blank end panel for 100 × 50 mm tile joints.
    if(edge===0){
      const h=(t.top-bottom)/.8;
      return {uv:[[0,0],[0,5],[h,5],[h,0]]};
    }
    return;
  }
  // Mirror the utility window and shelf as a pair. The condenser is
  // nearest the corner bedroom on both free ends of the terrace.
  const [u,U]=edge===2?(i===2?[.09,.92]:[.92,.09]):[0,edge===27?8:1];
  const id=(wallSeed(s.seed,i)&65520)+type;
  const v=(bottom-t.lo)*4/(t.top-t.lo);
  return {id,uv:[[u,v],[U,v],[U,4],[u,4]]};
}
