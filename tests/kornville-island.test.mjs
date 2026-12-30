import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {islandPlan,islandLift,islandGarden,islandFloor} from '../kornville-island.js';
import {oldKangyiPlant} from '../kangyi-site.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH,nearRoad}=roadIndex(roads),estate=W.pts(data.estate[0]);
const {islandCars}=D.kornvilleEntry,batch=new W.Buf(),solids=[],plates=[];
const inside=(x,z)=>assert.ok(x>=-548&&x<=-495&&z>=692&&z<=844&&W.inside(estate,x,z),[x,z].join());
const rotate=(x,z,a,u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
const beds=[],cabin=new W.Buf();
const site={...W,buf:(k,x,z)=>k==='plain'&&x===-503.02&&z===775.51?cabin:batch,solid:(...t)=>solids.push(t),sign:(...t)=>plates.push(t),cyl:(k,x,y,z,r)=>{
  inside(x-r,z-r);inside(x+r,z+r);
},box:(k,x,y,z,w,h,d,c,a=0)=>{
  if(k==='hedge'&&x===-502.01&&z>733&&z<754)beds.push([z-w/2,z+w/2]);
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])inside(...rotate(x,z,a,u,v));
}};
islandGarden(site);
islandFloor(site);

test('the two private drives turn inside the villa rail, with no route through the gate',()=>{
  for(const x of [-548,-495])for(const z of [692,757,844]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>(z===844?63:150));
  }
  for(let i=0;i<batch.nv;i++)inside(batch.P[i*3],batch.P[i*3+2]);
  assert.deepEqual(plates.map(t=>t.at(-1).draw.name),['straightAhead','speed20']);
  const rail=solids.filter(([x,z,w,d])=>x===-502.74&&d===.455);
  assert.equal(rail.length,9);
  const gate=solids.find(([x,z,w])=>x===-502.74&&w===.168);
  assert.ok(Math.abs(gate[1]-gate[3]/2-727.81)<1e-6);
  let end=gate[1]+gate[3]/2;
  for(const [x,z,w] of rail){
    assert.ok(Math.abs(z-w/2-end)<1e-6);
    end=z+w/2;
  }
  assert.ok(Math.abs(end-769.17)<1e-6&&nearRoad(-502.74,730.49).e>5);
  assert.deepEqual(roads[1099].p.at(-1),[-515.3,710.7]);
  assert.deepEqual(roads[1104].p.at(-1),[-514.2,745.9]);
  assert.equal(islandLift(-499.64,734.29),.042);
  assert.equal(islandPlan(D),D);
  const stale={...D,kornvilleEntry:{innerCars:[]},roads:roads.with(1099,[])};
  assert.equal(islandPlan(stale),stale);
});

test('two dark cars sit inside the gate and the silver saloon clears the apron',()=>{
  const occupied=obstructedParking(D.items);
  const silver=D.fuyiCourt.cars.find(([x,z])=>x===-4963&&z===7232);
  assert.ok(silver&&!occupied(silver[0],silver[1]));
  assert.equal(islandCars.length,2);
  for(const t of islandCars){
    const [x,z,,a]=t;
    assert.ok(D.qiBays.paint.get(t).c.every(c=>c<.08));
    assert.ok(!occupied(x,z)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    for(const u of [-1.07,1.07])for(const v of [-2.56,2.56]){
      const [X,Z]=rotate(x/10,z/10,a/100,u,v);
      inside(X,Z);
      assert.ok(X< -503.12);
      assert.equal(islandLift(X,Z),.115);
    }
  }
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads));
  for(const {x,z} of plants)if(x>=-536&&x<=-495&&z>708&&z<746)
    assert.equal(islandLift(x,z),0,[x,z].join());
});

for(const compact of [true,false])test('the poured loop, private tyres and gate cut follow the '+(compact?'compact':'full')+' mesh',()=>{
  const X=[],Z=[],scene=new T.Scene();
  function add(x,z){X.push(x);Z.push(z)}
  for(let x=-534.24;x< -495.86;x+=.207)for(let z=708.7;z<745.94;z+=.161)if(islandLift(x,z)>.11)add(x,z);
  for(const [x,z,,a] of islandCars)for(const u of [-.89,.89])for(const v of [-1.61,1.61])
    add(...rotate(x/10,z/10,a/100,u,v));
  // Check both margins and the centre of the red walk. Include
  // path 475 where the old walk height dropped inside the pavement.
  for(const d of [-.73,0,.73]){
    for(let x=-502.56;x< -496.23;x+=.13)add(x,771.53+d);
    for(let z=774;z<825;z+=.22)add(-500.55+d,z);
    for(let i=0;i<=90;i++)add(-515.55+(15+d)*Math.cos(i*Math.PI/180),825+(15+d)*Math.sin(i*Math.PI/180));
    for(let z=840.24;z<843.8;z+=.1)add(-515.55,z);
  }
  for(const k of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  const heights=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of heights.entries()){
    const x=X[i],z=Z[i],h=islandLift(x,z);
    // The two existing private drive caps are higher than the court.
    const cap=x< -512&&(z<713||z>742);
    assert.ok(h>(z>757?.08:.11)&&Math.abs(y-W.ground(x,z)-h)<(cap?.03:.012),[x,z,h,y-W.ground(x,z)].join());
  }
});

test('the red bend keeps the shoulder clear and meets the two physical pavement heights',()=>{
  for(const [x,z,k] of D.items)if(k<=2&&z>=7697&&z<=8438)
    assert.equal(islandLift(x/10,z/10),0,[x,z].join());
  const plants=list=>list.filter(([x,z,k])=>k<=2&&x>=-5200&&x< -4960&&z>7570&&z<=8440).length;
  assert.equal(plants(D.items),plants(data.items));
  for(const x of [-497.65,-496.82,-496.22])
    for(const z of [770.9,771.38,771.8])assert.equal(islandLift(x,z),.26);
  for(const z of [775,785,810,825])for(const d of [-.9,0,.9])assert.ok(islandLift(-500.55+d,z)>=.12);
  assert.ok(solids.some(([x,z])=>x===-503.02&&z===775.51));
  assert.equal(roads[475].p.at(-1)[1],770.6);
});

test('the grass break south of the gate exposes the plinth while the rail stays closed',()=>{
  const verge=items=>items.filter(([x,z,k])=>x>=-5027&&x<=-4980&&k<=2&&z>7370&&z<7550);
  const plants=verge(D.items);
  assert.equal(plants.length,verge(data.items).length);
  assert.ok(plants.some(([x,z,k])=>x===-5016&&z===7467&&k===0));
  assert.ok(plants.every(([,z,k])=>k!==2||z<=7422||z>=7476));
  for(const z of [741,749])assert.ok(beds.some(([a,b])=>a<=z&&b>=z));
  assert.ok(beds.every(([a,b])=>b<742.26||a>747.59));
  for(let z=742.3;z<747.59;z+=.1)
    assert.ok(solids.some(([x,v,w,d])=>x===-502.74&&d===.455&&Math.abs(z-v)<=w/2));
});

test('the path 475 cabin has split panes above two separate clipped panels on each end',()=>{
  const h=W.ground(-503.02,775.51);
  assert.equal(cabin.ni,96);
  for(let i=0;i<cabin.nv;i++)inside(cabin.P[3*i],cabin.P[3*i+2]);
  for(const s of [-1,1]){
    const faces=[];
    for(let i=0;i<cabin.nv;i+=4){
      const q=Array.from({length:4},(_,j)=>cabin.P.slice(3*(i+j),3*(i+j)+3));
      if(!q.every(([x,,z])=>Math.abs(x+503.02)<.58&&Math.abs(z-775.51-s*.89)<.01))continue;
      assert.equal(Math.sign(cabin.N[i*4+2]),s);
      faces.push({x:q.map(([x])=>x+503.02),y:q.map(([,y])=>y-h)});
    }
    const panes=faces.filter(f=>Math.min(...f.y)>1.15);
    assert.equal(panes.length,2);
    assert.ok(panes.some(f=>Math.max(...f.x)<-.03));
    assert.ok(panes.some(f=>Math.min(...f.x)>.03));
    for(const base of [.31,.706]){
      const panel=faces.filter(f=>Math.abs(Math.min(...f.y)-base)<.31&&Math.min(...f.y)>base-.001);
      assert.equal(panel.length,3);
      assert.ok(panel[0].x.some(x=>Math.abs(x)<.53)&&panel[2].x.some(x=>Math.abs(x)<.53));
      assert.ok(Math.max(...panel[2].y)<base+.37);
    }
  }
});
