import {poolWalls,poolTrees} from './academy-site.js';
// The long white strip in the overhead view is an open spectator stand.
// Its exposed stairs, low end walls and turquoise railings are visible
// in the two reciprocal pool photographs linked in docs/academy.md.
import {MeshStandardMaterial,Vector2} from './lib/three.module.min.js';

const X=345.8,Z=-261,w=25,d=50,left=375,back=386,north=-257,south=-216;
const cream='#e8e1d2',steel='#487f82',silk='#9ca8a8',grey='#b4a891';
const poolY=g=>g(359,-236)+.125;

function poolTiles(g){
  const h=1024;
  // The lane lines lie below the highlights of the water normal map.
  g.fillStyle='#75c2d7';g.fillRect(0,0,512,h);
  for(let i=0;i<32;i++){
    g.fillStyle=i%2?'#70bed3':'#79c5d8';
    g.fillRect(i*16,0,16,h);
  }
  g.fillStyle='rgba(28,113,144,.32)';
  for(let i=0;i<512;i+=5.12)g.fillRect(i,0,.64,h);
  for(let i=0;i<1024;i+=5.12)g.fillRect(0,i,512,.64);
  for(let i=0;i<10;i++){
    const u=(i+.5)*51.2;
    g.fillStyle='#134971';g.fillRect(u-2.3,40,4.6,h-80);
    for(const v of [40,h-40])g.fillRect(u-10.25,v-2,20.5,4);
  }
}

function competitionPool(W,y){
  if(W.mats&&!W.mats.lapWater){
    const [c,g]=W.cv(512,1024);
    poolTiles(g);
    W.mats.lapWater=new MeshStandardMaterial({map:W.tx(c),normalMap:W.waterMat.normalMap,
      normalScale:new Vector2(.18,.17),roughness:.11,metalness:.13,envMapIntensity:1.19});
  }
  const plane=W.buf('lapWater',X,Z);
  plane.quad([X,y,Z],[X,y,Z+d],[X+w,y,Z+d],[X+w,y,Z],
    [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[1,1,1]);
  const box=(x,h,z,a,b,c,t,m='plain',ry=0,rx=0)=>W.box(m,x,y+h,z,a,b,c,t,ry,rx);
  W.solid(X+w/2,Z+d/2,w+1.5,d+1.55);
  // Lane floats, starting platforms and metal steps at the ends of the pool.
  for(const s of [-1,1]){
    const x=X+w*(1+s)/2,z=Z+d*(1+s)/2;
    box(x+s*.185,-.19,Z+25,.37,.283,50.6,'#c3d6d4');
    box(x+s*.45,.07,Z+25,.19,.02,50.72,silk,'metal');
    box(X+12.5,-.19,z+s*.172,25,.283,.344,'#c3d6d4');
    box(X+12.5,.065,z+s*.49,25,.025,.265,silk,'metal');
    for(let j=0;j<10;j++){
      const u=X+1.25+2.5*j;
      box(u,.084,z+s*.37,.31,.351,.32,'#637f89','metal');
      box(u,.42,z+s*.295,.64,.085,.77,'#d6e4e7','white',0,-.085*s);
      box(u,.492,z+s*.296,.57,.02,.69,'#80b7cb','plain',0,-.085*s);
    }
    for(let j=1;j<10;j++)box(X+j*2.5,.007,z-s*2.45,.05,.03,4.9,'#ce6441');
    for(const v of [-255,-217])for(const a of [-.265,.265]){
      const u=x+s*.235;
      for(const side of [-1,1])W.cyl('metal',u+side*.32,y+.058,v+a,.031,.56,silk,8);
      for(let i=0;i<8;i++){
        const q=(i+.5)*Math.PI/8;
        W.box('metal',u+.32*Math.cos(q),y+.586+.32*Math.sin(q),v+a,
          .142,.062,.062,silk,0,0,q+Math.PI/2);
      }
    }
  }
  for(let i=1;i<10;i++)
    box(X+2.5*i,.007,Z+25,.05,.027,40.2,i===4||i===6?'#dcc477':'#3e86ac');
}

function bleachers(W,y){
  const box=(x,h,z,a,b,c,col,m='plain',rz=0)=>W.box(m,x,y+h,z,a,b,c,col,0,0,rz);
  const step=(back-left)/18,rise=.308,top=18*rise;
  W.solid(380.5,-236.5,11,41);
  for(let i=0;i<18;i++){
    const x=left+(i+.5)*step,h=(i+1)*rise;
    box(x,-.42,-236.5,step+.001,h+.42,41,i%2?'#beb29c':'#c4b8a3');
    box(x-step/2,h-.048,-236.5,.085,.052,41,'#d9d0bb');
    // Half steps on the two stair runs between the seating banks.
    for(const z of [-247.5,-225.5]){
      box(x-step*.75,h-rise-.01,z,step/2,.01+rise/2,1.4,cream);
      box(x-step*.95,h-rise/2,z,.053,.012,1.4,'#bc9357');
    }
  }
  // The white rear parapet has seven separated panels, with rail across the gaps.
  for(let j=0;j<7;j++){
    const z=north+(j+.5)*41/7;
    box(back-.17,top-.03,z,.26,1.05,4.68,cream);
    box(back-.17,top+1.02,z,.33,.07,4.78,'#f8f5e9');
  }
  for(const x of [left-.11,back-.26]){
    const base=x<left?-.05:top;
    for(let j=0;j<=36;j++)box(x,base,north+j*41/36,.042,1.06,.046,steel,'metal');
    for(const h of [.4,.68,1.04])box(x,base+h,-236.5,.044,.044,41.14,steel,'metal');
  }
  for(const z of [north+.13,south-.13]){
    for(let j=0;j<18;j++)box(left+step*(j+.5),rise*(j+1),z,.04,1.07,.04,steel,'metal');
    for(const h of [.41,.7,1.085])box(380.5,top/2+h+.13,z,Math.hypot(11,top),.041,.045,steel,'metal',Math.atan2(top,11));
  }
  for(const z of [-254.9,-245.7,-236.5,-227.3,-218.1]){
    box(386.12,-.41,z,.3,top+.59,.58,cream);
    // Low service cabinets and exposed vents along the rear.
    box(386.42,.27,z+.54,.51,.71,.95,'#b9b7ae');
    for(let i=0;i<6;i++)box(386.69,.41+i*.082,z+.54,.04,.023,.75,'#7e8684','metal');
  }
}

export function makeSchoolPool(W){
  const y=poolY(W.ground);
  W.patch(341.5,-268.5,389,-200.5,16,(g,w,d)=>{
    g.fillStyle='#dfcfb8';g.fillRect(0,0,w,d);
    g.fillStyle='rgba(123,87,64,.35)';
    for(let x=0;x<w;x+=.55)g.fillRect(x,0,.027,d);
    for(let z=0;z<d;z+=.55)g.fillRect(0,z,w,.027);
    for(const x of [3,30.45])for(let z=5.8;z<59;z+=.13){
      g.fillStyle='#776e60';g.fillRect(x,z,.32,.042);
    }
    // The pavement uses a depth bias. Cut out the water and a few
    // centimetres under the coping to avoid paving over distant lanes.
    g.clearRect(X-341.5-.1,Z+268.5-.1,25.2,50.2);
  },.079);
  competitionPool(W,y);bleachers(W,y);
  for(const [x,z,dx,dz,n]of poolWalls){
    for(let i=0;i<=n;i++){
      const a=x+i*dx,b=z+i*dz;
      W.box('plain',a,y-.27,b,.412,1.82,.412,cream);
      if(i===n)break;
      const u=a+dx/2,v=b+dz/2;
      W.box('plain',u,y-.27,v,dx+.32,.65,dz+.32,cream);
      W.box('plain',u,y+1.3,v,dx+.32,.25,dz+.32,cream);
      W.box('rail',u,y+.38,v,dx+.09,.93,dz+.09,'#3d5159');
    }
    W.solid(x+dx*n/2,z+dz*n/2,n*dx+.42,n*dz+.42);
  }
  return poolTrees;
}
