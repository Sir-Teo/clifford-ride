import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {laneMarks} from '../road-markings.js';
import {middleStripes} from '../fuyi-crossings.js';
import {courtPaving,courtStep} from '../fuyi-court.js';
import {crossingFurniture} from '../fuyi-wayfinding.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads);
const estate=W.pts(data.estate[0]),marks=zebraCrossings(roads),cross=[];
for(const [r,ds] of marks)for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);

test('the entire run lies inside the estate, and both arrows point to the matching street',()=>{
  for(const x of [-545,-433])for(const z of [200,363]){
    assert.ok(W.inside(estate,x,z));
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>460);
  }
  const labels=[],posts=[];
  crossingFurniture({...W,box(){},cyl(){},solid:(...p)=>posts.push(p),sign:(_,x,y,z,ry,w,h,opt)=>{
    const words=[],path=[];
    const g=new Proxy({lineTo:(u,v)=>path.push([u,v]),fillText:t=>words.push(t)},{get:(g,k)=>g[k]??(()=>{})});
    opt.draw(g,w*100,h*100);
    if(path.length){
      const r=roads[z<280?483:485];
      assert.equal(r.n,z<280?'蝶舞九街':'蝶舞八街');
      assert.ok((path[2][0]-.5)*Math.cos(ry)>.45);
      assert.ok(Math.min(...r.p.map(([X])=>X))>x&&Math.min(...r.p.map(([,Z])=>Math.abs(Z-z)))<11);
    }
    labels.push(words.join(' '));
  }});
  assert.deepEqual(labels,['蝶舞 9 BUTTERFLY','蝶舞 9 BUTTERFLY','蝶舞 8 BUTTERFLY','蝶舞 8 BUTTERFLY','5号站']);
  assert.equal(posts.filter(([,z])=>z===226.63).length,5);
  assert.equal(posts.length,10);
  const lamps=D.items.filter(([x,z,k])=>k===3&&x>=-5000&&x< -4690&&z>=2100&&z<=3310);
  assert.equal(lamps.length,8);
  for(const [x,z,w,d] of posts.concat(lamps.map(([x,z])=>[x*.1,z*.1,.26,.26]))){
    assert.ok(Math.abs(z-230.5)>1.6+d/2);
    for(const [X,Z,,a] of D.fuyiCourt.cars){
      const u=X/10-x,v=Z/10-z,c=Math.cos(a/100),s=Math.sin(a/100);
      assert.ok(Math.abs(u*c-v*s)>1.05+w/2||Math.abs(u*s+v*c)>2.55+d/2,[x,z,X,Z].join());
    }
  }
});

test('the median stripes continue on the flat paving, clear of kerbs, generic warnings and lane lines',()=>{
  for(const [i,d] of middleStripes){
    const r=roads[i];
    assert.ok(marks.get(r).includes(d));
    assert.ok(Math.abs(W.at(r,d)[1]-230.5)<.003);
    assert.ok(courtStep(i,d)>1.6);
    assert.ok(!laneMarks(r,marks.get(r)).some(([a,b])=>a<d+1.6&&b>d-1.6));
    for(const side of [-1,1])assert.equal(warningStrip(r,d,side,()=>false,()=>false),undefined);
  }
  const strips=[];
  courtPaving({...W,buf:k=>({quad(a,b,c,d){
    if(k==='plain'&&Math.abs(a[2]-232.1)<.01)strips.push([a,b,c,d]);
  }})},roads[649]);
  assert.equal(strips.length,7);
  for(const [a,b,c] of strips){
    assert.ok(Math.abs(b[0]-a[0]-.45)<.001);
    assert.ok(Math.abs(b[2]-c[2]-3.2)<.001);
    assert.ok(Math.abs(a[1]-W.ground(a[0],a[2])-.162)<.0001);
  }
});

test('the three yellow tables replace both rubber strips and respond to wheels in each lane',()=>{
  const all=speedHumps(roads,roadH,cross),lift=humpField(all);
  const south=all.filter(t=>[224,649].includes(t.r.i)&&t.z>206&&t.z<342);
  assert.equal(south.length,3);
  for(const [i,z] of [[649,211.46],[649,337.46],[224,241.1]]){
    const t=south.find(t=>t.r.i===i&&Math.abs(t.z-z)<.01);
    assert.ok(t.centred&&t.table&&t.count===12);
    for(const v of [-3.82,-1.9,0,1.9,3.82]){
      assert.equal(lift(...t.point(0,v)),.05);
      assert.equal(lift(...t.point(2.1,v)),0);
    }
    assert.ok(!laneMarks(t.r,marks.get(t.r)).some(([a,b])=>a<t.d+1&&b>t.d-1));
    assert.ok(!speedHumps(roads,roadH,[[t.x,t.z,4.7]]).some(s=>s.r===t.r&&s.d===t.d));
  }
});
