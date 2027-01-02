// Enter Banshan from Funing Road and walk all three tower returns.
// Separately approach Mingjia from the west and climb the north steps.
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
    url.searchParams.set('quality',phone?'compact':process.env.QUALITY||'full');
    url.hash='lakeplaza';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(async()=>{
      const {ground}=await import('./world.js');
      const {player:b,key,tick,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      let distance=0,steps=0,drift=0,maxStep=0;
      function walk(x,z){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        key.w=key.shift=1;
        for(let i=0;i<500;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.005){
            key.w=key.shift=0;
            for(let j=0;j<8;j++)tick(.05);
            return;
          }
          b.h=Math.atan2(x-b.x,b.z-z);
          const u=b.x,v=b.z,y=b.y;
          tick(Math.min(.05,d/7.1));
          const offset=Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length;
          const move=Math.hypot(u-b.x,v-b.z),step=Math.abs(y-b.y);
          if(!Number.isFinite(step+offset)||offset>.15||move>.28||step>.215)
            throw Error('Unstable passage at '+[b.x,b.z]+' toward '+[x,z]+' step '+step+' drift '+offset);
          maxStep=Math.max(maxStep,step);
          drift=Math.max(drift,offset);
          distance+=move;
          steps++;
        }
        throw Error('Stopped at '+[b.x,b.z]+' toward '+[x,z]);
      }
      function circuit(x,z,h,points){
        Object.assign(b,{x,z,h,y:ground(x,z)});
        for(let i=0;i<15;i++)tick(.05);
        for(const [u,v,view] of points){
          walk(u,v);
          if(view)ride.render();
          if(typeof view==='number'&&Math.abs(b.y-view)>.04)
            throw Error('Landing height '+b.y+' expected '+view);
        }
        walk(x,z);
        ride.render();
      }
      // Pass the stepped basin, take the stone stairs to the swans,
      // and walk back to the forecourt. Check both static channels too.
      circuit(1176.5,224,Math.PI/2,[
        [1185,224],[1194,224],[1194,221.4],[1208,221.4],[1208,228,'gate'],
        [1208,236,32.81],[1204,236,32.81],[1204,243],[1185,243],[1185,228],[1185,224]
      ]);
      for(const x of [1211.4,1213.1])circuit(x,227,Math.PI,[[x,235,32.81]]);
      const approachDistance=distance;
      // Leave 天湖一街 on the diagonal bands and turn at the entrance sign
      // for the shelter. Test both sides of the earlier path join.
      const paved=(x,z,h=.086)=>[x,z,ground(x,z)+h];
      circuit(1244.2,223,Math.PI*1.4,[
        paved(1241,223.9),paved(1232,226.7),paved(1217,226.7),
        paved(1227.9,226.7),paved(1227.9,243,.11),paved(1227.9,256.5,.11),
        paved(1224,256.5,.11),paved(1224,260.5,.11),paved(1224,243,.11),paved(1224,237,.10),
        paved(1227.9,226.7),paved(1232,226.7),paved(1241,223.9)
      ]);
      const returnDistance=distance-approachDistance;
      // Go up to each pair of doors, then retrace to the same path.
      const door=(x,z,u,v,label)=>[[x,z],[u,v,label],[x,z]];
      circuit(1174.7,243,Math.PI/2,[
        [1193.7,243,32.81],[1205.95,243],[1214.3,243,31.46],[1224,243],
        [1224,268],[1223,274],[1223,282],[1209,301],[1220,303],[1237,316],[1237,324],
        ...door(1228.3,337.15,1224.69,334.10,26.823),[1216,349],[1209,349],[1183,331],[1175,335],
        [1166,352],[1152,361],[1142,357],[1129,357],...door(1116.1,369.3,1119.41,372.70,35.513),
        [1104,382],[1104,390],[1119,406],[1131,406],[1147,387],[1157,376],
        [1150,367],[1142,357],[1145,349],[1141,336],[1164,313],[1176,300],
        [1168,288],[1168,274],[1172,274],[1176,270],...door(1183.31,280.21,1186.96,283.25,33.39),
        [1176,270],[1183,255],[1183,243]
      ]);
      const a=21.3*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      const at=(u,v,h)=>[960+c*u-s*v,-572+s*u+c*v,h];
      circuit(...at(-46,-46.7,Math.PI/2+a),[
        at(-23.4,-46.7,'approach'),at(-23.4,-37.5,47.2),at(-23.4,-33.8,47.2),
        at(-23.4,-37.5),at(-23.4,-46.7,'return')
      ]);
      return {distance,approachDistance,returnDistance,steps,maxStep,drift,same:!!walker&&walker===S.getObjectByName('Walker'),
        gl:R.getContext().getError()};
    });
    assert.deepEqual(errors,[]);
    assert.ok(Math.abs(result.approachDistance-138.2)<.02,'North approach '+result.approachDistance);
    assert.ok(Math.abs(result.returnDistance-127.713)<.02,'East return '+result.returnDistance);
    const original=result.distance-result.approachDistance-result.returnDistance;
    assert.ok(result.same&&original>705&&original<707,JSON.stringify(result));
    assert.equal(result.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
