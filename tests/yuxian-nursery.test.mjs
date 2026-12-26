import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {nurseryPlan,nurserySchool} from '../yuxian-nursery.js';

W.setData(data);
W.prepRoads();
const base=33.41,batches={},boxes=[],posts=[],signs=[],walls=[];
const buf=k=>batches[k]??=new W.Buf();
const parts=nurserySchool({
  ground:W.ground,buf,lin:W.lin,walls,
  box:(...b)=>boxes.push(b),cyl:(...a)=>posts.push(a),sign:(...s)=>signs.push(s)
},base);

test('Clifford Elite Kindergarten keeps the pool and play strip open at the scale of the school profile',()=>{
  assert.deepEqual(parts.map(p=>p.id),['K1','K2','K3']);
  assert.deepEqual(parts.map(p=>p.floors),[3,3,2]);
  let area=0;
  for(const [i,s] of parts.entries()){
    assert.equal(s.p,nurseryPlan[i].p);
    assert.equal(s.top,base+s.height);
    assert.ok(s.height<12&&s.lo<base);
    const p=s.p;
    for(const [j,[x,z]] of p.entries()){
      const [X,Z]=p[(j+1)%p.length];
      area+=s.floors*(x*Z-z*X)/2;
      const n=Math.ceil(Math.hypot(X-x,Z-z)*2);
      for(let j=0;j<n;j++)assert.ok(s.lo<W.ground(x+(X-x)*j/n,z+(Z-z)*j/n),
        'no gap along the sloped building edge');
    }
    for(const pt of [[1156.68,177.82],[1158,188.4],[1134,207.31]])assert.ok(!W.inside(p,...pt));
  }
  assert.ok(Math.abs(area-3100)<100);
  assert.ok(boxes.some(([m,x,y,z,w,h,d])=>w===30&&d>3&&z>204));
  assert.ok(boxes.some(([m,x,y,z,w,h,d])=>x>1153&&z<182&&d>8&&w>6&&h<.1));
});

test('the gate faces Funing Road and the nursery stays behind the pavement',()=>{
  const [text,x,y,z,a,w,h,o]=signs[0],letters=[];
  assert.ok(a===Math.PI/2&&x>1160&&z>183&&z<193&&y>base+4&&w>7&&h>1);
  o.draw(new Proxy({fillText:t=>letters.push(t)},{get:(g,k)=>g[k]??(()=>{})}),800,128);
  assert.ok(letters.join('').includes('祈福精英幼儿园CLIFFORD ELITE KINDERGARTEN'));
  const check=(x,z)=>assert.ok(x>=1114&&x<=1162&&z>=171&&z<=236&&W.roadGap(x,z)>1);
  for(const [x,z,X,Z] of walls){
    check(x,z);check(X,Z);
    assert.ok(Math.hypot(x-X,z-Z)>.1);
  }
  for(const [key,x,y,z,w,h,d,col,a=0] of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      check(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
    }
  }
  for(const [key,x,y,z,r,h] of posts){
    check(x,z);assert.ok(h>0&&r>0&&Number.isFinite(y));
  }
  let triangles=12*boxes.length;
  for(const b of Object.values(batches)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(3*i,3*i+3);
      check(x,z);
      assert.ok(Number.isFinite(y)&&Math.hypot(...b.N.subarray(4*i,4*i+3))>125);
    }
    for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
    triangles+=b.ni/3;
  }
  assert.ok(triangles+posts.length*40<14000);
});
