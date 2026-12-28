// 海晴六街, between the low white building and the garden on the
// southwest corner. The first and last points are the survey nodes.
// Core width is between the grass-block shoulders.
export const sixthLine=[
  [-784.6,308.4],[-788.41,305.85],[-790.1,304.96],[-792,304.44],
  [-793.82,304.32],[-795.66,304.52],[-797.61,305.04],[-800.04,306.08],
  [-801.93,307.13],[-803.15,307.69],[-804.25,307.99],[-804.56,308.02],[-807.95,308.08],
  [-810.37,308.53],[-818.4,308.96],[-881.4,310]
];
export const sixthName='海晴六街';
export const sixthWidth=3;
// Clear the bollards, the curved grass-block strip, and the hanging
// street plate. All source and target positions are in decimetres.
const moves=[
  [-7959,3005,-7959,2993,81],[-7970,3006,-7981,2996,82],
  [-7907,3103,-7967,3121,91],[-7946,3069,-7953,3089,72],
  [-7922,3102,-7947,3114],[-7910,3118,-7941,3129],[-7898,3134,-7925,3136],
  [-7987,3100,-7981,3117,98],[-8094,3102,-8095,3121,96],[-8545,3114,-8545,3130,94],
  [-8681,3117,-8698,3137],[-8670,3120,-8686,3134],[-8660,3123,-8674,3133],
  [-8651,3126,-8664,3139],[-8646,3131,-8608,3138]
];
export function sixthPlan(D,approach){
  if(D.haiqingSixth||!D.haiqingAnnex||!D.haiqing||
    D.roads[460].join()!=='10,1.5,0,0,,-7846,3084,-8814,3100')return D;
  const roads=D.roads.slice();
  roads[460]=[8,sixthWidth,0,0,sixthName,sixthLine.flat().map(n=>Math.round(n*100)/10)];
  const sites=D.haiqing.sites.map(s=>s.lane.i===460?approach(s,roads):s);
  if(![61,62,63].every(i=>sites[i]?.lane.i===460&&sites[i].reach>24))return D;
  const items=D.items.map(t=>{
    const [x,z,k]=t;
    if(x< -8700||x> -7880||z<2990||z>3140||k>2)return t;
    const q=moves.find(([X,Z])=>X===x&&Z===z);
    return q?[q[2],q[3],k,q[4]??t[3]]:t;
  });
  return {...D,items,haiqing:{...D.haiqing,sites},haiqingSixth:true};
}
