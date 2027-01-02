// One local light volume shared by the room batches. It follows the room
// when the desks and walls are mounted at the estate's classroom door.
// No per-frame ray queries, extra draws or moving shadow maps.
import {Box3,Color,Data3DTexture,LinearFilter,RedFormat,Vector3} from './lib/three.module.min.js';
import {outlook,paintedPanes} from './school-outlook.js';
import {litRooms,roomProbe} from './figure-light.js';

const glass=new Set(['daylight','frost','milkGlass','glazing','day','sky']);
const polished=['ash','floor','diningFloor','dormTiles','linoleum','labTiles','tiles','court','surface','gymFloor','gymPaint'];
// The camera opens up after sunset for the grounds. Rooms hold their own
// level, so paper, tiles and desks keep their edges at any hour.
const limit=x=>Math.min(1,Math.max(0,x));

// Two tent filters at different scales. The depth of clear air above each
// surface is sampled separately for overhangs and the undersides of desks.
function filter(a,b,nx,ny,k){
  const n=a.length;
  function axis(src,out,s){
    for(let i=s;i<n-s;i++)out[i]=.5*src[i]+.25*(src[i-s]+src[i+s]);
  }
  axis(a,b,k);
  axis(b,a,k*nx);
  axis(a,b,k*nx*ny);
}

// Transfer daylight one slice at a time. Each slice receives a bilinear
// sample of the last, higher and slightly closer to the source. This
// softens the shadows with distance from a frame, rail or desktop.
function transmit(light,solid,nx,ny,nz,s,dx,dz){
  const along=dx?1:nx*ny,across=dx?nx*ny:1;
  const depth=dx?nx:nz,width=dx?nz:nx,sign=dx||dz,step=along*sign;
  const fade=Math.exp(-.145*s);
  for(let j=1;j<depth-1;j++){
    const row=(sign>0?j:depth-1-j)*along;
    for(let k=1;k<width-1;k++){
      const end=row+k*across+nx*(ny-1);
      for(let i=row+k*across+nx;i<end;i+=nx){
        const p=i-step,q=p+nx;
        const v=.26*light[p]+.12*light[p+across]+.42*light[q]+.2*light[q+across];
        light[i]=Math.max(light[i],v*fade*(1-.96*solid[i]));
      }
    }
  }
}

function volume(meshes,compact,boxes,lamps,windows){
  const bounds=new Box3();
  for(const mesh of meshes)bounds.union(mesh.geometry.boundingBox);
  const inner=bounds.clone();
  const d=bounds.getSize(new Vector3());
  const size=Math.max(compact ? .099 : .07,Math.cbrt(d.x*d.y*d.z/(compact?245000:560000)),
    Math.max(d.x,d.y,d.z)/148);
  const nx=8+Math.ceil(d.x/size),ny=8+Math.ceil(d.y/size),nz=8+Math.ceil(d.z/size);
  const low=bounds.min.addScalar(-4*size);
  const len=nx*ny*nz,solid=new Float32Array(len),soft=new Float32Array(len);
  const ray=new Float32Array(len),ambient=new Float32Array(len),data=new Uint8Array(len*4);
  // The part of the soft light that came through the windows, at a third
  // of the resolution. After dusk it fades and leaves the lamps.
  const wash={nx:Math.ceil(nx/3),ny:Math.ceil(ny/3),nz:Math.ceil(nz/3)};
  wash.sx=size*nx/wash.nx;wash.sy=size*ny/wash.ny;wash.sz=size*nz/wash.nz;
  wash.v=new Float32Array(wash.nx*wash.ny*wash.nz);

  function block(dst,x,y,z,w,h,d,weight){
    const u=(x-low.x-w/2)/size,v=(y-low.y)/size,t=(z-low.z-d/2)/size;
    const U=u+w/size,V=v+h/size,T=t+d/size;
    for(let k=Math.max(0,Math.floor(t));k<Math.min(nz,T);k++){
      const a=Math.min(k+1-t,T-k,1);
      for(let j=Math.max(0,Math.floor(v));j<Math.min(ny,V);j++){
        const b=Math.min(a,j+1-v,V-j)*weight;
        const row=nx*(j+k*ny);
        for(let i=Math.max(0,Math.floor(u));i<Math.min(nx,U);i++){
          const value=b*Math.min(i+1-u,U-i,1);
          if(value>dst[row+i])dst[row+i]=value;
        }
      }
    }
  }
  for(const [x,y,z,w,h,d] of boxes){
    const thickness=Math.min(w,h,d);
    block(solid,x,y,z,w,h,d,.36+.64*limit(thickness/size));
  }

  // Broad luminous areas around fixtures. A narrow lamp adds a local
  // pool on the ceiling, a window washes the whole adjacent wall.
  const fine={nx,ny,nz,sx:size,sy:size,sz:size,v:ambient};
  function spill({nx,ny,nz,sx,sy,sz,v},x,y,z,r,amount){
    const a=(x-low.x)/sx-.5,b=(y-low.y)/sy-.5,c=(z-low.z)/sz-.5;
    const rx=r/sx,ry=r/sy,rz=r/sz;
    for(let k=Math.max(0,Math.ceil(c-rz));k<Math.min(nz,c+rz);k++){
      const f=1-((k-c)/rz)**2;
      for(let j=Math.max(0,Math.ceil(b-ry));j<Math.min(ny,b+ry);j++){
        const g=f-((j-b)/ry)**2;
        if(g<=0)continue;
        const row=nx*(j+k*ny);
        for(let i=Math.max(0,Math.ceil(a-rx));i<Math.min(nx,a+rx);i++){
          const fall=g-((i-a)/rx)**2;
          if(fall>0)v[row+i]+=amount*fall*fall;
        }
      }
    }
  }
  for(const [x,y,z] of lamps){
    spill(fine,x,y,z,1.83,.344);
    spill(fine,x,y,z,.73,.214);
  }
  // Identify clerestories built from thin luminous boxes.
  // Determine the room-facing side only after all bounds are known.
  for(const pane of windows)if(!pane[5]&&!pane[6]){
    const x=pane[0]-low.x-d.x/2-4*size,z=pane[2]-low.z-d.z/2-4*size;
    if(pane[7])pane[5]=x>0?-1:1;
    else pane[6]=z>0?-1:1;
  }
  const dx=windows[0]?.[5]??0,dz=windows[0]?.[6]??0;
  for(const [x,y,z,w,h,u,v] of windows){
    const radius=Math.max(2.25,Math.min(5.4,Math.max(w,h)*1.36));
    for(const grid of [fine,wash])spill(grid,x+u*.46,y+h*.5,z+v*.46,radius,.789);
    if(u!==dx||v!==dz)continue;
    block(ray,x+dx*size*.72,y,z+dz*size*.72,dx?size*1.54:w,h,dz?size*1.54:w,1);
  }
  if(dx||dz)transmit(ray,solid,nx,ny,nz,size,dx,dz);
  filter(solid,soft,nx,ny,1);
  for(let i=0;i<len;i++){
    const k=4*i,glow=ambient[i];
    data[k]=255*soft[i]+.5;
    data[k+2]=255*ray[i]+.5;
    data[k+3]=glow>=1?255:255*glow+.5;
  }
  // Fade down through open air. Overhead surfaces have a much softer
  // influence on the floor than a nearby book on a desk.
  const fade=Math.exp(-size*2.26);
  for(let k=0;k<nz;k++)for(let j=ny-2;j>=0;j--){
    const row=nx*(j+k*ny);
    for(let i=row;i<row+nx;i++){
      const above=fade*soft[i+nx];
      if(above>soft[i])soft[i]=above;
    }
  }
  filter(soft,solid,nx,ny,2);
  filter(solid,soft,nx,ny,1);
  for(let i=0;i<len;i++)data[4*i+1]=255*soft[i]+.5;
  const texture=new Data3DTexture(data,nx,ny,nz);
  texture.magFilter=texture.minFilter=LinearFilter;
  texture.needsUpdate=true;
  const day=new Data3DTexture(Uint8Array.from(wash.v,v=>255*limit(v)),wash.nx,wash.ny,wash.nz);
  day.format=RedFormat;day.unpackAlignment=1;
  day.magFilter=day.minFilter=LinearFilter;
  day.needsUpdate=true;
  // Lamps hang within a hand's breadth of one height in most rooms. Their
  // pools on desks and their reflections are read from that level.
  // Galleries repeat theirs on every storey. A pair of exit signs low in
  // a sports hall is not a storey.
  const heights=lamps.map(p=>p[1]).sort((a,b)=>a-b).slice(Math.floor(lamps.length*.08)),n=heights.length;
  const storeys=new Set(heights.map(h=>Math.round((h-heights[0])/3.6))).size;
  const rig=new Vector3(n?storeys>1?heights[0]:heights[n>>1]:-1,storeys>1?3.6:99,
    Math.min(.7,1.33*n/Math.max(1,storeys*d.x*d.z)));
  const dir=new Vector3(dx?-dx:.32,.62,dz?-dz:.32).normalize();
  const normal=new Vector3(-dx,0,-dz),centre=new Vector3(),span=new Vector3(0,0,1);
  if(windows.length){
    const [x,y,z,w,h]=windows[0];
    const row=windows.filter(p=>p[5]===dx&&p[6]===dz&&Math.abs(p[1]-y)<.35);
    const reach=row.map(p=>dx?p[2]:p[0]);
    const a=Math.min(...reach),b=Math.max(...reach),mid=(a+b)/2;
    centre.set(dx?x:mid,y+h/2,dz?z:mid);
    span.set((b-a+w)/2,h/2,(b-a+w)/row.length);
  }
  const probe={nx,ny,nz,size,low,glow:ambient,ray,wash,rig,sun:dir,normal,centre,bounds:inner};
  return {probe,texture,day,rig,low,dir,normal,centre,span,extent:new Vector3(1/(size*nx),1/(size*ny),1/(size*nz)),size};
}

const varying='varying vec3 schoolP,schoolN,schoolEye; varying vec2 schoolUV;';
const light=`
uniform highp sampler3D roomVolume,roomWash;
uniform vec3 roomMin,roomInv,roomSun,windowN,windowCentre,windowSpan;
uniform vec3 sunTone,skyTone,shadeTone,lampTone,lampRig,roomLevel;
uniform float roomStep,polish,roomWindow;
// Fittings seen from p along r, on the storey above p. Each is a soft
// patch in the light volume, cut off outside the room.
float fitting(vec3 p,vec3 r){
  float level=lampRig.x+lampRig.y*max(0.,ceil((p.y-lampRig.x)/lampRig.y));
  float t=(level-p.y)/r.y;
  vec3 q=((p+r*t)-roomMin)*roomInv;
  vec2 edge=min(q.xz,1.-q.xz);
  return t>0.&&t<40.?texture(roomVolume,q).a*step(0.,min(edge.x,edge.y)):0.;
}
float square(float x){return x*x;}
// Grain is anchored to the material. Fade before it becomes subpixel.
float tooth(vec3 p){
  vec3 q=fract(floor(p)*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z)-.5;
}
#ifdef ROOM_FINE
// Smooth noise through the corners of a cell, for plaster and slow wear.
float cloud(vec3 p){
  vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  vec2 e=vec2(.5,1.5);
  return mix(mix(mix(tooth(i+e.xxx),tooth(i+e.yxx),f.x),mix(tooth(i+e.xyx),tooth(i+e.yyx),f.x),f.y),
    mix(mix(tooth(i+e.xxy),tooth(i+e.yxy),f.x),mix(tooth(i+e.xyy),tooth(i+e.yyy),f.x),f.y),f.z);
}
#endif
float transom(vec3 p,vec3 r){
  float direction=dot(r,windowN);
  if(direction<.07)return 0.;
  vec3 d=windowCentre-p;
  float t=dot(d,windowN)/direction;
  if(t<0.)return 0.;
  vec3 pane=r*t-d;
  float u=pane.x*windowN.z-pane.z*windowN.x;
  vec2 q=abs(vec2(u,pane.y))-windowSpan.xy;
  float radius=.07+t*.043;
  float edge=1.-smoothstep(-radius,radius,max(q.x,q.y));
  float bar=abs(fract((u+windowSpan.x)/windowSpan.z)-.5);
  return edge*(1.-.55*smoothstep(.34,.5,bar))*(.6+.4*smoothstep(0.,radius,abs(pane.y-.24)));
}
vec3 bounceLight(vec3 base){
  vec3 n=normalize(schoolN),eye=normalize(schoolEye);
  vec3 p=(schoolP-roomMin)*roomInv,d=n*(roomStep*roomInv);
  vec4 local=texture(roomVolume,p+d*1.05);
  vec4 broad=texture(roomVolume,p+d*2.33);
  // A ceiling is its own overhang. Leave only the shade of what touches it.
  float overhead=smoothstep(-.5,-.9,n.y)*smoothstep(.5,.72,p.y);
  float ao=max(.2,1.07-1.3*local.r*(1.-.5*overhead)-1.24*broad.g*(1.-.66*overhead));
  float scale=length(fwidth(schoolP));
  float coarse=tooth(schoolP*90.)*(1.-smoothstep(.006,.022,scale));
  float fine=tooth(schoolP*324.)*(1.-smoothstep(.001,.006,scale));
  // Window light fades and reddens through the evening. The fittings
  // stay on, and after dark they alone shape the room.
  float wash=min(broad.a,texture(roomWash,p+d*2.33).r);
  float lit=broad.a-wash*(1.-roomWindow);
  vec3 light=mix(shadeTone,vec3(1.30,1.255,1.205),lit);
#ifdef ROOM_LIGHT
  // Daylight enters at one side and weakens across the room. The ceiling
  // has only what the floor sends back, most of it close to the glass.
  float day=.3+.7*roomWindow;
  if(dot(windowN,windowN)>.5){
    float reach=exp(-max(0.,dot(windowCentre-schoolP,windowN))/3.9);
    light*=mix(1.,.66+.62*reach,day);
  }
  float above=lampRig.x<0.?1.:lampRig.x+lampRig.y*max(0.,ceil((schoolP.y-lampRig.x)/lampRig.y))-schoolP.y;
  light*=1.-day*(.17*overhead+.13*(1.-abs(n.y))*(1.-smoothstep(-.1,.95,above)));
#endif
  light+=skyTone*wash*(1.-roomWindow)*.34;
  if(lampTone.r>0.){
    float level=lampRig.x+lampRig.y*max(0.,ceil((schoolP.y-lampRig.x)/lampRig.y));
    float drop=max(0.,level-schoolP.y);
    vec3 above=vec3(schoolP.x+n.x*.7,schoolP.y,schoolP.z+n.z*.7);
    // Level with the fittings, light arrives from the whole room.
    float under=smoothstep(0.,.8,drop)/(1.+.16*drop*drop);
    float pool=mix(lampRig.z,fitting(above,vec3(0.,1.,0.)),under);
    light+=lampTone*pool*(.64+.36*n.y)*(1.-.5*overhead);
  }
  light*=1.+coarse*.067+fine*.094;
#ifdef ROOM_FINE
  // Rolled paint has a low relief that catches light from above. It is
  // drawn within about three metres and only on matt, unprinted surfaces.
  light*=1.+.045*cloud(schoolP*2.1)+.025*cloud(schoolP*6.7);
#ifdef USE_MAP
  // Cork granules, and the softer tooth of paper and card.
  float warm=(base.r-base.b)/max(.02,base.r);
  float cork=smoothstep(.5,.66,warm)*(1.-smoothstep(.84,.95,warm))*step(polish,.01)*(1.-smoothstep(.0018,.006,scale));
  light*=1.+cork*(.5*cloud(schoolP*210.)+.26*cloud(schoolP*95.));
#endif
  float near=(1.-smoothstep(.0022,.0065,scale))*step(polish,.2)*step(.01,polish)*(1.-.6*abs(n.y));
  if(near>0.){
    vec3 lean=vec3(.4,.8,.45);lean-=n*dot(lean,n);
    light*=1.+near*.11*(cloud(schoolP*128.)-cloud(schoolP*128.+lean*.55));
  }
#endif
  float direct=local.b*(.26+.74*max(0.,dot(n,roomSun)));
  light+=sunTone*direct;
  // The floor and the lacquer on horizontal furniture catch a soft
  // reflection of the window bank. This is computed in local metres.
  float shine=0.,lamps=0.;
  if(n.y>.86&&polish>0.){
    vec3 r=reflect(-eye,n);
    float grazing=square(1.-abs(dot(eye,n)));
    shine=polish*transom(schoolP,r)*(.38+1.5*grazing);
    // A lamp high over a court spreads into a faint, soft patch.
    float high=max(0.,lampRig.x-schoolP.y);
    lamps=polish*smoothstep(.3-.02*min(high,12.),.86+.03*min(high,12.),fitting(schoolP,r))*(.13+1.9*grazing)/(1.+.016*high*high);
#ifdef ROOM_FINE
    // Feet dull the finish in broad, uneven patches.
    float wear=.86+.5*cloud(schoolP*1.3)+.22*cloud(schoolP*5.1);
    shine*=wear;lamps*=wear;
#endif
  }
#ifdef PHONG
  // Steel and brass mirror the nearest tubes from any side.
  else if(polish>0.){
    vec3 r=reflect(-eye,n);
    if(r.y>.02)lamps=smoothstep(.26,.8,fitting(schoolP,r))*.42;
  }
#endif
  // Moulded plastic, gloss paint and lacquer are the strong colours among
  // the plain fittings. They catch a broad highlight from the window and
  // mirror the bright side of the room at a glancing angle.
  vec3 sheen=vec3(0.);
#ifdef ROOM_LIGHT
  if(polish>.01&&polish<.2){
    float top=max(base.r,max(base.g,base.b)),grey=min(base.r,min(base.g,base.b));
    float satin=max(smoothstep(.34,.66,(top-grey)/max(.01,top)),1.-smoothstep(.02,.07,top));
    if(satin>0.){
      vec3 r=reflect(-eye,n);
      float facing=1.-abs(dot(eye,n)),fresnel=.035+.5*facing*facing*facing*facing;
      float lobe=pow(max(0.,dot(r,roomSun)),14.);
      sheen=satin*(skyTone*(.16*lobe*(.3+.7*roomWindow)+fresnel*transom(schoolP,r))+light*fresnel*.3);
#ifdef ROOM_FINE
      sheen*=1.+.3*cloud(schoolP*240.)*(1.-smoothstep(.0015,.005,scale));
#endif
    }
  }
#endif
  // A thin catchlight on exposed casework edges. Keep it under a pixel
  // on distant desks and do not bevel the small triangles in cylinders.
  float rim=0.;
  if(polish>0.&&polish<.3){
    vec2 stepUV=fwidth(schoolUV);
    vec2 edge=min(schoolUV,1.-schoolUV)/max(vec2(.0001),stepUV);
    rim=(1.-smoothstep(0.,.81,min(edge.x,edge.y)))*max(n.y*.7+.3,0.);
    rim*=smoothstep(.0007,.0016,min(stepUV.x,stepUV.y))*(1.-smoothstep(.08,.31,max(stepUV.x,stepUV.y)));
  }
  // A polished floor gives up part of its own colour to the reflection.
  vec3 shade=base*light*(1.-.45*min(1.,shine+lamps))+sheen+skyTone*shine+vec3(1.02,.99,.93)*lamps+rim*vec3(.157,.164,.189);
#ifdef ROOM_LIGHT
  // Light bounced from the floor and ceiling, and a slight turn between
  // neighbouring walls. Nothing outside the room can change its level.
  shade*=roomLevel*(.94+.06*n.y+.03*n.x-.02*n.z+.07*roomWindow*dot(n,windowN));
#endif
  return shade*ao;
}
`;
// Roofed rooms carry their whole light in the volume. The estate's sun
// would pass through their walls, and its lamps follow the walker.
const sealed=s=>{
  s.fragmentShader='#define ROOM_LIGHT\n'+s.fragmentShader
    .replace('#include <lights_fragment_begin>','').replace('#include <lights_fragment_maps>','')
    .replace('#include <lights_fragment_end>','reflectedLight.indirectDiffuse=diffuseColor.rgb;');
};
const withRoom=vertex=>vertex.replace('#include <common>','#include <common>\n'+varying)
  .replace('#include <begin_vertex>','#include <begin_vertex>\nschoolP=position;schoolN=normal;schoolUV=uv;')
  .replace('#include <project_vertex>','#include <project_vertex>\nschoolEye=transpose(mat3(modelViewMatrix))*(-mvPosition.xyz);');
// The panes carry no normals of their own in this unlit material.
const mirror=`
if(roomWindow<.9){
  vec3 n=normalize(cross(dFdx(schoolP),dFdy(schoolP))),eye=normalize(schoolEye);
  if(dot(n,eye)<0.)n=-n;
  vec3 r=reflect(-eye,n);
  float fresnel=.06+.94*pow(1.-abs(dot(n,eye)),5.);
  float tubes=r.y>.01?smoothstep(.26,.7,fitting(schoolP,r)):0.;
  // Pale walls and ceiling above, darker furniture below.
  vec3 room=mix(vec3(.1,.095,.085),vec3(.34,.325,.29),smoothstep(-.35,.25,r.y));
  outgoingLight+=(1.-roomWindow)*fresnel*(room+vec3(4.2,4.,3.5)*tubes);
}`;
export function roomLighting(){
  const boxes=[],lamps=[],windows=[];
  // [morning, sunset, night]. Values are linear. Rain greys the first two.
  const tones={
    sunTone:[[1.1,.923,.7],[1.12,.66,.34],[.03,.045,.07]],
    skyTone:[[.84,.938,1.08],[.92,.62,.4],[.02,.032,.055]],
    shadeTone:[[.55,.585,.655],[.55,.56,.61],[.5,.51,.55]],
    lampTone:[[0,0,0],[.42,.39,.34],[1.12,1.04,.9]],
    roomLevel:[[.685,.672,.645],[.76,.685,.6],[.9,.865,.805]]
  };
  let sunlit=false,mine=null;
  const sky={roomWindow:{value:1}};
  for(const k in tones)sky[k]={value:new Color(...tones[k][0])};
  // Tint the exterior view separately from printed artwork, room lamps
  // and screens. The shared light field keeps its baked contact shadows.
  const panes=[],followers=[],view=outlook();
  function setSky(time,rain,court=false){
    const wet=1-rain*.33;
    for(const k in tones){
      sky[k].value.setRGB(...tones[k][time]);
      if(k==='sunTone'||k==='skyTone')sky[k].value.multiplyScalar(wet);
    }
    // Courtyards are lit by their gallery fittings alone.
    if(court&&sunlit)sky.lampTone.value.multiplyScalar(1.9);
    sky.roomWindow.value=[1,.58,.05][time]*wet;
    view.setSky(time,rain);
    for(const m of followers)m.userData.setSky(time,wet);
    for(const m of panes){
      // Drawn curtains catch the room light. Bare glass shows the sky.
      if(time===2)m.userData.cloth?m.color.setRGB(.43,.415,.385):m.color.setRGB(.026,.05,.1);
      else if(time===1)m.color.setRGB(1,.68,.41);
      else m.color.setRGB(1,1,1);
      m.color.multiplyScalar(wet);
    }
  }
  function box(m,x,y,z,w,h,d,rotation){
    if(m==='glow'||m==='outlook'||m==='gymWindow'||m==='gymLamp'){
      if(h>1.5&&Math.max(w,d)>4)windows.push([x,y,z,Math.max(w,d),h,0,0,d>w]);
      if(h<.18&&Math.max(w,d)>.33&&y>1.8&&m!=='outlook')lamps.push([x,y,z,w,h,d]);
      return;
    }
    if(w+h+d<.196)return;
    if(rotation){
      const a=rotation.elements;
      const dim=i=>Math.abs(a[i]*w)+Math.abs(a[i+4]*h)+Math.abs(a[i+8]*d);
      const X=dim(0),Y=dim(1),Z=dim(2);
      if(X*Y*Z>Math.max(.005,w*h*d*4))return;
      boxes.push([x,y+(h-Y)/2,z,X,Y,Z]);
    }else boxes.push([x,y,z,w,h,d]);
  }
  function pane(m,x,y,z,w,h,yaw){
    if(!glass.has(m)||h<1||w<1)return;
    windows.push([x,y,z,w,h,Math.round(Math.sin(yaw)),Math.round(Math.cos(yaw))]);
  }
  function apply(meshes,compact,mats){
    if(mats.cloth)mats.cloth.userData.cloth=true;
    // Painted and plain panes get a view and the room's lamps after dark.
    for(const name of paintedPanes)
      if(mats[name]?.isMeshBasicMaterial&&mats[name].map&&!mats[name].userData.outlook)view.adopt(mats[name],name);
    for(const name of [...glass,'gymWindow','gardenGlass','sash','cloth','hallPanes','garden'])
      if(mats[name]?.color&&!mats[name].userData.outlook)panes.push(mats[name]);
    view.setLamps(lamps);
    for(const m of Object.values(mats))if(m.userData.setSky)followers.push(m);
    if(!boxes.length)return [];
    const {probe,texture,day,rig,low,dir,normal,centre,span,extent,size}=volume(meshes,compact,boxes,lamps,windows);
    // People in the room read their light from a coarse copy.
    mine=roomProbe({...probe,tones:sky,roofed:!sunlit});mine.mesh=meshes[0];litRooms.add(mine);
    boxes.length=lamps.length=windows.length=0;
    const materials=new Set(meshes.map(mesh=>mesh.material));
    // After dark the glass holds a faint image of the lit room.
    for(const m of panes){
      if(!m.isMeshBasicMaterial||m.userData.cloth||!materials.has(m))continue;
      m.customProgramCacheKey=()=>'room-glass';
      m.onBeforeCompile=s=>{
        Object.assign(s.uniforms,sky);
        s.uniforms.roomVolume={value:texture};s.uniforms.lampRig={value:rig};
        s.uniforms.roomMin={value:low};s.uniforms.roomInv={value:extent};
        s.vertexShader=withRoom(s.vertexShader).replace('schoolN=normal;schoolUV=uv;','schoolN=vec3(0.);schoolUV=uv;');
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+varying+light)
          .replace('#include <opaque_fragment>',mirror+'\n#include <opaque_fragment>');
      };
    }
    for(const m of materials){
      if(m.isMeshBasicMaterial||m.transparent)continue;
      const finish=m===mats.plain ? .16 : m===mats.metal ? .23 :
        polished.some(k=>mats[k]===m) ? .42 : 0;
      const roofed=!sunlit;
      m.customProgramCacheKey=()=>(roofed?'room-volume':'yard-volume')+(compact?'':'-fine');
      m.onBeforeCompile=s=>{
        Object.assign(s.uniforms,sky);
        s.uniforms.roomWash={value:day};s.uniforms.lampRig={value:rig};
        s.uniforms.windowN={value:normal};
        s.uniforms.windowCentre={value:centre};
        s.uniforms.windowSpan={value:span};
        s.uniforms.polish={value:finish};
        s.uniforms.roomVolume={value:texture};
        s.uniforms.roomMin={value:low};s.uniforms.roomInv={value:extent};
        s.uniforms.roomSun={value:dir};s.uniforms.roomStep={value:size};
        s.vertexShader=withRoom(s.vertexShader);
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+varying+light)
          .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=bounceLight(diffuseColor.rgb);')
          .replace('#include <opaque_fragment>',`
            float peak=max(outgoingLight.x,max(outgoingLight.y,outgoingLight.z)),knee=.42,span=.5;
            if(peak>knee)outgoingLight*=(knee+span*(1.-exp(-(peak-knee)/span)))/peak;
            #include <opaque_fragment>`);
        if(!compact)s.fragmentShader='#define ROOM_FINE\n'+s.fragmentShader;
        if(roofed)sealed(s);
      };
    }
    return [texture,day];
  }
  // Turn the emitters, pane normals and occluder extents with the walls.
  function turn(x,z,quarter){
    for(const items of [boxes,lamps,windows])for(const p of items){
      const u=p[0];
      p[0]=x+(quarter?p[2]:-u);
      p[2]=z-(quarter?u:p[2]);
      if((items===boxes||items===lamps)&&quarter)[p[3],p[5]]=[p[5],p[3]];
      if(items===windows){
        const a=p[5];
        p[5]=quarter?p[6]:-a;
        p[6]=quarter?-a:-p[6];
        if(quarter&&p.length>7)p[7]=!p[7];
      }
    }
  }
  // Courtyards keep the estate's sun, sky and night lights.
  return {box,pane,apply,setSky,turn,view,openSky(){sunlit=true},release(){litRooms.delete(mine);mine=null}};
}
