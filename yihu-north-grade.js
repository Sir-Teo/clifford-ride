// Lower the bank just beneath the parking opposite 16座. The road datum,
// neighbouring school terrace and tower roof constrain this game estimate.
// Rows contain z, first x, then 12 m samples in centimetres.
const runs=[
  [668,638,2979,3013,3093],
  [680,626,2760,2819,2907,2982,2958],
  [692,638,2782,2888,2993,3075]
];
export function northGrade(data,{nx,nz,step,H},box){
  if(!data.yihuNorth||nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return;
  const edits=[];
  for(const [z,x,...row] of runs){
    const first=(z-box[2])/step*nx+(x-box[0])/step;
    row.forEach((y,j)=>edits.push([first+j,y]));
  }
  if(edits.reduce((s,[i])=>Math.imul(s,31)+Math.round(H[i]*1000)|0,0)!==-760166805)return;
  for(const [i,y] of edits)H[i]=y/100;
}
