import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Scene,Vector3} from '../lib/three.module.min.js';
import {schoolDoor} from '../school-door.js';
import {names,doorFor} from '../school-entries.js';
import {passageX as X,passageRooms,passageWidth,fairZ} from '../school-passage.js';

const y=33.464;
function run(compact,check){
  const original=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const scene=new Scene(),door=schoolDoor(scene,()=>33,compact,33);
  try{check(door,scene)}
  finally{
    door.update(0,0,0,0,y+1.6);
    if(original)globalThis.document=original;else delete globalThis.document;
  }
}
const gallery='Reading Month · 阅读月';
const label=id=>names(id).slice(0,2).join(' · ');
for(const compact of [true,false]){
  test('Lower Elementary passage, clear sills and return to courtyard, compact='+compact,()=>run(compact,(door,scene)=>{
    const visit=(x,z,h=1.6)=>door.update(x,z,0,0,y+h);
    visit(X,-105.1,25);
    const hall=scene.getObjectByName(gallery);
    assert.ok(hall);
    assert.ok(!scene.getObjectByName(label('library')),'no rooms on a flyover');
    assert.ok(hall.children.length<=7);
    // Tile joints, tilted sashes, bins and the first-aid sign added 1,700.
    const size=hall.children.reduce((n,m)=>n+m.geometry.index.count/3,0);
        assert.ok(size<5200,String(size));
    assert.equal(door.pass(X+1.46,fairZ),false);
    for(const {id,z,h} of passageRooms){
      if(!passageWidth[id])continue;
      const {x}=doorFor(id),s=Math.sign(h);
      assert.ok((x-X)*s>2);
      visit(X,z);
      const room=scene.getObjectByName(id==='garden'?'Courtyard walk · 花园廊':label(id));
      scene.updateMatrixWorld(true);
      for(const off of [-.28,0,.28]){
        const ray=new Raycaster(new Vector3(X,y+1.56,z+off),new Vector3(s,0,0),0,3.5);
        ray.layers.enableAll();
        assert.equal(ray.intersectObjects([room,hall],true).length,0,id+' sight line');
      }
      for(let i=0;i<=80;i++){
        const a=X+s*i*.05;
        assert.ok(door.pass(a,z),id+' blocked at '+a);
        assert.ok(door.pass(a,z,y+1.69));
        assert.equal(door.level(a,z,y),y);
      }
      assert.equal(door.pass(x,z,y+2.55),false);
      for(const side of [-1,1])assert.equal(door.pass(x,z+side*passageWidth[id]),false);
      const p=door.lower.arrival(null,0,id);
      assert.equal(door.lower.location(p)?.id,id);
      assert.ok(door.pass(p.x,p.z));
      visit(X,-115);
      assert.ok(scene.getObjectByName(room.name)===room,'keeps a previously seen room');
    }
    visit(X,-90);
    for(const id of Object.keys(passageWidth))assert.ok(!scene.getObjectByName(label(id)));
  }));
  test('return to the classroom sheds hidden side rooms and retains a diagonal view, compact='+compact,()=>run(compact,(door,scene)=>{
    const camera=new PerspectiveCamera(60,1.6,.05,300);
    const look=(x,z,tz)=>{
      door.update(x,z,0,0,y+1.62);
      camera.position.set(x,y+1.62,z);camera.lookAt(X,y+1.62,tz);
      door.lower.enclosed(camera);
      door.lower.restore();
    };
    const room=id=>scene.getObjectByName(label(id));
    for(const z of [-99.57,-105.1,-112.77,-115])look(X,z,-127);
    const visited=['music','library','clinic'].map(room);
    assert.ok(visited.every(r=>r&&!r.visible));
    look(X,-120,-127);
    assert.ok(visited.every(r=>!r.parent&&!r.children.length));
    look(X-1.36,-120,-115.5);
    const library=room('library');
    assert.ok(library?.visible);
    for(let i=0;i<4;i++){
      look(X-1.36,-120,-115.5);
      assert.equal(room('library'),library);
    }
  }));
  test('Lower Elementary keeps the right end of the passage visible, compact='+compact,()=>run(compact,(door,scene)=>{
    const camera=new PerspectiveCamera(52,1.5,.05,1000),lower=door.lower;
    const aim=(x,z,tx,tz)=>{
      door.update(x,z,0,0,y+1.63);
      camera.position.set(x,y+1.63,z);camera.lookAt(tx,y+1.63,tz);
      return lower.enclosed(camera);
    };
    for(const [z,to] of [[-111,-87],[-106,-134],[-121,-88],[-120,-137]]){
      const south=to>z;
      assert.equal(aim(X+.48,z,X,to),south);
      if(south){
        assert.ok(scene.getObjectByName(label('atrium')).visible);
        lower.restore();continue;
      }
      const outside=lower.street(camera.position);
      assert.ok(outside.containsPoint(new Vector3(X,y+1.63,to)));
      assert.equal(outside.containsPoint(new Vector3(X+10,y+1.63,to)),false);
      lower.restore();
    }
    const z=doorFor('library').z;
    assert.equal(aim(X,z+2.4,X+3,z),true);
    const hall=scene.getObjectByName(gallery);
    assert.ok(scene.getObjectByName(label('library')).visible);
    assert.ok(hall.visible);
    assert.ok(aim(X+6,z,X+10,z));
    assert.equal(hall.visible,false);
    assert.ok(aim(X+6,z,X,z));
    assert.ok(hall.visible);
    lower.restore();
  }));
}
