// Walk from the oval past the yellow car to the grass bays and back.
(async()=>{
  const {thirdPath}=await import('../shan-third-plan.js');
  const path=[...thirdPath,[-1313,60.21],...[...thirdPath].reverse(),[-1189,61.7]].map(([x,z])=>[x,z,true]);
  await require('./check-walk.cjs')({start:[-1189,61.7,0],bookmark:'bike/-1189/61.7/0',path,min:247,max:250,limit:.17});
})();
