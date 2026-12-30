// Leave both hillside rows via the drive, then turn onto the loop.
// Each [signed ticks, lock] is a pull or reverse with a full stop.
const assert=require('node:assert/strict');
const pull=[[22,0],[44,-1]],turn=[[46,1],[-16,-1],[22,1]];
const rows=[
  [-1103.4,648.4,pull],
  [-1106.3,648.4,pull],[-1112.1,648.4,pull],
  [-1115,648.4,pull],[-1117.9,648.4,pull],
  [-623.416,870.25,[[-52,1],[22,-1],[-12,1]]],
  [-623.436,876.65,turn],[-623.478,883.32,[[45,1],[-20,-1],[19,1]]],
  [-623.504,896.4,[[46,-.5],[24,1]]],[-623.489,903.28,turn]
];
async function check(p,quality){
  const report=await p.evaluate(async rows=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {yiyunPoint:point,driveCentre,yiyunDrive}=await import('./yiyun-parking.js');
    const {xiaofengDrive}=await import('./xiaofeng-site.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,R}=ride;
    const trips=[],{leave,nearby}=access;
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    access.nearby=p=>nearby(p);
    for(const [X,Z,plan] of rows){
      const t=by[4].a.find(t=>Math.hypot(t.x-X,t.z-Z)<.01);
      const {x,z,s}=t,player={dist:0},south=z>800;
      const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1]].some(([u,v])=>{
        const a=x+Math.cos(s)*u+Math.sin(s)*v,b=z-Math.sin(s)*u+Math.cos(s)*v;
        if(!clearFoot(a,b,.3)||blocked(a,b))return false;
        Object.assign(player,{x:a,z:b,h:Math.atan2(x-a,b-z),y:surf(a,b)});
        return nearby(player)?.parked===t;
      });
      if(!door||!access.available(player)||!driving.enter(player,player,0)||!t.taken)throw Error('Door '+[x,z]);
      const c=driving.car;
      function run(n,gas,steer){
        for(let i=0;i<n;i++){
          const v=Math.abs(c.v);
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas?c.brake:v>.551&&!c.v)throw Error('Contact '+[x,z,c.x,c.z,c.h,steer]);
        }
      }
      for(const [n,s] of plan){
        run(12,0,s);run(Math.abs(n),n>0?.2:-.59375,s);run(10,0,s);
      }
      const line=south?[[-628,848.06],[-609,848.8]]:
        [[-1092,653.66],...[-50,-44,-38,-32,-26,-16,0].map(t=>point(driveCentre(t),t)),point(594,0)];
      const path=[];
      for(const [j,[a,b]] of line.entries()){
        const [u,v]=line[j-1]??[c.x,c.z];
        const count=Math.ceil(Math.hypot(u-a,v-b)*3);
        for(let k=1;k<=count;k++)path.push([u+(a-u)*k/count,v+(b-v)*k/count]);
      }
      const rear=playerModel.axles.rear;
      const inside=south?xiaofengDrive:yiyunDrive;
      // Aim the rear axle at a point ahead on the centre of the drive.
      // The steering rack and collision checks are the normal game ones.
      let i=0;
      for(let n=0;n<650;n++){
        const sn=Math.sin(c.h),cs=Math.cos(c.h),a=c.x-rear*sn,b=c.z+rear*cs;
        while(i<path.length-1&&Math.hypot(path[i][0]-a,path[i][1]-b)<5)i++;
        if(i===path.length-1&&Math.hypot(path[i][0]-a,path[i][1]-b)<7)break;
        const dx=path[i][0]-a,dz=path[i][1]-b;
        run(1,.2,2*(cs*dx+sn*dz)/(.225*(dx*dx+dz*dz)));
        if(!inside(c.x,c.z)&&!(player.on?.e<=.24))throw Error('Verge '+[x,z,c.x,c.z]);
      }
      run(12,0,0);
      const end=player.on,h=playerModel.halfLength-.91,d=Math.hypot(c.x-x,c.z-z);
      if(c.v||d<18||end?.r.i!==20||end.e> -1.15||Math.abs(Math.sin(c.h+Math.atan2(end.tx,end.tz)))>=.25||
        [-h,h].some(l=>!(nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)))
        throw Error('Alignment '+[x,z,c.x,c.z,d]);
      if(!driving.exit(player))throw Error('Exit '+[x,z]);
      trips.push(+d.toFixed(2));
      t.taken=false;ride.indexCar(thingH,t);
    }
    Object.assign(access,{leave,nearby});
    ride.render();
    return {trips,quality:ride.quality,gl:R.getContext().getError()};
  },rows);
  assert.equal(report.quality,quality);
  assert.equal(report.gl,0);
  assert.equal(report.trips.length,rows.length);
  console.log(quality,'hillside departures',report.trips);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-627/890/0',[check],true,10);
