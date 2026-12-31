// Round both ends of the refuge, then pass through the opening in
// the green dividers on the office zebra crossing.
const walk=require('./check-walk.cjs');
(async()=>{
  await walk({start:[595.5,-916.5,0],bookmark:'bike/595.5/-916.5/0',
    path:[[595.5,-913.4],[597.3,-913.4,true],[597.3,-919.6],
      [595.5,-919.6,true],[595.5,-916.5]],min:15.9,max:16.1});
  await walk({start:[649,-904,0],bookmark:'bike/649/-904/0',
    path:[[656.8,-904,true],[656.8,-901.4,true],[663,-901.4]],
    min:16.5,max:16.7});
})().catch(e=>{console.error(e);process.exitCode=1});
