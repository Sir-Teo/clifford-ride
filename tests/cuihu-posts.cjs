// Approach both portable posts at 翠湖二十三路 through the open gate.
const walk=require('./check-walk.cjs');
const start=[244.88,258.24,Math.PI/2];
const path=[[245.76,258.24,true],[248.56,258.24,true],[253,258.24],[255,259.45,true],
  [253,260.48],[248.56,260.48,true],[245.76,260.48,true],[244.88,260.48],start.slice(0,2)];
walk({start,bookmark:'bike/'+start.join('/'),path,min:21,max:26,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
