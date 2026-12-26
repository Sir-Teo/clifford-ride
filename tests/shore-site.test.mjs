import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shoreModel} from '../shore-site.js';
import {sceneBuildings} from '../hupan-site.js';
import {lakePools,lakeClub} from '../lake-courts.js';
import {roadIndex} from '../navigation.js';
import {lowBlocked,shoreGardens,shorePaths} from '../shore-gardens.js';

W.setData(data);
W.prepRoads();
const {shore}=W.D,before={...W.D,shore:null},raw=sceneBuildings(before);
test('only the unnumbered atrium changes, leaving all 26 numbered towers intact',()=>{
  assert.ok(shore);
  assert.equal(shore.old,W.D.buildings[1141]);
  assert.equal(sceneBuildings({...W.D,yuxian:null}),shore.buildings);
  assert.equal(shore.buildings.length,raw.length+8);
  for(const [i,b] of raw.entries()){
    const next=shore.buildings[i];
    if(b!==shore.old)assert.equal(b,next);
    else{
      assert.equal(next[1],4);
      assert.equal(next[4],b[4]);
    }
  }
  assert.equal(shoreModel(W.D),W.D);
  for(const [key,i,j] of [['roads',19,5],['roads',240,5],['roads',241,5],['buildings',1141,4],['buildings',1153,4]]){
    const a=structuredClone(before[key][i]);
    a[j][0]++;
    const edited={...before,[key]:before[key].with(i,a)};
    assert.equal(shoreModel(edited),edited);
  }
});
test('the seven rows, pool courts and club clear the road and footways',()=>{
  const {nearRoad}=roadIndex(W.roads);
  assert.equal(shore.sites.length,7);
  assert.equal(lakePools.length,2);
  for(const p of [...shore.sites.map(s=>s.p),...lakePools,lakeClub]){
    const row=shore.sites.some(s=>s.p===p);
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let t=0;t<1;t+=.05){
        const hit=nearRoad(x+(X-x)*t,z+(Z-z)*t);
        if(!hit)continue;
        const {d,r}=hit;
        assert.ok(d-r.w/2-(r.s?2.1:0)>(row?3.8:1.4),r.i+' near '+[x,z,d]);
      }
    }
  }
});

test('low entrances line up with the kerb, paired pots leave a clear walk',()=>{
  const paths=shorePaths(shore.sites,W.ground,W.roads);
  const B=new W.Buf(),walls=[],boxes=[];
  const plants=shoreGardens({...W,walls,buf:()=>B,
    box:(m,x,y,z,w,h,d)=>boxes.push([x,y,z,w,h,d]),cyl:()=>{},ball:()=>{}},shore.sites,paths);
  assert.equal(paths.walks.length,16);
  assert.equal(boxes.length,90);
  assert.equal(walls.length,120);
  assert.ok(plants.length>400);
  assert.ok(B.P.subarray(0,3*B.nv).every(Number.isFinite));
  for(const w of paths.walks){
    assert.ok(w.l>w.step+.65);
    for(let u=.4;u<w.l;u+=.12){
      const [x,z]=w.point(u);
      assert.ok(paths.lift(x,z)>0);
      for(const [X,,Z] of boxes)assert.ok(Math.hypot(X-x,Z-z)>1.24);
    }
  }
  for(const [x,z,k,s] of data.items)if(k>2)
    assert.ok(!lowBlocked({x:x/10,z:z/10,k,s:s/100}));
});
