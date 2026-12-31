// Loop around the 16座 marker, past both lamps and back along the lobby.
(async()=>{
  const {northPoint}=await import('../yihu-north-plan.js');
  const start=[...northPoint(178,1.91),0];
  const path=[[182.56,1.91],[185.78,1.91],[191.38,1.91],[193.4,1.91],[193.4,5.91],
    [191.38,5.91],[185.78,5.91],[182.56,5.91],[178,5.91],[178,1.91]]
    .map(([s,d],i)=>[...northPoint(s,d),[1,4,6,9].includes(i)]);
  await require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path,
    min:35.64,max:35.84,limit:.16});
})().catch(error=>{console.error(error);process.exitCode=1});
