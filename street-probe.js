// Shared equirectangular lookup. The game captured three rows at different
// parking bays. Transparent texels leave the live sky reflections intact.
export const streetProbe=`
        // Select the mip level from the direction. Unlike the difference
        // of two longitudes, this stays small across the panorama seam.
        vec2 st=vec2(atan(ray.z,ray.x)*.15915494+.5,streetRow+asin(up)*.1061033);
        float cone=83.*max(length(dFdx(ray)),length(dFdy(ray)));
        float lod=clamp(log2(max(cone,1.22)),.3,4.);
        st.y=clamp(st.y,streetRow-.154,streetRow+.154);
        vec4 street=textureLod(streetView,st,lod);
        float rim=pow(max(0.,1.-abs(dot(view,normal))),4.);
        vec3 local=pow(street.rgb,vec3(2.2))*light*vec3(.78,.89,1.)*(.046+rim*.15);
`;

// The distant fleet uses sky IBL alone. Close to the camera, reflect a
// low-contrast band of trees and walls in windows and clear coat. The
// number plate fixes the chosen probe row for the life of each instance.
export function fleetGlazing(shader,street){
  shader.uniforms.streetView={value:street};
  shader.fragmentShader='uniform sampler2D streetView;\n'+shader.fragmentShader
    .replace('#include <opaque_fragment>',`
      #if NUM_HEMI_LIGHTS > 0
      {
        vec3 view=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-view,normal),viewMatrix);
        float up=clamp(ray.y,-1.,1.);
        float streetRow=(mod(vNo,3.)+.5)/3.;
        vec3 light=hemisphereLights[0].skyColor;
        ${streetProbe}
        float range=1.-smoothstep(24.,56.,length(vViewPosition));
        float weight=range*street.a*(gl?.8:pt*(.18+.21*rim));
        vec3 reflected=gl?outgoingLight*.43+local*2.1:outgoingLight*.57+local;
        outgoingLight=mix(outgoingLight,reflected,weight);
      }
      #endif
      #include <opaque_fragment>`);
}
