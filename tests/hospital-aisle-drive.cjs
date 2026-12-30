// Check the two rows of deep hospital bays through the north aisle to 601.
// tests/hospital-departure.cjs covers the longer route to the main road.
const assert=require('node:assert/strict');
async function check(p,quality){
  assert.equal(await p.evaluate(()=>{ride.render();return ride.R.getContext().getError()}),0);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/north-aisle-'+quality+'.jpg'});
  const result=await p.evaluate(()=>{
    const {driving:d,access,thingH,by,surf,blocked,clearFoot,veh}=ride;
    // Parked vehicles stay in place and moving traffic is paused. Reset
    // each original bay so a previous test cannot obstruct the next run.
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    const trips=[];
    for(const t of by[4].a){
      const {x,z,s}=t;
      // The two six-space rows sit 5.69 m south of the sloping aisle.
      if(x< -420||x> -383||Math.abs(z+811.8+(x+381.2)*.248-5.86)>.2)continue;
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
          const v=Math.abs(car.v);
          d.move(driver,.05,{gas,steer,wet:0,brake},0);
          if(brake?v>.551&&!car.v:car.brake)throw Error('Contact from '+[x,z]+' at '+[car.x,car.z,car.h]);
        }
      }
      run(20,.16);
      if(x< -410){
        // Reverse into the gap before the four cars on the far side.
        run(20,.16,1);run(12,0,-1,true);
        run(15,-.475,-1);run(12,0,1,true);
      }else{
        run(46,.16,1);run(14,.16);
      }
      for(let j=0;j<260&&car.x< -377.5;j++){
        const dz=car.z-(-811.8-(car.x+381.2)*.248);
        const steer=Math.max(-1,Math.min(1,2.2*Math.sin(1.328-dz*.23-car.h)));
        run(1,.2,steer);
      }
      run(14,0,0,true);
      if(driver.on?.r.i!==601||driver.on.e> -1||car.x< -377.5||car.v!==0||Math.cos(car.h-1.328)<.97)
        throw Error('Missed street from '+[x,z]+' at '+[car.x,car.z,car.h]);
      trips.push([x,z,car.x,car.z]);
      if(!d.exit(driver))throw Error('No exit from '+[x,z]);
      t.taken=false;ride.indexCar(thingH,t);
    }
    return trips;
  });
  assert.equal(result.length,12);
  console.log(quality,result.length,'departures onto 601');
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('survey/-425.3/-800.5/255/-25/68/3.5',[check]);
