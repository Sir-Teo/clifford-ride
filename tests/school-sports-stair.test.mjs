import assert from 'node:assert/strict';
import test from 'node:test';
import {Scene,Box3,PerspectiveCamera,Vector3,Raycaster} from '../lib/three.module.min.js';
import {schoolDoor} from '../school-door.js';
import {topFloor,axis,stairWell,stairPass,stairY,stairReturn,storey} from '../school-sports-stair.js';
import {hallViews} from '../school-badminton.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const blocks=W.D.buildings;
let shell;
try{
  W.D.buildings=Array(5773).fill(W.D.waterClub).concat([blocks[5773]]);
  W.makeBuildings();shell=W.tops.at(-1);
}finally{W.D.buildings=blocks}
const make=(compact,run)=>{
  const old=globalThis.document,gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    const scene=new Scene(),site=schoolDoor(scene,W.ground,compact);
    run(scene,site,site.level(271,-373.95));
  }finally{if(old)globalThis.document=old;else delete globalThis.document}
};
const route=[[285.1,-379.2],[285.1,axis],[273.48,axis]];
for(let i=0;i<3;i++)route.push([273.48,axis-1.38],[267.62,axis-1.38],[267.62,axis+1.38],[273.48,axis+1.38]);
route.push([273.48,axis],[290,axis]);
const stairName='Sports stair · 体艺楼梯',courtName='Badminton · 四楼羽毛球馆';
const distance=(a,b)=>Math.abs(a-b)<.0005;
test('the centre wall, closed floors, half turns and west doorway are solid outside the route',()=>{
  for(let i=0;i<=3;i++){
    const h=storey*i;
    assert.equal(stairPass(274.76,axis,h),i===0||i===3);
    assert.equal(stairPass(274.76,axis+1.22,h),false);
    assert.equal(stairPass(274.76,axis,h,h+2.35),i===0);
    assert.equal(stairPass(271.2,axis,h),false);
    assert.equal(stairPass(271.2,axis,h,h+1.6),false);
    assert.ok(distance(stairY(273.41,axis,h),h));
    if(i===3)break;
    for(const z of [axis-1,axis,axis+1]){
      assert.ok(stairPass(267.6,z,h+1.7));
      assert.ok(distance(stairY(267.6,z,h+1.7),h+1.7));
    }
    assert.equal(stairPass(270.4,axis-1.36,h,h+.1),false);
  }
  assert.equal(stairPass(271.6,axis+1.36,0),false);
  assert.equal(stairPass(271.6,axis-1.36,topFloor),false);
  assert.deepEqual(stairReturn(267.51,axis+1.4,1.7),[267.59,axis-1.38]);
});
for(const compact of [true,false]){
  test('walk all 66 risers in both directions and recover the same court corridor, compact='+compact,()=>make(compact,(scene,site,y)=>{
    const hall=site.sports;
    assert.ok(distance(y,29.7765));
    const group=n=>scene.getObjectByName(n);
    const stairs=()=>group(stairName),gym=()=>group(courtName);
    const update=(x,z,h)=>site.update(x,z,2,0,h+1.62);
    const camera=new PerspectiveCamera(62,1.4,.07,210);
    update(260,-373.95,y);
    assert.ok(!stairs()&&!gym());
    update(...route[0],y);
    let x=route[0][0],z=route[0][1],foot=y;
    function follow(path){
      for(const [u,v] of path){
        const dx=u-x,dz=v-z,n=Math.ceil(Math.hypot(dx,dz)/.046);
        for(let i=1;i<=n;i++){
          x+=dx/n;z+=dz/n;
          assert.ok(site.pass(x,z,null,foot),[x,z,foot]);
          const h=site.level(x,z,foot);
          assert.ok(Math.abs(h-foot)<.027);
          foot=h;
          update(x,z,foot);
          assert.ok(site.pass(x,z,h+1.66,h),[x,z,h]);
          assert.equal(hall.location({x,y:h,z}).id,h>y+10&&x>=274.8?'hall':'sports');
          if(stairWell(x,z)&&h<y+4)assert.ok(!gym());
        }
      }
    }
    follow(route);
    assert.ok(distance(foot,y+10.2));
    const top=gym(),step=stairs();
    assert.ok(top&&step&&!group('First floor gym · 一楼球场'));
    // Looking across the full gym must still show the stair landing.
    camera.position.set(322,foot+1.6,axis);
    camera.lookAt(270,foot+1.6,axis);
    update(322,axis,foot);
    assert.ok(hall.enclosed(camera)&&step.visible&&top.visible);
    scene.traverse(m=>assert.ok(!m.isPointLight));
    hall.restore();
    camera.lookAt(329,foot+1.6,axis);hall.enclosed(camera);
    assert.equal(step.visible,false);
    assert.equal(top.visible,true);
    hall.restore();
    // The opening on 4F occupies a different position than the ground
    // floor L-shaped corridor directly below the northern tramline.
    assert.equal(site.pass(274.88,axis+.99,null,foot),false);
    assert.equal(site.pass(277.56,axis,null,foot),true);
    assert.equal(site.pass(299.8,-386.1,null,foot),false,'badminton net');
    assert.equal(site.pass(277.56,-386.1,null,foot),true,'west aisle');
    for(const [i,[a,h,b]] of hallViews.entries()){
      const t=hall.shots.hall[i];
      assert.ok(t[0]===a&&t[2]===b&&distance(t[1],foot+h-34.4));
    }
    const disposal=[];
    top.traverse(m=>{if(m.isMesh)m.geometry.addEventListener('dispose',()=>disposal.push(1))});
    follow([...route].reverse());
    assert.ok(distance(foot,y));
    assert.ok(!gym()&&disposal.length===9);
    update(271,-373.95,y);
    assert.ok(!stairs());
  }));
}

for(const compact of [true,false])test('fourth floor clears the timber gym, fits under the roof and meets the top step, compact='+compact,()=>make(compact,(scene,site,y)=>{
  const walk=site.sports;
  const group=name=>scene.getObjectByName(name);
  const mount=(x,z,h)=>{site.update(x,z,0,0,h+1.62);scene.updateMatrixWorld(true)};
  const info=name=>{
    const root=group(name);
    assert.ok(root,name);
    let count=0,draw=0,pixels=0;
    const bounds=new Box3().setFromObject(root);
    root.traverse(m=>{
      if(!m.isMesh)return;
      count+=m.geometry.index.count/3;draw++;
      const image=m.material.map?.image;
      if(image)pixels+=image.width*image.height;
    });
    return {root,bounds,count,draw,pixels};
  };
  const ray=new Raycaster();
  ray.layers.set(walk.layer);
  const first=(things,from,to)=>{
    ray.set(new Vector3(...from),new Vector3(...to));
    return ray.intersectObjects(things,true)[0]?.point;
  };
  mount(285.1,-379.2,y);
  const timber=info('First floor gym · 一楼球场');
  mount(285.1,axis,y);
  const stair=info(stairName),passage=info('Court passage · 球场走廊'),lobby=info('Recreation Center · 体艺综合楼');
  for(const d of [1,-1]){
    const from=d===1?-390:-381;
    const obstruction=first([lobby.root,passage.root],[285.1,y+1.65,from],[0,0,d]);
    assert.ok(!obstruction||Math.abs(obstruction.z-from)>8.99);
  }
  // From both ends of the lower connecting corridor, verify that no
  // original walls, beams or bench backs span the new openings.
  for(const z of [axis-.62,axis,axis+.62])for(const s of [1,-1]){
    const from=s>0?273.48:285.1;
    const wall=first([stair.root,passage.root],[from,y+1.64,z],[s,0,0]);
    assert.ok(!wall||Math.abs(wall.x-from)>11.61);
  }
  for(let i=0;i<66;i++){
    const s=Math.floor(i/11)%2?1:-1;
    const x=270.47+s*(i%11-5)*.3,z=axis+s*1.38,h=y+(i+1)*storey/22;
    const tread=first([stair.root],[x,h+.23,z],[0,-1,0]);
    assert.ok(distance(tread.y,h),'tread '+i);
    const above=first([stair.root],[x,h+.23,z],[0,1,0]);
    assert.ok(above&&above.y-h>2.62,'headroom '+i);
  }
  const p=walk.arrival(null,0,'hall');
  mount(p.x,p.z,p.y);
  const gym=info(courtName);
  assert.equal(walk.location(p).id,'hall');
  assert.ok(site.pass(p.x,p.z,null,p.y)&&distance(p.y,y+topFloor));
  assert.ok(timber.bounds.max.y<gym.bounds.min.y);
  for(const {bounds:{min,max}} of [gym,stair,passage]){
    assert.ok(max.y<shell.top,[max.y,shell.top]);
    assert.ok(W.inside(shell.p,min.x,min.z)&&W.inside(shell.p,max.x,max.z));
  }
  for(const s of [-1,1]){
    const x=s>0?273.53:306;
    const wall=first([stair.root,gym.root],[x,p.y+1.64,axis],[s,0,0]);
    assert.ok(!wall||Math.abs(wall.x-x)>32.46);
  }
  const plaster=first([stair.root],[273,p.y+1.33,axis+1.5],[1,0,0]);
  const lining=first([gym.root],[273,p.y+1.33,axis+1.5],[1,0,0]);
  assert.ok(plaster.x+.02<lining.x,'no coincident wall surfaces on the landing');
  // One extra batch each for panes that follow the hour, apart from the lamps.
      // Four drinking fountains, one on each landing, add about 1,100 triangles.
      assert.ok(stair.count+passage.count<7200&&stair.draw+passage.draw<=10,[stair.count+passage.count,stair.draw+passage.draw].join(' '));
  assert.ok(gym.count<39000&&gym.draw===9);
  assert.ok(stair.pixels+passage.pixels<=327680);
  mount(233,-311,y);
  for(const name of [courtName,stairName,lobby.root.name,passage.root.name])assert.ok(!group(name));
}));
