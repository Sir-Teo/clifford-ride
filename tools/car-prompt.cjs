// Compare the label with a real door lookup at the same position. Probe
// beside every model including elevated cars, without steering or tapping.
const assert=require('node:assert/strict');
async function check(p,quality){
  const result=await p.evaluate(()=>{
    const {access,by,driving,player,surf,R}=ride;
    const spots=by[4].a.map(t=>{
      const x=t.x-1.6*Math.cos(t.s),z=t.z+1.6*Math.sin(t.s);
      return {x,z,y:surf(x,z),h:t.s+1};
    });
    const prompt=a=>access.available(a,driving.car);
    const select=a=>!!driving.nearby(a);
    for(const a of spots)if(select(a)!==prompt(a))throw Error('Prompt mismatch '+[a.x,a.z]);
    const compare=moving=>{
      const samples=[[],[]],calls=100000;
      for(let pass=0;pass<9;pass++){
        let count;
        for(const i of pass%2?[0,1]:[1,0]){
          const query=i?prompt:select;
          let hits=0;
          const start=performance.now();
          for(let k=0;k<calls;k++)if(query(moving?spots[k%spots.length]:player))hits++;
          const elapsed=performance.now()-start;
          if(count!=null&&count!==hits)throw Error('Prompt changed');
          count=hits;
          if(pass>=2)samples[i].push(elapsed);
        }
      }
      return samples.map(times=>+times.sort((a,b)=>a-b)[3].toFixed(2));
    };
    return {models:spots.length,selected:select(player),standing:compare(false),
      moving:compare(true),error:R.getContext().getError()};
  });
  assert(result.models>0&&result.selected);
  assert.equal(result.error,0);
  console.log(quality,'ms per 100k [rank, prompt]',result);
}
require('../tests/drive-fixture.cjs')('bike/-188.24/53.38/-0.977',[check]);
