// Estimated western approach to 绿怡十六街. The raw grid has a 4.85 m
// step across one 12 m cell, directly under the narrow strip of housing.
// Rows give game z followed by elevations at x = -118 in 12 m steps.
// Keep both samples beneath the gate at their original elevations down
// to z = -520. Preserve the hedge walk grade east of x = -70 on 17th.
const rows=[
  [-568,15.35,16.50,19.15,21.05,22.25],
  [-556,15.35,15.15,19.35,21.03,22.45,23.40],
  [-544,15.85,16.05,19.35,21.03,22.55,23.65],
  [-532,16.05,16.05,18.57,20.28,21.94,23.40],
  [-520,16.05,16.05,18.80,20.46,22.11,23.61],
  [-508,17.17,17.89,19.36,20.91,22.50],
  [-496,17.72,18.44,19.93,21.39,22.84]
];

export function cuiyiGrade(data,terrain,bounds){
  const {H,nx,step}=terrain;
  if(!data.sixteen||nx!==392||step!==12||bounds[0]!==-2350||bounds[2]!==-1900||
    data.roads[599]?.[4]!=='绿怡十七街')return;
  const edits=[];
  for(const [z,...samples] of rows){
    const i=nx*(z-bounds[2])/step+(-118-bounds[0])/step;
    samples.forEach((y,j)=>edits.push([i+j,y]));
  }
  if(edits.reduce((n,[i])=>Math.imul(n,31)+Math.round(H[i]*20)|0,0)!==1212222032)return;
  for(const [i,y] of edits)H[i]=y;
}
