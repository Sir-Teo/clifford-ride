// Stay on the brick footway through both oblique crossings and back.
(async()=>{
  const {bend}=await import('../horizon-shade-plan.js');
  const line=s=>bend.point(s,3.028),[x,z]=line(207.5);
  const turn=i=>bend.spans[i].s;
  const path=[turn(2),221.716,turn(3),230,turn(4),turn(5),253,turn(6),259.02]
    .map((s,i)=>[...line(s),[1,3,6].includes(i)]);
  await require('./check-walk.cjs')({
    start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',
    path:path.concat(path.slice(0,-1).reverse(),[[x,z,true]]),min:97.5,max:97.71,limit:.05
  });
})().catch(e=>{console.error(e);process.exitCode=1});
