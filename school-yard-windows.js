// Classrooms behind the glass of the play yard and the garden. The panes
// reuse the rooms drawn behind the outdoor elevations, so a window lit on
// the lawn side is the same kind of room from the gallery. The rooms and
// the share in use after dark are inferred.
import {Color,DataTexture,MeshBasicMaterial} from './lib/three.module.min.js';
import {roomBehind,classroomView} from './school-windows.js';

// After dark the gallery lamps still reach the cloth.
const tones={
  day:[[.4,.45,.5],[.34,.25,.19],[.1,.098,.092]],
  sky:[[.46,.58,.68],[.66,.37,.2],[.012,.02,.038]]
};
export function yardWindows(W,name='rooms',study=.45){
  const day={value:new Color()},sky={value:new Color()},lamp={value:0};
  // One texel keeps the room coordinates in the batch.
  const m=new MeshBasicMaterial({vertexColors:true,map:new DataTexture(new Uint8Array(4).fill(255),1,1)});
  m.map.needsUpdate=true;
  m.userData.setSky=(time,wet)=>{
    day.value.setRGB(...tones.day[time]).multiplyScalar(wet);
    sky.value.setRGB(...tones.sky[time]).multiplyScalar(wet);
    lamp.value=[0,.3,1][time];
  };
  m.userData.setSky(0,1);
  m.customProgramCacheKey=()=>'school-yard-windows';
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{yardDay:day,yardSky:sky,yardLamp:lamp});
    s.vertexShader=s.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vRoomN,vEye;varying vec2 vRoom;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvRoomN=normal;vRoom=uv;')
      .replace('#include <project_vertex>','#include <project_vertex>\nvEye=transpose(mat3(modelViewMatrix))*mvPosition.xyz;');
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>',classroomView+`
varying vec3 vEye;
uniform vec3 yardDay,yardSky;
uniform float yardLamp;`)
      .replace('#include <map_fragment>','')
      .replace('#include <color_fragment>','')
      .replace('#include <opaque_fragment>',`
  Room room=roomOf(vColor);
  float px=length(fwidth(vRoom))*.7;
  vec2 drape=cloth(room,vRoom,px);
  vec3 n=normalize(vRoomN),v=normalize(vEye),along=vec3(n.z,0.,-n.x);
  vec3 dir=vec3(dot(v,along),v.y,max(.02,-dot(v,n)));
  float lamp=max(yardLamp,.2*step(.7,rh(room.seed+1.3)));
  vec3 inside=classroom(room,vRoom,dir,px,lamp,yardDay,vec3(0.),vec3(0.,1.,0.));
  // Cloth is lit by the yard in front and the lamps behind.
  vec3 curtain=clothTint(room)*(.5+.5*drape.y)*(yardDay*.62+lamp*room.lit*vec3(.42,.38,.31));
  float fresnel=.07+.93*pow(1.-dir.z,5.);
  // Most of a reflection is the opposite gallery. Open sky sits above it.
  vec3 across=mix(yardSky*.3,yardSky,smoothstep(.12,.3,reflect(v,n).y));
  outgoingLight=(1.-fresnel)*mix(inside,curtain,drape.x)+fresnel*across;
  #include <opaque_fragment>`);
  };
  W.mats[name]=m;
  // Four corners anticlockwise from the lower left. Returns false for a
  // pane too narrow or too low to hold a room.
  return (points,n,given)=>{
    const r=given??roomBehind(points,n,study);
    if(!r)return false;
    W.buf(name).quad(...points,n,r.uv,[r.width/16,r.l/16,r.w/16],r.seed);
    return true;
  };
}
