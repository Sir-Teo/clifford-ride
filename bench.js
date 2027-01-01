// The same six places, the same path and the same random numbers on every
// machine. Open the ride with ?bench=1. The page renders as fast as the
// screen allows and then repeats each place without waiting for the screen.
const pi=Math.PI,long=8; // Seconds of movement along every path.
// Points are x, z, eye height. Headings follow the ride: 0 is north, pi/2 east.
export const places=[
  {id:'xueyuan',zh:'学院路',en:'Xueyuan Road, on foot',time:0,path:t=>({x:240,z:-420+18*t,h:1.7,a:pi+.25*Math.sin(t*pi*2)})},
  {id:'square',zh:'学校国际广场，黄昏',en:'School square, sunset',time:1,path:t=>({x:304.5,z:-300-9*t,h:1.7,a:-.5+1.6*t})},
  {id:'lake',zh:'祈福湖',en:'Clifford Lake',time:0,path:t=>({x:280+2*t,z:739.6+2*t,h:1.7,a:1.45+.9*t})},
  {id:'drive',zh:'学院路驾车，90 公里/小时',en:'Driving at 90 km/h',time:0,drive:true,path:(t,s)=>({x:238,z:-560+25*s,a:pi})},
  {id:'classroom',zh:'教室',en:'A classroom',time:0,room:'classroom',path:t=>({turn:.9*Math.sin(t*pi*2)})},
  {id:'aerial',zh:'祈福新邨航拍，夜晚',en:'From the air, night',time:2,air:true,path:t=>({x:292,z:-153,d:420,p:.62,yaw:.3+.7*t})}
];

// Frame times in milliseconds to the usual figures. The 1% low is the mean
// rate over the slowest hundredth, which needs at least 100 frames.
export function summary(times){
  const sorted=[...times].sort((a,b)=>a-b),n=sorted.length;
  if(!n)return null;
  const at=q=>sorted[Math.min(n-1,Math.ceil(q*n)-1)],sum=sorted.reduce((s,v)=>s+v,0);
  const worst=sorted.slice(-Math.max(1,Math.ceil(n/100)));
  const r=v=>Math.round(v*100)/100;
  return {frames:n,fps:r(1000*n/sum),low1:n>=100?r(1000*worst.length/worst.reduce((s,v)=>s+v,0)):null,
    mean:r(sum/n),median:r(at(.5)),p95:r(at(.95)),p99:r(at(.99)),worst:r(sorted[n-1])};
}

export function options(search){
  const q=new URLSearchParams(search),n=(k,d,lo,hi)=>{const v=Number(q.get(k));return q.has(k)&&Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
  return {seconds:n('seconds',6,0,60),warm:Math.round(n('warm',45,1,600)),cost:Math.round(n('cost',60,0,600)),stops:Math.round(n('stops',3,1,12)),
    only:q.get('places')?.split(',')??null};
}

const MB=n=>Math.round(n/104857.6)/10;
function transfer(){
  const files=performance.getEntriesByType('resource');
  const sum=k=>files.reduce((s,f)=>s+(f[k]||0),0);
  return {files:files.length,downloadedMB:MB(sum('transferSize')),encodedMB:MB(sum('encodedBodySize')),decodedMB:MB(sum('decodedBodySize'))};
}
function device(gl){
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  return {gpu:gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER),browser:navigator.userAgent,
    cores:navigator.hardwareConcurrency??null,memoryGB:navigator.deviceMemory??null,screen:[innerWidth,innerHeight,devicePixelRatio]};
}

const frame=()=>new Promise(requestAnimationFrame);
const turn=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)});

export async function run(api){
  // Set up before the ride loaded. The published bundle would otherwise hold
  // a second copy with its own counters.
  const {meter,reseed}=globalThis.benchMeter;
  const {ride,visitRoom,toAir,toggleDrive,gpu}=api,{R,cam,PO,player}=ride,gl=R.getContext(),opt=options(location.search);
  const view=panel(),results=[],ready=performance.now()-meter.start,step=1/60,one=new Uint8Array(4);
  // Wait for the walkers, whose models arrive after the first picture.
  await new Promise(r=>setTimeout(r,api.settle??4000));
  api.hold?.();
  ride.setRain(false);
  const list=places.filter(p=>!opt.only||opt.only.includes(p.id));
  for(const [k,place] of list.entries()){
    view.status(k,list.length,place);
    reseed(20180901+k);
    if(ride.driving.active){ride.driving.park();}
    ride.setTime(place.time);
    const first=place.path(0,0);
    if(place.room){await visitRoom(place.room,0);ride.tick(.02)}
    else if(place.air){toAir(first);for(let i=0;i<130;i++)ride.tick(step)}
    else{
      ride.hop(first.x,first.z,first.a);
      if(place.drive)toggleDrive(undefined,{x:first.x,z:first.z,h:first.a});
    }
    const heading=player.h;
    let i=0;
    // One fixed step a frame, however long the frame took. Every machine
    // therefore draws the same pictures.
    function advance(){
      const s=i++*step,t=Math.min(1,s/long),p=place.path(t,s);
      if(place.air)Object.assign(ride.goal,p);
      else if(place.drive&&ride.driving.active)Object.assign(ride.driving.car,{x:p.x,z:p.z,h:p.a,v:25});
      else if(!place.room){player.x=p.x;player.z=p.z;player.h=p.a}
      ride.tick(step);
      if(!place.air&&!(place.drive&&ride.driving.active)){
        const a=place.room?heading+p.turn:p.a,c=cam.position;
        if(!place.room)c.set(p.x,ride.avatar.root.position.y+p.h,p.z);
        cam.up.set(0,1,0);
        cam.lookAt(c.x+Math.sin(a)*10,c.y,c.z-Math.cos(a)*10);
        ride.avatar.root.visible=false;
      }
      cam.updateMatrixWorld(true);
    }
    const draws=[],triangles=[],paced=[],cost=[],script=[];
    function render(){gpu?.begin();ride.render();gpu?.end()}
    const count=()=>{draws.push(R.info.render.calls);triangles.push(R.info.render.triangles)};
    if(opt.seconds)for(let n=0;n<opt.warm;n++){advance();render();await frame()}
    gpu?.take();
    if(opt.seconds){
      let last=await frame();const end=last+opt.seconds*1000;
      while(last<end){
        const t0=performance.now();
        advance();render();
        script.push(performance.now()-t0);count();
        const now=await frame();
        paced.push(now-last);last=now;
      }
    }
    const gpuMs=gpu?.take()??null;
    // Without the screen: a few stretches spread along the same path.
    for(let n=0;n<opt.cost;n++){
      if(n%Math.ceil(opt.cost/opt.stops)===0){
        i=Math.round(n/opt.cost*long*60);
        for(let j=0;j<Math.min(opt.warm,12);j++){advance();render();await turn()}
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,one);
      }
      const t0=performance.now();
      advance();render();
      // Reading one pixel waits for the picture to be finished.
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,one);
      cost.push(performance.now()-t0);count();
      await turn();
    }
    const mean=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null;
    results.push({id:place.id,name:[place.zh,place.en],shown:summary(paced),unpaced:summary(cost),script:summary(script)?.mean??null,
      gpuMs:gpuMs&&Math.round(gpuMs*100)/100,draws:mean(draws),triangles:mean(triangles),
      textureMB:MB(meter.texture),bufferMB:MB(meter.buffer),targetMB:MB(meter.target),
      heapMB:performance.memory?MB(performance.memory.usedJSHeapSize):null});
  }
  if(ride.driving.active)ride.driving.park();
  const marks=Object.fromEntries(performance.getEntriesByType('mark').filter(m=>['built','compiled','first','shown'].includes(m.name)).map(m=>[m.name,Math.round(m.startTime)]));
  const report={version:1,date:new Date().toISOString(),device:device(gl),
    settings:{quality:ride.quality,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],temporal:!!PO.temporal,samples:PO.main.samples,
      culling:!!PO.culler,surface:api.surface?.()??null,...opt,query:location.search},
    load:{readyMs:Math.round(ready),marks,...transfer()},places:results};
  window.benchResult=report;
  view.show(report);
  return report;
}

function panel(){
  const box=document.createElement('section');
  box.id='bench';
  box.setAttribute('aria-live','polite');
  box.style.cssText='position:fixed;inset:auto 12px 12px;z-index:9999;max-height:86vh;overflow:auto;padding:14px 16px;border-radius:12px;background:rgba(18,20,22,.9);color:#f4f1ea;font:14px/1.5 system-ui,"PingFang SC","Noto Sans SC",sans-serif';
  document.body.append(box);
  return {
    status(k,n,p){box.textContent=`性能测试 Benchmark ${k+1}/${n}: ${p.zh} · ${p.en}`},
    show(r){
      box.textContent='';
      const el=(tag,text,css)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(css)e.style.cssText=css;return e};
      const s=r.settings,v=x=>x??'–';
      box.append(el('h2','性能测试结果 Benchmark results','margin:0 0 4px;font-size:18px'),
        el('p',`${r.device.gpu} · ${s.buffer.join('×')} · ${s.quality}${s.temporal?' · TAA':s.samples?` · MSAA ${s.samples}×`:''}`,'margin:0'),
        el('p',`加载 Load ${(r.load.readyMs/1000).toFixed(1)} s · 下载 Download ${r.load.downloadedMB} MB (${r.load.files} 个文件 files)`,'margin:0 0 8px'));
      if(/swiftshader|llvmpipe|software/i.test(r.device.gpu))
        box.append(el('p','软件渲染，没有使用显卡。数字只能用来比较。 Software rendering without a GPU. Use these numbers for comparison only.','margin:0 0 8px;color:#ffd27a'));
      const table=el('table',null,'border-collapse:collapse;font-variant-numeric:tabular-nums');
      const row=(cells,tag='td')=>{const tr=el('tr');cells.forEach((c,i)=>tr.append(el(tag,c,`padding:3px 9px;text-align:${i?'right':'left'};white-space:nowrap;border-bottom:1px solid #444;font-weight:${tag==='th'?600:400}`)));return tr};
      table.append(row(['地点 Place','平均帧率 FPS','1% 低帧 1% low','中位 Median ms','95% ms','99% ms','显卡 GPU ms','不限速 Unpaced ms','绘制 Draws','三角形 Triangles','显存 GPU MB','内存 Heap MB'],'th'));
      for(const p of r.places){
        const f=p.shown??p.unpaced;
        table.append(row([p.name.join(' · '),v(f?.fps),v(f?.low1),v(f?.median),v(f?.p95),v(f?.p99),v(p.gpuMs),v(p.unpaced?.median),v(p.draws),p.triangles?.toLocaleString('en'),Math.round(p.textureMB+p.bufferMB+p.targetMB),v(p.heapMB)]));
      }
      const wide=el('div',null,'overflow-x:auto');wide.append(table);
      const save=el('button','下载 JSON · Download JSON','margin-top:10px;padding:8px 14px;border:0;border-radius:8px;background:#f4f1ea;color:#15181a;font:inherit;cursor:pointer');
      save.onclick=()=>{
        const a=el('a'),url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));
        a.href=url;a.download=`clifford-ride-bench-${r.date.slice(0,19).replace(/:/g,'-')}.json`;a.click();
        setTimeout(()=>URL.revokeObjectURL(url),5000);
      };
      const close=el('button','关闭 · Close','margin:10px 0 0 8px;padding:8px 14px;border:1px solid #888;border-radius:8px;background:none;color:inherit;font:inherit;cursor:pointer');
      close.onclick=()=>box.remove();
      box.append(wide,el('p','帧率受屏幕刷新率限制，“不限速”一列显示每帧实际用时。显存是页面申请的估算值。 Frame rate stops at the display rate. The unpaced column shows the full time of a frame. GPU memory is an estimate of what the page requested.','margin:8px 0 0;max-width:820px;color:#cfcabf'),save,close);
    }
  };
}
