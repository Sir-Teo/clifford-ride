// Check the air-view landing as well as direct #bike links. The generic
// lane search used to move a garden start to the next numbered street.
const assert=require('node:assert/strict');
const routes=require('../data/map.json').walks.filter(r=>r.villa||r.garden);
require('./drive-fixture.cjs')('bike/692.118/-65.048/0',[async(page,quality)=>{
  const result=await page.evaluate(lines=>{
    const {player,land,tick,render,R}=ride;
    let count=0,max=0;
    for(const {p,villa,garden} of lines){
      for(let i=1;i<p.length;i++){
        const [a,b]=p[i-1],[c,d]=p[i],h=Math.atan2(c-a,b-d);
        for(const t of [.15,.5,.85]){
          const x=a+t*(c-a),z=b+t*(d-b);
          land(x,z,h);
          const error=Math.hypot(player.x-x,player.z-z);
          if(error>.01)throw Error('Shift at '+[villa||garden,x,z,error]);
          max=Math.max(max,error);
          count++;
        }
      }
      for(let i=0;i<4;i++)tick(.05);
      render();
      if(R.getContext().getError())throw Error('WebGL error in '+(villa||garden));
    }
    return {count,max};
  },routes);
  assert.equal(result.count,3*routes.reduce((n,r)=>n+r.p.length-1,0));
  assert.ok(result.max<.01);
  console.log(quality,result);
}]);
