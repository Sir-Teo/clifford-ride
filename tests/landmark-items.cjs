// Exercise the final spatial index. Testing a builder in isolation misses
// a list that was filled correctly and then replaced during scene assembly.
const assert=require('node:assert/strict');
const bays=[
  // Hospital forecourt, west return and south roundabout.
  [-398.88,-776.08],[-393.2,-776.08],[-390.36,-776.31],[-387.52,-776.1],[-384.68,-776.29],
  [-368.48,-776.08],[-365.64,-776.32],[-362.8,-776.08],[-359.96,-776.31],[-354.28,-776.29],
  [-461.34,-750.41],[-460.39,-753.26],[-458.41,-758.93],[-457.56,-761.8],
  [-379.53,-642.22],[-379.42,-650.74],[-381.41,-665.26],[-381.51,-668.31],[-381.47,-671.35],
  // C区 parallel row and 福华路.
  [435.77,92.76],[448.03,92.75],[460.24,92.73],[489.97,92.7],[502.59,92.69],
  [515.52,92.67],[545.08,92.64],[557.75,92.63],[570.43,92.61],
  [585.6,-858.6],[586.8,-823.47],[613.36,-820.4],[613.39,-815.3],[613.42,-809.7],
  [607.58,-957.96],[607.58,-952.43],[607.58,-946.99]
];
require('./drive-fixture.cjs')('survey/493.2/87/155/-17/76/3.4',[async(p,quality)=>{
  const result=await p.evaluate(async bays=>{
    const {thingH,access,clearFoot,blocked,surf,R,render,veh}=ride;
    const {inside,pts,D}=await import('./world.js'),ring=pts(D.estate[0]);
    for(const f of veh)f.x=null;
    function find(k,x,z){
      const hit=thingH.get(x,z,[]).filter(t=>t.k===k&&Math.hypot(t.x-x,t.z-z)<.02);
      if(hit.length!==1)throw Error('Expected one instance at '+[x,z]+', found '+hit.length);
      return hit[0];
    }
    // Hospital entrance, two residential streets, metro B and a streetlight.
    for(const point of [[1,-251.95,-732.35],[0,409.66,286.1],[0,851.094,-96.76],
        [1,797.965,-967.744],[3,588.701,-869.8]])find(...point);
    for(const [X,Z] of bays){
      const car=find(4,X,Z),{x,z,s}=car;
      if(!inside(ring,x,z))throw Error('Outside estate '+[x,z]);
      const ok=[1.6,-1.6,1.48,-1.48,1.8,-1.8,1.25,-1.25,0].some(u=>
        [0,-1,1,-1.6,1.6,-2.6,2.6,3.1,-3.1].some(v=>{
          const a=x+Math.cos(s)*u+Math.sin(s)*v,b=z-Math.sin(s)*u+Math.cos(s)*v;
          const player={x:a,z:b,h:Math.atan2(x-a,b-z),y:surf(a,b),dist:0};
          return clearFoot(a,b,.3)&&!blocked(a,b)&&access.nearby(player)?.parked===car;
        }));
      if(!ok)throw Error('No accessible approach '+[x,z]);
    }
    render();
    return R.getContext().getError();
  },bays);
  assert.equal(result,0);
  console.log(quality,bays.length,'accessible parked cars');
}]);
