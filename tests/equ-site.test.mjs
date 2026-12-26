import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {equModel,equPoint} from '../equ-site.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const before={...W.D,equ:null};
const model=equModel(before,W.ground),{sites,removed,buildings}=model.equ;

test('E replaces the old zone and both outlying villas only on a matching export',()=>{
  assert.equal(equModel(model,W.ground),model);
  assert.equal(sceneBuildings(model),buildings);
  assert.deepEqual(removed,new Set(data.buildings.slice(5002,5354)));
  const keep=sceneBuildings(before).filter(b=>!removed.has(b));
  assert.equal(buildings.length,keep.length+68);
  assert.ok(keep.every((b,i)=>buildings[i]===b));
  for(const [key,i,j] of [['buildings',5002,4],['buildings',5353,4],['yards',2936],['yards',3253],['roads',651,5]]){
    const a=structuredClone(before[key]);
    (j?a[i][j]:a[i])[0]++;
    const edited={...before,[key]:a};
    assert.equal(equModel(edited,W.ground),edited);
  }
});

test('24 long roofs and 44 freestanding blocks retain the surveyed setbacks',()=>{
  const counts={},units={};
  for(const s of sites){
    counts[s.k]=(counts[s.k]||0)+1;
    units[s.k]=(units[s.k]||0)+s.n;
    assert.deepEqual(s.bounds[0],equPoint(s,-s.w/2,-s.d/2));
    const perimeter=[s.bounds,...(s.balconies||[])];
    for(const ring of perimeter)for(const [x,z] of ring){
      for(const r of W.roads){
        if(r.c>=8)continue;
        for(let j=1;j<r.p.length;j++){
          const d=seg(x,z,r.p[j-1],r.p[j])[0]-r.w/2-(r.s?2.1:0);
          assert.ok(d>1.9,s.index+' street '+r.i+' gap '+d);
        }
      }
    }
  }
  assert.deepEqual(counts,{V:6,S:6,B:6,L:6,H:12,J:4,Q:8,T:20});
  assert.deepEqual(units,{...counts,V:88,S:30,B:12,L:28});
});
