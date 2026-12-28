// Fixed-clock browser ride from the school bridge to the Jinshan merge.
// RIDE_URL may be an HTTP URL or the standalone file URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');

async function cross(browser,quality){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',quality);url.hash='hongfutunnel';
  const page=await browser.newPage({viewport:{width:1032,height:600},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&/THREE|WebGL|shader|Ride startup/.test(m.text()))errors.push(m.text().slice(-300));
  });
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  await page.goto(url.href);
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
  const wet=quality==='compact';
  await page.evaluate(wet=>{if(wet){ride.setTime(2);ride.setRain(true)}},wet);
  await page.keyboard.down('Shift');await page.keyboard.down('w');
  const dir=process.env.RIDE_PROOF;
  if(dir)mkdirSync(dir,{recursive:true});
  for(const metres of [0,32,106,165,228,376,438,456,575,584,632,780,893,962,1030]){
    const sample=await page.evaluate(({metres,save})=>{
      const {bike:b,R}=ride;
      let steps=0;
      while(b.dist<metres&&steps++<750)ride.tick(.05);
      ride.render();
      return {quality:ride.quality,dist:b.dist,s:b.tunnel?.s,o:b.tunnel?.o,
        x:b.x,y:b.y,z:b.z,eye:ride.cam.position.y,
        street:document.querySelector('#street').textContent,rain:ride.PO.out.showers.value,
        err:R.getContext().getError(),image:save?R.domElement.toDataURL().split(',')[1]:null};
    },{metres,save:!!dir});
    const {dist,s,o,x,y,z,eye,street,rain,err,image}=sample;
    assert.equal(err,0);
    assert.equal(sample.quality,quality);
    assert.ok(dist>=metres&&dist<metres+1,'progress at '+metres+' m');
    if(metres>22&&metres<990){
      assert.ok(Math.abs(s+22-metres)<1&&Math.abs(o)<.4,'station at '+metres);
      assert.match(street,/Hongfu Tunnel|鸿福隧道/);
      assert.ok(eye>y+1&&eye<y+2.3);
      if(wet)assert.equal(rain,s<99.52||s>842.9,'weather at '+metres);
    }else assert.equal(s,undefined);
    if(metres===575)assert.ok(y<6&&Math.abs(x-602)<.3);
    if(metres===1030)assert.ok(z< -1360&&y>25);
    if(dir)writeFileSync(join(dir,quality+'-'+metres+'.png'),Buffer.from(image,'base64'));
  }
  await page.keyboard.up('w');await page.keyboard.up('Shift');
  assert.deepEqual(errors,[]);
  console.log(quality,wet?'night and rain':'daylight','1030 m, both portals clear');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{for(const quality of ['compact','full'])await cross(browser,quality)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
