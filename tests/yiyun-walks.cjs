// Run against a local source server. Calculate the map starts outside
// the browser so the live 3D world keeps its own terrain refinements.
const assert=require('node:assert/strict');
async function check(page,quality){
  const {restoreMap}=await import('../map-snapshot.js');
  const {ridePoint}=await import('../explore-position.js');
  const {catalogue}=await import('../explore-places.js');
  const {yiyunWalks}=await import('../yiyun-parking.js');
  const snapshot=structuredClone(require('../data/map.json')),walks=yiyunWalks();
  snapshot.walks=snapshot.walks.filter(r=>!r.yiyun).concat(walks);
  const map=restoreMap(snapshot);
  const towers=catalogue(map,snapshot.pins).all.filter(b=>b.type==='building'&&b.zh.startsWith('倚云居'));
  assert.equal(towers.length,6);
  const starts=towers.map(b=>{
    const {x,z,h,r}=ridePoint(map.mapRoads,b.x,b.z);
    assert.ok(r.yiyun,b.zh);
    return [b.zh,x,z,h];
  });
  const result=await page.evaluate(({starts,walks})=>{
    const {bike:b,key,tick,veh,R}=ride;
    veh.length=0;
    let shift=0,run=Infinity,dist=0,step=0,drift=0;
    for(const [name,x,z,h] of starts){
      ride.land(x,z,h);
      shift=Math.max(shift,Math.hypot(x-b.x,z-b.z));
      key.w=1;
      for(let j=0;j<30;j++)tick(.05);
      key.w=0;
      run=Math.min(run,(b.x-x)*Math.sin(h)-(b.z-z)*Math.cos(h));
      if(shift>.12||run<2)throw Error(name+' '+[shift,run]);
    }
    for(const {p} of walks){
      ride.land(...p[0],0);
      key.w=key.shift=1;
      for(const [x,z] of [...p.slice(1),...p.slice(0,-1).reverse()]){
        const X=b.x,Z=b.z,L=Math.hypot(x-X,z-Z);
        for(let i=0;;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01)break;
          if(i>250)throw Error('Blocked at '+[b.x,b.z]);
          const u=b.x,v=b.z,y=b.y;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.05,d/7.1));
          dist+=Math.hypot(u-b.x,v-b.z);
          step=Math.max(step,Math.abs(b.y-y));
          drift=Math.max(drift,Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/L);
        }
      }
      key.w=key.shift=0;
    }
    ride.render();
    return {shift,run,dist,step,drift,gl:R.getContext().getError()};
  },{starts,walks});
  console.log(quality,result);
  let length=0;
  for(const {p} of walks)for(const [i,[x,z]] of p.slice(1).entries())
    length+=Math.hypot(x-p[i][0],z-p[i][1]);
  assert.ok(Math.abs(result.dist-2*length)<.2&&result.step<.22&&result.drift<.15);
  assert.equal(result.gl,0);
}
require('./drive-fixture.cjs')('bike/-1103/509/0',[check],false);
