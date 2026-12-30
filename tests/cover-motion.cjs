// Measure requested upload rows and ground-cover triangles with real
// terrain and camera matrices. This is a sampled camera trace. The
// rendering comparison and the real control replay run separately.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
for(const phone of [true,false]){
  const browser=await (phone?webkit:chromium).launch(phone?{}:{executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    await p.addInitScript(()=>{let raf=window.requestAnimationFrame;window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)});
    // 'used' is the original prefix after the distance and capacity
    // checks. Pretend a draw consumes pending ranges on every sample.
    await p.route('**/ground-cover.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('return {reset,add,draw};',`
        let refresh=false;
        (window.bands??=[]).push({mesh,draw,old(){const n=refresh?used:0;refresh=false;return n},get used(){return used}});
        return {reset(){refresh=true;reset()},add,draw};`);
      assert.notEqual(body,source);await r.fulfill({response,body});
    });
    url.searchParams.set('quality',phone?'compact':'full');
    url.hash='bike/-1115/651.55/0';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    const [quality,rows]=await p.evaluate(async()=>{
      const W=await import('./world.js'),T=await import('./lib/three.module.min.js');
      const {cam,player}=ride,f=new T.Frustum(),m=new T.Matrix4();
      let rows=[];
      function run(name,n,pose){
        let prev=0,next=0,full=0,now=0;
        for(let step=0;step<n;step++){
          const [x,z,h,tilt=-7,offset=0]=pose(step),theta=h*Math.PI/180;
          Object.assign(player,{x,z,h:theta});ride.tick(.05);
          cam.position.set(x-offset*Math.sin(theta),W.ground(x,z)+2+offset*.18,z+offset*Math.cos(theta));
          cam.rotation.set(tilt*Math.PI/180,-theta,0,'YXZ');
          cam.fov=65;cam.near=.1;cam.updateProjectionMatrix();cam.updateMatrixWorld();
          f.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
          for(const b of window.bands){
            b.draw(f);const mesh=b.mesh,attr=mesh.instanceMatrix;
            prev+=b.old();next+=(attr.updateRanges[0]?.count||0)/16;
            attr.clearUpdateRanges();mesh.instanceColor.clearUpdateRanges();
            if(mesh.count>b.used)throw Error('Capacity exceeded');
            const faces=mesh.geometry.index.count/3;
            full+=b.used*faces;now+=mesh.count*faces;
          }
        }
        rows.push([name,prev,next,full,now]);
      }
      run('west drive',126,i=>[-1139+.46*i,649+Math.min(5,i*.12),90,-8,5]);
      run('turn',180,i=>[-1110,654,2*i]);
      run('look',180,i=>[-1110,654,90,-50+Math.sin(i/20)*40]);
      run('stop',60,i=>[-1110,654,90,-7]);
      run('park',154,i=>[277,880-i*.28,0,-6,4.8]);
      return [ride.quality,rows];
    });
    assert.equal(quality,phone?'compact':'full');
    const total=[0,0,0,0];
    for(const [label,...counts] of rows){
      console.log(quality,label,...counts);
      counts.forEach((n,i)=>{total[i]+=n});
      assert.ok(counts[3]<=counts[2]);
    }
    const [old,uploaded,full,drawn]=total;
    assert.ok(uploaded>0&&uploaded<old);
    assert.ok(drawn>0&&drawn<full);
  }finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1});
