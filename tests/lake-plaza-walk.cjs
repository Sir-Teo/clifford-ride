// Around the pool, through the central arch and back out the other side.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const {plazaPoint}=await import('../lake-plaza.js');
  const path=[[30,-3],[27,-3],[12,-3],[8.5,-3],[8.5,0],[3.1,0],[8.5,0],
    [8.5,3],[12,3],[27,3],[30,3],[30,0],[30,-3]].map(([d,u])=>plazaPoint(d,u));
  await checkWalk({start:[...path[0],-Math.PI/4],path,min:65.79,max:65.81,limit:.04});
})().catch(e=>{console.error(e);process.exitCode=1});
