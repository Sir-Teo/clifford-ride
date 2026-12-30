// From the pavilion, reach both ends of each floating walk and
// both corners of the short landing, then return through the arch.
const walk=require('./check-walk.cjs');
(async()=>{
  const {pierPoint,dockRows,pierAxis}=await import('../lake-pier.js');
  const [a,b]=dockRows;
  const start=[568.02,801.21,-Math.PI/4];
  const path=[
    [a,pierAxis],[a,-23.2],[13.1,-23.2],[22,-23.2],[a,-23.2],
    [a,17.45,true],[a,pierAxis],[b,pierAxis],[b,-17.7,true],
    [b,17.45],[b,pierAxis],[40,pierAxis],[a,pierAxis]
  ].map(([s,t,render])=>[...pierPoint(s,t),render]);
  path.push(start.slice(0,2));
  const length=path.reduce((d,[x,z],i)=>{
    const [u,v]=i?path[i-1]:start;
    return d+Math.hypot(u-x,v-z);
  },0);
  await walk({start,path,min:length-.1,max:length+.1,limit:.05});
})().catch(e=>{console.error(e);process.exitCode=1});
