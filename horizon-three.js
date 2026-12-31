// The south arcade beside the stone court. Keep the covered corner
// inside the mapped shell. See docs/horizon-three.md for the 2017 views.
import {wingElevation} from './horizon-seven.js';
import {threeFace,lower,upper} from './horizon-three-plan.js';
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const pale='#f5f5f2',cap='#e4e4de',ink='#404746',glass='#97bdb8';
const bay=[[4.815,0],[5.32,.75],[7.501,.75],[8.006,0]];
const pier=7.877,base=22.95,first=15.5;

// The sills and screens on the three lowest residential tiers are
// separate meshes. Only the repeated upper flats differ by profile.
export function threeWall(W,p,i,Y,top,compact){
  const {x,z,L,pt,panel,flat,window,plain,normal}=wingElevation(W,p,i,Y);
  const end=p[(i+1)%p.length],sill=Math.min(W.ground(x,z),W.ground(...end))-Y-.66;
  const high=top-Y,crown=high-7.6;
  panel(0,L,i===10?5.49:sill,high,0,pale);
  if(i===10)panel(pier,L,sill,5.49,0,pale);
  panel(0,L,crown,high-1.4,.023,'#ffffff',W.buf('solarium',x,z),.023,Math.round(L/3.4));
  if(compact){
    const room=(a,b,d=.035,D=d,code=13)=>{
      const l=pt(a,first,d),r=pt(b,first,D);
      W.buf('compactTower',x,z).quad(l,r,pt(b,crown,D),pt(a,crown,d),normal(l,r),
        [[.23,5],[.77,5],[.77,15],[.23,15]],[1.77,1.88,1.97],i*240+code);
    };
    if(i===10){
      for(let j=0;j<3;j++)room(bay[j][0],bay[j+1][0],bay[j][1]+.026,bay[j+1][1]+.026,11);
      room(8.218,L-.124);
    }else if(i===11){
      room(.099,1.782);
      room(3.384,L-.067);
      panel(2.102,3.294,first,crown,.193,'#bcbfb8');
    }else room(1.967,2.382);
    return;
  }
  for(const [y,d]of [[crown,.363],[high-.777,.589]]){
    panel(0,L,y,y+.186,d,cap);
    flat(0,L,y,d,0,'#a7a69f');
  }
  for(let j=5;j<15;j++){
    const h=j*3.1;
    const sash=(l,r)=>{
      panel(l,r,h+.741,h+2.291,.048,glass,window);
      panel(l-.051,r+.051,h+.662,h+.741,.116,cap);
    };
    if(i===10){
      for(let k=0;k<3;k++){
        const [l,d]=bay[k],[r,D]=bay[k+1];
        panel(l,r,h,h+.674,d,pale,plain,D);
        panel(l,r,h+.674,h+2.861,d,glass,window,D);
        panel(l,r,h+2.861,h+3.1,d,cap,plain,D);
      }
      panel(8.279,L-.073,h+.422,h+2.88,.041,'#718589',window,.041,2);
      panel(9.052,L-.073,h+.077,h+1.103,.46,cap);
      panel(2.02,3.461,h+.24,h+.38,.581,cap);
      if(j%4!==1)panel(2.213,3.278,h+.38,h+.986,.536,'#acaea6');
    }else if(i===11){
      sash(.214,1.737);
      sash(3.512,4.704);
      panel(2.096,3.397,h+.644,h+2.462,.377,'#96988c');
      panel(2.037,3.443,h+.586,h+.697,.419,cap);
    }else sash(2.014,2.355);
  }
}

// The pierced grille is on the back wall between two stone piers.
// Its tan square has overlapping diagonal lines and a central lozenge.
function arcade(W,p){
  const {box,V,beam,fits}=W;
  const {L,pt,panel,flat,window,plain,a,b}=wingElevation(W,p,10,base);
  const yaw=Math.atan2(-b,a);
  const block=(u,h,d,w,H,D,c,m='plain')=>box(m,...pt(u,h,d),w,H,D,c,yaw);
  panel(2.49,pier,-.14,5.49,-2.554,'#b7ad97');
  panel(pier,pier,-.14,5.49,-2.555,'#b7b09f',plain,0);
  flat(2.469,pier,5.49,0,-2.555,'#adaba1');
  flat(2.47,pier,-.022,-2.555,0,'#c8bdaa');
  panel(0,pier,-2.83,-.022,.013,'#c9b39a');
  panel(0,pier,-.13,-.016,.033,'#baab95');
  for(const u of [3.722,7.362]){
    block(u,-2.607,-.443,1.069,8.115,.962,'#f4eadd','shoreStone');
    block(u,5.336,-.422,1.134,.158,1.044,'#d8ccbc');
  }
  block(L/2,5.478,.002,L+.153,.784,.244,'#ecece7');
  block(L/2,6.189,.073,L+.192,.107,.338,'#aaa9a1');
  const x=5.697,y=2.037;
  block(x,y-.97,-2.468,1.547,1.907,.103,'#bcaa89');
  const q=(u,h)=>V(...pt(x+u,y+h,-2.383));
  const bar=(u,v,U,V)=>beam('metal',q(u,v),q(U,V),.033,.037,'#644933');
  for(const s of [-1,1]){
    bar(s*.729,-.922,s*.729,.922);
    bar(-.729,s*.922,.729,s*.922);
    bar(s*.729,-.922,-s*.13,.299);
    bar(s*.729,.922,-s*.13,-.299);
    bar(s*.383,0,0,.767);
    bar(s*.383,0,0,-.767);
    bar(s*.383,0,s*.729,0);
  }
  // In the narrow recess a pair of chairs sits by the glazed frame.
  panel(2.482,4.61,.08,4.841,-2.499,'#628581',window);
  for(const u of [2.672,3.57,4.545])block(u,.053,-2.427,.066,4.881,.061,ink);
  for(const h of [1.164,3.32,4.71])block(3.603,h,-2.427,1.913,.052,.075,ink);
  for(const u of [2.023,2.986]){
    block(u,.419,-1.44,.452,.067,.45,'#94713f');
    block(u,.595,-1.635,.456,.351,.064,'#b48f58');
    for(const t of [-1,1])for(const s of [-1,1])block(u+.188*t,-.031,-1.44+.188*s,.043,s<0?.679:.459,.045,'#967347');
  }
  // Two linked arcs close the outer gap alongside the stair.
  const rail=(u,y)=>{
    const [x,z]=upper.p(u,.018);
    return V(x,base+y,z);
  };
  for(const h of [.056,.844])beam('metal',rail(15.332,h),rail(17.514,h),.035,.04,'#694b32');
  for(const u of [15.332,16.423,17.514])beam('metal',rail(u,-.031),rail(u,.856),.03,.034,'#654b37');
  for(const u of [15.332,16.423])for(const t of [-1,1]){
    const arc=k=>rail(u+.1364*k,.451+t*.287*Math.sin(k*Math.PI/4));
    for(let k=0;k<8;k++)beam('metal',arc(k),arc(k+1),.018,.018,'#624739');
  }
  // Shelves and caged condensers in the otherwise plain white stack.
  for(let j=0;j<3;j++){
    const h=6.2+j*3.1;
    for(let k=0;k<3;k++){
      const [l,d]=bay[k],[r,D]=bay[k+1];
      panel(l,r,h,h+.674,d,pale,plain,D);
      panel(l,r,h+.674,h+2.861,d,glass,window,D);
      panel(l,r,h+2.861,h+3.1,d,cap,plain,D);
      panel(l,r,h+2.558,h+2.607,d+.021,ink,plain,D+.021);
    }
    for(const u of [5.322,6.443,7.493])block(u,h+.667,.76,.049,2.192,.053,ink);
    panel(8.279,L-.073,h+.431,h+2.91,.043,'#6e8586',window,.043,2);
    block(10.101,h+.102,.244,2.17,1.031,.53,cap);
    for(const [u,d]of [[2.721,.024],[9.861,.563]]){
      block(u,h+.22,d+.264,1.307,.137,.581,cap);
      fits.push([3,...pt(u,h+.784,d+.041),yaw,1,1,[.884,.881,.865]]);
    }
  }
  flat(5.312,7.504,6.198,.746,0,'#aaa9a2');
  panel(pier+.118,L-.184,1.228,4.511,.065,'#799292',window,.065,2);
  for(const u of [8.104,9.615,L-.242])block(u,1.211,.111,.059,3.339,.07,ink);
  block(9.597,3.887,.116,3.079,.049,.065,ink);
}

function endWall(W,p){
  for(const i of [11,0]){
    const {L,pt,panel,plain,window,n,a,b}=wingElevation(W,p,i,base);
    const block=(u,h,d,w,H,D,c)=>W.box('plain',...pt(u,h,d),w,H,D,c,Math.atan2(-b,a));
    const sash=(l,r,y)=>{
      panel(l-.048,r+.048,y-.034,y+1.617,.043,ink);
      panel(l,r,y,y+1.577,.065,glass,window);
      panel(l,r,y+1.22,y+1.263,.092,ink);
      if(r-l>1)panel((l+r)/2-.027,(l+r)/2+.027,y,y+1.576,.091,ink);
      block((l+r)/2,y-.096,.115,r-l+.134,.091,.248,cap);
    };
    const vent=(l,r,y,H,d)=>{
      panel(l,r,y,y+H,.079,'#333634');
      const count=Math.ceil(H/.122);
      for(let k=0;k<count;k++){
        const Y=y+.013+k*(H-.04)/count;
        plain.quad(pt(l,Y,d),pt(r,Y,d),pt(r,Y+.077,d-.052),pt(l,Y+.077,d-.052),
          [n[0]*.828,.56,n[2]*.828],uv,W.lin('#b8b7ad'));
      }
      for(const u of [l-.059,r+.059])block(u,y-.086,d*.5,.117,H+.172,d,cap);
      for(const h of [y-.082,y+H])block((l+r)/2,h,d*.5,r-l+.228,.083,d+.018,cap);
    };
    block(L*.5,5.739,.082,L+.061,.155,.203,cap);
    if(i===0){
      vent(.403,1.52,-2.269,1.533,.186);
      for(const h of [1.755,6.2,9.3,12.4])sash(2.014,2.355,h+.683);
      continue;
    }
    // No view beyond the dark reveal, so the collision edge is closed.
    const y=W.ground(...lower.p(lower.mid,lower.stop))+.095-base;
    block(lower.mid,y-.105,.051,1.803,2.317,.102,'#292d2a');
    panel(2.371,3.937,y-.021,y+2.101,.111,'#1a2021');
    block(lower.mid,y+2.189,.083,1.948,.092,.181,cap);
    W.walls.push([...lower.p(2.252,.12),...lower.p(4.052,.12)]);
    vent(.298,1.627,-1.898,1.416,.182);
    vent(4.281,4.724,-1.979,1.454,.163);
    for(const u of [1.817,1.952,2.075]){
      block(u,-2.869,.128,.083,18.175,.094,cap);
      for(let j=0;j<5;j++)block(u,.712+3.1*j,.13,.093,.067,.116,'#aca999');
    }
    for(const h of [0,3.1,6.2,9.3,12.4]){
      sash(.238,1.586,h+.645);
      vent(2.187,3.358,h+.549,1.745,.411);
      sash(3.559,4.68,h+.645);
    }
  }
}

function approach({ground,walls,box,buf},run){
  const {p,mid,half,end,lift,yaw,stop}=run;
  const plain=buf('plain',...p(mid,stop));
  const block=(u,y,d,w,h,L,c)=>{
    const [x,z]=p(u,d);
    box('plain',x,y,z,w,h,L,c,yaw);
  };
  const pt=(u,d,h)=>{
    const [x,z]=p(u,d);
    return [x,ground(x,z)+h,z];
  };
  function wall(a,b,c,d,tint){
    const x=b[0]-a[0],z=b[2]-a[2],L=Math.hypot(x,z);
    plain.quad(a,b,c,d,[z/L,0,-x/L],uv,tint);
  }
  const n=run===lower?32:6;
  const top=(k,j,H)=>{
    const u=mid+half*(k/2-1),d=stop+(end(u)-stop)*j/n;
    return pt(u,d,H??lift(u,d));
  };
  const row=j=>[0,1,2,3,4].map(k=>top(k,j));
  let prev=row(0);
  for(let j=0;j<n;j++){
    const next=row(j+1);
    for(let k=0;k<4;k++){
      const tone=.346+Math.sin(j*37+k*142)*.024;
      plain.quad(prev[k],next[k],next[k+1],prev[k+1],up,uv,[tone,tone-.037,tone-.078]);
    }
    wall(next[0],prev[0],top(0,j,-.108),top(0,j+1,-.108),[.302,.272,.231]);
    wall(prev[4],next[4],top(4,j+1,-.108),top(4,j,-.108),[.302,.272,.231]);
    prev=next;
  }
  if(run===upper){
    const count=6,start=ground(...p(mid,stop))+.191,pitch=stop/count;
    const l=mid-half,r=mid+half,stone=[.418,.332,.22],dark=[.08,.072,.062];
    const at=(u,d,y)=>{const [x,z]=p(u,d);return [x,y,z]};
    // The front view shows a grey lip and a vertical joint below it.
    // Only the exposed risers and two cheeks need faces below the treads.
    let last=start-.531;
    for(let j=0;j<count;j++){
      const h=start+(base-.031-start)*(j+1)/count,d=stop*(count-j)/count;
      const back=j===count-1?-.04:d-pitch,H=h-.027;
      block(mid,H,(d+back)/2,half*2+.022,.027,d-back,'#d1c0a7');
      wall(at(r,d,H),at(l,d,H),at(l,d,last),at(r,d,last),stone);
      for(const [u,a,b] of [[r,back,d],[l,d,back]])
        wall(at(u,a,H),at(u,b,H),at(u,b,start-.531),at(u,a,start-.531),stone);
      wall(at(r,d+.006,h),at(l,d+.006,h),at(l,d+.006,H-.017),at(r,d+.006,H-.017),dark);
      wall(at(mid+.008,d+.004,H),at(mid-.008,d+.004,H),
        at(mid-.008,d+.004,last),at(mid+.008,d+.004,last),dark);
      last=h;
    }
    walls.push([...p(mid-half,stop),...p(mid+half,stop)]);
    return;
  }
  // White retaining cheeks descend to meet the lawn at the street end.
  for(const s of [-1,1]){
    const u=mid+s*(half+.097),l=u-.098,r=u+.098;
    const q=(a,i,h=true)=>pt(a,.134+i*.722,h?.902-.048*i:-.259);
    const white=[.744,.711,.652];
    for(let i=0;i<14;i++){
      const j=i+1;
      plain.quad(q(l,i),q(l,j),q(r,j),q(r,i),up,uv,[.824,.802,.746]);
      wall(q(l,j),q(l,i),q(l,i,false),q(l,j,false),white);
      wall(q(r,i),q(r,j),q(r,j,false),q(r,i,false),white);
    }
    wall(q(r,14),q(l,14),q(l,14,false),q(r,14,false),white);
    walls.push([...p(u,.132),...p(u,10.242)]);
  }
}
function planting({ground,cyl,solid},plants){
  const leaf=[1.09,1.47,.673],lime=[3.45,2.72,.621];
  const shrub=(u,d,k,s,c)=>{
    const [x,z]=lower.p(u,d);
    plants.push({x,z,k,s,c,azimuth:d});
  };
  for(let j=0;j<12;j++)shrub(.589,4.156+j*.584,2,1.231,leaf);
  for(let j=0;j<17;j++){
    shrub(1.523,.925+j*.553,2,.947,leaf);
    shrub(4.578,.967+j*.544,2,.931,leaf);
  }
  for(let j=0;j<8;j++)shrub(1.489-j*.443,11.726,2,.73,lime);
  for(let j=0;j<9;j++)shrub(5.411+j*.45,12.987-j*.16,2,.674,lime);
  for(const [u,d,k,s]of [[.526,11.441,1,.578],[.213,10.723,1,.461],
    [5.651,11.856,1,.383],[6.657,6.923,0,.814],[.466,9.765,0,.347]])shrub(u,d,k,s);
  for(const [u,d]of [[1.678,10.942],[4.938,6.375]]){
    const [x,z]=lower.p(u,d),h=ground(x,z);
    solid(x,z,.142,.143);
    cyl('metal',x,h-.072,z,.076,.594,'#352e26',7);
    cyl('shoreLens',x,h+.523,z,.067,.14,'#f1ead8',7);
    cyl('metal',x,h+.657,z,.096,.093,'#36312a',7,.053);
  }
  const [x,z]=lower.p(.897,10.531),y=ground(x,z);
  solid(x,z,.144,.121);
  cyl('metal',x,y-.075,z,.061,.993,'#ab2822',7);
  cyl('metal',x,y+.85,z,.099,.091,'#bf3c29',7);
}
export function threeGarden(W,plants){
  const b=W.D.buildings[1149];
  if(b?.[3]!=='3座'||b[1]!==17)return;
  const p=W.pts(b[4]);
  if(!threeFace(p,10))return;
  arcade(W,p);
  endWall(W,p);
  approach(W,lower);
  approach(W,upper);
  planting(W,plants);
}
