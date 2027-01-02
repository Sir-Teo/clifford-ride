// Run alongside tests/device.cjs against the static server. Exercise startup
// failures and the asset modules in isolation, without building the full world.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.RIDE_URL || 'http://127.0.0.1:8791/';

async function bootFailures(page) {
  await page.addInitScript(() => {
    if (location.hash !== '#webgl') return;
    localStorage.setItem('ride-lang','zh');
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name,...args) {
      return name.startsWith('webgl') ? null : original.call(this,name,...args);
    };
  });
  await page.route('**/data/world.json', r => r.abort());
  const retry = page.locator('#retry');
  const message = page.locator('#loadT');
  await page.goto(url + '#webgl');
  await retry.waitFor();
  assert.match(await message.innerText(), /开启硬件加速/);
  assert.equal(await retry.innerText(), '重试');

  await page.evaluate(() => {
    location.hash = 'map';
    localStorage.setItem('ride-lang','en');
  });
  await Promise.all([page.waitForEvent('load'), retry.click()]);
  await retry.waitFor();
  assert.match(await message.innerText(), /map did not load/);
  await page.route('**/app.js', r => r.abort());
  await page.reload();
  await retry.waitFor();
  assert.match(await message.innerText(), /could not start/);

  const map=page.locator('#load a');
  const historyLength=await page.evaluate(()=>history.length);
  // A modified click must reach the browser. Cancel the synthetic event
  // at the document so this check doesn't actually open a second tab.
  assert.equal(await map.evaluate(link=>{
    let handled;
    document.addEventListener('click',e=>{handled=e.defaultPrevented;e.preventDefault()},{once:true});
    link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,metaKey:true}));
    return handled;
  }),false);
  await Promise.all([page.waitForEvent('load'),map.click()]);
  assert.equal(new URL(page.url()).searchParams.get('quality'),'compact');
  await retry.waitFor();
  assert.equal(await map.isVisible(),false);
  assert.equal(await page.evaluate(()=>history.length),historyLength);
}

// Links to the former street map open the same place in the game.
async function formerMap(page){
  await page.route('**/app.js',r=>r.fulfill({contentType:'text/javascript',
    body:'document.body.dataset.scene=location.search+location.hash'}));
  for(const mode of ['map','explore']){
    await page.goto('about:blank');
    await page.goto(url+'?quality='+mode+'&time=night#explore/215/-519/2');
    await page.waitForFunction(()=>document.body.dataset.scene);
    assert.equal(await page.evaluate(()=>document.body.dataset.scene),'?time=night#explore/215/-519/2');
  }
}

async function assets(page) {
  // An empty document on the same origin lets us exercise the real modules.
  await page.route(url, r => r.fulfill({contentType:'text/html',body:'<html></html>'}));
  await page.goto(url);
  let nearRequests = 0;
  page.on('request',r => {
    if (/folk\/.*_near/.test(r.url())) nearRequests++;
  });
  for (const mode of ['mobile','desktop','missing-picture']) {
    if (mode === 'missing-picture') {
      await page.route('**/folk/granny.webp', r => r.abort());
      await page.reload(); // Clear the pictures held in memory.
    }
    const data = await page.evaluate(async few => {
      const {loadFolk} = await import('./folk.js');
      const {Scene} = await import('./lib/three.module.min.js');
      const scene = new Scene();
      const {who} = await loadFolk(scene, few);
      return {
        count: who.length,
        meshes: scene.children.length,
        ready: who.every(w => w.lod.every(({m}) =>
          m.material.map.image.width && m.material.normalMap.image.height))
      };
    },mode === 'mobile');
    // Every other figure on small screens, two pupils among them. A lost picture
    // costs one person. The large pictures wait until somebody is close.
    const count = {mobile:10,desktop:20,'missing-picture':19}[mode];
    assert.deepEqual(data, {count,meshes:2*count,ready:true});
    assert.equal(nearRequests,0);
  }

  for (const blocked of [false,true]) {
    if (blocked) {
      for (const file of ['scooter.json','cars.webp','road.jpg']) {
        await page.route('**/'+file, r => r.abort());
      }
      await page.reload(); // Clear the previous document's in-memory images.
    }
    const data = await page.evaluate(async () => {
      const {loadCars} = await import('./assets.js');
      const world = await import('./world.js');
      await world.loadTextures(true);
      const fleet = await loadCars();
      const pen = document.createElement('canvas').getContext('2d');
      pen.drawImage(world.IM.road.image,0,0,64,64);
      return {
        cars: fleet.cars.length, scooter: fleet.scoot.length,
        painted: !!fleet.near?.isMaterial, detailed: !!fleet.scootM.map,
        road: Array.from(pen.getImageData(50,50,1,1).data)
      };
    });
    assert.equal(data.cars,8);
    assert.equal(data.scooter,2);
    assert.equal(data.painted,!blocked);
    assert.equal(data.detailed,!blocked);
    if (blocked) assert.deepEqual(data.road,[128,128,128,255]);
  }
}

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  try {
    for (const check of [bootFailures,formerMap,assets]) {
      const page = await browser.newPage({viewport:{width:390,height:844}});
      const errors = [];
      page.on('pageerror',e => errors.push(e.message));
      await page.route('https://fonts.googleapis.com/**', r => r.abort());
      await check(page);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(check.name + ' passed');
    }
  } finally {
    await browser.close();
  }
}
run().catch(e => {console.error(e); process.exitCode=1});
