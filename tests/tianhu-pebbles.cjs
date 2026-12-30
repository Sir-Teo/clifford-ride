const checkWalk=require('./check-walk.cjs');
const start=[1321.2152564990827,86.70176027776739,-3.130255270888916];
const path=[[1324,83.3],[1327.95,83.35,true],[1329.98,83.4],[1332.78,82.36,true],
  [1334.08,81.63],[1336.36,79.82,true]];
checkWalk({start,path,min:17.7,max:17.9}).catch(e=>{console.error(e);process.exitCode=1});
