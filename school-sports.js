// Clifford School, 学院路. Source and placement constraints in docs/school-sports.md.
import {DoubleSide, MeshStandardMaterial, RepeatWrapping, Vector3} from './lib/three.module.min.js';
import {lightCourt} from './court-lighting.js';
import {schoolDeckHeight} from './school-garage.js';
import {creeper} from './academy-lawn.js';
import {vergeSprays} from './xueyuan-planting.js';
import {plantBend} from './school-bend.js';
import {sportsDay,shadeShelters} from './school-sports-day.js';
import {skippingStation,shadeStation} from './school-skipping.js';
import {sportsPanels,westField,shadeWestField,standBins} from './school-sports-panels.js';
import {paintedCourt,sideline} from './school-court-walk.js';
import {northBend,returnWalks} from './school-north-bend.js';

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
    // East masts sit in the planting strip, clear of the jump runways.
    const stations=side<0?[-572.6,-510.5,-455.5]:[-560,-499,-420];
    for(const z of stations)masts.push([side<0?253.1:357.25,z,-side]);
  }
  return {old,courts,goals,masts,eastLights,terraces,jumps,serviceBlocks,backstops,westBanks};
}

// The stepped stands and their end booths share a footprint. Leave a
// nine metre opening under the fascia, centred on the scoreboard.
const westBanks=[[-549,-496,-524],[-487,-433,-462]].map(([a,b,stairs],i)=>{
  const side=i?1:-1,booth=-491.5+side*6.75;
  return {x:255.35,z:(a+b)/2,w:3.75,d:b-a,stairs,side,booth,
    start:i?booth+2.25:a,end:i?b:booth-2.25};
});

// The two low, white structures flanking the crossover in the drone
// footage. Their roles aren't legible. Keep the footprints off the oval
// and the second one clear of the ends of the volleyball nets.
const serviceBlocks=[
  {x:335.55,z:-406.77,w:4.36,d:3.95},
  {x:391.58,z:-418.43,w:4.34,d:15.08}
];
const backstops=[[360.1,371.85],[374.45,386.2]].map(([l,r])=>({x:(l+r)/2,z:-408.63,w:r-l}));

// Two distinct pale rectangles in the east strip. The northern one is
// wider. Model one shared landing there and a separate one to its south.
const jumps=[
  {x:353.74,z:-528.7,w:3.38,d:9.6,lanes:2,finish:-485.55},
  {x:353.74,z:-477,w:2.86,d:9.2,lanes:1,finish:-424.5}
];
export const jumpSurface=[352,-534,355.5,-424];
// Short, low stepped banks between the east planters, facing the track.
const terraces=[-529.75,-469.75,-439.75];
export const netHalf=q=>q.kind==='tennis'?q.d/2+.5:q.w/2+.6;
export const basketPost=(z,side)=>z-side*.49;

function line(g,x,z,X,Z){
  g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke();
}
// End of the long sprint extensions on the drone view.
const sprintEnd=68.5;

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
      vec2 p=abs(trackPoint),dp=fwidth(trackPoint);
      float sampleM=max(dp.x,dp.y);
      float sideM=46.5-p.x,edgeM=bandM-8.*laneM;
      const float endM=${sprintEnd.toFixed(3)};
      float stripe=trackInk(bandM-laneM*clamp(floor(.5+bandM/laneM),0.,8.),.032,fwidth(bandM));
      if(sideM<8.*laneM+.16&&p.y<endM+.1){
        // Extend the straights past the tangent. Short dashes where a
        // sprint shares the surface of the curve, solid beyond the oval.
        float u=sideM/laneM,id=clamp(floor(u),0.,7.);
        float dx=u-id-.5;
        if(p.y>40.&&p.y<endM){
          float lineM=laneM*(u-clamp(floor(u+.5),0.,8.));
          float mask=bandM<0.?1.:trackInk(fract(p.y)-.50,.25,dp.y);
          stripe=max(stripe,min(mask,trackInk(lineM,.03,dp.x)));
        }
        if(u<=8.){
          stripe=max(stripe,trackInk(p.y-endM,.035,dp.y));
          float stopM=trackPoint.x>0.?endM-trackPoint.y:trackPoint.y-40.;
          if(trackPoint.x<0.&&abs(trackPoint.y+40.)<1.5){
            float startM=trackPoint.y+40.;
            stripe=max(stripe,trackInk(abs(startM)-.08,.026,dp.y));
            float taper=clamp(.059-.19*abs(startM-.65),0.,.044);
            stripe=max(stripe,trackInk(dx*laneM,taper,dp.x));
          }
          if(abs(stopM)<4.){
            // West labels face south. The east start faces north.
            float dir=trackPoint.x>0.?-1.:1.;
            float d=clamp(floor(.5-dir*stopM),1.,3.);
            stripe=max(stripe,trackInk(stopM,.036,dp.y));
            stripe=max(stripe,min(trackInk(stopM+dir*d,.025,dp.y),trackInk(dx*laneM,.37,dp.x)));
            vec2 cell=vec2(.5-dx*1.36,.5+(stopM+.50*dir)/1.10);
            if(min(cell.x,cell.y)>.09&&max(cell.x,cell.y)<.91){
              vec2 uv=vec2((7.-id+cell.x)/8.,cell.y);
              stripe=max(stripe,texture2D(trackDigits,uv).a);
            }
          }
          if(trackPoint.x>0.&&trackPoint.y>40.){
            float transverse=min(abs(trackPoint.y-(endM-10.)),abs(trackPoint.y-(endM-20.)));
            stripe=max(stripe,trackInk(transverse,.031,dp.y));
          }
        }
      }
      if(edgeM>0.&&edgeM<.32){
        // Slotted red drain at the turf edge. Fade the perforations
        // before their frequency exceeds a pixel.
        float s=p.y>40.?40.+atan(p.y-40.,max(p.x,.001))*(46.5-8.*laneM):p.y;
        float slot=(1.-smoothstep(.007,.051,sampleM))*step(.64,fract(s*13.));
        float cover=step(.039,edgeM)*step(edgeM,.278);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.222,.023,.017)*(1.-.64*slot),cover);
      }
      if(edgeM>.32&&p.x<32.18&&p.y<52.68){
        // Mirror one quadrant so both posts, goal areas and corner arcs align.
        vec2 gap=vec2(32.,52.5)-p;
        stripe=max(stripe,max(trackInk(gap.x,.065,dp.x),trackInk(gap.y,.065,dp.y)));
        if(min(gap.x,gap.y)>=0.){
          float centreM=length(p),spotM=length(vec2(p.x,gap.y-11.));
          float ringM=min(abs(centreM-9.15),abs(length(gap)-1.));
          if(gap.y>=16.5)ringM=min(ringM,abs(spotM-9.15));
          stripe=max(stripe,trackInk(ringM,.065,sampleM));
          stripe=max(stripe,trackInk(min(centreM,spotM),.145,sampleM));
          stripe=max(stripe,trackInk(p.y,.065,dp.y));
          if(p.x<20.23)stripe=max(stripe,trackInk(gap.y-16.5,.065,dp.y));
          if(p.x<9.23)stripe=max(stripe,trackInk(gap.y-5.5,.065,dp.y));
          if(gap.y<16.5)stripe=max(stripe,trackInk(p.x-20.16,.065,dp.x));
          if(gap.y<5.5)stripe=max(stripe,trackInk(p.x-9.16,.065,dp.x));
        }
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.725,.638),stripe);
      if(sampleM<.095){
        float grain=fract(52.982*fract(dot(floor(trackPoint*91.),vec2(.06711,.00584))));
        diffuseColor.rgb*=1.+.30*(grain-.5)*(1.-smoothstep(.008,.095,sampleM));
      }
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
  // Short grass beyond the north turn. The opposite two corners show
  // pale paving in the drone's overhead approach to the gym.
  g.fillStyle='#555b36';g.fillRect(0,0,w,d);
  returnWalks(g);
  g.fillStyle='#c9bdab';g.fillRect(0,d/2,w,d/2);
  g.fillStyle='#84756040';
  for(let i=0;i<w;i+=2)g.fillRect(i,d-28,.065,28);
  for(let i=d;i>d-28;i-=2)g.fillRect(0,i,w,.065);
  for(const x of [0,w-8*lane-.16]){
    g.fillStyle='#813330';g.fillRect(x,d/2-sprintEnd-.16,lane*8+.16,2*sprintEnd+.32);
  }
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
  // The red north infield starts just behind the net at the skipping event.
  const runoff=55.75;
  g.fillStyle='#354921';g.fillRect(-38,-runoff,76,d/2+runoff);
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
    for(let i=0;i<n;i++)g.fillRect(-36+72*rand(),-runoff+rand()*(d/2+runoff),.07+rand()*.18,.058+rand()*.052);
  }
  g.fillStyle='#14311714';
  for(let x=-32;x<=32;x+=4)g.fillRect(x,-runoff,.115,d/2+runoff);
  g.fillStyle='#b4964a22';
  for(const z of [-50,50])for(let i=0;i<680;i++){
    const x=(rand()+rand()-1)*6,y=(rand()+rand()-1)*3.1;
    g.fillRect(x,z+y,.12+rand()*.21,.08+rand()*.06);
  }
  g.restore();
  shadeStation(g);
  shadeWestField(g);
}

// A 75 mm stripe is only 0.3 texels wide on a compact court. Keep the
// colours in the small image, resolve the paint from the actual bounds.
// Only the court under this fragment needs a distance calculation.
export function courtPaint(surface,courts){
  const m=surface?.material;
  if(!m)return;
  const base=m.onBeforeCompile,key=m.customProgramCacheKey();
  const centres=courts.map(({x,z,w,d,kind,half})=>{
    const game=kind==='tennis'?3:kind==='volleyball'?2:half?1:0;
    const q=[x,z,w/2,d/2].map(n=>n.toFixed(3)).join(',');
    return `{vec4 q=vec4(${q});
      if(all(lessThan(abs(playPoint-q.xy),q.zw+.09))){bounds=q;game=${game};}}`;
  }).join('\n');
  m.onBeforeCompile=(s,renderer)=>{
    base.call(m,s,renderer);
    s.vertexShader='varying vec2 playPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nplayPoint=position.xz;');
    s.fragmentShader=`
      varying vec2 playPoint;
      float ballLine(float dist,float pixel){
        return clamp((.0375+.5*pixel-abs(dist))/pixel,0.,min(1.,.075/pixel));
      }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec4 bounds=vec4(0.);
      int game=-1;
      ${centres}
      vec2 spread=clamp(fwidth(playPoint),vec2(.0001),vec2(.65));
      if(game>=0){
        vec2 uv=playPoint-bounds.xy,p=abs(uv),gap=bounds.zw-p;
        float ink=max(ballLine(gap.x,spread.x),ballLine(gap.y,spread.y));
        if(min(gap.x,gap.y)>=0.){
          if(game==3){
            ink=max(ink,max(ballLine(p.x,spread.x),ballLine(p.y-4.12,spread.y)));
            if(p.y<4.12)ink=max(ink,ballLine(p.x-6.4,spread.x));
            if(p.x<6.4)ink=max(ink,ballLine(p.y,spread.y));
          }else if(game==2){
            ink=max(ink,max(ballLine(p.y,spread.y),ballLine(p.y-3.,spread.y)));
          }else{
            float y=game==1?bounds.w+uv.y:gap.y;
            float pitch=.5*(spread.x+spread.y);
            float ring=length(vec2(p.x,y-5.8));
            float tint=0.;
            if(game==0){
              float r=length(p);
              ink=max(ink,max(ballLine(p.y,spread.y),ballLine(r-1.8,pitch)));
              tint=1.-smoothstep(1.8-pitch*.5,1.8+pitch*.5,r);
            }
            if(y<5.8){
              ink=max(ink,ballLine(p.x-2.45,spread.x));
              if(p.x<2.45)tint=1.;
            }
            if(p.x<2.45)ink=max(ink,ballLine(y-5.8,spread.y));
            if(y>5.8||fract(atan(y-5.8,max(.0001,p.x))*3.8197)<.56)
              ink=max(ink,ballLine(ring-1.8,pitch));
            float dist=length(vec2(p.x,y-1.575));
            if(y>1.575)ink=max(ink,ballLine(dist-1.25,pitch));
            else if(y>1.2)ink=max(ink,ballLine(p.x-1.25,spread.x));
            ink=max(ink,y<2.99?ballLine(p.x-6.6,spread.x):ballLine(dist-6.75,pitch));
            if(abs(p.x-2.5)<.075&&y<5.1)
              ink=max(ink,ballLine(y-clamp(floor(y+.07),1.,4.)-.43,spread.y));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.277,.079,.058),tint);
          }
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.866,.825,.705),ink);
      }
    `);
  };
  m.customProgramCacheKey=()=>key+'-court-lines-'+(courts[0].east?'east':'south');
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

// The school sports day film shows a thin rail above a solid white wall.
// Hang a pair of folded faces from each pole, visible from 学院路 as well.
function standRail({box,buf,lin},y,{start,end}){
  const x=253.61,z=(start+end)/2,d=end-start,n=Math.round(d/2.25);
  box('plain',x,y-.04,z,.22,3.05,d,'#eceae1');
  box('white',x,y+3.01,z,.265,.074,d,white);
  box('metal',x,y+3.36,z,.052,.052,d,white);
  const colours=['#ea5c55','#edc554','#6da6c6','#e56386','#acd096'];
  for(let i=0;i<=n;i++){
    const Z=start+.13+(d-.26)*i/n;
    box('metal',x,y+3.084,Z,.038,2.417,.038,'#c2bbb0');
    const cloth=buf('white',x,Z),c=lin(colours[i%colours.length]);
    const tail=.09*Math.sin(i*1.83),drop=.14*Math.cos(i*2.1),drift=.135*Math.cos(i*1.21);
    const point=(u,v,w)=>[x+u,y+v,Z+w];
    const a=point(0,5.43,0),b=point(.064,5.39,.33),e=point(0,4.74,0),f=point(-.06,4.72,.29+.35*drift);
    const g=point(tail,4.03+drop,.044+drift),h=point(tail+.086,3.92+drop,.31+drift);
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    cloth.quad(a,b,f,e,[.96,0,.28],uv,c,undefined,[1,.95,.72,.85]);
    cloth.quad(e,f,h,g,[.96,0,-.28],uv,c,undefined,[.85,.72,.99,.84]);
  }
}

function standFace({buf,lin},m,colour,a,b,c,d){
  const p=new Vector3(...a),u=new Vector3(...b).sub(p),v=new Vector3(...d).sub(p);
  const n=u.cross(v).normalize().toArray();
  // Keep the tile pitch constant even on the tapering end wall.
  const uv=[a,b,c,d].map(([x,y,z])=>[(n[0]?z:x)/3,(n[1]?z:y)/3]);
  buf(m,a[0],a[2]).quad(a,b,c,d,n,uv,lin(colour));
}

// Two dark windows face the lanes. The doors and returns face the opening.
function standBooth(env,y,{x,w,booth:z,side:s}){
  const {box}=env;
  const face=x+w/2,end=z-s*2.25;
  box('plain',x,y-.05,z,w,3.29,4.5,'#efede3');
  box('plain',x,y-.043,z,w+.048,.24,4.542,'#aca99d');
  box('plain',x,y+3.07,z,w+.034,.17,4.54,'#cbc7ba');
  box('white',x,y+3.24,z,w+.42,.17,4.86,white);
  box('plain',x,y+3.41,z,w+.14,.08,4.62,'#b4b2a6');
  box('white',x,y+3.49,z,w+.25,.108,4.71,white);
  for(const t of [-1,1]){
    const Z=z+t*1.026;
    box('metal',face,y+1.354,Z,.054,1.422,1.16,'#768287');
    box('metal',face+.029,y+1.401,Z,.023,1.326,1.071,'#273940');
    box('metal',face+.043,y+2.287,Z,.018,.435,1.071,'#44545a');
    box('metal',face+.05,y+1.389,Z,.03,1.345,.041,'#707c81');
    box('white',face,y+1.296,Z,.21,.066,1.265,white);
  }
  box('metal',x-.93,y+.017,end,.985,2.469,.093,'#8e9798');
  box('plain',x-.93,y+.045,end-.05*s,.902,2.388,.032,'#d0d5d3');
  box('metal',x-1.24,y+1.056,end-.1*s,.14,.036,.086,steel);
  box('metal',x+.61,y+1.35,end,1.07,1.42,.063,'#6c797f');
  box('metal',x+.61,y+1.41,end-.038*s,.965,1.31,.023,'#2a3e47');
  box('white',x+.61,y+1.29,end,1.18,.08,.198,white);
  // Roof cabinets and brackets supporting the red strip between them.
  box('metal',x+.926,y+3.598,z,.62,1.04,.73,steel);
  box('metal',x+1.25,y+3.642,z,.035,.942,.653,'#161d24');
  box('metal',x+1.12,y+3.598,end+s*.29,.15,.159,.15,steel);
  // Flared fittings in the sports day pan, facing along each straight.
  for(const t of [-1,1]){
    const point=(u,v,r)=>[x+.926+u*r*t,y+4.045+v*r,z+t*(.18+r*4)];
    const rim=[[1,1],[-1,1],[-1,-1],[1,-1]];
    for(let j=0;j<4;j++){
      const a=rim[j],b=rim[(j+1)%4];
      standFace(env,'white','#34393b',point(...a,.045),point(...b,.045),point(...b,.18),point(...a,.18));
    }
    standFace(env,'white','#101517',...rim.map(p=>point(...p,.18)));
  }
}

// Enclosed by the tiers or the end wall. Only treads and risers are exposed.
function standStairs(env,y,z){
  for(let j=0;j<10;j++){
    const x=257.225-j*.375,h=y+.205+j*.185;
    const a=[x,h,z-1],b=[x,h,z+1],l=j?h-.185:y-.05;
    standFace(env,'plain','#c8c6bf',[x,l,z-1],a,b,[x,l,z+1]);
    standFace(env,'plain','#e4e2db',a,[x-.375,h,z-1],[x-.375,h,z+1],b);
  }
}

function standEnd(env,y,z){
  const x=253.72,X=257.225,top=y+3.01,h=y+1.16;
  const edge=Z=>[[x,y-.05,Z],[X,y-.05,Z],[X,h,Z],[x,top,Z]];
  const front=edge(z),back=edge(z-.2);
  standFace(env,'plain','#eeece3',...front);
  standFace(env,'plain','#eeece3',back[1],back[0],back[3],back[2]);
  standFace(env,'plain','#eeece3',back[1],back[2],front[2],front[1]);
  const a=[x,top,z-.1],b=[X,h,z-.1];
  rod(env,a,b,.22);
  for(const t of [.02,.5,.98]){
    const H=top-(top-h)*t;
    env.box('metal',x+(X-x)*t,H,z-.1,.044,.36,.044,white);
  }
  rod(env,[253.61,top+.37,z-.1],[X,h+.37,z-.1],.052);
  standBins(env,y);
}

function westStand(env,y){
  const {box}=env;
  for(const bank of westBanks){
    const {start,end,stairs,side}=bank;
    const south=side>0;
    for(const [a,b] of [[start,stairs-1],[stairs+1,south?end-2.2:end]])for(let i=0;i<5;i++){
      const x=256.85-i*.75;
      box('plain',x,y-.05,(a+b)/2,.75,.44+i*.37,b-a,i%2?'#dad9d4':'#cfceca');
      box('white',x+.34,y+.39+i*.37,(a+b)/2,.08,.03,b-a,white);
    }
    standStairs(env,y,stairs);
    if(south){
      standStairs(env,y,end-1.2);
      standEnd(env,y,end);
    }
    standRail(env,y,bank);
    standBooth(env,y,bank);
  }
  // Keep the overhead band below the board and above the camera path.
  box('metal',256.47,y+3.75,-491.5,.28,.58,9.87,'#b84134');
  box('plain',256.62,y+3.79,-491.5,.034,.5,9.43,'#d76443');
  for(const z of [-494.6,-488.4])box('metal',252.8,y-.05,z,.33,5.2,.41,steel);
  box('metal',252.91,y+4.76,-491.5,.6,5.42,9.42,steel);
  box('white',253.24,y+4.97,-491.5,.072,5,9,'#101417');
  for(let j=0;j<7;j++)box('metal',252.56,y+4.83,-496+j*1.5,.12,5.28,.085,'#394147');
}

function jumpPits(env,y,surface){
  const {box}=env;
  // Re-use the track lighting. The surface is level with the oval and
  // takes up only the space between lane eight and the divider.
  const [left,north]=jumpSurface;
  const strip=surface(...jumpSurface,true,(g,w,d)=>{
    g.fillStyle='#7b7e49';g.fillRect(0,0,w,d);
    g.translate(-left,-north);
    let seed=310;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(const {x,z,w,d,lanes,finish} of jumps){
      const L=lanes*1.22,start=z+d/2;
      g.fillStyle='#94423a';g.fillRect(x-L/2-.18,start,L+.36,finish-start);
      g.fillStyle='#d6c8a8';g.fillRect(x-w/2,z-d/2,w,d);
      for(let i=0;i<1350;i++){
        g.fillStyle=i%2?'#89633833':'#fbebc94f';
        g.fillRect(x-w/2+rand()*(w-.106),z-d/2+rand()*(d-.224),.106,.224);
      }
      // Elongated scuffs interrupt the finer rake lines. Offset the
      // sunlit lip of each impression from its slightly darker hollow.
      for(let i=0;i<90;i++){
        const u=x+(rand()-.5)*(w-.86),v=z+(rand()-.5)*(d-.9);
        const a=rand()*2.2-1.1,r=.05+rand()*.092,l=.14+rand()*.18;
        for(const k of [1,0]){
          g.fillStyle=k?'#fff7dd99':'#69573c57';
          g.beginPath();g.ellipse(u+.076*k,v+.061*k,r,l,a,0,2*PI);g.fill();
        }
      }
      for(let i=0;i<5;i++){
        g.fillStyle='#53372315';
        g.fillRect(x-w/2,z-d/2,.037*(i+1),d);
        g.fillRect(x-w/2,z-d/2,w,.036*(i+1));
      }
    }
  },12);
  // Render the skinny lane edges and rake marks directly on this
  // material. Thin overlaid meshes can disappear at shallow angles.
  if(strip?.material){
    const m=strip.material,base=m.onBeforeCompile,key=m.customProgramCacheKey();
    const code=jumps.map(({x,z,w,d,lanes,finish})=>{
      const L=lanes*1.22;
      return `{
      vec2 p=jumpPoint-vec2(${x.toFixed(3)},${z.toFixed(3)});
      if(p.y>${(d/2).toFixed(3)} && jumpPoint.y<${finish.toFixed(3)}){
        float dist=abs(p.x)-${(L/2).toFixed(3)};
        float surface=1.-smoothstep(.046-stepM*.5,.046+stepM*.5,dist);
        diffuseColor.rgb=mix(vec3(.177,.186,.064),vec3(.295,.055,.042),surface);
        ${lanes===2?'dist=min(abs(dist),abs(p.x));':''}
        float line=clamp((.026+.5*stepM-abs(dist))/stepM,0.,min(1.,.052/stepM));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.771,.67),line);
      }else if(abs(p.y)<${(d/2).toFixed(3)}&&abs(p.x)<${(w/2).toFixed(3)}){
        float sand=fract(52.982*fract(dot(floor(p*58.),vec2(.06711,.00584))));
        float tooth=sin(88.*(p.x+.008*cos(3.8*p.y)+.048*sin(p.y)));
        diffuseColor.rgb*=.918+(.28*(sand-.5)+.047*tooth)*(1.-smoothstep(.01,.07,stepM));
      }
    }`;
    }).join('\n');
    m.onBeforeCompile=(s,r)=>{
      base.call(m,s,r);
      s.vertexShader='varying vec2 jumpPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\njumpPoint=position.xz;');
      s.fragmentShader='varying vec2 jumpPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\nfloat stepM=max(.0001,fwidth(jumpPoint.x));\n'+code);
    };
    m.customProgramCacheKey=()=>key+'-jump-paint';
  }
  for(const {x,z,w,d,lanes} of jumps){
    const L=lanes*1.22;
    const tile=(u,v,b,D,color,h)=>box('plain',x+u,y-.016,z+v,b,h+.016,D,color);
    for(const s of [-1,1]){
      tile(s*(w-.154)/2,0,.154,d,'#b7786d',.052);
      tile(0,s*(d-.154)/2,w-.308,.154,'#b7786d',.052);
      tile(s*(w-.026)/2,0,.026,d,'#d99c86',.056);
    }
    for(let i=0;i<lanes;i++){
      const u=1.22*(i+.5)-L/2;
      const v=d/2+(i?11:2);
      tile(u,v,1.17,.35,'#493d34',.013);
      tile(u,v+.052,1.17,.206,white,.018);
      tile(u,v-.094,1.17,.07,'#db762e',.018);
      for(const a of [-.54,.54])tile(u+a,v+.052,.021,.019,'#696860',.021);
    }
  }
  return strip;
}

// Rose-coloured runways flank a strip of shallow planters. The campus
// photo shows individual staked trees with smaller shrubs between them.
function courtEdge(env,y){
  const {box,cyl}=env,x=357.25,pale='#ddd1b9';
  let seed=37;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Reuse the avenue atlas, preserving its seed in both graphics modes.
  // Stake the young trees on the raised deck instead of the ground below.
  const site={...env,ground:()=>y};
  for(const v of eastLights){
    const z=v+9;
    box('plain',x,y-.06,z,1.17,.42,15,'#b2a18a');
    box('plain',x,y+.30,z,1.176,.039,15,'#7e715a');
    box('plain',x,y+.339,z,1.235,.084,15,pale);
    box('plain',x,y+.423,z,.97,.022,14.81,'#4b452f');
    for(const s of [-1,1])box('plain',x+.581*s,y+.061,z,.021,.066,15,'#7e715a');
    const leafy=env.mats.hedge&&env.mats.white&&env.rng;
    if(leafy)for(const s of [-1,1])vergeSprays(site,x,z-7.31,z+7.31,.81,.601,s,[.158,.296,.051]);
    for(const dz of [-5,0,5]){
      if(Math.abs(z+dz+420)<1.6)continue;
      const u=z+dz+.092*(rnd()-.5),h=2.93+.88*rnd();
      cyl('plain',x,y+.429,u,.073,h,'#675237',7,.038);
      for(let i=0;i<3;i++){
        const a=.31+2*PI*i/3,r=.402;
        rod(env,[x+r*Math.cos(a),y+.419,u+r*Math.sin(a)],[x,y+1.98,u],.052,'#b8aa83');
      }
      cyl('metal',x,y+1.915,u,.098,.077,steel,8);
      if(!leafy)continue;
      const b=env.buf('vergeSprays',x,u);
      for(let i=0;i<17;i++){
        const a=i*2.4+.15,c=Math.cos(a),s=Math.sin(a),w=.55+.279*rnd(),high=i>10;
        const r=high?.52+.174*rnd():.82+.311*rnd(),height=high?1.24+.44*rnd():.41+.56*rnd();
        const base=y+h-(high?.28:.62),U=i%2?.505:.005;
        const point=(d,k,e)=>[x+c*d+s*e,base+k,u+s*d-c*e];
        const light=.88+rnd()*.31;
        if(i%3===1)rod(env,point(0,-.14,0),point(.62*r,.53*height,0),.037,'#625c3f');
        b.quad(point(.012,-.125,-w),point(.07,-.087,w),point(r,height,w),point(r,height+.17,-w),
          [.8*c,.6,.8*s],[[U,.506],[U+.49,.506],[U+.49,.994],[U,.994]],
          [.192*light,.38*light,.077*light],undefined,[.22,.38,.98,1]);
      }
      for(const k of [-1,1]){
        const Z=u+1.24*k;
        creeper(env,x,y+.399,Z,.338,.442,.591,rnd);
        const colour=dz===0||k>0?[.187,.377,.061]:[.368,.074,.037];
        for(const s of [-1,1])vergeSprays(site,x,Z-.601,Z+.601,.676,.922,s,colour);
      }
    }
  }
  for(const z of terraces){
    for(let i=0;i<2;i++){
      const X=x+(i-.5)*.566,Y=y+(i+1)*.321;
      box('plain',X,y-.04,z,.565,Y-y+.04,10.28,'#c1bdae');
      box('white',X-.237,Y,z,.087,.032,10.28,pale);
      for(let j=-2;j<=2;j++)box('plain',X+.034,Y,z+j*2.055,.492,.021,2.031,'#d4d0c4');
    }
  }
}

function southeastApproach(env,y){
  const {box}=env;
  // Follow the same slab as the track, with no kerb on the link.
  box('plain',353.95,y-.041,-414.5,3.9,.041,19,'#c9bdab');
  for(const {x,z,w,d} of serviceBlocks){
    const bays=d>8?4:1,step=d/bays;
    box('plain',x,y-.072,z,w-.12,3.18,d-.12,'#e9e7da');
    box('plain',x,y-.06,z,w,.29,d,'#aba89b');
    box('plain',x,y+3.1,z,w,.14,d,'#9d9f94');
    box('plain',x,y+3.24,z,w+.42,.14,d+.42,white);
    box('plain',x,y+3.38,z,w-.18,.038,d-.18,'#7b8178');
    // Short parapet and transverse roof dividers visible from above.
    for(const s of [-1,1])
      box('white',x+s*(w-.12)/2,y+3.38,z,.12,.27,d,white);
    for(let i=0;i<=bays;i++)box('white',x,y+3.38,z+(d-.12)*(i/bays-.5),w-.24,.23,.12,white);
    for(let i=0;i<bays;i++){
      const t=z+(i+.5)*step-d/2;
      const west=(a,h,b,H,L,col)=>box('metal',x-w/2+a,y+h,t+b,.047,H,L,col);
      // A recessed panel, grilles and simple pressed-metal frame.
      west(.039,.11,0,2.54,1.88,'#444d51');
      for(const s of [-1,1]){
        west(.001,.15,s*.448,2.46,.869,'#849492');
        west(-.026,.98,s*.112,.34,.034,'#c6c5b8');
      }
      west(-.024,1.7,0,.76,1.53,'#344d50');
      for(let k=1;k<7;k++)west(-.061,1.7+k*.107,0,.034,1.53,'#82928e');
      west(-.061,1.7,0,.76,.043,'#abb3ac');
      west(-.026,2.65,0,.083,2.026,'#b6b8ae');
    }
  }
  for(const {x,z,w} of backstops){
    const l=x-w/2,r=x+w/2;
    for(let i=0;i<=5;i++)box('metal',l+w*i/5,y,z,.072,3.25,.072,green);
    for(const h of [.12,3.18])box('metal',x,y+h,z,w,.057,.054,green);
    net(env,[l,y+.12,z],[r,y+.12,z],[r,y+3.18,z],[l,y+3.18,z],green,.075);
  }
}

const eastLights=[-552,-522,-492,-462,-432];
function eastDeck(env,y){
  const {box,walls,cyl}=env;
  box('plain',376.15,y-4.45,-493.25,40.5,4.15,173.5,'#a9a9a2');
  box('white',376.15,y-.3,-493.25,40.5,.265,173.5,'#d6d5cb');
  walls.push([355.9,-580,396.4,-580],[396.4,-580,396.4,-406.5],[396.4,-406.5,355.9,-406.5]);
  southeastApproach(env,y);
  for(const [x,z,w,d] of [[376.15,-579.8,40,0],[396.18,-493.25,0,173.1],[376.15,-406.7,40,0]]){
    const n=Math.ceil((w+d)/3);
    box('plain',x,y-.04,z,w||.16,.24,d||.16,'#dad7ca');
    box('metal',x,y+1.15,z,w||.065,.06,d||.065,steel);
    for(let i=0;i<=n;i++)box('metal',x+w*(i/n-.5),y+.18,z+d*(i/n-.5),.06,.98,.06,steel);
    const p=(s,h)=>[x+w*s,y+h,z+d*s];
    net(env,p(-.5,.18),p(.5,.18),p(.5,1.15),p(-.5,1.15),steel,.097);
  }
  courtEdge(env,y);
  sportsDay(env,y);
  for(const z of eastLights){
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
  function surface(x,z,X,Z,raised,draw,density=4){
    const surface=env.patch(x,z,X,Z,density,(g,w,d)=>{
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
  const field=surface(...p.old[0].slice(1),true,pitch,6);
  westStand(env,y);
  westField(env,y);
  plantBend(env,y);
  northBend(env,y);
  sportsPanels(env,y);
  skippingStation(env,y);
  approachLight(env);
  for(const frame of p.goals)goal(env,y,frame);
  for(const [x,z,face] of p.masts)flood(env,x,y,z,face);
  trackPaint(field,env);
  lightCourt(field,env.night,p.masts,24.5,.92);
  eastDeck(env,y);
  for(const [x,z,X,Z,east] of [[355.9,-580,396.4,-406.5,true],[341,-388,392,sideline,false]]){
    const courts=p.courts.filter(q=>q.east===east).map(paintedCourt);
    const floor=surface(x,z,X,Z,east,(g,w,d)=>{
      g.fillStyle=east?'#5b6b60':'#ae5d49';g.fillRect(0,0,w,d);
      g.save();g.translate(-x,-z);
      if(east){
        g.fillStyle='#c9bdab';
        g.fillRect(x,-408.63,w,2.13);
        g.fillRect(x,-415.5,4.2,6.87);
        shadeShelters(g);
      }
      for(const {x,z,w,d,kind} of courts){
        g.fillStyle=kind==='volleyball'?'#52655d':'#47655b';
        g.fillRect(x-w/2,z-d/2,w,d);
      }
      g.restore();
    });
    courtPaint(floor,courts);
    if(east)lightCourt(floor,env.night,eastLights.flatMap(z=>[[359,z],[395.5,z]]),7.2,.84);
    else{
      // Only soft reflected light from the hall and the classroom wall.
      const spill=[...Array.from({length:6},(_,i)=>[336.95,-385.355+5.91*i]),
        [353.7,-336],[362.9,-336],[372.1,-336],[381.3,-336]];
      lightCourt(floor,env.night,spill,6.3,.314);
    }
    for(const q of courts)courtKit(env,q,east?y:env.ground(q.x,q.z)+.085);
  }
  lightCourt(jumpPits(env,y,surface),env.night,p.masts,24.5,.92);
  return new Set(p.old);
}
