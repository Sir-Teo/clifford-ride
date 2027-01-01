// Run the in-page benchmark on two addresses in turn and compare them.
//   node tools/bench.cjs http://127.0.0.1:8801/ http://127.0.0.1:8844/
// The first is "before". A build without bench.js gets this checkout's copy
// injected, so both sides follow the same path. ROUNDS=2 repeats the pair in
// the order A B B A. QUERY adds parameters to both, QUERY_A and QUERY_B to one.
// SIZE=1280x720 sets the window, MOBILE=1 a phone. OUT=file.json keeps the
// raw reports.
// HEADED=1 opens a window, which a machine with a graphics card needs for
// figures worth quoting. Without a card everything runs in a software renderer
// and only the ratio between the two columns means anything.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const [A,B]=process.argv.slice(2);
if(!A){console.error('Usage: node tools/bench.cjs BEFORE_URL [AFTER_URL]');process.exit(2)}
const env=process.env,rounds=Number(env.ROUNDS||1),[width,height]=(env.SIZE||'1280x720').split('x').map(Number);
// Headless software rendering is far too slow for a timed pass.
const base=env.QUERY??(env.HEADED?'':'seconds=0&warm=6&cost=12');

async function measure(name,address,extra=''){
  const url=new URL(address);
  for(const [k,v] of new URLSearchParams(['bench=1',base,extra].filter(Boolean).join('&')))url.searchParams.set(k,v);
  const browser=await chromium.launch({headless:!env.HEADED,executablePath:env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--max-old-space-size=4096',...(env.HEADED?[]:['--enable-webgl-developer-extensions'])]});
  try{
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,...(env.MOBILE?{isMobile:true,hasTouch:true}:{})});
    page.setDefaultTimeout(0);
    // The older build keeps adapting its resolution while it loads.
    await page.addInitScript(()=>{window.benchHeld=true});
    page.on('pageerror',e=>console.error(name,'page:',e.message));
    await page.route('https://fonts.googleapis.com/**',r=>r.abort());
    const has=await page.request.get(new URL('bench.js',url).href).then(r=>r.ok()).catch(()=>false);
    if(!has){
      for(const f of ['bench.js','bench-meter.js'])
        await page.route('**/'+f,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,f))}));
      await page.route(u=>u.pathname.endsWith('/index.html')||u.pathname.endsWith('/'),async r=>{
        const q=await r.fetch();
        await r.fulfill({response:q,body:(await q.text()).replace("return import('./app.js')","await import('./bench-meter.js');return import('./app.js')")});
      });
      await page.route('**/app.js',async r=>{
        const q=await r.fetch();
        await r.fulfill({response:q,body:(await q.text()).replace('if(graphicsLost)return;\n  requestAnimationFrame(frame);','if(graphicsLost||window.benchHeld)return;\n  requestAnimationFrame(frame);')+
          "\n;{const go=()=>document.getElementById('load')?setTimeout(go,200):import('./bench.js').then(b=>b.run({ride:window.ride,visitRoom,toAir,toggleDrive,hold(){window.benchHeld=true}})).catch(e=>{window.benchError=e;console.error(e)});go()}"});
      });
    }
    await page.goto(url.href);
    await page.waitForFunction(()=>window.benchResult||window.benchError||document.querySelector('#load.failed'),null,{polling:1000});
    const r=await page.evaluate(()=>window.benchResult??{error:String(window.benchError?.stack||window.benchError||document.getElementById('loadT')?.textContent)});
    if(r.error)throw Error(name+': '+r.error);
    return r;
  }finally{await browser.close()}
}

const mean=a=>{const b=a.filter(v=>v!=null);return b.length?b.reduce((s,v)=>s+v,0)/b.length:null};
function table(name,runs){
  const first=runs.before[0];
  console.log(`\n${first.device.gpu}\n${first.settings.buffer.join('x')}, ${rounds} round${rounds>1?'s':''}`);
  if(/swiftshader|llvmpipe/i.test(first.device.gpu))console.log('SOFTWARE RENDERING. Compare the columns. These are not the speeds of any real device.');
  const rows=[['place','figure','before',...(runs.after.length?['after','change']:[])]];
  const figures=[
    ['FPS shown',p=>p.shown?.fps],['1% low',p=>p.shown?.low1],['median ms shown',p=>p.shown?.median],
    ['median ms unpaced',p=>p.unpaced?.median],['p95 ms unpaced',p=>p.unpaced?.p95],['p99 ms unpaced',p=>p.unpaced?.p99],
    ['GPU ms',p=>p.gpuMs],['draw calls',p=>p.draws],['triangles',p=>p.triangles],
    ['texture MB',p=>p.textureMB],['buffer MB',p=>p.bufferMB],['renderbuffer MB',p=>p.targetMB],['JS heap MB',p=>p.heapMB]];
  const add=(where,label,f)=>{
    const a=mean(runs.before.map(f)),b=mean(runs.after.map(f));
    if(a==null&&b==null)return;
    const show=v=>v==null?'-':v>=1000?Math.round(v).toLocaleString('en'):String(Math.round(v*100)/100);
    rows.push([where,label,show(a),...(runs.after.length?[show(b),a&&b!=null?((b/a-1)*100).toFixed(1)+'%':'-']:[])]);
  };
  first.places.forEach((p,i)=>{for(const [label,f] of figures)add(p.id,label,r=>f(r.places[i]??{}))});
  add('load','ready ms',r=>r.load.readyMs);add('load','downloaded MB',r=>r.load.downloadedMB||r.load.encodedMB);add('load','files',r=>r.load.files);
  const w=rows[0].map((_,i)=>Math.max(...rows.map(r=>r[i].length)));
  for(const r of rows)console.log(r.map((c,i)=>i<2?c.padEnd(w[i]):c.padStart(w[i])).join('  '));
}
(async()=>{
  const runs={before:[],after:[]};
  const save=()=>env.OUT&&fs.writeFileSync(env.OUT,JSON.stringify(runs,null,1));
  for(let i=0;i<rounds;i++)for(const side of B?(i%2?['after','before']:['before','after']):['before']){
    console.error(`round ${i+1} ${side}`);
    runs[side].push(await measure(side,side==='before'?A:B,env[side==='before'?'QUERY_A':'QUERY_B']));save();
  }
  table('bench',runs);
})().catch(e=>{console.error(e);process.exit(1)});
