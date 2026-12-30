// Cross the empty central bay from the south path, walk around the
// inner apron at 447, then retrace the approach on foot.
const walk=require('./check-walk.cjs');
const start=[-247.4,511.15,0];
const approach=[start.slice(0,2),[-247.4,507.58],[-247.4,502.6],[-247.4,498.6,true]];
const path=approach.slice(1);
for(let i=0;i<=40;i++){
  const a=i*Math.PI/20;
  path.push([-247.4+10.15*Math.sin(a),483.8+10.15*Math.cos(a),i%10===0]);
}
path.push(...approach.reverse());
walk({start,bookmark:'bike/'+start.join('/'),path,min:97,max:99,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
