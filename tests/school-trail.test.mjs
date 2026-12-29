import assert from 'node:assert/strict';
import test from 'node:test';
import {campusStart,campusFrame} from '../campus-guide.js';
import {trailGuide} from '../school-trail.js';
import {internationalWalk} from '../school-international.js';
import {floors,frontZ,steps,showcaseStops} from '../international-plan.js';

const wing=internationalWalk(null,()=>33,true);
const B=(x,z,level=0,h=0)=>({x,z,y:wing.height(level),h});
const goal=campusStart('#walkto/510').target;
const at=body=>trailGuide(goal,body,wing,'en');

test('the lens presets respect a changed position, pan or tilt',()=>{
  for(const id of ['skylights','dormpath','lightwell','wicket','bend']){
    const a=campusStart('#campus/'+id);
    assert.equal(campusFrame(a,{y:0}),a.photo);
    assert.ok(a.photo.zoom>=.76&&a.photo.zoom<1);
    assert.equal(campusFrame({...a,x:a.x+.32},{y:0}),undefined);
    assert.equal(campusFrame({...a,h:a.h+.3},{y:0}),undefined);
    assert.equal(campusFrame(a,{y:.2}),undefined);
  }
  assert.equal(campusFrame(campusStart('#walkschool'),{y:0}),undefined);
});

test('direct and guided starts for every room stay distinct in both languages',()=>{
  for(const target of showcaseStops){
    const a=campusStart('#walkto/'+target.id),d=campusStart('#showcase/'+target.id);
    assert.equal(a.id,'booth28');
    assert.equal(d,target);
    assert.equal(a.target,target);
    const en=trailGuide(target,a,wing,'en'),zh=trailGuide(target,a,wing,'zh');
    assert.match(en.text,/↑ .*Xueyuan Rd/);
    assert.match(zh.text,/↑ .*学院路/);
    assert.deepEqual(en.line,zh.line);
    const room=floors[target.storey].find(d=>String(d.no)===target.id);
    const door=B(342.56,room.z,target.storey,Math.PI/2);
    const last=trailGuide(target,door,wing,'en');
    assert.equal(last.goal,true);
    assert.deepEqual(last.line.at(-1),[target.x,room.z]);
    assert.match(last.text,/↑ .*Through the door/);
    assert.equal(trailGuide(target,B(target.x,room.z,target.storey),wing,'zh'),undefined);
  }
  assert.equal(campusStart('#walkto/'),undefined);
  assert.equal(campusStart('#walkto/601'),undefined);
  assert.equal(at(B(305,45)),undefined);
});

test('the route crosses at the zebra, passes the narrow gate and turns into the gallery',()=>{
  const path=at(B(233.51,-298.8)).line;
  assert.deepEqual(path.slice(0,6),[[233.51,-298.8],[247.1,-298.8],[247.1,-303.23],
    [258.125,-303.23],[258.125,frontZ],[338.5,frontZ]]);
  assert.equal(at(B(250,-303.23)).goal,false);
  assert.deepEqual(at(B(340.76,frontZ)).line.slice(1),[[340.76,-291.35],[339.48,-291.35],[339.48,-282.15]]);
  assert.match(at(B(347.95,frontZ+2)).text,/Find the door/);
  assert.match(at(B(344.5,frontZ)).text,/Return to the gallery/);
  assert.match(at(B(315,frontZ+10)).text,/Back to the route/);
});

test('the minimap follows each flight to the landing without flipping at the halfway point',()=>{
  for(let level=0;level<4;level++){
    for(let step=0;step<=steps.count;step++){
      const q=step/steps.count,z=frontZ+steps.begin+(steps.end-steps.begin)*q;
      const body=B(339.48,z,level+q,Math.PI);
      const g=at(body);
      assert.equal(g.goal,false);
      assert.match(g.text,new RegExp('↑ .*Up to '+(level+2)+'F'));
      assert.deepEqual(g.line.at(-1),[339.48,-282.15]);
      const down=trailGuide(campusStart('#walkto/105').target,body,wing,'en');
      assert.deepEqual(down.line.at(-1),[339.48,-291.35]);
    }
    const p=at(B(339.48,-282.15,level+1));
    assert.deepEqual(p.line[1],[340.76,-282.15]);
  }
});
