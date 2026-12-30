// Walk up to the Mingjia portal, return to the street, then inspect the other wing.
const assert=require('node:assert/strict');
async function check(page,quality){
  if(process.env.SOUTH){
    await page[quality==='compact'?'tap':'click']('#bRideHere');
    const start=await page.evaluate(()=>{
      for(let i=0;i<30;i++)ride.tick(.05);
      return [ride.mode,ride.player.x,ride.player.z];
    });
    assert.ok(start[0]==='ride'&&Math.hypot(start[1]-925.71,start[2]+513.64)<.01,JSON.stringify(start));
  }
  const result=await page.evaluate(async shots=>{
    const {player:b,tick,key,render,R,S}=ride;
    const walk=S.getObjectByName('Walker');
    let distance=0,step=0;
    const pair=ride.life.estate.filter(o=>o.path.area==='mingjia');
    if(pair.length!==2)throw Error('Missing landing visitors');
    for(const {path:{x,z}} of pair){
      if(!ride.clearFoot(x,z,.35)||Math.abs(ride.surf(x,z)-47.2)>.01)
        throw Error('Obstructed landing '+[x,z]);
    }
    const frames=[];
    function inspect(x,z){
      key.w=key.shift=0;
      b.h=Math.atan2(x-b.x,b.z-z);
      for(let i=0;i<18;i++)tick(.05);
      render();render();
      const {calls,triangles}=R.info.render;
      frames.push({calls,triangles,photo:shots.capture?R.domElement.toDataURL('image/jpeg',.9):null});
      if(R.getContext().getError()||!walk||walk!==S.getObjectByName('Walker'))throw Error('Render failure');
    }
    function go(x,z){
      key.w=key.shift=1;
      const length=Math.hypot(x-b.x,z-b.z);
      for(let i=0;i<Math.ceil(length/.27)+12;i++){
        const d=Math.hypot(x-b.x,z-b.z);if(d<.01){distance+=length;return}
        b.h=Math.atan2(x-b.x,b.z-z);const y=b.y;
        tick(Math.min(.05,d/5.4));step=Math.max(step,Math.abs(b.y-y));
      }
      throw Error('Blocked at '+[b.x,b.z]+' heading to '+[x,z]);
    }
    const angle=21.3*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
    const at=(u,v)=>[960+c*u-s*v,-572+s*u+c*v];
    if(shots.south){
      inspect(...at(-19,41));
      go(931.65,-511.1);inspect(...at(-9,42));
      go(925.71,-513.64);
    }else{
      go(...at(-23.4,-46.7));inspect(...at(-23.4,-33));
      go(...at(-23.4,-37.5));inspect(...at(-23.4,-33));
      go(...at(-23.4,-33.8));go(...at(-23.4,-35.3));
      go(...at(-40,-35.3));go(...at(-40,-24));inspect(...at(-38.4,-23.2));
      if(!pair.every(o=>o.visible))throw Error("Visitors missing on approach");
      inspect(...at(-36,-17.5));
      go(...at(-40,-17.5));inspect(...at(-36,-17.5));
      go(...at(-36.9,-17.5));
      if(Math.abs(b.y-47.2)>.04)throw Error('Missed landing');
      go(...at(-40,-17.5));go(...at(-40,-35.3));go(...at(-23.4,-35.3));
      go(...at(-23.4,-46.7));go(...at(-46,-46.7));
      // Follow 268 to the turn onto 567, then return via the same pavement.
      const view=[901,-537],turn=[894.45,-537];
      const path=[[932.57,-632.62],turn,view,turn,[887.84,-520.25],[889,-520],
        [924.3,-504.9],[925.71,-513.64],[931.65,-511.1]];
      for(const waypoint of path){
        go(...waypoint);
        if(waypoint===view)inspect(...at(-42,37.5));
      }
      inspect(...at(-9,42));
      for(const p of path.slice(0,-1).reverse())if(p!==view)go(...p);
    }
    return {distance,step,frames};
  },{south:!!process.env.SOUTH,capture:!!process.env.SHOTS});
  for(const [i,r] of result.frames.entries()){
    if(r.photo)require('node:fs').writeFileSync(process.env.SHOTS+'/'+quality+i+'.jpg',Buffer.from(r.photo.split(',')[1],'base64'));
    delete r.photo;
  }
  console.log(quality,result);
  assert.ok(result.distance>(process.env.SOUTH?12:470)&&result.step<.14);
}
require('./drive-fixture.cjs')(process.env.SOUTH?'survey/925.71/-513.64/21/22/65/1.7':'bike/934.106/-632.219/0',[check]);
