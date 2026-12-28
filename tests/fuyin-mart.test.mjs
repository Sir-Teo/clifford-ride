import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {fuyinMart,martAccess,martGround,fuyinRoof} from '../fuyin-mart.js';
import {fuyinRing} from '../fuyin-mart-plan.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const noop=()=>{},g=new Proxy({createLinearGradient:()=>({addColorStop:noop})},
  {get:(t,k)=>t[k]??noop});

for(const compact of [true,false]){
  const profile=compact?'compact':'full';
  const tops=[],buffers={},signs=[],solids=[],night=[],mats={},boxes=[];
  fuyinMart({...W,compact,tops,night,mats,cv:()=>[{},g],tx:()=>null,
    buf:m=>buffers[m]??=new W.Buf(),box:(...p)=>boxes.push(p),ball:noop,
    sign:(...p)=>signs.push(p),solid:(...p)=>solids.push(p),cyl:noop});

  test(profile+' · two east-facing retailers occupy a single surveyed outline',()=>{
    assert.deepEqual(tops,[fuyinRoof(W.ground)]);
    assert.deepEqual(tops[0].p,fuyinRing);
    assert.deepEqual(signs.map(p=>p[0]),['赛百味','SUBWAY','便利店','PRIME MART']);
    assert.ok(signs.every(([,x,,,a])=>x>404.1&&a===Math.PI/2));
    assert.equal(buffers.martGlass.nv,4*(12+1));
    assert.equal(buffers.martFront.ni,24*3*2);
    for(const b of Object.values(buffers)){
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    }
    assert.equal(Math.max(...boxes.map(([,x,y,z,w,h])=>y+h)).toFixed(3),tops[0].top.toFixed(3));
    for(const [x,z,w,d] of solids)for(const s of [-1,1])for(const t of [-1,1])
      assert.ok(nearRoad(x+s*w/2,z+t*d/2).e>1);
  });

  test(profile+' · parking apron meets the bike surface and stops before the travel lane',()=>{
    const b=buffers.plain;
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.slice(i*3,i*3+3);
      const delta=y-W.ground(x,z)-martGround(x,z,W.ground);
      assert.ok(delta>=-.002&&delta<=.012);
      assert.ok(nearRoad(x,z).e>.1);
    }
    for(const [x,z] of [[415.6,54],[397,89],[392,43],[407,81]])
      assert.equal(martGround(x,z,W.ground),0);
  });
}

test('tree replacement and parked vehicles leave the shop door and corner clear',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const n=items.length;
  martAccess(items);
  assert.ok(items.length<n);
  assert.ok(items.every(t=>!W.inside(fuyinRing,t.x,t.z)));
  const row=items.slice(-12);
  assert.equal(row.filter(t=>t.k===4).length,6);
  assert.equal(row.filter(t=>t.k===5).length,6);
  for(const t of row){
    const d=t.k===4?2.63:1.2;
    assert.ok(t.x-d>405.9&&nearRoad(t.x+d,t.z).e>0);
    assert.ok(Math.abs(t.z-54.38)>2.3);
    assert.ok(row.every(u=>t===u||Math.abs(t.z-u.z)>(u.k===4||t.k===4?1.92:1)));
  }
});
