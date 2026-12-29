import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kangyiTrees} from '../kangyi-trees.js';
import {padLift} from '../kangyi-pad.js';
import {backGarden} from '../kornville-garden.js';
import {insetLift} from '../kornville-inset.js';

W.setData(data);
W.prepRoads();
const {sites}=W.D.kangyi;
const ground=W.ground;

test('the western inset fits behind villa B, grade follows the taper and the pale strip faces up',()=>{
  const mesh=new W.Buf(),env={ground,box(){},buf:k=>{assert.equal(k,'plain');return mesh}};
  backGarden(env,[]);
  assert.equal(mesh.nv,0);
  backGarden(env,sites);
  assert.equal(mesh.ni/3,62);
  let top=0;
  const p=i=>mesh.P.subarray(i*3,i*3+3);
  for(let i=0;i<mesh.ni;i+=3){
    const [a,b,c]=[0,1,2].map(j=>p(mesh.I[i+j]));
    for(const [x,y,z] of [a,b,c]){
      assert.ok(W.roadGap(x,z)>2);
      assert.ok(!sites.some(s=>W.inside(s.p,x,z)));
      assert.ok(y-ground(x,z)<.072);
    }
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
    const area=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(Math.abs(area)<.0001)continue;
    assert.ok(area>0);
    const h=padLift(x,z,ground);
    assert.equal(h,.071);
    assert.ok(Math.abs((a[1]+b[1]+c[1])/3-ground(x,z)-h)<.011);
    top++;
  }
  assert.equal(top,30);
  assert.equal(insetLift(-807,405),.071);
  assert.equal(insetLift(-807,414),0);
  assert.equal(insetLift(-803,414),.071);
  assert.equal(padLift(-805,416,ground),0);
});

test('three relocated trunks keep the diagonal border and the 1104 approach clear',()=>{
  const items=kangyiTrees(sites,W.roads);
  const moved=items.filter(t=>t.k===0&&[404.98,406.38,417.02].includes(t.z));
  assert.equal(moved.length,3);
  assert.ok(!items.some(t=>insetLift(t.x,t.z)));
  for(const t of moved){
    assert.ok(W.roadGap(t.x,t.z)>2);
    for(const p of items)if(t!==p&&p.k<2)assert.ok(Math.hypot(t.x-p.x,t.z-p.z)>2);
  }
  for(const t of items)if(t.k<2&&t.x> -813&&t.x< -805)assert.ok(Math.abs(t.z-410.35)>1.5);
});
