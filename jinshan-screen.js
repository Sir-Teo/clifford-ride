// West edge of the northbound 金山大道西 lanes. The return from road 430
// rejoins before the first panel, 28 m from the start.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {at} from './road-surface.js';

const start=28,end=376;
const matches=r=>r?.w===11&&r.p?.[0]?.join()==='622.5,-1183.4'&&r.p[8]?.join()==='782,-1517.5';

// Clear the default plants, lamps and benches along the edge where
// the concrete barrier and service strip replace the sidewalk.
export function jinshanScreenAt(x,z,r){
  if(x<620||x>786||z> -1204||z< -1525||!matches(r))return false;
  for(let i=1;i<=9;i++){
    const [a,b]=r.p[i-1],[c,d]=r.p[i],l=r.L[i]-r.L[i-1];
    const u=(c-a)/l,v=(d-b)/l,t=(x-a)*u+(z-b)*v;
    if(t< -1||t>l+1)continue;
    const o=(z-b)*u-(x-a)*v,s=r.L[i-1]+t;
    if(s>=start-.5&&s<=end+.5&&o< -5&&o> -10.4)return true;
  }
  return false;
}


// The top half of one small sheet is welded wire with heavier perimeter
// bars. The solid lower half carries dark runoff and a dusty tyre stripe.
function materials({cv,tx,mats,rng,night}){
  const r=rng(188430),[sheet,g]=cv(512,512);
  g.fillStyle='#348459';
  for(let i=0;i<35;i++)g.fillRect(i*15,0,1.75,243);
  for(let i=0;i<10;i++)g.fillRect(0,i*26,512,2);
  g.fillStyle='#297452';
  for(const x of [2,506])g.fillRect(x,0,5,245);
  for(const y of [5,121,236])g.fillRect(0,y,512,5);
  g.fillStyle='#82b796';
  for(const y of [4,120,235])g.fillRect(0,y,512,1.2);
  g.fillStyle='#4b5b4a';
  for(const y of [13,126,230])for(const x of [2,500])g.fillRect(x,y,10,4);
  const tone=g.createLinearGradient(0,256,0,512);
  for(const [t,c] of [[0,'#746d5f'],[.09,'#a59b8e'],[.34,'#c8b9a7'],[.71,'#cabda9'],
    [.79,'#ad9c88'],[.92,'#938473'],[1,'#cebca7']])tone.addColorStop(t,c);
  g.fillStyle=tone;g.fillRect(0,256,512,256);
  for(let j=0;j<290;j++){
    g.fillStyle='rgba(74,69,53,'+(.03+r()*.083)+')';
    g.fillRect(r()*512,257,1+r()*6,7+122*r()**3);
  }
  for(let j=0;j<4900;j++){
    g.fillStyle=r()>.5?'#433e3318':'#ebeadd1c';
    g.fillRect(r()*512,256+r()*256,1+r()*2,1+r());
  }
  g.fillStyle='#413b3333';g.fillRect(2,256,2,256);
  mats.jinshanPanel=new MeshStandardMaterial({map:tx(sheet),alphaTest:.24,
    alphaToCoverage:true,vertexColors:true,roughness:.89,side:DoubleSide});
  // Slender leaning blades and pale seed heads in the gaps behind the wire.
  const [blades,f]=cv(256,384);
  for(let j=0;j<350;j++){
    const x=96+r()*64,s=r()*2-1,h=(1-.53*Math.abs(s))*(.44+r()*.54);
    const X=x+s*95,Y=384*(1-h),gold=j<56;
    f.strokeStyle='hsl('+(gold?40+r()*14:63+r()*28)+',32%,'+(34+r()*24)+ '%)';
    f.lineWidth=gold?1.5:1+r()*3;
    f.beginPath();f.moveTo(x,384);f.quadraticCurveTo(x+21*s,Y+9,X,Y);f.stroke();
    if(gold){
      f.strokeStyle='#c9ba88';f.lineWidth=1.3;
      for(let i=0;i<21;i++){
        const y=Y+i*.93;
        f.beginPath();f.moveTo(X+i*s*.42,y);
        f.lineTo(X+i*s*.42+(r()-.5)*9,y-7);f.stroke();
      }
    }
  }
  mats.jinshanGrass=new MeshStandardMaterial({map:tx(blades),alphaTest:.275,
    alphaToCoverage:true,vertexColors:true,roughness:.89,side:DoubleSide});
  const lens=mats.jinshanLens=new MeshStandardMaterial({color:0xf8efe2,emissive:0xffe6bc,
    emissiveIntensity:.02,roughness:.48,side:DoubleSide});
  night.push([lens,2.1,.02]);
}

// Westward offsets are positive here. At a node, both neighbouring spans
// share a mitre, including on the bend beside the tunnel merge.
function station(W,r,s){
  const [x,z]=at(r,s),a=at(r,s-.34),b=at(r,s+.34);
  const length=Math.hypot(a[2]+b[2],a[3]+b[3]);
  const u=(a[2]+b[2])/length,v=(a[3]+b[3])/length,m=1/(u*b[2]+v*b[3]);
  const h=W.ground(x+5.5*v*m,z-5.5*u*m)+W.roadY(r.c);
  const p=(w,y,t=0)=>[x+w*v*m+t*u,h+y,z-w*u*m+t*v];
  return {x,z,u,v,p,s,h};
}

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const layout=[[5.65,-.28],[5.65,.086],[5.814,.35],[5.87,1.232],[5.905,1.269],
  [6.146,1.269],[6.19,.382],[6.27,-.4]];
const slot=178,lip=1.08;
function paving({buf,walls,ground},a,b,opening){
  const [x,,z]=a.p(5.65,0),[X,,Z]=b.p(5.65,0);
  const normal=[-a.v,0,a.u],back=[a.v,0,-a.u],len=b.s-a.s;
  // The longitudinal grade changes sign here, and there is substantial
  // camber across the lane. Keep the edge paint and drain on the tarmac.
  function asphalt(w,s,h){
    const t=(s-a.s)/len;
    const A=a.p(w,0),B=b.p(w,0),x=A[0]+t*(B[0]-A[0]),z=A[2]+t*(B[2]-A[2]);
    return [x,ground(x,z)+.18+h,z];
  }
  function stripe(m,w,W,s,S,h,tint){
    buf(m,x,z).quad(asphalt(w,s,h),asphalt(w,S,h),asphalt(W,S,h),asphalt(W,s,h),up,uv,tint);
  }
  const corners=(w,h,W,H)=>[a.p(w,h),b.p(w,h),b.p(W,H),a.p(W,H)];
  const run=(m,w,h,W,H,n,c,tex=uv,shade)=>
    buf(m,x,z).quad(...corners(w,h,W,H),n,tex,c,undefined,shade);
  // Narrow strip of crushed stone with two weathered margins.
  run('plain',5.455,-.015,5.725,.008,up,[.46,.409,.33]);
  run('plain',5.72,.006,8.97,-.307,up,[.268,.232,.136],[[0,0],[len,0],[len,3.5],[0,3.5]]);
  walls.push([x,z,X,Z]);
  if(!opening){
    const shade=.531+.056*Math.sin(a.s*.44);
    stripe('white',5.321,5.431,a.s,b.s,.018,[.623,.581,.513]);
    const texture=[[.008,.009],[.997,.009],[.997,.486],[.008,.486]];
    for(let j=0;j<layout.length-1;j++){
      const front=j<3,top=j===3||j===4;
      if(j===2)run('jinshanPanel',...layout[j],...layout[j+1],normal,[shade,shade*.984,shade*1.057],texture);
      else run('plain',...layout[j],...layout[j+1],front?normal:top?up:back,
        top?[.487,.431,.39]:[.294,.235,.211],uv,j===0?[.55,.55,1,1]:undefined);
    }
    // Expansion joints and the small rusty fixings seen on the wall face.
    if(Math.floor(a.s/12)!==Math.floor(b.s/12)){
      const patch=(w,h,W,H,d,D,c)=>buf('metal',x,z).quad(
        a.p(w,h,d),a.p(w,h,D),a.p(W,H,D),a.p(W,H,d),normal,uv,c);
      patch(5.808,.35,5.864,1.232,0,.023,[.109,.106,.091]);
      patch(5.832,.785,5.84,.94,.356,.394,[.153,.095,.053]);
    }
    if(a.s===start||b.s===end||b.s===slot-lip||a.s===slot+lip){
      const near=a.s===start||a.s===slot+lip,q=near?a:b,k=near?-1:1;
      const face=layout.map(p=>q.p(...p));
      for(let j=0;j<3;j++)
        buf('plain',x,z).quad(face[j],face[7-j],face[6-j],face[j+1],
          [k*q.u,0,k*q.v],uv,[.51,.43,.355]);
    }
  }else{
    // Drain cover in front of the gap. It stays flush with the street.
    stripe('plain',4.94,5.759,a.s,b.s,.026,[.348,.312,.273]);
    for(let i=0;i<8;i++){
      const t=a.s+.126+i*.266;
      stripe('metal',4.94,5.72,t,t+.024,.034,[.076,.067,.046]);
    }
  }
  // The free-standing welded mesh continues across the opening. The
  // taller pale screen on the far side leaves sections open to the sky.
  run('jinshanPanel',6.395,.122,6.395,2.293,normal,[1,1,1],
    [[.002,.53],[.998,.53],[.998,.992],[.002,.992]]);
  run('metal',6.37,2.259,6.37,2.303,normal,[.043,.223,.094]);
  const edge=a.p(6.395,-.04);
  buf('metal',x,z).quad(a.p(6.363,-.04,-.03),a.p(6.363,-.04,.03),
    a.p(6.363,2.346,.03),a.p(6.363,2.346,-.03),normal,uv,[.054,.194,.083]);
  buf('metal',x,z).quad(edge,a.p(6.47,-.04),a.p(6.47,2.346),a.p(6.395,2.346),
    [a.u,0,a.v],uv,[.052,.161,.082]);
  if(a.s>76&&a.s<283){
    run('plain',8.91,-1.08,8.91,1.41,normal,[.632,.555,.46]);
    if(a.s<201||a.s>214){
      run('plain',8.89,1.41,8.89,2.39,normal,[.606,.846,.748]);
      for(const h of [1.41,2.36])run('metal',8.855,h,8.855,h+.05,normal,[.035,.177,.105]);
      buf('metal',x,z).quad(a.p(8.85,1.375,-.03),a.p(8.85,1.375,.03),
        a.p(8.85,2.426,.03),a.p(8.85,2.426,-.03),normal,uv,[.068,.247,.157]);
    }
  }
}

function vergeGrass({buf},row,w,h,r,compact){
  const [x,y,z]=row.p(w,.59-.107*w),batch=buf('jinshanGrass',x,z);
  const width=Math.min(h*.39,.797),heading=Math.atan2(row.v,row.u);
  for(let i=0;i<(compact?3:5);i++){
    const a=heading+i*2.07+r()*.49,stretch=h*(.82+r()*.205);
    const d=width*Math.cos(a),e=width*Math.sin(a);
    const X=x+r()*.27-.135,Z=z+r()*.27-.135;
    const p=(s,t)=>[X+d*s+.14*t,y+t*stretch,Z+e*s+.054*t];
    const col=i%2?[.78,.895,.67]:[.998,.91,.716];
    const side=Math.cos(a-heading)<0?-.46:.46;
    batch.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),
      [-side*Math.sin(a),.888,side*Math.cos(a)],uv,col,undefined,[.35,.35,1,1]);
  }
}

function mast({box,beam,cyl,V},row,compact){
  const w=6.864,white='#e6e5da',top=8.68;
  const [x,y,z]=row.p(w,-.144),a=Math.atan2(-row.u,-row.v);
  box('plain',x,y,z,.58,.218,.53,'#797771',a);
  cyl('metal',x,y+.184,z,.145,.39,'#90918b',8,.132);
  cyl('white',x,y+.478,z,.101,top-.334,white,compact?6:10,.054);
  // A swept quarter turn leading to a slim, slightly dipped LED head.
  let p=V(...row.p(w,top));
  for(let j=1;j<=6;j++){
    const t=Math.PI*j/12;
    const next=V(...row.p(w-.74*(1-Math.cos(t)),top+.74*Math.sin(t)));
    beam('white',p,next,.087,.088,white);
    p=next;
  }
  beam('white',p,V(...row.p(w-1.71,top+.71)),.079,.082,white);
  box('metal',...row.p(w-2.015,top+.612),.84,.14,.35,'#757977',a);
  box('jinshanLens',...row.p(w-2.065,top+.574),.671,.047,.301,'#f2eee3',a);
}

export function jinshanScreen(W,route,compact){
  const r=W.roads[188];
  if(!route||!matches(r))return;
  materials(W);
  const stops=[start,...r.L.filter(s=>s>start&&s<end),slot-lip,slot+lip,end].sort((a,b)=>a-b);
  for(let j=1;j<stops.length;j++){
    const a=stops[j-1],b=stops[j],n=Math.ceil((b-a)/3.06);
    let prev=station(W,r,a);
    for(let i=1;i<=n;i++){
      const row=station(W,r,i===n?b:a+(b-a)*i/n);
      paving(W,prev,row,a===slot-lip);
      prev=row;
    }
  }
  const random=W.rng(188291),blades=W.rng(188182);
  const banks=[[29,41],[57,74],[113,128],[157,160],[173,179],[182,187],[215,221],
    [267,296],[324,332],[351,357],[363,375]];
  for(const [a,b] of banks)for(let s=a;s<b;s+=.57+random()*1.1){
    const h=1.58+random()*1.71;
    vergeGrass(W,station(W,r,s),7+random()*1.38,h,blades,compact);
  }
  vergeGrass(W,station(W,r,slot),6.676,3.4,blades,compact);
  for(const s of [45,83,121,158,196,235,273,312,351])mast(W,station(W,r,s),compact);
  if(route.motorway&&W.sign)gantry(W,route.motorway,compact);
}

// The 25 January 2021 photographs show the expressway directions above
// the east bore, separate from the local blue service sign farther on.
function directions(panel){
  return (g,w,h)=>{
    const green='#12524b',white='#f2f5e8';
    g.scale(w/480,h/380);
    const rect=(c,...p)=>{g.fillStyle=c;g.fillRect(...p)};
    const text=(s,x,y,size,width,c=white)=>{
      g.font='bold '+size+'px "PingFang SC", "Microsoft YaHei", sans-serif';
      g.fillStyle=c;g.fillText(s,x,y,width);
    };
    g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=5;g.strokeStyle=white;g.strokeRect(6,6,468,368);
    function shield(x,y,name,provincial){
      rect(white,x-56,y-51,112,102);
      rect(green,x-53,y-48,106,96);
      rect(provincial?'#cd9f42':'#922837',x-53,y-48,106,21);
      text(provincial?'广东高速':'国家高速',x,y-37,15,99);
      text(name,x,y+11,47,99);
    }
    function pair(x,y,zh,en,width){
      text(zh,x,y,54,width);text(en,x,y+44,24,width);
    }
    if(panel===0){
      pair(88,68,'南村','Nancun',133);shield(241,83,'G1508',false);
      pair(393,68,'黄埔','Huangpu',135);
      shield(72,211,'S3',true);pair(183,186,'深圳','Shenzhen',98);
      shield(299,211,'G0425',false);pair(411,186,'珠海','Zhuhai',101);
      text('⬆',240,316,73,72);
    }else if(panel===1){
      g.lineWidth=2;g.strokeRect(18,24,223,118);
      rect('#204176',248,24,212,118);rect('#552f26',19,150,183,111);
      pair(129,72,'新光快速路','Xinguang Expressway',207);
      pair(356,72,'番禺大道','Panyu Avenue',186);
      pair(111,188,'广州长隆','Guangzhou Chimelong',163);
      shield(283,207,'S73',true);text('南沙',410,216,55,108);
      text('500 m',161,315,59,154);text('⬈',341,315,85,84);
    }else{
      text('番 禺',98,108,104,149);text('出 口',98,261,104,149);
      g.fillStyle=white;g.beginPath();g.ellipse(324,190,136,155,0,0,7);g.fill();
      text('18',324,192,230,207,green);
    }
  };
}

function gantry({box,beam,sign,V,ground},cut,compact){
  const q=cut.section(cut.length-4.8),{x,z,u,v}=q,angle=Math.atan2(-u,-v);
  const p=(o,h,t=0)=>[x-v*o+u*t,h,z+u*o+v*t];
  const y=o=>ground(x-v*o,z+u*o);
  const base=Math.max(y(0),y(14.5))+.24,centre=base+7.91;
  const steel='#666b6b',dark='#4f5657';
  const bar=(a,b,d=.116)=>beam('metal',V(...a),V(...b),d,d,steel);
  for(const o of [0,14.54]){
    const foot=y(o)-.72,step=(centre-.71-foot)/6;
    box('plain',...p(o,foot),.67,1.14,1.63,'#928e84',angle);
    for(const t of [-.52,.52])bar(p(o,foot,t),p(o,centre-.66,t),.244);
    for(let i=0;i<6;i++){
      const h=foot+step*i,t=i%2?.52:-.52;
      bar(p(o,h,t),p(o,h+step,-t),.132);
      bar(p(o,h,t),p(o,h,-t),.096);
    }
    box('metal',...p(o,centre-.86),.68,.18,1.64,dark,angle);
  }
  for(const t of [-.54,.54]){
    for(const h of [centre-.68,centre+.68])bar(p(-.29,h,t),p(14.83,h,t),.148);
    for(let i=0;i<24;i++){
      const o=-.29+i*.63,a=i%2?.68:-.68;
      bar(p(o,centre+a,t),p(o+.63,centre-a,t),.087);
      if(i%3===0)bar(p(o,centre+a,t),p(o,centre+a,-t),.101);
    }
  }
  for(const [i,o,h,w,H] of [[0,3.98,centre,4.58,3.73],[1,9.12,centre,5.12,3.79],
    [2,10.516,centre+2.451,2.33,1.036]]){
    box('metal',...p(o,h-H/2,-.726),w+.05,H+.05,.158,dark,angle);
    sign('',...p(o,h,-.815),angle,w,H,{bg:'#12524b',glow:.08,pixelsPerMetre:compact?92:132,draw:directions(i)});
  }
}
