// Take one continuous lap of the worn path. Look back at the kettle
// from each of the three narrow openings through the planted border.
const checkWalk=require('./check-walk.cjs');
const path=[],point=(i,r=19.53)=>[-314.5+r*Math.cos(i*Math.PI/48),-242.45+r*Math.sin(i*Math.PI/48)];
for(let i=1;i<=96;i++){
  path.push(point(i));
  if([3,43,71].includes(i))path.push([...point(i,15.84),true],point(i));
}
const start=[...point(0),0];
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:144,max:146})
  .catch(e=>{console.error(e);process.exitCode=1});
