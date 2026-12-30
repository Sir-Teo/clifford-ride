// Evaluate the same street placement used by Walk for every low survey
// in the guide. Position tests do not establish a complete walking route.
// Then exercise the deck, which shares its x,z coordinates with the garage.
const fs=require('node:fs'),assert=require('node:assert/strict');
const hashes=[...new Set(fs.readdirSync('docs').filter(f=>f.endsWith('.md')).flatMap(f=>
  Array.from(fs.readFileSync('docs/'+f,'utf8').matchAll(/#survey\/[-.\d/]+/g),a=>a[0])))];
const {webkit,chromium}=require('playwright');
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname));
async function audit(phone){
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce',locale:'en'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const f=window.requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==='frame'?0:f(cb);
    });
    await p.route('**/app.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('window.ride={','window.ride={surveyFoot,onPier,safeStart,placePlayer,clearFoot,blocked,deck,siteLook,');
      assert.notEqual(source,body);await r.fulfill({response,body});
    });
    url.searchParams.set('quality',phone?'compact':'full');
    url.hash='survey/262.7/-462/270/-2/60/6.4';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const report=await p.evaluate(async hashes=>{
      const W=await import('./world.js'),estate=W.pts(W.D.estate[0]);
      const {surveyFoot,onPier,safeStart,clearFoot,blocked,deck,siteLook}=ride;
      const rail=safeStart({x:300,z:-579.7,h:0},true);
      if(!deck.safe(rail.x,rail.z)||Math.hypot(rail.x-300,rail.z+579.7)>2)
        throw Error('Trapped at '+JSON.stringify(rail));
      const counts={rail,tested:0,exact:0,offset:0,bank:0,publicSide:0,other:[],unsafe:[]};
      for(const hash of hashes){
        const [x,z,,,f,h]=hash.slice(8).split('/').map(Number),point=siteLook(hash);
        if(!point||!f||h>8||!W.inside(estate,x,z))continue;
        counts.tested++;
        const pos=surveyFoot(point,W.ground(x,z)+h);
        if(!pos){counts.other.push([x,z]);continue}
        const {x:a,z:b}=safeStart(pos),dist=Math.hypot(a-x,b-z);
        const upper=deck.contains(a,b)&&a>258.5;
        if(upper?!deck.safe(a,b):!clearFoot(a,b,.3)||blocked(a,b)||W.inWater(a,b)&&!onPier(a,b))
          counts.unsafe.push(hash);
        if(dist<.001)counts.exact++;
        else if(dist<=4.001)counts.offset++;
        else if(a===785.4&&b===-791)counts.bank++;
        else if((a===-499.6&&Math.abs(b-z)<=3&&x>=-512&&x<=-506&&z>=367&&z<=461)||
                (a===-174.1&&b===491.85&&x===-171&&z===502))counts.publicSide++;
        else throw Error('Unexpected offset '+hash);
      }
      return counts;
    },hashes);
    console.log(phone?'compact':'full',report);
    assert.deepEqual(report.unsafe,[]);
    assert.ok(report.exact>1000&&report.bank>=3);
    assert.equal(report.publicSide,5);
    assert.deepEqual(report.other,[]);
    const press=id=>phone?p.tap('#'+id):p.click('#'+id);
    const tick=()=>p.evaluate(()=>{
      for(let i=0;i<12;i++)ride.tick(.05);
      ride.render();
      const {x,y,z}=ride.player;
      if(ride.R.getContext().getError())throw Error('WebGL');
      return [ride.mode,x,y,z,document.getElementById('bDrive').hidden];
    });
    await press('bRideHere');await tick();
    await p.evaluate(()=>{
      const {key,player:b,tick}=ride;
      if(Math.hypot(b.x-262.7,b.z+462)>.02)throw Error('Track landing '+[b.x,b.z]);
      key.w=key.shift=1;
      for(let i=0;i<60&&b.x>254.121;i++)tick(Math.min(.05,(b.x-254.12)/5.4));
      key.w=key.shift=0;
      if(Math.abs(b.x-254.12)>.02)throw Error('Stand access '+b.x);
    });
    for(const upper of [true,false]){
      if(!upper)await p.evaluate(()=>ride.placePlayer({x:254.12,z:-535,h:Math.PI/2,precise:true}));
      const before=await tick();
      await press('bMap');assert.equal((await tick())[0],'air');
      await press('bRideHere');
      const after=await tick();
      console.log(upper?'stands':'garage',before,after);
      assert.deepEqual(after.slice(0,2),before.slice(0,2));
      assert.ok(Math.abs(after[2]-before[2])<1e-6);
      assert.deepEqual(after.slice(3),before.slice(3));
      assert.equal(before[4],upper);
      assert.equal(before[2]>27,upper);
    }
    // The same six paths should have a local description in either
    // language instead of the generic grass message. Stage them separately.
    for(const [x,z,en,zh] of [[-291,-238.2,'Kettle fountain','茶壶喷泉'],
      [-200.78,-289.88,'6th St garden','六街花园'],[-185.65,-544.45,'10th Street','十街'],
      [-1202.5,350.9,'9th St','九街'],[-104,33.9,'Garden seats','林下长椅'],
      [353.4,390.5,'North shore shelter','北岸凉亭']]){
      await p.evaluate(([x,z])=>ride.placePlayer({x,z,h:0,precise:true}),[x,z]);
      await tick();
      for(const expected of [en,zh]){
        const label=await p.locator('#zone').textContent();
        console.log(x,z,label);
        assert.equal(label,expected);
        await p.evaluate(()=>document.getElementById('bLang').click());
        await tick();
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
audit(!!process.env.WEBKIT).catch(e=>{console.error(e);process.exitCode=1});
