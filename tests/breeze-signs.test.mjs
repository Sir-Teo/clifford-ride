import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {breezeMonuments,breezeSigns,blocksBreezeSign,inSignView} from '../breeze-signs.js';

W.setData(D);
W.prepRoads();
const walls=[],signs=[],boxes=[],buffers={};
breezeSigns({
  ground:W.ground,lin:W.lin,walls,
  sign:(text,x,y,z,a,w,h,o)=>signs.push({x,y,z,a,w,h,o}),
  buf:key=>buffers[key]??=new W.Buf(),
  box:(material,x,y,z,w,h,d,colour,a)=>boxes.push({x,y,z,w,h,d,a})
});

test('the three signed faces address their respective junctions and use both photographed names',()=>{
  assert.equal(signs.length,3);
  const seen=[];
  for(const {x,y,z,a,w,h,o} of signs){
    const labels=[];
    o.draw({save(){},restore(){},scale(){},transform(){},translate(){},
      fillText(t){labels.push(t);}},Math.round(110*w),Math.round(110*h));
    seen.push([...new Set(labels.filter(t=>t.charCodeAt(0)>255))].join(''));
    const m=breezeMonuments.find(b=>b.a===a);
    assert.ok(m&&labels.join('').includes(m.english));
    assert.ok(y-W.ground(x,z)>.9);
    const facing=z<250?Math.atan2(-1117.5-x,233-z):m.oval?Math.atan2(-1116.7-x,381.9-z):Math.atan2(-1109.4-x,436.6-z);
    assert.ok(Math.cos(a-facing)>.92);
  }
  assert.deepEqual(seen,['迎风阁','倚云居','迎风阁']);
});

test('the collision rings enclose the stone, gilt relief and fence without blocking either sidewalk',()=>{
  assert.equal(walls.length,12);
  for(const [i,[x,z,X,Z]] of walls.entries()){
    const next=walls[(i-i%4)+(i+1)%4];
    assert.deepEqual([X,Z],next.slice(0,2));
    for(let j=0;j<=10;j++){
      const a=x+(X-x)*j/10,b=z+(Z-z)*j/10;
      assert.ok(W.roadGap(a,b)>2.1);
      assert.ok(blocksBreezeSign(a,b,.001));
    }
  }
  for(const {x,y,z,a,w,h,d} of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(blocksBreezeSign(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)));
  }
  for(const b of Object.values(buffers)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(Number.isFinite(y)&&blocksBreezeSign(x,z,.001));
      assert.ok(Math.hypot(...b.N.subarray(4*i,4*i+3))>125);
    }
    for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
  }
  for(const [x,z,k] of D.items){
    if(k<=4)assert.ok(!blocksBreezeSign(x/10,z/10,k===4?2.95:k===2?.25:.55));
  }
  for(const m of breezeMonuments){
    assert.ok(blocksBreezeSign(m.x,m.z));
    assert.ok(!blocksBreezeSign(m.x+Math.sin(m.a)*(m.d/2+.1),m.z+Math.cos(m.a)*(m.d/2+.1)));
  }
});

test('the arriving rider can see the oval sign through the trees on the inner verge',()=>{
  const trunk={x:-1126.1,z:386,k:0};
  assert.ok(inSignView(trunk));
  assert.ok(!inSignView({...trunk,k:4}));
  assert.ok(!inSignView({...trunk,x:-1129}));
  assert.ok(!inSignView({...trunk,z:381}));
});

test('the oval sits beside the road 22 booth in both panorama views',()=>{
  const {x,z}=breezeMonuments[1];
  assert.ok(Math.hypot(x+1130.21,z-387.18)<3);
  for(const [X,Z,h] of [[-1119.15,379.68,235.873],[-1125.44,378.33,208.349]]){
    const yaw=Math.atan2(x-X,Z-z);
    assert.ok(Math.cos(yaw-h*Math.PI/180)>Math.cos(10*Math.PI/180));
  }
});
