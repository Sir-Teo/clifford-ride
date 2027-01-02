// 环湖北路 from the roundabout to the east bend: the rubble wall and its
// gardens, kerbs, planting, the walk in the park and the street furniture.
// Positions come from lake-drive-plan.js, street views of May 2017.
import {MeshStandardMaterial,RepeatWrapping,DoubleSide} from './lib/three.module.min.js';
import {stoneCell,stonePath} from './qianse-mushrooms.js';
import {streetEdge,streetHedge,ironFence,walkLine} from './street-edge.js';
import {streetBarriers} from './street-barriers.js';
import {paint,strip} from './street-marks.js';
import {travellersPalm,limb} from './street-planting.js';
import {looseStrip,looseCrown,tones} from './loose-planting.js';
import {shoot,fernCard,frond,philodendron,random} from './lake-growth.js';
import {wheelie} from './shan-walk-kit.js';
import {inlet} from './road-wear.js';
import * as P from './lake-drive-plan.js';

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]],half=Math.PI/2,level=.165,top=.285;
const soil=[.3,.235,.15],moss=[.2,.25,.1],litter=[.42,.3,.17],cement=[.84,.76,.64],worn=[.95,.87,.74];
const white='#e9e7df',green='#1f6b54';
const {wallZ,centre,northKerb,southKerb}=P;

// ---- pictures: rubble, and every board of the road on one sheet
const cells={};
function materials({mats,cv,tx,rng}){
  if(mats.driveRubble)return;
  const W=512,H=256,[c,g]=cv(W,H),r=rng(61984),pts=[],size=42;
  const stones=['#77716b','#867f78','#67635f','#8f877e','#7c7770','#8c857c','#6d6b69','#85766d','#7b776f'];
  g.fillStyle='#b5b1a8';g.fillRect(0,0,W,H);
  for(let i=0;i<16;i++)for(let j=-1;j<10;j++){
    const x=32*(i+(j&1)*.5+(r()-.5)*.66),y=28.5*(j+.5+(r()-.5)*.62),t=stones[r()*stones.length|0];
    for(const u of [x-W,x,x+W])if(u>-50&&u<W+50)pts.push([u,y,t]);
  }
  for(const p of pts){
    const cell=stoneCell(pts,p,size).map(([u,v])=>[u*.9,v*.9]);
    stonePath(g,p,cell);g.fillStyle=p[2];g.fill();
    g.lineWidth=1.6;g.strokeStyle='rgba(66,56,42,.55)';g.stroke();
    // Each boulder is patchy: lichen, iron stains and a lit shoulder.
    g.save();stonePath(g,p,cell);g.clip();
    for(let k=0;k<5;k++){
      g.fillStyle=['rgba(206,200,186,.2)','rgba(48,46,42,.24)','rgba(150,118,98,.13)','rgba(222,216,202,.16)','rgba(70,72,60,.22)'][k];
      g.beginPath();g.ellipse(p[0]+(r()-.5)*26,p[1]+(r()-.5)*24,3+r()*9,2+r()*7,r()*3,0,7);g.fill();
    }
    g.restore();
  }
  for(let i=0;i<7000;i++){
    g.fillStyle=r()<.5?'rgba(236,227,205,.13)':'rgba(30,26,18,.15)';g.fillRect(r()*W,r()*H,1+r()*3,1+r()*2);
  }
  // Rain has run from the coping and left black and mossy streaks.
  for(let i=0;i<46;i++){
    const x=r()*W,w=5+r()*26,h=H*(.3+.7*r()),q=g.createLinearGradient(0,0,0,h);
    q.addColorStop(0,r()<.6?'rgba(28,27,22,.3)':'rgba(44,56,26,.28)');q.addColorStop(1,'rgba(28,27,22,0)');
    g.fillStyle=q;g.fillRect(x,0,w,h);
  }
  const map=tx(c);map.wrapS=map.wrapT=RepeatWrapping;map.anisotropy=8;
  mats.driveRubble=new MeshStandardMaterial({map,vertexColors:true,roughness:1});
  boards({mats,cv,tx,rng});
}
function boards({mats,cv,tx,rng}){
  const [c,g]=cv(512,512),cjk='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  const cell=(name,x,y,w,h,bg)=>{
    cells[name]=[x/512,1-(y+h)/512,(x+w)/512,1-y/512];
    if(bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}
  };
  const say=(t,x,y,s,colour,bold=700,font=cjk)=>{
    g.fillStyle=colour;g.font=`${bold} ${s}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);
  };
  const lines=(x,y,w,n,gap,colour)=>{g.fillStyle=colour;for(let i=0;i<n;i++)g.fillRect(x,y+i*gap,w*(i===n-1?.6:.86+.14*(i%2)),gap*.42)};
  cell('name',0,0,256,92,'#0f6f57');g.strokeStyle='#dbe9df';g.lineWidth=3;g.strokeRect(5,5,246,82);
  say('环湖北路',128,34,40,'#f4f7f0');say('LAKE DRIVE NORTH',128,70,18,'#eaf2ea',600,'Arial,sans-serif');
  cell('blue',260,0,120,92,'#1b5797');g.strokeStyle='#dfe9f2';g.strokeRect(264,4,112,84);
  say('环湖北路',320,34,24,'#f2f6fa');say('LAKEDRIVE NORTH',320,66,11,'#e6eef6',600,'Arial,sans-serif');
  cell('park',0,98,176,110,'#1d5ea6');g.strokeStyle='#e3ebf3';g.strokeRect(5,103,166,100);
  say('停车场',64,138,34,'#f4f7fb');say('CAR PARK',64,176,17,'#eaf0f7',600,'Arial,sans-serif');say('P',144,153,52,'#f4f7fb',700,'Arial,sans-serif');
  cell('map',182,98,150,110,'#1d5c4b');g.fillStyle='#dfe6d4';g.fillRect(188,118,138,84);
  g.fillStyle='#8fb5b8';g.beginPath();g.ellipse(252,162,38,27,.2,0,7);g.fill();
  g.strokeStyle='#b98f58';g.lineWidth=4;g.beginPath();g.ellipse(252,162,55,35,.1,0,7);g.stroke();
  g.fillStyle='#6f935c';for(const [x,y] of [[200,128],[300,130],[204,186],[306,188]])g.fillRect(x,y,18,10);
  say('祈福湖',252,108,13,'#eef3e8');
  cell('dog',338,98,74,110,'#f1f0e8');g.strokeStyle='#b92b2e';g.lineWidth=7;g.beginPath();g.arc(375,138,25,0,7);g.stroke();
  g.fillStyle='#2b2f2e';g.fillRect(360,133,26,11);g.fillRect(382,125,10,11);for(const x of [361,380])g.fillRect(x,143,4,11);
  g.beginPath();g.moveTo(357,120);g.lineTo(393,156);g.stroke();lines(346,178,58,3,8,'#4a5450');
  cell('notice',418,98,90,110,'#f0eee4');g.fillStyle='#1f5c4a';g.fillRect(418,98,90,20);lines(427,127,72,8,9.4,'#56605b');
  cell('ways',0,214,96,128,'#1f5f4d');
  for(const [y,walk] of [[219,false],[281,true]]){
    g.fillStyle='#eef0e8';g.fillRect(5,y,86,56);g.strokeStyle=g.fillStyle='#1c2a29';g.lineWidth=3;
    if(walk){for(const x of [56,74]){g.beginPath();g.arc(x,y+13,5,0,7);g.fill();g.fillRect(x-4.5,y+19,9,16);g.fillRect(x-4,y+35,3,13);g.fillRect(x+1,y+35,3,13)}}
    else{for(const x of [56,77]){g.beginPath();g.arc(x,y+34,8,0,7);g.stroke()}g.beginPath();g.moveTo(56,y+34);g.lineTo(62,y+19);g.lineTo(74,y+19);g.lineTo(77,y+34);g.stroke()}
    g.beginPath();g.moveTo(10,y+28);g.lineTo(26,y+15);g.lineTo(26,y+41);g.fill();g.fillRect(24,y+24,15,8);
  }
  cell('round',102,214,100,100);g.fillStyle='#1b62ad';g.beginPath();g.arc(152,264,49,0,7);g.fill();
  g.strokeStyle='#f2f5f8';g.lineWidth=8;
  for(let i=0;i<3;i++){const a=i*2.094-1.5;g.beginPath();g.arc(152,264,27,a,a+1.45);g.stroke();
    g.fillStyle='#f2f5f8';const b=a+1.55,x=152+27*Math.cos(b),y=264+27*Math.sin(b);g.beginPath();g.moveTo(x+12*Math.cos(b),y+12*Math.sin(b));g.lineTo(x-12*Math.cos(b),y-12*Math.sin(b));g.lineTo(x-15*Math.sin(b),y+15*Math.cos(b));g.fill()}
  cell('yield',208,214,104,100);g.fillStyle='#c0282c';g.beginPath();g.moveTo(208,214);g.lineTo(312,214);g.lineTo(260,314);g.fill();
  g.fillStyle='#f4f2ea';g.beginPath();g.moveTo(228,226);g.lineTo(292,226);g.lineTo(260,288);g.fill();say('让',260,245,26,'#1f2423');
  cell('tall',318,214,90,128,'#22303c');g.strokeStyle='#8b979f';g.lineWidth=2;g.strokeRect(322,218,82,120);say('温馨提示',363,234,15,'#eef2f4');lines(329,250,68,8,10,'#a9b6bd');
  cell('back',414,214,94,128,'#a51f35');g.fillStyle='#8d9194';g.fillRect(420,220,82,116);g.strokeStyle='#6a6f73';g.lineWidth=4;
  for(const x of [441,461,481]){g.beginPath();g.moveTo(x,220);g.lineTo(x,336);g.stroke()}
  for(const y of [250,290]){g.beginPath();g.moveTo(420,y);g.lineTo(502,y);g.stroke()}
  cell('wc',0,442,128,66,'#f1f0ea');say('洗手间',64,466,30,'#1c5c4b');say('TOILET',64,494,15,'#1c5c4b',600,'Arial,sans-serif');
  cell('navy',0,348,128,90,'#1c2f57');g.fillStyle='#e8ecf2';g.fillRect(8,356,112,26);say('祈福新邨',64,369,18,'#1c2f57');lines(14,390,100,4,11,'#b9c4d6');
  // A mat of five-lobed ivy with an uneven lower edge.
  const r=rng(4417),X=136,Y=348,w=368,h=160;
  cell('ivy',X,Y,w,h);g.save();g.beginPath();g.rect(X,Y,w,h);g.clip();
  for(let i=0;i<1500;i++){
    const u=r(),edge=.52+.24*Math.sin(u*11+1)+.2*Math.sin(u*27+2),v=r()**1.25;
    if(v>edge||Math.min(u,1-u)<.03+.1*r()+.05*Math.sin(v*17+u*9))continue;
    const x=X+u*w,y=Y+v*h*1.02,s=4.2+4*r(),a=1.57+(r()-.5)*1.6,l=i<700?0:1+(r()*3|0);
    g.fillStyle=['#1e2f14','#33521f','#41662a','#567c34'][l];
    g.beginPath();
    for(let k=0;k<10;k++){const t=a+k*Math.PI/5,q=s*(k%2?.55:k===0?1.25:1);g.lineTo(x+q*Math.cos(t),y+q*Math.sin(t))}
    g.fill();
  }
  g.restore();
  const map=tx(c);map.anisotropy=8;
  mats.driveBoards=new MeshStandardMaterial({map,vertexColors:true,roughness:.7,side:DoubleSide,alphaTest:.5});
}

// ---- the terrace: rubble faces, coping, railing and garden floor
function terraces(env,ground){
  const {buf,box,walls,lin,compact}=env,stone=lin('#cfcabd'),band=lin('#bdb8ab'),uvs=(a,b,h)=>[[a/8.8,1-h/4.4],[a/8.8,1],[b/8.8,1],[b/8.8,1-h/4.4]];
  let s=0;
  const coping=i=>P.gardenLevel(ground,i)+.1;
  for(const line of P.faces){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],cuts=[0,1];
      // The coping steps at the garden joints.
      if(b===d)for(const [x] of P.gardens)if(x>a+.1&&x<c-.1)cuts.push((x-a)/(c-a));
      cuts.sort((a,b)=>a-b);
      const L=Math.hypot(c-a,d-b),n=[-(d-b)/L,0,(c-a)/L],yaw=Math.atan2(b-d,c-a);
      for(let j=1;j<cuts.length;j++){
        const u=cuts[j-1],v=cuts[j],l=L*(v-u),m=Math.ceil(l/3),mx=a+(c-a)*(u+v)/2;
        const g=P.gardens.findIndex(([p,q])=>mx>=p-.01&&mx<=q+.01),y=coping(g);
        // Towards the back street the flank falls with the garden.
        const roof=(x,z)=>z<P.flat?Math.max(P.terrace(ground,Math.min(540.9,Math.max(247.7,x)),z)??ground(x,z),ground(x,z))+.1:y;
        for(let k=0;k<m;k++){
          const t=u+(v-u)*k/m,w=u+(v-u)*(k+1)/m,x=a+(c-a)*t,z=b+(d-b)*t,X=a+(c-a)*w,Z=b+(d-b)*w;
          const lo=ground(x,z)-.3,LO=ground(X,Z)-.3,hi=roof(x,z),HI=roof(X,Z),e=s+L*t,E=s+L*w,o=.11;
          const B=buf('driveRubble',x,z),shade=.86+.16*Math.sin(e*.31)+.1*Math.sin(e*.083+2),tint=[.96*shade,1.01*shade,1.08*shade];
          const q=(x,z,y,o)=>[x+n[0]*o,y,z+n[2]*o];
          B.quad(q(x,z,lo,0),q(x,z,hi-.22,0),q(X,Z,HI-.22,0),q(X,Z,LO,0),n,uvs(e,E,hi-lo),tint,undefined,[.62,1,1,.62]);
          if(z>wallZ-.1&&Z>wallZ-.1&&hi-lo>3){
            // A thicker foot, a metre high, with a mossy ledge.
            B.quad(q(x,z,lo,o),q(x,z,lo+1.32,o),q(X,Z,LO+1.32,o),q(X,Z,LO,o),n,uvs(e+3.1,E+3.1,1.3),tint,undefined,[.5,.86,.86,.5]);
            B.quad(q(x,z,lo+1.32,o),q(x,z,lo+1.34,0),q(X,Z,LO+1.34,0),q(X,Z,LO+1.32,o),up,uvs(e,E,.3),[.5,.55,.32]);
          }
          const Q=buf('plain',x,z),cap=[[q(x,z,hi-.45,.03),q(x,z,hi-.13,.03),q(X,Z,HI-.13,.03),q(X,Z,HI-.45,.03),n,band],
            [q(x,z,hi-.13,.11),q(x,z,hi,.11),q(X,Z,HI,.11),q(X,Z,HI-.13,.11),n,stone],
            [q(x,z,hi,.11),q(x,z,hi,-.3),q(X,Z,HI,-.3),q(X,Z,HI,.11),up,stone],
            [q(X,Z,HI,-.3),q(x,z,hi,-.3),q(x,z,hi-.45,-.3),q(X,Z,HI-.45,-.3),[-n[0],0,-n[2]],stone]];
          for(const [A,C,D,F,N,t] of cap)Q.quad(A,C,D,F,N,uv,t);
          walls.push([x,z,X,Z]);
        }
        if(Math.min(b,d)<P.flat&&a===c)continue;
        ironFence({...env,ground:()=>y},{line:[[a+(c-a)*u-n[0]*.13,b+(d-b)*u-n[2]*.13],[a+(c-a)*v-n[0]*.13,b+(d-b)*v-n[2]*.13]],
          base:0,iron:1.25,pitch:20,pier:null});
        // One pier to a garden, and small gilt buckles on every fifth bar.
        const px=a+(c-a)*(u+v)/2-n[0]*.13,pz=b+(d-b)*(u+v)/2-n[2]*.13;
        if(l>2.5)box('plain',px,y-.1,pz,.42,1.6,.42,'#dedbd1',yaw);
        if(l>2.5)for(const [h,w] of [[1.5,.56],[1.57,.46]])box('plain',px,y+h,pz,w,.09,w,'#d8d4c9',yaw);
        if(!compact)for(let k=1,m=Math.round(l/.87);k<m;k++){
          const t=u+(v-u)*k/m,x=a+(c-a)*t,z=b+(d-b)*t,w=.06,C=(c-a)/L,S=(d-b)/L;
          const p=(e,h,o)=>[x+C*e+n[0]*o,y+h,z+S*e+n[2]*o];
          for(const f of [-1,1])buf('metal',x,z).quad(p(-w,.78-.05*f,-.1),p(-w*.4,.85,-.1),p(w,.78+.05*f,-.1),p(w*.4,.71,-.1),n,uv,[.3,.22,.09]);
        }
      }
      s+=L;
    }
  }
  // Garden floor. It sinks to the back street behind the blocks.
  const rows=[P.back,P.back+2,P.flat,344,351,358,361.5,wallZ-.15],lawn=lin('#b9c592');
  for(const [i,[a,b]] of P.gardens.entries()){
    const xs=[a,a+1.2,a+4.5,(a+b)/2,b-4.5,b-1.2,b],e=.001;
    const at=(x,z)=>{
      const u=Math.min(540.99,Math.max(247.61,x)),f=P.front(u)??wallZ,Z=Math.min(z,f-.1);
      return [u,P.raised(ground)(Math.min(b-e,Math.max(a+e,u)),Z),Z];
    };
    for(let j=1;j<xs.length;j++)for(let k=1;k<rows.length;k++){
      const q=[at(xs[j-1],rows[k-1]),at(xs[j-1],rows[k]),at(xs[j],rows[k]),at(xs[j],rows[k-1])];
      if(q[1][2]-q[0][2]+q[2][2]-q[3][2]<.02)continue;
      buf('hedge',(a+b)/2,350).quad(...q,up,q.map(([x,,z])=>[x*.7,z*.7]),lawn);
    }
  }
}

// Creeper, ferns and date palms on the rubble. The closed curtain in the
// east is the older creeper wall of lake-circuit.js.
function growth(env,ground){
  const {buf,compact}=env,r=random(7741),B=buf('dquFoliage',360,wallZ),C=buf('dquFoliage',520,wallZ);
  const greens=[[.3,.32,.27],[.42,.4,.3],[.25,.28,.25],[.5,.46,.27]];
  const cell=cells.ivy,leafs=buf('driveBoards',360,wallZ),far=buf('driveBoards',520,wallZ);
  const face=x=>(P.front(Math.min(540.9,Math.max(247.7,x)))??wallZ)+.07;
  for(const [a,b,fall,dense,off=0] of P.creeper){
    const level=x=>P.gardenLevel(ground,Math.max(0,P.gardens.findIndex(([p,q])=>x>=p&&x<=q)))-.02;
    // Uneven ends: some ropes hang twice as far as the mean.
    const reach=x=>Math.min(4.2,fall*(.78+.42*Math.sin(x*2.3)+.3*Math.sin(x*5.9+1)));
    const w=Math.min(1.9,b-a),n=Math.max(1,Math.round((b-a)/w/.62));
    for(let i=0;i<n;i++){
      const x=a+(b-a-w)*(n>1?i/(n-1):.5)+.3*(r()-.5),X=x+w*(.9+.25*r()),y=level((x+X)/2),d=Math.max(.45,reach((x+X)/2));
      for(let k=0,m=Math.max(1,Math.ceil((d-.35)/.62));k<m;k++){
        if(k&&r()>dense*1.02)break;
        const H=Math.min(1.05,d+.1)*(.9+.25*r()),top=y-k*.62+(k?0:.06),o=.05*(k%3)+.05*r(),flip=r()<.5,e=(off?.5:.34)+.3*r();
        const q=[[x,top-H,face(x)+off+o+.05],[x,top,face(x)+off+o*.4],[X,top,face(X)+off+o*.4],[X,top-H,face(X)+off+o+.05]];
        const [u,v,U,V]=flip?[cell[2],cell[1],cell[0],cell[3]]:cell;
        (x>500?far:leafs).quad(...q,[0,.45,.9],[[u,v],[u,V],[U,V],[U,v]],[e*1.05,e,e*.9]);
      }
    }
    // Loose shoots stand off the mat.
    const s=off?0:Math.round((b-a)*fall*dense*(compact?.5:2.6));
    for(let i=0;i<s;i++){
      const x=a+(b-a)*((i*.618034+.1*r())%1),t=(i*.7548777)%1,l=(.3+.3*r())*(compact?1.7:1);
      shoot(x>500?C:B,x,level(x)+.15-Math.max(.1,reach(x))*t,face(x)+.06+.1*r(),half+(r()-.5)*1.3,l,l*.74,.1+.2*r(),4+i%3,
        greens[i*7%4].map(v=>v*(.8-.3*t)));
    }
  }
  const mesh=buf('plain',450,wallZ);
  for(const [x,h,s] of P.tufts){
    const y=ground(x,wallZ)+4.85*h,z=wallZ+.16,n=compact?6:12;
    if(x>440&&s>=.9)for(let i=0;i<(compact?6:10);i++)
      frond(mesh,x,y,z,half+(i/9-.5)*2.9+.2*r(),s*(1.15+.35*r()),{rise:.45+.8*(i%3)/2,fall:1.35,width:.2,pairs:compact?6:10,colour:[.085,.14,.06]});
    else for(let i=0;i<n;i++)fernCard(B,x+.1*r(),y,z,half+(i/(n-1)-.5)*2.9,s*(.6+.4*r()),[.3,.35,.34],{rise:.3+.7*r()});
    // Dead stalks hang below the crown.
    if(!compact)for(let i=0;i<9;i++)limb(env,[x+.3*(r()-.5),y,z],[x+.9*(r()-.5),y-.6-.9*r(),z+.1+.1*r()],.016,.007,[.2,.14,.08],3);
  }
}

// What grows and stands behind the railing. Trees and fan palms are items.
function yard(env,ground){
  const {compact,buf,cyl}=env,deck=P.raised(ground),on={...env,ground:deck},leaf=buf('plain',360,360);
  const tone={lime:[.16,.27,.06],bloom:[.24,.1,.1]},green=[.065,.14,.035];
  for(const [i,[k,x,z,r,h,c]] of P.yard.entries()){
    const y=deck(x,z);
    if(k==='b')looseCrown(env,x,y,z,r,h,tone[c]??green.map(v=>v*(1+.35*Math.sin(i*2.1))),i);
    if(k==='r')travellersPalm(on,x,z,r,.2);
    if(k==='a')for(let j=0;j<(compact?8:14);j++)frond(leaf,x+.25*Math.cos(j*2.4),y+.3,z+.25*Math.sin(j*2.4),j*2.4,r*(.8+.3*(j%3)/2),{rise:1.15-.3*(j%3),fall:.8,width:.16,pairs:compact?6:9,colour:[.2,.2,.045]});
  }
  // Shade net on the railing, tubs and flower pots.
  for(const [a,b] of [[362.4,367.3],[368,379.4]]){
    const y=deck((a+b)/2,363.2),z=wallZ-.24;
    leaf.quad([a,y+.1,z],[a,y+1.22,z],[b,y+1.18,z],[b,y+.1,z],[0,0,1],uv,[.018,.05,.045]);
  }
  for(const [x,c,s] of [[381.3,'#7a5232',1.25],[382.9,'#7a5232',1.25],[384.6,'#7a5232',1.25],[385.9,'#7a5232',1.2],
    [442.3,'#9a4f36',1],[443.2,'#d8d5cb',.9],[444.3,'#a3573b',1],[445.2,'#a3573b',.9],[446.1,'#d8d5cb',.8]]){
    const z=363.3,y=deck(x,z);
    cyl('plain',x,y,z,.19*s,.34*s,c,9,.15*s);
    looseCrown(env,x,y+.3*s,z,.34*s,.55*s,green,x|0);
  }
}

// ---- kerbs, soil, walk and the parking bay
export function draped(env,mat,a,b,tint,f=.21){
  env.buf(mat,a[0][0],a[0][2]).quad(a[0],a[1],b[1],b[0],up,[a[0],a[1],b[1],b[0]].map(([x,,z])=>[x*f,z*f]),tint);
}
function edges(env){
  const {ground,buf}=env,N=P.mouth,out=(x,z,h)=>[x,ground(x,z)+h,z];
  const east=[];for(let x=426.8;x<P.reach;x+=x<520?8:1.2)east.push([x,northKerb(x)]);east.push([P.reach,northKerb(P.reach)]);
  const south=[];for(let x=279;x<434.9;x+=10)south.push([x,southKerb(x)]);south.push([P.bay[0][0],southKerb(434.9)]);
  const last=[[P.bay[3][0],southKerb(460.4)]];for(let x=466;x<516;x+=10)last.push([x,southKerb(x)]);
  for(let x=516;x<=P.reach;x+=2.5)last.push([x,southKerb(x)]);
  const line=(line,out,o)=>streetEdge(env,{line,out,kerb:'old',rise:.1,...o});
  line([[243.8,351.8],[243.8,357.4],[245,361.2],[248.3,364.2],[253,northKerb(253)],[330,northKerb(330)],[406.3,northKerb(406.3)],
    [409.5,365],[411.7,362.8],[N.west,359.5],[N.west,334.2]],-1);
  line([[N.east,334.2],[N.east,359.4],[421.6,362.6],[423.6,364.9],...east],-1);
  line([...P.corner,...south],1);
  line([...south.slice(-1),P.bay[1],P.bay[2],...last.slice(0,1)],1,{rise:.1});
  line(last,1);
  // Lake Drive West keeps its own kerb up to the corner.
  line([...Array.from({length:19},(_,i)=>[P.island.x+P.island.r*Math.cos(i*Math.PI/9),P.island.z+P.island.r*Math.sin(i*Math.PI/9)])],-1,{rise:.17});

  // Soil between the kerb stone and the wall, and a bank into the park.
  const bank=(x,z,o,h)=>out(x,z+o,h);
  for(let x=252;x<P.reach;x+=3){
    const X=Math.min(P.reach,x+3),z=northKerb(x)-.16,Z=northKerb(X)-.16;
    if(X<=406.1||x>=437)draped(env,'lane',[out(X,Z,top-.01),out(X,wallZ+.05,top+.02)],[out(x,z,top-.01),out(x,wallZ+.05,top+.02)],x%2?soil:moss);
  }
  const shade=x=>x>515?litter:x>410||x<345&&x>318?moss:soil;
  for(let x=262;x<P.reach;x+=2.7){
    const X=Math.min(P.reach,x+2.7);
    if(X>434.9&&x<460.4||P.openings.some(([a,w])=>X>a-w/2&&x<a+w/2))continue;
    const k=southKerb(x),K=southKerb(X),t=shade(x);
    draped(env,'lane',[bank(x,k,.16,top-.01),bank(x,k,1.2,top)],[bank(X,K,.16,top-.01),bank(X,K,1.2,top)],t);
    draped(env,'lane',[bank(x,k,1.2,top),bank(x,k,3.2,.03)],[bank(X,K,1.2,top),bank(X,K,3.2,.03)],t.map(v=>v*.9));
  }
  // Corner fillings beside the two mouths.
  const fan=(pts,tint,h=top-.01)=>{for(let i=2;i<pts.length;i++){const q=[pts[0],pts[i-1],pts[i],pts[i]].map(([x,z])=>out(x,z,h));buf('lane',...pts[0]).quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),tint)}};
  fan([[406,wallZ],[406.1,365.5],[409.4,364.8],[411.5,362.7],[412.25,359.5],[412.25,334.3],[410.05,334.3],[410.05,360],[408.8,362.7]],moss);
  fan([[437,wallZ],[434.5,363.4],[429.5,360.3],[427.2,357],[424.2,357.3],[421.1,357.3],[421.1,359.4],[421.8,362.5],[423.8,364.75],[427,365.55],[437.1,365.6]],moss);
  fan([[247.6,334.5],[244,334.5],[244,357.4],[245.2,361.1],[248.4,364],[252.1,365.25],[252.1,wallZ],[248.5,361]],soil);
  // Concrete between each corner kerb and the two straight road edges.
  fan([[420.9,366.1],[427.4,366.1],[423.55,364.95],[421.55,362.65],[420.9,359.3]],worn.map(v=>v*.66),.156);
  fan([[412.5,366.1],[412.5,359.4],[411.75,362.85],[409.55,365.05],[406,366.1]],worn.map(v=>v*.66),.156);
  // Floor of the wider road at the start of the bend.
  for(let x=516;x<531;x+=1.5){
    const X=x+1.5,far=x=>367.2+(x>519?(x-519)**2*.0215:0);
    draped(env,'lane',[out(X,northKerb(X)-.04,.15),out(X,Math.max(far(X),northKerb(X)),.15)],[out(x,northKerb(x)-.04,.15),out(x,Math.max(far(x),northKerb(x)),.15)],worn.map(v=>v*.78));
  }
  const I=P.island,ring=Array.from({length:17},(_,i)=>[I.x+(I.r-.15)*Math.cos(-i*Math.PI/8),I.z+(I.r-.15)*Math.sin(-i*Math.PI/8)]);
  fan(ring,[.2,.33,.08],.33);
  // Concrete apron where the two roads meet.
  for(let x=242.8;x<279;x+=2.6)for(let z=373.8;z<402;z+=2.6){
    const q=[[x,z],[x,z+2.6],[x+2.6,z+2.6],[x+2.6,z]].map(([x,z])=>{
      const X=Math.min(279,x),k=X<243.1?402:southKerb(X);
      return [X,Math.min(z,k+.06)];
    });
    if(q[1][1]-q[0][1]+q[2][1]-q[3][1]<.05)continue;
    const p=q.map(([x,z])=>out(x,z,.135));
    buf('lane',250,380).quad(...p,up,p.map(([x,,z])=>[x*.21,z*.21]),worn.map(v=>v*.78));
  }
}
function paths(env){
  const {ground,buf,box,walls,lin}=env,lift=(x,z)=>P.driveLift(ground,x,z),out=(x,z,h)=>[x,ground(x,z)+h,z];
  // The worn walk, poured in bays.
  const line=P.walk.map(([x,z])=>[x,z]),rows=walkLine(line,2.2);
  const wide=x=>{for(let i=1;i<P.walk.length;i++)if(x<=P.walk[i][0])return P.walk[i-1][2];return 1.05};
  const edge=(p,s)=>{const w=wide(p.x),x=p.x-p.tz*s*w,z=p.z+p.tx*s*w;return [x,ground(x,z)+Math.max(.078,P.bankLift(x,z)+.01),z]};
  for(let i=1;i<rows.length;i++){
    const p=rows[i-1],q=rows[i],e=.93+.09*Math.sin(i*2.7);
    draped(env,'lane',[edge(p,-1),edge(p,1)],[edge(q,-1),edge(q,1)],cement.map(v=>v*e));
    for(const s of [-1,1]){
      const a=edge(p,s),b=edge(q,s),n=[-p.tz*s,0,p.tx*s],d=([x,y,z])=>[x,y-.14,z];
      const Q=s>0?[d(a),d(b),b,a]:[a,b,d(b),d(a)];
      buf('kerb',p.x,p.z).quad(...Q,n,uv,[.4,.38,.33]);
    }
  }
  for(const [x,w,kind] of P.openings){
    let z=southKerb(x)+.16,end=z;
    while(end<z+6&&!P.walkAt(x,end+.1))end+=.1;
    const n=Math.round((end-z)/(kind==='stone'?.62:.8));
    for(let i=0;i<n;i++){
      const a=z+(end-z)*i/n+(kind==='stone'?.05:.012),b=z+(end-z)*(i+1)/n,h=.02+Math.max(.06,P.bankLift(x,(a+b)/2)),e=.9+.12*Math.sin(i*3+x);
      const q=[out(x-w/2,a,h),out(x-w/2,b,h),out(x+w/2,b,h),out(x+w/2,a,h)];
      draped(env,'lane',[q[0],q[1]],[q[3],q[2]],cement.map(v=>v*e));
    }
  }
  // Litter and bare soil under the trees beyond the walk.
  const shore=x=>x>368&&x<431?382.6:x>431?388.5:386.5;
  for(let x=283.5;x<531;x+=3){
    const X=Math.min(531,x+3),near=x=>{for(let i=1;i<P.walk.length;i++){const [a,b,w]=P.walk[i-1],[c,d]=P.walk[i];if(x<=c)return b+(d-b)*(x-a)/(c-a)+w*1.05}};
    for(let k=0;k<3;k++){
      const f=(x,k)=>{const a=near(x);return out(x,a+(Math.max(a+.6,shore(x))-a)*k/3,.035)};
      draped(env,'lane',[f(x,k),f(x,k+1)],[f(X,k),f(X,k+1)],[soil,moss,litter][(x*7+k*5|0)%3].map(v=>v*(.75+.2*Math.sin(x+k))));
    }
  }
  // Bay: pale slab, white lines, a low stone at the back.
  const [a,b,c,d]=P.bay;
  for(let x=a[0];x<d[0]-.1;x+=2.55)for(let j=0;j<2;j++){
    const X=Math.min(d[0],x+2.55),f=(x,t)=>{
      const L=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]))),R=Math.max(0,Math.min(1,(d[0]-x)/(d[0]-c[0])));
      const z=374.7+4.95*Math.min(L,R)*t;return out(x,z,.153);
    };
    draped(env,'lane',[f(x,j/2),f(x,j/2+.5)],[f(X,j/2),f(X,j/2+.5)],worn.map(v=>v*(j?.9:1)));
  }
  // Crazy paving and the stairs to the garden gate.
  const S=P.steps,path=P.mouth.path;
  for(const [i,p] of path.entries())if(i){
    const [x,z]=path[i-1],[X,Z]=p,w=P.mouth.w;
    for(let k=0;k<2;k++){
      const A=[x+(X-x)*k/2,z+(Z-z)*k/2],B=[x+(X-x)*(k+1)/2,z+(Z-z)*(k+1)/2];
      const q=[out(A[0]+w,A[1],top+.01),out(A[0]-w,A[1],top+.01),out(B[0]-w,B[1],top+.01),out(B[0]+w,B[1],top+.01)];
      buf('driveRubble',x,z).quad(...q,up,q.map(([x,,z])=>[x/8.8,z/4.4]),[1.25,1.1,.95]);
    }
  }
  const y=ground(S.x,S.a)+top,run=(S.a-S.b)/S.n;
  for(let i=0;i<S.n;i++)box('pave',S.x,y-.3,S.a-(i+.5)*run,2*S.w,.3+(i+1)*.165,run+.01,i%2?'#a89c88':'#b5a994');
  const h=y+S.n*.165;
  box('pave',S.x,h-.9,(S.b+S.end)/2,2*S.w,.9,S.b-S.end,'#aa9f8c');
  // Rendered stub walls and the timber canopy on stone piers.
  for(const s of [-1,1]){
    const x=S.x+s*(S.w+.3);
    box('plain',x,y-.3,S.b+.4,.3,1.35,2.6,'#8f8a7c');box('plain',x,y+1.05,S.b+.4,.38,.08,2.68,'#b3ab99');
    box('driveRubble',x+s*.25,y-.2,354.7,.62,3.1,.62,'#d8cbb4');box('plain',x+s*.25,y+2.9,354.7,.74,.1,.74,'#b9ae98');
    box('metal',x+s*.25,y+2.05,355.1,.16,.34,.16,'#2c2a26');box('white',x+s*.25,y+2.1,355.19,.1,.22,.02,'#f2dfae');
    walls.push([x,S.a,x,S.end]);
    box('plain',x-s*.05,y+3.02,354.7,.12,.18,2.3,'#5f4630');
  }
  for(let i=0;i<9;i++)box('plain',S.x,y+3.2,353.7+i*.25,3.7,.09,.07,'#6b5038');
  for(let z=S.b-.5;z>S.end;z-=3)for(const s of [-1,1])box('plain',S.x+s*(S.w+.3),h-.2,z-1.2,.16,.5,2.6,'#8f8a7c');
}

// ---- planting
function beds(env,ground){
  const {compact,buf,lin}=env,g=(x,z,h)=>[x,ground(x,z)+h,z],run=(a,b,z,h,o)=>{
    if(b-a<.6)return;
    looseStrip(env,t=>g(a+t,z(a+t),h),b-a,[0,o.face??1],{seed:a|0,both:true,...o});
  };
  const open=(a,b,put)=>{
    // Break a strip at the openings and at the bay.
    const gaps=[...P.openings.map(([x,w])=>[x-w/2-.2,x+w/2+.2]),[434.5,460.9]].sort((a,b)=>a[0]-b[0]);
    for(const [p,q] of gaps){if(q<=a||p>=b)continue;if(p>a)put(a,p);a=q}
    if(a<b)put(a,b);
  };
  // Hibiscus under the wall, with gaps where the litter shows.
  const hedge=x=>(wallZ+northKerb(x))/2+.12;
  for(const [a,b,h] of [[254,283,1.15],[284,337,1.2],[338,358.2,1.05],[359.6,372,1.05],[374,405.5,1.2],[438,471.5,1.15]]){
    run(a,b,x=>hedge(x)-.25,top,{h:h*1.06,w:.5,tone:[.05,.115,.03]});
    run(a+.2,b,x=>hedge(x)+.02,top,{h:h*.95,w:.48,tone:[.065,.14,.035],seed:(a|0)+3,gaps:.05});
    run(a+.3,b,x=>hedge(x)+.2,top,{h:h*.66,w:.42,tone:[.085,.18,.045],seed:(a|0)+7,gaps:.12});
  }
  run(473,511,x=>hedge(x)-.1,top,{h:.85,w:.5,tone:[.055,.125,.03],gaps:.06});run(473,511,x=>hedge(x)+.14,top,{h:.6,w:.45,tone:[.085,.18,.045],seed:5,gaps:.15});
  const petal=lin('#c8323a'),B=buf('plain',360,wallZ);
  for(const [a,b,n] of [[352,361,4],[388,398,3],[486,506,8]])for(let i=0;i<n;i++){
    const x=a+(b-a)*((i*.618034)%1),z=hedge(x)+.5,y=ground(x,z)+top+.55+.5*((i*.37)%1),e=.045;
    B.quad([x-e,y,z],[x,y+e,z+.02],[x+e,y,z],[x,y-e,z+.02],[0,.2,1],uv,petal);
  }
  const k=(d)=>x=>southKerb(x)+d;
  for(const [a,b,d,w,h,kind] of P.hedges)open(a,b,(p,q)=>{
    if(kind==='gold'){streetHedge(env,{a:p,b:q,z:k(d),width:w*.8,height:h+.12,bottom:.1,gold:true});
      run(p,q,k(d),top,{h:h*1.05,w:w*.55,tone:[.42,.42,.06],face:-1});return}
    const face=-1,tone=kind==='pale'?[.25,.35,.115]:kind==='plum'?[.13,.1,.06]:[.06,.13,.035];
    run(p,q,k(d+.12),top-.04,{h,w:w*.55,tone,face});run(p+.3,q,k(d-.1),top-.04,{h:h*.8,w:w*.5,tone:tone.map(v=>v*1.3),seed:(p|0)+9,gaps:.1,face});
    run(p+.2,q,k(d+.25),top-.06,{h:h*.9,w:w*.5,tone,seed:(p|0)+4,gaps:.1});
  });
  // Lily turf and mondo grass right behind the kerb stone.
  for(const [a,b,h,t] of [[281,318,.22,tones.moss],[319,346,.34,tones.weed],[346,365.6,.3,tones.weed],[402.5,431,.3,tones.weed],[471,514.6,.2,tones.moss]])
    open(a,b,(p,q)=>{
      const face=-1,u=t.map(v=>v*.7);
      run(p,q,k(.5),top,{h,w:.34,tone:u,gaps:.1,face});run(p+.2,q,k(1.05),top,{h:h*.9,w:.36,tone:u.map(v=>v*.86),seed:(p|0)+5,gaps:.15,face});
      run(p+.1,q,k(1.7),top-.06,{h:h*1.05,w:.38,tone:u,seed:(p|0)+7,gaps:.12,face});run(p,q,k(2.5),.12,{h,w:.4,tone:u,seed:(p|0)+8,gaps:.2,face});
    });
  // Long low hedge on the lake side of the walk.
  const beyond=x=>{for(let i=1;i<P.walk.length;i++){const [a,b,w]=P.walk[i-1],[c,d]=P.walk[i];if(x<=c)return b+(d-b)*(x-a)/(c-a)+w+.55}return 381};
  for(const [a,b] of P.inner){run(a,b,beyond,.02,{h:.62,w:.36,tone:[.07,.145,.04],gaps:.04,face:-1});run(a,b,x=>beyond(x)+.25,.02,{h:.6,w:.36,tone:[.08,.16,.04],seed:a+2,gaps:.08})}
  // Litter and a low hedge between the corner kerb and the walk.
  {const along=(l,t)=>{const c=[0];for(let i=1;i<l.length;i++)c.push(c[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const s=t*c.at(-1);let i=1;while(i<l.length-1&&c[i]<s)i++;const u=(s-c[i-1])/(c[i]-c[i-1]);return [l[i-1][0]+(l[i][0]-l[i-1][0])*u,l[i-1][1]+(l[i][1]-l[i-1][1])*u]};
    const K=P.corner.filter(([x])=>x<263),W=P.walk.slice(0,5),n=11;
    const pair=i=>{const a=along(K,i/n),b=along(W,i/n),L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];return {a:[a[0]+u[0]*.16,a[1]+u[1]*.16],b:[b[0]-u[0]*.92,b[1]-u[1]*.92],u}};
    for(let i=0;i<n;i++){
      const p=pair(i),q=pair(i+1);
      draped(env,'lane',[g(...p.a,top-.01),g(...p.b,.09)],[g(...q.a,top-.01),g(...q.b,.09)],litter.map(v=>v*(.6+.15*Math.sin(i*2.3))));
      for(const [o,h,t] of [[.25,.55,[.1,.2,.055]],[.5,.48,[.13,.25,.07]]]){
        const A=[p.b[0]-p.u[0]*o,p.b[1]-p.u[1]*o],B=[q.b[0]-q.u[0]*o,q.b[1]-q.u[1]*o],l=Math.hypot(B[0]-A[0],B[1]-A[1]);
        looseStrip(env,s=>g(A[0]+(B[0]-A[0])*s/l,A[1]+(B[1]-A[1])*s/l,.12),l,[-p.u[0],-p.u[1]],{h,w:.42,tone:t,gaps:.08,seed:i*5+o*9|0,both:true});
      }
    }}
  // Roundabout: lime ground cover round darker shrubs.
  const I=P.island;
  for(const [r,h,t,n] of [[I.r-.45,.4,[.25,.4,.08],14],[I.r-.95,.46,[.3,.46,.09],12],[I.r-1.5,.5,[.25,.4,.08],10],[I.r-2.1,.52,[.1,.2,.05],8],[I.r-2.8,.5,[.08,.16,.04],5]])for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,l=2*Math.PI*r/n,X=I.x+r*Math.cos(a),Z=I.z+r*Math.sin(a),c=Math.cos(a),s=Math.sin(a);
    looseStrip(env,u=>g(X-s*(u-l/2),Z+c*(u-l/2),.3),l,[c,s],{h,w:.5,tone:t,seed:i+(r*9|0),both:true});
  }
  // Mondo grass round the banyans and ferns by the garden gate.
  for(const [x,z] of [[411.2,356],[411.2,349],[411.2,342],[409.3,363.2],[423,361.6],[422.6,359.4],[430,362.4],[433,363.9],[421.9,360.6],[424,363.4],[422.4,362.8],[424.1,361]])
    for(const s of [-.5,.5])looseStrip(env,t=>g(x+s*(x<420?.8:1),z-2.4+t*(x<420?1.4:1),top),x<420?4.8:2.6,x<420?[1,0]:[-.55,.83],{h:.34,w:.42,tone:[.1,.19,.055],seed:z+s*9|0,both:true});
  const leaf=buf('plain',430,360),fern=buf('dquFoliage',430,360);
  corner(env,leaf);
  if(!compact)for(const [x,z,s] of [[430.6,362.1,1.1],[432.3,362.9,.9],[434.6,364.1,.95]])
    for(let i=0;i<11;i++)frond(leaf,x,ground(x,z)+.5,z,i*2.4,s,{rise:.7,fall:1,width:.14,pairs:9,colour:[.06,.12,.04]});
  for(const [x,z] of [[428.3,358.4],[428.6,360.6],[422.2,357.9]])for(let i=0;i<(compact?5:9);i++)
    fernCard(fern,x,ground(x,z)+top,z,i*2.4,.9,[.3,.37,.3],{rise:.7});
  for(let i=0;i<(compact?7:13);i++){const x=511.5+i*(compact?2.9:1.5),z=364.85+.3*Math.sin(i*2.1);philodendron(leaf,x,ground(x,z)+top,z,1.35+.3*Math.sin(i*1.7),compact?6:11,i)}
  // The bed widens with the bend and stays full to the kerb stone.
  for(let i=0;i<(compact?6:12);i++){const x=517+i*(compact?1.9:.95),z=northKerb(x)-.75-.7*(i%3)*.8;if(z<364.6)continue;philodendron(leaf,x,ground(x,z)+top,z,1.05+.3*Math.sin(i*2.3),compact?5:9,i+40)}
  // Brown leaf beds on the park side of the bend.
  for(const [i,d] of [.95,1.7,2.4,3.1].entries())for(const [a,b] of [[514.8,524.2],[526.6,531]])run(a,b,k(d),top-.04*i,{h:.34,w:.46,tone:i%2?[.2,.11,.085]:[.17,.13,.07],gaps:.2,face:-1,seed:i*7+3});
  looseCrown(env,522.9,ground(522.9,377.6)+.1,377.6,1,1.5,tones.dark,4);
  travellersPalm({...env,ground:(x,z)=>ground(x,z)+top},433.4,363.4,4.6,.3);
  // Shrubs that overrun the west corner.
  for(const [x,z,i] of [[245.3,352.5,1],[245.9,356.4,2],[247.4,360.9,3],[249.6,362.7,4],[252.3,364.5,5]])looseCrown(env,x,ground(x,z)+.2,z,1.2,2.5,tones.dark,i);
}
// The lush corner between the crazy path and the curved wall: a rendered
// planter, a feathery palm, broad leaves, and roots under the banyans.
function corner(env,leaf){
  const {ground,buf,compact,walls}=env,at=(x,z,h)=>[x,ground(x,z)+h,z],render=[.25,.21,.16];
  const line=[[426.75,356.4],[427.2,358.6],[428.6,361.2],[430.8,363.1],[434,364.5]];
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],L=Math.hypot(c-a,d-b),n=[-(d-b)/L,0,(c-a)/L],p=(x,z,h,o)=>at(x+n[0]*o,z+n[2]*o,h);
    leaf.quad(p(a,b,-.1,0),p(a,b,1.05,0),p(c,d,1.05,0),p(c,d,-.1,0),n,uv,render);
    leaf.quad(p(a,b,1.05,0),p(a,b,1.05,-1),p(c,d,1.05,-1),p(c,d,1.05,0),up,uv,[.1,.1,.05]);
    walls.push([a,b,c,d]);
  }
  for(let i=0,n=compact?9:20;i<n;i++)frond(leaf,431.6+.2*Math.cos(i*2.4),ground(431.6,362.6)+2.3,362.6+.2*Math.sin(i*2.4),i*2.4,2.7+.6*(i%3)/2,
    {rise:1.1-.35*(i%3),fall:1.05,width:.15,pairs:compact?8:15,colour:[.065,.13,.05]});
  limb(env,at(431.6,362.6,.2),at(431.6,362.6,2.4),.2,.14,[.14,.11,.07],7);
  for(const [x,z,s,i] of [[428.2,362.9,1.2,1],[430,364.5,1,2],[426.9,360.3,.9,3],[433,365.1,.9,4]])philodendron(leaf,x,ground(x,z)+top,z,s,compact?6:12,i);
  const green=[.1,.2,.055];
  // Low broad leaves fill the bed from the path to the planter.
  for(const [i,[x,z]] of [[427.3,363.4],[427.1,361.9],[427,360.6],[428,363.9],[428.1,362.4],[429,363.3],[429.4,364.2],[430.3,363.9],[431.5,364.3],[433,364.6]].entries())looseCrown(env,x,ground(x,z)+.2,z,.75,.95+.2*Math.sin(i*2.1),i%2?[.14,.28,.07]:[.11,.23,.06],i+20);
  for(const [i,[x,z,r,h]] of [[427.4,364.3,.7,.8],[428.8,364.8,.7,.7],[430.6,365.1,.7,.8],[432.4,365.2,.7,.85],[434.4,365.1,.8,.95],[436.3,364.9,.8,1],
    [429.2,361.1,.8,2],[430.6,362,.8,2.1],[433.6,363.6,.8,1.9],[428,358.6,.7,1.8]].entries())looseCrown(env,x,ground(x,z)+.2,z,r,h,green.map(v=>v*(1+.3*Math.sin(i*2.3))),i);
  for(const [k,o] of [.45,1.05,1.7,2.35].entries())for(let i=0;i<4;i++){
    const a=427.6+i*2.5,z=x=>365.6-o+.18*Math.max(0,428.6-x)-(o>1.5?.1*(x-427):0);
    looseStrip(env,t=>at(a+t,z(a+t),top-.02),2.45,[0,1],{h:.62+.14*k,w:.5,tone:k%2?[.14,.28,.07]:[.1,.21,.055],seed:i*5+k,both:true});
  }
  // Buttress roots, and the thin aerial roots that hang from the boughs.
  for(const [x,z,s] of P.banyans){
    const y=ground(x,z)+top,n=compact?6:13;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n+x,c=Math.cos(a),q=Math.sin(a),r=(.9+.5*Math.sin(i*2.7))*s;
      limb(env,[x+.2*c,y+.95*s,z+.2*q],[x+.5*r*c,y+.2,z+.5*r*q],.09,.06,[.1,.08,.055],4);
      limb(env,[x+.5*r*c,y+.2,z+.5*r*q],[x+r*c,y-.06,z+r*q],.06,.02,[.1,.08,.055],4);
    }
    if(!compact)for(let i=0;i<16;i++){
      const a=i*2.4,r=.25+.06*i,X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
      limb(env,[X,y+3.6+.3*(i%4),Z],[X+.05,y+(i%3?.9+.28*(i%5):-.05),Z],.012,.016,[.2,.15,.1],3);
    }
  }
}
const bark=[[.9,1,.66],[.82,.96,.6],[.98,1.04,.66],[.76,.9,.58]];
function trees({ground}){
  const out=[];
  for(const [i,[x,z,s,lean]] of P.trees.entries()){
    const k=southKerb(x),near=k!==undefined&&z<k+3.2;
    out.push({x,z,k:0,s:s*.94,crown:i%4===2?0:1,c:bark[i%4],azimuth:i*2.4%6.28,stretch:1.3+.12*Math.sin(i*1.9),
      lift:near?.16:0,lean:[lean,.05*Math.sin(i*2.9)],drive:true});
  }
  for(const [i,[x,z,s]] of P.banyans.entries())out.push({x,z,k:0,s,crown:4,trunk:.42,c:[.56,.62,.48],azimuth:i*1.9,stretch:1.08,lift:.25,drive:true});
  for(const [i,[u,v,s,a]] of [[-.4,.3,1.5,.04],[1.1,-.8,1.35,.12],[-1.4,-1.1,1.42,-.12],[.9,1.6,1.3,.07],[-1.2,1.5,1.34,-.05]].entries())
    out.push({x:P.island.x+u,z:P.island.z+v,k:1,fanBed:true,s,c:[.82,.86,.7],azimuth:i*1.3,stretch:1,lift:-.5,lean:[a,a/2],drive:true});
  const deck=P.raised(ground);
  for(const [i,[k,x,z,s]] of P.yard.entries())if(k==='t'||k==='f')
    out.push({x,z,k:k==='f'?1:0,fanBed:k==='f'||undefined,s,crown:k==='f'?undefined:1,c:k==='f'?[.8,.84,.7]:bark[i%4],azimuth:i*2.1,stretch:1.05,lift:deck(x,z)-ground(x,z)-.05,lean:[.04*Math.sin(i*3.1),0],drive:true,yard:true});
  for(const [x,z,s] of [[245.6,350.5,1.05]])out.push({x,z,k:0,s,crown:1,c:bark[1],azimuth:x,stretch:1,lift:0,drive:true});
  return out;
}

// ---- street furniture
export function lamp(env,x,z,base){
  const {cyl,box,buf,solid,canopyLamps,lin,mats,compact}=env,y=env.ground(x,z)+base,iron='#202524';
  for(const [b,H,r,R] of compact?[[-.15,.95,.2,.1]]:[[-.15,.28,.25,.24],[.13,.12,.2,.17],[.25,.55,.15,.1],[.8,.1,.14,.11]])cyl('metal',x,y+b,z,r,H,iron,8,R);
  cyl('metal',x,y+.85,z,.065,4.6,iron,8,.05);
  if(!compact)for(const h of [2.6,4.75])cyl('metal',x,y+h,z,.085,.09,iron,8);
  const B=buf(mats.lakeGlobe?'lakeGlobe':'white',x,z),pale=lin('#f4f1e6'),n=compact?6:9,m=compact?4:6;
  const globe=(X,Y,Z,r)=>{
    const first=B.nv;
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      const t=-half+Math.PI*j/m,a=i*2*Math.PI/n,c=Math.cos(t),q=[c*Math.cos(a),Math.sin(t),c*Math.sin(a)];
      B.v(X+r*q[0],Y+r*q[1],Z+r*q[2],...q,0,0,...pale);
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=first+j*n+i,b=first+j*n+(i+1)%n;
      if(j)B.tri(a,b+n,b);
      if(j<m-1)B.tri(a,a+n,b+n);
    }
  };
  // Three globes on curled arms and the fourth on the post.
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3+x,c=Math.cos(a),s=Math.sin(a);
    limb(env,[x,y+5.1,z],[x+.28*c,y+5.18,z+.28*s],.026,.024,[.02,.025,.024],4);
    limb(env,[x+.28*c,y+5.18,z+.28*s],[x+.42*c,y+5.38,z+.42*s],.024,.022,[.02,.025,.024],4);
    globe(x+.42*c,y+5.55,z+.42*s,.18);
  }
  globe(x,y+5.85,z,.19);cyl('metal',x,y+5.44,z,.05,.24,iron,7,.07);
  solid(x,z,.36,.36);
  canopyLamps?.push({x,z,h:5.3+base,reach:11});
}
// Boards, posts and framed notices, set on the height y gives.
export function kit(env,y){
  const {box,buf,solid,walls}=env;
  const board=(name,x,h,z,yaw,w,H)=>{
    const [a,b,c,d]=cells[name],C=Math.cos(yaw),S=Math.sin(yaw),p=(u,v)=>[x+C*u*w/2,h+v*H/2,z-S*u*w/2];
    buf('driveBoards',x,z).quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),[S,0,C],[[a,b],[a,d],[c,d],[c,b]],[1,1,1]);
  };
  const both=(name,x,h,z,yaw,w,H)=>{for(const s of [0,Math.PI])board(name,x+.03*Math.sin(yaw+s),h,z+.03*Math.cos(yaw+s),yaw+s,w,H)};
  const post=(x,z,h,c,w=.07)=>{const Y=y(x,z);box('metal',x,Y-.2,z,w,h+.2,w,c);solid(x,z,.12,.12);return Y};
  const sign=(name,x,z,yaw,w,h,low,c=green,legs=2)=>{
    const Y=y(x,z),C=Math.cos(yaw),S=Math.sin(yaw);
    for(const s of legs===2?[-1,1]:[0])box('metal',x+C*s*(w/2-.03),Y-.15,z-S*s*(w/2-.03),.055,low+h+.17,.055,c,yaw);
    box('metal',x,Y+low-.03,z,w+.05,h+.06,.035,c,yaw);both(name,x,Y+low+h/2,z,yaw,w,h);
    walls.push([x-C*w/2,z+S*w/2,x+C*w/2,z-S*w/2]);
  };
  return {board,both,post,sign};
}
function furniture(env){
  const {ground,box,cyl,solid,walls}=env,y=(x,z)=>ground(x,z)+(P.bankLift(x,z)||(z<366?top:0)),{board,both,post,sign}=kit(env,y);
  // Green street names on single posts.
  for(const [x,z,yaw] of [[382,364.55,0],[525,364.5,0],[408.7,357.6,half]]){
    const Y=post(x,z,2.72,green),c=Math.cos(yaw),s=Math.sin(yaw);
    box('metal',x+.52*c,Y+2.3,z-.52*s,.98,.4,.05,green,yaw);both('name',x+.52*c,Y+2.5,z-.52*s,yaw,.94,.34);
  }
  {const x=262.4,z=364.9,Y=post(x,z,1.5,'#39434a',.05);both('blue',x,Y+1.5,z,0,.5,.34)}
  // Concrete post with the blue name, and the twin black post.
  {const x=424.6,z=362.3,Y=y(x,z);cyl('plain',x,Y-.2,z,.14,8.2,'#a9a69d',8,.095);solid(x,z,.3,.3);both('blue',x,Y+2.35,z+.17,0,.95,.66);}
  for(const x of [421.9,422.15])box('metal',x,y(422,361)-.2,361,.06,2.5,.06,'#26292a');
  both('blue',422,y(422,361)+2.05,361,0,.36,.26);solid(422,361,.4,.15);
  for(const [x,z,yaw] of [[438.1,364.9,-half],[395.3,375.1,half],[258.6,381.2,.5]]){
    const Y=post(x,z,2.95,green,.06);both('yield',x,Y+2.68,z,yaw,.68,.6);
  }
  // Park boards.
  sign('dog',280.2,379-.35,0,.42,.62,.75);sign('map',366.3,379.9,Math.PI,1.35,1,.95);
  sign('notice',372.4,379.6,0,.5,.6,.75);sign('notice',374,379.7,0,.5,.6,.75);
  sign('notice',416.9,381.2,.6,.62,.82,.9);sign('map',422.8,381,0,.9,.7,.95);
  sign('tall',413.5,375.9,Math.PI,.72,1.1,.9,'#2a3138',1);sign('ways',523.4,380.9,.2,.62,.84,.55);
  sign('ways',262.8,383.1,.3,.62,.84,.55);sign('notice',269.4,378.3,.2,.62,.8,.8,'#2456a0');
  // 停车场 on green frames at both ends of the bay.
  for(const [x,z] of [[431.6,375.7],[461.9,375.5]]){
    const Y=y(x,z);
    for(const s of [-.02,1.08])box('metal',x+s,Y-.2,z,.075,2.92-(s>.5?.55:0),.075,'#2f8c69');
    box('metal',x+.53,Y+2.66,z,1.17,.075,.075,'#2f8c69');both('park',x+.55,Y+2.3,z,0,.98,.62);solid(x,z,.15,.15);
  }
  // Two small shelters over notice boards, with red tiles.
  for(const [x,z] of [[357,382.3],[468.6,380.6]]){
    const Y=ground(x,z);
    for(const s of [-.85,.85]){box('plain',x+s,Y-.2,z,.13,2.3,.13,'#d8d3c6');solid(x+s,z,.2,.2)}
    box('plain',x,Y+.75,z,1.6,1.05,.07,green);board('notice',x-.4,Y+1.28,z-.045,Math.PI,.66,.9);board('map',x+.38,Y+1.28,z-.045,Math.PI,.72,.9);
    for(const s of [-1,1])box('tile',x,Y+2.12,z+s*.3,2.3,.07,.72,'#b4573f',0,s*.45);
    walls.push([x-.85,z,x+.85,z]);
  }
  // Small bollards, hydrant, cameras, bins.
  for(const [x,z] of [[307.4,377],[422.6,377.2],[465.2,376.9]]){
    const Y=y(x,z);cyl('metal',x,Y-.1,z,.07,.75,'#23292a',8);box('white',x,Y+.5,z,.16,.13,.16,'#e9e4cf');solid(x,z,.18,.18);
  }
  {const x=503.8,z=364.7,Y=y(x,z);cyl('metal',x,Y-.1,z,.09,.62,'#a8292a',8);cyl('metal',x,Y+.5,z,.13,.14,'#b5302f',8,.06);
    box('metal',x,Y+.3,z,.36,.1,.1,'#a8292a');solid(x,z,.3,.3)}
  for(const [x,z,yaw] of [[355.8,375.2,0],[469.3,375,Math.PI]]){
    const Y=y(x,z);cyl('white',x,Y-.2,z,.07,4.3,'#a9aca9',8,.055);box('white',x,Y+1.25,z+.1,.34,.45,.2,'#d4d5d1');
    box('white',x+.3*Math.cos(yaw),Y+3.9,z,.62,.05,.05,'#d4d5d1');box('white',x+.6*Math.cos(yaw),Y+3.72,z,.34,.13,.14,'#ececea');solid(x,z,.22,.22);
  }
  const ground2={...env,ground:(x,z)=>ground(x,z)+level};
  for(const x of [457.75,458.4])wheelie(ground2,x+4.2,374.15,'blue',1,half);
  {const x=266.8,z=379.3,Y=ground(x,z)+.1;cyl('plain',x,Y-.1,z,.27,.85,'#55605c',10);cyl('plain',x,Y+.75,z,.3,.3,'#39443f',10,.07);solid(x,z,.55,.55)}
  // Roundabout: back of the large board, navy board, poles and round plates.
  const I=P.island,Y=ground(I.x,I.z)+.3;
  for(const s of [-1,1])box('metal',I.x+.3+s*1.25,Y-.3,I.z+.6,.14,3.5,.14,'#7b8083');
  box('metal',I.x+.3,Y+1.3,I.z+.6,3.7,2.4,.09,'#8f9496');board('back',I.x+.3,Y+2.5,I.z+.66,0,3.8,2.5);board('back',I.x+.3,Y+2.5,I.z+.54,Math.PI,3.8,2.5);
  box('metal',I.x-2.3,Y-.3,I.z-1.9,.1,2.9,.1,'#285aa8');both('navy',I.x-1.55,Y+2.1,I.z-1.9,.25,1.4,.95);
  limb(env,[I.x+2.2,Y-.3,I.z-1.6],[I.x+2.9,Y+6.4,I.z-1.3],.07,.05,[.4,.41,.4],6);
  for(const [a,w] of [[.3,.56],[2.35,.56],[4.5,.56]]){
    const x=I.x+(I.r-.55)*Math.cos(a),z=I.z+(I.r-.55)*Math.sin(a);
    box('metal',x,Y-.3,z,.06,2.4,.06,green);both('round',x,Y+1.95,z,half-a,w,w);
  }
  walls.push([I.x-1.2,I.z+.6,I.x+1.8,I.z+.6]);
  // Seat stone and urn beside the garden gate.
  box('plain',430.2,ground(430.2,359.9)+.2,359.9,1.1,.45,.5,'#9d988a',.5);solid(430.2,359.9,1,.6);
  {const x=429.4,z=363.4,Y=ground(x,z)+.5;cyl('plain',x,Y-.4,z,.3,.42,'#7e7263',10);
    for(const [h,H,r,R] of [[0,.3,.17,.3],[.3,.3,.3,.33],[.6,.3,.33,.2],[.9,.09,.2,.27]])cyl('plain',x,Y+h,z,r,H,'#7d7357',12,R);solid(x,z,.7,.7)}
}
function road(env){
  const {ground,buf,mats}=env,white=paint(env,[.72,.7,.64]),yellow=paint(env,[.62,.43,.1],'plain');
  for(const [a,b] of P.yellow)for(let x=a;x<b;x+=3){
    const X=Math.min(b,x+2.86);
    if(x>434)break;
    strip(yellow,x,southKerb(x)-.13,X,southKerb(X)-.13,.13);
  }
  // Short strokes between the kerbside bays.
  for(const [side,k] of [['n',1],['s',-1]])for(const [a,b] of P.ticks[side])for(let x=a;x<=b;x+=P.ticks.pitch){
    const z=k>0?northKerb(x)+.3:southKerb(x)-.3;
    strip(white,x,z,x+.05,z+k*1.7,.1);
  }
  for(let i=0;i<=8;i++){const x=437.4+i*2.72;strip(white,x,375,x+.05,379.3,.1)}
  strip(white,436.4,374.72,459.4,374.8,.09);
  for(const [a,b,X,Z,e] of P.patches)for(let i=0,n=Math.ceil((X-a)/2.4);i<n;i++){
    const x=a+(X-a)*i/n,x2=a+(X-a)*(i+1)/n,p=(x,z)=>[x,ground(x,z)+level+.006,z];
    draped(env,'lane',[p(x,b),p(x,Z)],[p(x2,b),p(x2,Z)],worn.map(v=>v*e));
  }
  if(mats.laneIron)for(const [x,z] of P.lids){
    const q=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*.42,ground(x+u*.42,z+v*.42)+level+.012,z+v*.42]);
    buf('laneIron',x,z).quad(...q,up,uv,[1,1,1]);
  }
  for(const [x,z] of P.grates){
    const q=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*.42,ground(x+u*.42,z+v*.27)+level+.011,z+v*.27]);
    buf('kerb',x,z).quad(...q,up,[[-.42,-.27],[-.42,.27],[.42,.27],[.42,-.27]],[.5,.5,.5],inlet);
  }
  streetBarriers(env,[
    {type:'cone',at:[[418,373.5],[421.2,373.7],[423.8,373.7],[429.7,373.7],[433.8,373.6],[416,373.6]]}]);
  stripedPosts(env,[[517.6,373.9],[521.2,374],[524.9,375],[528.3,376.2]]);stripedPosts(env,[[425.7,366.45]]);
}
const lin3=([,a])=>[1,3,5].map(i=>{const v=parseInt(a.slice(i,i+2),16)/255;return v<.04045?v/12.92:((v+.055)/1.055)**2.4});
function cars({ground}){
  const models=[0,1,4,2,3,0,5,6],rgb=h=>lin3([0,h]);
  return [...P.cars.map(([x,o,dir,c,m],i)=>({x,z:centre(x)+o,s:dir*half,k:4,parkModel:m??models[i*5%8],c:rgb(c),drive:true})),
    ...P.row.map(([c,x],i)=>({x,z:377.05,s:Math.PI,k:4,parkModel:models[(i*3+1)%8],c:rgb(c),drive:true}))];
}

// Slim striped posts in concrete feet, with a red and white chain between.
export function stripedPosts(env,list){
  const {ground,box,cyl,solid}=env;
  for(const [i,[x,z]] of list.entries()){
    const y=ground(x,z)+level;box('plain',x,y,z,.28,.17,.28,'#77746a',.3*i);
    for(let k=0;k<5;k++)cyl('plain',x,y+.17+k*.13,z,.047,.13,k%2?'#26241f':'#c9951f',7);
    solid(x,z,.3,.3);
    const q=list[i+1];if(!q)continue;
    env.walls.push([x,z,...q]);
    const p=u=>{const X=x+(q[0]-x)*u,Z=z+(q[1]-z)*u;return [X,ground(X,Z)+level+.05+.66*Math.abs(2*u-1)**1.7,Z]};
    for(let k=0;k<12;k++)limb(env,p(k/12),p((k+1)/12),.016,.016,k%2?[.72,.7,.66]:[.5,.05,.04],4);
  }
}
export function lakeDrive(env){
  if(!env.roads?.[620]?.lakeDrive)return [];
  const {ground}=env;
  materials(env);
  terraces(env,ground);
  growth(env,ground);
  yard(env,ground);
  edges(env);
  paths(env);
  beds(env,ground);
  furniture(env);
  road(env);
  for(const [x,z] of P.lamps)lamp(env,x,z,P.bankLift(x,z));
  for(const {x,z,k} of trees(env))if(k<2)env.solid(x,z,.34,.34);
  return [...trees(env),...cars(env)];
}
