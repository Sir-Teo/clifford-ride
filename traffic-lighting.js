// Nearby low beams on the street materials. Vehicles face (sin h, cos h).
// Their local +X axis points to the driver's left in this right-handed world.
import * as T from './lib/three.module.min.js';

const slots=4,range=34,visibility=90;
const car={nose:2.25,tail:2.25,offset:.66};
const bus={nose:5.3,tail:5.3,offset:.87};

// Read bumper extents and the lamp spacing from each car's actual geometry.
// Kind 2 tags the lamp covers. Untextured fallback cars use default dimensions.
export function lampDimensions(geometry){
  const {position:p,kind}=geometry.attributes;
  if(!kind)return car;
  let nose=0,tail=0,inner=Infinity,outer=0;
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i);
    nose=Math.max(nose,z);
    tail=Math.max(tail,-z);
    if(z>0 && kind.getX(i)===2){
      const lateral=Math.abs(p.getX(i));
      inner=Math.min(inner,lateral);
      outer=Math.max(outer,lateral);
    }
  }
  return {nose,tail,offset:outer?(inner+outer)*.5:car.offset};
}

// Clip one lens ray against a parked or moving vehicle's oriented footprint.
function bodyLimit(x,z,dx,dz,other,end){
  const h=other.h??other.s,s=Math.sin(h),c=Math.cos(h);
  const a=x-other.x,b=z-other.z;
  let start=0;
  function slab(p,v,extent){
    if(Math.abs(v)<1e-7)return Math.abs(p)<=extent;
    const near=(-extent-p)/v,far=(extent-p)/v;
    start=Math.max(start,Math.min(near,far));
    end=Math.min(end,Math.max(near,far));
    return start<=end;
  }
  const limit=end;
  if(slab(a*s+b*c,dx*s+dz*c,other.bus?5.3:2.2) &&
     slab(a*c-b*s,dx*c-dz*s,other.bus?1.25:.9))return start;
  return limit;
}

function wallLimit(x,z,dx,dz,[ax,az,bx,bz],end){
  const u=bx-ax,v=bz-az,det=dx*v-dz*u;
  if(Math.abs(det)<1e-7)return end;
  const t=((ax-x)*v-(az-z)*u)/det,w=((ax-x)*dz-(az-z)*dx)/det;
  return t>=0 && w>=0 && w<=1?Math.min(t,end):end;
}

// Resolve the two paths separately so a car behind a queue can still light
// the open side of a bend. Existing spatial hashes bound the static queries.
function beamLimit(x,z,dx,dz,source,fleet,things,walls){
  let end=range;
  for(const other of fleet){
    if(other===source || other.x==null || !other.r)continue;
    if(Math.abs(x-other.x)>end+6 || Math.abs(z-other.z)>end+6)continue;
    end=bodyLimit(x,z,dx,dz,other,end);
  }
  if(!things || !walls)return end;
  for(let d=0;d<end+2;d+=2){
    const X=x+dx*d,Z=z+dz*d;
    for(const p of things.get(X,Z))if(p.k===4)end=bodyLimit(x,z,dx,dz,p,end);
    for(const w of walls.get(X,Z))end=wallLimit(x,z,dx,dz,w,end);
  }
  return end;
}

export function trafficLighting(){
  const vectors=()=>Array.from({length:slots},()=>new T.Vector4());
  const axes=vectors(),shape=vectors(),reach=vectors();
  const uniforms={beamAxes:{value:axes},beamShape:{value:shape},beamReach:{value:reach},beamCount:{value:0}};
  const candidates=[];
  function update(fleet,x,z,level,dimensions,things,walls){
    uniforms.beamCount.value=0;
    if(!level)return;
    candidates.length=0;
    for(const f of fleet){
      if(f.x==null || !f.r)continue;
      const d=Math.hypot(f.x-x,f.z-z);
      if(d<visibility)candidates.push({f,d});
    }
    candidates.sort((a,b)=>a.d-b.d);
    const cutoff=candidates[slots]?.d??visibility;
    const count=Math.min(slots,candidates.length);
    for(let i=0;i<count;i++){
      const {f,d}=candidates[i],dx=Math.sin(f.h),dz=Math.cos(f.h);
      const {nose,tail,offset}=f.bus?bus:dimensions?.[f.k]??car;
      const X=f.x+dx*nose,Z=f.z+dz*nose;
      const limit=v=>beamLimit(X+dz*v,Z-dx*v,dx,dz,f,fleet,things,walls);
      const fade=Math.min(1,(cutoff-d)/Math.max(.25,cutoff*.24));
      axes[i].set(f.x,f.z,dx,dz);
      shape[i].set(nose,tail,offset,level*fade*fade*(3-2*fade));
      reach[i].set(limit(-offset),limit(offset),f.braking>0?1:.12,0);
    }
    uniforms.beamCount.value=count;
  }
  return {uniforms,update};
}

// The light is added to the diffuse lighting before the road texture is
// applied. The soft lobes merge ahead and fall away toward the far cutoff.
export const beamShader=`
uniform int beamCount;
uniform vec4 beamAxes[${slots}],beamShape[${slots}],beamReach[${slots}];
float lowBeam(float u,float v,float end){
  float edge=1.-smoothstep(max(0.,end-4.),max(.001,end),u);
  float width=.46+u*.22;
  float side=v/width;
  return edge/(1.+side*side*side*side);
}
vec3 trafficSpill(vec2 p){
  vec3 spill=vec3(0.);
  for(int i=0;i<beamCount;i++){
    vec4 axis=beamAxes[i],size=beamShape[i],reach=beamReach[i];
    vec2 delta=p-axis.xy;
    float along=dot(delta,axis.zw);
    float side=dot(delta,vec2(axis.w,-axis.z));
    float u=along-size.x;
    if(u>0. && u<34. && abs(side)<10.){
      float right=lowBeam(u,side+size.z,reach.x);
      float left=lowBeam(u,side-size.z,min(28.,reach.y));
      float falloff=smoothstep(0.,2.5,u)/(1.+.012*u*u);
      spill+=vec3(1.,.92,.76)*(right+left)*falloff*size.w*6.;
    }
    float back=-along-size.y;
    if(back>0. && back<4.){
      float v=(abs(side)-size.z)/(.56+back*.21);
      float red=smoothstep(0.,.55,back)*(1.-smoothstep(.45,4.,back))/(1.+v*v*v*v);
      spill+=vec3(1.,.028,.009)*red*size.w*reach.z*2.4;
    }
  }
  return spill;
}
`;
