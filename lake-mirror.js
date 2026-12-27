// The surface uses negative alpha only in the linear HDR buffer. All
// puddles stay in [0,1]. The final pass can therefore reuse scene depth
// for this lake without a second camera, scene draw or reflection buffer.
export const lakeMirror=`
  uniform vec3 lakeUp;
  vec2 lakeProject(vec3 q){return .5-.5*q.xy/(q.z*tn);}

  vec3 lakeImage(vec3 base,float tag,float depth){
    vec3 v=vec3((u*2.-1.)*tn,-1.);
    float pitch=-dot(lakeUp,v);
    float height=pitch*depth;
    if(height<.01||height>22.||pitch>.52)return base;
    // Mirror the camera through the water plane. The reflected ray from
    // the water converges on the same vanishing point, but it starts at
    // the visible surface, displaced by waves in the normal map.
    vec3 ray=reflect(v,lakeUp);
    float bend=clamp((-tag-1.)*5.,-1.,1.);
    ray+=bend*(.021*lakeUp+.005*cross(lakeUp,v));
    if(ray.z>-.08)return base;
    vec3 origin=(v-ray)*depth;
    vec2 end=lakeProject(ray),hit=end;
    // A thin sign or canopy can be wholly below the vanishing point.
    // Step towards it in screen space, where reciprocal depth is linear.
    // Include the foreground first so boats hide their own bank.
    #ifdef COMPACT
    const int steps=5;
    #else
    const int steps=9;
    #endif
    for(int i=1;i<steps;i++){
      float a=float(i)/float(steps);
      vec2 q=mix(u,end,a);
      float d=lz(q);
      if(d*(1.-a)<depth-.015&&d>depth+.08){
        hit=q;
        break;
      }
    }
    float valid=1.;
    // Solve for the depth intersected by the mirror ray. When a tree
    // crosses a window the two depths can differ, so fall back to the
    // height field on narrow silhouettes and at the edge of the frame.
    float z=0.;
    for(int i=0;i<3;i++){
      z=lz(hit);
      valid=min(valid,smoothstep(.1,.9,z-depth));
      vec3 p=origin+ray*((z+origin.z)/-ray.z);
      hit=lakeProject(p);
    }
    float front=lz(hit);
    float margin=min(min(hit.x,hit.y),min(1.-hit.x,1.-hit.y));
    valid*=smoothstep(.002,.036,margin)*smoothstep(.1,.8,front-depth);
    valid*=1.-smoothstep(.12,.65,abs(front-z)/max(z,front));
    valid*=1.-smoothstep(6.,22.,height);
    valid*=1.-smoothstep(.26,.52,pitch);
    vec2 blur=vec2(.66,1.31)/vec2(textureSize(t,0));
    vec3 scene=.46*texture2D(t,hit).rgb+
      .27*(texture2D(t,hit-blur).rgb+texture2D(t,hit+blur).rgb);
    scene=min(scene,vec3(3.));
    float grazing=.035+.965*pow(1.-pitch/length(v),5.);
    // The olive bed contributes between the reflected columns. Keep
    // some of the water material's specular highlights and night glow.
    // Beyond the foot of the towers, shallow rays cross the hazy
    // treeline. The field darkens that band with the actual planting.
    float sky=smoothstep(.06,.45,dot(scene,vec3(.3,.6,.1)));
    vec3 glass=scene*mix(vec3(.57,.55,.39),vec3(1.41,1.36,1.16),sky)*grazing;
    return mix(base,.48*base+glass,.83*valid);
  }
`;
