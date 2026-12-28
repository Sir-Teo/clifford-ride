// The loop between 7栋 and 半山会所. The carriageway cuts across the
// terrain grid here. Estimated heights in cm, sampled 12 m apart.
// The first two values in each row are z and the westernmost x.
const runs=[
  [524,-1078,2886],
  [536,-1090,2987,3054,3093],
  [548,-1090,3177,3233,3273],
  [560,-1090,3358,3415,3469,3541],
  [572,-1090,3539,3593,3656,3729],
  [584,-1078,3773,3837,3911,4003],
  [596,-1078,3951,4015,4088,4174],
  [608,-1066,4194,4262,4344,4423],
  [620,-1090,4893,5018,4401,4440,4515,4593,4608],
  [632,-1102,5002,5130,5496,5424,4623,4605,4607,4637],
  [644,-1102,5241,5428,5084,4917,4759,4576,4647,4719,4747],
  [656,-1102,5452,5345,5184,5027,5197,4743,4764,4823,4836],
  [668,-1102,5669],
  [668,-1066,5669,5556,5332,4857,4864,4853]
];

export function yiyunGrade(data,{nx,nz,step,H},box){
  const hash=(a,b)=>Math.imul(a,31)+b|0;
  if(!data.breeze||!data.crescent||nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900||
    data.roads[20]?.[5].reduce(hash,0)!==-424115899||
    data.buildings[1118]?.[4].reduce(hash,0)!==-1190701740)return;
  // Reject the entire fit if the original hillside, western alignment,
  // or the pool terrace we meet has changed.
  const edits=[];
  for(const [z,x,...row] of runs){
    const first=(z-box[2])/step*nx+(x-box[0])/step;
    row.forEach((y,j)=>edits.push([first+j,y]));
  }
  if(edits.reduce((s,[i])=>hash(s,Math.round(H[i]*1000)),0)!==-937101037)return;
  for(const [i,cm] of edits)H[i]=cm/100;
}
