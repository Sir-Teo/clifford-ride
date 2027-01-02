// Source-server regression. Watch the rows actually selected at each band,
// including parking shadows and distant silhouettes outside the current view.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function check(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/-622.4/251.64/1.57';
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
      const body=(await response.text()).replace('window.ride={',
        'window.ride={bucket,layers,access,by,centre:()=>[bx,bz],force(){bx=Infinity},');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const result=await p.evaluate(()=>{
      const {layers,bucket,access,by,force,centre}=ride;
      const car=by[4].a.find(t=>t.x===-615.8&&t.z===253.3);
      const bands=layers.map(({o,instances})=>{
        const band={car:o.a[0].k===4,rows:[],resets:0}, {add,reset}=instances;
        instances.reset=()=>{band.rows.length=0;band.resets++;reset()};
        instances.add=i=>{band.rows.push(i);add(i)};
        return band;
      });
      const origin=car.x-10;
      const select=(x,mode='ride')=>{
        for(const b of bands)b.resets=0;
        bucket(x,car.z,mode,2);
        return bands.reduce((n,b)=>n+b.resets,0);
      };
      const rows=()=>JSON.stringify(bands.filter(b=>b.car).map(b=>b.rows));
      const present=()=>bands.filter((b,i)=>b.car&&b.rows.some(j=>layers[i].o.a[j]===car)).length;
      force();select(origin);
      const before=present(),spot={parked:car,k:car.parkModel};
      const spec=access.take(spot);
      const partial=select(car.x),after=present(),held=centre()[0]===origin;
      const same=select(car.x),packed=rows();
      // Cars recentre every 3 m. The other layers keep the old centre.
      force();const full=select(car.x),matches=packed===rows();
      // Leaving a vehicle and moving past the 14 m boundary in the same
      // tick must allow the full update, including trees and fixtures.
      access.leave({...car,h:Math.PI-car.s,...spot.support},spec,2.5);
      const crossing=select(car.x+15),near=select(car.x+19);
      ride.render();
      const saved=ride.S.children.some(o=>o.name==='Returned cars'&&o.visible&&o.count);
      return {before,after,held,partial,same,full,matches,crossing,near,saved,
        cars:bands.filter(b=>b.car).length,total:bands.length,gl:ride.R.getContext().getError()};
    });
    console.log(quality,result);
    assert.ok(result.before>=2&&result.after===0);
    assert.ok(result.matches&&result.held&&result.saved);
    assert.equal(result.partial,result.cars);
    assert.equal(result.same,0);
    assert.equal(result.near,result.cars);
    assert.equal(result.crossing,result.total);
    assert.equal(result.full,result.total);
    assert.equal(result.gl,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await check(false);await check(true)})().catch(e=>{console.error(e);process.exitCode=1});
