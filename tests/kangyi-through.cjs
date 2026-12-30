// One dry drive from 祈福大道 around 康怡居 and back. Use the normal
// Drive starter sedan. No moving traffic, parked cars and walls stay solid.
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async save=>{
    const W=await import('./world.js');
    const {driving,player,veh,key,cam,R}=ride;
    veh.length=0;
    if(!driving.enter(player,{x:-123,z:503,h:0},0)||player.on?.r.i!==17)throw Error('Avenue start');
    const c=driving.car,shots={};
    // Check both actual side walls independently of the car's road limits.
    for(const z of [481.34,485.5])if(ride.clearFoot(-175.55,z,.25))
      throw Error('Missing booth collision at '+z);
    // Trace the long one-way arc of 447 from the 21 junction to 619.
    const ring=W.roads[447].p;
    const path=[[c.x,c.z],[c.x,487],[c.x-.6,482],[-124,479.2],[-128,478.2],
      [-135,478.25],[-160,477.52],[-168,479.25],[-180,479.7],[-224,479.7],[-230,478.6],
      ...ring.slice(14,-1),...ring.slice(0,12),[-230,488.8],[-222,489.94],
      [-186,489.74],[-169,489.64],[-147,488.42],[-129,488.33],[-122,488.33],[-116,488.33]];
    const checkpoints=[[-125,478.2,17],[-175.55,478.4,21],[-230,478.6,21],
      [-247.5,468.9,447],[-262.2,483.8,447],[-247.4,498.6,447],
      [-230,488.8,619],[-175.55,488.54,619],[-125,488.3,17]];
    let idx=1,distance=0,visited=0;
    for(let i=0;i<1800;i++){
      // Project onto the current segment, aim 6.5 m ahead along the path.
      while(idx<path.length-1){
        const [x,z]=path[idx],[a,b]=path[idx-1];
        if((x-c.x)*(x-a)+(z-c.z)*(z-b)>0)break;
        idx++;
      }
      let [x,z]=path[idx],[a,b]=path[idx-1],u=x-a,v=z-b,len=Math.hypot(u,v);
      let d=6.5-((x-c.x)*u+(z-c.z)*v)/len,j=idx;
      while(d>0&&j<path.length-1){
        [a,b]=path[j];[x,z]=path[++j];u=x-a;v=z-b;len=Math.hypot(u,v);d-=len;
      }
      const angle=Math.atan2(x+u*d/len-c.x,c.z-z-v*d/len)-c.h;
      const steer=Math.max(-1,Math.min(1,2.3*Math.sin(angle)-.45*c.steer));
      const prevX=c.x,prevZ=c.z,brake=visited>=8&&c.x> -125;
      key.w=brake?0:.22;key[' ']=brake;
      key.a=Math.max(0,-steer);key.d=Math.max(0,steer);
      ride.tick(.05);
      const step=Math.hypot(c.x-prevX,c.z-prevZ);
      if(step>.23||Math.hypot(c.x-player.x,c.z-player.z)>.001||(!brake&&(!c.v||c.brake)))
        throw Error('Lost continuous drive '+[i,c.x,c.z,step,player.on?.r.i]);
      distance+=step;
      if(visited<checkpoints.length){
        const [X,Z,id]=checkpoints[visited];
        if(player.on?.r.i===id&&Math.hypot(c.x-X,c.z-Z)<(id===17?2.55:1.65)){
          if([1,4,7].includes(visited)){
            ride.render();
            const q=cam.position.clone().set(c.x,c.y+.75,c.z).project(cam);
            if(Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))>1||R.getContext().getError())
              throw Error('Camera '+id);
            if(save)shots[id]=R.domElement.toDataURL('image/jpeg',.9).split(',')[1];
          }
          visited++;
        }
      }
      if(!c.v)break;
    }
    key.w=key.a=key.d=0;key[' ']=false;
    if(visited!==checkpoints.length||c.v||player.on?.r.i!==17||!driving.exit(player))
      throw Error('Missed checkpoint or foot exit '+[visited,c.x,c.z,player.on?.r.i]);
    return {quality:ride.quality,distance,visited,shots};
  },!!process.env.SHOTS);
  assert.equal(report.quality,quality);
  assert.ok(report.distance>315&&report.distance<321);
  if(process.env.SHOTS)for(const [id,jpeg] of Object.entries(report.shots))
    require('node:fs').writeFileSync(require('node:path').join(process.env.SHOTS,quality+'-kangyi-'+id+'.jpg'),Buffer.from(jpeg,'base64'));
  console.log(quality,report.visited,'checkpoints',report.distance.toFixed(2),'m');
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-123/503/0',[check],true,1);
