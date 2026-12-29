// Individual small stones should remain legible in a close walking view
// without enlarging compact mode's ground textures. The existing paint
// still supplies the broad colours, stripes, masks and contact shading.
export function walkingJoints(mesh,width,depth,w,d,offset=false){
  if(!mesh?.material)return;
  const m=mesh.material,previous=m.onBeforeCompile,base=m.customProgramCacheKey?.()??'';
  const courses=[width/w,depth/d,offset?.5:0];
  // All patches can share a single shader program. Only the pitch
  // and the half-course stagger vary between surfaces.
  m.onBeforeCompile=(shader,renderer)=>{
    previous?.call(m,shader,renderer);
    shader.uniforms.schoolCourses={value:courses};
    shader.fragmentShader='uniform vec3 schoolCourses;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        vec2 stone=vec2(vMapUv.x,1.-vMapUv.y)*schoolCourses.xy;
        vec2 footprint=max(fwidth(stone),vec2(.006));
        stone.x-=schoolCourses.z*mod(floor(stone.y),2.);
        vec2 distanceToJoint=abs(fract(stone-.5)-.5);
        vec2 joint=(1.-smoothstep(vec2(.005),.012+footprint*.71,distanceToJoint))
                    *(1.-smoothstep(vec2(.06),vec2(.72),footprint));
        float value=fract(52.982*fract(dot(floor(stone),vec2(.06711,.00584))));
        diffuseColor.rgb*=.982-.38*max(joint.x,joint.y)-.076*value;
      }
    `);
  };
  m.customProgramCacheKey=()=>base+'/schoolPaving';
}
