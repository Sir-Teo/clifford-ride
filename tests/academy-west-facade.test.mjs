import test from 'node:test';
import assert from 'node:assert/strict';
import tops from '../data/compact.json' with {type:'json'};
import {academyWall} from '../academy-site.js';
import {westClassrooms,westReturns} from '../academy-west-facade.js';

const t=tops.find(t=>t.academy===5776),near=(x,y)=>Math.abs(x-y)<1e-6;

test('the school wall replaces apartment sills right around the western returns',()=>{
  const sides=t.p.map((a,i)=>[a,t.p[(i+1)%t.p.length]]).filter(([a,b])=>Math.max(a[0],b[0])<=280);
  assert.ok(sides.some(([a,b])=>a[0]===280&&b[0]===280&&near(Math.abs(a[1]-b[1]),17)));
  assert.equal(sides.filter(([a,b])=>near(Math.abs(a[1]-b[1]),6)).length,8);
  for(const [a,b] of sides)assert.ok(academyWall(5776,a,b)&&academyWall(5776,b,a));
});

for(const compact of [false,true])test((compact?'compact':'full')+' · tower crosses and classroom grids stay behind the bus walk',()=>{
  const faces=[],boxes=[];
  const W={compact,lin:c=>c,buf:m=>({quad(a,b,c,d,n){
    assert.ok(a[2]<b[2]&&d[1]>a[1]&&near(a[0],c[0]));
    assert.deepEqual(n,[-1,0,0]);
    faces.push({m,x:a[0],z:(a[2]+b[2])/2,w:b[2]-a[2],y:a[1],h:c[1]-a[1]});
  }}),box:(m,x,y,z,w,h,d)=>boxes.push({x:x-w/2,y,z,w,h,d})};
  westClassrooms(W,t);
  westReturns(W,t);
  const glass=faces.filter(p=>p.m==='foyer');
  const classroom=glass.filter(p=>near(p.w,5.28)),tower=glass.filter(p=>p.z< -272&&near(p.w,1.18));
  assert.equal(classroom.length,48);
  assert.equal(tower.length,24);
  assert.equal(new Set(tower.map(p=>p.z)).size,4);
  assert.equal(faces.filter(p=>p.m==='academyQuiet'||p.m==='academyPane').length,48);
  for(const pane of classroom.concat(tower)){
    const rails=faces.filter(p=>p.m==='metal'&&p.x<pane.x&&Math.abs(p.z-pane.z)<pane.w/2&&
      p.y>=pane.y&&p.y<pane.y+pane.h);
    const square=pane.w<2;
    assert.equal(rails.filter(p=>near(p.h,pane.h)).length,square?1:6);
    assert.equal(rails.filter(p=>near(p.w,pane.w)).length,square?1:2);
  }
  for(const {x,y} of [...boxes,...faces])if(y<t.lo+2.5)assert.ok(x>276.76);
  assert.ok(12*boxes.length+2*faces.length<3500);
});
