// Individual small stones should remain legible in a close walking view
// without enlarging compact mode's ground textures. The existing paint
// still supplies the broad colours, stripes, masks and contact shading.
// whole: give every tile the one colour the sheet has at its centre, so
// coloured courses and cut edges follow the joints. drain: near and far
// edge of a channel across the patch, in metres from its north side.
// cut: no part tiles at the edge. keep: two strips from west to east
// that stay as drawn.
export function walkingJoints(mesh,width,depth,w,d,offset=false,{whole=false,cut=false,drain,keep=[-9,-9,-9,-9]}={}){
  if(!mesh?.material)return;
  const m=mesh.material,previous=m.onBeforeCompile,base=m.customProgramCacheKey?.()??'';
  const courses=[width/w,depth/d,offset?.5:0];
  // All patches can share a single shader program. Only the pitch
  // and the half-course stagger vary between surfaces.
  m.onBeforeCompile=(shader,renderer)=>{
    previous?.call(m,shader,renderer);
    shader.uniforms.schoolCourses={value:courses};
    shader.uniforms.schoolKeep={value:keep};
    shader.uniforms.schoolWidth={value:width};
    shader.uniforms.schoolTiles={value:[cut?2:whole?1:0,drain?.[0]??-9,drain?.[1]??-8,depth]};
    shader.fragmentShader='uniform vec3 schoolCourses;\nuniform vec4 schoolTiles;\nuniform vec4 schoolKeep;\nuniform float schoolWidth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      if(schoolTiles.x>.5){
        vec2 at=vec2(vMapUv.x,1.-vMapUv.y)*schoolCourses.xy;
        vec2 middle=(floor(at)+.5)/schoolCourses.xy;
        vec4 tone=textureGrad(map,vec2(middle.x,1.-middle.y),dFdx(vMapUv),dFdy(vMapUv));
        float across=vMapUv.x*schoolWidth;
        vec2 inside=step(schoolKeep.xz,vec2(across))*step(vec2(across),schoolKeep.yw);
        if(inside.x+inside.y<.5)diffuseColor.rgb=diffuse*tone.rgb;
        if(schoolTiles.x>1.5)diffuseColor.a=opacity*step(.5,tone.a);
      }
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        vec2 stone=vec2(vMapUv.x,1.-vMapUv.y)*schoolCourses.xy;
        vec2 footprint=max(fwidth(stone),vec2(.006));
        stone.x-=schoolCourses.z*mod(floor(stone.y),2.);
        vec2 distanceToJoint=abs(fract(stone-.5)-.5);
        vec2 joint=(1.-smoothstep(vec2(.005),.012+footprint*.71,distanceToJoint))
                    *(1.-smoothstep(vec2(.06),vec2(.72),footprint));
        float value=fract(52.982*fract(dot(floor(stone),vec2(.06711,.00584))));
        float down=(1.-vMapUv.y)*schoolTiles.w;
        if(down>schoolTiles.y&&down<schoolTiles.z){
          // Cast grating in a pale frame. Slots run across the channel.
          float along=vMapUv.x*schoolWidth,pixel=fwidth(along);
          float rim=min(down-schoolTiles.y,schoolTiles.z-down);
          float wide=fwidth(down);
          float slot=smoothstep(.013-pixel,.013+pixel,abs(fract(along/.045)-.5)*.045);
          slot=mix(slot,.45,smoothstep(.014,.034,pixel));
          float bar=smoothstep(-.5*wide,.5*wide,abs(down-.5*(schoolTiles.y+schoolTiles.z))-.012);
          float link=1.-step(.018,abs(fract(along/.495)-.5)*.495);
          vec3 iron=mix(vec3(.013,.015,.017),vec3(.105,.11,.112),max(slot,max(1.-bar,link)));
          diffuseColor.rgb=mix(vec3(.19,.17,.145),iron,smoothstep(.042-.5*wide,.042+.5*wide,rim));
        }else diffuseColor.rgb*=.982-.38*max(joint.x,joint.y)-.076*value;
      }
    `);
  };
  m.customProgramCacheKey=()=>base+'/schoolPaving';
}
