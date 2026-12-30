import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {firstStreetShift} from '../hujing-parking.js';
import {clearTableParking} from '../luyi-tables.js';
import {laneTarget} from '../junction-path.js';
import {parkedAvoidance,spatialHash} from '../navigation.js';

W.setData(data);
W.prepRoads();
const row=W.D.items.filter(([x,z,k])=>k===4&&x>=-4600&&x< -1200&&Math.abs(z-8496)<60)
  .map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100,w:1.04,l:2.52}));
for(const c of row)clearTableParking(c);
const r=W.roads[647],grid=spatialHash(8);
for(const c of row)grid.put(c.x-1.5,c.z-1.5,c.x+1.5,c.z+1.5,c);
const dodge=parkedAvoidance(grid,x=>x);
function gap(a,b){
  const x=a.x-b.x,z=a.z-b.z,u=Math.abs(Math.cos(a.s-b.s)),v=Math.abs(Math.sin(a.s-b.s));
  const along=(p,q)=>Math.max(Math.abs(x*Math.cos(p.s)-z*Math.sin(p.s))-p.w-q.w*u-q.l*v,
    Math.abs(x*Math.sin(p.s)+z*Math.cos(p.s))-p.l-q.l*u-q.w*v);
  return Math.max(along(a,b),along(b,a));
}
function drive(dir,bus,speed,dt,shift){
  const path=[],k=1-Math.exp(-5*dt);
  let x,z,s,min=100,max=0;
  for(let d=dir>0?226:577;d>=226&&d<=577;d+=dir*dt*speed){
    const [lx,lz,u,v,cx,cz]=laneTarget({r,d,dir,plan:{}});
    const n=shift(cx,dir,bus);
    const [X,Z]=dodge(lx+v*n,lz-u*n,u,v,cx,cz,bus?2.4:2.05);
    x??=X;z??=Z;
    max=Math.max(max,Math.abs(k*((X-x)*v-(Z-z)*u)));
    x+=k*(X-x);z+=k*(Z-z);
    const target=Math.atan2(u,v);
    s??=target;
    s+=k*Math.atan2(Math.sin(target-s),Math.cos(target-s));
    const body={x,z,s,w:bus?1.25:1.01,l:bus?5.3:2.5};
    for(const c of row)if(Math.abs(x-c.x)<10)min=Math.min(min,gap(body,c));
    path.push(body);
  }
  return {path,min,max};
}

test('the north row ends before both side streets and the usual lane resumes',()=>{
  assert.equal(new Set(row.map(c=>c.x)).size,24);
  assert.equal(r.n,'湖景一街');
  assert.equal(r.w,8.5);
  for(const x of [-470,-467,-108,44])for(const dir of [-1,1])
    assert.equal(Math.abs(firstStreetShift(x,dir,true)),0);
});

// Use the actual heading and positional smoothing. Compare all overlapping
// longitudinal positions so the meeting point need not be chosen in advance.
for(const dt of [.05,1/30])test('all oncoming pairs pass the full row at dt '+dt,()=>{
  const profiles=[[true,7],[false,10],[true,3]];
  const east=profiles.map(([bus,speed])=>drive(-1,bus,speed,dt,firstStreetShift));
  for(const e of east)e.path.reverse();
  for(const [bus,speed] of profiles){
    const west=drive(1,bus,speed,dt,firstStreetShift);
    assert.ok(west.min>.14&&west.max<.06,[west.min,west.max].join());
    for(const e of east){
      let lo=0;
      for(const a of west.path){
        while(lo<e.path.length&&e.path[lo].x>a.x+11)lo++;
        for(let j=lo;j<e.path.length&&e.path[j].x>=a.x-11;j++)
          if(gap(a,e.path[j])<=.38)assert.fail([a.x,a.z,e.path[j].x,e.path[j].z,gap(a,e.path[j])].join());
      }
    }
  }
});
