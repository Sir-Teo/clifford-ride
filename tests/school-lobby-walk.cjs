// Pass the two seats, check both sides of the display, return to the entrance.
const checkWalk=require('./check-walk.cjs');
const path=[[304.5,-329.25,true],[304.5,-331.68,true],[301.4,-331.68,true],
  [301.4,-335.5],[301.4,-331.68],[307.6,-331.68,true],[307.6,-335.5],
  [307.6,-331.68],[304.5,-331.68],[304.5,-313.6]];
checkWalk({campus:'international',start:[304.5,-313.6,0],path,min:63.7,max:63.9})
  .catch(error=>{console.error(error);process.exitCode=1});
