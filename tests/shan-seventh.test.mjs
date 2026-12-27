import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {shanSites} from '../shan-site.js';
import {makeShanCourt,courtPools,courtLift} from '../shan-court.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
W.prepRoads();

function garden(){
  const walls=[],mats={},signs=[],pools=[],labels=[];
  const g={fillText(t){labels.push(t)},beginPath(){},ellipse(){},fill(){},fillRect(){}};
  const sink={nv:0,v(){this.nv++},tri(){},quad(){}};
  const plants=makeShanCourt({
    ground:W.ground,lin:W.lin,walls,mats,box(){},
    cv:(width,height)=>[{width,height},g],tx:image=>({image}),
    buf(m){
      if(m==='shanSeventh')return {quad(...q){signs.push(q)}};
      if(m==='shanPebbles')return {quad(...q){pools.push(q.slice(0,4))}};
      return sink;
    }
  },shanSites);
  return {walls,mats,signs,pools,labels,plants};
}

test('Seventh Street is readable both ways with a clear ride between the striped posts',()=>{
  const {walls,signs,labels,plants}=garden();
  assert.deepEqual(labels.map(t=>t.replace(/\s/g,'')),['七街','7THSTREET']);
  assert.equal(signs.length,2);
  for(const q of signs){
    const [a,b,c,d,n]=q;
    assert.ok((b[2]-a[2])*n[0]<0&&d[1]>a[1]&&c[1]>b[1]);
    assert.ok([a,b,c,d].every(([x,y,z])=>z<160.5&&y>W.ground(x,z)+2));
  }
  assert.equal(signs[0][4][0],-signs[1][4][0]);
  for(let x=-1308;x<=-1178;x+=.25){
    assert.equal(courtLift(x,163),.16);
    for(const [a,b,c,d] of walls)assert.ok(seg(x,163,[a,b],[c,d])[0]>1.95);
  }
  const near=plants.filter(p=>p.k===0&&p.x>=-1308&&p.x<=-1178);
  for(const dir of [-1,1])assert.ok(near.filter(t=>dir*(t.z-163)>2.5).length>=10);
});

test('Seventh Street stream has an opaque pebble bed in every reach and a separate paving map',()=>{
  const {mats,pools}=garden();
  assert.deepEqual(pools.map(p=>p.map(([x,,z])=>[x,z])),courtPools());
  assert.notEqual(mats.shanPebbles.map,mats.shanWeave.map);
  assert.notEqual(mats.shanPebbles,mats.yueWater);
  assert.equal(mats.shanPebbles.depthWrite,true);
  assert.equal(mats.shanPebbles.transparent,false);
  for(const p of pools)for(const [x,y,z] of p)assert.ok(y===p[0][1]&&y>W.ground(x,z));
});
