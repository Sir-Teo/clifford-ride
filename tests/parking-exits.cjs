// Check real steering and pedal inputs from the five formerly tight bays.
// Stage the pedestrian at each car, leaving previous cars on the street.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/-138.2/-168.1/2.7';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('window.ride={','window.ride={CARS,carProxy,by,surf,blocked,clearFoot,nearRoad,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const shops=side=>[[6,0,side,1],[21,1,side],[14,1,-side],[16,0,-side,1]];
    // Duration in 50 ms frames, throttle, right steer, brake.
    const cases=[
      [-137.5,-166.6,8,[[4,0,0],[24,-1,0],[16,-1,-1],[13,0,-1,1],[11,0,1],[33,1,1],[16,1,0],[22,0,0,1]]],
      [1253.8,327.5,241,[[4,0,0,1],[11,-1,0],[7,0,-1,1],[23,1,-1],[21,0,1],[10,0,0,1],[44,1,0],[20,0,0,1]]],
      [485.2,915.8,19,shops(-1)],[546.6,923.6,19,shops(1)],[553.4,923.4,19,shops(1)]
    ];
    for(const [x,z,road,steps] of cases){
      const result=await p.evaluate(({x,z,steps})=>{
        const {by,player,surf,blocked,clearFoot,driving,nearRoad,veh}=ride;
        for(const f of veh)f.x=null;
        const t=by[4].a.find(t=>Math.hypot(t.x-x,t.z-z)<.05);
        if(!t)throw Error('No car at '+[x,z]);
        const c=Math.cos(t.s),s=Math.sin(t.s);
        const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.5,1],[-1.5,1]].some(([u,v])=>{
          const X=t.x+c*u+s*v,Z=t.z-s*u+c*v;
          if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
          Object.assign(player,{x:X,z:Z,h:Math.atan2(t.x-X,Z-t.z),y:surf(X,Z),on:nearRoad(X,Z),dx:0,dz:0,v:0});
          return driving.nearby(player)?.parked===t;
        });
        if(!door||!driving.enter(player,player,0))throw Error('Failed to enter '+[x,z]);
        let hits=0;
        for(const [duration,gas,steer,brake] of steps)for(let i=0;i<duration;i++){
          driving.move(player,.05,{gas,steer,brake:!!brake,wet:0},0);
          if(!brake&&driving.car.brake)hits++;
        }
        const {x:X,z:Z,v,on}=player;
        ride.tick(.05);ride.render();
        return {X,Z,v,hits,road:on?.r.i,edge:on?.e,error:ride.R.getContext().getError()};
      },{x,z,steps});
      console.log(quality,x,result);
      assert.equal(result.road,road);
      assert(result.edge<0&&Math.hypot(result.X-x,result.Z-z)>9);
      assert.equal(result.v,0);
      assert.equal(result.hits,0);
      assert.equal(result.error,0);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/bay-'+quality+'-'+x+'.jpg'});
      assert(await p.evaluate(()=>ride.driving.exit(ride.player)));
    }
    // Compare the eight loaded bodies in isolation. Avoid counting
    // street furniture, unrelated parked cars or the shadow pass.
    const costs=await p.evaluate(async()=>{
      const {CARS,carProxy,quality}=ride,compact=quality==='compact';
      const {carAccess}=await import('./car-access.js');
      const {Scene,Color}=await import('./lib/three.module.min.js');
      const S=new Scene();
      const fleet=carAccess({S,CARS,compact,proxy:carProxy,near:compact?66:150,things:{put(){}},refresh(){}});
      for(let k=0;k<8;k++)fleet.leave({x:100+7*k,y:0,z:0,h:0,pitch:0,bank:0},{k,plate:k,color:new Color()},2.4);
      function measure(x,air=false){
        fleet.update(x,0,air);
        const rows=S.children.filter(m=>m.visible);
        let faces=0,plates=0;
        for(const {geometry:g,count} of rows){
          faces+=count*(g.index?.count??g.attributes.position.count)/3;
          if(g.attributes.kind)for(const j of g.index.array)if(g.attributes.kind.getX(j)===4)plates++;
        }
        return {draws:rows.length,faces,plates,uploads:rows.map(m=>m.instanceMatrix.version)};
      }
      return {near:measure(125),far:measure(compact?0:-100),air:measure(125,true)};
    });
    console.log(quality,costs);
    assert.equal(costs.near.plates,8*12);
    assert.equal(costs.near.draws,8);
    assert.deepEqual(costs.far,{draws:1,faces:320,plates:0,uploads:[1]});
    assert.deepEqual(costs.air,costs.far);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await audit(false);await audit(true)})().catch(e=>{console.error(e);process.exitCode=1});
