// Descriptions in the rider HUD only. No names added to the road network.
// See docs/haiqing-place.md. Reuse both strings and pairs between updates.
const place=(en,zh)=>[['Haiqing',en],['海晴居',zh]];
const gate=place('North gate','北门');
const places=[
  gate,place('Fountain','喷泉环岛'),gate, // 454–456
  place('West drive','西侧车道'),place('East drive','东侧车道'),place('South drive','南侧车道'),
  null,place('Fuyi Road side','福怡路一侧'), // Keep the signed 海晴六街
  place('Southeast garden','东南侧花园'),place('Channel walk','水渠旁步道'),
  place('Arched bridge','拱桥旁'),place('Round garden','圆形花园'),place('Palm walk','棕榈步道'),
  place('Winding path','曲径'),place('Poolside walk','水池旁步道'),place('Behind clubhouse','会所后方'),
  place('Northwest bend','西北弯道'),place('West garden','西侧花园'),
  place('Twin paths','双排步道'),place('Hillside garden','坡上花园'),
  null,null,null,null,place('North parking','北侧停车位') // 478
];
export function haiqingPlace(n,lang){
  if(!n||n.e>=3||n.r.n)return;
  // The last arm of 461 crosses the boundary on the way out to 福怡路.
  if(n.r.i===461&&n.z>342.9)return;
  return places[n.r.i-454]?.[lang==='zh'?1:0];
}
