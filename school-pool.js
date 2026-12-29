import {poolWalls,poolTrees} from './academy-site.js';
import {walkingJoints} from './academy-paving.js';
// The long white strip in the overhead view is an open spectator stand.
// Its exposed stairs, low end walls and turquoise railings are visible
// in the two reciprocal pool photographs linked in docs/academy.md.
import {MeshStandardMaterial,Vector2} from './lib/three.module.min.js';

const X=345.8,Z=-261,w=25,d=50,left=375,back=386,north=-257,south=-216;
const cream='#e8e1d2',steel='#438787',silk='#9ca8a8';
const poolY=g=>g(359,-236)+.125;
// The Open Day photo and the overhead view both show eight T marks.
// From the south deck the block numbers decrease towards the stand.
const lanes=8,pitch=2.5,sideMargin=(w-pitch*lanes)/2;
const laneX=i=>X+sideMargin+(i+.5)*pitch;
const seatRows=15,seatRise=.37;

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
}

function start(W,y,x,z,s,j){
  const u=z+s*.288;
  W.cyl('metal',x,y+.086,u,.164,.047,'#556068',10);
  W.cyl('metal',x,y+.122,u,.102,.361,'#707c81',10);
  W.box('metal',x,y+.43,u,.41,.046,.37,'#80898b');
  W.box('white',x,y+.471,u,.604,.114,.683,'#eae4d4',0,-.077*s);
  W.box('plain',x,y+.584,u,.565,.014,.634,'#d9d5c8',0,-.077*s);
  W.box('metal',x,y+.199,z-s*.125,.468,.038,.041,silk);
  const label=(a,b,c,d,n)=>W.buf('swimNumber',x,z).quad(a,b,c,d,n,
    [[j/lanes,0],[(j+1)/lanes,0],[(j+1)/lanes,1],[j/lanes,1]],[1,1,1]);
  for(const a of [-1,1]){
    // Backstroke grip on the water side. Leave the short return below
    // the tilted slab, with room to hold the bar beside the pedestal.
    W.box('metal',x+.212*a,y+.23,z-s*.124,.036,.109,.039,silk);
    W.box('metal',x+.212*a,y+.317,z+s*.01,.038,.036,.289,silk);
    W.box('metal',x+.13*a,y+.317,z+s*.224,.197,.036,.198,silk);
    const p=(v,h)=>[x+.303*a,y+h,u-a*v];
    label(p(-.051,.486),p(.051,.486),p(.051,.569),p(-.051,.569),[a,0,0]);
  }
  // Label on the raised edge facing the approach, pitched with the top.
  const q=(v,h)=>[x+s*v,y+.554+h,u+s*(.344-h*.077)];
  label(q(-.056,-.046),q(.056,-.046),q(.056,.046),q(-.056,.046),[0,Math.sin(.077),s*Math.cos(.077)]);
}

// Profile of a single swept handrail, in outward distance and height.
// The sloping grip turns back in an S above the two deck sockets.
const ladder=[
  [.587,.065],[.587,.79],[.58,.839],[.555,.892],[.509,.924],[.457,.938],[.402,.931],
  [.36,.916],[-.067,.737],[-.115,.702],[-.149,.65],[-.164,.579],[-.158,.523],
  [-.138,.477],[-.093,.435],[-.041,.414],[.074,.398],[.131,.373],[.169,.327],
  [.192,.269],[.192,.065]
];
function poolLadder(W,x,y,z,s){
  const b=W.buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]],tint=W.lin('#b3c4c7');
  for(const v of [z-.264,z+.264]){
    let prev;
    for(let i=0;i<ladder.length;i++){
      const [u,h]=ladder[i],[a,A]=ladder[i-1]||ladder[i],[c,C]=ladder[i+1]||ladder[i];
      const t=Math.atan2(C-A,s*(c-a)),sn=Math.sin(t),cs=Math.cos(t);
      const ring=[];
      for(let k=0;k<8;k++){
        const theta=k*Math.PI/4,r=.022*Math.cos(theta);
        ring.push([x+s*u+r*sn,y+h-r*cs,v+.022*Math.sin(theta)]);
      }
      if(prev)for(let k=0;k<8;k++){
        const next=(k+1)%8,mid=(k+.5)*Math.PI/4,r=Math.cos(mid);
        b.quad(prev[k],ring[k],ring[next],prev[next],[r*sn,-r*cs,Math.sin(mid)],uv,tint);
      }
      prev=ring;
    }
    for(const foot of [.587,.192]){
      W.cyl('metal',x+s*foot,y+.08,v,.064,.018,'#78888c',10);
      W.cyl('metal',x+s*foot,y+.098,v,.048,.023,silk,10,.028);
    }
    W.box('metal',x+s*.049,y+.184,v,.294,.022,.023,silk);
    W.box('metal',x-s*.09,y-.075,v,.023,.26,.023,silk);
  }
  W.box('metal',x-s*.092,y+.029,z,.071,.032,.557,'#778689');
}

// Reflect the two facing school wings and the steps into the specular
// part of the existing water material. Rays terminate on four local planes.
// No additional camera, scene draw or framebuffer is needed.
export function poolReflection(m){
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 swimPoint;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_NORMALMAP
        vNormalMapUv+=(vec2(2.,5.)*uv);
      #endif
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      swimPoint=position.xz;
    `);
    // Floor markings remain sharp close to a starting block even with
    // the small 128 px wide tile image. Use the animated water normals
    // already sampled for the highlights to ripple the paint.
    s.fragmentShader='varying vec2 swimPoint;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      {
        vec2 waterNormal=inverseTransformDirection(normal,viewMatrix).xz;
        vec2 p=swimPoint-vec2(${laneX(0).toFixed(2)},-236.);
        vec2 pixel=clamp(fwidth(p),vec2(.001),vec2(.52));
        p+=waterNormal*.76;
        float centre=${pitch.toFixed(2)}*clamp(floor(p.x/${pitch.toFixed(2)}+.5),0.,${lanes-1}.);
        vec2 gap=abs(vec2(p.x-centre,p.y));
        vec2 lane=vec2(.107,23.)-gap;
        vec2 end=vec2(.5,.098)-abs(gap-vec2(0.,23.));
        vec2 lineAA=clamp(.5+lane/pixel,0.,1.);
        vec2 endAA=clamp(.5+end/pixel,0.,1.);
        float ink=max(lineAA.x*lineAA.y,endAA.x*endAA.y);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.105,.161,.31),ink);
        float glint=clamp(length(waterNormal)*5.,0.,1.);
        diffuseColor.rgb*=.96+.31*glint;
      }
    `).replace('#include <lights_fragment_maps>',`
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
        if(stands){
          float slot=smoothstep(.38,.43,abs(fract((xy.y+257.)*7./41.)-.5));
          float seat=smoothstep(.48,.66,fract(h/${seatRise.toFixed(3)}));
          finish=h>5.54?mix(vec3(.76,.77,.7),vec3(.13,.34,.32),slot):
            mix(vec3(.24,.22,.19),vec3(.61,.59,.51),seat);
        }
        float grazing=1.-smoothstep(.04,.91,-eye.y);
        radiance*=mix(vec3(.56,.75,.88),finish,wall*grazing);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.54+finish*vec3(.14,.27,.40),wall*grazing*.74);
      #endif
    `);
  };
  return m;
}

function competitionPool(W,y){
  if(W.mats&&!W.mats.lapWater){
    const [c,g]=W.cv(512,1024);
    poolTiles(g);
    const [strip,q]=W.cv(48*lanes,40);
    q.fillStyle='#eae4d4';q.fillRect(0,0,48*lanes,40);
    q.fillStyle='#1b3447';q.font='bold 36px sans-serif';q.textAlign='center';
    for(let j=0;j<lanes;j++)q.fillText(lanes-j,24+48*j,33);
    W.mats.swimNumber=new MeshStandardMaterial({map:W.tx(strip),roughness:.75});
    W.mats.lapWater=poolReflection(new MeshStandardMaterial({map:W.tx(c),normalMap:W.waterMat.normalMap,
      normalScale:new Vector2(.245,.23),roughness:.11,metalness:.13,envMapIntensity:1.45}));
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
    const blue='#80bddb';
    box(x+s*.336,-.19,Z+25,.672,.276,51.344,blue);
    box(x+s*.024,.062,Z+25,.048,.03,50,'#98c8da');
    box(X+12.5,-.19,z+s*.336,25,.276,.672,blue);
    box(X+12.5,.062,z+s*.024,25,.03,.048,'#98c8da');
    for(let j=0;j<lanes;j++)start(W,y,laneX(j),z,s,j);
    for(const v of [-259.7,-236,-212.3])poolLadder(W,x,y,v,s);
  }
}

function bleachers(W,y){
  const box=(x,h,z,a,b,c,col,m='plain',rz=0)=>W.box(m,x,y+h,z,a,b,c,col,0,0,rz);
  const step=(back-left)/seatRows,rise=seatRise,top=seatRows*rise;
  W.solid(380.5,-236.5,11,41);
  for(let i=0;i<seatRows;i++){
    const x=left+(i+.5)*step,h=(i+1)*rise;
    box(x,-.42,-236.5,step+.001,h+.42,41,i%2?'#9c978b':'#a19b8f');
    // The aerial shows strips of darker seating ending at the aisles.
    // Recess the strip under each projecting light nosing.
    for(const [l,r] of [[north+.85,-248.2],[-246.8,-226.2],[-224.8,south-.85]]){
      box(x-.163,h-.006,(l+r)/2,.469,.049,r-l,'#bcb4a5');
      box(x-step/2-.007,h-.058,(l+r)/2,.043,.058,r-l,'#6d6d67','metal');
      box(x-step/2-.012,h-.004,(l+r)/2,.088,.045,r-l,'#d7cebc','white');
    }
    // Half steps on the two stair runs between the seating banks.
    for(const [z,width] of [[north+.437,.826],[-247.5,1.4],[-225.5,1.4],[south-.437,.826]]){
      box(x-step*.75,h-rise-.01,z,step/2,.01+rise/2,width,cream);
      box(x-step*.95,h-rise/2,z,.053,.012,width,'#aba38e');
      box(x-step*.04,h,z,.046,.015,width,'#e0d5bd');
    }
  }
  // The white rear parapet has seven separated panels, with rail across the gaps.
  for(let j=0;j<7;j++){
    const z=north+(j+.5)*41/7;
    box(back-.17,top-.03,z,.26,1.05,4.68,cream);
    box(back-.17,top+1.02,z,.33,.07,4.78,'#f8f5e9');
    if(j){
      const mid=z-41/14;
      W.cyl('metal',back-.19,y+top,mid,.029,2.63,silk,7,.018);
      // Diagonal steel inserts in the narrow gaps between the panels.
      for(let k=0;k<6;k++)for(const s of [-1,1])
        W.box('metal',back-.21,y+top+.353,mid+(k-2.5)*.16,.018,.024,.678,steel,0,s*1.048);
      box(back-.21,top+.063,mid,.063,.046,1.22,steel,'metal');
      box(back-.21,top+.656,mid,.063,.046,1.22,steel,'metal');
    }
  }
  const front=left-.11,paint='#428678';
  for(let j=0;j<=36;j++){
    const z=north+j*41/36;
    box(front,-.051,z,.083,1.21,.078,paint,'metal');
    box(front,-.094,z,.166,.227,.168,'#a29a8a');
    box(front,.133,z,.116,.038,.123,silk,'metal');
  }
  for(const h of [.325,.523,.721,.918,1.12])box(front,h,-236.5,.058,.056,41.14,paint,'metal');
  for(const z of [north+.094,south-.094]){
    for(let j=0;j<seatRows;j++)box(left+step*(j+.5),rise*(j+1),z,.056,1.19,.051,steel,'metal');
    const angle=Math.atan2(top,11),len=Math.hypot(11,top);
    box(380.5,top/2-.104,z,len,.64,.184,'#ddd9cf','plain',angle);
    box(380.5,top/2+.216,z,len,.084,.216,'#f2efe8','white',angle);
    for(const h of [.505,.705,.905,1.105,1.305])box(380.5,top/2+h,z,len,.042,.046,paint,'metal',angle);
    W.cyl('metal',back-.19,y+top+1.08,z,.126,.121,'#68767a',8);
    W.cyl('white',back-.19,y+top+1.2,z,.127,.106,cream,8,.033);
  }
  for(const z of [-254.9,-245.7,-236.5,-227.3,-218.1]){
    box(386.12,-.41,z,.3,top+.59,.58,cream);
    // Low service cabinets and exposed vents along the rear.
    box(386.42,.27,z+.54,.51,.71,.95,'#b9b7ae');
    for(let i=0;i<6;i++)box(386.69,.41+i*.082,z+.54,.04,.023,.75,'#7e8684','metal');
    box(386.07,.14,z-.46,.122,top+.74,.109,'#9c9d93','metal');
    for(const h of [.47,2.33,4.19])box(386.089,h,z-.46,.146,.064,.158,silk,'metal');
  }
}

// Pale open shade above the observation seat in the Open Day view.
// Narrow folds between the ribs share the white trim batch.
function canopy(W,x,y,z){
  const b=W.buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,A=a+Math.PI/8,m=(a+A)/2;
    const point=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
    const u=point(a,.938,i%2?-.405:-.376),v=point(A,.938,i%2?-.376:-.405);
    const c=W.lin(i%2?'#d8ddd2':'#b4cdca');
    b.quad(point(a,.044,0),point(A,.044,0),v,u,
      [.384*Math.cos(m),Math.sqrt(1-.384**2),.384*Math.sin(m)],uv,c);
    b.quad(u,v,[v[0],v[1]-.104,v[2]],[u[0],u[1]-.104,u[2]],[Math.cos(m),0,Math.sin(m)],uv,
      W.lin(i%2?'#72968f':'#59847f'));
  }
  W.cyl('metal',x,y-.047,z,.061,.096,silk,8,.028);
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
        W.box(W.mats?.schoolFlood?'schoolFlood':'metal',x-.282,y+h-.018,z+s*1.4,.029,.188,.315,'#e8e7da',0,0,.67);
      }
    }
  }
  for(const z of [-255.42,-244.35,-217.89]){
    // Blue folded shades over the two outer observation chairs.
    const x=372.08;
    W.solid(x,z,.966,.827);
    for(const s of [-1,1])for(const a of [-1,1]){
      W.cyl('metal',x+s*.305,y-.043,z+a*.303,.024,1.34,silk,6);
      W.box('metal',x+s*.305,y-.042,z+a*.303,.114,.031,.11,steel);
    }
    for(const h of [.27,.53,.79,1.05])W.box('metal',x+.305,y+h,z,.078,.047,.629,silk);
    W.box('plain',x,y+1.238,z,.653,.077,.682,'#84bcc0');
    W.cyl('metal',x+.303,y+1.24,z,.028,2.16,silk,7);
    for(const s of [-1,1]){
      W.box('metal',x,y+.192,z+s*.303,.63,.031,.036,silk);
      W.box('metal',x+.254,y+1.308,z+s*.288,.039,.336,.034,silk);
      W.box('metal',x+.026,y+1.626,z+s*.288,.485,.035,.032,silk);
    }
    W.box('plain',x+.268,y+1.5,z,.047,.288,.608,'#89b8ba');
    if(z===-244.35){
      canopy(W,x+.303,y+3.40,z);
      continue;
    }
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
    g.fillStyle='#c7b9a8';g.fillRect(0,0,w,d);
    // Paired rose courses edged in darker stone, visible at the ladder.
    const stripe=(x,z,length,along)=>{
      for(const [a,b,col] of [[0,.125,'#a09187'],[.125,.25,'#bd8a81'],[.375,.25,'#d9ccbc'],
        [.625,.25,'#bd8a81'],[.875,.125,'#a09187']]){
        g.fillStyle=col;
        if(along)g.fillRect(x+a,z,b,length);
        else g.fillRect(x,z+a,length,b);
      }
    };
    for(let z=1;z<d-1;z+=2.5){
      stripe(0,z,4.25,false);
      stripe(29.25,z,5.25,false);
    }
    for(let x=5;x<29;x+=2.5){
      stripe(x,0,7.5,true);
      stripe(x,57.5,10.5,true);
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
  walkingJoints(deck,47.5,68,.125,.125);
  competitionPool(W,y);bleachers(W,y);poolEquipment(W,y);
  for(const [x,z,dx,dz,n]of poolWalls){
    for(let i=0;i<=n;i++){
      const a=x+i*dx,b=z+i*dz;
      W.box('plain',a,y-.27,b,.412,1.82,.412,cream);
      if(i===n)break;
      const u=a+dx/2,v=b+dz/2,len=dx+dz;
      const piece=(m,along,h,w,H,d,c)=>W.box(m,u+(dx?along:0),y+h,v+(dz?along:0),dx?w:d,H,dx?d:w,c);
      piece('plain',0,-.27,len-.41,.78,.353,cream);
      piece('plain',0,1.16,len-.41,.39,.353,cream);
      piece('white',0,1.55,len,.054,.419,'#f5f1e5');
      piece('plain',0,.432,2.22,.078,.439,'#b8b1a3');
      for(const s of [-1,1])piece('plain',s*(len/4+.395),.51,(len-2.4)/2,.65,.353,cream);
      // Recessed dark grilles with a narrow central crosspiece.
      piece('metal',0,.519,2.01,.635,.068,'#324549');
      piece('metal',0,.817,2.01,.023,.109,'#799090');
      for(let k=-4;k<=4;k++)piece('metal',k*.201,.524,.027,.628,.113,'#74878b');
    }
    W.solid(x+dx*n/2,z+dz*n/2,n*dx+.42,n*dz+.42);
  }
  return poolTrees;
}
