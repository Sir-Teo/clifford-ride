import assert from 'node:assert/strict';
import test from 'node:test';
import {Scene,PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {schoolDoor} from '../school-door.js';
import {names} from '../school-entries.js';
import {compass} from '../school-inside.js';

const base=33.081;
const label=id=>names(id).slice(0,2).join(' · ');
function run(compact,check){
  const original=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    rotate(t){g.turn=t}},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const scene=new Scene(),door=schoolDoor(scene,()=>33,compact,33);
  try{check(door,scene,g)}
  finally{
    door.update(0,0,0,0,34.65);
    if(original)globalThis.document=original;else delete globalThis.document;
  }
}

for(const compact of [true,false]){
  test('Lower Elementary keeps open sight lines through the gym and garden links, compact='+compact,()=>run(compact,(door,scene)=>{
    const cam=new PerspectiveCamera(55,1.5,.04,2500);
    function look(x,z,u,v){
      const y=door.level(x,z,base)+1.62;
      door.update(x,z,0,0,y);
      cam.position.set(x,y,z);cam.lookAt(u,y,v);
      assert.ok(door.lower.enclosed(cam));
      scene.updateMatrixWorld(true);
      door.lower.restore();
    }
    const room=id=>scene.getObjectByName(label(id));
    const link=(name,max)=>{
      const group=scene.getObjectByName(name);
      assert.ok(group.visible);
      assert.ok(group.children.length<=4);
      assert.ok(group.children.reduce((n,m)=>n+m.geometry.index.count/3,0)<=max);
      return group;
    };
    function through(parts,x,z,len){
      const ray=new Raycaster(new Vector3(x,cam.position.y,z),new Vector3(0,0,1),0,len);
      ray.layers.enableAll();
      assert.equal(ray.intersectObjects(parts,true).length,0);
    }
    look(307.65,-90,307.2,-65);
    const yard=room('atrium'),gym=room('gym'),sport=link('Gym approach · 体育馆入口',400);
    assert.ok(yard.visible&&gym.visible);
    through([yard,sport,gym],307.2,-77,12);
    look(307.2,-61,307.2,-92);
    assert.ok(room('atrium')===yard&&yard.visible&&sport.visible);
    look(307.2,-61,307.2,-55);
    assert.ok(!yard.visible&&!sport.visible&&gym.visible);
    look(314,-97.3,326,-97.3);
    assert.ok(!room('garden'));
    look(326.5,-97.3,326.5,-84);
    const east=link('Courtyard walk · 花园廊',2100);
    assert.ok(room('garden').visible);
    through([east,room('garden')],326.5,-97.3,6);
    look(326.5,-88,326.5,-72);
    assert.ok(!east.visible&&room('garden').visible);
    for(const id of ['atrium','gym','garden']){
      const p=door.lower.arrival(null,0,id);
      door.update(p.x,p.z,0,0,p.y+1.62);
      assert.equal(door.lower.location(p)?.id,id);
      assert.ok(door.pass(p.x,p.z,null,p.y),[p.x-305.2,p.z+83.4,p.y-base].join(','));
      assert.equal(door.level(p.x,p.z,p.y),p.y);
    }
    door.update(0,0,0,0,34.65);
    for(const id of ['atrium','gym','garden'])assert.ok(!room(id));
    assert.ok(!east.parent&&!sport.parent&&!yard.children.length);
  }));
}

for(const compact of [true,false])test('Return route clears cables, piers and gallery stairs, compact='+compact,()=>run(compact,(door,scene,g)=>{
  door.update(305,-85,0,0,base+1.62);
  const walk=(x,z,h)=>{
    const p={x:305.2+x,z:-83.4+z,y:base+h,h:0,dx:0,dz:0};
    assert.ok(door.pass(p.x,p.z,null,p.y),[p.x-305.2,p.z+83.4,p.y-base].join(','));
    for(let i=0;i<1200;i++){
      const r=door.lower.location(p);
      if(!r){
        assert.ok(p.z< -95.4&&Math.abs(p.x-307.65)<.395);
        return;
      }
      assert.equal(r.id,'atrium');
      compass(g,r,false);
      p.h+=g.turn;
      p.x+=.085*Math.sin(p.h);p.z-=.085*Math.cos(p.h);
      assert.ok(door.pass(p.x,p.z,null,p.y),'obstruction on return from '+[x,z,h]);
      const y=door.level(p.x,p.z,p.y);
      assert.ok(Math.abs(y-p.y)<.07,[p.x,p.z,p.y,y].join(','));
      p.y=y;
    }
    assert.fail('loop on return from '+[x,z,h]);
  };
  for(const [x,z] of [[-9.236,-9.437],[0,0],[-8,-7],[-9.43,3],[9.68,-9],[6.08,6.61],[2,8.64],[-9.43,-12.78]])
    walk(x,z,0);
  for(const height of [3.6,7.2]){
    for(const x of [-9.43,9.43])for(const z of [-8,-1,5])walk(x,z,height);
    walk(-9.89,-11.67,height);
  }
  assert.equal(door.pass(305.2,-73.4,null,base),false,'behind the curved wall');
}));
