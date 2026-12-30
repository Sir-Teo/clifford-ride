import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {aquPassage,aquPassageLift,passageVerge} from '../aqu-passage.js';
import {aquLawn} from '../aqu-lawn.js';
import {aquSites} from '../aqu-site.js';
import {aquBlocked,aquTrees,aquCars} from '../aqu-parking.js';

W.setData(data);W.prepRoads();

test('13S walk connects the two lane edges inside the tree and terrace clearance',()=>{
  const old=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>t.k<=2&&!aquBlocked(t));
  passageVerge(old);
  const items=[...old,...aquTrees(),...aquCars()].filter(t=>Math.abs(t.x-1066.84)<4&&t.z< -45&&t.z> -87);
  const sites=aquSites.filter(s=>s.n===13);
  for(const r of [W.roads[699],W.roads[700]]){
    const [[a,b],[c,d]]=r.p.slice(-2),z=b+(d-b)*(1066.84-a)/(c-a);
    assert.equal(aquPassageLift(1066.84,z),0);
    assert.ok(Math.abs(Math.abs(z-(r.i===699?-48.575:-83.941))-r.w/2)<.03);
  }
  for(let z=-83.94;z< -48.58;z+=.1)for(const x of [1066.06,1066.84,1067.62]){
    assert.equal(aquPassageLift(x,z),.209);
    assert.ok(!sites.some(s=>W.inside(s.p,x,z)));
    for(const t of items)assert.ok(Math.hypot(x-t.x,z-t.z)>(t.k===4?2.5:t.k===2?.35:.85));
  }
});

for(const [name,build,lift,expected,limit] of [
  ['lawn',aquLawn,.067,305.752,77],['13S',aquPassage,.209,1.72*35.366,70]
])test(name+' paving matches walking height across every triangle',()=>{
  const p=new W.Buf(),lamps=[],noop=()=>{};
  build({...W,buf:m=>m==='pave'?p:new W.Buf(),walls:[],box:noop,put:noop,at:noop,
    solid:noop,cyl:noop,canopyLamps:lamps});
  assert.equal(lamps.length,1);
  assert.ok(lamps[0].x<1065.6);
  assert.ok(p.ni/3<=limit);
  let area=0;
  for(let i=0;i<p.ni;i+=3){
    const [a,b,c]=Array.from(p.I.subarray(i,i+3),v=>p.P.subarray(3*v,3*v+3));
    const cross=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);
    if(!cross)continue; // vertical edging
    area+=Math.abs(cross)/2;
    for(let u=0;u<=12;u++)for(let v=0;v<=12-u;v++){
      const [x,y,z]=Array.from(a,(n,k)=>n+((b[k]-n)*u+(c[k]-n)*v)/12);
      assert.ok(Math.abs(W.ground(x,z)+lift-y)<.00001);
    }
  }
  assert.ok(Math.abs(area-expected)<.003);
});
