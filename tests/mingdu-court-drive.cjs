// Private drive behind 祈福名都. The first manoeuvres vary by bay and
// vehicle. Negative ticks mean reverse. Axle offsets are from playerModel.
const assert=require('node:assert/strict');
const {driveStep}=require('../player-drive.js');
const {mingduCars}=require('../mingdu-court.js');
const bays=[
  [-655.602,-317.715,1.3171842,[[-48,1],[-116,-.5],[14,1],[-20,-1],[16,1],[-28,-1],[-6,1]]],
  [-653.356,-319.673,1.2832157,[[-54,1],[-80,-1],[18,1],[-14,-1],[22,1]]],
  [-651.109,-321.631,1.2691192,[[-50,1],[-86,-1],[36,1],[-16,0]]],
  [-648.863,-323.589,1.4107564,[[54,-.5],[46,.5]]],
  [-644.371,-327.506,1.4539093,[[-60,1],[70,-.25]]],
  [-642.124,-329.464,1.2795953,[[-56,-1],[62,.25]]],
  [-639.878,-331.422,1.4107564,[[74,.25],[20,-1]]],
  [-637.632,-333.381,1.3171842,[[-66,-1],[54,.25]]],
  [-633.139,-337.297,1.2691192,[[-54,-1],[-82,1],[18,-1],[-20,1],[20,-1]]],
  [-630.893,-339.255,1.4107564,[[84,.5],[48,-1]]],
  [-628.647,-341.214,1.3093761,[[-36,-1],[-100,0],[16,1],[-22,-1],[30,.25]]],
  [-635.386,-335.339,1.2832157,[[-48,-1],[-80,1],[16,-1],[-16,1],[22,-1]]]
];
// Follow the same paved bends for each car, then use the open half of
// the gate and turn west on 晋福路. Plan inputs with a kinematic preview.
// The browser fixture replays every tick with all static collisions on.
const way=[[-633,-317],[-616,-302],[-603,-290],[-595,-279],[-590,-267],[-582,-257],
  [-566,-244],[-566,-205],[-573,-197],[-607.3,-197],[-607.3,-130.6],[-634,-130.6]];
function route([x,z,rear,moves]){
  const bay=mingduCars().find(t=>Math.hypot(t.x-x,t.z-z)<.01);
  assert.ok(bay,'Missing bay '+[x,z]);
  const c={x:bay.x,z:bay.z,h:Math.PI-bay.s,v:0,steer:0};
  const stages=[];
  function send(n,gas,steer){
    stages.push([n,gas,steer]);
    for(let i=0;i<n;i++)driveStep(c,.05,{gas,steer,brake:!gas,wet:0},()=>true,rear);
  }
  for(const [ticks,steer] of moves){
    send(12,0,steer);
    send(Math.abs(ticks),ticks>0?.2:-.59375,steer);
    send(12,0,steer);
  }
  // Aim a little over one turn radius ahead of the rear axle.
  const look=5.65;
  let segment=0;
  for(let i=0;i<300;i++){
    const sn=Math.sin(c.h),cs=Math.cos(c.h),X=c.x-rear*sn,Z=c.z+rear*cs;
    if(segment===way.length-2&&c.x< -620)break;
    let next=way[segment+1];
    if(Math.hypot(next[0]-X,next[1]-Z)<look&&segment+2<way.length)next=way[++segment+1];
    const [a,b]=way[segment],u=next[0]-a,v=next[1]-b,len=Math.hypot(u,v);
    const t=Math.min(1,((X-a)*u+(Z-b)*v+look*len)/(len*len));
    const dx=a+u*t-X,dz=b+v*t-Z;
    const steer=2*(dx*cs+dz*sn)/(.225*(dx*dx+dz*dz));
    send(6,.2,Math.max(-1,Math.min(1,+steer.toFixed(3))));
  }
  send(12,0,0);
  assert.ok(Math.hypot(c.x+621,c.z+130)<2);
  return [20,x,z,stages];
}
const check=require('./aisle-fixture.cjs')('Mingdu court',bays.map(route));
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-639/-325/0',[check],true,bays.length);
