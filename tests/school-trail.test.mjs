import assert from 'node:assert/strict';
import test from 'node:test';
import {campusStart,campusFrame} from '../campus-guide.js';
import {trailGuide} from '../school-trail.js';
import {internationalWalk} from '../school-international.js';
import {floors,frontZ,steps,showcaseStops} from '../international-plan.js';
import {toCampus} from '../international-axis.js';

const wing=internationalWalk(null,()=>33,true);
const B=(x,z,level=0,h=0)=>({x,z,y:wing.height(level),h});
const gallery=(u,v,level=0,h=0)=>({...toCampus(u,v),y:wing.height(level),h});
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
    const door=gallery(342.56,room.z,target.storey);
    const last=trailGuide(target,door,wing,'en');
    assert.equal(last.goal,true);
    assert.deepEqual(last.line.at(-1),[door.x,target.z]);
    assert.match(last.text,/↑ .*Through the door/);
    assert.equal(trailGuide(target,B(target.x,target.z,target.storey),wing,'zh'),undefined);
  }
  assert.equal(campusStart('#walkto/'),undefined);
  assert.equal(campusStart('#walkto/601'),undefined);
  assert.equal(at(B(305,45)),undefined);
});

test('the route crosses at the zebra, passes the narrow gate and turns into the gallery',()=>{
  const path=at(B(233.51,-298.8)).line;
  assert.deepEqual(path.slice(0,8),[[233.51,-298.8],[247.1,-298.8],[247.1,-303.23],
    [258.125,-303.23],[258.125,-307.75],[304.5,-307.75],[304.5,-327],[304.5,-329.26]]);
  assert.equal(at(B(250,-303.23)).goal,false);
  assert.match(at(B(300,-307.75,0,Math.PI/2)).text,/↑ .*Across the plaza/);
  assert.match(at(B(304.5,-307.75,0,Math.PI/2)).text,/← .*Enter the building/);
  assert.match(at(B(304.5,-327)).text,/↑ .*Into the lobby/);
  assert.deepEqual(at(B(304.5,-329.26)).line.slice(1),[[320.9,-329.26],[320.9,-327.98],[330.1,-327.98]]);
  assert.match(at(B(292.45,-336.45)).text,/Find the door/);
  assert.match(at(B(290.45,-333)).text,/Return to the gallery/);
  assert.match(at(B(315,-297.75)).text,/Back to the route/);
});

test('the minimap follows each flight to the landing without flipping at the halfway point',()=>{
  for(let level=0;level<4;level++){
    for(let step=0;step<=steps.count;step++){
      const q=step/steps.count,z=frontZ+steps.begin+(steps.end-steps.begin)*q;
      const body=gallery(339.48,z,level+q,Math.PI/2);
      const g=at(body);
      assert.equal(g.goal,false);
      assert.match(g.text,new RegExp('↑ .*Up to '+(level+2)+'F'));
      assert.deepEqual(g.line.at(-1),[330.1,-327.98]);
      const down=trailGuide(campusStart('#walkto/105').target,body,wing,'en');
      assert.deepEqual(down.line.at(-1),[320.9,-327.98]);
    }
    const p=at(B(330.1,-327.98,level+1));
    assert.deepEqual(p.line[1],[330.1,-329.26]);
  }
});

test('following the next campus waypoint reaches every room and leads back downstairs',()=>{
  // No knowledge of the intermediate turns here. Follow the displayed
  // route in walking increments and use the wing's own stair heights.
  function follow(start,target){
    const body={...start,y:wing.height(start.storey??0)};
    for(let n=0;n<4000;n++){
      const guide=trailGuide(target,body,wing,'en');
      if(!guide){
        assert.equal(wing.storey(body),target.storey);
        assert.equal(String(wing.lessonAt(body.x,target.storey)?.no),target.id);
        assert.ok(body.z< -332.14);
        return;
      }
      const [x,z]=guide.line[1],dx=x-body.x,dz=z-body.z;
      const t=Math.min(1,.11/Math.hypot(dx,dz));
      body.h=Math.atan2(dx,-dz);
      body.x+=dx*t;body.z+=dz*t;
      body.y=wing.level(body.x,body.z,body.y)??body.y;
    }
    assert.fail('No arrival at '+target.id+' from '+start.id);
  }
  const lobby=campusStart('#walkto/105').target;
  for(const target of showcaseStops){
    follow(campusStart('#walkto/'+target.id),target);
    if(target.storey)follow(target,lobby);
  }
});

test('a library detour returns through the passage before turning towards 502 or the stairs',()=>{
  for(const target of showcaseStops){
    const start=B(291.28,-339,4,Math.PI);
    for(const lang of ['en','zh']){
      const guide=trailGuide(target,start,wing,lang);
      assert.deepEqual(guide.line[1],[291.28,-329.26]);
      assert.match(guide.text,lang==='en'?/↑ .*Back to the gallery/:/↑ .*返回长廊/);
      assert.equal(guide.line[2][1],-329.26);
      assert.ok(guide.line[2][0]>292.6);
    }
    for(const x of [291.28,292.7,293.52]){
      const hall=trailGuide(target,B(x,-329.26,4,Math.PI/2),wing,'en');
      assert.match(hall.text,/↑ .*(Along the gallery|Stairs down)/);
      assert.equal(hall.line[1][1],-329.26);
    }
  }
});

test('the two plaza approaches lead to the front steps or the inside turn at the east court',()=>{
  const plaza=B(316,-319.2),side=B(336.96,-329.26),far=B(395.82,-339.35);
  const street=at(B(233.51,-298.8));
  assert.deepEqual(at(plaza).line.slice(1,4),[[304.5,-319.2],[304.5,-327],[304.5,-329.26]]);
  assert.deepEqual(at(side).line.slice(1,4),[[336.96,-339.35],[333.43,-339.35],[333.43,-329.26]]);
  assert.deepEqual(at(far).line.slice(1,3),[[333.43,-339.35],[333.43,-329.26]]);
  assert.match(trailGuide(goal,far,wing,'zh').text,/东梯/);
  assert.match(trailGuide(goal,side,wing,'zh').text,/篮球场步道/);
  assert.deepEqual(at(B(233.51,-298.8)),street);
  assert.match(at(B(304.5,-319.2)).text,/Enter the building/);
});

test('Gate 5 lanes remain separate until the canopy and the plaza walk stays in front of the pots',()=>{
  for(const x of [241.57,246.87,252.75,256.21]){
    const path=at(B(x,-307.75));
    assert.deepEqual(path.line.slice(1,3),[[258.125,-307.75],[304.5,-307.75]]);
    assert.match(path.text,/Through Gate 5/);
  }
  assert.deepEqual(at(B(252.75,-303.23)).line.slice(1,3),[[258.125,-303.23],[258.125,-307.75]]);
  for(const x of [293.25,298.875,310.49,318.48,334]){
    const path=at(B(x,-323));
    assert.deepEqual(path.line.slice(1,3),[[304.5,-323],[304.5,-327]]);
    assert.match(trailGuide(goal,B(x,-323),wing,'zh').text,/穿过小广场/);
  }
  assert.deepEqual(at(B(334,-291)).line.slice(1,3),[[334,-307.75],[304.5,-307.75]]);
});
