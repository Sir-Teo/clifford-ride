import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {flowers} from '../wonderland-plaza.js';
import {makeYardLink,yardLinkPlan,yardLinkBlocked} from '../oldyard-link.js';

W.setData(data);
W.prepRoads();
const boxes=[],cylinders=[],solids=[],signs=[],faces=[];
makeYardLink({ground:W.ground,lin:W.lin,buf:m=>({quad:(...q)=>faces.push([m,...q])}),
  box:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q),
  cyl:(...q)=>cylinders.push(q),sign:(...q)=>signs.push(q)});
const close=(a,b)=>Math.abs(a-b)<1e-6;

test('the continuous pedestrian deck meets the yard and follows the map bends',()=>{
  const deck=faces.filter(([m,a,b,c,d,n])=>m==='plain'&&n[1]>.99&&close(a[1],26.45));
  assert.equal(deck.length,yardLinkPlan.length-2);
  assert.deepEqual(yardLinkPlan[0],[379,-917.6]);
  assert.equal(yardLinkPlan.at(-1)[0],496);
  assert.ok(close(deck[0][1][2]-deck[0][4][2],4.2));
  for(const [i,[,a,b,c,d]] of deck.entries()){
    const [x,z]=yardLinkPlan[i];
    assert.ok(close((a[0]+d[0])/2,x)&&close((a[2]+d[2])/2,z));
    if(i){assert.deepEqual(a,deck[i-1][2]);assert.deepEqual(d,deck[i-1][3])}
  }
  for(const [, ...q] of faces){
    assert.ok(q.flat(2).every(Number.isFinite));
    assert.ok(close(Math.hypot(...q[4]),1));
  }
  for(const [,x,y,z,w,h,d,,...angles] of boxes){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite)&&Math.min(w,h,d)>0);
  }
});

test('piers, sign and stair avoid kerbs, paths, landing, lilies and seating',()=>{
  function check(x,z,margin=3){
    assert.ok(W.roadGap(x,z)>margin);
    for(const [X,Z] of flowers)assert.ok(Math.hypot(x-X,z-Z)>5.5);
    for(const [X,Z] of [[455,-924],[506,-931],[401,-955]]){
      assert.ok(Math.abs(x-X)>4||Math.abs(z-Z)>1.7);
    }
  }
  for(const [x,z,w,d] of solids){
    assert.ok(x-w/2>=382&&x+w/2<=496);
    for(let u=0;u<=w;u+=.25)for(const s of [-1,1])check(x+u-w/2,z+d*s/2);
  }
  for(const [,x,y,z,r,h] of cylinders){
    assert.ok(y+h>W.ground(x,z)&&h>0);
    assert.ok(solids.some(([X,Z,w,d])=>X===x&&Z===z&&Math.min(w,d)>=2*r));
  }
  for(const [,a,b,c,d] of faces){
    for(let i=0;i<=50;i++){
      // The cantilevered bands also clear the 2.1 m footway.
      for(const [p,q] of [[a,b],[d,c]])check(p[0]+(q[0]-p[0])*i/50,p[2]+(q[2]-p[2])*i/50,2.6);
    }
  }
  const filtered=data.items.filter(([x,z,k])=>yardLinkBlocked({x:x/10,z:z/10,k}));
  assert.ok(filtered.length&&filtered.every(([x,z,k])=>k<2&&x>3740&&x<5000&&z< -9120&&z> -9500));
});

test('the three stair flights finish just above the paved plaza',()=>{
  const steps=boxes.filter(([m,x,y,z,w,h,d])=>m==='white'&&x>=478&&close(d,4.2));
  assert.ok(steps.length>40);
  let current=26.45,landing=0,edge=478;
  for(const [,x,y,z,w,h] of steps){
    if(w>1)landing++;
    assert.ok(close(x-w/2,edge));
    assert.ok(y<=current+.001&&current-y<.18);
    current=y;edge=x+w/2;
    assert.ok(y+h>W.ground(x,z)+.07);
  }
  assert.equal(landing,3);
  assert.ok(close(edge,496));
  assert.ok(close(current-W.ground(edge,steps.at(-1)[3]),.08));
});

test('the single north-facing display sits on three round supports and draws local plaza artwork',()=>{
  assert.equal(signs.length,1);
  const [,x,y,z,yaw,w,h,opt]=signs[0];
  assert.deepEqual([x,yaw,w,h],[423,Math.PI,30,8]);
  const screen=boxes.find(([m,X,Y,Z,W,H])=>m==='metal'&&x===X&&W>w&&H>h);
  assert.ok(screen&&z<screen[3]-screen[6]/2);
  assert.ok(y-h/2-W.ground(x,z)>3.4);
  const supports=cylinders.filter(([m,X,Y,Z,r,H])=>Math.abs(Z-z)<1&&Math.abs(X-x)<15&&H>3);
  assert.equal(supports.length,3);
  const labels=[],g=new Proxy({fillText:s=>labels.push(s),
    createLinearGradient:()=>({addColorStop(){}})},{get:(o,key)=>o[key]??(()=>{})});
  opt.draw(g,2000,533);
  assert.ok(labels.some(s=>s.replaceAll(' ','')==='祈福广场'));
  assert.ok(labels.includes('CLIFFORD  SQUARE'));
  assert.ok(opt.glow>opt.day);
});
