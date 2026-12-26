import test from 'node:test';
import assert from 'node:assert/strict';
import source from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {isHuoliAnnex,buildHuoliAnnex,blocksHuoliAnnex} from '../huoli-annex.js';

W.setData(source);
W.prepRoads();
const model=W.D.buildings.find(isHuoliAnnex);
const p=W.pts(model[4]),lo=W.ground(214,-781)+.25,top=lo+16.5;

function render(){
  const boxes=[],quads=[],solids=[],pipes=[];
  buildHuoliAnnex({
    ground:W.ground,lin:W.lin,box:(...args)=>boxes.push(args),
    cyl:(...args)=>pipes.push(args),solid:(...args)=>solids.push(args),
    buf:m=>({quad:(...args)=>quads.push([m,...args])})
  },{p,lo,top,floors:model[1],huoliAnnex:true});
  return {boxes,quads,solids,pipes};
}

test('the unnamed L has a unique ring and style',()=>{
  assert.deepEqual(W.D.buildings.filter(isHuoliAnnex),[model]);
  for(const i of [0,1,2,3,4,5]){
    const b=structuredClone(model);
    if(i===4)b[4][4]++;
    else b[i]=i===3?'named':b[i]+1;
    assert.equal(isHuoliAnnex(b),false);
  }
  assert.equal(isHuoliAnnex(null),false);
});

test('the two south faces have three lights per level and a separate roof enclosure',()=>{
  const {boxes,quads,pipes}=render();
  for(const z of [-807,-781]){
    const panes=quads.filter(([,a,b,c,,n,uv])=>n[2]===1&&Math.abs(a[2]-z)<.2&&
      c[1]-a[1]>1.5&&c[1]-a[1]<2.6&&uv[1][0]===2);
    assert.equal(panes.length,15);
    assert.equal(new Set(panes.map(([,a])=>a[0])).size,3);
    assert.equal(new Set(panes.map(([,a])=>a[1])).size,5);
  }
  for(const [,a,b,c,d,n,uv,tint] of quads){
    assert.ok([a,b,c,d,n,uv,tint].flat(2).every(Number.isFinite));
    const A=b.map((v,i)=>v-a[i]),B=c.map((v,i)=>v-a[i]);
    const cross=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
    assert.ok(cross.reduce((sum,v,i)=>sum+v*n[i],0)>0);
  }
  for(const [,x,y,z,r,h] of pipes)assert.ok(y+h<top&&r>0&&h>0);
  assert.ok(boxes.some(([,x,y,z,w,h,d])=>x<198&&x>191&&z< -807&&y+h>top&&w>4&&d>6));
});

test('the low projection stays off the carriageway and removes only conflicting plants',()=>{
  const {boxes,solids}=render();
  assert.equal(solids.length,1);
  const [X,Z,width,depth]=solids[0];
  assert.equal(X-width/2,214);
  assert.ok(width>5&&depth>8&&Z< -782&&Z> -791);
  const cars=W.D.items.filter(([x,z,k])=>k===4&&x>2200&&x<2260&&z> -8000&&z< -7780);
  assert.ok(cars.length>=2);
  for(const [,x,y,z,w,h,d,,angle=0] of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
      const u=x+a*Math.cos(angle)+b*Math.sin(angle),v=z-a*Math.sin(angle)+b*Math.cos(angle);
      assert.ok(W.roadGap(u,v)>2);
    }
    // Closest point on the rotated footprint, including its long sides.
    for(const [cx,cz] of cars){
      const X=cx/10-x,Z=cz/10-z;
      const dx=Math.abs(X*Math.cos(angle)-Z*Math.sin(angle))-w/2;
      const dz=Math.abs(X*Math.sin(angle)+Z*Math.cos(angle))-d/2;
      assert.ok(Math.hypot(Math.max(0,dx),Math.max(0,dz))>3);
    }
  }
  const removed=W.D.items.filter(([x,z,k])=>blocksHuoliAnnex({x:x/10,z:z/10,k}));
  assert.ok(removed.some(([,z,k])=>k===0&&z===-7868));
  assert.ok(removed.every(([x,z,k])=>k<3&&x>2140&&z>=-7920&&z<=-7810));
  assert.equal(blocksHuoliAnnex({x:X,z:Z,k:4}),false);
});

test('the north wedge fits above the entrance and below both flanking sills',()=>{
  const {quads,boxes}=render();
  const wedge=quads.filter(([,a,b,c,d])=>[a,b,c,d].some(p=>p[2]< -827));
  const y=wedge.flatMap(([,a,b,c,d])=>[a[1],b[1],c[1],d[1]]);
  assert.ok(y.length);
  const door=boxes.find(([,x,,z,w])=>z< -825&&x>200&&w===3.46);
  assert.ok(door&&door[2]+door[5]<Math.min(...y));
  const sills=boxes.filter(([,x,,z,w,h])=>z< -825&&x>=194&&x<=207&&h===.105);
  assert.ok(sills.length>=2&&sills.every(b=>b[2]>Math.max(...y)));
});
