// One local light volume shared by the room batches. It follows the room
// when the desks and walls are mounted at the estate's classroom door.
// No per-frame ray queries, extra draws or moving shadow maps.
import {Box3,Data3DTexture,LinearFilter,Vector3} from './lib/three.module.min.js';
import {outlook,paintedPanes} from './school-outlook.js';

const glass=new Set(['daylight','frost','milkGlass','glazing','day','sky']);
const polished=['ash','floor','diningFloor','dormTiles','linoleum','labTiles','tiles','court','surface','gymFloor','gymPaint'];
// The camera opens up after sunset for the grounds. Rooms hold their own
// level, so paper, tiles and desks keep their edges at any hour.
const levels=[.90,.82,.65],print=[1,.84,.73];
const limit=x=>Math.min(1,Math.max(0,x));

// Two tent filters at different scales. The depth of clear air above each
// surface is sampled separately for overhangs and the undersides of desks.
function filter(a,b,nx,ny,k){
  const slab=nx*ny;
  function axis(src,out,stride){
    for(let i=stride;i<src.length-stride;i++)
      out[i]=.5*src[i]+.25*(src[i-stride]+src[i+stride]);
  }
  axis(a,b,k);
  axis(b,a,k*nx);
  axis(a,b,k*slab);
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
  const d=bounds.getSize(new Vector3());
  const size=Math.max(compact ? .099 : .07,Math.cbrt(d.x*d.y*d.z/(compact?245000:560000)),
    Math.max(d.x,d.y,d.z)/148);
  const nx=8+Math.ceil(d.x/size),ny=8+Math.ceil(d.y/size),nz=8+Math.ceil(d.z/size);
  const low=bounds.min.addScalar(-4*size);
  const len=nx*ny*nz,solid=new Float32Array(len),soft=new Float32Array(len);
  const ray=new Float32Array(len),ambient=new Float32Array(len),data=new Uint8Array(len*4);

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
  function spill(x,y,z,r,amount){
    const a=(x-low.x)/size-.5,b=(y-low.y)/size-.5,c=(z-low.z)/size-.5;
    const n=r/size,q=1/(n*n);
    for(let k=Math.max(0,Math.ceil(c-n));k<Math.min(nz,c+n);k++){
      const f=1-(k-c)*(k-c)*q;
      for(let j=Math.max(0,Math.ceil(b-n));j<Math.min(ny,b+n);j++){
        const g=f-(j-b)*(j-b)*q;
        if(g<=0)continue;
        const row=nx*(j+k*ny);
        for(let i=Math.max(0,Math.ceil(a-n));i<Math.min(nx,a+n);i++){
          const fall=g-(i-a)*(i-a)*q;
          if(fall>0)ambient[row+i]+=amount*fall*fall;
        }
      }
    }
  }
  for(const [x,y,z] of lamps){
    spill(x,y,z,1.83,.344);
    spill(x,y,z,.73,.214);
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
    spill(x+u*.46,y+h*.5,z+v*.46,radius,.789);
    if(u!==dx||v!==dz)continue;
    block(ray,x+dx*size*.72,y,z+dz*size*.72,dx?size*1.54:w,h,dz?size*1.54:w,1);
  }
  if(dx||dz)transmit(ray,solid,nx,ny,nz,size,dx,dz);
  filter(solid,soft,nx,ny,1);
  for(let i=0;i<len;i++){
    data[4*i]=Math.round(255*soft[i]);
    data[4*i+2]=Math.round(255*ray[i]);
    data[4*i+3]=Math.round(255*limit(ambient[i]));
  }
  // Fade down through open air. Overhead surfaces have a much softer
  // influence on the floor than a nearby book on a desk.
  const fade=Math.exp(-size*2.26);
  for(let k=0;k<nz;k++)for(let j=ny-2;j>=0;j--){
    const row=nx*(j+k*ny);
    for(let i=row;i<row+nx;i++)soft[i]=Math.max(soft[i],fade*soft[i+nx]);
  }
  filter(soft,solid,nx,ny,2);
  filter(solid,soft,nx,ny,1);
  for(let i=0;i<len;i++)data[4*i+1]=Math.round(255*soft[i]);
  const texture=new Data3DTexture(data,nx,ny,nz);
  texture.magFilter=texture.minFilter=LinearFilter;
  texture.needsUpdate=true;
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
  return {texture,low,dir,normal,centre,span,extent:new Vector3(1/(size*nx),1/(size*ny),1/(size*nz)),size};
}

const varying='varying vec3 schoolP,schoolN,schoolEye; varying vec2 schoolUV;';
const light=`
uniform highp sampler3D roomVolume;
uniform vec3 roomMin,roomInv,roomSun,windowN,windowCentre,windowSpan;
uniform float roomStep,polish,roomDay,roomLevel;
float square(float x){return x*x;}
// Grain is anchored to the material. Fade before it becomes subpixel.
float tooth(vec3 p){
  vec3 q=fract(floor(p)*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z)-.5;
}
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
  float ao=max(.275,1.06-1.19*local.r-1.035*broad.g);
  float scale=length(fwidth(schoolP));
  float coarse=tooth(schoolP*90.)*(1.-smoothstep(.006,.022,scale));
  float fine=tooth(schoolP*324.)*(1.-smoothstep(.001,.006,scale));
  vec3 light=mix(vec3(.69,.732,.816),vec3(1.485,1.428,1.372),broad.a);
  // Pale floors light the ceiling from below between the lamps.
  if(n.y<-.86)light=mix(light,vec3(1.34,1.325,1.30),.52);
  light*=1.+coarse*.067+fine*.094;
  float direct=roomDay*local.b*(.26+.74*max(0.,dot(n,roomSun)));
  light+=vec3(1.1,.923,.7)*direct;
  // The floor and the lacquer on horizontal furniture catch a soft
  // reflection of the window bank. This is computed in local metres.
  float shine=0.;
  if(n.y>.86&&polish>0.){
    vec3 r=reflect(-eye,n);
    shine=roomDay*polish*transom(schoolP,r)*(.31+square(1.-abs(dot(eye,n))));
  }
  // A thin catchlight on exposed casework edges. Keep it under a pixel
  // on distant desks and do not bevel the small triangles in cylinders.
  float rim=0.;
  if(polish>0.&&polish<.3){
    vec2 stepUV=fwidth(schoolUV);
    vec2 edge=min(schoolUV,1.-schoolUV)/max(vec2(.0001),stepUV);
    rim=(1.-smoothstep(0.,.81,min(edge.x,edge.y)))*max(n.y*.7+.3,0.);
    rim*=smoothstep(.0007,.0016,min(stepUV.x,stepUV.y))*(1.-smoothstep(.08,.31,max(stepUV.x,stepUV.y)));
  }
  vec3 shade=base*light+vec3(.84,.938,1.08)*shine+rim*vec3(.157,.164,.189);
  return shade*ao;
}
`;
export function roomLighting(){
  const boxes=[],lamps=[],windows=[],daylight={value:1};
  // Tint the exterior view separately from printed artwork, room lamps
  // and screens. The shared light field keeps its baked contact shadows.
  const panes=[],art=[],view=outlook(),level={value:levels[0]};
  function setSky(time,rain){
    const wet=1-rain*.33;
    daylight.value=[1,.64,.04][time]*wet;
    level.value=levels[time];view.setSky(time,rain);
    for(const m of art)m.color.setScalar(print[time]);
    for(const m of panes){
      if(time===2)m.color.setRGB(.044,.09,.166);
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
    for(const name of [...glass,'gardenGlass','hallPanes'])
      if(mats[name]?.color&&!mats[name].userData.outlook&&!paintedPanes.has(name))panes.push(mats[name]);
    for(const name in mats){
      const m=mats[name];
      if(!m?.isMeshBasicMaterial||panes.includes(m)||m.userData.outlook)continue;
      if(paintedPanes.has(name)&&m.map)view.adopt(m,name);
      else if(m.map?.isCanvasTexture)art.push(m);
    }
    view.setLamps(lamps);
    if(!boxes.length)return;
    const {texture,low,dir,normal,centre,span,extent,size}=volume(meshes,compact,boxes,lamps,windows);
    boxes.length=lamps.length=windows.length=0;
    const materials=new Set(meshes.map(mesh=>mesh.material));
    for(const m of materials){
      if(m.isMeshBasicMaterial||m.transparent)continue;
      const finish=m===mats.plain ? .16 : m===mats.metal ? .23 :
        polished.some(k=>mats[k]===m) ? .42 : 0;
      m.customProgramCacheKey=()=>'room-volume';
      m.onBeforeCompile=s=>{
        s.uniforms.roomDay=daylight;s.uniforms.roomLevel=level;
        s.uniforms.windowN={value:normal};
        s.uniforms.windowCentre={value:centre};
        s.uniforms.windowSpan={value:span};
        s.uniforms.polish={value:finish};
        s.uniforms.roomVolume={value:texture};
        s.uniforms.roomMin={value:low};s.uniforms.roomInv={value:extent};
        s.uniforms.roomSun={value:dir};s.uniforms.roomStep={value:size};
        s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+varying)
          .replace('#include <begin_vertex>','#include <begin_vertex>\nschoolP=position;schoolN=normal;schoolUV=uv;')
          .replace('#include <project_vertex>','#include <project_vertex>\nschoolEye=transpose(mat3(modelViewMatrix))*(-mvPosition.xyz);');
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+varying+light)
          .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=bounceLight(diffuseColor.rgb);')
          .replace('#include <opaque_fragment>',`
            outgoingLight*=roomLevel;
            float peak=max(outgoingLight.x,max(outgoingLight.y,outgoingLight.z)),knee=.35*roomLevel,span=.52*roomLevel;
            if(peak>knee)outgoingLight*=(knee+span*(1.-exp(-(peak-knee)/span)))/peak;
            #include <opaque_fragment>`);
      };
    }
    return texture;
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
  return {box,pane,apply,setSky,turn,view};
}
