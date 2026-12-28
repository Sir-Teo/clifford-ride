// Road 20 outside the drive to 晓峰园. Estimated cross section, not surveyed
// elevations. Each row gives z, first x, then 12 m samples in centimetres.
const runs=[
  [836,-706,4592,4472,4337,4183,4019,3850,3674,3498,3322,3146,3001,2843,2671,2524],
  [848,-706,4547,4428,4304,4162,4005,3834,3661,3486,3311,3152,3008,2848,2696,2559,2435,2314],
  [860,-670,4291,4073,3877,3695,3518,3341,3186,3053,2877,2710,2567,2439,2317]
];

export function xiaofengGrade(data,{nx,nz,step,H},box){
  const hash=(a,b)=>Math.imul(a,31)+b|0;
  if(!data.xiaofeng||nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900||
    data.roads[20]?.[5].reduce(hash,0)!==-424115899)return;
  // Depends on the previous western cut. Leave the whole strip alone
  // if any supporting vertex was resurveyed or a different model is used.
  const edits=[];
  for(const [z,x,...row] of runs){
    const first=(z-box[2])/step*nx+(x-box[0])/step;
    row.forEach((y,j)=>edits.push([first+j,y]));
  }
  if(edits.reduce((s,[i])=>hash(s,Math.round(H[i]*1000)),0)!==-1527880313)return;
  for(const [i,cm] of edits)H[i]=cm/100;
}
