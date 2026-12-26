import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {southDModel,SOUTH_D_COUNT} from '../dqu-south.js';
import {dquSiteIndex} from '../dqu-site.js';
import {mapFootprints} from '../ride-charts.js';
import {sceneBuildings} from '../hupan-site.js';

W.setData(data);
W.prepRoads();
const model=southDModel(data);
const plans=dquSiteIndex(W.D,W);
const extra=[...plans.values()].filter(t=>t.estimate);

test('south D infill keeps source indices and suppresses itself on changed or occupied sites',()=>{
  assert.equal(data.buildings.length,5785);
  assert.equal(SOUTH_D_COUNT,16);
  assert.equal(model.buildings.length,data.buildings.length+16);
  assert.equal(southDModel(model),model);
  for(const [i,b] of data.buildings.entries())assert.equal(model.buildings[i],b);
  const changed=[
    {zones:data.zones.with(13,['elsewhere'])},
    {buildings:data.buildings.with(1165,data.buildings[1166])},
    {roads:data.roads.with(707,data.roads[706])},
    {buildings:data.buildings.concat([model.buildings.at(-1)])},
    {items:data.items.concat([[10180,1440,4,0]])},
    {bays:data.bays.concat([[11400,1590,0]])}
  ];
  for(const edit of changed){
    const revised={...data,...edit};
    assert.equal(southDModel(revised),revised);
  }
  const retained=new Set(model.items);
  for(const t of data.items)if(!retained.has(t)){
    const [x,z,k]=t;
    assert.ok(k<3&&x>9970&&x<12990&&z>1250&&z<1760);
  }
  assert.equal(model.bays,data.bays);
});

test('five new strips carry through the ride and map without shifting existing doors',()=>{
  const source=dquSiteIndex(data,W);
  assert.equal(plans.size,265);
  assert.equal(extra.length,16);
  for(const [b,t] of source){
    const {x,z}=plans.get(b).door;
    assert.equal(x,t.door.x);
    assert.equal(z,t.door.z);
  }
  const outlines=mapFootprints(W);
  const runtime=mapFootprints({...W,tops:[...plans.values()]});
  const scene=sceneBuildings(W.D);
  const streets=new Map();
  let ends=0;
  for(const [i,t] of extra.entries()){
    assert.equal(t.estimate,'S'+String(i+1).padStart(2,'0'));
    const record=W.D.buildings[W.D.dquSouth.start+i];
    assert.equal(plans.get(record),t);
    assert.ok(scene.includes(record)&&runtime.includes(t.p));
    assert.ok(outlines.some(q=>q.length===t.p.length&&q.every(([x,z],j)=>x===t.p[j][0]&&z===t.p[j][1])));
    const {door:e,edges,p,base,roadIndex}=t;
    assert.ok(e&&e.bay===2&&e.width>2.7&&e.run>=1.2&&e.steps>=1&&e.steps<=3);
    assert.ok(e.depth>e.run&&e.y<=base&&e.y>e.grade);
    assert.ok((roadIndex===707?-1:1)*e.nz>.99);
    streets.set(roadIndex,(streets.get(roadIndex)||0)+1);
    ends+=edges.filter(a=>a.kind==='side').length;
    for(const [j,[x,z]] of p.entries()){
      const [u,v]=p[(j+1)%p.length];
      for(let k=0;k<40;k++){
        const X=x+(u-x)*k/40,Z=z+(v-z)*k/40;
        assert.ok(W.roadGap(X,Z)>1.8);
        assert.ok(base>=W.ground(X,Z));
      }
    }
  }
  assert.deepEqual(Object.fromEntries(streets),{704:2,706:2,707:12});
  assert.equal(ends,10);
});

test('new walls and projected ends leave kerbside vehicles and lamps in place',()=>{
  for(const [X,Z,k,A] of [...data.items,...data.bays.map(([x,z,a])=>[x,z,5,a])]){
    if(k<3||X<9800||X>13100||Z<1200||Z>1810)continue;
    const w=k===5?1.75:k===4?1.2:.39,d=k===5?2.9:k===4?2.6:.39;
    const c=Math.abs(Math.cos(A/100)),s=Math.abs(Math.sin(A/100));
    const x=X/10,z=Z/10,dx=w*c+d*s,dz=w*s+d*c;
    for(const {p} of extra){
      const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
      assert.ok(x+dx<Math.min(...xs)-.56||x-dx>Math.max(...xs)+.56||
        z+dz<Math.min(...zs)-.56||z-dz>Math.max(...zs)+.56);
    }
  }
});
