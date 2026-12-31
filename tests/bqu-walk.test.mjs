import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {bquCars} from '../bqu-parking.js';
import {bquLift} from '../bqu-gardens.js';
import {fulinWalkAxes} from '../bqu-site.js';
import {fulinPath,fulinPathLift} from '../bqu-walk.js';

W.setData(data);W.prepRoads();
const walls=[],boxes=[],panels=[];
const trees=fulinPath({ground:W.ground,lin:W.lin,walls,box:(...args)=>boxes.push(args),
  buf:m=>({quad:(...args)=>panels.push([m,args.slice(0,4)])})});
const lift=(x,z)=>bquLift(x,z,W.D.bqu.sites,W.ground);

test('six ends meet the numbered streets and keep A and B house entrances independent',()=>{
  assert.deepEqual(fulinWalkAxes.map(a=>a.i),[701,700,699,258]);
  const paving=panels.filter(([m,p])=>m==='plain'&&p[0][0]>690);
  assert.equal(paving.length,180);
  let edge=0;
  for(const [,p] of paving)for(const [x,y,z] of p){
    const gap=W.roadGap(x,z);
    assert.ok(gap>=-1e-5);
    if(gap<1e-5)edge++;
    assert.ok(Math.abs(W.ground(x,z)+lift(x,z)-y)<1e-6);
    assert.equal(bquLift(x,z,W.D.aqu.sites,W.ground),0);
  }
  assert.equal(edge,24);
  for(const axis of fulinWalkAxes){
    assert.equal(fulinPathLift(692,axis.z(692)),0);
    assert.equal(W.roadY(W.roads[axis.i].c),.13);
  }
  assert.equal(fulinPathLift(692,-135),0);
  assert.equal(fulinPathLift(692,8),0);
});

test('three lines traverse the clipped beds and both bin groups without touching a car or a wall',()=>{
  assert.ok(panels.length*2+boxes.length*12<=1880);
  assert.equal(trees.length,18);
  const cars=bquCars().filter(t=>Math.abs(t.x-692)<8);
  for(const s of [-.47,0,.47]){
    let prev;
    for(let z=-126.1;z<=-3.9;z+=.11){
      const x=692.05+(z+85)*.0034+s;
      const d=W.roadGap(x,z),rise=lift(x,z);
      if(d>0)assert.equal(rise,.13);
      const h=W.ground(x,z)+(d>0?rise:.13);
      if(prev!==undefined)assert.ok(Math.abs(h-prev)<.018);
      prev=h;
      for(const [a,b,c,e] of walls)assert.ok(seg(x,z,[a,b],[c,e])[0]>.53);
      for(const t of trees)assert.ok(Math.hypot(x-t.x,z-t.z)>1.7);
      for(const t of cars)assert.ok(Math.hypot(x-t.x,z-t.z)>3);
    }
  }
});

test('three bins flank the walk opposite the pitched cover on Seventeenth',()=>{
  const group=boxes.filter(([,x,,z])=>x>688&&x<698&&z> -10);
  const panes=panels.filter(([m,p])=>m==='metal'&&p[0][0]>694&&p[0][2]>-10);
  assert.equal(panes.length,12);
  assert.ok(group.length*12+panes.length*2<=552);
  assert.ok((panels.length-panes.length)*2+(boxes.length-group.length)*12<1350);
  const bins=group.filter(a=>a[4]===.59);
  assert.deepEqual(bins.map(a=>a[7]),['#215793','#31383c','#215793']);
  for(const [,x,,z,w,,d] of bins){
    assert.ok(x+w/2<690.22);
    assert.ok(W.roadGap(x,z+d/2)>0);
  }
  const roof=group.filter(a=>a[7]==='#e1d6af');
  assert.equal(roof.length,2);
  assert.ok(roof[0][10]>.4&&roof[0][10]===-roof[1][10]);
  assert.ok(roof[0][1]>694);
});

test('the two pulls at Seventeenth meet the closed metal doors on both brackets',()=>{
  const leaf=boxes.find(([m,x,,z,w])=>m==='metal'&&x===695.81&&z===-8.23&&w===2.98);
  const pulls=boxes.filter(([,x,,,w,h])=>x>695&&w===.027&&h===.353);
  assert.equal(pulls.length,2);
  for(const [,x,y,z,w,h,d] of pulls){
    const mounts=boxes.filter(([,u,,,width])=>u===x&&width===.037);
    assert.equal(mounts.length,2);
    for(const [,,Y,Z,W,H,D] of mounts){
      assert.ok(Y>y&&Y+H<y+h&&W>=w);
      assert.ok(Z-D/2<leaf[3]+leaf[6]/2&&Z+D/2>z-d/2);
    }
  }
});

test('both Sixteenth lids tilt back from the rim, clear of the garden walk',()=>{
  const bins=boxes.filter(([,x,,z])=>x>693&&x<695&&z> -49&&z< -47);
  const lids=bins.filter(b=>b[4]===.59);
  assert.deepEqual(lids.map(b=>b[7]),['#1762ac','#434646']);
  for(const [,x,y,z,w,h,,c,,angle] of lids){
    const body=bins.find(b=>b[1]===x&&b[4]===.52);
    assert.equal(body[7],c);
    const hingeZ=z-h/2*Math.sin(angle),hingeY=y+h/2*(1-Math.cos(angle));
    assert.ok(Math.abs(hingeZ-(body[3]-body[6]/2))<.01);
    assert.ok(Math.abs(hingeY-(body[2]+body[5]))<.01);
    assert.ok(angle<0&&x-w/2>693.25&&W.roadGap(x,body[3]+body[6]/2)>0);
    const opening=panels.find(([m,p])=>m==='metal'&&Math.abs(p[0][0]+.22-x)<1e-5);
    assert.ok(opening&&opening[1].every(([,H])=>H>body[2]+body[5]));
  }
});
