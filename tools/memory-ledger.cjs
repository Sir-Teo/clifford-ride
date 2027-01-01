// What the ride holds in memory, counted where it is allocated.
//   RIDE_URL=http://127.0.0.1:8791/ node tools/memory-ledger.cjs [full|compact]
// DRY=1 counts the allocations without performing them, for a machine that
// cannot hold the full scene in a software renderer. It leaves the gpu-process
// figures meaningless. TOUR=1 visits nine places as well. OUT=file.json keeps every row, TOP=40 prints more of them.
// GPU figures are exact for what the page asks WebGL to allocate (width ×
// height × format × mips × samples). Drivers pad and compress on top of that.
// Canvas figures are four bytes a pixel for the canvases still reachable
// after a forced collection. RSS and the heap come from Linux and V8.
const fs=require('node:fs');
const {chromium}=require('playwright');
const mode=process.argv[2]||'compact',compact=mode==='compact';
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
url.searchParams.set('quality',mode);
url.hash=process.env.HASH||'no2';
const MB=n=>(n/1048576).toFixed(2).padStart(9);

// Runs in the page before any module. Everything hangs off window.__mem.
function meter(dry){
  const raf=requestAnimationFrame;
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  Error.stackTraceLimit=16;
  const proto=WebGL2RenderingContext.prototype,G=proto;
  const M=window.__mem={tex:new Map(),buf:new Map(),rb:new Map(),gpu:0,peak:0,canvas:[],canvasTotal:0,canvasLive:0,canvasPeak:0,arrays:[],arrayTotal:0,bound:null};
  const from=()=>{
    const l=new Error().stack.split('\n').slice(3).map(s=>(s.match(/at (?:(?:new )?([\w.$]+) .*)?.*\/([\w-]+\.js)(?:\?[^:]*)?:(\d+)/)||[]).slice(1,4).join(' ')).filter(s=>s&&!/three\.module|detail-canvas/.test(s));
    return (l.find(s=>!/^(cv|tex|canvas|paint) /.test(s))||l[0]||'?');
  };
  const add=(map,key,bytes,label)=>{
    const old=map.get(key);
    M.gpu+=bytes-(old?.bytes||0);
    if(M.gpu>M.peak)M.peak=M.gpu;
    map.set(key,{bytes,label});
  };
  const drop=(map,key)=>{const o=map.get(key);if(o){M.gpu-=o.bytes;map.delete(key)}};
  const TB={[G.RGBA8]:4,[G.SRGB8_ALPHA8]:4,[G.RGB8]:3,[G.R8]:1,[G.RG8]:2,[G.RGBA16F]:8,[G.RG16F]:4,[G.R16F]:2,[G.R11F_G11F_B10F]:4,[G.RGB9_E5]:4,[G.RGBA32F]:16,[G.R32F]:4,[G.RG32F]:8,
    [G.DEPTH_COMPONENT16]:2,[G.DEPTH_COMPONENT24]:4,[G.DEPTH_COMPONENT32F]:4,[G.DEPTH24_STENCIL8]:4,[G.RGB565]:2,[G.RGBA4]:2,[G.RGB5_A1]:2,[G.RGB10_A2]:4};
  const names=Object.fromEntries(Object.keys(TB).map(v=>[v,Object.keys(G).concat(Object.getOwnPropertyNames(G)).find(k=>/^(R|D|S)[A-Z0-9_]+$/.test(k)&&G[k]===+v)]));
  const unsized=(f,t)=>{
    const c={[G.RED]:1,[G.RG]:2,[G.RGB]:3,[G.RGBA]:4,[G.DEPTH_COMPONENT]:1}[f]||4;
    return c*({[G.FLOAT]:4,[G.HALF_FLOAT]:2,[G.UNSIGNED_INT]:4,[G.UNSIGNED_SHORT]:2}[t]||1);
  };
  const skip=new Set(dry?['texStorage2D','texStorage3D','texImage2D','generateMipmap','renderbufferStorage','renderbufferStorageMultisample','bufferData','texSubImage2D']:[]);
  if(dry)for(const n of ['texSubImage3D','bufferSubData','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer'])proto[n]=()=>{};
  if(dry)proto.checkFramebufferStatus=()=>G.FRAMEBUFFER_COMPLETE;
  const wrap=(n,f)=>{const old=proto[n];proto[n]=function(...a){const r=skip.has(n)?undefined:old.apply(this,a);f.call(this,a,r);return r}};
  const live={};
  const bound=(gl,target)=>{
    const face=target>=G.TEXTURE_CUBE_MAP_POSITIVE_X&&target<=G.TEXTURE_CUBE_MAP_NEGATIVE_Z;
    return live[gl.getParameter(gl.ACTIVE_TEXTURE)+(face?'c':target)];
  };
  wrap('bindTexture',function([t,x]){live[this.getParameter(this.ACTIVE_TEXTURE)+(t===G.TEXTURE_CUBE_MAP?'c':t)]=x});
  const mips=(w,h,d,levels,b)=>{let s=0;for(let i=0;i<levels;i++)s+=Math.max(1,w>>i)*Math.max(1,h>>i)*d*b;return s};
  wrap('texStorage2D',function([t,l,f,w,h]){
    const faces=t===G.TEXTURE_CUBE_MAP?6:1;
    add(M.tex,bound(this,t),mips(w,h,faces,l,TB[f]||4),`${w}x${h} ${names[f]} mips${l} ${from()}`);
  });
  wrap('texStorage3D',function([t,l,f,w,h,d]){add(M.tex,bound(this,t),mips(w,h,d,l,TB[f]||4),`${w}x${h}x${d} ${names[f]} mips${l} ${from()}`)});
  wrap('texImage2D',function(a){
    const [t,l,f]=a,x=bound(this,t),img=a[a.length-1];
    const w=a.length>6?a[3]:img?.width,h=a.length>6?a[4]:img?.height;
    const fm=a.length>6?a[6]:a[3],ty=a.length>6?a[7]:a[4],o=M.tex.get(x);
    const bytes=w*h*(TB[f]||unsized(fm,ty));
    if(l===0&&!(t>G.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=G.TEXTURE_CUBE_MAP_NEGATIVE_Z))
      add(M.tex,x,bytes,`${w}x${h} ${names[f]||f} ${from()}`);
    else add(M.tex,x,(o?.bytes||0)+bytes,o?.label||'');
  });
  wrap('generateMipmap',function([t]){
    const o=M.tex.get(bound(this,t));
    // Immutable storage was already counted with its mip levels.
    if(o&&!/mips/.test(o.label))add(M.tex,bound(this,t),o.bytes*4/3,o.label+' mips*');
  });
  wrap('deleteTexture',function([x]){drop(M.tex,x)});
  let rb=null;
  wrap('bindRenderbuffer',function([,x]){rb=x});
  const storage=(s,f,w,h)=>add(M.rb,rb,w*h*(TB[f]||4)*Math.max(1,s),`${w}x${h} ${names[f]} x${s} renderbuffer`);
  wrap('renderbufferStorage',function([,f,w,h]){storage(1,f,w,h)});
  wrap('renderbufferStorageMultisample',function([,s,f,w,h]){storage(s,f,w,h)});
  wrap('deleteRenderbuffer',function([x]){drop(M.rb,x)});
  const bb={};
  wrap('bindBuffer',function([t,x]){bb[t]=x});
  wrap('bindVertexArray',function(){bb[G.ELEMENT_ARRAY_BUFFER]=null});
  wrap('bufferData',function([t,d]){add(M.buf,bb[t],typeof d==='number'?d:d?.byteLength||0,t===G.ELEMENT_ARRAY_BUFFER?'index':'vertex')});
  wrap('deleteBuffer',function([x]){drop(M.buf,x)});
  // Canvases: every 2D backing store, as it is resized and collected.
  const seen=new WeakSet(),P=HTMLCanvasElement.prototype,ctx=P.getContext;
  // Name a texture after whoever drew its canvas, or the file it came from.
  const maker=new WeakMap();
  wrap('texSubImage2D',function(a){
    const img=a[a.length-1],o=M.tex.get(bound(this,a[0]));
    if(!o||a[1]||o.source||typeof img!=='object'||!img)return;
    o.source=maker.get(img)||(img.src?img.src.replace(/^data:.*/,'data').split('/').slice(-2).join('/'):'');
    if(o.source)o.label=o.label.replace(/ (renderer\.renderBufferDirect|Object\.render|begin) .*/,'')+' ← '+o.source;
  });
  const note=(c,why)=>{maker.set(c,why);const o={ref:new WeakRef(c),why,w:c.width,h:c.height};M.canvas.push(o);M.canvasTotal+=4*c.width*c.height};
  P.getContext=function(k,...a){
    if(k==='2d'&&!seen.has(this)){seen.add(this);note(this,from())}
    return ctx.call(this,k,...a);
  };
  M.report=()=>{
    const rows=(m,cat)=>[...m.values()].map(v=>({cat,bytes:v.bytes,label:v.label}));
    const canvases=M.canvas.map(o=>({c:o.ref.deref(),o})).filter(v=>v.c).map(({c,o})=>({cat:'canvas',bytes:4*c.width*c.height,label:`${c.width}x${c.height} ${o.why}`}));
    const made=M.canvas.map(o=>({cat:'canvas made',bytes:4*o.w*o.h,label:`${o.w}x${o.h} ${o.why}`}));
    // Three keeps the element type and count after the array is released.
    const geo={},held={},G2=new Set(),walk=new Set();
    ride.S.traverse(o=>{const g=o.geometry;if(g&&!walk.has(g)){walk.add(g);for(const [k,a] of [...Object.entries(g.attributes),['index',g.index]])one(k,a)}
      if(o.isInstancedMesh){one('instanceMatrix',o.instanceMatrix);one('instanceColor',o.instanceColor)}});
    function one(k,a){
      if(a?.isInterleavedBufferAttribute){k='interleaved '+k;a=a.data}
      if(!a?.array||G2.has(a))return;G2.add(a);
      const B=a.array.BYTES_PER_ELEMENT,n=a.count*(a.itemSize||a.stride)*B,key=`${k} ${a.array.constructor.name.replace('Array','')}x${a.itemSize||a.stride}`;
      geo[key]=(geo[key]||0)+n;held[key]=(held[key]||0)+a.array.byteLength;
    }
    return {gpu:M.gpu,peak:M.peak,canvasTotal:M.canvasTotal,rows:[...rows(M.tex,'texture'),...rows(M.rb,'renderbuffer'),...rows(M.buf,'buffer'),...canvases,...made],geo,held,
      info:{...ride.R.info.memory}};
  };
}

function processes(root){
  const kids={},cmd={};
  for(const p of fs.readdirSync('/proc').filter(n=>/^\d+$/.test(n)))try{
    const s=fs.readFileSync(`/proc/${p}/stat`,'utf8');
    (kids[s.slice(s.lastIndexOf(')')+2).split(' ')[1]]??=[]).push(p);
    cmd[p]=fs.readFileSync(`/proc/${p}/cmdline`,'utf8');
  }catch{}
  const out={},todo=[String(root)];
  for(let p;p=todo.pop();){
    todo.push(...kids[p]||[]);
    const type=(cmd[p]?.match(/--type=([\w-]+)/)||[])[1];
    if(!/renderer|gpu-process/.test(type))continue;
    try{
      const s=fs.readFileSync(`/proc/${p}/status`,'utf8'),n=k=>+(s.match(new RegExp(k+':\\s+(\\d+)'))||[])[1]/1024;
      const v={rss:n('VmRSS'),peak:n('VmHWM')};
      if(!out[type]||v.rss>out[type].rss)out[type]=v;
    }catch{}
  }
  return out;
}

(async()=>{
  const server=await chromium.launchServer({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc']});
  const browser=await chromium.connect(server.wsEndpoint());
  const page=await browser.newPage(compact?{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  page.setDefaultTimeout(400000);
  page.on('pageerror',e=>console.error('page:',e.message));
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.addInitScript(meter,!!process.env.DRY);
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.querySelector('#load')||document.querySelector('#load.failed'));
  const all={};
  async function report(name){
    const before=processes(server.process().pid);
    const r=await page.evaluate(async()=>{gc();await new Promise(r=>setTimeout(r,300));gc();return {...__mem.report(),heap:performance.memory.usedJSHeapSize,stored:ride.art?.stats.stored||0}});
    const cdp=await page.context().newCDPSession(page);
    const h=await cdp.send('Runtime.getHeapUsage');await cdp.detach();
    r.proc=processes(server.process().pid);r.procPeak=before;r.backing=h.backingStorageSize;r.heap=h.usedSize;
    const sum=c=>r.rows.filter(v=>v.cat===c).reduce((s,v)=>s+v.bytes,0);
    console.log(`\n== ${mode} ${name} (MB)`);
    for(const c of ['texture','renderbuffer','buffer','canvas'])console.log(MB(sum(c)),c);
    console.log(MB(r.gpu),'GPU total now,',MB(r.peak).trim(),'peak');
    console.log(MB(r.canvasTotal),'canvas pixels ever made');
    console.log(MB(r.heap),'JS heap,',MB(r.backing).trim(),'array backing stores (V8, after GC)');
    if(r.stored)console.log(MB(r.stored),'pictures stored as PNG');
    for(const [k,v] of Object.entries(r.proc))console.log(v.rss.toFixed(0).padStart(6),k,'RSS,',v.peak.toFixed(0),'high-water');
    console.log('geometry by attribute:');
    for(const [k,v] of Object.entries(r.geo).sort((a,b)=>b[1]-a[1]).slice(0,14))console.log(MB(v),k,'| on CPU',MB(r.held[k]).trim());
    const groups={};
    for(const v of r.rows)if(v.cat!=='buffer'){const g=groups[v.cat+' '+v.label]??={bytes:0,n:0};g.bytes+=v.bytes;g.n++}
    for(const c of ['texture','renderbuffer','canvas ','canvas made']){
      console.log('largest',c);
      for(const [k,v] of Object.entries(groups).filter(([k])=>k.startsWith(c)&&(c!=='canvas '||!k.startsWith('canvas made'))).sort((a,b)=>b[1].bytes-a[1].bytes).slice(0,+process.env.TOP||12))console.log(MB(v.bytes),v.n+'×',k.slice(c.trim().length+1));
    }
    all[name]=r;
  }
  await page.evaluate(()=>{for(let i=0;i<4;i++)ride.tick(.05);ride.render();return ride.art?.settle(ride.cam)});
  await report('startup');
  if(process.env.TOUR){
    for(const h of ['flag2018','ride18','pool','lake','parkride'])await page.evaluate(async h=>{
      location.hash=h;await new Promise(r=>setTimeout(r,600));
      for(let i=0;i<8;i++)ride.tick(.05);ride.render();await new Promise(r=>setTimeout(r,200));ride.tick(.05);ride.render();await ride.art?.settle(ride.cam);
    },h);
    await page.evaluate(async()=>{
      for(const [x,z,h] of [[262,-154,0],[304,-300,0],[240,-420,1.57],[303,-140,3]]){ride.hop(x,z,h);for(let i=0;i<6;i++)ride.tick(.05);ride.render();await new Promise(r=>setTimeout(r,100));await ride.art?.settle(ride.cam)}
      ride.setTime(2);ride.setRain(true);for(let i=0;i<6;i++)ride.tick(.05);ride.render();await ride.art?.settle(ride.cam);
    });
    await report('tour');
  }
  if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(all));
  await browser.close();await server.close();
})().catch(e=>{console.error(e);process.exit(1)});
