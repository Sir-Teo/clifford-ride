const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {courtWalk}=await import('../court-walk.js');
  const {cquWalk}=await import('../funing-walk.js');
  const {academyWalk}=await import('../academy-footway.js');
  const {zebraCrossings}=await import('../tactile.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    for(let d=a+dir;dir*(b-d)>0;d+=dir)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      const [x,z,u,v]=W.at(r,d);
      const w=side*(i===9?cquWalk(i,Math.max(12,d),side):i===192?academyWalk(d,side):courtWalk(i,d,side)).offset;
      path.push([x-v*w,z+u*w,d===b]);
    }
  }
  // Take the existing 学院路 zebra between the west and east blocks.
  const zebra=zebraCrossings(W.roads).get(W.roads[192]).at(-1);
  leg(192,910,897.632,1);
  leg(651,6.049,94.501,1);
  leg(682,2.15,47.86,1);
  leg(675,253.405,165.042,-1);
  leg(192,851.752,805.652,1);
  leg(679,90.961,2.601,-1);
  leg(682,93.951,135.751,1);
  leg(680,253.402,165.042,1);
  leg(192,763.952,726.452,1);
  leg(676,165.041,253.401,-1);
  leg(682,173.151,2.15,1);
  leg(651,94.501,6.049,1);
  leg(192,897.632,zebra,1);
  leg(192,zebra,726.452,-1);
  leg(676,152.961,2.601,-1);
  leg(681,2.15,39.65,1);
  leg(680,2.599,152.959,1);
  leg(192,763.952,805.652,-1);
  leg(679,103.04,253.4,-1);
  leg(681,81.45,123.25,1);
  leg(675,2.6,152.961,1);
  leg(192,847.452,890.112,-1);
  leg(677,6.046,86.748,1);
  leg(674,2.602,30.552,1);
  leg(678,86.652,6.035,-1);
  leg(192,918.062,890.112,-1);
  leg(677,6.046,91.048,1);
  leg(674,2.598,30.548,-1);
  // Stay beside the bays on 福荫路 to the southern zebra.
  const south=zebraCrossings(W.roads).get(W.roads[9])[0];
  leg(678,90.952,172.8,-1);
  leg(9,42.15,south,-1);
  leg(9,south,42.15,1);
  leg(678,183.6,308.396,-1);
  leg(673,32.656,55,-1);
  leg(673,55,6,-1);
  leg(673,6,28.347,-1);
  leg(678,308.399,186,1);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:3110,max:3220,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
