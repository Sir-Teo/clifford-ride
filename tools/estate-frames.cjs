// Build local review frames using the same camera path as #survey links.
// Run against an HTTP server at the project root, after estate_survey.py.
// Nothing fetched from a street-view provider enters the renderer.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const directory=path.resolve(process.env.ESTATE_DIR||'dist/estate');
const html=fs.readFileSync(path.join(directory,'index.html'),'utf8');
const site=JSON.parse(html.split('const site=')[1].split(';\nconst $=')[0]);
const quality=process.env.QUALITY||'compact';
assert(['compact','full'].includes(quality));
const dir=path.join(directory,'frames',quality);
const url=require('./ride-url.cjs')();
const start=Date.now();
const jobs=[];
for(const group of ['r','b'])site[group].forEach(({pose,above},i)=>{
  jobs.push({id:group+i,pose:pose||above,overhead:!pose});
  if(group==='r'){
    const [x,z,b,t,f,a]=pose;
    jobs.push({id:'v'+i,pose:[x,z,b>0?b-180:b+180,t,f,a],overhead:false});
  }
});
fs.mkdirSync(dir,{recursive:true});
const resultPath=path.join(dir,'frames.jsonl');
const prior=new Map();
if(fs.existsSync(resultPath)){
  for(const line of fs.readFileSync(resultPath,'utf8').split('\n')){
    if(!line)continue;
    const {id,pose}=JSON.parse(line);
    prior.set(id,pose.join());
  }
}
const filter=process.env.SELECT&&new RegExp(process.env.SELECT);
const pending=jobs.filter(({id,pose})=>filter?filter.test(id):
  prior.get(id)!==pose.join()||!fs.existsSync(path.join(dir,id+'.jpg')));
pending.sort(({pose:[x,z]},{pose:[u,v]})=>Math.floor(z/160)-Math.floor(v/160)||x-u);

async function run(){
  console.log(quality,pending.length,'of',jobs.length,'frames to render');
  if(!pending.length)return;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:400,height:240},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(m.type()==='error'&&/THREE|shader|WebGL/.test(m.text()))errors.push(m.text().slice(-310));
    });
    await page.addInitScript(()=>{
      const request=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:request(fn);
      let seed=66;
      Math.random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
    });
    // The normal photo menu accepts only named positions. Use the same
    // site lookup and renderer, with a test-only hook for arbitrary cuts.
    await page.route('**/app.js*',async route=>{
      const response=await route.fetch();
      const body=await response.text()+`
window.previewSite=pose=>{
  const next=siteLook('#survey/'+pose.join('/'));
  if(!next)throw Error('Invalid site '+pose);
  sitePreset=next;
  Object.assign(lk,next);Object.assign(goal,next);
  cam.fov=next.fov;cam.updateProjectionMatrix();
  tick(.05);tick(.05);
  R.shadowMap.needsUpdate=true;
  window.ride.render();
  const [x,z,b,t,f,h]=pose;
  const offset=cam.position.distanceTo(new T.Vector3(x,ground(x,z)+h,z));
  const gl=R.getContext();
  if(gl.isContextLost()||gl.getError()||offset>.02||R.info.render.triangles<2)
    throw Error('Bad frame '+pose+' camera error '+offset);
  return {calls:R.info.render.calls,triangles:R.info.render.triangles,
    data:R.domElement.toDataURL('image/jpeg',.86).split(',')[1]};
};`;
      await route.fulfill({response,body});
    });
    url.searchParams.set('quality',quality);
    url.hash='survey/98.7/-292/112/-3/57/2.42';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&window.previewSite&&!document.querySelector('#load'),null,{timeout:90000});
    assert.equal(await page.evaluate(()=>ride.quality),quality);
    let count=0;
    for(const job of pending){
      const {data,...stats}=await page.evaluate(pose=>window.previewSite(pose),job.pose);
      assert.deepEqual(errors,[]);
      const bytes=Buffer.from(data,'base64');
      assert.equal(bytes.readUInt16BE(),0xffd8);
      fs.writeFileSync(path.join(dir,job.id+'.jpg'),bytes);
      fs.appendFileSync(resultPath,JSON.stringify({...job,...stats,bytes:bytes.length})+'\n');
      if(++count%80===0||count===1||count===pending.length)
        console.log(count,job.id,stats.triangles,Math.round((Date.now()-start)/1000)+'s');
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
