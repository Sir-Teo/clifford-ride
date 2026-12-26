import test from 'node:test';
import assert from 'node:assert/strict';
import {yueSites,yuePoint} from '../yue-site.js';
import {yueDrives,yueWidths} from '../yue-roads.js';
import {yueBlocked,yueGardens} from '../yue-gardens.js';

// The first pool and garden blocks face opposite ways. Use their
// measured door-axis kerb distances without loading the estate export.
const sites=[['pool',27.09],['garden',22.77]].map(([row,reach])=>
  ({...yueSites.find(s=>s.row===row),reach}));

test('月明轩 keeps the parked car on road 20 but clears the new drive and its kerbs',()=>{
  // Actual parked car just outside the island entrance on road 20.
  const car={x:-999.8,z:682.2,k:4,s:-2.5};
  assert.equal(yueBlocked(car,sites),false);

  const [[x,z],[a,b]]=yueDrives[0].slice(5,7),length=Math.hypot(a-x,b-z);
  const across=d=>({x:(x+a)/2+d*(b-z)/length,z:(z+b)/2-d*(a-x)/length});
  assert.equal(yueBlocked({...car,...across(0)},sites),true);
  for(const side of [-1,1]){
    const lamp=d=>({k:3,...across(side*(yueWidths[0]/2+d))});
    assert.equal(yueBlocked(lamp(.2),sites),true);
    assert.equal(yueBlocked(lamp(2),sites),false);
  }
});

test('entry walks clear the lanterns on both orientations and leave room for shrubs',()=>{
  for(const entry of [-1,1]){
    const site=sites.find(s=>s.entry===entry);
    const shrub=u=>{
      const [x,z]=yuePoint(site,u,entry*(site.sill+site.reach)/2);
      return {x,z,k:2,s:.65};
    };
    assert.equal(yueBlocked(shrub(0),sites),true);
    assert.equal(yueBlocked(shrub(2),sites),true);
    assert.equal(yueBlocked(shrub(2.8),sites),false);
  }
});

test('月明轩 planting is repeatable and keeps full crowns outside the entry walks',()=>{
  const plants=yueGardens(sites,[],[]);
  assert.deepEqual(yueGardens(sites.slice(),[],[]),plants);
  assert.deepEqual(new Set(plants.map(p=>p.k)),new Set([0,1,2]));
  const radiusOf=p=>p.s*[6.25,3.11,1][p.k];
  for(const p of plants){
    assert.equal(yueBlocked(p,sites),false);
    const radius=radiusOf(p);
    assert.ok(radius>0);
    for(const site of sites){
      const dx=p.x-site.x,dz=p.z-site.z;
      const v=site.entry*(dx*site.fx+dz*site.fz);
      if(v<site.sill||v>site.reach)continue;
      assert.ok(Math.abs(dx*site.fz-dz*site.fx)>1.37+radius);
    }
  }
  // An existing lamp at a preferred planting spot should take priority.
  const X=Math.round(10*plants[0].x),Z=Math.round(10*plants[0].z);
  assert.equal(yueBlocked({x:X/10,z:Z/10,k:3},sites),false);
  const replanted=yueGardens(sites,[],[[X,Z,3,100]]);
  assert.ok(replanted.length);
  for(const p of replanted)assert.ok(Math.hypot(p.x-X/10,p.z-Z/10)>radiusOf(p)+.46);
});
