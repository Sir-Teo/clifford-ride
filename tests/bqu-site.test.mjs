import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {bquDoor,bquModel,bquPoint,bquRoads} from '../bqu-site.js';
import {fulinPosts} from '../bqu-corner.js';
import {bquCars} from '../bqu-parking.js';
import {fulinName,bquSpeed,bquTrip,bquView} from '../bqu-ride.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {bqu}=W.D,{sites}=bqu;
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

test('B区 keeps the other overlays and rejects changed source streets, yards and terraces',()=>{
  assert.equal(bquModel(W.D,W.ground),W.D);
  const before=sceneBuildings({...W.D,equ:null,aqu:null,bqu:null}),after=bqu.buildings;
  assert.equal(after.length,before.length-611+738);
  assert.deepEqual(bqu.removed,new Set(W.D.buildings.slice(4342,4953)));
  let cursor=0;
  for(const b of before)if(!bqu.removed.has(b))assert.equal(after[cursor++],b);
  for(const s of sites)assert.deepEqual(after[cursor++][4],s.p.flat().map(n=>10*n));
  for(const [key,i,j] of [['buildings',4342,4],['buildings',4952,4],['roads',261,5],
    ['roads',703,1],['yards',2313,0],['yards',2886,2]]){
    const record=structuredClone(data[key][i]);
    if(Array.isArray(record[j]))record[j][1]++;
    else record[j]++;
    const changed={...data,[key]:data[key].with(i,record)};
    assert.equal(bquModel(changed,W.ground),changed);
  }
});

test('eleven B区 strips face the twelve streets with 293 distinct roof groups',()=>{
  assert.equal(sites.length,738);
  const groups=sites.filter(s=>s.first);
  assert.equal(groups.length,293);
  assert.equal(groups.filter(s=>s.count===1).length,190);
  assert.equal(groups.filter(s=>s.count===2).length,70);
  assert.equal(groups.filter(s=>s.count>2).length,33);
  assert.equal(new Set(sites.map(s=>s.n+'/'+s.side)).size,22);
  for(const s of sites){
    const r=W.roads[s.road];
    assert.equal(s.road,bquRoads[s.n-(s.side<0?1:0)]);
    assert.ok(s.width>4.1&&s.width<10.7);
    assert.ok(Math.abs(bquDoor(s))<s.width/2-.85);
    for(const u of [-s.width/2,0,s.width/2]){
      const p=bquPoint(s,u,s.kerb(u));
      const dist=Math.min(...r.p.slice(1).map((q,j)=>seg(...p,r.p[j],q)[0]));
      near(dist,r.w/2);
      assert.ok(s.kerb(u)-s.depth>2.3);
    }
    for(const [x,z] of s.p){
      assert.ok(W.roadGap(x,z)>2.3);
      assert.ok(s.foundation<W.ground(x,z)&&W.ground(x,z)<s.base);
    }
    if(!s.last){
      const q=sites[s.index+1];
      assert.equal(s.eastBase,q.base);
      assert.equal(q.westBase,s.base);
      assert.ok(q.x+bquDoor(q)-s.x-bquDoor(s)>1.7);
      for(const v of [0,11.4]){
        const a=bquPoint(s,s.width/2,v),b=bquPoint(q,-q.width/2,v);
        near(a[0],b[0]);near(a[1],b[1]);
      }
    }
  }
});

test('the sign and the HUD use the B区 street name only on the local stretch',()=>{
  const r=W.roads[261];
  assert.equal(fulinName(r,550),'福华十一街');
  assert.equal(fulinName(r,720),'福临十一街');
  assert.equal(fulinName(r,891),r.n);
  assert.equal(fulinName(W.roads[251],720),'福临八街');
  for(const [x,z] of fulinPosts){
    assert.ok(W.roadGap(x,z)>1.5);
    for(const c of bquCars())assert.ok(Math.hypot(c.x-x,c.z-z)>3);
  }
});

test('ride turns into 福临路, then back towards the signs on 福临十一街',()=>{
  const trip=bquTrip(W.roads);
  near(trip.length,610.209);
  assert.deepEqual([...new Set(trip.segments.map(s=>s.r.i))],[251,698,261]);
  assert.deepEqual(trip.turns.map(t=>t.name),['福临路','福临十一街']);
  for(const {position,change} of trip.turns){
    near(change,Math.PI/2,.035);
    near(bquView(position,trip.length-position).pan,0);
  }
  const {x,z}=trip.finish;
  const [X,Z]=fulinPosts[1];
  near(bquView(trip.length,0).pan,Math.atan2(Z-z,x-X),.1);
  for(let d=0;d<trip.length-.25;d+=.25){
    const a=trip.point(d),b=trip.point(d+.25);
    const p=bquView(d,trip.length-d),q=bquView(d+.25,trip.length-d-.25);
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<=.25001);
    assert.ok(Math.abs(p.pan-q.pan)*4*bquSpeed<.24);
    assert.ok(Math.abs(p.tilt-q.tilt)*4*bquSpeed<.12);
  }
});
