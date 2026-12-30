// Join the two local driving reports by starting position, never by road.
// A bay facing an aisle often leaves via a different street.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
function review(dir,outer=false){
  const read=file=>JSON.parse(fs.readFileSync(join(dir,file),'utf8'));
  const result={},pending=new Map();
  const id=(x,z)=>{
    assert(Number.isFinite(x)&&Number.isFinite(z),'Invalid start');
    // Browser trigonometry can differ in the last bit of a generated bay.
    return Math.round(x*1e6)+','+Math.round(z*1e6);
  };
  const inside=!outer;
  for(const [i,quality] of ['full','compact'].entries()){
    const {quality:profile,inspected,rows,missed}=read('exits'+i+'.json');
    assert.equal(profile,quality);
    assert.equal(inspected,rows.length+missed.length);
    assert(rows.every(r=>r.inside===inside&&r.aligned)&&missed.every(r=>r.inside===inside),
      'Use matching BAY_OUTSIDE settings for both angled-bay surveys and the review');
    const routes=read(quality+'-checked.json');
    const driven=new Set(routes.map(([x,z])=>id(x,z)));
    assert.equal(driven.size,routes.length,'Repeated district start');
    let extra=0;
    for(const {x,z,road} of missed){
      const key=id(x,z);
      if(driven.has(key)){extra++;continue}
      if(!pending.has(key))pending.set(key,{road,x,z,profiles:[]});
      pending.get(key).profiles.push(quality);
    }
    result[quality]={inspected,automatic:rows.length,districtOnly:extra,remaining:missed.length-extra};
  }
  result.pending=[...pending.values()].sort((a,b)=>a.road-b.road||a.x-b.x||a.z-b.z);
  return result;
}
if(require.main===module)console.log(JSON.stringify(review(process.argv[2]||'.',!!process.env.BAY_OUTSIDE),null,2));
module.exports=review;
