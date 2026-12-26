import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {ShapeUtils,Vector2} from '../lib/three.module.min.js';
import {officeModel,officeBlocked,tower,podium} from '../office-site.js';
import {roof} from '../office-tower.js';
import {sceneBuildings,siteBuildings} from '../hupan-site.js';
import * as W from '../world.js';

const source=data.buildings[1465],snapshot=JSON.stringify(source);
const model=officeModel(data),p=W.pts(model.office.block[4]);
W.setData(data);
W.prepRoads();

test('headquarters replaces only #1465 once, retaining the surveyed tower for comparison',()=>{
  assert.equal(model.office.old,source);
  assert.equal(JSON.stringify(source),snapshot);
  assert.deepEqual(W.pts(source[4]),tower);
  assert.deepEqual(source.slice(0,4),[9,25,1,'祈福总部']);
  assert.equal(model.buildings.length,data.buildings.length);
  data.buildings.forEach((b,i)=>assert.equal(model.buildings[i],i===1465?model.office.block:b));
  assert.deepEqual(model.office.block.slice(0,4),[9,23,1,'祈福总部']);
  assert.equal(officeModel(model),model);
});

test('a stale office, changed hotel or moved access roads disable the full overlay',()=>{
  const disabled={...data,office:false};
  assert.equal(officeModel(disabled),disabled);
  for(const [key,indices,pos] of [['buildings',[922,1465],4],['roads',[191,245,333,724],5]]){
    for(const i of indices){
      const b=data[key][i],changes=[null,b.with(pos,b[pos].with(0,b[pos][0]+1))];
      if(key==='buildings')changes.push(b.with(0,0),b.with(1,b[1]+1),b.with(3,''));
      for(const q of changes){
        const stale={...data,[key]:data[key].with(i,q)};
        assert.ok(officeModel(stale)===stale,key+' '+i);
      }
    }
  }
});

test('scene, planner and retained overlays share one replacement, with neighbouring sites intact',()=>{
  const {office}=W.D;
  assert.equal(office.old,source);
  assert.deepEqual(office.block,model.office.block);
  assert.equal(W.D.buildings[1465],office.block);
  for(const key of ['academy','huoli','dquSouth','hupan','equ','shore','yuxian'])assert.ok(W.D[key],key);
  for(const buildings of [sceneBuildings(W.D),siteBuildings(W.D)]){
    assert.equal(buildings.filter(b=>b===office.block).length,1);
    assert.ok(!buildings.includes(source));
    for(const id of [922,923])assert.ok(buildings.includes(data.buildings[id]));
  }
});

function perimeter(points,step,fn){
  points.forEach(([x,z],i)=>{
    const [a,b]=points[(i+1)%points.length];
    const n=Math.ceil(Math.hypot(a-x,b-z)/step);
    for(let j=0;j<n;j++)fn(x+(a-x)*j/n,z+(b-z)*j/n);
  });
}

test('combined footprint follows the tower and stepped podium, clearing roads, hotel and fountain',()=>{
  assert.equal(p.length,12);
  const outline=p.map(a=>new Vector2(...a));
  const faces=ShapeUtils.triangulateShape(outline,[]);
  assert.equal(faces.length,p.length-2);
  const area=faces.reduce((a,f)=>a+Math.abs(ShapeUtils.area(f.map(i=>outline[i]))),0);
  assert.ok(Math.abs(area-4306.71)<1e-6);
  assert.ok(Math.abs(area+ShapeUtils.area(outline))<1e-6);
  // Verify the union at points between decimetre coordinates, allowing
  // one decimetre for the rounded joins on the skewed tower walls.
  for(let i=629;i<=723;i++)for(let j=-990;j<=-917;j++){
    const x=i+.55,z=j+.55;
    const inside=u=>W.inside(tower,u,z)||W.inside(podium,u,z);
    if(inside(x-.1)===inside(x+.1))assert.equal(W.inside(p,x,z),inside(x),[x,z].join());
  }
  const [a,b]=W.pts(data.buildings[922][4]);
  perimeter(p,.2,(x,z)=>{
    assert.ok(W.roadGap(x,z)>6.8);
    const hotelWest=a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]);
    assert.ok(hotelWest-x>.88);
    assert.ok(Math.hypot(x-698,z+969)>4);
  });
  assert.ok(!W.inside(p,698,-969));
});

test('plant filtering clears legacy growth from the podium without moving cars or lamps',()=>{
  const hits=data.items.filter(([x,z])=>W.inside(p,x/10,z/10));
  assert.ok(hits.length>0);
  for(const [x,z,k] of hits)assert.ok(officeBlocked({x:x/10,z:z/10,k}));
  for(const k of [3,4])assert.ok(!officeBlocked({x:698,z:-969,k}));
  assert.ok(!officeBlocked({x:732,z:-965,k:0}));
});

test('building assembly emits only the outer collision shell and uses the old tower datum',()=>{
  // Exercise the actual office branch without meshing unrelated districts.
  const {buildings,office}=W.D;
  const nt=W.tops.length,nw=W.walls.length;
  try{
    W.D.buildings=[office.block];
    W.makeBuildings();
    const tops=W.tops.slice(nt),walls=W.walls.slice(nw);
    assert.equal(tops.length,1);
    const [t]=tops;
    assert.ok(t.office);
    assert.equal(t.floors,23);
    assert.deepEqual(t.p,p);
    let high=-Infinity;
    perimeter(tower,2,(x,z)=>{high=Math.max(high,W.ground(x,z))});
    assert.ok(Math.abs(t.lo-high-.25)<1e-6);
    assert.ok(Math.abs(t.top-t.lo-roof)<1e-6);
    assert.deepEqual(walls,p.map((a,i)=>[...a,...p[(i+1)%p.length]]));
  }finally{
    W.D.buildings=buildings;
    W.tops.length=nt;
    W.walls.length=nw;
  }
});
