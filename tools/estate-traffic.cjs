// Measure just the driver loop. Use identical axle, throttle, turn and
// traffic states in both versions. Exclude rendering and terrain cost.
// A local server at RIDE_URL must serve source files, including modules.
const {chromium,webkit}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
const baseline=execFileSync('git',['show','d37c6ba:player-drive.js']);
(async()=>{
  const touch=!!process.env.WEBKIT;
  const b=await (touch?webkit:chromium).launch(touch?{}:{executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await b.newPage({hasTouch:touch,isMobile:touch});
    await p.route('**/bench.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await p.route('**/baseline.js',r=>r.fulfill({contentType:'text/javascript',body:baseline}));
    await p.goto(new URL('bench.html',url).href);
    const result=await p.evaluate(async count=>{
      const m=await Promise.all([import('./baseline.js'),import('./player-drive.js')]);
      const road={p:[[0,120],[0,-140]],L:[0,260],len:260,w:120,c:4};
      const n={r:road,e:-4};
      const traffic=Array.from({length:count},(_,i)=>({bus:i>=count-4,x:i===0?8:i%2?i*12+10:-i*10-8,z:i*7,h:.01*i}));
      const empty=()=>false,zero=()=>0,open=()=>true;
      const model={halfWidth:.97,halfLength:2.39,root:{},lighting:{},axles:{rear:1.41},update(){},select(){}};
      const access={nearby:()=>({x:0,z:0,h:0,v:8,k:1}),take:t=>t};
      function sample(lib,hz){
        const d=lib.driver({model,veh:traffic,access,nearRoad:()=>n,clearFoot:open,blocked:empty,inWater:empty,ground:zero,lift:zero,surf:zero});
        const player={x:0,z:0,h:0,dist:0};
        d.enter(player,player,0);
        const controls={steer:0,gas:.4,wet:0,brake:false};
        const start=performance.now();
        for(let i=0;i<18000;i++){
          if(!(i%30))Object.assign(d.car,{x:0,z:0,h:0,v:8});
          controls.steer=.14*Math.sin(i*.08);
          d.move(player,1/hz,controls,0);
        }
        return [performance.now()-start,player.dist];
      }
      return [20,30,60].map(hz=>{
        let distance;
        const times=[[],[]];
        for(let k=0;k<13;k++)for(let l=0;l<2;l++){
          const i=(k+l)%2,[ms,d]=sample(m[i],hz);
          if(distance!=null&&d!==distance)throw Error('Divergent trajectory');
          distance=d;if(k>=4)times[i].push(ms);
        }
        return [hz,distance,...times.map(a=>a.sort((x,y)=>x-y)[4])];
      });
    },touch?14:30);
    console.table(result.map(([hz,distance,before,after])=>({touch,hz,distance,before,after})));
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
