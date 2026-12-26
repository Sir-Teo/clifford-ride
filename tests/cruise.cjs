// Run with Playwright and the local game server. Step the live bike physics
// directly, leaving graphics, elapsed wall time and frame rate out of this test.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function test(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  try{
    const page=await browser.newPage({
      viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'
    });
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>{
      const gl=WebGL2RenderingContext.prototype;
      for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
        gl[name]=()=>{};
      }
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    await page.goto(process.env.RIDE_URL || 'http://127.0.0.1:8791/');
    await page.waitForFunction(()=>window.ride && !document.getElementById('load'),null,{timeout:180000});
    // Start on each problem segment, past the last random choice of road.
    const routes=[
      {name:'Wonderland',road:615,x:730.7,z:-720.5,h:0,end:[730.6,-745.2]},
      {name:'Kangyi west',road:495,x:-412,z:442.1,h:-Math.PI/2,end:[-454.3,442.3]},
      {name:'Kangyi Sixth Street',road:496,x:-412,z:482,h:-Math.PI/2,end:[-454,482.2]},
      {name:'Hospital parking bend',road:604,x:-245,z:-739.3,h:-Math.PI/2,end:[-280.1,-739.1]}
    ];
    for(const route of routes){
      const result=await page.evaluate(({x,z,h,end,road})=>{
        const {bike,land,tick,setCruise}=window.ride;
        land(x,z,h);
        tick(.05);
        tick(.05);
        const startRoad=bike.on?.r.i;
        setCruise(true);
        let peak=-Infinity,jump=0,entered=false,exited=false;
        for(let i=0;i<600;i++){
          const X=bike.x,Z=bike.z;
          tick(.05);
          peak=Math.max(peak,bike.on?.e??Infinity);
          jump=Math.max(jump,Math.hypot(X-bike.x,Z-bike.z));
          const gap=Math.hypot(X-end[0],Z-end[1]);
          if(gap<6)entered=true;
          const returned=gap>16 && Math.cos(bike.h-h)<-.7;
          if(entered && (road===604?Z<-756:returned)){
            exited=true;
            break;
          }
        }
        return {startRoad,entered,exited,peak,jump,
          cruising:document.getElementById('bCruise').getAttribute('aria-pressed')};
      },route);
      console.log(route.name,result);
      assert.equal(result.startRoad,route.road);
      assert.equal(result.cruising,'true');
      assert.ok(result.entered && result.exited,'Failed to complete '+route.name);
      assert.ok(result.peak<.4,'Off the road at '+route.name);
      assert.ok(result.jump<1,'Unexpected repositioning at '+route.name);
    }
    assert.deepEqual(errors,[]);
  }finally{
    await browser.close();
  }
}
test().catch(error=>{console.error(error);process.exitCode=1});
