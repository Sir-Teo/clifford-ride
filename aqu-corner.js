// 福祥八街 and 福祥十街. The sign at Eighth Street faces north,
// the plate at Tenth faces south. (x,z) anchors the newer blue post.
import {MeshStandardMaterial} from './lib/three.module.min.js';
import {aquVerge,palmSeat} from './aqu-verges.js';
const font='"Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
const steel='#9ba4a7',green='#25826c',white='#f6f7f0';
function text(g,label,x,y,size,color=white,family=font){
  g.font='600 '+size+'px '+family;
  g.fillStyle=color;
  g.fillText(label,x,y);
}

function municipal(g,w,h,n){
  g.scale(w/400,h/126);
  const blue='#0d63a0';
  g.fillStyle=blue;g.fillRect(0,0,400,126);
  const name=n===8?'祈福福祥八街':'祈福福祥十街';
  [...name].forEach((t,i)=>text(g,t,47+61*i,28,34));
  text(g,'QIFU  FUXIANG  '+n+'  JIE',200,67,21,white,'sans-serif');
  g.fillStyle=white;g.fillRect(0,82,400,44);
  for(const d of [-1,1]){
    const east=n===8?d<0:d>0,x=200+d*88;
    text(g,east?'福 祥 路':'福 临 路',x,94,19,blue);
    text(g,east?'FUXIANG LU':'FULIN LU',x,114,13,blue,'sans-serif');
    const a=200+d*177;
    g.fillStyle=blue;g.beginPath();g.arc(a,104,16,0,Math.PI*2);g.fill();
    g.fillStyle=white;g.beginPath();
    for(const [u,v] of [[-11,-4],[1,-4],[1,-9],[12,0],[1,9],[1,4],[-11,4]])
      g.lineTo(a+d*u,104+v);
    g.closePath();g.fill();
  }
}

function eighth(g,w,h){
  g.scale(w/242,h/104);
  g.fillStyle='#127053';g.fillRect(0,0,242,104);
  g.lineWidth=3;g.strokeStyle=white;g.strokeRect(2,2,238,100);
  g.fillStyle=white;g.fillRect(54,2,3,100);
  text(g,'◇',28,32,42,white,'sans-serif');
  text(g,'A',28,78,34,white,'sans-serif');
  text(g,'第 八 街',149,32,33);
  text(g,'E I G H T H',149,79,19,white,'sans-serif');
}

function forward(g,w,h){
  g.scale(w/100,h/100);
  function disc(r,c){
    g.beginPath();g.arc(50,50,r,0,2*Math.PI);g.fillStyle=c;g.fill();
  }
  disc(50,steel);disc(48,white);disc(46,'#1f538a');
  g.beginPath();
  for(const [x,y] of [[42,86],[42,42],[26,47],[50,13],[74,47],[58,42],[58,86]])g.lineTo(x,y);
  g.closePath();g.fillStyle=white;g.fill();
}

// The lower disc resolves to a black 20 with a red rim in the native
// Eighth Street photograph. Its position is relative to the blue arrow.
function limit(g,w,h){
  g.scale(w/100,h/100);
  for(const [r,color] of [[50,steel],[49,'#c83d2d'],[42,'#f1eee1']]){
    g.beginPath();g.arc(50,50,r,0,2*Math.PI);g.fillStyle=color;g.fill();
  }
  text(g,'20',50,53,52,'#222321','sans-serif');
}

// Vertical disc with an unpainted metal back, rolled edge and a
// reflective stripe. It remains visible when approached from behind.
function noEntry({buf,lin,box},x,y,z){
  const b=buf('metal',x,z),rim=lin('#afb5b0'),red=lin('#e34237'),r=.39;
  const front=b.v(x,y,z+.014,0,0,1,0,0,...red);
  const rear=b.v(x,y,z-.014,0,0,-1,0,0,...rim);
  for(let i=0;i<=32;i++){
    const a=Math.PI*i/16,c=Math.cos(a),s=Math.sin(a),X=x+r*c,Y=y+r*s;
    const j=b.v(X,Y,z+.014,0,0,1,0,0,...red);
    b.v(X,Y,z-.014,0,0,-1,0,0,...rim);
    b.v(X,Y,z+.014,c,s,0,0,0,...rim);
    b.v(X,Y,z-.014,c,s,0,0,0,...rim);
    if(i)b.tri(front,j-4,j,rear,j+1,j-3,j-2,j-1,j+3,j-2,j+3,j+2);
  }
  box('white',x,y-.066,z+.016,.623,.132,.004,'#fffaf1');
  for(const h of [-.25,.25])box('metal',x,y+h,z+.018,.016,.016,.009,'#714f42');
}

function globe({ball,buf,lin,mats,night},x,y,z){
  const r=.195,c='#fff5d8';
  if(ball)return ball('white',x,y,z,r,c);
  // Compact receives a lamp sampled from the common window sheet.
  // Full mode needs an emissive globe to match it after dusk.
  if(!mats.aquGlobe){
    mats.aquGlobe=new MeshStandardMaterial({vertexColors:true,roughness:.39,
      emissive:0xffd098,emissiveIntensity:0});
    night.push([mats.aquGlobe,1.73,0]);
  }
  const b=buf('aquGlobe',x,z),tint=lin(c);
  for(let i=0;i<=10;i++)for(let j=0;j<=16;j++){
    const a=i*Math.PI/10,t=j*Math.PI/8;
    const u=Math.sin(a)*Math.sin(t),v=Math.cos(a),w=Math.sin(a)*Math.cos(t);
    const k=b.v(x+r*u,y+r*v,z+r*w,u,v,w,0,0,...tint);
    if(!i||!j)continue;
    if(i<10)b.tri(k-18,k-1,k);
    if(i>1)b.tri(k-18,k,k-17);
  }
}

// Slender potted fan palm visible beside the Tenth Street sign.
function planter({cyl,box,buf,lin},x,y,z){
  cyl('plain',x,y,z,.185,.06,'#714d30',20);
  cyl('plain',x,y+.06,z,.18,.38,'#986942',20,.26);
  cyl('plain',x,y+.425,z,.28,.058,'#795331',20,.275);
  for(let i=0;i<3;i++)cyl('plain',x,y+.328+i*.033,z,.242+i*.007,.012,'#bd9261',20);
  cyl('plain',x,y+.481,z,.246,.007,'#42362b',20);
  const batch=buf('white',x,z);
  for(let i=0;i<13;i++){
    const angle=i*2.4,nx=Math.cos(angle),nz=-Math.sin(angle);
    const reach=.117+.106*(i%4),rise=.22+(i%5)*.213;
    const X=x+nx*reach,Z=z+nz*reach,Y=y+.48+rise;
    box('plain',(X+x)/2,y+.48+rise/2-Math.hypot(reach,rise)/2,(Z+z)/2,
      .014,Math.hypot(reach,rise),.014,'#737136',angle,0,-Math.atan2(reach,rise));
    const color=['#6f8e31','#537320','#92a93f','#486a29'][i%4];
    const leaf=(u,v,d)=>[X+nz*u+nx*d,Y+v,Z-nx*u+nz*d];
    for(let j=-8;j<=8;j++){
      const a=j*.137,length=.237+.053*Math.sin(i*5+j*3);
      const s=Math.sin(a),c=Math.cos(a),p=length*.53;
      const tint=lin(j%2?color:'#698931');
      const k=batch.v(...leaf(0,0,0),nx*.8,.6,nz*.8,0,0,...tint);
      for(const side of [-1,1])batch.v(...leaf(p*s+side*.011*c,p*c-side*.011*s,.035),
        nx*.8,.6,nz*.8,0,0,...tint);
      batch.v(...leaf(length*s,length*c-.04,.136),nx*.6,.8,nz*.6,0,0,...tint);
      batch.tri(k,k+1,k+2,k+1,k+3,k+2,k,k+2,k+1,k+1,k+2,k+3);
    }
  }
}

export function fuxiangCorner(env,n,x,z){
  const {ground,box,cyl,sign,walls}=env;
  aquVerge(env,n);
  const facing=n===8?-1:1,yaw=n===8?Math.PI:0;
  function foot(X,Z,r){
    for(const d of [-r,r])walls.push([X-r,Z+d,X+r,Z+d],[X+d,Z-r,X+d,Z+r]);
    return ground(X,Z)+.07;
  }
  function board(X,Y,Z,w,h,c,draw){
    box('metal',X,Y-h/2,Z,w,h,.032,c);
    sign('',X,Y,Z+facing*.019,yaw,w,h,{fg:white,glow:.15,day:.05,streetPlate:true,pixelsPerMetre:200,draw});
  }

  const y=foot(x,z,.067);
  box('metal',x,y-.18,z,.116,2.46,.106,steel);
  box('metal',x,y+1.46,z,.12,.485,.112,'#0d5793');
  box('metal',x,y-.07,z,.184,.14,.164,'#7f8483');
  board(x,y+2.145,z+facing*.076,1.84,.58,'#0d63a0',(g,w,h)=>municipal(g,w,h,n));
  // Striped mounting bracket between the two directional arrows.
  box('metal',x,y+1.85,z+facing*.108,.128,.212,.026,steel);
  for(let i=0;i<4;i++)box('metal',x,y+1.877+i*.046,z+facing*.123,.13,.015,.005,'#35414b');

  if(n===8){
    const X=x-1.38,Z=z+.01,h=foot(X,Z,.061);
    cyl('metal',X,h-.16,Z,.051,3.235,green,14);
    box('metal',X+.588,h+3.018,Z,1.197,.092,.096,green);
    for(const d of [.244,1.002])box('metal',X+d,h+2.91,Z,.027,.12,.035,'#56625b');
    board(X+.623,h+2.718,Z,1.022,.438,'#166850',eighth);
    const L=x+1.7,D=z+.09,H=foot(L,D,.058);
    cyl('metal',L,H-.16,D,.031,2.44,'#25282b',12);
    cyl('metal',L,H+2.237,D,.055,.071,'#25282b',16,.096);
    globe(env,L,H+2.47,D);
    env.canopyLamps?.push({x:L,z:D,h:H+2.47-ground(L,D)});
    // Both discs face the junction, perpendicular to the nameplates.
    const A=x-2.25,B=z-.18,C=foot(A,B,.052);
    cyl('metal',A,C-.15,B,.042,2.845,green,12);
    for(const [h,d,draw] of [[2.39,.74,forward],[1.664,.67,limit]]){
      sign('',A-.064,C+h,B,-Math.PI/2,d,d,{draw,glow:.15,day:.05,streetPlate:true});
      sign('',A-.045,C+h,B,Math.PI/2,d,d,{draw(g,w,h){
        g.beginPath();g.arc(w/2,h/2,w/2,0,Math.PI*2);g.fillStyle=steel;g.fill();
      }});
      for(const t of [-.148,.148])box('metal',A-.005,C+h+t,B,.083,.035,.48,steel);
    }
  }else{
    const X=x-1.38,Z=z+.14,h=foot(X,Z,.056);
    cyl('metal',X,h-.16,Z,.047,2.59,green,14);
    for(const t of [1.925,2.425])box('metal',X,h+t,Z+.035,.114,.042,.063,steel);
    noEntry(env,X,h+2.183,Z+.084);
    planter(env,...palmSeat(ground));
  }
}
