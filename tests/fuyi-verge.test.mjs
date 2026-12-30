import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {villaRoad,villaMargins,villaRoots,villaVergePlan} from '../fuyi-verge.js';
import {streetArrow} from '../fuyi-wayfinding.js';
import {roadLift,roadIndex,seg} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {zebraCrossings} from '../tactile.js';
import {laneMarks} from '../road-markings.js';
import {speedHumps,humpField} from '../speed-humps.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),r=roads[649],estate=W.pts(data.estate[0]);
const lift=(x,z)=>roadLift(roadH,x,z,W.roadY);
const inside=(x,z)=>assert.ok(x>=-530&&x<=-480&&z>=535&&z<=615&&W.inside(estate,x,z),[x,z].join());

test('two kerb lamps, a two-sided green pointer and three exposed root beds inside the residential avenue',()=>{
  for(const x of [-530,-480])for(const z of [535,615]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>291);
  }
  assert.equal(villaVergePlan(D),D);
  assert.ok(villaRoad(r)&&!villaRoad({...r,one:0})&&!villaRoad({...r,p:r.p.slice(1,-1)}));
  for(const [x,z] of [[-4969,5994],[-4968,5667]]){
    assert.ok(D.items.some(([a,b,k,s])=>a===x&&b===z&&k===3&&s===0));
    inside(x/10,z/10);
  }
  const words=[],faces=[];
  const g=new Proxy({fillText:t=>words.push(t)},{get:(g,k)=>g[k]??(()=>{})});
  streetArrow({...W,solid:(x,z)=>{inside(x,z);assert.equal(lift(x,z),0)},cyl:()=>{},box:()=>{},
    sign:(_,x,y,z,ry,w,h,opt)=>{
      inside(x-w/2,z);inside(x+w/2,z);
      opt.draw(g,1,1);faces.push(ry);
    }},-497.08,557.8,5,'康怡','KANGYI');
  assert.deepEqual(words,['康怡 5','KANGYI','康怡 5','KANGYI']);
  assert.deepEqual(faces,[0,Math.PI]);
  const roots=new W.Buf();
  villaRoots({...W,buf:()=>roots});
  const ribs=7*3*2*4,bed=ribs+12*4;
  assert.equal(roots.nv,3*bed);
  for(let i=0;i<roots.nv;i++){
    const x=roots.P[i*3],z=roots.P[i*3+2];
    inside(x,z);
    const [X]=W.at(r,z+873.041);
    assert.ok(x<X-4.7&&x>X-7.05,[x,z].join());
    if(i%bed>=ribs){
      const [edge]=villaMargins(r,z),offset=X-4.7-x;
      assert.ok(offset>.18&&offset<edge+.12,[z,offset,edge].join());
      const y=roots.P[i*3+1]-W.ground(x,z);
      assert.ok(y>.009&&y<.029);
    }
  }
});

test('painted triangles flank the I/J gate and the paired castings sit beside the middle tree',()=>{
  const cross=[];
  for(const [road,ds] of zebraCrossings(roads))
    for(const d of ds)cross.push([...W.at(road,d).slice(0,2),road.w/2]);
  const strips=speedHumps(roads,roadH,cross),contact=humpField(strips);
  const site=strips.filter(t=>t.r===r&&t.z>=545&&t.z<615);
  assert.deepEqual(site.map(t=>t.d),[1450.5,1480.5]);
  for(const {point,d,z,table,centred,count} of site){
    assert.ok(table&&centred&&count===12);
    assert.ok(laneMarks(r).every(([a,b])=>b<d-.94||a>d+.94));
    assert.ok(D.items.every(([x,Z,k])=>k!==4||Math.abs(x/10+491.6)>5.2||Math.abs(Z/10-z)>4.1));
    for(const v of [-3.92,0,3.92]){
      inside(...point(0,v));
      assert.equal(contact(...point(0,v)),.05);
      for(const u of [-1.1,1.1])assert.equal(contact(...point(u,v)),0);
    }
  }
  const inlets=[];
  W.streetDrains(r,W.kerbCuts(D.bays),(_,p,d,s)=>{
    if(s>0&&d>1430&&d<1480)inlets.push(d);
  });
  assert.deepEqual(inlets,[1455.6,1456.5]);
});

for(const compact of [true,false])test('the pavement follows all three doglegs in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(let z=546.04;z<616;z+=.16){
    const [axis]=W.at(r,z+873.041),[inner,outer]=villaMargins(r,z)??[0,2.1];
    assert.ok(outer-inner-.17>=1.15);
    for(const edge of [inner+.4,(inner+outer+.17)/2,outer-.24]){
      X.push(axis-4.7-edge);Z.push(z);
    }
  }
  for(const [x,z] of [[-497.4,560.3],[-497.3,581.8],[-497.2,611.2]]){
    assert.ok(D.items.some(([a,b,k])=>k===0&&a===x*10&&b===z*10));
    assert.equal(lift(x,z),0);
  }
  for(const k of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    const x=X[i],z=Z[i],h=lift(x,z);
    assert.ok(h===.26&&Math.abs(y-W.ground(x,z)-h)<.026,[x,z,h,y-W.ground(x,z)].join());
  }
});

test('parallel parking on the east edge of 649 faces the southbound lane',()=>{
  const row=data.items.filter(([x,z,k,s])=>k===4&&s===314&&
    ((z>=-5723&&z<=600)||(z>=7730&&z<=8164))&&x>=-4910&&x<=-4873);
  assert.equal(row.length,43);
  for(const [X,Z] of row){
    const x=X/10,z=Z/10;
    const i=r.p.findIndex(p=>p[1]>=z);
    const [a,b]=r.p[i-1],[u,v]=r.p[i];
    const offset=x-(a+(z-b)*(u-a)/(v-b));
    assert.ok(offset>3.54&&offset<3.78,[x,z,offset].join());
    assert.ok(D.items.some(([c,d,k,s])=>c===X&&d===Z&&k===4&&Math.cos(s/100)>.999));
  }
});
