// From drive 457, pass the three dishes, follow the bend and return.
(async()=>{
  const {sixthLine}=await import('../haiqing-sixth-plan.js');
  const [start,...out]=sixthLine;
  const path=out.concat(sixthLine.slice(0,-1).reverse())
    .map(([x,z],i)=>[x,z,[3,10,14,18,24].includes(i)]);
  await require('./check-walk.cjs')({
    start:[...start,0],bookmark:'bike/'+start.join('/')+'/0',path,min:197,max:198,limit:.18
  });
})();
