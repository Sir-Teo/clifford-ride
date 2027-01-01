// One local shower can pass during any of the three lighting presets.
// The road stays damp as the sky clears. Durations are compressed for play.
export function shower(){
  const rain={value:0},wet={value:0},clock={value:0};
  let enabled=false,strength=1;
  const fade=(x,d)=>Math.max(0,Math.min(1,x+d));
  return {
    rain,wet,clock,
    get enabled(){return enabled},
    set(on,level=1){enabled=!!on;strength=Math.max(.25,Math.min(1,level))},
    tick(dt,calm){
      const goal=enabled?strength:0;
      rain.value=rain.value<goal?Math.min(goal,rain.value+dt/2):Math.max(goal,rain.value-dt/2);
      wet.value=fade(wet.value,enabled?dt/3:-dt/12);
      if(!calm&&rain.value>0)clock.value+=dt;
    }
  };
}

// Colours here are artistic estimates for a summer shower, in sRGB.
const overcast=[
  {top:0x637588,horizon:0xbdced7,cloud:0xd8e3eb,sun:0xdce8f8,direct:.48,ambient:1.48},
  {top:0x565d77,horizon:0xc1a49b,cloud:0xe6c9b3,sun:0xffcab1,direct:.64,ambient:1.16},
  {top:0x12151d,horizon:0x393d47,cloud:0x4b4a50,sun:0xb1c2d9,direct:.09,ambient:.64}
];
export function showerLight(time){
  return overcast[time];
}
export const rainClouds=`
  if(rain>0.&&v.y>-.02){
    // Broad stratus, with a darker, lower deck crossing the brighter gaps.
    vec2 plane=v.xz/(y+.16);
    float sheet=fb(plane*1.7+tm*vec2(.009,-.003));
    float scud=fb(plane*3.1+tm*vec2(.017,-.006)+4.1);
    float gap=smoothstep(.15,.86,sheet-.38*scud+.14);
    vec3 deck=mix(stormTop,stormCloud,.14+.78*gap);
    float m2=m*m,m4=m2*m2;
    deck+=stormCloud*(m4*m4*m)*(.07+.29*gap);
    c=mix(c,mix(stormHorizon,deck,smoothstep(.0,.38,y)),rain);
  }
`;
