import test from 'node:test';
import assert from 'node:assert/strict';
import {drawTrail} from '../school-trail-map.js';
import {galleryMap} from '../school-gallery-map.js';

function draw(guide,scale=.95){
  const calls=[];
  const g=new Proxy({},{
    get:(_,key)=>(...args)=>{
      assert.ok(args.flat().every(Number.isFinite));
      calls.push([key,...args]);
    }
  });
  drawTrail(g,{x:10,z:12,h:0},guide,scale);
  if(calls.length){
    assert.deepEqual(calls[0],['save']);
    assert.deepEqual(calls.at(-1),['restore']);
  }
  return key=>calls.filter(c=>c[0]===key).map(c=>c.slice(1));
}

test('an absent trail leaves the map untouched and repeated positions give one target',()=>{
  assert.doesNotThrow(()=>drawTrail(null,null,undefined,.95));
  assert.doesNotThrow(()=>drawTrail(null,null,{line:[]},8.25));
  const events=draw({line:[[10,12],[10,12]],goal:true},8.25);
  assert.deepEqual(events('rotate'),[]);
  assert.deepEqual(events('arc').map(a=>a.slice(0,3)),[[0,0,13],[0,0,4.5]]);
});

test('the turn marker faces down the outgoing leg and is drawn at constant pixel size',()=>{
  for(const scale of [.95,4.25,8.25]){
    const events=draw({line:[[10,12],[10,9],[10,9],[120,9]],goal:false},scale);
    assert.deepEqual(events('rotate'),[[Math.PI/2]]);
    assert.deepEqual(events('moveTo').at(-1),[0,-15]);
    assert.deepEqual(events('scale'),[[1/scale,1/scale]]);
  }
});

test('a distant trail gets an in-bounds pointer and a dotted lead back to the route',()=>{
  const events=draw({line:[[10,-300],[110,-300]],goal:false});
  assert.deepEqual(events('translate').at(-1),[0,-79]);
  assert.deepEqual(events('setLineDash'),[[[1,17]],[[]]]);
  assert.deepEqual(events('rotate'),[[0]]);
});

test('the route crosses door 105 on the rotated gallery map, with upright labels at every heading',()=>{
  // Project both drawing passes into screen pixels. The floor uses the
  // building plan while the player and the route use the campus axes.
  for(const h of [0,Math.PI/2,Math.PI,-.79]){
    let x=0,y=0,scale=1,angle=0;
    const stack=[],lines=[],doors=[],labels=[];
    const at=(u,v)=>[x+scale*(u*Math.cos(angle)-v*Math.sin(angle)),
      y+scale*(u*Math.sin(angle)+v*Math.cos(angle))];
    const g=new Proxy({
      save(){stack.push([x,y,scale,angle])},
      restore(){[x,y,scale,angle]=stack.pop()},
      translate(u,v){[x,y]=at(u,v)},
      rotate(a){angle+=a},
      scale(k){scale*=k},
      lineTo(u,v){lines.push(at(u,v))},
      fillText(label){labels.push([label,angle,x,y])},
      fillRect(u,v,w,d){if(w===1.28&&d===1.54)doors.push(at(u+w/2,v+d/2))}
    },{get:(o,k)=>o[k]??(()=>{})});
    const player={x:290.45,z:-329.26,h};
    const guide={line:[[290.45,-329.26],[290.45,-336.45]],goal:true};
    galleryMap(g,player,0,guide);
    const [X,Y]=lines[0],distance=7.19*8.25;
    assert.ok(Math.hypot(X-132+distance*Math.sin(h),Y-150+distance*Math.cos(h))<1e-6);
    assert.ok(doors.some(([a,b])=>
      Math.abs((a-132)*(Y-150)-(b-150)*(X-132))<1e-6&&Math.hypot(a-132,b-150)<distance));
    const [,,a,b]=labels.find(([label])=>label===105);
    assert.ok(Math.hypot(X-a,Y-b)>40);
    assert.ok(labels.every(([,a])=>Math.abs(a)<1e-9));
    assert.equal(stack.length,0);
  }
});

test('the turn into the east stairs stays outside the player marker',()=>{
  const events=draw({line:[[10,12],[10,4.65],[6.47,4.65],[6.47,14.74]]},4.25);
  const [x,z]=events('translate').at(-1);
  assert.ok(Math.hypot(x,z)>31);
  assert.deepEqual(events('rotate'),[[-Math.PI/2]]);
});
