import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {seg,roadIndex} from '../navigation.js';
import {humpField,speedHumps} from '../speed-humps.js';
import {parkingHeights} from '../parking-pose.js';
import {shadeGarden,shadeVerge} from '../luyi-shade.js';
import {southRow,shadeLift} from '../luyi-east-parking.js';

W.setData(data);W.prepRoads();
const {roads,D,ground}=W,r=roads[4],ring=W.pts(D.estate[0]);
const {roadH,nearRoad}=roadIndex(roads),cut=W.kerbCuts(D.bays);
const noop=()=>{},walls=[],signs=[],B={},mats={};
const site={...W,mats,sign:(...p)=>signs.push(p),solid:(...p)=>walls.push(p),box:noop,cyl:noop,
  V:(...p)=>new Vector3(...p),beam:noop,buf:m=>B[m]??=new W.Buf()};
const row=shadeGarden(site),cars=row.filter(t=>t.k===4);
const inside=(x,z)=>assert.ok(W.inside(ring,x,z)&&ring.every((p,i)=>
  seg(x,z,p,ring[(i+1)%ring.length])[0]>400),[x,z].join());

test('the planted verge stays behind both junctions and leaves a passage by the palm',()=>{
  const changed=roads.slice();changed[636]={...roads[636],n:''};
  assert.ok(southRow(roads)&&!southRow(changed));
  assert.deepEqual(shadeGarden({...site,roads:changed}),[]);
  assert.ok(B.hedge.nv>500&&B.dquFoliage.nv>500);
  for(const [x,z,w,d,a=0] of walls){
    const dx=(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d)/2;
    assert.ok(x+dx<122.65||x-dx>124.55);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      inside(X,Z);
      assert.ok(nearRoad(X,Z).e>.6);
    }
  }
  for(const t of row)inside(t.x,t.z);
  for(let z=76.1;z<=84.27;z+=.09)assert.ok(shadeLift(123.6,z)>.1);
  for(const p of [[119,81],[220,81],[176,89],[160,75]])assert.equal(shadeLift(...p),0);
  assert.equal(signs.length,1);
  assert.equal(signs[0][7].draw.name,'speed20');
  assert.ok(mats.shadeMirror.metalness>.9&&B.shadeMirror.nv>140);
  assert.ok(B.shadeMirror.N[0]<-100&&B.shadeMirror.N[2]<0);
});

test('eight parallel cars clear the lamp and the two travel lanes, with all tyres supported',()=>{
  const items=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!shadeVerge(t));
  assert.equal(cars.length,8);
  assert.ok(items.some(t=>t.k===1&&t.x===121.65&&t.z===79.06));
  assert.ok(items.some(t=>t.k===3&&t.x===180.3&&t.z===83.6));
  const X=[],Z=[];
  for(const t of cars){
    assert.equal(t.s,-Math.PI/2);
    assert.ok(cars.every(q=>q===t||Math.abs(q.x-t.x)>5.4));
    assert.ok(items.every(q=>Math.abs(q.x-t.x)>3.15||Math.abs(q.z-t.z)>1.63));
    assert.ok(cut(t.x,84.06,r)&&cut(t.x,94.22,r)===(t.x>180));
    for(const x of [t.x-2.55,t.x+2.55])for(const z of [t.z-1.08,t.z+1.08])
      assert.ok(nearRoad(x,z).e>.45&&shadeLift(x,z)===.143);
    for(const x of [t.x-1.42,t.x+1.42])for(const z of [t.z-.86,t.z+.86]){
      X.push(x);Z.push(z);
    }
  }
  const lane=B.lane,material={},mesh={isMesh:true,material,geometry:{
    index:{array:lane.I.subarray(0,lane.ni)},attributes:{position:{array:lane.P}}}};
  const Y=parkingHeights(X,Z,{children:[mesh]},{lane:material},ground);
  assert.equal(Y.length,32);
  for(let i=0;i<Y.length;i++)
    assert.ok(Math.abs(Y[i]-ground(X[i],Z[i])-.143)<.018,Y[i]-ground(X[i],Z[i]));
});

test('both triangle banks are felt in both lanes and finish before the parking strip',()=>{
  const rows=speedHumps(roads,roadH,[]).filter(t=>t.r===r&&t.x>120&&t.x<220);
  assert.deepEqual(rows.map(t=>t.d),[238.5]);
  const lift=humpField(rows);
  for(const t of rows){
    assert.ok(t.table&&t.count===14);
    for(const s of [-2.4,2.4]){
      const crest=lift(...t.point(0,s));
      assert.ok(Math.abs(crest-.05)<1e-5);
      for(const d of [-.51,.51])assert.ok(lift(...t.point(d,s))>0&&lift(...t.point(d,s))<crest);
    }
    assert.equal(lift(t.x,84),0);
  }
});

test('the gate markings and three castings follow the lane and raised apron',()=>{
  const b=B.laneIron;
  assert.equal(B.white.nv,16);
  for(let i=0;i<B.white.nv;i++){
    const [x,y,z]=B.white.P.subarray(i*3,i*3+3);
    assert.ok(Math.abs(x+5)>1.32&&Math.abs(x+5)<2&&z>84.1&&z<86.2);
    assert.ok(Math.abs(y-ground(x,z)-W.roadY(r.c)-.012)<.00001);
  }
  assert.equal(b.nv,12);
  for(let i=0;i<12;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    const apron=i>=4&&i<8,lift=apron?shadeLift(x,z):W.roadY(r.c);
    assert.ok(Math.abs(y-ground(x,z)-lift-.012)<.00001);
    assert.ok(i<4?x> -8&&x< -7:x<145&&x>137);
    assert.equal(nearRoad(x,z).e>0,apron);
  }
});
