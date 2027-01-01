// Cross the coping from 713 and turn under the eaves onto the terrace.
(async()=>{
  const {lookoutWalk}=await import('../lake-lookout.js');
  const [first,...out]=lookoutWalk();
  const start=[...first,0];
  const path=[...out,...out.slice(0,-1).reverse(),first];
  const distance=path.reduce((sum,[x,z],i)=>{
    const [a,b]=i?path[i-1]:first;
    return sum+Math.hypot(x-a,z-b);
  },0);
  await require('./check-walk.cjs')({
    start,bookmark:'bike/'+start.join('/'),
    path:path.map(([x,z],i)=>[x,z,i===0||i===3||i===7]),
    min:distance-.05,max:distance+.05,limit:.05
  });
})().catch(error=>{console.error(error);process.exitCode=1});
