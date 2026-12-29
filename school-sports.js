// Clifford School, 学院路. Source and placement constraints in docs/school-sports.md.
import {DoubleSide, MeshStandardMaterial, RepeatWrapping, Vector3} from './lib/three.module.min.js';
import {lightCourt} from './court-lighting.js';
import {schoolDeckHeight} from './school-garage.js';

const PI=Math.PI, white='#f1f0e7', steel='#282f34', green='#187365';
const legacy=[['track',259,-578,352,-405],['courts',358,-580,395,-412],['courts',341,-388,392,-339]];

// Take ownership of the three legacy patches together, only on the matching
// map. Keep the original area centres and dimensions, rectifying slight skew.
export function schoolSportsPlan(data){
  const old=legacy.map(t=>data?.sport?.find(a=>a.length===5&&t.every((v,i)=>a[i]===v)));
  if(old.some(r=>!r))return;
  const courts=[];
  let hash=0;
  for(let i=67;i<=83;i++){
    const [k,p,kind]=data.areas?.[i]||[];
    if(k!==2||p?.length!==8||kind!==(i===83?'tennis':i===73||i===74?'volleyball':'basketball'))return;
    for(const n of p)hash=Math.imul(hash,31)+n|0;
    const [x,z,X,Z]=[0,1,0,1].map((axis,j)=>{
      const v=p.filter((_,index)=>index%2===axis);
      return (j<2?Math.min(...v):Math.max(...v))/10;
    });
    courts.push({x:(x+X)/2,z:(z+Z)/2,w:X-x,d:Z-z,kind,east:i>=73,half:i>=70&&i<=72});
  }
  if(hash!==1778527675)return;
  // Both the rendered fittings and the walking clearances use these
  // dimensions. Keep them off the global bike collision layer below.
  const goals=[],masts=[];
  for(const side of [-1,1]){
    goals.push({x:305.5,z:-491.5+side*52.5,dx:0,dz:side,half:3.66,h:2.44,d:2.18,r:.058});
    for(const z of [-520,-463])goals.push({x:305.5+side*32,z,dx:side,dz:0,half:2.4,h:2,d:1.56,r:.045});
    const stations=side<0?[-572.6,-510.5,-455.5]:[-560,-499,-420];
    for(const z of stations)masts.push([side<0?253.1:354.5,z,-side]);
  }
  return {old,courts,goals,masts,eastLights};
}

export const netHalf=q=>q.kind==='tennis'?q.d/2+.5:q.w/2+.6;
export const basketPost=(z,side)=>z-side*.49;

function line(g,x,z,X,Z){
  g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke();
}
function arc(g,x,z,r,a=0,b=2*PI,fill){
  g.beginPath();g.arc(x,z,r,a,b);
  if(fill){g.fillStyle=fill;g.fill()}
  g.stroke();
}

// The lane stripe is ~0.2 texels wide on the compact field. Evaluate the
// paint at the fragment instead. Only the numbered stencil needs an image.
export function trackPaint(surface,env){
  if(!surface?.material)return;
  const [c,g]=env.cv(384,64);
  g.fillStyle='#fff';g.font='900 55px sans-serif';g.textAlign='center';
  for(let j=0;j<8;j++){
    g.fillText(j+1,24+48*j,52);
    if(j>0)g.clearRect(23+48*j,0,1.75,64);
  }
  const numbers=env.tx(c),m=surface.material;
  const base=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.addEventListener('dispose',()=>numbers.dispose());
  m.onBeforeCompile=(s,renderer)=>{
    base.call(m,s,renderer);
    s.uniforms.trackDigits={value:numbers};
    s.vertexShader='varying vec2 trackPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      trackPoint=position.xz-vec2(305.5,-491.5);
    `);
    s.fragmentShader=`
      varying vec2 trackPoint;
      uniform sampler2D trackDigits;
      float trackInk(float dist,float halfWidth,float pixel){
        float k=clamp(pixel,.0001,1.);
        return clamp((halfWidth+.5*k-abs(dist))/k,0.,min(1.,2.*halfWidth/k));
      }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      const float laneM=${laneWidth.toFixed(10)};
      float bandM=46.5-length(vec2(trackPoint.x,max(abs(trackPoint.y)-40.,0.)));
      float sideM=trackPoint.x+46.5;
      float stopM=trackPoint.y-40.;
      vec2 dp=fwidth(trackPoint);
      float stripe=trackInk(bandM-laneM*clamp(floor(.5+bandM/laneM),0.,8.),.032,fwidth(bandM));
      // The view towards the sports hall shows lane 8 on the right.
      // Each dash sits in the middle of one lane, short of the next stripe.
      if(sideM>=0.&&sideM<8.*laneM&&abs(stopM)<4.){
        float u=sideM/laneM,id=floor(u);
        float dx=fract(u)-.5;
        stripe=max(stripe,trackInk(stopM,.036,dp.y));
        float d=clamp(floor(.5-stopM),1.,3.);
        stripe=max(stripe,min(trackInk(stopM+d,.025,dp.y),trackInk(dx*laneM,.37,dp.x)));
        vec2 cell=vec2(.5-dx*1.36,.5+(stopM+.50)/1.10);
        if(min(cell.x,cell.y)>.09&&max(cell.x,cell.y)<.91){
          vec2 uv=vec2((7.-id+cell.x)/8.,cell.y);
          stripe=max(stripe,texture2D(trackDigits,uv).a);
        }
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.674,.59),stripe);
    `);
  };
  m.customProgramCacheKey=()=>key+'-track-paint';
}

// 400 m measured 30 cm out from the kerb on a 93 x 173 m oval.
const laneWidth=(46.5+.30-(400-2*80)/(2*PI))/8;

function pitch(g,w,d){
  // Fit a 400 m inner measuring line (30 cm from the kerb) to the existing oval.
  const lane=laneWidth;
  function oval(i){
    g.beginPath();g.roundRect(i,i,w-2*i,d-2*i,w/2-i);
  }
  // Dark red run-off beyond the bend, inside the rectangular deck.
  g.fillStyle='#622630';g.fillRect(0,0,w,d);
  oval(0);g.fillStyle='#833432';g.fill();
  // A faint value change between adjacent rolled strips remains visible
  // beyond the distance at which individual paint lines resolve.
  for(let i=0;i<=8;i++){
    oval(i*lane);g.fillStyle=i%2?'#843632':'#813330';g.fill();
  }
  g.lineWidth=.076;g.strokeStyle='#f1dace';
  for(let i=0;i<8;i++){
    // Staggered starts on the other side of the southern bend.
    const r=w/2-(i+.5)*lane,a=(7-i)*lane*2*PI/r;
    const tick=R=>[w/2+R*Math.cos(a),d-w/2+R*Math.sin(a)];
    line(g,...tick(r-lane/2),...tick(r+lane/2));
  }
  g.save();oval(8*lane);g.clip();
  g.fillStyle='#823330';g.fillRect(0,0,w,d);
  g.translate(w/2,d/2);
  // The green run-off at the camera end reaches the track. Keep the
  // lighter strips inside the two goals, as in the school photograph.
  g.fillStyle='#354921';g.fillRect(-36,-58,72,d/2+58);
  for(let i=0;i<20;i++){
    g.fillStyle=i%2?'#314e20':'#4c6023';
    g.fillRect(-36,-52.5+i*5.25,72,5.26);
  }
  // Fine fibres, slight roll seams and wear concentrated in the goal
  // mouths. Bake the pattern once so it cannot crawl across the turf.
  let seed=578;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [ink,n] of [['#16281226',18500],['#c2d57824',19000]]){
    g.fillStyle=ink;
    for(let i=0;i<n;i++)g.fillRect(-36+72*rand(),-58+rand()*145,.07+rand()*.18,.058+rand()*.052);
  }
  g.fillStyle='#14311714';
  for(let x=-32;x<=32;x+=4)g.fillRect(x,-58,.115,144);
  g.fillStyle='#b4964a22';
  for(const z of [-50,50])for(let i=0;i<680;i++){
    const x=(rand()+rand()-1)*6,y=(rand()+rand()-1)*3.1;
    g.fillRect(x,z+y,.12+rand()*.21,.08+rand()*.06);
  }
  g.lineWidth=.135;g.strokeStyle=white;
  g.strokeRect(-32,-52.5,64,105);line(g,-32,0,32,0);arc(g,0,0,9.15);
  arc(g,0,0,.15,0,PI*2,white);
  for(const s of [-1,1]){
    g.save();g.scale(1,s);g.translate(0,-52.5);
    g.strokeRect(-20.16,0,40.32,16.5);g.strokeRect(-9.16,0,18.32,5.5);
    const a=Math.asin(5.5/9.15);
    arc(g,0,11,9.15,a,PI-a);arc(g,0,11,.14,0,2*PI,white);
    arc(g,-32,0,1,0,PI/2);arc(g,32,0,1,PI/2,PI);
    g.restore();
  }
  g.restore();
}

function courtPaint(g,{kind,x,z,w,d,half}){
  g.save();g.translate(x,z);
  const a=w/2,b=d/2;
  g.lineWidth=.086;g.strokeStyle='#efeada';
  g.fillStyle=kind==='volleyball'?'#52655d':'#4a5f55';
  g.fillRect(-a,-b,w,d);g.strokeRect(-a,-b,w,d);
  if(kind==='tennis'){
    line(g,0,-b,0,b);
    for(const side of [-1,1]){
      line(g,-a,side*4.12,a,side*4.12);
      line(g,side*6.4,-4.12,side*6.4,4.12);
    }
    line(g,-6.4,0,6.4,0);
  }else if(kind==='volleyball'){
    for(const v of [-3,0,3])line(g,-a,v,a,v);
  }else{
    if(!half){
      line(g,-a,0,a,0);arc(g,0,0,1.8,0,PI*2,'#914b42');
    }
    for(const s of half?[1]:[1,-1]){
      g.save();g.scale(1,s);g.translate(0,-b);
      g.fillStyle='#8b4d42';g.fillRect(-2.45,0,4.9,5.8);g.strokeRect(-2.45,0,4.9,5.8);
      arc(g,0,5.8,1.8);arc(g,0,1.575,1.25,0,PI);
      const a=Math.acos(6.6/6.75);
      arc(g,0,1.575,6.75,a,PI-a);
      for(const u of [-6.6,6.6])line(g,u,0,u,1.575+6.75*Math.sin(a));
      g.restore();
    }
  }
  g.restore();
}

function materials({mats,night,cv,tx}){
  if(mats.schoolCord)return;
  const [c,g]=cv(128,128);
  g.fillStyle='black';g.fillRect(0,0,128,128);g.fillStyle='white';
  for(let i=0;i<128;i+=16){g.fillRect(i,0,2,128);g.fillRect(0,i,128,2)}
  const map=tx(c);
  map.wrapS=map.wrapT=RepeatWrapping;
  // Preserve the area covered by the twine in the mipmaps. A binary
  // alpha cutoff made the entire net disappear behind the goal line.
  mats.schoolCord=new MeshStandardMaterial({alphaMap:map,vertexColors:true,roughness:.9,
    transparent:true,opacity:.55,depthWrite:false,side:DoubleSide});
  const lamp=mats.schoolFlood=new MeshStandardMaterial({color:0xe2e3d8,roughness:.4,emissive:0xfff7e8,emissiveIntensity:.04});
  night.push([lamp,1.45]);
}

// One mesh tile for goals, court nets and basket nets. Back and sides
// meet at shared points even where the crossbar projects past its rear brace.
function net({buf,lin},a,b,c,d,color=white,pitch=.108){
  const A=new Vector3(...a),U=new Vector3(...b).sub(A),V=new Vector3(...d).sub(A);
  const w=U.length()/(8*pitch),h=V.length()/(8*pitch);
  buf('schoolCord',a[0],a[2]).quad(a,b,c,d,U.cross(V).normalize().toArray(),
    [[0,0],[w,0],[w,h],[0,h]],lin(color));
}
function rod({beam},a,b,size,color=white){
  beam('metal',new Vector3(...a),new Vector3(...b),size,size,color);
}

function goal(env,y,{x,z,dx,dz,half,h,d,r}){
  const p=(u,v,H)=>[x+dx*v-dz*u,y+H,z+dz*v+dx*u];
  for(const side of [-half,half]){
    const a=p(side,0,0),b=p(side,d,0),c=p(side,d*.52,h),e=p(side,0,h);
    env.cyl('white',...a,r,h,white,10);
    rod(env,a,b,.055);rod(env,b,c,.041);rod(env,c,e,.044);
    net(env,a,b,c,e);
  }
  for(const [v,H,w] of [[0,h,r*2],[d*.52,h,.042],[d,.022,.048]])
    rod(env,p(-half,v,H),p(half,v,H),w);
  net(env,p(-half,d,0),p(half,d,0),p(half,d*.52,h),p(-half,d*.52,h));
  net(env,p(-half,0,h),p(half,0,h),p(half,d*.52,h),p(-half,d*.52,h));
}

function basket(env,x,y,z,s,raised){
  const {box,walls}=env;
  // Posts fit between adjacent baselines (smallest gap is 1.7 m).
  const post=basketPost(z,s),board=z+s*1.2;
  box('metal',x,y-.01,post,.23,3.06,.26,green);
  box('metal',x,y,post,.51,.16,.56,'#245049');
  rod(env,[x,y+2.35,post],[x,y+3.25,board],.125,green);
  rod(env,[x,y+3.02,post],[x,y+3.44,board],.094,green);
  box('glass',x,y+2.90,board,1.8,1.05,.055,'#adcec4');
  for(const [w,h,H] of [[1.8,1.05,2.90],[.59,.45,3.05]]){
    for(const t of [-1,1]){
      box('white',x+t*(w-.042)/2,y+H,board+s*.032,.042,h,.036,white);
      box('white',x,y+H+(t>0?h-.042:0),board+s*.032,w-.084,.042,.036,white);
    }
  }
  const point=(i,r,H)=>[x+Math.sin(i*PI/6)*r,y+H,z+s*1.575+Math.cos(i*PI/6)*r];
  box('metal',x,y+3.01,board+s*.10,.13,.05,.2,'#d25631');
  for(let i=0;i<12;i++){
    const a=point(i,.225,3.05),b=point(i+1,.225,3.05);
    rod(env,a,b,.024,'#ce512b');
    net(env,a,b,point(i+1,.123,2.67),point(i,.123,2.67),white,.047);
  }
  if(!raised)walls.push([x-.18,post,x+.18,post]);
}

function courtKit(env,q,y){
  const {x,z,w,d,east,kind,half}=q;
  if(kind==='basketball'){
    for(const s of half?[1]:[1,-1])basket(env,x,y,z-s*d/2,s,east);
    return;
  }
  const tennis=kind==='tennis',l=netHalf(q),h=tennis?1.07:2.43;
  const p=(u,v)=>[x+(tennis?0:u),y+v,z+(tennis?u:0)];
  for(const u of [-l,l])env.cyl('metal',...p(u,0),.046,h+.095,green,8);
  for(const u of [-l,l]){
    const mid=tennis?.915:h-.03;
    rod(env,p(u,h),p(0,mid),.047);
    net(env,p(u,h),p(0,mid),p(0,tennis?.04:mid-1),p(u,tennis?.04:h-1),'#314541',tennis?.06:.1);
  }
}

function flood({box,cyl},x,y,z,face){
  // The lamps stand about half the field-to-mast distance above the
  // deck in the school's end-on view. Keep the two rows at the same
  // spacing and raise the whole bracket rather than scaling the lamps.
  const lift=7.18;
  cyl('metal',x,y-.04,z,.216,18.35+lift,steel,10,.106);
  cyl('metal',x,y,z,.29,.41,steel,10);
  y+=lift;
  cyl('metal',x,y+18.31,z,.041,1.12,steel,7,.012);
  box('metal',x-face*.23,y+16.59,z,.85,.09,3.68,steel);
  for(const dy of [16.96,17.65]){
    box('metal',x,y+dy,z,.18,.145,3.47,steel);
    box('metal',x-face*.62,y+dy,z,.044,.045,3.6,steel);
    for(let i=-2;i<=2;i++){
      box('metal',x+face*.22,y+dy-.19,z+i*.7,.29,.56,.57,steel);
      box('schoolFlood',x+face*.38,y+dy-.15,z+i*.7,.04,.46,.47,white);
      box('metal',x+face*.34,y+dy+.37,z+i*.7,.31,.036,.57,steel);
    }
  }
  for(const d of [-1.78,0,1.78])box('metal',x-face*.62,y+16.65,z+d,.044,1.05,.044,steel);
}

// The balcony photograph and the north approach on 学院路 show a tapered
// carriageway light beside the outbound ramp. Its ring carries radial
// fittings, in contrast to the straight two-tier racks on the field.
export const roadMast={x:249.2,z:-543.77,height:28.98};
function approachLight({ground,box,cyl,beam,walls}){
  const {x,z,height}=roadMast,foot=ground(x,z)+.24,top=foot+height;
  const paint='#414541',seam='#62665c';
  cyl('plain',x,foot-.31,z,.48,.55,'#aaa797',12);
  cyl('metal',x,foot+.24,z,.4,.09,paint,12);
  cyl('metal',x,foot+.33,z,.306,1.12,paint,12,.281);
  box('metal',x-.289,foot+.49,z,.028,.7,.246,seam);
  for(const h of [.54,1.1])box('metal',x-.31,foot+h,z,.019,.026,.037,steel);
  walls.push([x-.36,z,x+.36,z],[x,z-.36,x,z+.36]);
  for(const [h,r,H,R] of [[1.45,.276,10,.213],[10,.213,20,.152],[20,.152,height,.111]]){
    cyl('metal',x,foot+h,z,r,H-h,paint,12,R);
    cyl('metal',x,foot+h,z,r+.016,.101,seam,12);
  }
  const point=(a,r,y)=>new Vector3(x+r*Math.sin(a),top+y,z+r*Math.cos(a));
  for(let i=0;i<8;i++){
    const a=i*PI/4+.15,b=a+PI/4;
    for(const y of [-.37,.013])
      beam('metal',point(a,1.14,y),point(b,1.14,y),.065,.064,steel);
    beam('metal',point(a,1.14,-.37),point(a,1.14,.11),.056,.057,steel);
    if(i%2===0){
      beam('metal',point(a,.05,-.38),point(a,1.14,-.38),.097,.09,paint);
      beam('metal',point(a,.07,-.87),point(a,1.14,-.38),.057,.074,paint);
    }
    const pos=point(a,1.22,0);
    box('metal',pos.x,top+.05,pos.z,.53,.25,.67,steel,a,.44);
    const lens=point(a,1.31,0);
    box('schoolFlood',lens.x,top+.021,lens.z,.466,.032,.516,white,a,.44);
    cyl('metal',x+.33*Math.sin(a),foot+.33,z+.33*Math.cos(a),.033,.058,seam,6);
  }
  cyl('metal',x,top-.1,z,.18,.49,steel,8,.08);
  cyl('metal',x,top+.39,z,.023,.7,seam,6,.012);
}

function westStand({box},y){
  // Keep a gap around the mid-line fittings and separate short flights of steps.
  for(const [a,b] of [[-549,-525],[-523,-502],[-484,-463],[-461,-433]]){
    for(let i=0;i<5;i++){
      const x=256.85-i*.75;
      box('plain',x,y-.05,(a+b)/2,.75,.44+i*.37,b-a,i%2?'#d9d5cb':'#c9c4b8');
      box('white',x+.34,y+.39+i*.37,(a+b)/2,.08,.03,b-a,white);
    }
  }
  for(const z of [-524,-462])for(let j=0;j<10;j++)
    box('plain',257.0325-j*.375,y-.05,z,.375,.255+j*.185,1.98,'#c7c5c0');
  for(const z of [-494.6,-488.4])box('metal',252.8,y-.05,z,.33,5.2,.41,steel);
  box('metal',252.91,y+4.76,-491.5,.6,5.42,9.42,steel);
  box('white',253.24,y+4.97,-491.5,.072,5,9,'#101417');
  for(let j=0;j<7;j++)box('metal',252.56,y+4.83,-496+j*1.5,.12,5.28,.085,'#394147');
}

const eastLights=[-552,-522,-492,-462,-432];
function eastDeck(env,y){
  const {box,walls,cyl}=env;
  box('plain',376.15,y-4.45,-493.25,40.5,4.15,173.5,'#a9a9a2');
  box('white',376.15,y-.3,-493.25,40.5,.265,173.5,'#d6d5cb');
  walls.push([355.9,-580,396.4,-580],[396.4,-580,396.4,-406.5],[396.4,-406.5,355.9,-406.5]);
  // The existing perimeter rail at x=355.57 remains as the track divider.
  for(const [x,z,w,d] of [[376.15,-579.8,40,0],[396.18,-493.25,0,173.1],[376.15,-406.7,40,0]]){
    const n=Math.ceil((w+d)/3);
    box('plain',x,y-.04,z,w||.16,.24,d||.16,'#dad7ca');
    box('metal',x,y+1.15,z,w||.065,.06,d||.065,steel);
    for(let i=0;i<=n;i++)box('metal',x+w*(i/n-.5),y+.18,z+d*(i/n-.5),.06,.98,.06,steel);
    const p=(s,h)=>[x+w*s,y+h,z+d*s];
    net(env,p(-.5,.18),p(.5,.18),p(.5,1.15),p(-.5,1.15),steel,.097);
  }
  for(const z of eastLights){
    box('plain',357.25,y,z+9,1.17,.35,15,'#c4bfaa');
    box('plain',357.25,y+.35,z+9,1.1,.59,14.8,'#45632e');
    for(const x of [359,395.5]){
      const s=x<380?1:-1;
      cyl('metal',x,y,z,.094,7.35,steel,8,.068);
      box('metal',x+s*.22,y+7.19,z,.55,.165,.71,steel);
      box('schoolFlood',x+s*.3,y+7.16,z,.36,.035,.62,white);
    }
  }
}

export function makeSchoolSports(env,data){
  const p=schoolSportsPlan(data);
  if(!p)return new Set();
  const y=schoolDeckHeight(env.ground);
  materials(env);
  function surface(x,z,X,Z,raised,draw){
    const surface=env.patch(x,z,X,Z,12,(g,w,d)=>{
      draw(g,w,d);
      if(draw!==pitch){
        g.save();g.globalCompositeOperation='source-atop';
        env.speck(g,w,d,Math.round(w*d*.95),.015);g.restore();
      }
    },.085,.91,!raised);
    if(raised){
      const geo=surface.geometry,pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++)pos.setY(i,y);
      pos.needsUpdate=true;geo.computeBoundingSphere();
    }
    return surface;
  }
  const field=surface(...p.old[0].slice(1),true,pitch);
  westStand(env,y);
  approachLight(env);
  for(const frame of p.goals)goal(env,y,frame);
  for(const [x,z,face] of p.masts)flood(env,x,y,z,face);
  trackPaint(field,env);
  lightCourt(field,env.night,p.masts,24.5,.92);
  eastDeck(env,y);
  for(const [x,z,X,Z,east] of [[355.9,-580,396.4,-406.5,true],[341,-388,392,-336.9,false]]){
    const courts=p.courts.filter(q=>q.east===east);
    const floor=surface(x,z,X,Z,east,(g,w,d)=>{
      g.fillStyle=east?'#5b6b60':'#ae5d49';g.fillRect(0,0,w,d);
      g.save();g.translate(-x,-z);
      for(const q of courts)courtPaint(g,q);
      g.restore();
    });
    if(east)lightCourt(floor,env.night,eastLights.flatMap(z=>[[359,z],[395.5,z]]),7.2,.84);
    for(const q of courts)courtKit(env,q,east?y:env.ground(q.x,q.z)+.085);
  }
  return new Set(p.old);
}
