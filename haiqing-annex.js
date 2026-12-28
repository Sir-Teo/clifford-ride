// White two-storey infill to the west of 457. The raised flower boxes,
// open windows and vent grilles are visible in the May 2017 photographs.
import {west,east,north,south,midX,midZ,annexBase,annexRoof,annexRing,annexPath} from './haiqing-annex-plan.js';
import {hupanEnv} from './hupan-kit.js';
import {streetlamp} from './haiqing-channel.js';

const white='#f4f4ef',sill='#e4e5de',silver='#cfd4cb',glass='#294340',dark='#29332d';
const length=south-north,width=east-west;

function shell({box,buf,lin},y){
  const slab=(h,H,w,c,m='plain')=>box(m,midX,y+h,midZ,width+2*w,H-h,length+2*w,c);
  slab(-1.38,-.36,0,'#d0cbc0');
  slab(-.36,6.211,0,white);
  slab(6.16,6.27,.132,white);
  slab(6.262,6.419,.041,'#d9d8cf');
  slab(6.407,6.514,.251,'#bebcb2');
  slab(6.51,6.625,.264,white);
  slab(6.623,6.681,.3,'#c6b7a7');
  // The aerial resolves the open roof deck inside the red tile hip.
  slab(6.679,6.759,-.38,'#9c998e','pave');
  const point=(i,d,h)=>{
    const [x,z]=annexRing[i%4];
    return [x+Math.sign(x-midX)*d,y+h,z+Math.sign(z-midZ)*d];
  };
  const profile=[[.302,6.675],[-.398,7.114,[1.13,.88,.83],'tile'],[-.449,7.143,'#d08c79'],[-.505,7.143,'#b86d58'],[-.505,6.754,'#928677']];
  for(let i=0;i<4;i++){
    for(let j=1;j<profile.length;j++){
      const [d,h]=profile[j-1],[D,H,c,m='plain']=profile[j];
      const p=[point(i,d,h),point(i+1,d,h),point(i+1,D,H),point(i,D,H)];
      const u=i%2?0:2,run=Math.hypot(D-d,H-h);
      const normal=[0,(d-D)/run,0];
      normal[2-u]=Math.sign(p[0][2-u]-(i%2?midZ:midX))*(H-h)/run;
      buf(m,midX,midZ).quad(...p,normal,p.map((q,k)=>[q[u]/2.25,k<=1?0:run/1.66]),m==='tile'?c:lin(c));
    }
  }
}

function windows({quad,block}){
  const panel=(u,h,v,w,H,c,m='plain')=>quad(m,[[u-w/2,h,v],[u+w/2,h,v],[u+w/2,h+H,v],[u-w/2,h+H,v]],c);
  const pane=(u,y,w,h,vent=false)=>{
    block(u,y,.033,w,.022+h,.053,silver,'metal');
    panel(u,y+.042,.067,w-.074,h-.062,glass,'foyer');
    if(vent)block(u,y+h*.53,.087,w,.048,.063,sill,'metal');
  };
  // The upper pairs swing out on side hinges. Each sash has its own
  // glass and four frame members so the open edges read in profile.
  const sash=(u,y,side,t)=>{
    const p=(d,h)=>[u+side*d*Math.cos(t),y+h,.095+d*Math.sin(t)];
    const f=(l,r,b,h,c,m)=>{
      const q=[p(l,b),p(r,b),p(r,h),p(l,h)];
      if(m==='metal')for(const point of q)point[2]+=.006;
      quad(m,side===1?q:q.reverse(),c);
    };
    f(0,.863,0,.894,'#385154','foyer');
    f(0,.863,.836,.894,sill,'metal');f(0,.863,0,.052,sill,'metal');
    f(0,.044,.05,.84,sill,'metal');f(.819,.863,.05,.84,sill,'metal');
  };
  function upper(u,i){
    pane(u,3.951,1.914,1.974);
    block(u,3.945,.083,.048,1.991,.041,sill,'metal');
    for(const k of [-1,1]){
      if((i+k)%3!==0)sash(u-k*.891,4.991,k,.225+((i+k+7)%3)*.24);
    }
    for(const y of [4.014,4.881])block(u,y,.184,1.928,.056,.054,white,'metal');
    for(let j=0;j<13;j++)block(u+(j-6)*.156,4.061,.181,.034,.824,.032,white,'metal');
  }
  const blocks=u=>{
    // Paired 3 x 9 arrays of textured glass bricks.
    panel(u,3.921,.033,.681,2.048,sill);
    for(let i=0;i<3;i++)for(let j=0;j<9;j++)
      panel(u+(i-1)*.221,3.943+j*.224,.044,.202,.207,['#85938d','#a4aca4','#929d97'][(i+2*j)%3],'metal');
  };
  function fan(u,y){
    block(u,y,.091,.274,.291,.04,'#b7b6a7','metal');
    panel(u,y+.026,.114,.22,.233,'#626b61');
    for(let j=0;j<4;j++){
      const a=Math.PI*j/2;
      const p=(t,r)=>[u+Math.cos(a+t)*r,y+.145+Math.sin(a+t)*r,.119];
      quad('plain',[p(0,.018),p(.06,.101),p(.71,.095),p(1.24,.022)],'#d9d6c7');
    }
  }
  return {panel,pane,upper,blocks,fan};
}

function frontage(env,base,side){
  const local=hupanEnv(env,{x:side>0?east:west,z:midZ,fx:side,fz:0,base});
  const {block,quad}=local,{panel,pane,upper,blocks,fan}=windows(local);
  for(const k of [-1,1]){
    const end=k*7.77;
    block(end,-1.112,.061,.528,7.278,.131,white);
    for(const y of [2.36,5.578])panel(end,y,.133,.291,.225,dark);
    block(2.552*k,-.551,.022,1.567,6.75,.063,white);
  }
  for(const [i,u] of [-4.41,-1.049,1.049,4.41].entries()){
    upper(u,i);
    for(const k of [-1,1]){
      const x=u+k*.598;
      pane(x,.524,.706,2.113,true);
      if(k===(i%2?-1:1))fan(x,2.167);
    }
  }
  for(const k of [-1,1]){
    blocks(6.423+.562*k);
    for(const y of [2.043,5.239]){
      const u=-6.432+.55*k;
      pane(u,y,.704,.667);
      if(k<0){
        const q=(x,h)=>[u+x,y+.643-h*.78,.086+h*.63];
        quad('foyer',[q(-.346,.619),q(.346,.619),q(.346,0),q(-.346,0)],'#647d73');
        block(u,y+.142,.484,.7,.032,.043,silver,'metal');
      }
    }
    pane(6.423+.562*k,2.043,.704,.667);
  }
}

function door(env,base,side){
  const z=side>0?south:north,local=hupanEnv(env,{x:midX,z,fx:0,fz:side,base});
  const {block}=local,{panel,pane,upper,blocks}=windows(local);
  const h=env.ground(midX,z)+.157-base;
  for(const k of [-1,1]){
    block(2.84*k,-1.074,.022,.363,7.25,.07,white);
    if(side>0)pane(1.883*k,2.026,.612,.667);
    else pane(1.883*k,.453,.612,2.233,true);
    if(k<0||side<0)blocks(1.94*k);
    else pane(1.94*k,5.212,.62,.672);
  }
  upper(0,2);
  const top=h+2.32;
  block(0,h,.072,1.814,2.342,.152,'#827f72','metal');
  for(const k of [-1,1]){
    panel(.431*k,h+.061,.159,.791,2.217,glass,'foyer');
    block(k*.09,h+.841,.216,.04,.504,.095,silver,'metal');
  }
  block(0,top,.489,2.43,.169,1.12,'#c9c8bd');
  block(0,top+.159,.49,2.48,.07,1.161,'#adae9f');
  block(0,top-.029,.612,.746,.04,.21,'#fff3dc','white');
  env.canopyLamps?.push({x:midX,z:z+side*.59,h:2.431});
}

function access({ground,buf,lin}){
  const surface=buf('pave',midX,midZ);
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  function strip(a,b,c,d){
    const q=[a,b,c,d];
    surface.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.94,z*.94]),lin('#cebcaa'));
    for(const [i,j] of [[0,1],[2,3]]){
      const l=q[i],r=q[j],dx=l[0]-r[0],dz=l[2]-r[2],n=Math.hypot(dx,dz);
      const foot=([x,y,z])=>[x,y-.26,z];
      surface.quad(foot(l),foot(r),r,l,[dz/n,0,-dx/n],[[0,0],[1,0],[1,1],[0,1]],lin('#aea393'));
    }
  }
  for(const z of [274.83,276.2]){
    const Z=z<276?276.2:north,l=midX-1.14,r=midX+1.14;
    strip(p(l,z,.161),p(l,Z,.161),p(r,Z,.161),p(r,z,.161));
  }
  for(let i=1;i<annexPath.length;i++){
    const [x,l,r]=annexPath[i-1],[X,L,R]=annexPath[i];
    const a=p(x,l,.152),b=p(x,r,.152),c=p(X,R,.152),d=p(X,L,.152);
    strip(b,c,d,a);
  }
}

function beds({box,cyl,ground,walls,rng}){
  const r=rng(1341),plants=[];
  for(const [x,z,w,h,l] of [[-801.56,277.12,1.061,.564,1.811],[-801.6,279.02,1.069,.901,1.969],
    [-801.55,280.94,1.06,.445,1.863],[-801.59,292.09,1.05,.433,1.947]]){
    const y=ground(x,z)+h;
    box('plain',x,y-h-.23,z,w,h+.23,l,white);
    box('plain',x,y-.059,z,w+.046,.072,l+.027,sill);
    box('hedge',x,y,z,w-.106,.437,l-.059,'#cbddac');
    walls.push([x+w*.5,z-l*.5,x+w*.5,z+l*.5]);
    for(let i=0;i<11;i++){
      cyl('white',x+(r()-.5)*.78,y+.414,z+(r()-.5)*1.74,.051+r()*.019,.067,i%3?'#bf3a51':'#de7381',5);
    }
  }
  for(let i=0;i<=18;i++){
    const z=277.32+i*.831;
    plants.push({x:-800.58+.085*Math.cos(i),z,k:2,s:.537+.172*r(),c:[1.05,1.36,.781]});
    if(i>=6&&i<=15)plants.push({x:-801.49,z,k:2,s:.663+.116*r(),c:[1.24,1.43,.883]});
  }
  return plants;
}

export function haiqingAnnex(env){
  if(!env.D.haiqingAnnex)return [];
  const base=annexBase(env.ground);
  shell(env,base);
  for(const side of [-1,1]){frontage(env,base,side);door(env,base,side)}
  access(env);
  streetlamp(env,-800.13,287.41);
  for(const [i,p] of annexRing.entries())env.walls.push([...p,...annexRing[(i+1)%4]]);
  env.tops.push(annexRoof(env.ground));
  return beds(env);
}
