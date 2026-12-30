const run=require('./drive-fixture.cjs');
const assert=require('node:assert/strict');
run('survey/-964.6/244.4/13/-14/72/1.83',[async(p,q)=>{
  await p[q==='compact'?'tap':'click']('#bRideHere');
  const result=await p.evaluate(async()=>{
    const {tick,render,player:b,key,blocked,clearFoot,surf,R}=ride;
    const W=await import('./world.js');
    for(let i=0;i<15;i++)tick(.05);
    const start=[b.x,b.z,location.hash],stops=[],issues=[];
    let max=0,D=0,min=9;
    for(const [X,Z] of [[-964.6,229.4],[-964.6,242.2],[-953.8,242.2],[-953.8,251.7],[-964.6,244.4]]){
      key.w=key.shift=1;
      for(let i=0;i<100;i++){
        const {x,y,z}=b,d=Math.hypot(X-x,Z-z);
        if(d<.005)break;
        b.h=Math.atan2(X-x,z-Z);
        tick(Math.min(.05,d/5.4));
        D+=Math.hypot(b.x-x,b.z-z);max=Math.max(max,Math.abs(y-b.y));
        if(blocked(b.x,b.z)||!clearFoot(b.x,b.z,.3))issues.push([b.x,b.z]);
        if(b.z>236.4&&b.z<241)min=Math.min(min,surf(b.x,b.z)-W.ground(b.x,b.z));
      }
      key.w=key.shift=0;for(let j=0;j<8;j++)tick(.05);
      stops.push([b.x,b.z,Math.hypot(X-b.x,Z-b.z)]);
    }
    render();
    return {start,stops,issues,max,D,min,gl:R.getContext().getError()};
  });
  console.log(q,result);
  assert.ok(result.stops.every(([, ,d])=>d<.01));
  assert.deepEqual(result.issues,[]);
  assert.ok(result.max<.08&&result.min>.104&&result.D>61);
  assert.equal(result.gl,0);
}],true)
