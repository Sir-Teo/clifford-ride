// Replay the school drive. Give each distance band a second, off-scene
// copy which always fills before culling. Compare rows, not just totals.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

function compare(scene,source,part){
  const live=[],reference=[];
  const create=list=>({add(mesh){list.push(mesh);if(list===live)scene.add(mesh)}});
  const select=trees(create(live),source,part);
  const eager=trees(create(reference),source,part);
  function band(x,z,mode,mid,far,defer){
    select(x,z,mode,mid,far,defer);
    eager(x,z,mode,mid,far,false);
  }
  band.cull=(view,walls)=>{
    select.cull(view,walls);
    eager.cull(view,walls);
    for(let i=0;i<live.length;i++){
      const a=live[i],b=reference[i];
      if(a.visible!==b.visible)throw Error('Tile visibility mismatch');
      if(!a.visible)continue;
      if(a.count!==b.count)throw Error('Tree count mismatch');
      for(const key of ['instanceMatrix','instanceColor']){
        const u=a[key],v=b[key];
        for(let j=0;j<a.count*u.itemSize;j++)
          if(u.array[j]!==v.array[j])throw Error('Tree pose or colour mismatch');
      }
    }
  };
  return band;
}

async function drive(phone){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',phone?'compact':'full');
  url.hash='drive';
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      // Only the CPU packing paths are under test. Pixel comparisons
      // with real draws run separately in traffic-range.cjs.
      for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])
        WebGL2RenderingContext.prototype[fn]=()=>{};
      window.rows=[0,0,0];
    });
    await p.route('**/distance.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('export function distantTrees(','function trees(')
        // Force the off-scene reference to rewrite every row, even
        // when its previous selection happened to have the same order.
        .replace('if(tile.rows[n]===','if(mesh.parent&&tile.rows[n]===')
        .replace('  mesh.count = n;', ' rows[mesh.parent?0:1]+=n;mesh.count=n;if(mesh.parent&&last>first)rows[2]+=last-first;')+
        '\nexport const distantTrees='+compare.toString()+';';
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const result=await p.evaluate(()=>{
      const {player,key,tick,render}=ride,z=player.z;
      rows.fill(0);
      for(let i=0;i<=200;i++){
        if(i>10)key.w=1;
        tick(.05);
        if(i%5===0)render();
      }
      return {quality:ride.quality,metres:player.z-z,packed:rows[0],eager:rows[1],changedSpan:rows[2]};
    });
    console.log(result);
    assert.equal(result.quality,phone?'compact':'full');
    assert.ok(result.metres>130&&result.packed>0&&result.packed<result.eager);
    assert.ok(result.changedSpan>0&&result.changedSpan<result.packed);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await drive(true);await drive(false)})().catch(e=>{console.error(e);process.exitCode=1});
