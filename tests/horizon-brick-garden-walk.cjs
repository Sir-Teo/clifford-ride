// Turn in from the red crosswalk, circle the tree, and return on foot.
(async()=>{
  const {brickPoint:p,curve}=await import('../horizon-brick.js');
  const [x,z]=p(15.574,-1.76);
  const path=curve.map((f,i)=>[...p(...f(0)),[1,23,45].includes(i)]);
  path.push([...p(22.018,-1.76),true]);
  await require('./check-walk.cjs')({
    start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',
    path:path.concat(path.slice(0,-1).reverse(),[[x,z,true]]),
    min:40.38,max:40.59,limit:.05
  });
})().catch(e=>{console.error(e);process.exitCode=1});
