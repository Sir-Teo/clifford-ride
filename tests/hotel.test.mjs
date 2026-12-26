import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadGap} from '../landmarks.js';
import {hotelFront,isCliffordHotel,hotelApproach} from '../hotel.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const b=data.buildings[922],p=W.pts(b[4]);
const lo=Math.max(...p.map(q=>W.ground(...q)))+.25,top=lo+15*3.1+1;

test('only the known 祈福酒店 shell takes the bespoke elevations',()=>{
  assert.deepEqual(data.buildings.filter(isCliffordHotel),[b]);
  const changed=structuredClone(b);
  changed[4][0]++;
  assert.equal(isCliffordHotel(changed),false);
  assert.equal(isCliffordHotel([8,17,...b.slice(2)]),false);
});

test('Clifford Hotel fits the mapped plot, with nine rows of fourteen balconies on each long wall',()=>{
  const boxes=[],panes=[],signs=[];
  hotelFront({p,lo,top},{
    box:(...args)=>boxes.push(args),
    sign:(...args)=>signs.push(args),
    buf:mat=>({quad:(...args)=>panes.push([mat,...args])}),
    ground:W.ground,
  });
  for(const [,x,y,z,w,h,d,,angle] of boxes){
    assert.ok(w>0 && h>0 && d>0 && y+h<=top+.001);
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
      const u=x+a*Math.cos(angle)+b*Math.sin(angle),v=z-a*Math.sin(angle)+b*Math.cos(angle);
      assert.ok(roadGap(u,v)>2);
    }
  }
  for(const [,a,b,c,d,n,uv] of panes){
    assert.ok([a,b,c,d,n,uv].flat(2).every(Number.isFinite));
    assert.ok(c[1]>b[1] && c[1]<=top);
    assert.ok((b[0]-a[0])*n[2]-(b[2]-a[2])*n[0]>0);
    assert.ok(!W.inside(p,a[0],a[2]));
  }
  const seeds=panes.filter(([mat])=>mat!=='rail').map(p=>p.at(-1));
  assert.ok(seeds.every(v=>Number.isInteger(v)&&v>=0&&v<=65535));
  assert.equal(new Set(seeds).size,seeds.length);
  for(const direction of [-1,1]){
    const rails=panes.filter(([mat,,,,,n])=>mat==='rail'&&n[0]*direction>.99);
    assert.equal(rails.length,14*9);
    const rows=new Set(rails.map(([,a])=>a[1]));
    assert.equal(rows.size,9);
    for(const y of rows)assert.equal(rails.filter(([,a])=>a[1]===y).length,14);
  }
  assert.equal(signs.filter(([s])=>Array.isArray(s)&&s.join('')==='祈福酒店').length,2);
  assert.equal(signs.filter(([s])=>typeof s==='string'&&s.replaceAll(' ','')==='CLIFFORDHOTEL').length,2);
  assert.equal(signs.length,5);
  for(const [,x,y,z,,w,h] of signs)assert.ok(w>0 && y+h/2<=top && !W.inside(p,x,z));
  assert.ok(boxes.length*12+2*panes.length<4200);
});

test('only eight generated objects clear the eastern approach',()=>{
  const removed=data.items.filter(([x,z,k])=>hotelApproach({x:x/10,z:z/10,k}));
  assert.deepEqual(removed.map(t=>t[2]).sort(),[0,0,2,2,2,2,2,4]);
  assert.equal(hotelApproach({x:750,z:-949.5,k:3}),false);
  for(const z of [-954.6,-949.5,-944.4]){
    const gap=roadGap(752,z);
    assert.ok(gap>1.6 && gap<2.1,'apron reaches sidewalk inside the roadside kerb');
  }
});
