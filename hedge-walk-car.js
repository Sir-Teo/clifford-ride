// Local details for the silver hatch at the bottom of the hill. Its
// parked body, wheels, lights and collision still use the street model.
import * as T from './lib/three.module.min.js';

function glazing(){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.31});
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`
      #include <common>
      float walkNoise(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
        v+=dot(v,v.yzx+19.19);
        return fract((v.x+v.y)*v.z);
      }
    `).replace('#include <opaque_fragment>',`
      // The shared distant car can have a different shape.
      if(length(vViewPosition)>15.)discard;
      #if NUM_HEMI_LIGHTS > 0
        if(vColor.r<.04){
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec2 uv=ray.xz/max(.15,ray.y);
          vec2 angle=vec2(atan(ray.z,ray.x),ray.y);
          float fleck=walkNoise(floor(angle*177.));
          float edge=walkNoise(floor(angle*24.))*.18+fleck*.064;
          float gap=smoothstep(.41,.56,ray.y+edge-.37*abs(uv.y));
          vec3 sky=hemisphereLights[0].skyColor;
          vec3 canopy=vec3(.014,.021,.018)*(.33+edge*6.);
          outgoingLight=.24*outgoingLight+sky*mix(canopy,vec3(.14,.144,.147)*(.85+.2*ray.x-.22*ray.z),gap);
        }
      #endif
      #include <opaque_fragment>
    `);
  };
  m.customProgramCacheKey=()=>'hedge-walk-car-glazing';
  return m;
}

export function silverTrim({buf,ground,mats,roadY,roads},car){
  if(!mats.walkLeaves||car.parkModel!==2)return;
  const {x,z,s}=car,c=Math.cos(s),a=Math.sin(s),h=ground(x,z)+roadY(roads[599].c);
  // Ground under this short bay is planar. Match the roll and pitch
  // of a car on it, including the small actual grade across the street.
  const point=(u,v)=>ground(x+c*u+a*v,z-a*u+c*v);
  const f=new T.Vector3(a,(point(0,1)-point(0,-1))*.5,c).normalize();
  const up=f.clone().cross(new T.Vector3(c,(point(1,0)-point(-1,0))*.5,-a)).normalize();
  const right=up.clone().cross(f);
  const local=([u,y,v])=>[0,1,2].map(i=>[x,h,z][i]+right.getComponent(i)*u+
    up.getComponent(i)*y+f.getComponent(i)*v);
  mats.walkTrim=glazing();
  // These photo details belong to this parked pose only. Skip the entire
  // trim batch when its hatch leaves, including in the shadow pass.
  let enabled=true;
  Object.defineProperty(mats.walkTrim,'visible',{
    get:()=>enabled&&!car.taken,set:v=>{enabled=v}
  });
  const b=buf('walkTrim',x,z);
  const silver=[.45,.436,.422],glass=[.034,.038,.043],black=[.087,.079,.072];
  function pane(points,tint,n){
    const normal=right.clone().multiplyScalar(n[0]).addScaledVector(up,n[1]).addScaledVector(f,n[2]);
    b.quad(...points.map(local),normal.normalize().toArray(),[[0,0],[1,0],[1,1],[0,1]],tint);
  }
  for(const s of [-1,1]){
    // The windshield curves back towards each side pillar. Use the
    // horizontal crease for the resting position of the wiper blades.
    const windows=[
      [[0,1.009,1.109],[s*.336,1.006,1.078],[s*.214,1.373,.293],[0,1.378,.31]],
      [[s*.336,1.006,1.078],[s*.594,1.004,.995],[s*.415,1.365,.266],[s*.214,1.373,.293]],
      [[s*.594,1.004,.995],[s*.685,1.004,.912],[s*.507,1.356,.242],[s*.415,1.365,.266]]
    ];
    windows.forEach((p,i)=>pane(p,glass,[s*(i*.063+.026),.902,.422]));
    pane([[s*.012,1.019,1.102],[s*.341,1.015,1.072],[s*.342,1.025,1.06],[s*.013,1.029,1.086]],black,[0,.84,.53]);
    // Silver cap over the existing dark mirror base with a smoked seam.
    let last;
    for(let j=0;j<=12;j++){
      const t=Math.PI*j/12,u=s*(.843-.122*Math.cos(t)),w=Math.sin(t)**.23;
      const ring=[[u,1.001,.594+.052*w],[u,1.052,.594+.051*w],
        [u,1.084,.592+.037*w],[u,1.092,.552],[u,1.06,.545-.031*w]];
      if(j)for(let i=0;i<4;i++)
        pane([last[i],ring[i],ring[i+1],last[i+1]],silver,[-s*Math.cos(t-.129),i*.39,1-i*.46]);
      last=ring;
    }
    pane([[s*.816,1.009,.65],[s*.934,1.009,.647],[s*.934,1.023,.647],[s*.816,1.02,.65]],
      black,[s*.2,0,1]);
  }
}
