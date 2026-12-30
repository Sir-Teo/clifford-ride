// Join the two local driving reports by exact start, never by road.
// A bay facing an aisle often leaves via a different street.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
function review(dir){
  const read=file=>JSON.parse(fs.readFileSync(join(dir,file),'utf8'));
  const result={},pending=new Map();
  const id=(x,z)=>{
    assert(Number.isFinite(x)&&Number.isFinite(z),'Invalid start');
    return x+','+z;
  };
  for(const [i,quality] of ['full','compact'].entries()){
    const {quality:profile,inspected,rows,missed}=read('exits'+i+'.json');
    assert.equal(profile,quality);
    assert.equal(inspected,rows.length+missed.length);
    assert(rows.every(r=>r.inside&&r.aligned)&&missed.every(r=>r.inside),'Run the estate angled-bay survey');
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
if(require.main===module)console.log(JSON.stringify(review(process.argv[2]||'.'),null,2));
module.exports=review;
