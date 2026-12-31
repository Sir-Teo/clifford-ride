// From the pavilion, reach both ends of each floating walk and
// both corners of the short landing, then circle the reflecting pool.
const walk=require('./check-walk.cjs');
(async()=>{
  const {pierPoint,dockRows,pierAxis}=await import('../lake-pier.js');
  const {plazaPoint}=await import('../lake-plaza.js');
  const [a,b]=dockRows;
  const start=[568.02,801.21,-Math.PI/4];
  const path=[
    [a,pierAxis],[a,-23.2],[13.1,-23.2],[22,-23.2],[a,-23.2],
    [a,17.45,true],[a,pierAxis],[b,pierAxis],[b,-17.7,true],
    [b,17.45],[b,pierAxis],[40,pierAxis],[a,pierAxis]
  ].map(([s,t,render])=>[...pierPoint(s,t),render]);
  const lake=label=>[label,'Clifford Lake'];
  for(const step of path)if(step[2])step[3]=lake('Boat slips');
  path.push([...start.slice(0,2),true,lake('Boat jetty')]);
  for(const [d,u,label] of [[8.5,-3.5],[19,-3.5],[30,-3.5],[30,0,'Reflecting pool'],
    [30,3.5],[19,3.5],[8.5,3.5],[8.5,0,'Boat jetty']]){
    path.push([...plazaPoint(d,u),true,lake(label||'Poolside walk')]);
  }
  const length=path.reduce((d,[x,z],i)=>{
    const [u,v]=i?path[i-1]:start;
    return d+Math.hypot(u-x,v-z);
  },0);
  await walk({start,path,min:length-.1,max:length+.1,limit:.05});
})().catch(e=>{console.error(e);process.exitCode=1});
