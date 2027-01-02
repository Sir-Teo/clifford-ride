// West side of the 5.5 m service lane (road 635), south of 十八街.
// Compare the supplied 学院路 panorama with Esri Wayback 13192 and
// 45134 at z19, column 427185, rows 227758–227762 (docs/luyi-verge.md).
// Foliage carries round the rear garden gaps and several end plots.
// Leave the long walls between groups exposed. The images constrain
// the patches of shade, not individual trunks or species. The lane lies
// 5 m farther east than mapped, so the stems stand between the side-yard
// garages and the spiked fence, clear of the garage fronts.
const crowns=[
  // x, z, spread, vertical scale, broad/upright crown, bearing
  [220.58,-492.6,1.09,1.21,0,4.45],
  [220.18,-486.4,.64,1.12,1,3.93],
  [220.21,-468.3,.89,1.26,1,.79],
  [219.90,-451.2,1.19,1.16,0,1.57],
  [220.53,-429.5,1.02,1.22,1,2.62],
  [220.25,-404.2,1.07,1.16,0,2.09],
  [220.80,-372.4,.87,1.17,1,6.02],
  [220.63,-355.8,.71,1.16,0,3.14]
];

// Keep the planted rows elsewhere reproducible. Supplying all three
// attributes avoids consuming any of the shared rotation or colour draws.
export const laneTrees=crowns.map(([x,z,s,stretch,crown,azimuth])=>{
  const tone=.082*Math.sin(z*2.37);
  return {x,z,k:0,s,stretch,crown,azimuth,c:[.78+tone,.9+tone,.72+tone]};
});

// Low growth at the foot of the clumps. Skip the stretches where
// the map already carries a hedge, including the two long southern runs.
for(const [x,z,n] of [[220.3,-495.6,5],[220.3,-454.91,3],[220.4,-331.3,4],[220.4,-268.4,3]]){
  for(let i=0;i<n;i++){
    const a=2.41*i+z*.74,t=Math.cos(a);
    laneTrees.push({x:x+.23*t,z:z+i*1.22+.13*Math.sin(a),k:2,
      s:1.12+.24*Math.sin(a*1.35),azimuth:a,c:[1.04+.17*t,1.28+.13*t,.78]});
  }
}
