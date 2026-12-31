// Enter through the gap immediately right of the middle post, walk to
// the hedge bend and return through the same gap with normal traffic.
(async()=>{
  const {trail}=await import('../horizon-eight-path.js');
  const pos=d=>trail(.7325,d),[x,z]=pos(2.45);
  const path=[5.5,21,25,27,29,31,33,35,37,39,41]
    .map(d=>[...pos(d),[5.5,25,41].includes(d)]);
  await require('./check-walk.cjs')({
    start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',
    path:path.concat(path.slice(0,-1).reverse(),[[x,z,true]]),min:79.16,max:79.37,limit:.05
  });
})().catch(e=>{console.error(e);process.exitCode=1});
