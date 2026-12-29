// Eastern ends of 蝶舞七街 through 十街. Reuse the same stairs, motifs
// and massing as the detailed streets. See docs/diewu-corners.md.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {diewuSite} from './diewu-site.js';
import {planDiewuDoors,diewuDoors} from './diewu-doors.js';
import {southTenth,southernHomes,tenthDeck,eighthStreetHomes,eighthHomes,ninthHomes,middleHomes,middleCourt,fittedCourt,walkupDeck} from './diewu-south.js';
import {westTenth} from './diewu-west.js';
import {tenthRow} from './diewu-ten.js';
import {walkupPlan,walkupTrim,balconyKey} from './diewu-elevation.js';
import {apartmentGlass} from './kangyi-walk.js';

// The ten entrances on the inner lane behind 蝶舞七街 include 1051,
// already in the corner set. Keep the other nine on the same planner.
const inner=[1037,1038,1039,1040,1041,1047,1048,1049,1050];
const north=[1101,1102,1103,1104];
const west=[1079,1080,1105,1106];
const courts=[...middleHomes,...ninthHomes,...eighthHomes,...eighthStreetHomes];
const mouths=[...courts,...southernHomes,...west,1101,1103,1104,...inner,1051,1102];
let blocked=()=>false;
export const atDiewuDoor=t=>blocked(t);

export function compactDiewu(W,tops){
  blocked=()=>false;
  const {D,pts,ground,inside,roadGap}=W;
  if(!D.estate?.[0]||W.roads[485]?.n!=='蝶舞八街')return;
  const estate=pts(D.estate[0]),zone=pts(D.zones?.[7]?.[3]??[]);
  const outlines=new Map();
  for(const t of tops)if(t.p.some(([x,z])=>x> -485&&x< -125&&z>65&&z<455))
    outlines.set(t.p.join(),{p:t.p,lo:t.lo,t});
  for(const bi of mouths){
    const b=D.buildings[bi],diewu=diewuSite(b);
    if(!diewu)continue;
    const p=pts(b[4]);
    if(inner.includes(bi)&&(diewu.roadIndex!==486||!p.every(([x,z])=>inside(zone,x,z))))continue;
    if(north.includes(bi)&&(diewu.roadIndex!==481||tenthRow(p[11],p[12])!==bi||
      !p.every(([x,z])=>inside(zone,x,z))))continue;
    if(west.includes(bi)&&(diewu.roadIndex!==481||!p.every(([x,z])=>inside(zone,x,z))||
      !p.some((a,i)=>westTenth(a,p[(i+1)%p.length])===bi)))continue;
    if(southernHomes.includes(bi)&&(diewu.roadIndex!==481||southTenth(p)!==bi||
      !p.every(([x,z])=>inside(zone,x,z))))continue;
    if(courts.includes(bi)&&(fittedCourt(diewu.roadIndex,p)!==bi||
      !p.every(([x,z])=>inside(zone,x,z))))continue;
    const o=outlines.get(p.join())||outlines.get(p.reverse().join());
    if(!o||o.t.st!==1||o.t.floors!==6||Math.abs(o.t.top-o.lo-19.6)>.02)continue;
    if(p.every(([x,z])=>inside(estate,x,z)))Object.assign(o,{diewu,bi});
  }
  const nearby=[...outlines.values()];
  blocked=planDiewuDoors(nearby,{ground,roadGap,items:D.items});
  for(const {p,t,bi,walkup,diewu} of nearby){
    if(!walkup)continue;
    W.tops.push({p});
    for(const [i,a] of p.entries())W.walls.push([...a,...p[(i+1)%p.length]]);
    compactWalkup(W,t,bi,walkupPlan(p,diewu,walkup));
    if(diewu.roadIndex===486||north.includes(bi)||west.includes(bi)||southernHomes.includes(bi)||courts.includes(bi))rails(W,p,walkup);
  }
  diewuDoors(nearby,W);
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const iron=[.025,.032,.03];
const panes=[[.13,.23,.2],[.22,.31,.29],[.093,.154,.16]];

export function compactWalkup(W,{p,lo,top:lip},bi,plans,parapet){
  const {buf,lin,ground}=W,[cx,cz]=p[0],top=lip-1,Q=buf('plain',cx,cz);
  const tenth=north.includes(bi)||west.includes(bi)||southernHomes.includes(bi)||courts.includes(bi),detailed=!!parapet||inner.includes(bi)||bi===1051||tenth;
  const trim=lin('#f8f6ee'),tint=lin('#eae7df'),sill=lin('#b8b1a5');
  const start=Q.nv,roof=lin('#bcb8ad');
  if(parapet)parapet({p,hi:lo,top,par:1,trim,tint,Q,buf,cx,cz,bi,rng:W.rng,elevations:plans});
  else if(courts.includes(bi))walkupDeck(p,Q,lip,bi);
  else if(!tenthDeck(bi,p,Q,lip)){
    for(const [x,z] of p)Q.v(x,lip,z,0,1,0,x*.25,z*.25,...roof);
    for(const [a,b,c] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))Q.tri(start+a,start+b,start+c);
  }
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    const P=(u,y,d=0)=>[a[0]+dx*u-dz*d,y,a[1]+dz*u+dx*d];
    const face=(M,l,r,y,Y,d,c,D=d,id,shade)=>{
      const span=Math.hypot(r-l,D-d),s=(d-D)/span,t=(r-l)/span;
      const w=span/(M===Q?3:1.2),h=M===Q?(Y-y)/3:1;
      M.quad(P(l,y,d),P(r,y,D),P(r,Y,D),P(l,Y,d),[dx*s-dz*t,0,dz*s+dx*t],
        [[0,0],[w,0],[w,h],[0,h]],c,id,shade);
    };
    const low=Math.min(ground(...a),ground(...b),ground((a[0]+b[0])/2,(a[1]+b[1])/2))-.42;
    face(Q,0,L,low,lo,0,sill);
    face(Q,0,L,lo,lip,0,tint,0,undefined,[.59,.59,1,1]);
    const plan=plans[i],width=L/plan.cells.length;
    walkupTrim(plan,{a,b,hi:lo,top,par:1,trim,tint,Q,buf,cx,cz,bi});
    for(const [j,kind] of plan.cells.entries()){
      if(kind==='solid')continue;
      const stair=kind==='stair',balcony=kind==='balcony',bay=kind==='bay';
      const mid=(j+.5)*width,half=stair?.79:width*.35;
      const out=plan.west||plan.south?(j===1||j===4?.84:.736):.43;
      const ends=bay?[[-half,.03],[-half+.49,out],[half-.49,out],[half,.03]]:[[-half,.02],[half,.02]];
      for(let k=1;k<ends.length;k++){
        const [u,d]=ends[k-1],[v,D]=ends[k],l=mid+u,r=mid+v;
        if(bay)face(Q,l,r,lo,top,d,trim,D);
        for(let f=stair?1:0;f<6;f++){
          const y=lo+3.1*f,id=wallSeed(bi,i,64*f+j);
          const bottom=y+(stair?.37:balcony?.26:.66),head=y+(stair?1.87:2.54);
          face(buf(stair?'foyer':apartmentGlass(W,id),cx,cz),l,r,bottom,head,d+.019,
            panes[id%3],D+.019,id,[.65,.72,1,.88]);
          if(d!==D)continue;
          if(detailed&&!stair&&!balcony&&W.fits){
            // Close-only stone surrounds, iron cages and exposed condensers.
            const fit=(type,h,w,H,col)=>W.fits.push([type,...P(mid,h,d+.024),Math.atan2(-dz,dx),w,H,col]);
            fit(0,(bottom+head)/2,r-l,head-bottom,[.846,.835,.786]);
            if(id%7===0)fit(id%3?1:2,(bottom+head)/2,r-l,head-bottom,[.71,.71,.69]);
            if(f&&((plan.basin&&bay)||id%5===0))fit(3,y+.268,1,.84,[.861,.861,.824]);
          }
          face(Q,mid-.028,mid+.028,bottom,head,d+.036,sill);
          face(Q,l,r,head-.36,head-.31,d+.041,sill);
          face(Q,l,r,bottom-.09,bottom,d+.067,trim);
        }
      }
      if(bay)Q.quad(...ends.map(([s,d])=>P(mid+s,top,d)),[0,1,0],uv,trim);
      if(!balcony)continue;
      // Three facets read as a curved edge even obliquely down the street.
      const rail=buf('walkupIron',cx,cz);
      if(detailed){
        curvedRail(Q,rail,P,mid,width,lo,trim,sill,plan.southern===12||tenth&&(plan.west||plan.south||i===11));
        continue;
      }
      for(let f=1;f<6;f++)for(let k=0;k<3;k++){
        const y=lo+f*3.1,l=mid+width*(k-1.5)*.31,r=l+width*.31;
        const d=k===0?.31:.86,D=k===2?.31:.86;
        face(Q,l,r,y-.1,y+.12,d,trim,D);
        Q.quad(P(l,y+.12),P(l,y+.12,d),P(r,y+.12,D),P(r,y+.12),[0,1,0],uv,trim);
        Q.quad(P(l,y-.1),P(r,y-.1),P(r,y-.1,D),P(l,y-.1,d),[0,-1,0],uv,sill);
        face(rail,l,r,y+.12,y+1.09,d-.042,iron,D-.042);
      }
    }
  }
}

// Baidu shows a closed double gate here. Fold both leaves back against
// the railings so the mapped connection remains usable by the rider.
function gardenRail(W,x,from,to,gate){
  const {ground,box,buf,walls}=W,steps=Math.ceil(Math.abs(to-from)/3.55);
  const at=i=>from+(to-from)*i/steps;
  const panel=(a,b,y,Y,offset,h,material='rail')=>{
    const n=Math.abs(b-a)/1.46;
    buf(material,x,a).quad([x+offset,y,a],[x+offset,Y,b],[x+offset,Y+h,b],[x+offset,y+h,a],
      [Math.sign(a-b),0,0],[[0,0],[n,0],[n,1],[0,1]],iron);
  };
  const cap='#e9e5d7';
  for(let i=0;i<=steps;i++){
    const z=at(i),y=ground(x,z),entry=gate&&i===0;
    const h=entry?2.02:1.73,w=entry?.53:.33;
    box('plain',x,y-.15,z,w,h+.15,w,'#d1cbbd');
    box('plain',x,y-.07,z,w+.07,.33,w+.07,'#ac9f8e');
    box('plain',x,y+h-.085,z,w+.06,.09,w+.06,cap);
    box('plain',x,y+h+.005,z,w+.15,.095,w+.15,cap);
    if(entry){
      box('metal',x+w/2,y+1.13,z,.065,.23,.14,'#2c3131');
      box('white',x+w/2+.036,y+1.23,z,.016,.06,.088,'#acb1a6');
      const a=z+.25*Math.sign(to-from),b=z+3.08*Math.sign(to-from);
      const j=ground(x,b)+.19;
      panel(a,b,y+.19,j,.19,1.59,'walkupIron');
      for(const [d,H] of [[a,y+.19],[b,j]])box('metal',x+.19,H,d,.062,1.66,.069,'#222823');
    }
    if(!i)continue;
    const a=at(i-1),Y=ground(x,a),base=Math.min(y,Y)-.14;
    box('plain',x,base,(a+z)/2,.23,Math.min(y,Y)-base+.34,Math.abs(a-z),'#b5ad9f');
    panel(a,z,Math.min(y,Y)+.31,Math.min(y,Y)+.31,0,1.27);
  }
  walls.push([x,from,x,to]);
}

function benches({box,buf,ground,solid}){
  // A short paved recess in front of the clipped hedge. Stop before
  // the verge parking so its existing surface stays visible.
  const pad=buf('pave',-164,229);
  const pt=(x,z)=>[x,ground(x,z)+.064,z];
  for(let i=0;i<10;i++){
    const a=220.25+i*1.6,b=a+1.6;
    const corners=[pt(-164.5,a),pt(-164.5,b),pt(-162.29,b),pt(-162.29,a)];
    pad.quad(...corners,[0,1,0],corners.map(([x,,z])=>[x*.6,z*.6]),[.73,.67,.57]);
    box('hedge',-165.08,ground(-165.08,a+.8)-.16,a+.8,.87,.97,1.6,'#749052');
  }
  solid(-165.08,228.25,.87,16);
  for(const z of [228.05,230.57]){
    const x=-163.93,y=ground(x,z)+.075,c='#387a72';
    for(const d of [-.82,.82]){
      for(const u of [-.17,.17])box('metal',x+u,y-.19,z+d,.051,.59,.05,c);
      box('metal',x-.2,y+.36,z+d,.046,.44,.05,c);
    }
    for(let i=0;i<4;i++)box('metal',x-.15+.11*i,y+.39,z,.097,.055,2.12,c);
    for(let j=0;j<2;j++)box('metal',x-.185,y+.57+j*.12,z,.056,.104,2.12,c);
    solid(x,z,.46,2.12);
  }
}

function clearBox({buf,ground,lin}){
  const paint=buf('white',-160,314),gold=lin('#c69936');
  const mark=(a,b,c,d)=>{
    const h=.053/Math.hypot(c-a,d-b),u=(d-b)*h,v=(a-c)*h;
    const p=(x,z)=>[x,ground(x,z)+.146,z];
    paint.quad(p(a+u,b+v),p(a-u,b-v),p(c-u,d-v),p(c+u,d+v),[0,1,0],uv,gold);
  };
  const l=-161.51,r=-159.05,t=312.82,b=315.51;
  mark(l,t,r,t);mark(l,b,r,b);mark(l,t,l,b);mark(r,t,r,b);
  mark(l,t,r,b);mark(l,b,r,t);
}

export function diewuCorners(W,compact=false){
  // A parked car on the far side of the verge suppresses this entire
  // panel in the generic full-detail fence. Use the same line as compact.
  if(!compact)for(const t of W.tops)if(t.walkup&&t.diewu?.roadIndex===481&&
      t.p.length>12&&tenthRow(t.p[11],t.p[12])===1101)rails(W,t.p,t.walkup,11);
  if(W.D?.ninthVerge&&middleCourt(W.pts(W.D.buildings[1092][4]))===1092){
    // The generic full fence skips whole panels when a car is nearby.
    // Both modes can use the exact line behind the fitted parking pads.
    if(!compact)for(const t of W.tops)if(t.walkup&&t.diewu&&fittedCourt(t.diewu.roadIndex,t.p))
      rails(W,t.p,t.walkup);
    gardenRail(W,-171.61,209.68,190.6,false);
    for(const [x,z,a] of [[-173.29,190.6,-1],[-173.41,209.68,1]]){
      const end=-171.61,m=(x+end)/2,y=W.ground(m,z);
      W.box('plain',m,y-.22,z,end-x,.54,.172,'#b5ad9f');
      const p=[x,y+.29,z],q=[end,y+.29,z];
      W.buf('walkupIron',m,z).quad(...(a>0?[p,q]:[q,p]),
        ...[a>0?q:p,a>0?p:q].map(([X,,Z])=>[X,y+1.56,Z]),[0,0,a],uv,iron);
      W.walls.push([x,z,end,z]);
    }
    for(let i=0;i<23;i++){
      const z=187.1+i,x=-170.72-.16*Math.sin(.28*z),h=i<6?.706:.414;
      const y=W.ground(x,z);
      W.box('hedge',x,y-.14,z,1.15,h+.14,1.005,i<6?'#89335b':i%3?'#578047':'#657e47');
      if(i<6)for(let j=0;j<4;j++){
        const d=(j-1.5)*.247;
        W.box('hedge',x+.11+.26*Math.sin(j*2+i),y+h-.17,z+d,.69,.21+.12*Math.sin(j+i)**2,.33,
          j%2?'#bf416d':'#903458',.12*Math.cos(j+i));
      }
    }
    W.solid(-170.72,198.1,1.15,23);
  }
  if(W.D?.ninthJunction&&fittedCourt(483,W.pts(W.D.buildings[1073][4]))===1073){
    gardenRail(W,-171.69,253.81,235.08,false);
    // A second dark guard returns along the shallow lower terrace.
    const x=-172.79,lo=248.05,hi=250.65,y=W.ground(x,(lo+hi)/2);
    W.box('plain',x,y-.23,(lo+hi)/2,.33,1.33,hi-lo,'#d1ccbc');
    W.box('plain',x,y+1.1,(lo+hi)/2,.432,.118,hi-lo+.11,'#dedbd2');
    W.buf('walkupIron',x,lo).quad([x,y+1.19,hi],[x,y+1.19,lo],[x,y+2.24,lo],[x,y+2.24,hi],
      [1,0,0],[[0,0],[2,0],[2,1],[0,1]],iron);
    W.walls.push([x,lo,x,hi]);
    for(let i=0;i<23;i++){
      if(i===15||i===16)continue; // retain the tree at Z 251.1
      const z=235.5+i,X=-170.79+Math.sin(z*.5)*.16;
      W.box('hedge',X,W.ground(X,z)-.108,z,1.052,i<18?.456:.552,1.01,i<18?'#64854e':'#9d355f');
    }
    W.solid(-170.79,242.5,1.052,15);
    W.solid(-170.79,255,1.052,6);
  }
  if(W.roads[485]?.n==='蝶舞八街'&&W.roads[485].p.at(-1)[0]===-152.5){
    gardenRail(W,-162.63,310.91,297.1,true);
    gardenRail(W,-162.63,317.49,331.3,true);
    clearBox(W);
  }
  if(W.roads[483]?.n==='蝶舞九街'&&W.roads[483].p.at(-1)[0]===-174.9){
    gardenRail(W,-165.93,219.6,236.9,false);
    benches(W);
  }
}

// Paired scalloped balconies with closed undersides, short returns
// and an inset black guard. No extra material or atlas in compact.
function curvedRail(Q,M,P,mid,w,lo,trim,shade,key){
  const panel=(B,a,b,y,h,c)=>{
    const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);
    const raise=(p,v)=>[p[0],v,p[2]];
    B.quad(raise(a,y),raise(b,y),raise(b,h),raise(a,h),[-z/l,0,x/l],
      [[0,0],[l,0],[l,1],[0,1]],c);
  };
  // Each curved slab is convex. Share the six edge vertices and
  // two rear corners on each plane, without flattening the profile.
  const d=[.427,.93,1.153,1.153,.93,.427];
  const edge=i=>mid+w*.482*(i*.4-1);
  function deck(y,n,c){
    const k=Q.nv;
    const at=(i,t)=>Q.v(...P(edge(i),y,t),0,n,0,i*.2,t/1.153,...c);
    at(0,0);
    for(let i=0;i<6;i++)at(i,d[i]);
    at(5,0);
    for(let i=1;i<=6;i++)Q.tri(k,k+i+(n<0?1:0),k+i+(n<0?0:1));
  }
  for(let f=1;f<6;f++){
    const y=lo+f*3.1,h=y+.064;
    deck(h,1,trim);
    deck(y-.201,-1,shade);
    for(let i=0;i<5;i++){
      const u=edge(i),v=edge(i+1);
      const a=P(u,y,d[i]),b=P(v,y,d[i+1]);
      panel(Q,a,b,y-.201,h,trim);
      if(key){
        const du=b[0]-a[0],dv=b[2]-a[2],l=Math.hypot(du,dv);
        balconyKey(Q,[a[0],a[2]],[b[0],b[2]],y-.161,[-dv/l,0,du/l],trim,i===2);
      }
      panel(M,P(u,y,d[i]-.04),P(v,y,d[i+1]-.04),h,h+1.021,iron);
    }
    for(const sign of [-1,1]){
      const u=mid+sign*w*.482;
      panel(Q,P(u,h,sign<0?0:.427),P(u,h,sign<0?.427:0),y-.201,h,trim);
      panel(M,P(u,h,sign<0?0:.387),P(u,h,sign<0?.387:0),h,h+1.021,iron);
    }
  }
}

// Match the full renderer's garden line at 1.70 m from the wall.
// End the plinth either side of the approach to each stair.
function rails({ground,box,buf,walls},p,gate,only){
  for(const [i,a] of p.entries()){
    if(only!=null&&i!==only)continue;
    const b=p[(i+1)%p.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(L<6||Math.abs(a[1]-b[1])>.45)continue;
    const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,angle=Math.atan2(-dz,dx);
    const pt=u=>[a[0]+dx*u-dz*1.7,a[1]+dz*u+dx*1.7];
    const center=(gate.bay+.5)*gate.width;
    const segments=gate.edge===i?[[0,center-1.67],[center+1.67,L]]:[[0,L]];
    // Stop the last pier a little short at both corners of lane 498.
    if(p[0][0]===-430&&middleCourt(p)===1084){
      if(a[0]<-452)segments[0][0]+=.68;
      if(b[0]<-452)segments.at(-1)[1]-=.68;
    }
    for(const [l,r] of segments){
      const postGarden=i===11&&tenthRow(a,b)===1101;
      const count=Math.ceil((r-l)/(postGarden?5:3.61));
      if(r-l<1.75)continue;
      walls.push([...pt(l),...pt(r)]);
      for(let j=0;j<=count;j++){
        const u=l+j*(r-l)/count,[x,z]=pt(u),g=ground(x,z);
        const high=gate.edge===i&&(j===0&&l>1||j===count&&r<L-1),h=high?2.032:1.63,w=high?.432:.343;
        box('plain',x,g-.24,z,w,h+.24,w,'#e5dfcf',angle);
        box('plain',x,g+h,z,w+.119,.118,w+.119,'#d1cabb',angle);
        if(!j)continue;
        const v=u-(r-l)/count,[X,Z]=pt(v),G=ground(X,Z),bottom=Math.min(g,G)-.258;
        box('plain',(x+X)/2,bottom,(z+Z)/2,u-v,(g+G)*.5-bottom+.32,.192,'#c6bcab',angle);
        if(postGarden&&j===1){
          // Frosted panel on the house side, behind the low ironwork.
          box('plain',(x+X)/2+.14*dz,(g+G)/2+.296,(z+Z)/2-.14*dx,u-v-.29,1.013,.033,'#b9c3b9',angle);
        }
        buf('walkupIron',x,z).quad([X,G+.274,Z],[x,g+.274,z],[x,g+1.52,z],[X,G+1.52,Z],
          [-dz,0,dx],[[0,0],[u-v,0],[u-v,1],[0,1]],iron);
      }
    }
  }
}

// Shorter feather palms before the corner windows, taller trunks to
// either side of the cut stone screens. Keep 85 and its parking clear.
export function diewuPalms(D){
  if(!D.diewuBays||D.roads[486]?.[5]?.join()!=='-4547,3596,-1740,3580'||
    ![1037,1048].every(i=>diewuSite(D.buildings[i])?.roadIndex===486))return [];
  return [[-331.28,386.03,.95],[-326.04,385.67,.82],[-320.78,381.63,1.04],
    [-317.61,379.02,1.15],[-302.17,382.71,1.11],[-299.43,384.97,1.06],
    [-295.59,386.83,.92]].map(([x,z,s])=>({k:1,x,z,s}));
}
