// Check the real journal and both seeded street layouts in one world.
const assert=require('node:assert/strict');
async function check(page,quality){
  const stats=await page.evaluate(async()=>{
    const {finds,clearFoot,blocked,render,R}=ride;
    const {qiNorthLift}=await import('./qingyi-north.js');
    const {eastArmLift}=await import('./qingyi-east.js');
    const {discoveryIndex}=await import('./discovery-roads.js');
    const {inside,roads,at}=await import('./world.js');
    const {list}=finds,props=list.filter(f=>f.home),get=discoveryIndex(list);
    const overlap=props.filter(f=>blocked(f.x,f.z)||!clearFoot(f.x,f.z,.38)||qiNorthLift(f.x,f.z)||eastArmLift(f.x,f.z)).map(f=>f.id);
    let total=0,visits=0,peak=0;
    function sample(x,z){
      const near=get(x,z);
      total+=near.length;visits++;peak=Math.max(peak,near.length);
      const hits=f=>f.t<2&&(f.o&&inside(f.o,x,z)||f.R&&Math.hypot(f.x-x,f.z-z)<f.R);
      const all=list.filter(hits),matches=near.filter(hits);
      if(all.length!==matches.length||all.some((f,i)=>matches[i]!==f))throw Error('Discovery order at '+[x,z]);
      for(const f of props)if((f.x-x)**2+(f.z-z)**2<8100&&!near.includes(f))throw Error('Missing '+f.id);
    }
    for(const road of roads)for(let d=0;d<road.len;d+=20){
      const [x,z]=at(road,d);
      sample(x,z);
    }
    // Jump between distant cells and then leave the street view.
    for(const f of props){
      const {x,z}=f;
      sample(x,z);
      finds.update(0,{x,z,v:0},true,0);
      if(!f.m.visible||props.some(p=>p.m.visible&&(p.x-x)**2+(p.z-z)**2>=8100))
        throw Error('Visibility at '+f.id);
    }
    finds.update(0,{x:0,z:0,v:0},false,0);
    if(props.some(p=>p.m.visible))throw Error('Scene left visible');
    render();
    return {scenes:props.length,overlap,visits,peak,mean:total/visits,list:list.length,gl:R.getContext().getError()};
  });
  console.log(quality,stats);
  assert.deepEqual(stats.overlap,[]);
  assert.ok(stats.scenes>=157&&stats.visits>3000&&stats.mean<stats.list/4);
  assert.equal(stats.gl,0);
}
require('./drive-fixture.cjs')('bike/-501/-180/0',[check]);
