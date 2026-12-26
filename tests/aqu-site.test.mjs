import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {aquDoor,aquModel,aquPoint,aquRoads} from '../aqu-site.js';
import {aquSigns} from '../aqu-ride.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const before={...W.D,equ:null,aqu:null},model={...W.D,equ:null};
const {aqu}=model,{sites}=aqu;
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
const gap=([x,z],r)=>Math.min(...r.p.slice(1).map((q,j)=>seg(x,z,r.p[j],q)[0]))-r.w/2;

test('A区 keeps the other overlays and rejects altered terraces, yards or road alignments',()=>{
  assert.equal(aquModel(model,W.ground),model);
  assert.equal(sceneBuildings(model),aqu.buildings);
  const prior=sceneBuildings(before),after=aqu.buildings;
  assert.equal(after.length,prior.length-623+1035);
  assert.deepEqual(aqu.removed,new Set(W.D.buildings.slice(2899,3522)));
  let cursor=0;
  for(const b of prior)if(!aqu.removed.has(b))assert.equal(after[cursor++],b);
  for(const s of sites)assert.deepEqual(after[cursor++][4],s.p.flat().map(n=>10*n));
  for(const [key,i,j] of [['buildings',2899,4],['buildings',3521,4],['yards',948,0],
    ['yards',1532,2],['roads',174,5],['roads',251,1],['roads',48,5],['roads',689,2],['roads',698,5]]){
    const record=structuredClone(data[key][i]);
    if(Array.isArray(record[j]))record[j][1]++;
    else record[j]++;
    const changed={...data,[key]:data[key].with(i,record)};
    assert.equal(aquModel(changed,W.ground),changed);
  }
});

test('thirteen A区 strips cover the tapering ends with 163 separate roofs',()=>{
  assert.equal(sites.length,1035);
  const groups=sites.filter(s=>s.first);
  assert.equal(groups.length,163);
  assert.equal(groups.filter(s=>s.count===1).length,22);
  assert.equal(groups.filter(s=>s.count===2).length,55);
  assert.equal(groups.filter(s=>s.count>2).length,86);
  assert.equal(new Set(sites.map(s=>s.n+'/'+s.side)).size,26);
  assert.deepEqual(Array.from({length:13},(_,i)=>sites.filter(s=>s.n===i+1).length),
    [43,64,76,76,61,79,90,98,95,89,83,86,95]);
  assert.deepEqual([...new Set(sites.filter(s=>s.x+s.width/2>1120).map(s=>s.n))],[8,13]);
  const zone=W.pts(data.zones[10][3]);
  for(const [i,s] of sites.entries()){
    assert.equal(s.district,'A');
    assert.equal(s.index,i);
    assert.ok(s.width>3.95&&s.width<10);
    assert.ok(Math.abs(aquDoor(s))<s.width/2-.85);
    for(const u of [-s.width/2,0,s.width/2]){
      for(const v of [0,5.7,11.4,12.94]){
        const [x,z]=aquPoint(s,u,v);
        assert.ok(W.inside(zone,x,z));
        assert.ok(W.roadGap(x,z)>(v>11.4?2.75:3.2));
        if(v<=11.4)assert.ok(s.foundation<W.ground(x,z)&&W.ground(x,z)<s.base);
      }
    }
    const q=sites[i+1];
    if(!s.last){
      assert.equal(s.eastBase,q.base);
      assert.equal(q.westBase,s.base);
      assert.ok(q.x+aquDoor(q)-s.x-aquDoor(s)>1.7);
      for(const v of [0,11.4]){
        const a=aquPoint(s,s.width/2,v),b=aquPoint(q,-q.width/2,v);
        near(a[0],b[0]);near(a[1],b[1]);
      }
    }else if(q&&s.n===q.n&&s.side===q.side){
      assert.ok(q.x-s.x-(q.width+s.width)/2>1.35);
    }
  }
});

test('each approach reaches its street or the raised pavement at a bend',()=>{
  assert.equal(sites.filter(s=>s.road===48).length,12);
  const anchors=new Map();
  for(const s of sites){
    const expected=aquRoads[s.n-(s.side<0?1:0)];
    assert.equal(s.road,expected===174&&s.x>999.8?48:expected);
    for(const u of [-s.width/2,aquDoor(s)-.66,aquDoor(s),aquDoor(s)+.66,s.width/2]){
      const k=s.kerb(u),v=s.apron(u),p=aquPoint(s,u,v);
      near(gap(aquPoint(s,u,k),W.roads[s.road]),0);
      // Street furniture can be placed relative to the first house of a group.
      const key=[s.n,s.side,s.group].join('/');
      if(!anchors.has(key))anchors.set(key,s);
      const first=anchors.get(key);
      near(first.apron(s.x+u-first.x),v);
      assert.ok(v<=k&&v>13.7&&k>15.8);
      const outer=Math.min(...[48,689,698].map(i=>gap(p,W.roads[i])));
      assert.ok(outer>2.099);
      if(v<k)near(outer,2.1);
      assert.ok(Math.abs(W.ground(...p)-s.base)<3.2);
    }
  }
});

test('the paired street signs, lamp and planter clear neighbouring gates',()=>{
  for(const [n,x,z] of aquSigns){
    const posts=n===8?[[x,z],[x-1.38,z+.01],[x+1.7,z+.09],[x-2.25,z-.18]]:
      [[x,z],[x-1.38,z+.14],[x+1.35,z-.12]];
    for(const [X,Z] of posts){
      assert.ok(W.roadGap(X,Z)>1);
      for(const s of sites){
        const u=X-s.x,v=(Z-s.z-u*s.slope)*s.side;
        if(v<0||v>19||Math.abs(u)>s.width/2+.3)continue;
        assert.ok(v>13.2&&Math.abs(u-aquDoor(s))>.85,'post by gate '+s.index);
      }
    }
  }
});
