// Leave via the eastern passage, return to the north gallery and walk
// the complete loop around the slides without switching characters.
const checkWalk=require('./check-walk.cjs');
const start=[362.45,-34.75,305*Math.PI/180];
const path=[[362.45,-13,true],[362.45,-52.24,true],[353.7,-52.24,true],
  [346.5,-52.24],[346.5,-35.1,true],[362.45,-35.1],start];
checkWalk({campus:'kindergarten',start,path,min:110.3,max:110.5,limit:.12})
  .catch(error=>{console.error(error);process.exitCode=1});
