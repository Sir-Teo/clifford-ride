// Enter from 环湖北路, take the path behind the three canopies, pass
// under the tiled shade, circle the pool and return via the lower terrace.
const checkWalk=require('./check-walk.cjs');
const entrance=[[413.55,377.8],[414.56,391],[409,392.7],[397,395],[385.65,395.5]];
const lake=[[387.8,402.7],[389.1,407],[393.9,412.7,true]];
const spur=[[375,395.5],[365,395.6],[359.7,395.05],[355,397.4],
  [351.85,398.6],[348.96,398.65,true]];
const west=[[344,398.67],[337,396.87],[328,395.79],[320,395.12],
  [313,394.19],[304,393.39],[295,393.1],[290,394.1],[285,396.23],
  [281,398.22],[278.86,398.3,true]];
const ring=Array.from({length:24},(_,i)=>{
  const a=(i+1)*Math.PI/12;
  return [268.5+10.36*Math.cos(a),398.3+10.36*Math.sin(a)];
});
const back=p=>p.slice(0,-1).reverse();
checkWalk({start:[413.55,374.8,Math.PI],
  path:[...entrance,...spur,[348.96,395.87],spur.at(-1),...west,...ring,
    ...back(west),...spur.slice().reverse(),entrance.at(-1),...lake,
    ...back(lake),...entrance.slice().reverse(),[413.55,374.8]],
  min:418,max:420,limit:.05}).catch(e=>{console.error(e);process.exitCode=1});
