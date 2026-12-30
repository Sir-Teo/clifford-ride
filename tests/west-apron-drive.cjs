// Audit the fitted parking rows on a local source server. This is a
// clearance test. tests/car-entry.cjs covers the live controls and AI.
const assert=require('node:assert/strict');
async function check(p,quality){
  assert.equal(await p.evaluate(()=>{ride.render();return ride.R.getContext().getError()}),0);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/west-booth-'+quality+'.jpg'});
  const result=await p.evaluate(()=>{
    const {driving:d,access,thingH,by,surf,blocked,clearFoot,veh}=ride;
    // Parked vehicles stay in place and moving traffic is paused. Reset
    // each original bay so a previous test cannot obstruct the next run.
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    const trips=[];
    for(const t of by[4].a){
      const {x,z,s}=t,hill=x===-1128.25&&z===21.5,corner=x===-630&&z===-137;
      if(!hill&&!corner&&!(z===-138.32&&x>=-808&&x<=-665))continue;
      const driver={dist:0};
      let door=false;
      for(const [a,b] of [[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[-1.45,1],[1.45,1]]){
        const X=x+Math.cos(s)*a+Math.sin(s)*b,Z=z-Math.sin(s)*a+Math.cos(s)*b;
        Object.assign(driver,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        if(clearFoot(X,Z,.3)&&!blocked(X,Z)&&access.nearby(driver)?.parked===t){door=true;break}
      }
      if(!door||!d.enter(driver,driver,0,null,true)||!t.taken)throw Error('No door at '+[x,z]);
      const car=d.car;
      function run(n,gas,steer=0,brake=false){
        for(let i=0;i<n;i++){
          d.move(driver,.05,{gas,steer,wet:0,brake},0);
          if(!brake&&car.brake)throw Error('Contact from '+[x,z]+' at '+[car.x,car.z,car.h]);
        }
      }
      if(hill){
        run(44,.2);run(39,.2,-1);run(47,.2,1);run(16,0,1,true);
      }else if(corner){
        run(33,-.5);run(43,-.5,-1);run(27,-.5);run(15,0,0,true);
      }else{
        // Turn out to the inner aisle, parallel to the bank windows.
        const forward=Math.cos(car.h)>0,dir=forward?1:-1;
        const lead=[-733,-699,-665].includes(x)?12:13;
        run(forward?lead:9,1);
        if(x===-733)run(1,0);
        run(15,0,0,true);run(10,0,dir,true);
        run(forward?41:65,forward?.17:-.3,dir);run(18,0,dir,true);run(12,0,0,true);
        // Follow the strip beside the piers, then turn south at the
        // gate deck. Reverse-facing cars back through the same turn.
        const angle=forward?Math.PI/2:Math.PI*1.5;
        for(let i=0;i<1600&&car.z< -129.8;i++){
          const target=car.x< -624.3?angle-(car.z+142.2)*.24:angle+Math.PI/2;
          const steer=Math.max(-1,Math.min(1,(target-car.h)*2.7*dir));
          run(1,Math.abs(car.v)>3?0:dir,steer);
        }
        run(14,0,0,true);
      }
      if(driver.on?.r.i!==20||driver.on.e> -1||car.v!==0)
        throw Error('Missed street from '+[x,z]+' at '+[car.x,car.z,car.h]);
      trips.push([x,z,car.x,car.z]);
      if(!d.exit(driver))throw Error('No exit from '+[x,z]);
      t.taken=false;ride.indexCar(thingH,t);
    }
    return trips;
  });
  assert.equal(result.length,15);
  console.log(quality,result.length,'departures onto 20');
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('survey/-1124.45/8.5/196/-4/72/1.76',[check]);
