import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fountainCourt,fountainPaving} from '../lake-fountain.js';

W.setData(data);
W.prepRoads();
const level=data.water.find(w=>w[3]==='祈福湖')[0]/100;
const radius=(x,z)=>Math.hypot(x-268.5,z-398.3);

function draw(compact){
  const walls=[],fittings=[],items=[],batches={};
  fountainCourt({...W,compact,items,walls,mats:{},cyl:(...a)=>fittings.push(a),
    buf:name=>batches[name]??=new W.Buf()},level);
  const points=({P,nv})=>Array.from({length:nv},(_,i)=>[P[i*3],P[i*3+1],P[i*3+2]]);
  return {walls,fittings,items,water:points(batches.northPool),paving:points(batches.pave),batches};
}

test('the north basin stays level above the entire slope, with a small low central fitting',()=>{
  for(const compact of [true,false]){
    const {water,walls,fittings,batches}=draw(compact),h=water[0][1];
    for(const [x,y,z] of water){
      assert.equal(y,h);
      assert.ok(y>W.ground(x,z)+.03&&radius(x,z)<9.01);
    }
    assert.ok(walls.length>32);
    for(const [i,[x,z,X,Z]] of walls.entries()){
      assert.ok(Math.abs(radius(x,z)-9.29)<.001);
      assert.deepEqual(walls[(i+1)%walls.length].slice(0,2),[X,Z]);
    }
    for(const [,x,y,z,r,H] of fittings)assert.ok(radius(x,z)+r<=1&&y+H<h+.32);
    let vertices=0;
    for(const b of Object.values(batches)){
      vertices+=b.nv;
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    }
    assert.ok(vertices<8500);
  }
});

test('the ochre path and radial paving avoid the mapped trunks and follow the local grade',()=>{
  const {paving,items}=draw(false);
  const trunks=data.items.filter(([x,z,k])=>k<2&&x>2500&&x<2900&&z>3800&&z<4500);
  assert.ok(paving.some(([x,,z])=>x<261&&z>442));
  for(const [x,y,z] of paving){
    assert.ok(fountainPaving(x,z,.001));
    const lift=y-W.ground(x,z);
    assert.ok(lift>.04&&lift<.075&&W.roadGap(x,z)>2);
    for(const [u,v] of trunks)assert.ok(Math.hypot(x-u/10,z-v/10)>.32);
  }
  assert.ok(items.every(({x,z})=>radius(x,z)>11.7));
  assert.ok(!fountainPaving(268.5,398.3));
  assert.ok(!fountainPaving(258.1,403));
  assert.ok(fountainPaving(258.4,410.5));
  assert.deepEqual(paving,draw(true).paving);
});

test('the hedge opening from 环湖北路 continues onto the outer pool band',()=>{
  const {batches,items}=draw(true);
  const axis=z=>272.9-.087*(z-376.7);
  for(let z=376.7;z<=388.57;z+=.1){
    for(const offset of [-.73,0,.73])assert.ok(fountainPaving(axis(z)+offset,z));
  }
  assert.ok(!fountainPaving(270.8,381));
  const hedge=batches.hedge;
  for(let i=0;i<hedge.nv*3;i+=3){
    assert.ok(Math.abs(hedge.P[i]-axis(hedge.P[i+2]))>1.1);
  }
  assert.ok(items.every(({x,z})=>!fountainPaving(x,z,.45)));
});

test('the single-post notice faces the road clear of the entrance and mapped trees',()=>{
  const signs=[],boxes=[],walls=[];
  fountainCourt({...W,walls,mats:{},cyl:()=>{},buf:()=>new W.Buf(),
    box:(...args)=>boxes.push(args),sign:(...args)=>signs.push(args)},level);
  assert.equal(signs.length,1);
  const [text,x,y,z,yaw,,,style]=signs[0];
  assert.equal(text,'');
  assert.equal(typeof style.draw,'function');
  assert.equal(yaw,Math.PI);
  assert.equal(boxes.length,2);
  const [post,plate]=boxes;
  const near=part=>part[3]-part[6]/2;
  assert.ok(z<near(plate)&&near(post)>near(plate));
  assert.ok(near(post)<=plate[3]+plate[6]/2);
  const strokes=[];
  style.draw({save(){},scale(){},restore(){},beginPath(){},arc(){},moveTo(){},lineTo(){},stroke(){},
    fillRect(...r){strokes.push(r)}},90,46);
  for(const [u,v,w,h] of strokes.slice(1)){
    assert.ok(u>35&&u+w<90&&v>0&&v+h<46);
  }
  const [a,b,c,d]=walls.at(-1);
  assert.ok(a<x&&x<c&&b===d&&z<b);
  assert.ok(Math.abs(y-W.ground(x,b)-1.47)<.001);
  assert.ok(!fountainPaving(x,b,1.25));
  for(const [u,v,k] of data.items)if(k<2)assert.ok(Math.hypot(u/10-x,v/10-b)>.8);
});
