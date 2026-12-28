import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import source from '../docs/footprint-sources.json' with {type:'json'};
import * as W from '../world.js';
import {diewuSite,louvredEnd} from '../diewu-site.js';
import {endRoof,endPlanting,diewuEnds} from '../diewu-ends.js';

W.setData(data);
W.prepRoads();
const ids=[1062,1063];
const bounds=[data.estate[0],data.zones[7][3]].map(b=>W.pts(b));
function within(x,z){
  assert.ok(bounds.every(p=>W.inside(p,x,z)),[x,z].join());
}
const ends=ids.map(i=>endRoof(i,W.pts(data.buildings[i][4]),W.ground));

test('the two 蝶舞轩 louvred ends recover their four source levels without changing any ring',()=>{
  assert.deepEqual(data.buildings.map(louvredEnd).filter(Boolean),[966,993,...ids]);
  for(const [j,id] of ids.entries()){
    const b=data.buildings[id],t=ends[j];
    const row=source.osm.find(([n])=>n===id);
    assert.deepEqual(row.slice(2,9),[1427835529+j,1,-7,!j,7,6,'4']);
    assert.equal(diewuSite(b),null);
    for(const [key,v] of [[0,2],[1,4],[2,0],[3,'2'],[4,b[4].map(n=>n+1)],[5,0]]){
      const changed=b.slice();
      changed[key]=v;
      assert.equal(louvredEnd(changed),null);
    }
    const matches=roofs.filter(r=>r.p.join()===t.p.join());
    assert.equal(matches.length,1);
    const [r]=matches;
    assert.deepEqual(r.p,t.p);
    assert.equal(r.floors,4);
    assert.ok(Math.abs(r.lo-t.lo)<.005&&Math.abs(r.top-t.top)<.005);
    assert.ok(Math.abs(r.top-r.lo-8.5)<1e-6);
    t.p.forEach(([x,z])=>within(x,z));
  }
});

function render(compact,roofsHere=roofs.filter(t=>ends.some(e=>e.p.join()===t.p.join()))){
  const boxes=[],walls=[],solids=[],meshes={},tops=compact?[]:[...ends];
  const env={...W,walls,tops,box:(...a)=>boxes.push(a),solid:(...a)=>solids.push(a),
    buf:m=>meshes[m]??=new W.Buf()};
  diewuEnds(env,compact?roofsHere:null);
  return {boxes,walls,solids,meshes,tops};
}

for(const compact of [false,true])test('braced cover, door aprons, vents and piers stay inside both boundaries in '+(compact?'compact':'full'),()=>{
  const {boxes,walls,solids,meshes,tops}=render(compact);
  assert.deepEqual(tops.map(t=>t.p),ends.map(t=>t.p));
  assert.equal(solids.length,4);
  assert.equal(walls.length,compact?14:5);
  let triangles=boxes.length*12;
  for(const [m,b] of Object.entries(meshes)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.slice(i*3,i*3+3);
      within(x,z);
      assert.ok(Number.isFinite(y));
      if(m==='pave')assert.ok(Math.abs(y-W.ground(x,z)-.057)<1e-4&&W.roadGap(x,z)>0);
    }
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.slice(i,i+3).map(q=>3*q);
      const sub=k=>[0,1,2].map(j=>b.P[k+j]-b.P[a+j]);
      const [x,y,z]=sub(c),[u,v,w]=sub(d),n=a/3*4;
      assert.ok((y*w-z*v)*b.N[n]+(z*u-x*w)*b.N[n+1]+(x*v-y*u)*b.N[n+2]>0);
    }
    triangles+=b.ni/3;
  }
  assert.ok(triangles<8000,triangles+' triangles');
  for(const [,x,y,z,w,h,d,,yaw=0] of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const a of [-w/2,w/2])for(const c of [-d/2,d/2]){
      const u=x+a*Math.cos(yaw)+c*Math.sin(yaw),v=z-a*Math.sin(yaw)+c*Math.cos(yaw);
      within(u,v);
      // The trimmed pentagon is only 0.37 m from the western road.
      assert.ok(W.roadGap(u,v)>.1,[u,v,W.roadGap(u,v)].join());
    }
  }
  for(const [x,z] of solids){
    assert.ok(Math.abs(x+183.3)>1.68&&Math.abs(x+176.75)>1.38);
    assert.ok(W.roadGap(x,z)>4.8);
  }
  const roof=boxes.find(b=>b[4]===12.53);
  assert.ok(roof&&roof[2]-W.ground(-183.3,278.24)>2.22);
});

test('unknown compact shells are retained and both approaches stay open after planting',()=>{
  const different=roofs.map(t=>({...t,floors:6}));
  assert.equal(render(true,different).tops.length,0);
  const corrected=endPlanting(data);
  assert.equal(endPlanting(corrected),corrected);
  assert.equal(corrected.items.length,data.items.length);
  const moved=corrected.items.filter((t,i)=>t!==data.items[i]);
  assert.equal(moved.length,8);
  for(const [x,z,k] of moved){
    assert.ok(k<3&&W.roadGap(x/10,z/10)>.79);
    within(x/10,z/10);
    assert.ok(ends.every(t=>!W.inside(t.p,x/10,z/10)));
  }
  for(const [x,from,to] of [[-440.6,272.1,283.55],[-183.3,270.65,281.55]]){
    for(const [X,Z,k] of W.D.items){
      if(Z/10<from||Z/10>to)continue;
      assert.ok(Math.abs(X/10-x)>(k===4?3.74:1.52),[X,Z,k].join());
    }
  }
});
