// Clifford School, 学院路. Source and placement constraints in docs/school-sports.md.
import {mouth} from './school-east-plan.js';
import {offDeck} from './school-corner.js';
import {westBanks,display,lip,stairFront,depth as rowDepth,tiers,rise as rowRise,base as rowBase} from './school-track-stand.js';
import {DoubleSide, MeshStandardMaterial, RepeatWrapping, Vector3} from './lib/three.module.min.js';
import {lightCourt} from './court-lighting.js';
import {schoolDeckHeight} from './school-garage.js';
import {groundFinish} from './school-ground.js';
import {creeper} from './academy-lawn.js';
import {vergeSprays,clippedGlobe} from './xueyuan-planting.js';
import {porcelain} from './lakeside-gate.js';
import {plantBend} from './school-bend.js';
import {sportsDay,shadeShelters} from './school-sports-day.js';
import {courtGames} from './school-front-fittings.js';
import {skippingStation,shadeStation} from './school-skipping.js';
import {sportsPanels,westField,shadeWestField,standBins} from './school-sports-panels.js';
import {sportsLayout,paintedCourt,sideline,laneWidth} from './school-sports-layout.js';
import {courtTop} from './school-bar-yard.js';
import {northBend,returnWalks} from './school-north-bend.js';

const PI=Math.PI, white='#f1f0e7', steel='#282f34', green='#187365';
export function schoolSportsPlan(data){
  const layout=sportsLayout(data);
  if(!layout)return;
  const {old,courts}=layout;
  // Both the rendered fittings and the walking clearances use these
  // dimensions. Keep them off the global bike collision layer below.
  const goals=[],masts=[];
  for(const side of [-1,1]){
    goals.push({x:305.5,z:-491.5+side*52.5,dx:0,dz:side,half:3.66,h:2.44,d:2.18,r:.058});
    for(const z of [-520,-463])goals.push({x:305.5+side*32,z,dx:side,dz:0,half:2.4,h:2,d:1.56,r:.045});
    // East masts sit in the planting strip, clear of the jump runways.
    const stations=side<0?[-563.3,-510.5,-455.5]:[-560,-499,-420];
    // The northern one stands inside the rounded corner, still on the line of the film view #schoolfield.
    for(const z of stations)masts.push([side>0?357.25:z===-563.3?265.3:253.1,z,-side]);
  }
  return {old,courts,goals,masts,eastLights,terraces,jumps,serviceBlocks,backstops,westBanks};
}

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
  const sheet=surface.geometry?.parameters?.height??1;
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
      // Where the turf ends behind the north goal the sheet would smear
      // red into green. Take each side's tone from half a metre away.
      float matM=trackPoint.y+55.75,rimM=matM<0.?-1.:1.;
      if(abs(matM)<.5&&46.5-length(vec2(trackPoint.x,max(abs(trackPoint.y)-40.,0.)))>${(8*laneWidth+.33).toFixed(3)}){
        diffuseColor.rgb=diffuse*textureGrad(map,vMapUv+vec2(0.,(rimM*.5-matM)*${(-1/sheet).toFixed(7)}),dFdx(vMapUv),dFdy(vMapUv)).rgb;
        // A thin shadow where the pile drops to the rubber.
        float seamM=fwidth(matM);
        diffuseColor.rgb*=1.-.4*clamp(1.-abs(matM)/max(.012,seamM),0.,1.)*min(1.,.024/seamM);
      }
      const float laneM=${laneWidth.toFixed(10)};
      float bandM=46.5-length(vec2(trackPoint.x,max(abs(trackPoint.y)-40.,0.)));
      // The stencil crosses lane boundaries. Keep its texture footprint
      // independent of the stencil cutout and the lane index.
      vec2 px=dFdx(trackPoint),py=dFdy(trackPoint);
      vec2 p=abs(trackPoint),dp=abs(px)+abs(py);
      float sampleM=max(dp.x,dp.y);
      float sideM=46.5-p.x,edgeM=bandM-8.*laneM;
      const float endM=${sprintEnd.toFixed(3)};
      float stripe=trackInk(bandM-laneM*clamp(floor(.5+bandM/laneM),0.,8.),.026,fwidth(bandM));
      if(sideM<8.*laneM+.16&&p.y<endM+.1){
        // Extend the straights past the tangent. Short dashes where a
        // sprint shares the surface of the curve, solid beyond the oval.
        float u=sideM/laneM,id=clamp(floor(u),0.,7.);
        float dx=u-id-.5;
        if(p.y>40.&&p.y<endM){
          float lineM=laneM*(u-clamp(floor(u+.5),0.,8.));
          float mask=bandM<0.?1.:trackInk(fract(p.y)-.50,.25,dp.y);
          // The extension is barely visible through the continuous
          // painted curves in the school's south-facing finish photo.
          if(trackPoint.x<0.&&trackPoint.y>40.&&bandM>0.)mask*=.25;
          stripe=max(stripe,mask*trackInk(lineM,.025,dp.x));
        }
        if(u<=8.){
          stripe=max(stripe,trackInk(p.y-endM,.035,dp.y));
          float stopM=trackPoint.x>0.?endM-trackPoint.y:trackPoint.y-40.;
          float startM=trackPoint.y+40.;
          if(trackPoint.x<0.&&startM>-.35&&startM<11.){
            // 01:08.70 and 01:22.42. The second, paler line bends
            // towards the grass. Broken white strips cross the lanes.
            float turn=max(0.,u-5.);
            float curved=startM-.13-.094*turn*turn;
            stripe=max(stripe,.74*trackInk(curved,.026,dp.y+.18*turn*dp.x));
            if(u<6.)stripe=max(stripe,trackInk(startM+.045,.026,dp.y));
            float guide=u-.615-.212*startM;
            float row=floor(guide+.5);
            if(row>=0.&&sampleM<.36){
              float run=startM-.026*row+.33;
              float nick=fract(row*.71+floor(run)*.37)-.5;
              float strip=trackInk((guide-row)*laneM+.029*nick,.021,dp.x+.23*dp.y);
              float piece=trackInk(fract(run)-.5,.214+.054*nick,dp.y);
              stripe=max(stripe,.92*piece*strip*(1.-smoothstep(.13,.36,sampleM)));
            }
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
              const vec2 rate=vec2(-1.36/(8.*laneM),1./1.10);
              stripe=max(stripe,textureGrad(trackDigits,uv,px*rate,py*rate).a);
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
      // The close view by the shoes at 00:27.87 shows red granules
      // interrupting the paint. Fade before the flecks become subpixel.
      if(sampleM<.078){
        vec3 q=fract(floor(trackPoint.xyx*106.)*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        float grain=fract((q.x+q.y)*q.z);
        float fade=1.-smoothstep(.006,.078,sampleM);
        if(edgeM<=.32)stripe*=1.-fade*(.23*(1.-grain)+.54*step(grain,.057));
        diffuseColor.rgb*=1.+.47*(grain-.5)*fade;
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.704,.644),stripe);
    `);
  };
  m.customProgramCacheKey=()=>key+'-track-paint';
}


export function pitch(g,w,d){
  // Fit a 400 m inner measuring line (30 cm from the kerb) to the existing oval.
  const lane=laneWidth;
  function oval(i){
    g.beginPath();g.roundRect(i,i,w-2*i,d-2*i,w/2-i);
  }
  // Short grass beyond the north turn. The opposite two corners show
  // pale paving in the drone's overhead approach to the gym.
  g.fillStyle='#555b36';g.fillRect(0,0,w+1,d+1);
  returnWalks(g);
  g.fillStyle='#c9bdab';g.fillRect(0,d/2,w,d/2);
  g.fillStyle='#84756040';
  for(let i=0;i<w;i+=2)g.fillRect(i,d-28,.065,28);
  for(let i=d;i>d-28;i-=2)g.fillRect(0,i,w,.065);
  g.fillStyle='#7e3735';
  for(const x of [0,w-8*lane-.16])g.fillRect(x,d/2-sprintEnd-.16,lane*8+.16,2*sprintEnd+.32);
  // A faint value change between adjacent rolled strips remains visible
  // beyond the distance at which individual paint lines resolve.
  for(let i=0;i<=8;i++){
    oval(i*lane);g.fillStyle=i%2?'#803a36':'#7e3735';g.fill();
  }
  // Slightly lighter patches on the west straight, concentrated near
  // the start. Vary the length along each lane without tiling a decal.
  let seed=578;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<8;i++){
    const x=(i+.5)*lane;
    for(let j=0;j<56;j++){
      const z=d/2-40+(j<18?rand()*6-3:rand()*80);
      g.fillStyle=j%5?'#deac9410':'#3719221c';
      g.fillRect(x+(rand()-.5)*.68-.093,z,.08+rand()*.17,.09+rand()*.51);
    }
  }
  g.lineWidth=.076;g.strokeStyle='#f1dace';
  for(let i=0;i<8;i++){
    // Staggered starts on the other side of the southern bend.
    const r=w/2-(i+.5)*lane,a=(7-i)*lane*2*PI/r;
    const tick=R=>[w/2+R*Math.cos(a),d-w/2+R*Math.sin(a)];
    line(g,...tick(r-lane/2),...tick(r+lane/2));
  }
  g.save();oval(8*lane);g.clip();
  g.fillStyle='#7e3735';g.fillRect(0,0,w,d);
  g.translate(w/2,d/2);
  // The green run-off at the camera end reaches the track. Keep the
  // lighter strips inside the two goals, as in the school photograph.
  // The red north infield starts just behind the net at the skipping event.
  const runoff=55.75;
  g.fillStyle='#354921';g.fillRect(-38,-runoff,76,d/2+runoff);
  // The south-bend photograph puts a light course across the goal
  // area line and a dark one across the penalty area line.
  g.fillStyle='#314e20';g.fillRect(-36,-52.5,72,105);
  g.fillStyle='#4c6023';
  for(let z=-50;z<50;z+=8)g.fillRect(-36,z,72,4);
  // Fine fibres, slight roll seams and wear concentrated in the goal
  // mouths. Bake the pattern once so it cannot crawl across the turf.
  for(const [ink,n] of [['#16281227',5800],['#c2d57826',6200]]){
    g.fillStyle=ink;
    for(let i=0;i<n;i++)g.fillRect(-36+72*rand(),-runoff+rand()*(d/2+runoff),.15+rand()*.245,.105+rand()*.09);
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

// The south courts in the school's 2023 Terry Fox pictures. Paint has
// lifted in ragged, pale islands, thickest in the keys and along the
// lines, and feet have polished wide, lighter paths. Positions invented.
const wornPaint=`
      {
        vec2 g=playPoint;
        float px=max(spread.x,spread.y);
        float busy=soft(g*.19+3.)*.6+soft(g*.53)*.4;
        vec2 bend=g+.35*vec2(soft(g*1.9)-.5,soft(g*1.9+8.)-.5);
        float skin=soft(bend*vec2(1.3,2.1))*.46+soft(bend*4.7)*.3+soft(g*13.)*.16+soft(g*41.)*.08;
        float edge=.705-.085*smoothstep(.42,.72,busy),soften=.006+.25*px;
        float bare=smoothstep(edge-soften,edge+soften,skin);
        float rimmed=smoothstep(edge-.022-soften,edge-.012,skin)-bare;
        // A green undercoat holds on inside the islands, so the concrete
        // shows through in places only.
        vec3 under=mix(vec3(.35,.38,.32),diffuseColor.rgb*1.35+.06,.35+.5*soft(g*2.7+5.))*(.84+.32*soft(g*31.));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.62,.55*clamp(rimmed,0.,1.));
        diffuseColor.rgb=mix(diffuseColor.rgb,under,.8*bare);
        float path=smoothstep(.45,.8,soft(g*.33+21.)*.7+soft(g*1.1)*.3);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.2+.014,.55*path);
      }
`;
// A 75 mm stripe is only 0.3 texels wide on a compact court. Keep the
// colours in the small image, resolve the paint from the actual bounds.
// Only the court under this fragment needs a distance calculation.
export function courtPaint(surface,courts){
  const m=surface?.material;
  if(!m)return;
  const base=m.onBeforeCompile,key=m.customProgramCacheKey();
  // The sheet has four texels a metre. Beside a court edge take its tone
  // from 30 cm further in or out, so the two paints meet under the line.
  const {width:W,height:H}=surface.geometry?.parameters??{width:1,height:1};
  const centres=courts.map(({x,z,w,d,kind,half})=>{
    const game=kind==='tennis'?3:kind==='volleyball'?2:half?1:0;
    const q=[x,z,w/2,d/2].map(n=>n.toFixed(3)).join(',');
    return `{vec4 q=vec4(${q});
      if(all(lessThan(abs(playPoint-q.xy),q.zw+.09))){bounds=q;game=${game};}
      if(all(lessThan(abs(playPoint-q.xy),q.zw+.3)))rim=q;}`;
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
      vec4 rim=vec4(0.);
      ${centres}
      if(rim.z>0.){
        vec2 o=playPoint-rim.xy,a=abs(o),over=a-rim.zw;
        vec2 to=max(over.x,over.y)<0.?min(a,rim.zw-.3):over.x>over.y?vec2(rim.z+.3,a.y):vec2(a.x,rim.w+.3);
        diffuseColor.rgb=diffuse*textureGrad(map,vMapUv+(to-a)*sign(o)*vec2(${(1/W).toFixed(7)},${(-1/H).toFixed(7)}),dFdx(vMapUv),dFdy(vMapUv)).rgb;
      }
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
            // Keep the rim and restricted area centred over each other.
            // Fit the remaining practice markings before the end disc.
            float hoopY=y;
            if(game==1)y+=.42*max(0.,y-1.575);
            float pitch=.5*(spread.x+spread.y);
            float ring=length(vec2(p.x,y-5.8));
            // The reverse view at 08:42 shows a red half-disc cut by
            // the south end line beside the tiles.
            float r=length(vec2(p.x,game==1?bounds.w-uv.y:p.y));
            if(game==0)ink=max(ink,ballLine(p.y,spread.y));
            ink=max(ink,ballLine(r-1.8,pitch));
            float tint=1.-smoothstep(1.8-pitch*.5,1.8+pitch*.5,r);
            if(y<5.8){
              ink=max(ink,ballLine(p.x-2.45,spread.x));
              if(p.x<2.45)tint=1.;
            }
            if(p.x<2.45)ink=max(ink,ballLine(y-5.8,spread.y));
            if(y>5.8||fract(atan(y-5.8,max(.0001,p.x))*3.8197)<.56)
              ink=max(ink,ballLine(ring-1.8,pitch));
            float dist=length(vec2(p.x,hoopY-1.575));
            if(y>1.575)ink=max(ink,ballLine(dist-1.25,pitch));
            else if(y>1.2)ink=max(ink,ballLine(p.x-1.25,spread.x));
            if(game==1)dist=length(vec2(p.x,y-1.575));
            ink=max(ink,y<2.99?ballLine(p.x-6.6,spread.x):ballLine(dist-6.75,pitch));
            if(abs(p.x-2.5)<.075&&y<5.1)
              ink=max(ink,ballLine(y-clamp(floor(y+.07),1.,4.)-.43,spread.y));
            diffuseColor.rgb=mix(diffuseColor.rgb,${courts[0].east?'vec3(.347,.111,.086)':'vec3(.311,.104,.077)'},tint);
          }
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.866,.825,.705),ink);
      }
      ${courts[0].east?'':wornPaint}
    `);
  };
  m.customProgramCacheKey=()=>key+'-court-lines-'+(courts[0].east?'east':'south');
}

function materials({mats,night,cv,tx,rng}){
  // Hongfu and the lakeside school each give schoolTile their own pitch.
  if(rng)mats.standTile??=porcelain(rng,false,true);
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
function net({buf,lin},a,b,c,d,color=white,pitch=.108,grid){
  const A=new Vector3(...a),U=new Vector3(...b).sub(A),V=new Vector3(...d).sub(A);
  const w=grid?.[0]??U.length()/(8*pitch),h=grid?.[1]??V.length()/(8*pitch);
  buf('schoolCord',a[0],a[2]).quad(a,b,c,d,U.cross(V).normalize().toArray(),
    [[0,0],[w,0],[grid?.[2]??w,h],[0,h]],lin(color));
}
function rod({beam},a,b,size,color=white){
  beam('metal',new Vector3(...a),new Vector3(...b),size,size,color);
}

function goal(env,y,{x,z,dx,dz,half,h,d,r}){
  const p=(u,v,H)=>[x+dx*v-dz*u,y+H,z+dz*v+dx*u];
  // The ground frame turns at two mitred corners. Its open ends
  // terminate in the posts and its underside rests on the turf.
  const rail=(w,H)=>[p(half+w,0,H),p(half+w,d+w,H),p(-half-w,d+w,H),p(-half-w,0,H)];
  const section=[rail(.026,0),rail(.026,.045),rail(-.026,.045),rail(-.026,0)];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const a=section[i],b=section[i+1];
    standFace(env,'metal',white,a[j],a[j+1],b[j+1],b[j]);
  }
  // The side mesh narrows towards the roof. Share its row count
  // with the rear and keep each vertical strand straight.
  const rows=dz?3:2.25,depth=dz?1.25:1;
  for(const side of [-half,half]){
    const a=p(side,0,0),b=p(side,d,0),c=p(side,d*.52,h),e=p(side,0,h);
    env.cyl('white',...a,r,h,white,dz?10:8);
    rod(env,b,c,.041);rod(env,c,e,.044);
    net(env,a,b,c,e,white,.108,[depth/.52,rows,depth]);
  }
  rod(env,p(-half,0,h),p(half,0,h),r*2);
  // The south goal's rear cord dips between the braces. Keep the
  // crossbar level and share the same knots across the roof and back.
  if(!dz)rod(env,p(-half,d*.52,h),p(half,d*.52,h),.042);
  const n=dz?4:1;
  const knot=t=>p(t*half,d*.52,h-(dz?.32:0)*(1-t*t));
  for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1,A=knot(a),B=knot(b);
    // Sixteen cells per section. Keep the vertical count constant
    // across sections even where the top seam drops towards the turf.
    net(env,p(a*half,d,0),p(b*half,d,0),B,A,white,.108,[dz?2:5.5,rows]);
    net(env,p(a*half,0,h),p(b*half,0,h),B,A,white,.108,[dz?2:5.5,depth]);
    if(dz)for(const [v,H] of [[-.032,0],[0,-.032]]){
      const hem=([X,Y,Z])=>[X,Y+H,Z+dz*v];
      standFace(env,'metal',white,A,B,hem(B),hem(A));
    }
  }
}

// The near pair seen through the blue tents at 05:29.55 in 运动会.
// Centre one post between the slightly offset surveyed baselines.
const twin={x:370.225,z:-462.6};

// In the 08:39 reverse shot the thick cranked tubes face the short
// courts. Directly behind them the long courts have open trestles.
function basket(env,x,y,z,s,east,half){
  const {box,buf,lin,walls}=env,post=basketPost(z,s),board=z+s*1.2;
  const paired=east&&Math.abs(x-twin.x)<.1&&Math.abs(z-twin.z)<1;
  const paint=paired?'#77c4a1':east?'#399479':'#198978',edge='#ba4824';
  const p=(u,h,v)=>[x+u,y+h,post+s*v];
  const bar=(a,b,w)=>rod(env,a,b,w,paint);
  // Two crossed faces for the thin stays and rungs. The heavier arms
  // retain a closed profile, including when looking up from beneath.
  function stay(a,b,w=.022){
    const cross=new Vector3(...b).sub(new Vector3(...a)).normalize();
    const u=new Vector3(1,0,0);
    if(Math.abs(cross.x)>.9)u.set(0,0,1);
    const v=cross.clone().cross(u).normalize().multiplyScalar(w);
    u.crossVectors(v,cross);
    for(const r of [u,v]){
      const offset=(q,t)=>new Vector3(...q).addScaledVector(r,t).toArray();
      standFace(env,'metal',paint,offset(a,1),offset(b,1),offset(b,-1),offset(a,-1));
    }
  }
  if(paired){
    // The two anchoring pads stay within the existing deck collision
    // footprints. Both backboards retain their mapped centres.
    box('metal',x,y,post,.51,.065,.56,'#366456');
    if(s>0){
      box('metal',twin.x,y,twin.z,.34,.087,.56,paint);
      box('metal',twin.x,y+.082,twin.z,.205,3.776,.205,paint);
    }
    bar([twin.x,y+3.045,twin.z],[x,y+3.045,board],.16);
    const root=[(x+twin.x)/2,y+3.045,(board+twin.z)/2];
    for(const t of [-1,1]){
      stay(root,[x+t*.62,y+3.856,board],.032);
      stay(root,[twin.x+t*.074,y+3.81,twin.z],.027);
    }
  }else if(!east&&!half){
    // 08:39.35, open pavement between the four feet. Interpret the
    // dark patch at the sloping leg as a flush fixing plate.
    for(const t of [-.207,.207]){
      const foot=(u,v)=>p(t+s*u,.005,-.225+v);
      standFace(env,'metal','#323c39',foot(-.048,.055),foot(.048,.055),foot(.048,-.055),foot(-.048,-.055));
      bar(p(t,0,.20),p(t,3.914,.20),.054);
      bar(p(t,0,-.225),p(t,2.91,.20),.055);
      for(const h of [2.95,3.88])stay(p(t,h,.20),p(t,h,1.69),.029);
    }
    const rear=-.225+.425*.58/2.91;
    stay(p(-.207,.58,rear),p(.207,.58,rear),.016);
    for(const h of [.72,2.65,3.86])stay(p(-.21,h,.20),p(.21,h,.20));
  }else{
    if(east)box('metal',x,y,post,.51,.16,.56,'#285648');
    // Each 45° bend cuts the tube at 22.5°. Keep the full diameter
    // perpendicular to all three runs, including the sloping one.
    const r=east?.087:.106,sides=east?6:8,k=Math.SQRT2-1;
    const rib=i=>{
      const a=s*i*2*PI/sides,b=r*Math.sin(a),x=r*Math.cos(a);
      return [p(x,-.01,b),p(x,2.565-k*b,b),p(x,3.035-b,.47+k*b),p(x,3.035-b,1.69)];
    };
    const first=rib(0);
    let prev=first;
    for(let i=1;i<=sides;i++){
      const next=i===sides?first:rib(i);
      for(let j=0;j<3;j++)standFace(env,'metal',paint,prev[j],prev[j+1],next[j+1],next[j]);
      prev=next;
    }
    stay(p(0,2.05,0),p(0,3.035,.94),.035);
    stay(p(0,2.565,0),p(0,2.565,.49));
    if(half)stay(p(0,2.565,.49),p(0,3.035,.49));
    for(const t of [-1,1])stay(p(0,3.035,.82),p(.62*t,3.85,1.69));
  }
  // The clear panel samples a solid thread in the existing transparent
  // net material. Both sides see the target through the same sheet.
  const pane=(u,h,v=0)=>[x+s*u,y+h,board+s*v];
  const clear=[1/128,1/128];
  buf('schoolCord',x,board).quad(pane(-.9,2.9),pane(.9,2.9),pane(.9,3.95),pane(-.9,3.95),
    [0,0,s],[clear,clear,clear,clear],lin('#95bebb'));
  const strip=(a,b,c,d,color,v=.012)=>standFace(env,'white',color,
    pane(a,b,v),pane(c,b,v),pane(c,d,v),pane(a,d,v));
  for(const t of [-1,1]){
    const a=.873*t,b=.275*t;
    strip(a-.027,2.9,a+.027,3.95,white);
    const mount=t*((east||half) ? .62 : .207);
    strip(mount-.045,3.805,mount+.045,3.932,paint,-.009);
    strip(b-.021,3.05,b+.021,3.506,white);
    const h=t>0?3.464:3.05;
    strip(-.255,h,.255,h+.042,white);
  }
  strip(-.846,3.896,.846,3.95,white);
  box('metal',x,y+2.90,board,1.8,.079,.063,paint);
  // The rolled ring has a continuous lip, with no end caps per segment.
  const rib=i=>{
    const u=Math.sin(i*PI/6),v=Math.cos(i*PI/6);
    const point=(r,H)=>[x+u*r,y+H,z+s*1.575+v*r];
    return [point(.237,3.062),point(.237,3.035),point(.213,3.062),
      point(.225,3.05),half&&point(.151,2.89),point(.123,2.67)];
  };
  box('metal',x,y+3.01,board+s*.10,.13,.05,.2,edge);
  const first=rib(0);
  let a=first;
  for(let i=1;i<=12;i++){
    const b=i===12?first:rib(i);
    standFace(env,'metal',edge,a[0],a[1],b[1],b[0]);
    standFace(env,'metal','#e77032',a[0],b[0],b[2],a[2]);
    // 08:39.48, pale loops above the red lower mesh on the practice hoop.
    // Two complete mesh cells per sector keep every vertical seam closed.
    if(half)net(env,a[3],b[3],b[4],a[4],white,.047,[.25,.375]);
    net(env,a[4]||a[3],b[4]||b[3],b[5],a[5],half?'#b43327':white,.047,[.25,half?.625:1]);
    a=b;
  }
  if(!east)walls.push([x-.18,post,x+.18,post]);
}

function courtKit(env,q,y){
  const {x,z,d,east,kind,half}=q;
  if(kind==='basketball'){
    for(const s of half?[1]:[1,-1])basket(env,x,y,z-s*d/2,s,east,half);
    return;
  }
  const tennis=kind==='tennis',l=netHalf(q),h=tennis?1.07:2.43;
  const p=(u,v)=>[x+(tennis?0:u),y+v,z+(tennis?u:0)];
  for(const u of [-l,l])env.box('metal',...p(u,0),.092,h+.095,.092,green);
  // Four equal spans keep the knots aligned through the dip. Each
  // repeat of the existing cord texture has eight openings.
  const top=t=>h-(tennis?.155:.03)*(1-t*t);
  const band=tennis?.055:.07,grid=tennis?[7,2]:[3.5,1.25];
  for(let j=-2;j<2;j++){
    const a=j/2,b=a+.5,A=top(a),B=top(b);
    const left=p(a*l,A-band),right=p(b*l,B-band);
    const tape=[p(a*l,A),p(b*l,B),right,left];
    standFace(env,'white',white,...tape);
    net(env,left,right,p(b*l,tennis?.04:B-1),p(a*l,tennis?.04:A-1),'#314541',.1,grid);
  }
}

function flood(env,x,y,z,face){
  const {box,cyl}=env;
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
      // Pale hoods and divided lenses in the school field photo.
      // Aim the lower row nearer the stand and the upper one farther out.
      const tilt=dy<17?.57:.35,c=Math.cos(tilt),s=Math.sin(tilt);
      const p=(u,h,v=.151)=>[x+face*(.22+c*v+s*h),y+dy+.09+c*h-s*v,z+i*.7-face*u];
      const corners=[[-.285,-.28],[.285,-.28],[.285,.28],[-.285,.28]];
      const front=corners.map(([u,h])=>p(u,h,.145)),rear=corners.map(([u,h])=>p(u,h,-.145));
      standFace(env,'metal',steel,...front);
      for(const j of [0,1,3]){
        const k=(j+1)%4;
        standFace(env,'metal',steel,front[j],rear[j],rear[k],front[k]);
      }
      standFace(env,'metal',steel,...rear.reverse());
      for(const a of [-.236,.016])standFace(env,'schoolFlood',white,
        p(a,-.23),p(a+.22,-.23),p(a+.22,.23),p(a,.23));
      const hood=[p(-.285,.28,.29),p(.285,.28,.29),p(.285,.28,-.145),p(-.285,.28,-.145)];
      standFace(env,'metal','#b3bdbd',...hood);
    }
  }
  for(const d of [-1.78,0,1.78])box('metal',x-face*.62,y+16.65,z+d,.044,1.05,.044,steel);
}

// The balcony photograph and the north approach on 学院路 show a tapered
// carriageway light beside the outbound ramp. Its ring carries radial
// fittings, in contrast to the straight two-tier racks on the field. Two
// street circles of December 2022 fix its foot beside the lamp at the wall.
export const roadMast={x:256.5,z:-554.9,height:32.4};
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
function standRail({box,buf,lin,mats},y,{start,end}){
  const x=253.61,z=(start+end)/2,d=end-start,n=Math.round(d/1.9);
  box('plain',x-.01,y-.04,z,.2,3.05,d,'#eceae1');
  mosaic({buf,lin,mats},'#f0eee8',[x+.11,y+.02,end],[x+.11,y+.02,start],[x+.11,y+3.01,start],[x+.11,y+3.01,end]);
  box('white',x,y+3.01,z,.265,.03,d,white);
  // A round handrail in front of three flat rails, on upright angles
  // which also carry the spiral of wire.
  box('metal',x+.05,y+3.23,z,.052,.052,d,white);
  for(const h of [3.15,3.36,3.52])box('metal',x-.03,y+h,z,.02,.045,d,'#e3e3dd');
  const posts=Math.round(d/2.6);
  for(let i=0;i<=posts;i++){
    const Z=start+.05+(d-.1)*i/posts;
    box('metal',x-.045,y+3.03,Z,.045,1.1,.045,'#c9cbc6');
    if(i<posts)for(const u of [1.24,1.36])box('metal',x+.05,y+3.03,Z+u,.022,.21,.022,white);
  }
  if(mats.gardenCoil){
    // One sleeve of the alpha strip shared with the garden walls.
    const r=.235,h=y+3.86,C=buf('gardenCoil',x,z),n=10;
    for(let j=0;j<n;j++){
      const p=(a,Z)=>[x-.045+r*Math.cos(a),h+r*Math.sin(a),Z],a=j*2*PI/n,b=a+2*PI/n,t=d*4.6;
      C.quad(p(a,start),p(a,end),p(b,end),p(b,start),[Math.cos((a+b)/2),Math.sin((a+b)/2),0],
        [[0,j/n],[t,j/n],[t,(j+1)/n],[0,(j+1)/n]],[.82,.83,.82]);
    }
    box('metal',x-.045,h+r-.012,z,.006,.006,d,'#8b8f90');
    box('metal',x-.045,h-r+.006,z,.006,.006,d,'#8b8f90');
  }
  // Read south to north at 07:12 in the sports-day pan. The out-of-
  // focus pennants and colours on the other side are approximations.
  const palette=['#e55250','#58a9c4','#97c766','#f0867f','#e8c852','#d35a86'];
  const colours='012302034203405014032104320';
  for(let i=0;i<=n;i++){
    const Z=start+.13+(d-.26)*i/n;
    const cloth=buf('white',x,Z),c=lin(palette[colours[(n-i)%colours.length]]);
    const tail=.09*Math.sin(i*1.83),drop=.14*Math.cos(i*2.1),drift=.135*Math.cos(i*1.21);
    const point=(u,v,w)=>[x+u,y+v,Z+w];
    // At 38 mm across, a crossed pair of double-sided strips holds the
    // pole silhouette from the pitch, the top row and the road below.
    const head=5.49-.21*(i%3===0);
    for(const [u,w] of [[0,.019],[-.019,0]])standFace({buf,lin},'metal','#c2bbb0',
      point(u,3.084,w),point(-u,3.084,-w),point(-u,head,-w),point(u,head,w));
    const a=point(0,head-.06,0),b=point(.064,head-.1,.33),e=point(0,4.74,0),f=point(-.06,4.72,.29+.35*drift);
    const g=point(tail,4.03+drop,.044+drift),h=point(tail+.086,3.92+drop,.31+drift);
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    cloth.quad(a,b,f,e,[.96,0,.28],uv,c,undefined,[1,.95,.72,.85]);
    cloth.quad(e,f,h,g,[.96,0,-.28],uv,c,undefined,[.85,.72,.99,.84]);
  }
}

// Small square white mosaic, about 47 mm with its joint, as on the stand
// in the school's January 2022 photographs.
const mosaic=(env,colour,a,b,c,d,shade)=>
  standFace(env,env.mats.standTile?'standTile':'plain',colour,a,b,c,d,shade,1.5);
function standFace({buf,lin},m,colour,a,b,c,d,shade,span=3){
  const p=new Vector3(...a),u=new Vector3(...b).sub(p),v=new Vector3(...d).sub(p);
  const n=u.cross(v).normalize().toArray();
  // Keep the tile pitch constant even on the tapering end wall.
  const uv=[a,b,c,d].map(([x,y,z])=>[(n[0]&&!n[1]?z:x)/span,(n[1]?z:y)/span]);
  buf(m,a[0],a[2]).quad(a,b,c,d,n,uv,lin(colour),undefined,shade);
}

// Two dark windows face the lanes. The doors and returns face the opening.
function standBooth(env,y,{x,w,booth:z,side:s}){
  const {box}=env;
  const face=x+w/2,end=z-s*2.25;
  const east=(X,Z,v,d,h,c,shade)=>standFace(env,'white',c,[X,y+v,Z+d/2],[X,y+v,Z-d/2],
    [X,y+v+h,Z-d/2],[X,y+v+h,Z+d/2],shade);
  box('plain',x,y-.05,z,w-.05,3.29,4.45,'#e4e2d9');
  const X=w/2,Z=2.25,skin='#f2f0ea';
  for(const [u,v,U,V] of [[X,Z,X,-Z],[-X,-Z,-X,Z],[X,-Z,-X,-Z],[-X,Z,X,Z]])
    mosaic(env,skin,[x+u,y-.05,z+v],[x+U,y-.05,z+V],[x+U,y+3.25,z+V],[x+u,y+3.25,z+v]);
  // Deep lower fascia with a thinner lip running out past it.
  box('white',x,y+3.24,z,w+.35,.25,4.79,white);
  box('white',x,y+3.49,z,w+.56,.108,4.98,white);
  box('plain',x,y+3.598,z,w+.3,.02,4.7,'#a5a49b');
  // Earthing wire on stub posts around the roof.
  for(const u of [-1,1]){
    box('metal',x+u*2.05,y+3.73,z,.01,.01,4.76,'#8c8e8b');
    box('metal',x,y+3.73,z+u*2.38,4.1,.01,.01,'#8c8e8b');
    for(const v of [-1,0,1]){
      box('metal',x+u*2.05,y+3.598,z+v*2.38,.014,v?.42:.14,.014,'#8c8e8b');
    }
  }
  // Roof drain on the outer end: down through the fascia, then an
  // elbow back into the tiles.
  {
    const e=z+s*2.25,o=s*.2,pipe='#e9e5da';
    env.cyl('white',x+.72,y+2.9,e+o,.043,.36,pipe,10);
    env.cyl('white',x+.72,y+2.885,e+o,.054,.07,pipe,10);
    env.beam('white',new Vector3(x+.72,y+2.91,e+o),new Vector3(x+.72,y+2.76,e-s*.02),.082,.082,pipe);
    box('metal',x+.72,y+2.71,e+s*.004,.12,.12,.012,'#55595a');
    box('white',x+.95,y+1.36,e+s*.012,.09,.13,.024,'#e6e3da');
  }
  for(const t of [-1,1]){
    const Z=z+t*1.026,sill=1.62,high=1.24,tall=.97;
    // Black two-leaf sliding window flush with the tiles, its foot just
    // above eye level in the 2022 photographs.
    box('metal',face,y+sill,Z,.05,high,1.18,'#1d2224');
    // BV1CJ41127ms 03:26.62–03:26.81. Both north panes lighten
    // towards the sill, particularly the one nearest the opening.
    const light=s<0?(t>0?.96:.56):.34;
    east(face+.027,Z,sill+.045,1.094,.66*tall,'#69777b',[light,.78*light,.2,.26]);
    east(face+.027,Z,sill+.045+.66*tall,1.094,high-.09-.66*tall,'#303c44');
    // Lighter strip inside the south booth in the 03:24.44 pan.
    if(s===1&&t===-1){
      const p=(u,v)=>[face+.032,y+v,Z+u];
      standFace(env,'plain','#8c9999',p(-.22,sill+.05),p(-.533,sill+.05),p(-.533,sill+1.16),p(-.334,sill+1.16));
    }
    east(face+.037,Z,sill+.03,.055,high-.06,'#15191a');
    east(face+.037,Z-.02,sill+.045,.008,high-.09,'#6d777b');
  }
  box('metal',x-.93,y+.017,end,.985,2.469,.093,'#8e9798');
  box('metal',x-1.24,y+1.056,end-.1*s,.14,.036,.086,steel);
  box('metal',x+.61,y+1.35,end,1.07,1.42,.063,'#6c797f');
  const inset=(u,v,w,h,d,c)=>{
    const p=(t,k)=>[x+u-t*s,y+k,end-d*s];
    standFace(env,'white',c,p(-w/2,v),p(w/2,v),p(w/2,v+h),p(-w/2,v+h));
  };
  inset(.61,1.41,.965,1.31,.039,'#2a3e47');
  inset(.61,2.355,.986,.042,.046,'#768287');
  inset(.61,1.389,.041,1.35,.051,'#768287');
  // Flush door skin on the solid metal backing.
  inset(-.93,.045,.902,2.388,.066,'#d0d5d3');
  inset(-.93,.087,.823,.169,.073,'#abb4b1');
  inset(-1.24,.967,.069,.185,.075,'#798183');
  box('white',x+.61,y+1.29,end,1.18,.08,.198,white);
  // Roof cabinets and brackets supporting the red strip between them.
  box('metal',x+.926,y+3.598,z,.62,1.04,.73,steel);
  east(x+1.242,z,3.642,.653,.942,'#12191f');
  for(let i=0;i<7;i++)east(x+1.25,z,3.698+i*.132,.561,.027,'#354148');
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

// Halfway across each row the next stair rises above the seat. Only
// the first step projects past the sloping wall on the outer flights.
function standStairs(env,y,z,wall=0){
  for(let j=0;j<2*tiers;j++){
    const x=stairFront-j*rowDepth/2,h=y+rowBase+(j+1)*rowRise/2;
    const back=x-(j===2*tiers-1?rowDepth:rowDepth/2);
    const a=[x,h,z-1],b=[x,h,z+1],l=j?h-rowRise/2:y-.05;
    standFace(env,'white','#9d988e',[x,l,z-1],a,b,[x,l,z+1]);
    standFace(env,'white','#b0aba1',a,[back,h,z-1],[back,h,z+1],b);
    if(j%2===0){
      if(!j||wall!==-1)standFace(env,'white','#9d988e',[x,l,z-1],[back,l,z-1],[back,h,z-1],a);
      if(!j||wall!==1)standFace(env,'white','#9d988e',[back,l,z+1],[x,l,z+1],b,[back,h,z+1]);
    }
    standFace(env,'metal','#999b96',[x-.033,h+.004,z-1],[x-.069,h+.004,z-1],
      [x-.069,h+.004,z+1],[x-.033,h+.004,z+1]);
  }
}

function standEnd(env,y,z){
  const x=253.72,X=257.225,top=y+3.01,h=y+1.16;
  const edge=Z=>[[x,y-.05,Z],[X,y-.05,Z],[X,h,Z],[x,top,Z]];
  const front=edge(z),back=edge(z-.2);
  mosaic(env,'#f0eee8',...front);
  standFace(env,'plain','#eeece3',back[1],back[0],back[3],back[2]);
  standFace(env,'plain','#eeece3',back[1],back[2],front[2],front[1]);
  const a=[x,top,z-.1],b=[X,h,z-.1];
  rod(env,a,b,.22);
  for(const t of [.02,.5,.98]){
    const H=top-(top-h)*t;
    env.box('metal',x+(X-x)*t,H,z-.1,.044,.36,.044,white);
  }
  rod(env,[253.61,top+.37,z-.1],[X,h+.37,z-.1],.052);
}

// Both ends meet a booth or stairs at least as high as the seating.
function seating(env,y,a,b){
  for(let i=0;i<tiers;i++){
    const x=lip-i*rowDepth,X=x-rowDepth,h=y+rowBase+(i+1)*rowRise;
    const low=i?h-rowRise:y-.05;
    const strip=(m,c,l,r,H,n=a,s=b)=>standFace(env,m,c,[r,H,n],[l,H,n],[l,H,s],[r,H,s]);
    const face=(l,r,c)=>standFace(env,'white',c,[x,l,a],[x,r,a],[x,r,b],[x,l,b]);
    face(low,h-.045,i%2?'#98938a':'#9d988e');
    face(h-.045,h,'#b3aea4');
    strip('white',i%2?'#aca79d':'#a5a096',X,x,h);
    strip('metal','#b3b2aa',x-.086,x-.062,h+.004);
    strip('metal','#aaaead',X,X+.036,h+.004);
    for(let z=a+3.8;z<b-.12;z+=3.8)
      strip('metal','#adaea8',X+.036,x-.086,h+.004,z,z+.016);
  }
}

function westStand(env,y){
  const {box}=env;
  standBins(env,y);
  for(const bank of westBanks){
    for(const [a,b] of bank.seats)seating(env,y,a,b);
    if(Math.abs(bank.stairs-bank.outer)>.1)standStairs(env,y,bank.stairs);
    standStairs(env,y,bank.outer,bank.side);
    standEnd(env,y,bank.edge+(bank.side<0?.2:0));
    standRail(env,y,bank);
    standBooth(env,y,bank);
  }
  // Keep the overhead band below the board and above the camera path.
  const {z,bottom,height}=display;
  // The closing pan of Pink Shirt Day connects the pale booth fascias.
  // Seat both lips on the recessed core. The ends butt directly
  // against each booth's matching roof course, so omit the end caps.
  box('plain',255.25,y+3.31,z,4.09,.18,8.88,'#b4b2a6');
  for(const [h,H,X,d] of [[3.24,3.49,257.4,8.71],[3.49,3.598,257.505,8.52]]){
    const lip=(x,l,u,v)=>standFace(env,'white',white,[x,y+l,z-d/2],[u,y+v,z-d/2],
      [u,y+v,z+d/2],[x,y+l,z+d/2]);
    lip(h<3.31?257.213:257.295,h,X,h);
    lip(X,h,X,H);
    lip(X,H,h<3.31?257.295:257.213,H);
    lip(257.213,h<3.31?3.31:H,257.213,h);
  }
  // The sports day band has deeper red ends. The lettering cannot
  // be read. Keep the coloured tails high at the rear of the opening.
  box('metal',256.47,y+3.75,z,.186,.684,9.87,'#ba3943');
  const strip=(c,x,v,w,h,shade)=>{
    const a=z+w/2,b=z-w/2;
    standFace(env,shade?'white':'plain',c,[x,y+v,a],[x,y+v,b],[x,y+v+h,b],[x,y+v+h,a],shade);
  };
  strip('#e06d53',256.572,3.809,8.82,.552);
  // 03:24.44, reading left to right from the pitch. The slim T rails
  // and each folded tail use the existing double-sided materials.
  for(const [t,c] of [[4.03,'#5285ab'],[2.37,'#d5786a'],[.65,'#578bb4'],[-1.13,'#cc4c78'],[-3.04,'#e9c14f']]){
    const p=(u,h,v=0)=>[253.86+v,y+h,z+t+u],k=.039*t;
    const rail=(u,h,v,H)=>standFace(env,'metal','#8c928d',p(u,h,-.635),p(u,h,3.455),
      p(v,H,3.455),p(v,H,-.635));
    rail(0,3.244,0,3.31);
    rail(-.038,3.244,.038,3.244);
    const a=p(0,3.244,.035),b=p(k,2.69,.07);
    standFace(env,'white',c,p(-.113,3.244),a,b,p(-.116+k,2.652,-.02));
    standFace(env,'white',c,a,p(.113,3.244),p(.079+k,2.706,.018),b);
  }
  // Dark 9 by 5 m active area above a deeper boxed base. Its two posts
  // still land on the original blocked points in campus-deck.js.
  for(const Z of [-494.6,-488.4])box('metal',252.8,y-.05,Z,.33,bottom+.47,.41,steel);
  box('metal',display.x,y+bottom,z,.6,height,9.42,steel);
  // Pink Shirt Day 01:53. The unlit panel catches light low on its face.
  strip('#181c20',253.218,bottom+.21,9,5,[1,1,.44,.44]);
  strip('#677079',253.237,bottom+.06,9.39,.048);
  box('metal',252.943,y+bottom+height,z,.721,.078,9.559,'#747b7c');
  // Double-sided webs and flanges retain the silhouette from 学院路.
  for(let j=-3;j<=3;j++){
    const p=(x,u,h)=>[x,y+bottom+h,z+j*1.5+u];
    const rib=(x,u,X,v)=>standFace(env,'metal','#394147',p(x,u,.065),p(X,v,.065),p(X,v,5.345),p(x,u,5.345));
    rib(252.5,0,252.61,0);
    rib(252.5,-.0425,252.5,.0425);
  }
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
        vec2 chip=floor(jumpPoint*106.);
        float rubber=fract(52.982*fract(dot(chip,vec2(.06711,.00584))));
        diffuseColor.rgb=mix(vec3(.177,.186,.064),vec3(.295,.055,.042),surface)*
          (1.+.42*(rubber-.5)*(1.-smoothstep(.006,.05,stepM)));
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
    // 05:38, a dusty cap turns down into a darker rose edge. Join
    // the four corners without overlapping trim or buried bottom faces.
    const rim=(inset,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>
      [x+u*(w/2-inset),y+h,z+v*(d/2-inset)]);
    let edge=rim(0,-.016);
    for(const [inset,h,c] of [[0,.052,'#a6635c'],[.128,.052,'#d3a393'],[.154,.032,'#c08177'],[.154,-.016,'#a45e57']]){
      const next=rim(inset,h);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        standFace(env,'plain',c,edge[j],edge[k],next[k],next[j]);
      }
      edge=next;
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
      // A loose, upright crown. Two side branches of unequal height keep
      // it from reading as a clipped ball.
      const crown=(dx,dy,dz,r,sy,plan)=>clippedGlobe(env,x+dx,y+h+dy,u+dz,r,sy,plan);
      const turn=6.28*rnd(),lean=.3+.1*rnd(),few=env.compact;
      const green=[.17+.05*rnd(),.37+.05*rnd(),.075];
      crown(0,.5,0,.56+.07*rnd(),1.45,{panels:7,courses:4,shoots:few?24:64,leaf:few?1.9:1.5,tint:green});
      for(const s of [-1,1])crown(s*lean*Math.cos(turn),.18+.26*s*rnd(),s*lean*Math.sin(turn),.37+.06*rnd(),1.05,
        {panels:6,courses:3,shoots:few?12:34,leaf:few?2:1.6,tint:green});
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
  // The body stops short behind the eastern exit, which needs its depth.
  box('plain',372.15,y-4.45,-493.25,32.5,4.15,173.5,'#a9a9a2');
  for(const [a,b] of [[-580,mouth.n],[mouth.s,-406.5]])
    box('plain',392.4,y-4.45,(a+b)/2,8,4.15,b-a,'#a9a9a2');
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

// Between lane eight and the lowest seat: a worn white kerb, a strip of
// concrete dusted red by the track and heavy drain covers, each cast
// with a row of rounded slots. School photographs, January 2022.
export const standApron={l:257.24,r:259,n:-525.2,s:-433};
const drainCovers=`
  {
    vec2 g=groundPoint,w=fwidth(g);
    float px=max(w.x,w.y),u=${standApron.r.toFixed(2)}-g.x;
    float drift=soft(g*.9)*.5+soft(g*3.1+4.)*.3+soft(g*11.)*.2;
    vec3 c=vec3(.40,.375,.335)*(.72+.5*drift);
    c*=1.+.3*(cellHash(floor(g*170.))-.5)*resolved(.006,px)+.16*(soft(g*47.)-.5)*resolved(.021,px);
    // Rubber dust fades away from the track.
    c=mix(c,vec3(.33,.16,.125),.5*smoothstep(.72,.12,u)*smoothstep(.2,.75,soft(g*6.)*.5+drift*.6));
    // Dark tide line at the foot of the steps.
    c*=1.-.3*smoothstep(1.3,1.76,u)*smoothstep(.35,.7,soft(g*vec2(4.,1.3)));
    float v=g.y/.86+.07*cellHash(vec2(floor(g.x*.1),3.)),id=floor(v),f=fract(v);
    float cover=step(.64,u)*step(u,1.2);
    if(cover>0.){
      c=vec3(.43,.415,.385)*(.8+.3*cellHash(vec2(id,7.))+.3*(drift-.5));
      c*=1.+.34*(cellHash(floor(g*190.))-.5)*resolved(.0053,px);
      vec2 p=vec2(u-.92,(fract(f*5.)-.5)*.172);
      float slot=length(vec2(max(abs(p.x)-.165,0.),p.y))-.026;
      float e=max(px,.002);
      // A lit far lip and the grating far down in the dark.
      float hole=clamp(.5-slot/e,0.,1.)*min(1.,.05/px);
      float mesh=.35+.65*step(.5,fract(u*62.))*resolved(.016,px);
      c*=1.+.22*(1.-smoothstep(.0,.014,slot))*(1.-hole);
      c=mix(c,vec3(.009,.0095,.01)*(1.+1.6*mesh*step(.3,cellHash(vec2(id,floor(f*5.))))),.985*hole);
      c*=1.-.72*paintLine((.5-abs(f-.5))*.86,.006,w.y);
    }
    float seam=max(paintLine(u-.64,.008,w.x),paintLine(u-1.2,.008,w.x));
    c*=1.-.7*seam;
    float crack=(soft(vec2(g.y*.8,2.))-.5)*.5+(soft(vec2(g.y*9.,6.))-.5)*.05;
    c*=1.-.4*paintLine(u-.4-crack,.004,w.x)*step(.55,soft(vec2(g.y*.27,11.)))*step(u,.62);
    // Kerb paint, rubbed through to the cement and smeared with red.
    float paint=clamp((.145-u)/w.x+.5,0.,1.);
    float bare=smoothstep(.56,.74,soft(g*vec2(21.,6.))*.6+soft(g*3.3)*.45);
    vec3 k=mix(vec3(.74,.72,.68),vec3(.43,.38,.33),bare);
    k=mix(k,vec3(.55,.24,.19),.55*smoothstep(.62,.85,soft(g*vec2(9.,1.7)+30.)));
    c=mix(c,k*(1.-.45*paintLine(u-.145,.008,w.x)),paint);
    c*=1.-.4*paintLine(fract(g.y/1.02)*1.02-.5,.004,w.y)*paint;
    diffuseColor.rgb=c;
    groundSheen=.05*drift;
  }
`;
function apron(env,y){
  const {l,r,n,s}=standApron;
  const mesh=env.patch(l,n,r,s,1,(g,w,d)=>{g.fillStyle='#a9a398';g.fillRect(0,0,w+1,d+1)},
    .085,.94,false);
  const p=mesh.geometry?.attributes.position;
  for(let i=0;i<p?.count;i++)p.setY(i,y-.022);
  if(p)p.needsUpdate=true;
  mesh.geometry?.computeBoundingSphere();
  return groundFinish(mesh,'covers',{extra:drainCovers,name:'-stand'});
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
      pos.needsUpdate=true;
      // The painted ground stops at the rounded corner of the deck.
      if(geo.index){
        const a=Array.from(geo.index.array),keep=[];
        for(let i=0;i<a.length;i+=3)if(![0,1,2].some(k=>offDeck(pos.getX(a[i+k]),pos.getZ(a[i+k]))))keep.push(a[i],a[i+1],a[i+2]);
        if(keep.length<a.length)geo.setIndex(keep);
      }
      geo.computeBoundingSphere();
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
  courtGames(env);
  approachLight(env);
  for(const frame of p.goals)goal(env,y,frame);
  for(const [x,z,face] of p.masts)flood(env,x,y,z,face);
  trackPaint(field,env);
  lightCourt(field,env.night,p.masts,24.5,.64);
  eastDeck(env,y);
  for(const [x,z,X,Z,east] of [[355.9,-580,396.4,-406.5,true],[341,courtTop,392,sideline,false]]){
    const courts=p.courts.filter(q=>q.east===east).map(paintedCourt);
    const floor=surface(x,z,X,Z,east,(g,w,d)=>{
      // Past the last metre, or a part texel lets the soil through.
      g.fillStyle=east?'#587664':'#b27366';g.fillRect(0,0,w+1,d+1);
      g.save();g.translate(-x,-z);
      if(east){
        g.fillStyle='#c9bdab';
        g.fillRect(x,-408.63,w,2.13);
        g.fillRect(x,-415.5,4.2,6.87);
        shadeShelters(g);
      }
      for(const {x,z,w,d,kind} of courts){
        g.fillStyle=kind==='volleyball'?'#52655d':east?'#547967':'#4b876a';
        g.fillRect(x-w/2,z-d/2,w,d);
      }
      if(!east){
        // Narrow dark seam between the two banks of posts.
        g.fillStyle='#683a3d';
        g.fillRect(x,-352.38,w,.132);
        // Small patches of worn paint, visible in the low reverse shot.
        for(let i=1;i<230;i++){
          g.fillStyle=i%3?'#e6d6c00d':'#36252212';
          g.beginPath();
          g.ellipse(x+(i*7.31)%w,z+(i*13.27)%d,.15+i%5*.09,.12+i%3*.07,i*.367,0,2*PI);
          g.fill();
        }
      }
      g.restore();
    });
    courtPaint(floor,courts);
    groundFinish(floor,'acrylic');
    if(east)lightCourt(floor,env.night,eastLights.flatMap(z=>[[359,z],[395.5,z]]),7.2,.6);
    else{
      // Only soft reflected light from the hall and the classroom wall.
      const spill=[...Array.from({length:6},(_,i)=>[336.95,-385.355+5.91*i]),
        [353.7,-336],[362.9,-336],[372.1,-336],[381.3,-336]];
      lightCourt(floor,env.night,spill,6.3,.314);
    }
    for(const q of courts)courtKit(env,q,east?y:env.ground(q.x,q.z)+.085);
  }
  for(const s of [jumpPits(env,y,surface),apron(env,y)])lightCourt(s,env.night,p.masts,24.5,.64);
  return new Set(p.old);
}
