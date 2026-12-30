const checkWalk=require('./check-walk.cjs');
// Start at the south pavement of Hongfu Road, turn round the pier,
// double back up the flights, then cross above the live traffic.
const start=[351.4,-586.91,Math.PI];
const label=['Hongfu Road footbridge','Clifford Wonderland · South'];
const out=[[351.4,-582.76],[357.55,-582.76,true],[361.05,-582.76],[361.05,-584.76],
  [358.3,-584.76,true],[353,-584.76],[353,-592,true],[353,-602,true,label],[353,-621.6,true]];
const path=[...out,...out.slice(0,-1).reverse(),start.slice(0,2)];
checkWalk({bookmark:'hongfubridge',start,path,min:121.3,max:121.5}).catch(e=>{console.error(e);process.exitCode=1});
