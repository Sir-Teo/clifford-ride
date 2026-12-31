// The street shader encodes its wet area in 1-alpha of the HDR target.
// Project a finite reflected ray into the visible depth buffer. Interpolate
// reciprocal depth along the projected segment and refine the first hit.
// Off-screen and blocked rays leave the road's environment shading intact.
export function wetReflections(touch){
  return `
  uniform sampler2D street;
  uniform vec3 upView;
  void main(){
    gl_FragColor=vec4(0.);
    float mask=1.-texture2D(street,u).a;
    if(mask<.025||mask>1.)return;
    vec3 p=vp(u);
    float z=-p.z;
    if(z>54.||z<.5)return;
    vec2 px=invDepSize;
    vec3 dx=vp(u+vec2(px.x,0.))-p,dy=vp(u+vec2(0.,px.y))-p;
    vec3 normal=normalize(cross(dx,dy));
    if(dot(normal,upView)<.86)return;
    // Preserve gradients on hills, but reject depth quantisation at distance.
    normal=normalize(mix(normal,upView,smoothstep(9.,32.,z)));
    vec3 eye=normalize(p);
    float grazing=-dot(eye,normal);
    if(grazing<.015)return;
    vec3 ray=reflect(eye,normal);
    if(ray.z>-.04)return;
    vec3 end=p+ray*44.;
    vec2 uv0=.5+.5*p.xy/(z*tn);
    vec2 span=.5+.5*end.xy/(-end.z*tn)-uv0;
    float g1=1.-grazing;
    float strength=mix(.068,.56,g1*g1*g1)*(1.-smoothstep(25.,54.,z));
    float invZ=1./z,invEnd=-1./end.z;
    float prev=0.;
    const int steps=${touch?14:22};
    for(int i=1;i<=steps;i++){
      float s=float(i)/float(steps);
      vec2 screen=uv0+span*s;
      if(min(min(screen.x,screen.y),min(1.-screen.x,1.-screen.y))<.001)break;
      float surface=lz(screen);
      float depth=1./mix(invZ,invEnd,s);
      if(surface<depth-.012){
        // A foreground silhouette has no visible back face to trace.
        if(surface<z-.04)break;
        float lo=prev,hi=s;
        for(int j=0;j<4;j++){
          float mid=(lo+hi)*.5;
          float diff=1./mix(invZ,invEnd,mid)-lz(uv0+span*mid);
          if(diff>0.)hi=mid;else lo=mid;
        }
        vec2 hit=uv0+span*hi;
        float hz=lz(hit);
        float err=1./mix(invZ,invEnd,hi)-hz;
        float edge=min(min(hit.x,hit.y),min(1.-hit.x,1.-hit.y));
        float fade=smoothstep(0.,.06,edge)*(1.-smoothstep(.06,.32+hz*.035,err));
        vec3 colour=texture2D(street,hit).rgb;
        float alpha=strength*fade*smoothstep(.02,.13,hz-z);
        gl_FragColor=vec4(min(colour,vec3(5.))*alpha,alpha);
        break;
      }
      prev=s;
    }
  }`;
}
