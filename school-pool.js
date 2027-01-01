import {X,Z,w,d,lanes,pitch,laneX,front as left,back,north,south,seatRows,seatRise as rise,step,aisles,banks,half} from './school-pool-stand.js';
import {poolWalls,poolTrees} from './academy-site.js';
import {walkingJoints} from './academy-paving.js';
// The long white strip in the overhead view is an open spectator stand.
// Its exposed stairs, low end walls and turquoise railings are visible
// in the two reciprocal pool photographs linked in docs/academy.md.
import {MeshStandardMaterial,Vector2} from './lib/three.module.min.js';

const cream='#e8e1d2',steel='#438787',silk='#9ca8a8';
const poolY=g=>g(359,-236)+.125;

function poolTiles(g,width){
  // Keep 100 × 200 tiles. Three texels per tile in full align each
  // joint to the same pixel phase. Compact keeps the original spacing.
  const depth=2*width,tile=width/100,seam=width*.54/512;
  g.fillStyle='#299aca';g.fillRect(0,0,width,depth);
  g.fillStyle='#0b507e2a';
  for(let i=0;i<100;i++)g.fillRect(i*tile,0,seam,depth);
  for(let i=0;i<200;i++)g.fillRect(0,i*tile,width,seam);
  g.fillStyle='#0437740e';
  for(let i=1;i<=29;i+=3){
    const a=i*width/512;
    g.fillRect(0,0,a,depth);g.fillRect(width-a,0,a,depth);
    g.fillRect(a,0,width-2*a,a);g.fillRect(a,depth-a,width-2*a,a);
  }
}

function start(W,y,x,z,s,j){
  const u=z+s*.288;
  W.cyl('metal',x,y+.086,u,.177,.036,'#455660',10,.147);
  W.cyl('metal',x,y+.122,u,.102,.361,'#acb6b9',10);
  W.box('metal',x,y+.43,u,.41,.046,.37,'#85989b');
  W.box('white',x,y+.471,u,.604,.114,.683,'#eae4d4',0,-.077*s);
  W.box('plain',x,y+.584,u,.565,.014,.634,'#d9d5c8',0,-.077*s);
  W.box('metal',x,y+.199,z-s*.125,.468,.038,.041,'#c3c9c9');
  const label=(a,b,c,d,n)=>W.buf('swimNumber',x,z).quad(a,b,c,d,n,
    [[j/lanes,0],[(j+1)/lanes,0],[(j+1)/lanes,1],[j/lanes,1]],[1,1,1]);
  for(const a of [-1,1]){
    // The Open Day view looks straight through the steel grips. Two
    // narrow returns converge on the stem beneath the tilted platform.
    W.box('metal',x+.212*a,y+.225,z-s*.125,.036,.121,.036,silk);
    W.box('metal',x+.212*a,y+.315,z-s*.015,.036,.036,.243,silk);
    W.box('metal',x+.134*a,y+.315,z+s*.185,.036,.036,.26,silk,-a*s*.712);
    const p=(v,h)=>[x+.305*a,y+.528+h-s*a*v*.077,u-a*v];
    label(p(-.066,-.054),p(.066,-.054),p(.066,.054),p(-.066,.054),[a,0,0]);
  }
  // Label on the raised edge facing the approach, pitched with the top.
  const q=(v,h)=>[x+s*v,y+.554+h,u+s*(.346-h*.077)];
  label(q(-.072,-.055),q(.072,-.055),q(.072,.055),q(-.072,.055),[0,Math.sin(.077),s*Math.cos(.077)]);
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
  const b=W.buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]],tint=W.lin('#c7cfd2');
  // Reuse the same small tube section along both S bends. Face normals
  // follow each link rather than the tangent of the following ring.
  const section=Array.from({length:6},(_,i)=>{
    const a=i*Math.PI/3;
    return [.022*Math.cos(a),.022*Math.sin(a),Math.cos(a+Math.PI/6),Math.sin(a+Math.PI/6)];
  });
  for(const v of [z-.264,z+.264]){
    let prev;
    for(let i=0;i<ladder.length;i++){
      const [u,h]=ladder[i],[a,A]=ladder[i-1]||ladder[i],[c,C]=ladder[i+1]||ladder[i];
      const t=Math.atan2(C-A,s*(c-a)),sn=Math.sin(t),cs=Math.cos(t);
      const ring=section.map(([r,d])=>[x+s*u+r*sn,y+h-r*cs,v+d]);
      if(prev){
        const len=Math.hypot(u-a,h-A);
        for(let k=0;k<section.length;k++){
          const next=(k+1)%section.length,[,,r,d]=section[k];
          b.quad(prev[k],ring[k],ring[next],prev[next],[r*(h-A)/len,-r*s*(u-a)/len,d],uv,tint);
        }
      }
      prev=ring;
    }
    for(const foot of [.587,.192])W.cyl('metal',x+s*foot,y+.086,v,.064,.018,silk,8,.031);
    // Both links carry the tread. Keep them thick enough to survive
    // the compact trim filter and join the return and the submerged bar.
    W.box('metal',x+s*.049,y+.172,v,.313,.035,.035,silk);
    W.box('metal',x-s*.09,y-.075,v,.035,.28,.035,silk);
  }
  W.box('metal',x-s*.092,y+.029,z,.071,.032,.557,'#778689');
}

// Reflect the two facing school wings and the steps into the specular
// part of the existing water material. Rays terminate on four local planes.
// No additional camera, scene draw or framebuffer is needed.
// Underwater lamps along both long walls, six to a side, and the folded light their ripples throw across the floor.
// The drift of the shared water normals is the only clock.
const poolNight=`
  uniform vec2 waterDrift;
  float caustic(vec2 p,float t){
    float s=0.,k=1.;
    for(int i=0;i<3;i++){
      p=mat2(.8,.6,-.6,.8)*p;
      vec2 q=p+vec2(sin(p.y*1.7+t),cos(p.x*1.5-t*.83));
      s+=k*(1.-abs(sin(q.x)*cos(q.y)));
      p*=1.63;t*=-1.21;k*=.62;
    }
    return pow(s/2.01,5.5)*1.5;
  }
  vec3 poolGlow(vec2 p,vec2 ripple,vec3 floorInk,float band){
    vec2 q=p-vec2(8.75,0.)+ripple*.9;
    float side=12.5-abs(q.x);
    float along=(fract(q.y/8.33+.5)-.5)*8.33;
    // The beam widens and weakens as it crosses the lanes.
    float spread=1.1+side*.42;
    float lamp=exp(-along*along/(spread*spread))*exp(-side*.19)/(.55+.2*spread);
    float core=exp(-(along*along*3.+side*side*7.));
    float fine=smoothstep(.045,.0,fwidth(p.x)-.02);
    float net=caustic(p*1.9+ripple*3.2,waterDrift.x*64.);
    vec3 water=vec3(.002,.024,.042)*(.2+2.2*lamp)+vec3(.015,.1,.115)*net*fine*(.1+2.*lamp);
    return water*(.3+.7*floorInk)*(1.-.5*band)+vec3(.62,.93,.86)*core*.95;
  }
`;
export function poolReflection(m,drift={x:0,y:0}){
  m.onBeforeCompile=s=>{
    if(s.uniforms)s.uniforms.waterDrift={value:drift};
    s.vertexShader='varying vec2 swimPoint;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_NORMALMAP
        vNormalMapUv+=vec2(9.,19.)*uv;
      #endif
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      swimPoint=position.xz;
    `);
    // Floor markings remain sharp close to a starting block even with
    // the small 128 px wide tile image. Use the animated water normals
    // already sampled for the highlights to ripple the paint.
    s.fragmentShader='varying vec2 swimPoint;\n'+poolNight+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 swimEye=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
      float swimBand;
      {
        vec2 waterNormal=inverseTransformDirection(normal,viewMatrix).xz;
        vec2 p=swimPoint-vec2(${laneX(0).toFixed(2)},-236.);
        vec2 pixel=clamp(fwidth(p),vec2(.001),vec2(.52));
        // CA 01:39.53 and the Open Day photograph show a dark blue
        // band below both long walls. Its visible width contracts when
        // looking straight down or away from that side of the pool.
        float side=p.x-8.75;
        float lip=12.5-abs(side)-.67*max(0.,swimEye.x*sign(side));
        swimBand=1.-smoothstep(.048,.133+pixel.x,lip+waterNormal.x*.15);
        p+=waterNormal*.65;
        float centre=${pitch.toFixed(2)}*clamp(floor(p.x/${pitch.toFixed(2)}+.5),0.,${lanes-1}.);
        vec2 gap=abs(vec2(p.x-centre,p.y));
        vec2 lane=vec2(.107,23.)-gap;
        vec2 end=vec2(.5,.098)-abs(gap-vec2(0.,23.));
        vec2 lineAA=clamp(.5+lane/pixel,0.,1.);
        vec2 endAA=clamp(.5+end/pixel,0.,1.);
        float ink=max(lineAA.x*lineAA.y,endAA.x*endAA.y);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.105,.161,.31),ink);
        float glint=clamp(length(waterNormal)*8.,0.,1.);
        diffuseColor.rgb*=.905+.43*glint;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.11,.084,.26),swimBand);
      }
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(emissive.r>0.){
        vec2 drift=inverseTransformDirection(normal,viewMatrix).xz;
        float look=max(0.,dot(normal,normalize(vViewPosition)));
        vec2 at=swimPoint-vec2(${laneX(0).toFixed(2)},-236.);
        totalEmissiveRadiance*=poolGlow(at,drift,diffuseColor.rgb/max(.05,diffuseColor.b),swimBand)*(.45+.55*sqrt(look));
      }
    `).replace('#include <lights_fragment_maps>',`
      #include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
        vec3 dir=mix(swimEye*vec3(1.,-1.,1.),ray,.47);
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
          float slot=smoothstep(.39,.44,abs(fract((xy.y+257.)*5./41.)-.5));
          float seat=smoothstep(.48,.66,fract(h/${rise.toFixed(3)}));
          finish=h>5.54?mix(vec3(.76,.77,.7),vec3(.13,.34,.32),slot):
            mix(vec3(.24,.22,.19),vec3(.61,.59,.51),seat);
        }
        float grazing=1.-smoothstep(.04,.91,-swimEye.y);
        radiance*=mix(vec3(.53,.69,.89),finish,wall*grazing)*(1.-.78*swimBand);
      #endif
    `);
  };
  m.customProgramCacheKey=()=>'school-pool-reflection';
  return m;
}

function competitionPool(W,y){
  if(W.mats&&!W.mats.lapWater){
    const width=W.compact?512:300; // compact site scales canvases by ¼
    const [c,g]=W.cv(width,width*2);
    poolTiles(g,width);
    const [strip,q]=W.cv(48*lanes,40);
    q.fillStyle='#eae4d4';q.fillRect(0,0,48*lanes,40);
    q.fillStyle='#172534';q.font='bold 39px sans-serif';q.textAlign='center';
    for(let j=0;j<lanes;j++)q.fillText(lanes-j,24+48*j,33);
    W.mats.swimNumber=new MeshStandardMaterial({map:W.tx(strip),roughness:.75});
    W.mats.lapWater=poolReflection(new MeshStandardMaterial({map:W.tx(c),normalMap:W.waterMat.normalMap,
      normalScale:new Vector2(.34,.3),roughness:.12,metalness:.11,envMapIntensity:1.36}),W.waterMat.normalMap.offset);
    W.mats.lapWater.emissive?.set(0xffffff);W.mats.lapWater.emissiveIntensity=0;
    W.night?.push([W.mats.lapWater,1]);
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
    // A narrow dark inner face continues the underwater band at eye
    // level along both walls. Leave the full 25 m of water exposed.
    box(x+s*.021,-.004,Z+25,.048,.083,50,'#195284');
    box(X+12.5,-.19,z+s*.336,25,.276,.672,blue);
    box(X+12.5,.062,z+s*.024,25,.03,.048,'#98c8da');
    for(let j=0;j<lanes;j++)start(W,y,laneX(j),z,s,j);
    for(const v of [-259.7,-236,-212.3])poolLadder(W,x,y,v,s);
  }
}

function bleachers(W,y){
  const box=(x,h,z,a,b,c,col,m='plain',rz=0)=>W.box(m,x,y+h,z,a,b,c,col,0,0,rz);
  const top=seatRows*rise,uv=[[0,0],[1,0],[1,1],[0,1]],stone=W.buf('plain',380,-236);
  // Thin courses share one face with the concrete below. Use the
  // exterior faces only, even on the narrow edges of the half steps.
  function strip(x,h,w,l,r,col){
    stone.quad([x,y+h,l],[x,y+h,r],[x+w,y+h,r],[x+w,y+h,l],[0,1,0],uv,W.lin(col));
  }
  const runs=[[north+.437,.826],...aisles.map(z=>[z,half*2]),[south-.437,.826]];
  W.solid(back-.16,-236.5,.32,41);
  for(let i=0;i<seatRows;i++){
    const x=left+i*step,h=(i+1)*rise,width=i===seatRows-1?back-x:step;
    box(x+width/2,-.42,-236.5,width+.001,h+.42,41,i%2?'#898880':'#908c82');
    for(const [a,b] of banks){
      // Block the riser only. A walker can go along each row, and
      // the last tread carries on across the full width behind it.
      W.walls.push([x,a,x,b]);
      const l=a===north?a+.85:a,r=b===south?b-.85:b;
      strip(x,h+.005,.47,l,r,i%3?'#aaa89c':'#b3ad9e');
      strip(x-.026,h+.009,.072,l,r,'#d2caba');
      stone.quad([x-.026,y+h-.06,l],[x-.026,y+h-.06,r],[x-.026,y+h+.009,r],[x-.026,y+h+.009,l],
        [-1,0,0],uv,W.lin('#696b64'));
      strip(x+step-.052,h+.004,.051,l,r,'#827f75');
      const count=Math.round((r-l)/1.69);
      for(let j=1;j<count;j++){
        const z=l+(r-l)*j/count;
        strip(x+.046,h+.008,.56,z-.007,z+.007,'#847f73');
      }
    }
    for(const [z,w] of runs){
      // Bright aisle cheeks interrupt the dark seating edges in the CIS
      // photograph. Shade the foot of each riser, leaving the top pale.
      // Concrete encloses the underside and east face of each half step.
      const l=z-w/2,r=z+w/2,t=x-step/2;
      const base=y+h-rise-.01,lip=y+h-rise/2;
      strip(t,h-rise/2,step/2,l,r,cream);
      stone.quad([t,base,l],[t,base,r],[t,lip,r],[t,lip,l],
        [-1,0,0],uv,W.lin(cream),65535,[.52,.52,.86,.86]);
      for(const side of [-1,1]){
        const a=side<0?x:t,b=side<0?t:x,end=side<0?l:r;
        stone.quad([a,base,end],[b,base,end],[b,lip,end],[a,lip,end],
          [0,0,side],uv,W.lin('#faf6e9'));
      }
      strip(x,h+.005,step/2,l,r,'#ddd6c5');
      strip(x-step/2+.028,h-rise/2+.006,.041,l,r,'#978c76');
      strip(x+.028,h+.01,.041,l,r,'#978c76');
    }
  }
  // The flight shows four narrow breaks between five white panels.
  // The reverse school view shows turquoise steelwork in the gaps.
  const span=41/5;
  for(let j=0;j<5;j++){
    const z=north+(j+.5)*span;
    const edge=j===0?-.355:j===4?.355:0;
    box(back-.17,top-.03,z+edge,.26,1.05,span-1.42+2*Math.abs(edge),cream);
    box(back-.17,top+1.02,z+edge,.33,.07,span-1.36+2*Math.abs(edge),'#f8f5e9');
    if(j){
      const mid=z-span/2;
      W.cyl('metal',back-.19,y+top,mid,.029,2.63,silk,7,.018);
      // Clip the diamond mesh to the rails and white jambs. Separate
      // the two runs of double-sided metal strips at the crossings.
      const grille=W.buf('metal',back-.21,mid),colour=W.lin(steel);
      for(let k=-9;k<=9;k+=2)for(const s of [-1,1]){
        const u=k*.1,a=Math.max(-.294,-.726-u),b=Math.min(.294,.726-u);
        const p=(v,w)=>[back-.21+s*.008,y+top+.37+v,mid+s*(u+v)+w];
        grille.quad(p(a,-.015),p(a,.015),p(b,.015),p(b,-.015),[-1,0,0],uv,colour);
      }
      box(back-.21,top+.063,mid,.063,.046,1.46,steel,'metal');
      box(back-.21,top+.656,mid,.063,.046,1.46,steel,'metal');
    }
  }
  const front=left-.11,paint='#428678';
  for(const [l,r] of banks){
    const count=Math.round((r-l)/1.12);
    // The Open Day and CIS views show a low continuous curb below
    // the pale post bases. Keep its ends flush with the stair openings.
    const mid=(l+r)/2;
    W.solid(front,mid,.16,r-l);
    box(front,-.094,mid,.16,.301,r-l,'#948c81');
    for(let j=0;j<=count;j++){
      const z=l+.07+(r-l-.14)*j/count;
      box(front,.207,z,.138,.145,.14,cream);
      box(front,.35,z,.083,.809,.078,paint,'metal');
    }
    for(const h of [.445,.614,.783,.952,1.12])box(front,h,mid,.058,.056,r-l-.14,paint,'metal');
  }
  for(const z of [north+.094,south-.094]){
    W.solid(380.5,z,11,.19);
    for(let j=0;j<seatRows;j++)box(left+step*(j+.5),rise*(j+1),z,.056,1.19,.051,steel,'metal');
    const run=step*seatRows,angle=Math.atan2(top,run),len=Math.hypot(run,top);
    const start=left-step/2,end=start+run;
    function rail(h,b,d,c,m){
      box(start+run/2,top/2+h,z,len,b,d,c,m,angle);
      box((end+back)/2,top+h,z,back-end,b,d,c,m);
    }
    rail(-.104,.64,.184,'#ddd9cf','plain');
    rail(.216,.084,.216,'#f2efe8','white');
    for(const h of [.505,.705,.905,1.105,1.305])rail(h,.042,.046,paint,'metal');
    W.cyl('metal',back-.19,y+top+1.08,z,.126,.121,'#68767a',8);
    W.cyl('white',back-.19,y+top+1.2,z,.127,.106,cream,8,.033);
  }
  for(const z of [-254.9,-245.7,-236.5,-227.3,-218.1]){
    box(386.12,-.41,z,.3,top+.59,.58,cream);
    // Low service cabinets and exposed vents along the rear.
    W.solid(386.35,z+.34,.7,1.36);
    box(386.42,.27,z+.54,.51,.71,.95,'#b9b7ae');
    for(let i=0;i<6;i++)box(386.69,.41+i*.082,z+.54,.04,.023,.75,'#7e8684','metal');
    box(386.07,.14,z-.46,.122,top+.74,.109,'#9c9d93','metal');
    for(const h of [.47,2.33,4.19])box(386.089,h,z-.46,.146,.064,.158,silk,'metal');
  }
}

// Pale open shade above the observation seat in the Open Day view.
// Narrow folds between the ribs share the white trim batch.
function canopy(W,x,y,z,folded){
  const b=W.buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,A=a+Math.PI/8,m=(a+A)/2;
    const point=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
    // Overhead school view in docs/school-pool-water.md. One continuous
    // pleated skirt, with the recessed folds stopping above the tips.
    if(folded){
      const hem=(t,k)=>k%2?point(t,.237,-.886):point(t,.363,-1.014);
      b.quad(point(a,.044,0),point(A,.044,0),hem(A,i+1),hem(a,i),
        [.966*Math.cos(m),Math.sqrt(1-.966**2),.966*Math.sin(m)],uv,W.lin(i%2?'#43445b':'#282f43'));
      continue;
    }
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
    // Three narrow arms in the elevated school view. Keep the flush
    // lenses and their backing bars together even beyond detail range.
    const lamp=W.buf(W.mats?.schoolFlood?'schoolFlood':'metal',x,z);
    for(const h of [11.36,12.91,14.46]){
      W.box('plain',x,y+h-.095,z,.16,.19,2.82,silk,0,0,Math.atan2(.6,.8));
      for(const s of [-1,1]){
        const p=(t,u)=>[x-.068-.6*t,y+h-.051+.8*t,z+s*1.17+u];
        lamp.quad(p(-.08,-.19),p(-.08,.19),p(.08,.19),p(.08,-.19),
          [-.8,-.6,0],[[0,0],[1,0],[1,1],[0,1]],W.lin('#e8e7da'));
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
    canopy(W,x+.303,y+3.40,z,z!==-244.35);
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

// The water cutout is transparent. Skip every triangle wholly inside
// it, leaving the original graded edge and UVs under the coping.
export function trimDeck({index,attributes}){
  const p=attributes.position,ids=index.array,used=new Uint16Array(p.count);
  const wet=i=>p.getX(i)>X&&p.getX(i)<X+w&&p.getZ(i)>Z&&p.getZ(i)<Z+d;
  let n=0;
  for(let i=0;i<ids.length;i+=3){
    if(wet(ids[i])&&wet(ids[i+1])&&wet(ids[i+2]))continue;
    for(let j=i;j<i+3;j++){
      used[ids[j]]=1;
      ids[n++]=ids[j];
    }
  }
  const streams=Object.values(attributes);
  let count=0;
  for(let i=0;i<used.length;i++)if(used[i]){
    if(i!==count)for(const a of streams)a.copyAt(count,a,i);
    used[i]=count++;
  }
  for(const a of streams){
    a.array=a.array.subarray(0,count*a.itemSize);
    a.count=count;
  }
  for(let i=0;i<n;i++)ids[i]=used[ids[i]];
  index.array=ids.subarray(0,n);index.count=n;
}

export function makeSchoolPool(W){
  const y=poolY(W.ground);
  const deck=W.patch(341.5,-268.5,389,-200.5,16,(g,w,d)=>{
    g.fillStyle='#c7b9a8';g.fillRect(0,0,w+1,d+1);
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
    // Compact draws only .39 pixels per grate pitch. Average the
    // .042/.13 slot coverage to avoid aliasing against the rose courses.
    g.fillStyle=W.compact?'#776e6052':'#776e60';
    for(const x of [3,30.45]){
      if(W.compact)g.fillRect(x,5.8,.32,53.2);
      else for(let z=5.8;z<59;z+=.13)g.fillRect(x,z,.32,.042);
    }
    // The pavement uses a depth bias. Cut out the water and a few
    // centimetres under the coping to avoid paving over distant lanes.
    g.clearRect(X-341.5-.1,Z+268.5-.1,25.2,50.2);
  },.079);
  if(deck?.geometry)trimDeck(deck.geometry);
  walkingJoints(deck,47.5,68,.125,.125,false,{whole:true,keep:[2.97,3.35,30.42,30.8]});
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
