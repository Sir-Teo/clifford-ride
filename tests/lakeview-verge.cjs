// Follow the gap in 湖畔豪庭 across 环湖西路 to the back of the stalls,
// the empty bay and the promenade. Return along the same paths.
const checkWalk=require('./check-walk.cjs');
const start=[235.928,778.497,-3.14019];
const villa=[[231,778.5],[226.5,778.5,true],[221,778.5],[197,778.5],[169,778.5],[164.53,778.5,true]];
const bank=[[240.7,778.5],[241.7,780.5],[243.4,780],[248.3,781],[248.3,802.75,true],
  [241.7,802.75],[248.3,802.75],[248.3,817],[243.4,818],[243.4,825.5],
  [251,824.9,true],[250.1,820.4],[251.1,807.9],[255.2,792.9,true]];
const shoulder=[[231.45,778.5],[231.45,740],[231.45,834],[231.45,778.5]];
const path=[villa,bank,shoulder].flatMap(a=>[...a,...a.slice(0,-1).reverse(),start]);
checkWalk({start,path,min:758,max:761,limit:.164}).catch(e=>{console.error(e);process.exitCode=1});
