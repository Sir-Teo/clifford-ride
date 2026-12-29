// Local full and phone checks. Seed each route once in the same scene.
// Every leg, including the return from the two hydrants, uses walk input.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const phone=!!process.env.WEBKIT;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    url.searchParams.set('quality',phone?'compact':'full');
    url.hash='haojing';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(async()=>{
      const {roads,at,ground}=await import('./world.js');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      let maxStep=0,turns=0;
      function start(x,z,height){
        Object.assign(b,{x,z,h:Math.PI,y:ground(x,z)+height});
        for(let i=0;i<16;i++)tick(.05);
        maxStep=turns=0;
      }
      function finish(){
        key.w=key.shift=0;
        ride.render();
        return {turns,maxStep,gl:R.getContext().getError()};
      }
      function walk(x,z,straight=false){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        key.w=key.shift=1;
        for(let j=0;j<900;j++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.002){
            if(!walker||walker!==S.getObjectByName('Walker')||ride.player!==b||ride.interior)
              throw Error('Lost the outdoor walker at '+[x,z]);
            return;
          }
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/5.4));
          // A slide around a tree or a parked car can still reach the target.
          if(straight&&Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))>.12*length)
            throw Error('Deflected at '+[b.x,b.z]+' heading for '+[x,z]);
          maxStep=Math.max(maxStep,Math.abs(b.y-y));
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      const lane=roads[498],[[x,z]]=lane.p;
      start(x,z,.15);
      const arms=roads.slice(481,498);
      for(const [x,z] of lane.p){
        walk(x,z);
        const arm=arms.find(t=>t.p[0][1]===z);
        if(!arm)continue;
        const [X,Z]=at(arm,9);
        walk(X,Z);
        if(++turns%4===1)ride.render();
        walk(x,z);
      }
      walk(-444,849.8);
      const western=finish();

      // School stop → 福怡路 zebra → 绿怡南路 → 青怡路 gate and
      // hydrant → the open parking bay at 1101. Retrace every turn.
      const stop=[-498.8,76.7];
      // Stay between the two traffic streams when retracing the long
      // stretch between bays. Leave vehicles and collisions enabled.
      const outward=[
        [-476.9,76.7],[-476.9,90.2],[-335,89.47],[-313.3,89.5],
        [-313.3,107],[-313.3,89.5],[-307.25,89.34],[-307.25,99.86],
        [-307.25,89.34],[-240.66,88.98],[-240.66,99.39]
      ];
      start(...stop,.25);
      for(const [u,v] of [...outward,...outward.slice(0,-1).reverse(),stop]){
        walk(u,v);
        if(++turns%3===1)ride.render();
      }
      const hydrants=finish();

      // North hospital car park, from 601 around the west end to 603.
      // Use the same walker on the centre line and both sides of the aisle.
      const aisle=[[-375,-813.48],[-381.2,-811.8],[-407.6,-805.3],[-427.3,-800.3],
        [-437.8,-797.5],[-446.1,-794.6],[-447.7,-790.3],[-445.2,-786.5],
        [-440.6,-784],[-427.8,-787.44]];
      start(...aisle[0],.15);
      for(const offset of [0,1.2,-1.2]){
        const path=aisle.map(([x,z],i)=>{
          const [u,v]=aisle[i-1]||aisle[i],[a,b]=aisle[i+1]||aisle[i];
          const d=offset/Math.hypot(a-u,b-v);
          return [x+(b-v)*d,z-(a-u)*d];
        });
        walk(...path[0],true);
        for(const [u,v] of [...path.slice(1),...path.slice(0,-1).reverse()]){
          walk(u,v,true);
          if(++turns===6)ride.render();
        }
      }
      const hospital=finish();

      // Use the same avatar and test the two sides of each boarding area.
      function circuit(route,height){
        start(...route[0],height);
        for(const [x,z] of route.slice(1)){
          walk(x,z,true);
          if(++turns===4)ride.render();
        }
        return finish();
      }
      const {corner}=await import('./breeze-kerb.js');
      const breeze=circuit([[46,11.47],[54.87,11.47],[65.7,11.47],[76.9,11.47],
        [76.9,9.1],[76.9,11.47],[65.7,11.47],[48.29,11.47],[48.29,6.02],
        [51.18,6.02],[54.87,6.02],[54.87,7.25],[54.87,6.02],[48.29,6.02],
        [48.29,11.47],[46,11.47]].map(([u,v])=>corner(u,v)),.124);
      const s=-498.79;
      const track=circuit([[s,76.7],[s,70],[-520.51,70],[-520.51,76.6],
        [-520.51,70],[-504.85,70],[-504.85,76.6],[-504.85,70],[s,70],
        [s,67],[-497.56,67],[s,67],[s,62.2],[-497.56,62.2],[s,62.2],[s,76.7]],.26);
      const court=circuit([[-534.8,657.6],[-515.3,657.6],[-509.15,657.6],
        [-509.15,671],[-509.15,689],[-509.15,671],[-509.15,657.6],
        [-515.3,657.6],[-534.8,657.6]],.115);
      return {western,hydrants,hospital,breeze,track,court};
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.western.turns,17);
    assert.ok(result.western.maxStep<.16);
    assert.equal(result.western.gl,0);
    assert.equal(result.hydrants.turns,22);
    assert.ok(result.hydrants.maxStep<.16);
    assert.equal(result.hydrants.gl,0);
    assert.equal(result.hospital.turns,54);
    assert.ok(result.hospital.maxStep<.08);
    assert.equal(result.hospital.gl,0);
    for(const [name,n,height] of [['breeze',15,.05],['track',15,.16],['court',8,.05]]){
      const route=result[name];
      assert.equal(route.turns,n);
      assert.ok(route.maxStep<height,JSON.stringify({name,...route}));
      assert.equal(route.gl,0);
    }
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
