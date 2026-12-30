const check=require('./check-walk.cjs');
(async()=>{
  for(const [x,z,tx,tz] of [[-534,425.1,-505.21,425.1],[-497.25,424.387,-503.44,424.387]]){
    const start=x< -504?[x,z+.82,Math.PI/2]:[-493.884,424.38,3.1388],path=[];
    for(const d of [0,.62,-.62]){
      path.push([x,z+d],[tx,tz+d,true],[x,z+d]);
    }
    path.push([x,z]);
    const len=6*Math.abs(tx-x)+2.48+Math.hypot(start[0]-x,start[1]-z);
    await check({start,path,min:len-.2,max:len+.2});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
