// From 小广场 up both flights, past the two tables, into CA and back.
const checkWalk=require('./check-walk.cjs');
const stairs=[[0,-3],[0,3.77],[6.73,3.77],[6.73,6.23],[0,6.23],[0,9.04]];
const points=[...stairs,[0,11.13],[3.19,11.13,true],[7.53,11.13,true],[7.53,11.95],
  [3.12,11.95,true],[3.12,11.13],[0,11.13],[0,14.91],[4.23,14.91,true],[0,14.91],
  ...stairs.slice().reverse()];
const path=points.map(([u,d,view])=>[306.75-u,-284+d,view]);
checkWalk({campus:'high',start:[306.8,-310.4,Math.PI],path,min:111.2,max:111.4,limit:.16})
  .catch(error=>{console.error(error);process.exitCode=1});
