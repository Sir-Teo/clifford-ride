// Bespoke pours at the mouth of 十八街. The origin is the crossing of
// the long saw cut and the broken joint between the two circular covers.
// Both the raised ribbon and the sloping apron use this same metre grid.
export const sawCrossing=[214.28,-519.785];
export const cornerCode=65534; // above the maximum packed road profile (65519)

// Bake only the occlusion under stationary bodies and contact patches.
// Sunlight and the moving canopy shadows still come from the scene.
export function parkingShade(items){
  const frames=items.map(({x,z,s,axles,k})=>({
    x,z,c:Math.cos(s),s:Math.sin(s),axles,scooter:k===5
  }));
  return (x,z)=>{
    let light=1;
    for(const p of frames){
      const dx=x-p.x,dz=z-p.z;
      if(Math.abs(dx)>3.7||Math.abs(dz)>3.7)continue;
      const u=Math.abs(dx*p.c-dz*p.s),v=dx*p.s+dz*p.c;
      if(p.scooter){
        light*=1-.87*Math.exp(-((u/.41)**2+(v/.94)**4));
      }else{
        const a=p.axles;
        const near=a?Math.min(Math.abs(v-a.front),Math.abs(v-a.rear)):0;
        const length=a?(a.front-a.rear)*.5+.87:2.21;
        const contact=a ? .82*Math.exp(-(((u-a.half)/.25)**2+(near/.32)**2)) : 0;
        light*=(1-contact)*(1-.93*Math.exp(-((u/1.05)**4+(v/length)**6)));
      }
    }
    return light;
  };
}

export function cornerVertex(batch,x,y,z,light){
  const u=x-sawCrossing[0],v=z-sawCrossing[1];
  const id=batch.v(x,y,z,0,1,0,u,v,light*.664,light*.756,light*.684);
  batch.C[4*id+3]=cornerCode;
  return id;
}

// At the end of the pan the scooter rests on concrete all the way
// back to the hedge. Return the extension under the road by a few cm.
export const scooterPad=[216.36,218.72,-524.64,-523.36];
export function pourScooterPad(batch,ground,scooter){
  const [a,b,c,d]=scooterPad,shade=parkingShade([scooter]);
  for(let i=0;i<=16;i++)for(let j=0;j<=8;j++){
    const x=a+(b-a)*i/16,z=c+(d-c)*j/8;
    const light=shade(x,z)*(.63+.37*Math.min(1,j/2));
    const id=cornerVertex(batch,x,ground(x,z)+.124,z,light);
    if(i&&j)batch.tri(id-10,id-9,id,id-10,id,id-1);
  }
}

// Keep the saloon and gate apron flush at their shared edge. The fence
// drives farther east still have raised edges around the parked cars.
export function pourDrives(paving,ground,r,gardenAprons,saloon,fenceCars){
  const drivewayShade=parkingShade([saloon]);
  for(const [i,[A,B,C,D]] of gardenAprons.entries()){
    const car=fenceCars[i-1];
    const sa=car?Math.sin(car.s):0,ca=car?Math.cos(car.s):1;
    const countX=Math.ceil((B-A)/2.25),countZ=Math.ceil((D-C)/2.5);
    const surface=(a,b,tint)=>{
      // Ease the last course up to the slanted garden frontage.
      if(i===0&&a<215.43)b+=Math.max(0,b-D+1)*Math.min(1.73,
        Math.max(0,(a-211)*.51),(215.43-a)*1.82);
      if(i===0||i===3){
        // Accumulated dirt in the shadow of the grass edge, especially
        // by the saloon. The road and the apron have no joint in between.
        const lip=Math.hypot((a-214.56)*.69,b+515.68);
        const verge=Math.min(1,Math.max(0,(lip-1.59)*2.1));
        const gutter=1-.49*Math.min(1,Math.max(0,(b+517.48)*1.07));
        return cornerVertex(paving,a,ground(a,b)+.124,b,
          drivewayShade(a,b)*(.52+.48*verge)*gutter);
      }
      const dx=a-car.x,dz=b-car.z;
      const side=dx*ca-dz*sa,long=dx*sa+dz*ca;
      // Baked contact beneath the sill, including when shadows are off.
      const fall=Math.exp(-((side/1.06)**4+(long/2.28)**6));
      const rim=Math.max(0,Math.min(1,Math.min(a-A,B-a,b-C,D-b)*2.2));
      const light=tint*(.65+.35*rim)*(1-.89*fall);
      return paving.v(a,ground(a,b)+.124,b,0,1,0,a*.31,b*.31,light,light*.98,light*.91);
    };
    for(let j=0;j<countZ;j++)for(let k=0;k<countX;k++){
      const shade=(i===0?.68:.56)+.094*r();
      // Spread the bevel across 2–3 cm to keep the concrete joints
      // visible without a dotted line of bright pixels at balcony scale.
      const samples=[0,.012,.027,.12,.25,.375,.5,.625,.75,.88,.973,.988,1],n=samples.length;
      for(let v=0;v<n;v++)for(let u=0;u<n;u++){
        const m=Math.min(u,v,n-u-1,n-v-1);
        const id=surface(A+(B-A)*(k+samples[u])/countX,C+(D-C)*(j+samples[v])/countZ,
          shade*(m===0?.61:m===1?1.035:1));
        if(v&&u)paving.tri(id-n-1,id-1,id,id-n-1,id,id-n);
      }
    }
  }
}

// The beveled seams are narrower than a pixel at the gate. Integrate the
// coverage, including the displaced edges of the patch beside the drain.
// Reuse the existing mipmapped aggregate so compact needs no extra atlas.
export const cornerFinish=`
    vec2 q=vRoad.xy;
    vec2 px=max(fwidth(q),vec2(.0001));
    float stone=texture2D(map,vMapUv.yx*2.81).g;
    float grain=clamp(2.*(stone-.30),-.38,.38);
    float grit=wn(q*29.)-.5;
    float chip=wn(q*7.)-.5;
    vec2 cut=q+vec2(.015*grain+.009*grit,.006*grain+.004*chip);
    float transverse=abs(cut.x-.006*q.y+.051*chip);
    float farEdge=abs(cut.x+2.31+.017*q.y);
    float tip=smoothstep(-.02,.03,q.y);
    float opening=step(.31,q.y)*step(q.y,2.6);
    float sideCut=mix(2.937-.13*q.y,2.43,smoothstep(0.,1.83,q.y));
    float lip=min(abs(cut.x-sideCut),mix(transverse,min(transverse,farEdge),1.-tip));
    lip=min(lip,mix(2.,abs(cut.x+2.54+.028*chip),opening));
    float along=abs(cut.y);
    // A short return crosses the parked saloon's apron in the first frame.
    float returnCut=abs(cut.y-2.39+.51*(q.x-2.43));
    along=min(mix(2.,along,step(-2.31,q.x)*step(q.x,2.937)),
      mix(2.,returnCut,step(1.23,q.x)*step(q.x,2.43)));
    vec2 radius=vec2(q.x>2.8&&q.y<.2?.010:.005,.005);
    vec2 seam=vec2(lip,along);
    vec2 ink=clamp((radius+.5*px-seam)/px,vec2(0.),min(vec2(1.),2.*radius/px));
    float joint=max(ink.x,ink.y);
    float nick=1.-smoothstep(.003,.029,min(lip,along));
    // The middle panel is much rougher than the near one. A pale rectangle
    // was patched into its far edge, just beyond the smaller square cover.
    vec2 patched=abs(q-vec2(-2.26,1.91))-vec2(.295,.52);
    float repair=1.-smoothstep(-.019,.024,max(patched.x,patched.y)+.047*chip);
    float panel=step(-2.54,q.x)*step(q.x,0.)*tip;
    float rough=panel*smoothstep(-1.18,-.06,q.x+.23*chip);
    float wash=.92+.295*repair+.078*rough+.05*step(q.y,0.);
    wash+=grain*(.21+.78*rough)+(.095+.47*rough)*grit+.13*chip;
    // Broken broom lines in the narrow strip behind the green SUV.
    float broom=wn(vec2(q.x+.13*q.y,q.y)*vec2(102.,6.));
    wash-=.31*smoothstep(1.2,2.86,q.x)*smoothstep(.68,.98,broom+.36*chip)*
      (1.-smoothstep(-.36,.24,q.y))*(1.-smoothstep(.006,.021,px.x));
    float dust=smoothstep(1.9,3.65,q.y+.31*chip);
    diffuseColor.rgb*=wash*(1.-(.55+.21*grit)*joint-.11*nick)*mix(vec3(1.),vec3(1.16,.94,.74),dust);
    roughnessFactor=clamp(roughnessFactor+.09*rough-.13*grain,.68,1.);
`;
