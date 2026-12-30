// One player walk per corner. Turn back along the same outer pavement
// without using the road between any two disconnected corners.
const walk=require('./check-walk.cjs');
(async()=>{
  for(const line of [
    [[-516,854.63],[-501.94,854.75],[-500.4,855.1],[-499.2,857.8],[-497,861.2],[-496.83,866.916],[-496.78,888]],
    [[-468.78,888],[-468.832,866.684],[-468.85,861.4],[-466.9,859.1],[-465.15,857.42],[-464.8,855.7],[-463.7,855.333],[-458.7,857.15],[-425,857.15]],
    [[-425,844.25],[-463.7,844.25],[-465.8,844.1],[-467.1,840.3],[-469.1,837.8],[-469.167,833.584],[-469.24,810]],
    [[-497.11,810],[-497.044,832.976],[-497.2,838.7],[-499.7,841.6],[-500.8,844.5],[-501.859,844.751],[-516,844.63]]
  ]){
    const start=[...line[0],0],path=[...line.slice(1),...line.slice(0,-1).reverse()];
    path[line.length-2]=[...line.at(-1),true];
    const distance=2*line.slice(1).reduce((sum,[x,z],k)=>sum+Math.hypot(x-line[k][0],z-line[k][1]),0);
    await walk({start,path,min:distance-.2,max:distance+.2,bookmark:'bike/'+start.join('/')});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
