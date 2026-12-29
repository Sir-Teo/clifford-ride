import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {hospitalEntries} from '../hospital-entries.js';
import {courtLift,hospitalBlocked} from '../hospital-courts.js';
import {westAccessBlocked,westAccessKerb,westDrives} from '../hospital-west-drive.js';
import {clinicSite} from '../estate-annexes.js';

W.setData(data);
W.prepRoads();

test('the gate lanes and the bend lose only ten affected parking pads',()=>{
  const bays=W.D.bays.filter(([x,z])=>westAccessBlocked(x/10,z/10,4));
  assert.deepEqual(bays.map(b=>b[1]),[-6815,-7126,-7155,-7190,-7231,-7286,-7338,-7392,-7509,-7587]);
  for(const [x,z] of bays)assert.ok(hospitalBlocked({x:x/10,z:z/10,k:4}));
  assert.equal(westAccessBlocked(-473.9,-744.4,3),false);
  assert.equal(westAccessKerb(224,-475,-738),false);
  assert.equal(westAccessKerb(613,-453.85,-737),true);
  assert.equal(westAccessKerb(609,-469,-681.35),true);
  for(const [id,lo,hi] of [[609,16,56],[613,16,108]]){
    for(let d=lo;d<=hi;d+=.25){
      const [x,z,tx,tz]=W.at(W.roads[id],d);
      for(const v of [-2.08,0,2.08])assert.equal(courtLift(x-tz*v,z+tx*v),0);
    }
  }
  assert.equal(courtLift(-450.29,-736),.213);
  assert.equal(courtLift(-445,-736),.188);
  assert.equal(courtLift(-463.3,-682.3),.114);
  for(const x of [-466.53,-460.87])assert.equal(courtLift(x,-697.54),.126);
  for(let z=-700;z<=-683.33;z+=.1)assert.ok(courtLift(-454.38,z)>=.126);
  for(let x=-454.38;x>=-463.7;x-=.1)assert.ok(courtLift(x,-683.33)>=.126);
  assert.equal(courtLift(-453.3,-690),0);
  assert.equal(courtLift(-460,-704.1),0);
  assert.ok(westAccessBlocked(-466,-701,1));
  assert.ok(!westAccessBlocked(-466,-701,3));
  assert.deepEqual(westDrives(W,{p:[]},{}),[]);
});

for(const compact of [true,false])test('three additional covers, four raised west arms and graded islands in '+(compact?'compact':'full'),()=>{
  const boxes=[],solids=[],sheets={},text=[];
  let tris=0;
  const items=hospitalEntries({...W,tops:roofs,compact,
    box(m,x,y,z,w,h,d,c,a=0,b=0,r=0){
      if(x> -430)return;
      assert.ok([x,y,z,w,h,d,a,b,r].every(Number.isFinite)&&w>0&&h>0&&d>0);
      boxes.push({x,y,z,w,h,d,r});
      tris+=12;
    },
    solid:(...q)=>{if(q[0]< -430)solids.push(q)},
    sign(t,x,y,z,a,w,h,o){
      if(x> -430)return;
      text.push(t);
      o.draw?.({fillText:s=>text.push(s)},522,68);
    },
    buf(m,x){
      return x> -430?{quad(){}}:sheets[m]??=new W.Buf();
    },
    cyl(m,x,y,z,r,h,c,n){if(x< -430)tris+=4*n}
  });
  for(const b of Object.values(sheets)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    tris+=b.ni/3;
  }
  assert.ok(tris<11500, String(tris));
  const posts=boxes.filter(p=>p.w===.124&&p.h>3.8);
  assert.equal(posts.length,6);
  for(const {x,y,z} of posts)assert.ok(Math.abs(y-W.ground(x,z)-.076)<.001);
  assert.equal(boxes.filter(p=>p.r&&p.h===.365).length,28);
  assert.ok(text.includes('4 m')&&text.some(t=>t.includes('胸痛中心')));
  assert.ok(text.some(t=>Array.isArray(t)&&t.join('')==='发 热 门 诊FEVER CLINIC'));
  assert.ok(solids.some(q=>q.every((v,i)=>v===clinicSite[i])));
  const [cx,cz]=clinicSite;
  const frame=boxes.filter(p=>p.z< -696&&p.z> -700&&p.d===2.81&&p.w===.084);
  assert.equal(frame.length,11);
  assert.ok(frame.every(p=>p.y-W.ground(p.x,p.z)>3));
  assert.ok(boxes.some(p=>p.x===cx&&Math.abs(p.y+p.h-W.ground(cx,cz)-6.38)<.001));
  const doors=boxes.filter(p=>p.z< -696&&p.z> -698&&p.w===1.75&&p.h===3.47);
  assert.equal(doors.length,2);
  assert.ok(doors.every(p=>Math.abs(Math.abs(p.x-cx)-2.83)<.001));
  for(const [x,z,w,d] of solids)for(const X of [-w/2,w/2])for(const Z of [-d/2,d/2])
    assert.ok(W.roadGap(x+X,z+Z)>.12,`${x},${z}`);
  const cars=items.filter(p=>p.k===4);
  assert.equal(cars.length,4);
  for(const {x,z,s} of cars)for(const a of [-2.45,2.45])for(const b of [-1.03,1.03]){
    const X=x+a*Math.sin(s)+b*Math.cos(s),Z=z+a*Math.cos(s)-b*Math.sin(s);
    assert.ok(W.roadGap(X,Z)>.42);
    assert.equal(courtLift(X,Z),.104);
  }
});
