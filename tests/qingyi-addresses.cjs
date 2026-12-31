// Serve the sources and regenerate data/map.json before running.
// Each map address must reach its own passage in the live 3D game.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function check(){
  const {restoreMap}=await import('../map-snapshot.js');
  const {catalogue,districtNames}=await import('../explore-places.js');
  const {ridePoint}=await import('../explore-position.js');
  const snapshot=require('../data/map.json');
  const map=restoreMap(snapshot),district=districtNames(map.D.zones);
  const all=catalogue(map,snapshot.pins).all;
  const homes=all.filter(b=>
    b.type==='building'&&district(b.x,b.z)==='青怡居');
  assert.equal(homes.length,166);
  const garden=all.filter(b=>b.approach);
  assert.equal(garden.length,160);
  const towers=all.filter(b=>b.type==='building'&&b.en.includes(' · Tower '));
  assert.equal(towers.length,95);
  const starts=[...homes,...garden,...towers].map(b=>{
    const [u,v]=b.approach||[b.x,b.z];
    const {x,z,h,r}=ridePoint(map.mapRoads,u,v,b.entrance,b.turnAround);
    // The narrow-lane helper moves a rider laterally away from parked cars.
    // The courtyard walks and individual garden passages use exact landings.
    const exact=!towers.includes(b)||r.foot;
    return [b.zh,x,z,h,exact];
  });
  const root=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  const mobile=!!process.env.WEBKIT;
  const browser=mobile?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    for(const quality of mobile?['compact']:['compact','full']){
      const page=await browser.newPage({reducedMotion:'reduce',...(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{})});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{
        const frame=requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='frame'?0:frame(f);
      });
      root.searchParams.set('quality',quality);
      root.hash='bike/'+starts[0].slice(1).join('/');
      await page.goto(root.href);
      await page.waitForFunction(()=>window.ride&&!document.getElementById('load'),null,{timeout:90000});
      const result=await page.evaluate(starts=>{
        const {bike,key,tick,veh,R}=ride;
        // Isolate parked vehicles and fixed garden geometry. The separate
        // approach test exercises intersections with moving traffic.
        veh.length=0;
        const failures=[];
        let maxShift=0,minRun=Infinity;
        for(const [address,x,z,h,exact] of starts){
          ride.land(x,z,h);
          const shift=Math.hypot(bike.x-x,bike.z-z);
          const a=bike.x,b=bike.z;
          key.w=1;
          for(let i=0;i<30;i++)tick(.05);
          key.w=0;
          const run=(bike.x-a)*Math.sin(h)-(bike.z-b)*Math.cos(h);
          if(!(shift<(exact?.12:1.1)&&run>2&&Number.isFinite(bike.y)))failures.push([address,shift,run]);
          maxShift=Math.max(shift,maxShift);
          minRun=Math.min(run,minRun);
        }
        ride.render();
        return {quality:ride.quality,gl:R.getContext().getError(),failures,maxShift,minRun};
      },starts);
      console.log(quality,starts.length,'starts',result.maxShift,'m max correction',result.minRun,'m shortest ride');
      assert.equal(result.quality,quality);
      assert.equal(result.gl,0);
      assert.deepEqual(errors,[]);
      assert.deepEqual(result.failures,[]);
      await page.close();
    }
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
