// From the western carriageway, take the new stone margin, turn into
// the arch and rejoin the garden walk. Return on 464 past the scooters.
const walk=require('./check-walk.cjs');
(async()=>{
  const {bridgeWalk}=await import('../haiqing-bridge-plan.js');
  const start=[-624.52,226.015,3.131692];
  const path=[...bridgeWalk.slice(0,5),[-611.31,228.59,true],[-611.31,230.71],
    [-609.77,230.71],[-609.77,233.2],[-601.23,233.2,true],[-601.23,226.11],
    ...bridgeWalk.slice(6),...bridgeWalk.slice(0,-1).reverse(),start.slice(0,2)];
  await walk({start,path,min:239.51,max:239.54,limit:.06});
})().catch(e=>{console.error(e);process.exitCode=1});
