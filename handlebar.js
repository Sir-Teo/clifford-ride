// Right-hand grip coordinates, mirrored on the left. The index and middle
// fingers rest on the blade and follow the same pivot during a squeeze.
import * as T from './lib/three.module.min.js';

export const leverPivot=[-.101,-.003,-.022];
export const leverTravel=.155;
export const leverPath=[leverPivot,[-.086,-.002,-.045],[-.064,-.003,-.049],
  [-.034,-.005,-.049],[-.012,-.007,-.050],[0,-.008,-.055]];

const smooth=T.MathUtils.smoothstep;
function squeeze(x,y,z){
  // Blend from the metacarpal into the curved distal phalanges. Leave
  // the two fingers around the rubber grip and the thumb in place.
  const twoFingers=Math.max(1-smooth(x,-.007,.004),1-smooth(z,-.046,-.037));
  const a=leverTravel*twoFingers*(1-smooth(z,-.047,.006));
  const u=x-leverPivot[0],v=z-leverPivot[2],s=Math.sin(a),c=Math.cos(a);
  return [x+u*(c-1)-v*s,y,z+u*s+v*(c-1)];
}
function reach(x,y,z){
  // Swing the thumb around the back of the grip. Limit the weights
  // to its side of the palm, clear of the two fingers on the blade.
  const t=(1-smooth(x,-.043,-.026))*(1-smooth(y,-.005,.017))*
    (1-smooth(z,.033,.067))*smooth(z,-.024,-.006);
  if(!t)return [x,y,z];
  const u=x+.035,v=y-.003,w=z-.057;
  const a=.38*t,b=.75*t,h=v*Math.sin(a)+w*Math.cos(a);
  return [u*Math.cos(b)+h*Math.sin(b)-.035,
    v*Math.cos(a)-w*Math.sin(a)+.003,h*Math.cos(b)-u*Math.sin(b)+.057];
}

// A single surface-net glove serves both hands. Prepare the two poses at
// load time and transform the normals by the local surface derivatives.
export function glovePoses(g){
  const {position:p,normal:n}=g.attributes,step=.0002;
  const cross=new T.Vector3(),out=new T.Vector3();
  g.morphAttributes.position=[];
  g.morphAttributes.normal=[];
  for(const pose of [squeeze,reach]){
    const P=p.clone(),N=n.clone();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=pose(x,y,z);
      if(q[0]===x&&q[1]===y&&q[2]===z)continue;
      P.setXYZ(i,...q);
      const diff=a=>new T.Vector3(a[0]-q[0],a[1]-q[1],a[2]-q[2]);
      const u=diff(pose(x+step,y,z)),v=diff(pose(x,y+step,z)),w=diff(pose(x,y,z+step));
      out.crossVectors(v,w).multiplyScalar(n.getX(i))
        .addScaledVector(cross.crossVectors(w,u),n.getY(i))
        .addScaledVector(cross.crossVectors(u,v),n.getZ(i)).normalize();
      N.setXYZ(i,out.x,out.y,out.z);
    }
    g.morphAttributes.position.push(P);
    g.morphAttributes.normal.push(N);
  }
}

export function handlebarControls(hands,levers,paddle,bell){
  let pressure=0,age=1;
  return {
    hands,levers,paddle,
    ring(){age=0},
    reset(){age=1;pressure=0;this.update(0,0)},
    update(dt,brake){
      const target=T.MathUtils.clamp(brake,0,1);
      pressure+=(target-pressure)*(1-Math.exp(-dt*(target>pressure?22:32)));
      if(Math.abs(pressure-target)<.0001)pressure=target;
      for(let i=0;i<2;i++){
        hands[i].morphTargetInfluences[0]=pressure;
        levers[i].rotation.y=-leverTravel*pressure;
      }
      // The bell makes a second strike on release, 160 ms after the first.
      age=Math.min(1,age+dt);
      const press=smooth(age,0,.064)*(1-smooth(age,.129,.19));
      const thumb=smooth(age,0,.054)*(1-smooth(age,.13,.238));
      hands[0].morphTargetInfluences[1]=thumb;
      paddle.rotation.y=press*.136;
      const recoil=t=>t<0||t>.18?0:.049*Math.sin(109*t)*Math.exp(-23*t);
      bell.rotation.z=recoil(age)-recoil(age-.16);
    }
  };
}

// Millimetre seams need finer sampling than the hand mesh. Keep their
// coordinates on the leather as it flexes. Fade them at grazing angles.
export function stitchGlove(m){
  m.onBeforeCompile=shader=>{
    const header='varying vec3 glovePoint;\n';
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nglovePoint=position;');
    shader.fragmentShader=header+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        vec3 p=glovePoint*1000.;
        float x=p.x-(p.z-30.)*.06;
        float lengthwise=min(abs(x+22.5),min(abs(x+.5),abs(x-21.)));
        float strap=min(abs(p.z-105.5),abs(p.z-118.5));
        float seam=p.z>88.?strap:lengthwise;
        float along=p.z>88.?x:p.z;
        float start=p.z>88.?1.:smoothstep(-6.,2.,p.z)*(1.-smoothstep(58.,73.,p.z));
        float aa=max(.09,.46*fwidth(seam));
        float edge=1.-smoothstep(.42-aa,.42+aa,seam);
        float stitch=1.-smoothstep(.24,.39,abs(fract(along*.23)-.5));
        float thread=edge*start*smoothstep(9.,22.,p.y)*mix(stitch,.63,smoothstep(1.,4.,fwidth(along)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.159,.099),thread/(1.+aa));
      }`);
  };
  m.customProgramCacheKey=()=>'glove-stitch';
}
