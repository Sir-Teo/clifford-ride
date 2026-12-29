import {poolWalls,poolTrees} from './academy-site.js';
import {walkingJoints} from './academy-paving.js';
// The long white strip in the overhead view is an open spectator stand.
// Its exposed stairs, low end walls and turquoise railings are visible
// in the two reciprocal pool photographs linked in docs/academy.md.
import {MeshStandardMaterial,Vector2} from './lib/three.module.min.js';

const X=345.8,Z=-261,w=25,d=50,left=375,back=386,north=-257,south=-216;
const cream='#e8e1d2',steel='#438787',silk='#9ca8a8';
const poolY=g=>g(359,-236)+.125;

function poolTiles(g){
  const h=1024;
  // The lane lines lie below the highlights of the water normal map.
  g.fillStyle='#379fbe';g.fillRect(0,0,512,h);
  for(let i=0;i<32;i++){
    g.fillStyle=i%2?'#3298bc':'#389ec0';
    g.fillRect(i*16,0,16,h);
  }
  g.fillStyle='rgba(28,113,144,.19)';
  for(let i=0;i<512;i+=5.12)g.fillRect(i,0,.64,h);
  for(let i=0;i<1024;i+=5.12)g.fillRect(0,i,512,.64);
  for(let i=0;i<26;i++){
    g.fillStyle='rgba(0,53,91,.028)';
    g.fillRect(i,0,1,h);g.fillRect(511-i,0,1,h);
    g.fillRect(0,i,512,1);g.fillRect(0,h-1-i,512,1);
  }
  for(let i=0;i<10;i++){
    const u=(i+.5)*51.2;
    g.fillStyle='#134971';g.fillRect(u-2.3,40,4.6,h-80);
    for(const v of [40,h-40])g.fillRect(u-10.25,v-2,20.5,4);
  }
}

function start(W,y,x,z,s,j){
  const u=z+s*.288;
  W.cyl('metal',x,y+.086,u,.164,.047,'#556068',10);
  W.cyl('metal',x,y+.122,u,.102,.361,'#707c81',10);
  W.box('metal',x,y+.43,u,.41,.046,.37,'#80898b');
  W.box('white',x,y+.471,u,.604,.114,.683,'#eae4d4',0,-.077*s);
  W.box('plain',x,y+.584,u,.565,.014,.634,'#d9d5c8',0,-.077*s);
  W.box('metal',x,y+.199,z-s*.125,.468,.038,.041,silk);
  for(const a of [-1,1]){
    // Backstroke grip on the water side. Leave the short return below
    // the tilted slab, with room to hold the bar beside the pedestal.
    W.box('metal',x+.212*a,y+.23,z-s*.124,.036,.109,.039,silk);
    W.box('metal',x+.212*a,y+.317,z+s*.01,.038,.036,.289,silk);
    W.box('metal',x+.13*a,y+.317,z+s*.224,.197,.036,.198,silk);
    const p=(v,h)=>[x+.303*a,y+h,u-a*v];
    W.buf('swimNumber',x,z).quad(p(-.051,.486),p(.051,.486),p(.051,.569),p(-.051,.569),
      [a,0,0],[[j/10,0],[(j+1)/10,0],[(j+1)/10,1],[j/10,1]],[1,1,1]);
  }
}

// Reflect the two facing school wings and the steps into the specular
// part of the existing water material. Rays terminate on four local planes.
// No additional camera, scene draw or framebuffer is needed.
export function poolReflection(m){
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 swimPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      swimPoint=position.xz;
    `);
    s.fragmentShader='varying vec2 swimPoint;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',`
      #include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
        vec3 eye=inverseTransformDirection(-geometryViewDir,viewMatrix);
        vec3 dir=mix(eye*vec3(1.,-1.,1.),ray,.54);
        // Nearest side of the courtyard. The steps face west, classrooms
        // east, International Building south and the low wing north.
        vec2 limit=mix(vec2(335.4,-279.5),vec2(380.5,-193.),step(vec2(0.),dir.xz));
        vec2 hit=abs(limit-swimPoint)/max(abs(dir.xz),vec2(.0001));
        bool across=hit.x<hit.y;
        float dist=min(hit.x,hit.y);
        vec2 xy=swimPoint+dist*dir.xz;
        float h=dist*dir.y;
        bool stands=across&&dir.x>0.;
        bool low=!across&&dir.z>0.;
        float reach=across?abs(xy.y+236.)-20.5:abs(xy.x-367.5)-29.;
        float height=stands?6.35:low?9.8:21.9;
        float wall=(1.-smoothstep(height-.15,height+.16,h))*(1.-smoothstep(0.,.28,reach));
        float u=across?(xy.y+269.)*.1:(xy.x-367.5)/9.2+.5;
        float window=1.-smoothstep(.255,.29,abs(fract(u+.5)-.5));
        float pane=1.-smoothstep(1.08,1.2,abs(mod(h,3.6)-1.91));
        vec3 finish=mix(vec3(.59,.65,.68),mix(vec3(.124,.36,.34),vec3(.058,.147,.192),pane),window);
        if(stands)finish=mix(vec3(.42,.39,.33),vec3(.64,.65,.55),smoothstep(.48,.66,fract(h/.308)));
        float grazing=1.-smoothstep(.04,.91,-eye.y);
        radiance*=mix(vec3(.56,.75,.88),finish,wall*grazing);
      #endif
    `);
  };
  return m;
}

function competitionPool(W,y){
  if(W.mats&&!W.mats.lapWater){
    const [c,g]=W.cv(512,1024);
    poolTiles(g);
    const [strip,q]=W.cv(480,40);
    q.fillStyle='#eae4d4';q.fillRect(0,0,480,40);
    q.fillStyle='#1b3447';q.font='bold 36px sans-serif';q.textAlign='center';
    for(let j=0;j<10;j++)q.fillText(j+1,24+48*j,33);
    W.mats.swimNumber=new MeshStandardMaterial({map:W.tx(strip),roughness:.75});
    W.mats.lapWater=poolReflection(new MeshStandardMaterial({map:W.tx(c),normalMap:W.waterMat.normalMap,
      normalScale:new Vector2(.18,.17),roughness:.11,metalness:.13,envMapIntensity:1.45}));
  }
  const plane=W.buf('lapWater',X,Z);
  plane.quad([X,y,Z],[X,y,Z+d],[X+w,y,Z+d],[X+w,y,Z],
    [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[1,1,1]);
  const box=(x,h,z,a,b,c,t,m='plain',ry=0,rx=0)=>W.box(m,x,y+h,z,a,b,c,t,ry,rx);
  W.solid(X+w/2,Z+d/2,w+1.5,d+1.55);
  // The published pool photographs show unobstructed water above
  // dark floor lines. The lane ropes have been taken in.
  for(const s of [-1,1]){
    const x=X+w*(1+s)/2,z=Z+d*(1+s)/2;
    box(x+s*.185,-.19,Z+25,.37,.283,50.6,'#c3d6d4');
    box(x+s*.45,.07,Z+25,.19,.02,50.72,silk,'metal');
    box(X+12.5,-.19,z+s*.172,25,.283,.344,'#c3d6d4');
    box(X+12.5,.065,z+s*.49,25,.025,.265,silk,'metal');
    for(let j=0;j<10;j++)start(W,y,X+1.25+2.5*j,z,s,j);
    for(const v of [-259.7,-236,-212.3])for(const a of [-.265,.265]){
      const u=x+s*.235;
      for(const side of [-1,1])W.cyl('metal',u+side*.32,y+.058,v+a,.031,.56,silk,8);
      for(let i=0;i<8;i++){
        const q=(i+.5)*Math.PI/8;
        W.box('metal',u+.32*Math.cos(q),y+.586+.32*Math.sin(q),v+a,
          .142,.062,.062,silk,0,0,q+Math.PI/2);
      }
    }
  }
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

function poolEquipment(W,y){
  for(const [x,z] of [[374.46,-257.63],[374.46,-215.43]]){
    W.solid(x,z,.48,.48);
    W.box('plain',x,y-.08,z,.46,.324,.46,'#b1aba0');
    W.cyl('metal',x,y+.227,z,.126,14.42,silk,9,.078);
    for(let j=0;j<20;j++){
      const a=j%2?1:-1;
      W.box('metal',x,y+3.44+j*.403,z+.142*a,.034,.032,.31,'#7c8283');
    }
    for(const h of [11.92,13.64]){
      W.box('metal',x,y+h,z,.128,.126,3.12,steel);
      for(const s of [-1,1]){
        W.box('metal',x-.11,y+h+.116,z+s*1.4,.41,.215,.34,'#707878',0,0,.67);
        W.box('metal',x-.282,y+h-.018,z+s*1.4,.029,.188,.315,'#e8e7da',0,0,.67);
      }
    }
  }
  for(const z of [-255.42,-244.35,-217.89]){
    // Furled blue fabric tied over the raised observation chair.
    const x=372.08;
    W.solid(x,z,.966,.827);
    for(const s of [-1,1])for(const a of [-1,1]){
      W.cyl('metal',x+s*.305,y-.043,z+a*.303,.024,1.34,silk,6);
      W.box('metal',x+s*.305,y-.042,z+a*.303,.114,.031,.11,steel);
    }
    for(const h of [.27,.53,.79,1.05])W.box('metal',x+.305,y+h,z,.078,.047,.629,silk);
    W.box('plain',x,y+1.238,z,.653,.077,.682,'#84bcc0');
    W.cyl('metal',x+.303,y+1.24,z,.028,2.16,silk,7);
    W.cyl('plain',x+.303,y+2.458,z,.363,.857,'#363748',9,.04);
    W.cyl('metal',x+.303,y+2.843,z,.23,.059,'#5e6477',9,.195);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      W.cyl('plain',x+.303+.251*Math.cos(a),y+2.386,z+.251*Math.sin(a),.091,.32,
        i%2?'#43445b':'#282f43',5,.012);
    }
  }
  // The arched covers project into the service walk at the rear of the
  // stand. Keep the strip beside the return building open.
  for(const z of [-250.26,-222.71]){
    for(let i=-2;i<=2;i++){
      const a=.28*i;
      W.box('metal',386.69+.85*Math.sin(a),y+1.56+.85*Math.cos(a),z,.255,.062,4.98,'#558b86',0,0,-a);
    }
    for(const s of [-1,1])W.box('metal',386.68,y+2.09,z+s*2.33,.96,.085,.077,steel);
  }
}

export function makeSchoolPool(W){
  const y=poolY(W.ground);
  const deck=W.patch(341.5,-268.5,389,-200.5,16,(g,w,d)=>{
    g.fillStyle='#bcb3a7';g.fillRect(0,0,w,d);
    for(const x of [0,4.55,29.1]){
      const breadth=x===0?4.55:x===4.55?24.55:5.05;
      for(let j=0;j<25;j++){
        g.fillStyle=j%2?'#c9bbb4':'#b2ad9f';
        g.fillRect(x,j*2.75,breadth,1.36);
      }
    }
    // Soft shade along the base of the stand and each end of the pool.
    for(let i=0;i<6;i++){
      g.fillStyle='#5a422417';
      g.fillRect(33.37-i*.15,11,1.15+i*.15,42);
      for(const z of [6.66,58.08])g.fillRect(4.07,z-i*.048,25.46,.28+i*.095);
    }
    g.fillStyle='#7ca3b1';
    g.fillRect(X-341.5-.66,Z+268.5-.634,26.32,51.268);
    for(const x of [3,30.45])for(let z=5.8;z<59;z+=.13){
      g.fillStyle='#776e60';g.fillRect(x,z,.32,.042);
    }
    // The pavement uses a depth bias. Cut out the water and a few
    // centimetres under the coping to avoid paving over distant lanes.
    g.clearRect(X-341.5-.1,Z+268.5-.1,25.2,50.2);
  },.079);
  walkingJoints(deck,47.5,68,.275,.275);
  competitionPool(W,y);bleachers(W,y);poolEquipment(W,y);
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
