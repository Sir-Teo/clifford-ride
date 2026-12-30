// Leave the dry bank opposite the four lamps, pass between the towers
// to 437, then walk back along the same route. Never cross the podium.
const assert=require('node:assert/strict');
const start=[785.4,-791,-1.73];
async function check(p,quality){
  if(quality==='compact')await p.tap('#bRideHere');
  else await p.click('#bRideHere');
  assert.equal(new URL(p.url()).hash,'#bike/785.400/-791.000/-1.73000');
  const result=await p.evaluate(async start=>{
    const {key,player:b,cam,R,render,tick,clearFoot,blocked,nearRoad}=ride;
    const W=await import('./world.js');
    const {canal,channelDeck,gardenDeck}=await import('./club-water.js');
    const {Vector3}=await import('./lib/three.module.min.js');
    const [x,z,h]=start;
    ride.setTime(2);
    for(let i=0;i<80;i++)tick(.05);
    render();
    if(ride.mode!=='ride'||Math.hypot(b.x-x,b.z-z)>.01||Math.abs(b.h-h)>.001||
      !clearFoot(x,z,2.4)||blocked(x,z)||W.inWater(x,z))throw Error('Unsafe canal start');
    for(const j of [69,72]){
      const [a,c]=canal[j];
      for(const d of [-.31,.75]){
        const v=new Vector3(a-.45,d>0?36.07:36.4,c+d).project(cam);
        if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)throw Error('Globe outside view');
      }
    }
    const path=[[807,-791],[808,-790],[810,-790],[811,-789],[813,-789],[814,-788],
      [816,-788],[817,-787],[827,-787],[845,-769],[845,-768],[846,-767]];
    let distance=0,step=0,kerb;
    function walk(X,Z){
      key.w=key.shift=1;
      for(let i=0;i<180;i++){
        const d=Math.hypot(X-b.x,Z-b.z);
        if(d<.005){
          key.w=key.shift=0;
          for(let j=0;j<8;j++)tick(.05);
          return;
        }
        const {x,y,z}=b;
        b.h=Math.atan2(X-x,z-Z);
        tick(Math.min(.05,d/5.4));
        if(blocked(b.x,b.z)||W.inWater(b.x,b.z)||[channelDeck,gardenDeck].some(p=>W.inside(p,b.x,b.z)))
          throw Error('Left dry ground '+[b.x,b.z]);
        if(Math.abs(y-b.y)>step){step=Math.abs(y-b.y);kerb=[b.x,b.z]}
        distance+=Math.hypot(x-b.x,z-b.z);
      }
      throw Error('Stopped at '+[b.x,b.z]+' heading to '+[X,Z]);
    }
    for(const pos of path)walk(...pos);
    render();
    const road=nearRoad(b.x,b.z);
    for(const pos of path.slice(0,-1).reverse())walk(...pos);
    walk(x,z);render();
    return {road:road?.r.i,edge:road?.e,distance,step,kerb,gl:R.getContext().getError()};
  },start);
  console.log(quality,'canal walk',result);
  assert.equal(result.road,437);
  assert.ok(result.edge< -1&&result.distance>140&&result.distance<150&&result.step<.19);
  assert.equal(result.gl,0);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('survey/773/-791/264/-7/67/6.65',[check],true);
