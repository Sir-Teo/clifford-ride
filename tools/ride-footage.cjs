// Capture new footage from the live bike camera when a landmark changes.
// CHROMIUM_PATH=/usr/bin/chromium node tools/ride-footage.cjs street /tmp/take
// Add a frame index for a single proof. No titles, audio, HUD or photos.
const fs=require('node:fs');
const path=require('node:path');
const {ninthPass,ninthView}=require('../garden-rows.js');

// Frames on the 24 fps edit timeline. X is east, Z south, and yaw is
// clockwise from north. Speeds are in m/s at the slower playback pace.
const shots=[
  // name, frames, east, south, yaw, speed, glance from/to, pitch, light
  ['gate',192,-130.25,-487,-.00547,3.875,.045,.09,-.035,0],
  ['hospital',128,-274,-770.32,1.56588,3.65,-.59,-.95,.074,0],
  ['bridge',128,596.623,-877.5,3.11108,3.825,-.06,-.12,.015,0],
  ['school',128,237.91,-542.4,Math.PI,3.65,-.08,.09,.024,0],
  ['street',320,177.6,-523.86,Math.PI/2,4.015,0,0,-.075,0],
  ['lake',128,557.118,807.982,.79346,2.075,.28,.86,-.022,1],
  ['night',128,595.9,-867,3.11108,3.35,-.28,-.72,-.043,2],
];
// Independent, uncut take east along the boundary between the two
// building types. It has its own player link and no chapter offsets.
const ninth=['ninth',ninthPass.seconds*24,ninthPass.x,ninthPass.z,ninthPass.heading,
  ninthPass.speed,ninthView(0).pan,ninthView(1).pan,ninthView(0).tilt,0];
// Northbound on the straight stretch of 豪景西路, looking across the
// paving circles from the narrow west side to the broad eastern plots.
const haojing=['haojing',288,164.46,478.1,-.000768,2.50,.53,-.53,.145,0];
// The Kornville film cuts once, from a garden lane to the curved
// drive around the shell fountain. The bike follows the arc itself.
const kornville=['kornville',180,-653.3,425.6531,Math.atan2(62.7,.6),2.38,.17,-.66,.162,0];
const pearl=['pearl',108,-593.35+19.45*Math.cos(.35),511+19.45*Math.sin(.35),.35,2.38,.91,1.59,.048,0];
// 海晴居. Round the western bend of the garden walk on 467, then
// cut to the last westbound segment of road 458 facing the fountain.
const haiqing=['haiqing',180,-752,278.39,Math.PI/2+.311,2.28,.645,1.085,.235,0];
const watermark=['watermark',108,-676.3,147.1-36.3*.8/52.4,Math.atan2(-52.4,.8),2.28,.345,.116,.161,0];
// 月明轩. Travel west along the bend, looking up to the right at
// the glazed upper floors. The original take sampled every second frame.
const yueming=['yueming',288,-882,621,Math.atan2(-26.4,1.115),2.2,-.202,-1.28,.165,0];
// 山泉居. Follow the southern drive, then approach the arched
// footbridge from the east and slow to a stop on the garden walk.
const shanquan=['shanquan',180,-1191.286,290,Math.atan2(.4,142.1),2.1,.015,.73,.138,0];
const arch=['arch',108,-1235.5,163,-Math.PI/2,2.1,-.255,-1.027,.081,0];
const hujing=['hujing',288,98.75,342.72,Math.atan2(-239.5,.4),2,-.066,-1.295,.118,0];
// West across the rubber strip, coming to rest opposite the old green sign.
const fulin=['fulin',288,635.58,-208.596,Math.atan2(-255.1,-.9),2.12,.045,1.264,.102,0];
// A fresh 20-second ride over the same ground. The speedometer and
// wheel rotation track the longer take independently of playback rate.
const garden=[...shots.find(s=>s[0]==='street')];
garden[0]='garden';garden[1]=480;garden[5]*=2/3;
// Standalone ride through 千色园. Coast into the paved court, glancing
// first at the green shell on the right, then at the ears on the left.
const qianse=['qianse',384,114.48,-525.7,Math.PI,2.62,0,0,.045,0];
const takes=[...shots,garden,qianse,ninth,haojing,kornville,pearl,haiqing,watermark,yueming,shanquan,arch,hujing,fulin];
function pose(shot,frame){
  const [name,frames,x,z,h,speed,from,to,pitch]=shot;
  const u=frame/frames,span=frames/24;
  const ease=t=>t*t*(3-2*t),q=ease(u);
  let v=speed,distance=speed*frame/24,pan=from+(to-from)*q;
  let tilt=pitch+(name==='gate'?.088:name==='bridge'?.085:0)*q;
  if(name==='qianse'){
    const t=frame/24,ramp=(t,a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
    // Integrate the deceleration between seconds four and twelve.
    // Follow a shallower curve than the path to keep the steering gentle.
    const f=Math.min(1,Math.max(0,(t-4)/8));
    const Z=z+t*speed-1.47*(8*f**3*(1-.5*f)+Math.max(0,t-12));
    // Quintic fade keeps curvature continuous at the court, so that
    // the rider's wrists ease back to level as the bend straightens.
    const sway=Z=>{
      const r=Math.max(0,Math.min(1,(Z-z-12.7)/9));
      return -.4*Math.sin(.505*(Z-z-25.7)+.37)*(1-r**3*(10+r*(6*r-15)));
    };
    const slope=(sway(Z+.01)-sway(Z-.01))/.02;
    const curvature=(sway(Z+.01)-2*sway(Z)+sway(Z-.01))/.0001/(1+slope*slope)**1.5;
    v=(speed-1.47*ease(f))*Math.hypot(1,slope);
    const heading=h-Math.atan(slope);
    // Keep the gaze farther up the path than the steering wheel.
    const right=ramp(t,7.54,10.18),left=ramp(t,10.18,13.12),ahead=ramp(t,13.12,16);
    pan=(heading-h)*.81-.91*right+1.90*left-.99*ahead;
    tilt+=.044*ramp(t,1,5)-.199*right+.14*ahead;
    return {x:x+sway(Z),z:Z,h:heading,v,pan,tilt,
      st:-Math.atan(1.12*curvature),lean:-Math.atan(v*v*curvature/9.81)};
  }
  if(name==='ninth')({pan,tilt}=ninthView(u));
  if(name==='yueming'){
    const turn=ease(Math.min(1,Math.max(0,(u-.025)/.84)));
    pan=from+(to-from)*turn;
    tilt=pitch+.251*turn;
  }
  if(name==='haojing'){
    const turn=ease(Math.min(1,Math.max(0,(u-.188)/.64)));
    pan=from+(to-from)*turn;
    tilt=pitch-.11*Math.sin(Math.PI*turn);
  }
  if(['kornville','pearl','haiqing','watermark','shanquan','arch','hujing','fulin'].includes(name)){
    const turn=ease(Math.min(1,Math.max(0,(u-.055)/.883)));
    pan=from+(to-from)*turn;
    if(name==='fulin')tilt=pitch+.075*turn;
    else if(name==='hujing')tilt=pitch+.203*turn;
    else if(name==='shanquan'||name==='arch')tilt=pitch+(name==='shanquan'?.176:-.045)*turn;
    else if(name==='haiqing'||name==='watermark')tilt=pitch+(name==='haiqing'?.167:-.082)*turn;
    else tilt=pitch-(name==='pearl'?.08:.115)*Math.sin(Math.PI*turn);
    if(name==='watermark'||name==='arch'||name==='fulin'){
      // Integrate the smooth stop over the final 38% of the approach.
      const b=Math.max(0,(u-.62)/.38);
      v=speed*(1-ease(b));
      distance=speed*span*(u-.38*b**3*(1-b/2));
    }
    if(name==='pearl'){
      const a=h-distance/19.45;
      return {x:-593.35+19.45*Math.cos(a),z:511+19.45*Math.sin(a),h:a,v,pan,tilt};
    }
    if(name==='haiqing'){
      // A 26 m radius fits the paved bend without snapping the camera
      // at each survey point. Match steering and lean to the turn.
      const r=26,a=h-distance/r;
      return {x:x+r*(Math.cos(a)-Math.cos(h)),z:z+r*(Math.sin(a)-Math.sin(h)),h:a,v,pan,tilt,
        st:-Math.atan(1.12/r),lean:-Math.atan(v*v/(9.81*r))};
    }
  }
  if(name==='street'||name==='garden'){
    // Integrate the braking curve, so the wheel speed always matches
    // the position. Glance across the street, then look at the gate.
    const b=Math.max(0,(u-.146)/.854);
    v=speed*(1-.97*ease(b));
    distance=speed*span*(u-.97*.854*(b**3-.5*b**4));
    const turn=1-ease(Math.min(1,u/.55));
    const across=1-ease(Math.min(1,Math.abs(u-.462)/.31));
    pan=-Math.atan2(8.4,210-x-distance)*(.12+.88*q)-.48*turn+.396*across;
    tilt+=.139*q+.151*turn;
  }
  return {x:x+Math.sin(h)*distance,z:z-Math.cos(h)*distance,h,v,pan,tilt};
}
module.exports={shots,garden,qianse,ninth,haojing,kornville,pearl,haiqing,watermark,yueming,shanquan,arch,hujing,fulin,pose};

async function capture([name,out,only]){
  const shot=takes.find(([tag])=>name===tag);
  const frame=only===undefined?null:Number(only);
  if(!shot||!out||frame!==null&&(!Number.isInteger(frame)||frame<0||frame>=shot[1]))
    throw Error('Use node tools/ride-footage.cjs '+takes.map(s=>s[0]).join('|')+' output-folder [frame]');
  const files=Array.from({length:shot[1]},(_,i)=>path.join(out,name+'-'+String(i).padStart(4,'0')+'.jpg'));
  const targets=files.filter((_,i)=>frame===null||frame===i);
  if(targets.some(f=>fs.existsSync(f)))throw Error('Choose an empty output folder or a new frame');
  fs.mkdirSync(out,{recursive:true});
  const {chromium}=require('playwright');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
    page.setDefaultTimeout(360000);
    page.on('pageerror',e=>console.error(e.message));
    // Hold the game clock like the manual controls test. The physical bike,
    // steering head, basket, wheels and pedestrians still advance on ticks.
    await page.addInitScript(()=>{
      // Keep startup draws enabled. Sky reflections are rendered into
      // the environment map before the first bike frame is requested.
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
      let seed=34;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    await page.goto(new URL('#overview',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    await page.waitForFunction(()=>document.querySelector('#load.failed')||
      (window.ride&&!document.getElementById('load')));
    if(await page.locator('#load').count())throw Error('Game did not load');
    console.log('Loaded',name);
    await page.evaluate(({first,time,fov})=>{
      const {hop,cam,bike,tick,setTime}=window.ride;
      hop(first.x,first.z,first.h);
      setTime(time);
      cam.fov=fov;cam.updateProjectionMatrix();
      for(let i=0;i<8;i++){bike.v=0;tick(.04)}
    },{first:pose(shot,0),time:shot[9],fov:name==='qianse'?63:71});
    for(let i=0;i<shot[1];i++){
      const write=frame===null||i===frame;
      const jpeg=await page.evaluate(({p,write,curve})=>{
        const {bike,look,tick,R,render}=window.ride;
        Object.assign(look,{x:p.pan,y:p.tilt,t:10});
        Object.assign(bike,{x:p.x,z:p.z,h:p.h,v:p.v});
        if(p.st!==undefined)Object.assign(bike,{st:p.st,lean:p.lean});
        if(curve)Object.assign(bike,{st:-.057,lean:-.018});
        tick(1/24);
        if(!write)return;
        R.shadowMap.needsUpdate=true;render();
        if(R.getContext().isContextLost())throw Error('Lost WebGL context');
        return R.domElement.toDataURL('image/jpeg',.975).split(',')[1];
      },{p:pose(shot,i),write,curve:name==='pearl'});
      if(write){
        fs.writeFileSync(files[i],Buffer.from(jpeg,'base64'),{flag:'wx'});
        console.log(files[i]);
      }
      if(i===frame)break;
    }
  }finally{await browser.close()}
}
if(require.main===module)capture(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1});
