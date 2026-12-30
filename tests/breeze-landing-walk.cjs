const run=require('./drive-fixture.cjs');
const assert=require('node:assert/strict');
// Each photographed bay starts from a door on foot. Follow road 20
// after clearing the neighbouring cars, then stop and step out.
const bays=require('./aisle-fixture.cjs')('迎风阁 photo row',[354.3,351.4,348.5].map((z,i)=>
  [20,-1110.1,z,[[i?25:24,.2,0],[38,.2,-1],[17,.2,0],[10,0,0]]]));
run('survey/-1105.37/355.9/355/9/72/1.76',[async(p,q)=>{
  await p[q==='compact'?'tap':'click']('#bRideHere');
  const result=await p.evaluate(async()=>{
    const {tick,render,player:b,key,blocked,clearFoot,surf,R}=ride;
    const W=await import('./world.js');
    for(let i=0;i<15;i++)tick(.05);
    const start=[b.x,b.z,location.hash],stops=[],issues=[];
    let max=0,D=0,min=9;
    // The street plate stands at offset 12.86. Follow the middle
    // of the pavement, then use the openings between garden bollards.
    const {corner,gardenGates:[south,north]}=await import('./breeze-kerb.js');
    const gate=d=>[11.47,22,11.47].map(t=>corner(d+.81,t));
    const outward=[...gate(south),[-1105.37,334.6],[-1095.3,334.6],[-1087.3,335.5],[-1074.3,335]];
    const route=[...outward,...outward.slice(3,-1).reverse(),corner(54.87,11.47),
      corner(76.9,11.47),...gate(north),corner(54.87,11.47),[-1105.37,355.9]];
    for(const [X,Z] of route){
      key.w=key.shift=1;
      for(let i=0;i<260;i++){
        const {x,y,z}=b,d=Math.hypot(X-x,Z-z);
        if(d<.005)break;
        b.h=Math.atan2(X-x,z-Z);
        tick(Math.min(.05,d/5.4));
        D+=Math.hypot(b.x-x,b.z-z);max=Math.max(max,Math.abs(y-b.y));
        if(blocked(b.x,b.z)||!clearFoot(b.x,b.z,.3))issues.push([b.x,b.z]);
        if(b.x> -1094&&b.x< -1087)min=Math.min(min,surf(b.x,b.z)-W.ground(b.x,b.z));
      }
      key.w=key.shift=0;for(let j=0;j<8;j++)tick(.05);
      render();
      stops.push([b.x,b.z,Math.hypot(X-b.x,Z-b.z)]);
    }
    render();
    return {start,stops,issues,max,D,min,gl:R.getContext().getError()};
  });
  console.log(q,result);
  assert.ok(result.stops.every(([, ,d])=>d<.01));
  assert.deepEqual(result.issues,[]);
  assert.ok(result.max<.1&&result.min>.035&&result.D>250);
  assert.equal(result.gl,0);
},bays],true,3);
