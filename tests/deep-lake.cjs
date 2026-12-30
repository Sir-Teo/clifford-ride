// The westernmost two cars in the long court leave by 5, including
// one that starts closer to 19. The other three use the eastern mouth.
const f=.2,r=-.59375;
const spaces=[
  [5,641.8,731.8,[[30,f,-1],[88,f,.5],[88,f,0]]],
  [5,648.7,733.8,[[28,f,-1],[88,f,.5],[64,f,-1]]],
  [19,659.7,747.7,[[68,f,.5],[88,f,0],[80,f,0],[28,f,1]]],
  [19,666,736.5,[[84,f,1],[56,f,.5],[88,f,-.5],[76,f,.5]]],
  [19,679.4,732.6,[[24,r,1],[80,f,-1],[56,f,1]]],
  [7,-167.3,-257.9,[[12,r,-.5],[64,f,-1],[56,f,1]]],
  [119,-192.793,53.791,[[60,f,.5],[38,f,0]]]
];
const check=require('./aisle-fixture.cjs')('lake court and avenue',
  spaces.map(([id,x,z,plan])=>[id,x,z,plan.flatMap(([n,gas,s])=>[[12,0,s],[n,gas,s],[10,0,s]])]));
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/644/734/0',[check],true,7);
