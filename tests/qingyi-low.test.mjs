import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {qingyiLowId,qingyiSite,qingyiLanes} from '../qingyi-site.js';
import {qingyiLowRoof,qingyiLows} from '../qingyi-low.js';

W.setData(data);
W.prepRoads();
const ids=[291,373,374];
const roofs=ids.map(i=>qingyiLowRoof(i,W.pts(data.buildings[i][4]),W.ground));
const bounds=[data.estate[0],data.zones[6][3]].map(W.pts);
function inside(x,z){
  assert.ok(bounds.every(p=>W.inside(p,x,z)),[x,z].join());
}

test('only the three short decks lose the district default, in both exports',()=>{
  assert.deepEqual(data.buildings.map(qingyiLowId).filter(Boolean),ids);
  for(const [i,id] of ids.entries()){
    const b=data.buildings[id],t=roofs[i];
    assert.equal(qingyiSite(b,W.roads),null);
    for(const [k,v] of [[0,2],[1,4],[2,0],[3,''],[4,b[4].with(4,b[4][4]+1)],[5,0]])
      assert.equal(qingyiLowId(b.with(k,v)),null);
    const matches=all.filter(r=>r.p.join()===t.p.join());
    assert.equal(matches.length,1);
    const [r]=matches;
    assert.equal(r.floors,2);
    assert.equal(r.name,b[3]);
    assert.ok(Math.abs(r.lo-t.lo)<.0051&&Math.abs(r.top-t.top)<.0051);
    assert.ok(Math.abs(r.top-r.lo-7.75)<1e-6);
    const address=map.D.buildings.find(a=>a[0]===b[3]&&a[1]< -280&&a[1]> -305);
    assert.equal(address[3],2);
    assert.equal(map.D.floorsByRoof[address[4]],2);
    assert.deepEqual(map.footprints[address[4]],t.p);
    for(const a of t.p)inside(...a);
  }
  for(const i of [398,400,413])assert.ok(qingyiSite(data.buildings[i],W.roads));
});

function draw(compact,sources=roofs){
  const boxes=[],mesh={},walls=[],tops=compact?[]:[...sources];
  const site={...W,box:(...a)=>boxes.push(a),buf:m=>mesh[m]??=new W.Buf(),tops,walls};
  qingyiLows(site,compact?sources:null);
  return {boxes,mesh,walls,tops};
}
test('the same low shells have closed thresholds, one collision ring each and no extra signage',()=>{
  const full=draw(false),small=draw(true,all);
  assert.equal(small.walls.length,12);
  assert.equal(small.tops.length,3);
  assert.equal(full.walls.length,0);
  assert.equal(full.tops.length,3);
  assert.deepEqual(Object.keys(small.mesh),['plain','pave']);
  assert.equal(small.mesh.plain.nv,full.mesh.plain.nv);
  assert.equal(small.boxes.length,full.boxes.length);
  assert.equal(small.boxes.filter(b=>b[4]===2.15).length,3);
  assert.equal(draw(true,roofs.map(t=>({...t,floors:5}))).boxes.length,0);
  assert.equal(draw(false,roofs.map(t=>({...t,top:t.top+.6}))).boxes.length,0);
  for(const {boxes,mesh} of [full,small]){
    assert.ok(12*boxes.length+mesh.plain.ni/3<7800);
    for(const [,x,y,z,w,h,d] of boxes){
      assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
      const r=Math.hypot(w,d)/2;
      for(const a of [-r,r])for(const b of [-r,r])inside(x+a,z+b);
    }
    for(const m of Object.values(mesh))for(let j=0;j<m.nv*3;j+=3)
      inside(m.P[j],m.P[j+2]);
  }
});
test('paving avoids the surviving trunks and runs to each rendered lane',()=>{
  for(const compact of [true,false]){
    const m=draw(compact).mesh.pave;
    for(const t of roofs){
      const lane=qingyiLanes().find(l=>t.name.startsWith(l.street.slice(2)));
      const [[a,b],[c,d]]=lane.path;
      let distance=Infinity;
      for(let j=0;j<m.nv*3;j+=3){
        const [x,y,z]=m.P.subarray(j,j+3);
        if(Math.abs(z-t.p[0][1])>28)continue;
        distance=Math.min(distance,Math.abs(z-b-(x-a)*(d-b)/(c-a)));
        assert.ok(Math.abs(y-W.ground(x,z)-.056)<.001);
        for(const [u,v,k] of W.D.items)if(k<=2)assert.ok(Math.hypot(x-u/10,z-v/10)>.54);
      }
      assert.ok(Number.isFinite(distance));
      assert.ok(distance<lane.width/2);
    }
  }
});
