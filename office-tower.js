// 祈福集团中心. Window colours, mullions, fins, the planted parapet
// and the double-height entrance are based on the photos in docs/office.md.
import {AdditiveBlending,MeshBasicMaterial,MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {conventionFront,lobbyRoom} from './office-convention.js';
import {tower,podium} from './office-site.js';

export const terrace=23.35;
export const roof=terrace+18*4.03;
const black='#16212c',silver='#93a7b0',steel='#323e49',dark='#202939';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Separate textures for reflected light and occupied rooms. The outer fins
// and the vertical return on each edge of the tower cast their own shadows.
function curtain({cv,tx,mats,rng,night}){
  if(mats.officePane)return;
  const [c,g]=cv(768,1024),[e,h]=cv(768,1024),r=rng(1465);
  h.fillStyle='#000';h.fillRect(0,0,768,1024);
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*128;
    const v=r()*.36;
    g.fillStyle='#3e5169';g.fillRect(x,y,64,128);
    g.fillStyle='#566b80';g.fillRect(x+1,y+1,62,32);
    const tint=g.createLinearGradient(0,y+33,0,y+128);
    tint.addColorStop(0,'#3c566d');tint.addColorStop(.17,'#82adc5');
    tint.addColorStop(1,'#586f8e');g.fillStyle=tint;g.fillRect(x+1,y+34,62,92);
    g.fillStyle='rgba(16,32,43,'+v+')';g.fillRect(x+1,y+1,62,125);
    if(r()<.22){
      const d=12+r()*51;
      g.fillStyle='rgba(204,214,212,.35)';g.fillRect(x+2,y+35,60,d);
      g.fillStyle='#324653';g.fillRect(x+1,y+35+d,62,2);
    }
    g.fillStyle='#1e2531';
    g.fillRect(x,y,1.85,128);g.fillRect(x,y,64,2);g.fillRect(x,y+32,64,1.75);
    // The west elevation in the night view is mostly dark behind the
    // fins. Small, interrupted pools of light read as occupied desks.
    if(r()<.072){
      h.fillStyle=r()<.66?'#f8d299':'#f3f6ff';h.fillRect(x+3,y+53,59,56);
      h.fillStyle='rgba(12,21,36,.51)';h.fillRect(x+3,y+102,59,21);
      h.fillStyle='#111';h.fillRect(x+32,y+75,3,47);
    }
  }
  const map=tx(c),emissiveMap=tx(e);
  for(const m of [map,emissiveMap])m.wrapS=m.wrapT=RepeatWrapping;
  const mat=mats.officePane=new MeshStandardMaterial({map,emissiveMap,emissive:0xffffff,
    emissiveIntensity:0,roughness:.184,metalness:.47,envMapIntensity:1.31,vertexColors:true});
  night.push([mat,.57]);
  // One additive batch for the west lights. Vertex intensities supply
  // the falloff. No new light sources, textures or daytime draw calls.
  const leds=mats.officeLED=new MeshBasicMaterial({vertexColors:true,transparent:true,
    blending:AdditiveBlending,depthWrite:false,toneMapped:false});
  leds.visible=false;
  night.push([{set emissiveIntensity(n){leds.opacity=n;leds.visible=n>0}},1]);
}

// Traversing the rings clockwise, depth is positive outwards.
function frontage(W,base,[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L,yaw=Math.atan2(-b,a);
  const pt=(u,h,d)=>[x+u*a-d*b,base+h,z+u*b+d*a];
  const box=(u,h,d,w,H,D,c,m='metal')=>W.box(m,...pt(u,h,d),w,H,D,c,yaw);
  function wall(u,v,h,H,d,c,cols,rows,m='officePane',shade){
    const l=cols/12,r=rows/8;
    const coords=m==='officePane'?[[0,0],[l,0],[l,r],[0,r]]:uv;
    // The first edge runs in the local +X direction, the second in +Y.
    W.buf(m,x,z).quad(pt(u,h,d),pt(v,h,d),pt(v,H,d),pt(u,H,d),[-b,0,a],
      coords,typeof c==='string'?W.lin(c):c,undefined,shade);
  }
  function green(a,b,y,d,bays,cyan=false){
    // The upper strips break at each mullion. Along the wider
    // projecting podium the seams are finer than the light spill.
    const step=(b-a)/bays,gap=y>terrace?.092:.04;
    for(let i=0;i<bays;i++){
      const l=a+i*step+gap,r=a+(i+1)*step-gap;
      wall(l,r,y-.18,y+.061,d,cyan?'#00ffb2':'#00ff64',1,1,'officeLED');
      wall(l,r,y-1.72,y-.18,d,cyan?'#00ae85':'#00a54e',1,1,'officeLED',[0,0,.71,.71]);
    }
  }
  // Isolated warm bays on the otherwise dark west screen. Reuse
  // the lighting batch so the daytime glazing stays untouched.
  function litBay(a,y,w,d){
    for(let i=0;i<3;i++){
      const l=a+i*w+.05,r=l+w-.104;
      wall(l,r,y+.33,y+2.83,d,'#fff1bf',1,1,'officeLED',[.14,.14,.8,.8]);
      wall(l,r,y+2.92,y+3.26,d,'#fff3dc',1,1,'officeLED');
    }
  }
  return {box,wall,pt,L,yaw,green,litBay};
}
function crown(W,t){
  const base=t.lo;
  for(let i=0;i<4;i++){
    const {L,box,wall,pt,yaw,green,litBay}=frontage(W,base,tower[i],tower[(i+1)%4]);
    const n=i%2?27:39,w=L/n;
    // North and east rise straight from the entrance apron. The projecting
    // west and south podium galleries conceal the lower five levels.
    if(i!==1){
      wall(0,L,-3.2,0,.005,black,1,1,'plain');
      wall(0,L,0,terrace,.01,[.65,.78,.94],n,5);
    }
    wall(0,L,terrace,roof,.015,[.63,.86,1],n,18);
    // From 福华路 the last section of the west wall is flush glass.
    // The lit screen ends here, before the south corner.
    const ribs=28;
    if(i===0){
      for(let j=0;j<=ribs;j++){
        const u=j*w,d=j<4?.84:.4;
        // A soft edge keeps the narrow strips legible in a phone viewport.
        for(const side of [-1,1]){
          const a=side<0?u-.247:u;
          wall(a,a+.247,terrace+.15,roof-1.97,d,'#0062ff',1,1,'officeLED',
            side<0?[0,1,1,0]:[1,0,0,1]);
        }
      }
      for(let j=1;j<=18;j++)green(ribs*w,L,terrace+j*4.03-.38,.09,n-ribs);
      litBay(32*w,terrace+2*4.03,w,.061);
      W.sign('祈福集团 ◈ CLIFFORD GROUP',...pt(18.7*w,roof-1.03,.89),yaw,
        25.82,1.77,{fg:'#fff1c9',glow:1.66,fill:.93});
    }
    for(let j=0;j<=n;j++){
      if(i===0&&j>ribs)continue;
      const end=j<4||j>n-4;
      const slab=i===1||i===0&&j>=12;
      const y=slab?terrace-.1:i===2?8.33:.06;
      box(j*w,y,end?.36:.13,end?.172:.103,roof-y+(end?.69:.46),end?.77:.31,end?black:steel);
      if(!end)box(j*w,y,.295,.028,roof-y+.46,.024,silver);
    }
    box(L/2,roof-.045,.012,L+.15,.23,.24,black);
    if(i===1||i===3){
      const [x,y,z]=pt(L/2,roof-2.14,.89);
      W.sign('祈福集团   CLIFFORD GROUP',x,y,z,yaw,23.1,1.74,{fg:'#f3f3ec',glow:1.49,fill:.91});
    }
  }
  const angle=Math.atan2(.2,36.7),y=base+roof;
  W.box('white',658.95,y-.43,-960.9,36.77,.53,55.27,'#989ea2',angle);
  for(const s of [-1,1]){
    W.box('metal',658.95+s*17.96,y,-960.9,.45,.71,54.7,steel,angle);
    W.box('metal',658.95,y,-960.9+s*27,36,.71,.44,steel,angle);
  }
  // Long rooftop service bank with two staggered groups of condenser fans.
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const x=658.3+s*3.26,z=-978.3+i*8.36;
    W.box('metal',x,y,z,5.99,2.3,7.77,'#77818a',angle);
    W.box('white',x,y+2.3,z,6.12,.19,7.93,'#abb3ae',angle);
    for(const k of [-1,1]){
      W.cyl('metal',x,y+2.49,z+1.74*k,1.36,.175,steel,14);
      W.cyl('metal',x,y+2.665,z+1.74*k,.33,.064,silver,10);
    }
    for(let j=0;j<7;j++)W.box('metal',x+3.04*s,y+.27+j*.277,z,.14,.117,7.49,black);
  }
  W.box('white',648.65,y,-977.1,5.25,3.14,13.7,'#bbc1bc',angle);
  W.box('metal',648.65,y+3.14,-977.1,5.65,.27,14.1,silver,angle);
}

function shoppingWing(W,t){
  const y=t.lo;
  // Projecting lower wing. The tower itself closes the last, inner edge.
  for(let i=-1;i<podium.length-1;i++){
    const {wall,box,L,green,litBay}=frontage(W,y,i===-1?[640.53,-971]:podium[i],podium[i+1]);
    const bays=Math.max(1,Math.round(L/1.37));
    wall(0,L,-4.8,-.1,.047,black,1,1,'plain');
    const pane=(u,v,d)=>wall(u,v,-.1,5.32,d,[.38,.45,.47],bays*(v-u)/L,1);
    const door=lobbyRoom.x-podium[1][0],a=door-lobbyRoom.half,b=door+lobbyRoom.half;
    if(i===1){
      pane(0,a,.05);
      pane(a,b,-lobbyRoom.depth);
      pane(b,L,.05);
    }else pane(0,L,.05);
    wall(0,L,5.32,terrace,.05,[.83,.87,.93],bays,4);
    for(let j=0;j<5;j++){
      const h=5.32+j*(terrace-5.32)/4;
      box(L/2,h-.08,.1,L+.04,.12,.17,black);
      if(i===0&&j>0&&j<4)green(0,L,h-.1,.24,bays,j===2);
    }
    if(i===0)litBay(26*L/bays,terrace-4.36,L/bays,.074);
    for(let j=0;j<bays;j+=4){
      const u=(j+.5)*L/bays;
      if(i!==1||u<a-.21||u>b+.21){
        box(u,-4,.11,.42,9.35,.285,black);
        for(const d of [-.149,.149])box(u+d,-2.8,.262,.025,8.1,.031,steel);
      }
      if(i===1&&u+630.2>676&&u+630.2<683)continue;
      if(i===1)for(const j of [0,1,2,3]){
        const h=6.21+4.49*j;
        box(u,h,.098,1.17,2.28,.1,steel);
        box(u,h+.061,.16,1.06,2.15,.06,'#576d7d');
        box(u,h+2.14,.18,1.24,.07,.13,black);
      }
    }
    box(L/2,5.1,.18,L+.26,.45,.54,black);
    box(L/2,terrace-.55,.157,L+.19,1.16,.43,black);
    box(L/2,terrace+.61,.155,L+.2,.067,.47,steel);
  }
  for(const [x,z,w,d] of [[653.75,-944.8,47.1,52.4],[697.85,-932.4,41.1,27.6],[720.2,-935.2,3.6,17.6]])
    W.box('plain',x,y+terrace-.48,z,w,.5,d,'#8d8b80');
  // Pale circular roof feature visible over the lower wing.
  for(const [rad,h,col] of [[8.26,0,'#d7cfc1'],[7.74,.074,'#beb8aa'],[6.24,.148,black],[6.07,.222,'#4f662f']])
    W.cyl('plain',697.9,y+terrace+.02+h,-937.23,rad,.074,col,48);
  for(const x of [634.15,684.7,711.5])for(let i=0;i<4;i++){
    const z=-924.7-4.14*i;
    W.box('metal',x,y+terrace,z,2.33,1.15,3.69,steel);
    W.box('white',x,y+terrace+1.15,z,2.47,.12,3.93,silver);
    for(const k of [-1,1])W.cyl('metal',x,y+terrace+1.27,z+k*.89,.72,.11,black,12);
  }
  const plants=[];
  for(const [x,z,dx,dz,n]of [[632,-920.27,1.4,0,61],[632,-922,0,-1.4,34],[716.9,-922,0,-1.4,17]]){
    for(let i=0;i<n;i++){
      const X=x+i*dx,Z=z+i*dz;
      W.box('plain',X,y+terrace,Z,1.4,.45,1.4,'#797e70');
      plants.push({x:X,z:Z,y:y+terrace+.44,k:2,s:.91+.1*(i%3)});
      if(i%5===1)plants.push({x:X,z:Z,y:y+terrace+.34,k:1,s:.57+.034*(i%4)});
    }
  }
  return plants;
}

// Entrances project slightly ahead of the curtain wall. A is the entrance
// in the fountain photograph. The door on the return is inferred.
function lobby(W,x,z,angle,width,label){
  const a=Math.cos(angle),b=Math.sin(angle),r=width/2;
  const base=W.ground(x,z)+.109;
  const {box,wall,pt}=frontage(W,base,[x-a*r,z+b*r],[x+a*r,z-b*r]);
  const slab=(u,v,d,w,h,D,c,m='metal')=>box(u+r,v,d,w,h,D,c,m);
  const panes=label?14:9,H=label?8.52:5.23;
  for(let i=0;i<panes;i++){
    const u=i*width/panes,v=(i+1)*width/panes;
    wall(u,v,-.2,4.95,.611,[.98,.92,.75],1,1,'lobbyGlass');
    if(label)wall(u,v,5.13,H,.61,[.97,.93,.81],1,1);
    slab(u-r,0,.628,.09,H,.112,steel);
    slab(u-r+.01,0,.691,.017,H,.026,silver);
  }
  for(const s of [-1,1]){
    const u=s*(r-.27);
    slab(u,-1.6,.396,.65,H+1.63,.914,black);
    const [X,,Z]=pt(r+u,0,.39);W.solid(X,Z,.66,.94,angle);
    slab(s*2.13,-.9,.86,1.08,5.97,.8,black);
    slab(s*2.13,1.37,1.27,.184,.89,.055,'#eae6c6','white');
    const [U,,V]=pt(r+s*2.13,0,.89);W.solid(U,V,1.08,.82,angle);
    for(let j=0;j<2;j++){
      const u=s*(.19+j*1.19);
      slab(u,.69,.713,.039,1.52,.057,silver);
      for(const v of [.75,2.15])slab(u,v,.659,.04,.04,.117,silver);
    }
  }
  slab(0,2.92,.795,3.45,.22,.29,black);
  slab(0,0,.81,.116,2.95,.37,steel);
  slab(0,H-.14,.417,width+.19,.32,1.15,black);
  slab(0,4.96,2.02,width+.5,.331,4.19,black);
  slab(0,5.269,2.07,width+.58,.078,4.13,steel);
  for(let i=1;i<panes;i++){
    slab(i*width/panes-r,4.878,2.36,.065,.089,3.39,steel);
    slab(i*width/panes-r+.33,4.944,3.31,.162,.046,.162,'#fcf3ca','white');
  }
  if(label){
    slab(2.13,3.145,1.278,.82,1.64,.069,black);
    W.sign('A',...pt(r+2.13,4.01,1.325),angle,.65,.77,{fg:'#f9f6e7',fill:.86,glow:.83});
  }
  W.solid(x+.43*b,z+.43*a,width,.715,angle);
}

function forecourt(W){
  W.patch(619,-993,722,-913,12,(g,w,d)=>{
    g.fillStyle='#aaadb1';g.fillRect(0,0,w,d);
    g.fillStyle='rgba(62,69,75,.36)';
    for(let x=0;x<w;x+=1.47)g.fillRect(x,0,.033,d);
    for(let z=0;z<d;z+=.74)g.fillRect(0,z,w,.031);
    for(const x of [63,69.8,89.7,97.2]){
      g.fillStyle='#727679';g.fillRect(x,0,.32,45.8);
      g.fillStyle='#d6d5cb';g.fillRect(x+.11,0,.136,45.8);
    }
    for(const z of [17,29])for(let i=0;i<3;i++){
      g.fillStyle='#64686b';g.fillRect(58,z+i*.42,40,.197);
    }
    for(const z of [48,49,50,68,69,70]){
      g.fillStyle='#61656b';g.fillRect(0,z,11.23,.27);
    }
    W.speck(g,w,d,4400,.05);
  },.08);
  // Terrace with a flag line north of the entrance. Its dark foundation
  // stops short of the driving lane between the door and the water.
  const x=680.4,y=W.ground(x,-978.4);
  W.box('metal',x,y-.41,-978.4,1.64,.84,6.09,black);
  W.solid(x,-978.4,1.64,6.09);
  for(let i=-1;i<=1;i++){
    const z=-978.4+2.4*i,h=11.55-Math.abs(i)*.7;
    W.cyl('metal',x,y+.33,z,.102,h,silver,12,.068);
    W.cyl('metal',x,y+.42,z,.243,.29,steel,12);
    W.ball('metal',x,y+h+.34,z,.098,'#d3b976');
    const cloth=W.buf('white',x,z);
    const flag=(f,v)=>[x+1.94*f,y+h-.09-1.28*v-.32*f*f,z+.23*Math.min(1,4*f)*Math.sin(7*f-.42*v+i)];
    for(let k=0;k<14;k++){
      const a=k/14,b=(k+1)/14;
      cloth.quad(flag(a,0),flag(a,1),flag(b,1),flag(b,0),[0,0,1],uv,W.lin(i?'#bd332c':'#eb3026'));
    }
  }
}

export function makeOfficeTower(W,t){
  curtain(W);crown(W,t);forecourt(W);
  const beds=shoppingWing(W,t);
  conventionFront(W,t.lo);
  lobby(W,677.27,-968.5,Math.PI/2,9.33,true);
  lobby(W,692.2,-946.23,Math.PI,11.25,false);
  return beds;
}
