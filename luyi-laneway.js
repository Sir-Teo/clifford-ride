// West side of the 5.5 m service lane (road 635), south of 十八街.
// Compare the supplied 学院路 panorama with Esri Wayback 13192 and
// 45134 at z19, column 427185, rows 227758–227762 (docs/luyi-verge.md).
// Foliage carries round the rear garden gaps and several end plots.
// Leave the long walls between groups exposed. The images constrain
// the patches of shade, not individual trunks or species.
const crowns=[
  // x, z, spread, vertical scale, broad/upright crown, bearing
  [216.98,-492.6,1.09,1.21,0,4.45],
  [216.58,-486.4,.64,1.12,1,3.93],
  [216.61,-468.3,.89,1.26,1,.79],
  [216.3,-451.2,1.19,1.16,0,1.57],
  [216.93,-429.5,1.02,1.22,1,2.62],
  [217.03,-423.5,.78,1.13,1,5.24],
  [216.65,-404.2,1.07,1.16,0,2.09],
  [217.2,-372.4,.87,1.17,1,6.02],
  [217.03,-355.8,.71,1.16,0,3.14],
  [217.02,-344.62,.86,1.21,1,5.5],
  [217.19,-328.02,.92,1.18,0,6.02],
  [217.41,-299.7,.81,1.2,0,5.76],
  [217.29,-282.9,.94,1.25,1,1.57],
  [217.46,-276.6,.69,1.22,1,3.14],
  [217.32,-266.4,.89,1.17,0,5.76],
  // Keep the four mapped stems between z = −243 and −226.
  [217.67,-208.8,.86,1.24,0,.52],
  [217.95,-191.82,.9,1.19,1,1.31],
  [217.89,-178.1,.74,1.28,0,.26],
  [217.93,-162.62,.73,1.22,1,3.4]
];

// Keep the planted rows elsewhere reproducible. Supplying all three
// attributes avoids consuming any of the shared rotation or colour draws.
export const laneTrees=crowns.map(([x,z,s,stretch,crown,azimuth])=>{
  const tone=.082*Math.sin(z*2.37);
  return {x,z,k:0,s,stretch,crown,azimuth,c:[.78+tone,.9+tone,.72+tone]};
});

// Low growth at the foot of the clumps. Skip the stretches where
// the map already carries a hedge, including the two long southern runs.
for(const [x,z,n] of [[216.32,-495.6,5],[216.42,-471.71,3],[216.51,-454.91,3],
  [216.88,-343.72,3],[217.01,-331.3,5],[217.17,-285.81,6],[217.42,-268.4,3]]){
  for(let i=0;i<n;i++){
    const a=2.41*i+z*.74,t=Math.cos(a);
    laneTrees.push({x:x+.23*t,z:z+i*1.22+.13*Math.sin(a),k:2,
      s:1.12+.24*Math.sin(a*1.35),azimuth:a,c:[1.04+.17*t,1.28+.13*t,.78]});
  }
}
