import {gardenLook} from '../garden-lane.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {cquModel,cquPoint,cquRoads} from '../cqu-site.js';
import {cquSpeed,cquTrip,cquView} from '../cqu-ride.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {cqu}=W.D,{sites}=cqu;
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

test('C区 keeps the other overlays and rejects changed source streets, yards and terraces',()=>{
  assert.equal(cquModel(W.D,W.ground),W.D);
  const before=sceneBuildings({...W.D,equ:null,aqu:null,bqu:null,cqu:null}),after=cqu.buildings;
  assert.equal(after.length,before.length-820+590);
  assert.deepEqual(cqu.removed,new Set(W.D.buildings.slice(3522,4342)));
  let cursor=0;
  for(const b of before)if(!cqu.removed.has(b))assert.equal(after[cursor++],b);
  for(const s of sites)assert.deepEqual(after[cursor++][4],s.p.flat().map(n=>10*n));
  for(const [key,i,j] of [['buildings',3522,4],['buildings',4341,4],['roads',261,5],
    ['roads',686,1],['yards',2312,0],['yards',1533,2]]){
    const record=structuredClone(data[key][i]);
    if(Array.isArray(record[j]))record[j][1]++;
    else record[j]++;
    const changed={...data,[key]:data[key].with(i,record)};
    assert.equal(cquModel(changed,W.ground),changed);
  }
});

test('two fronts share a narrow rear court between 22 streets, with 5 detached eastern end pairs',()=>{
  assert.equal(sites.length,590);
  assert.equal(sites.filter(s=>s.pitched).length,92);
  assert.equal(sites.filter(s=>s.first).length,(21*3+5)*2);
  assert.equal(new Set(sites.map(s=>s.n+'/'+s.group)).size,63);
  for(const s of sites){
    const r=W.roads[s.road];
    assert.equal(s.road,cquRoads[s.n-(s.side<0?1:0)]);
    assert.equal(s.pitched,s.n===1||s.n<=5&&s.group===2);
    assert.equal(s.floors,s.pitched?2:3);
    assert.ok(s.width>8.25&&s.width<15.1);
    const mirror=sites.find(o=>o.n===s.n&&o.side===-s.side&&o.x===s.x);
    near(s.side*(s.z-mirror.z),3.2);
    for(const u of [-s.width/2,0,s.width/2]){
      const p=cquPoint(s,u,s.kerb(u));
      const dist=Math.min(...r.p.slice(1).map((q,j)=>seg(...p,r.p[j],q)[0]));
      near(dist,r.w/2,.065);
      assert.ok(s.kerb(u)>14.86);
    }
    for(const [x,z] of s.p){
      assert.ok(W.roadGap(x,z)>3.2);
      assert.ok(s.foundation<W.ground(x,z)&&W.ground(x,z)<s.base);
    }
    if(!s.last){
      const q=sites[s.index+1];
      assert.equal(s.eastBase,q.base);
      assert.equal(q.westBase,s.base);
      for(const v of [0,11.4]){
        const a=cquPoint(s,s.width/2,v),b=cquPoint(q,-q.width/2,v);
        near(a[0],b[0]);near(a[1],b[1]);
      }
    }
  }
});

test('ride turns right twice and looks south towards the photographed arches on both streets',()=>{
  const trip=cquTrip(W.roads);
  near(trip.length,778.705,.01);
  assert.deepEqual([...new Set(trip.segments.map(s=>s.r.i))],[261,230,686]);
  assert.deepEqual(trip.turns.map(t=>t.name),['福华路','福华二十二街']);
  for(const {position,change} of trip.turns){
    near(change,Math.PI/2,.003);
    near(cquView(position,trip.length-position).pan,0);
  }
  assert.ok(cquView(24,trip.length-24).pan<-.65);
  assert.ok(cquView(trip.length-24,24).pan>.65);
  for(let d=0;d<trip.length-.25;d+=.25){
    const a=trip.point(d),b=trip.point(d+.25);
    const p=cquView(d,trip.length-d),q=cquView(d+.25,trip.length-d-.25);
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<=.25001);
    assert.ok(Math.abs(p.pan-q.pan)*4*cquSpeed<.21);
    assert.ok(Math.abs(p.tilt-q.tilt)*4*cquSpeed<.12);
  }
});

test('Fuhua aerial looks across 11th Street towards the loggias from above the facing roof',()=>{
  const {x,z,yaw,p,d,focus}=gardenLook('#fuhua');
  const eyeX=x+Math.sin(yaw)*Math.cos(p)*d,eyeZ=z+Math.cos(yaw)*Math.cos(p)*d;
  assert.ok(eyeZ> -207&&z< -207&&eyeX>465&&eyeX<x);
  assert.ok(focus+d*Math.sin(p)>15);
  assert.ok(focus>6&&focus<10);
});
