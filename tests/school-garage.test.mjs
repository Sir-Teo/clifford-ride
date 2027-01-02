import test from 'node:test';
import {gate} from '../gate-island.js';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {garageOpenings,blocksSchoolGarage,schoolGarage,schoolDeckHeight,schoolGarageLift} from '../school-garage.js';
import {northWall} from '../school-north-bend.js';
import {cornerEnd,cornerSouth} from '../school-corner.js';

W.setData(data);
W.prepRoads();
const deck=schoolDeckHeight(W.ground);
const boxes=[],quads=[],walls=[],mats={},night=[],letters=[],paint=[];
const env={ground:W.ground,lin:W.lin,box:(...args)=>boxes.push(args),
  buf:m=>({quad:(...args)=>quads.push([m,...args])}),walls,mats,night,
  cv:(w,h)=>[{width:w,height:h},{fillRect(...r){if(w===1024&&h===256)paint.push([...r,this.fillStyle])},strokeRect(){},fillText:s=>letters.push(s)}],
  tx:c=>c};
schoolGarage(env);

test('the Clifford School track is fully supported at a common height above 学院路',()=>{
  assert.ok(Math.abs(deck-W.ground(240.3,-530)-W.roadY(5)-4.7)<1e-6);
  const [,west,north,east,south]=data.sport.find(([k,x])=>k==='track'&&x===259);
  const support=boxes.filter(([,x,y,z,w,h,d])=>Math.abs(y+h-deck+.035)<1e-7);
  // The rounded corner at 学院路 has its own slab, in school-corner.js.
  for(let x=west;x<=east;x+=2)for(let z=north;z<=south;z+=2)
    assert.ok(x<cornerEnd&&z<cornerSouth||support.some(([,X,,Z,w,,d])=>
      Math.abs(x-X)<=w/2+1e-6&&Math.abs(z-Z)<=d/2+1e-6));
  for(let x=west;x<=east;x+=2)for(let z=north;z<=south;z+=2){
    const g=W.ground(x,z);
    assert.ok(g<deck-.45);
    assert.ok(x<cornerEnd&&z<cornerSouth||boxes.some(([,X,y,Z,w,h,d])=>y<=g&&y+h>g&&
      Math.abs(x-X)<=w/2+1e-6&&Math.abs(z-Z)<=d/2+1e-6));
  }
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      assert.ok(W.roadGap(x+u,z+v)>.3);
    }
  }
  assert.ok(walls.every(w=>w.every(Number.isFinite)));
  for(const [north,south] of garageOpenings){
    assert.ok(walls.some(([a,b,c,d])=>a===254.3&&c===254.3&&b===south&&d===north));
    assert.ok(!walls.some(([x,z,u,v])=>x===251.3&&u===x&&Math.min(z,v)<south&&Math.max(z,v)>north));
  }
});

test('north corner rails finish at the end piers without crossing the field handrail',()=>{
  const runs=boxes.filter(([m,,,z,w])=>m==='metal'&&z===-579.6&&w>1);
  assert.equal(runs.length,6);
  for(const [,x,,,w] of runs){
    assert.ok(Math.min(Math.abs(x+w/2-northWall.left),Math.abs(x-w/2-northWall.right))<1e-6);
  }
});

test('both ramps clear the terrain and slope down beyond the barriers',()=>{
  // The eastern exit has its own checks in school-east-front.test.mjs.
  const drive=quads.filter(([m,a])=>m==='lane'&&a[0]<300),heights=new Map();
  assert.ok(drive.length>100);
  for(const [,a,b,c,d,n] of drive){
    assert.deepEqual(n,[0,1,0]);
    assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
    for(const [x,y,z] of [a,b,c,d]){
      const id=x.toFixed(5)+','+z.toFixed(5);
      if(heights.has(id))assert.ok(Math.abs(heights.get(id)-y)<1e-5);
      heights.set(id,y);
      assert.ok(y>W.ground(x,z)+.04);
      assert.ok(deck-.47-y>2.45);
      assert.ok(W.roadGap(x,z)>0);
    }
  }
  for(const [north,south] of garageOpenings){
    const ys=drive.filter(([,p])=>p[2]>=north&&p[2]<=south).map(([,p])=>p[1]);
    assert.ok(Math.max(...ys)>ys[0]+.15&&Math.max(...ys)>ys.at(-1)+.15);
  }
  const signs=quads.filter(([m,a])=>m==='schoolParking'&&a[0]<300);
  assert.equal(signs.length,3);
  const centres=signs.map(([,a,b])=>(a[2]+b[2])/2);
  assert.ok(Math.abs((centres[1]+centres[2])/2-centres[0]-104)<.01);
  assert.deepEqual(signs.map(q=>q[6][0][1]>.5),[true,true,false]);
  assert.deepEqual(night.map(n=>n[0]),[mats.schoolParking,mats.gateStrip]);
  for(const label of ['出口','EXIT','入口','ENTRY'])assert.ok(letters.includes(label));
  for(const [,a,b,c,d,n,uv] of signs){
    assert.deepEqual(n,[-1,0,0]);
    assert.ok(uv.flat().every(v=>v>=0&&v<=1));
    assert.ok(a[2]<b[2]&&c[1]>a[1]&&d[1]===c[1]);
    // The two higher driveways have their signs on the lip of the canopy.
    for(const x of [a[0],248.48])for(const z of [a[2],b[2]]){
      assert.ok(a[1]-W.ground(x,z)-schoolGarageLift(x,z,W.ground)>2.25);
    }
  }
});

test('raised islands block lateral shortcuts without closing the ramp approaches',()=>{
  const caps=boxes.filter(([m,x,,,,,d,c])=>m==='white'&&x>250&&Math.abs(d-.52)<1e-6&&c==='#e4bf54');
  assert.equal(caps.length,5);
  for(const [,,y,z,,,d] of caps){
    for(let x=249.52;x<254.3;x+=.05){
      assert.ok(y>W.ground(x,z)+schoolGarageLift(x,z,W.ground));
      for(const side of [-1,1]){
        const edge=z+side*d/2;
        assert.ok(walls.some(([a,b,c,e])=>b===edge&&e===edge&&a<=x&&x<=c),
          'coping edge '+[x,edge]);
      }
    }
  }
  for(const z of [-535,-436.3,-425.7]){
    assert.ok(!walls.some(([x,b,u,d])=>Math.min(x,u)<254&&Math.max(x,u)>247.3&&
      Math.min(b,d)<=z+.46&&Math.max(b,d)>=z-.46));
  }
});

test('only vegetation on the slab or in the driveway is filtered',()=>{
  const cleared=data.items.filter(([X,Z,k])=>blocksSchoolGarage({x:X/10,z:Z/10,k}));
  assert.ok(cleared.length>0);
  for(const [a,b] of garageOpenings){
    assert.ok(cleared.some(([x,z])=>x<2510&&z>10*a&&z<10*b));
    assert.ok(blocksSchoolGarage({x:249,z:(a+b)/2,k:1}));
  }
  assert.ok(cleared.every(([, ,k])=>k<3));
  for(const k of [3,4,5])assert.ok(!blocksSchoolGarage({x:249,z:-535,k}));
  assert.ok(!blocksSchoolGarage({x:248,z:-525,k:0}));
});

test('the school-side railing follows the kerb and leaves the garage and the turning lane open',()=>{
  const rails=walls.filter(([x,z])=>x<247);
  const [a,b]=garageOpenings[0];
  // One run by the steel door. South of it the garage front is open.
  assert.equal(rails.length,1);
  assert.ok(rails[0][3]<a-.75);
  const posts=boxes.filter(([,x,,z,w])=>x<247&&w===.067);
  assert.equal(posts.length,4);
  for(const [,x,y,z,w,h] of posts){
    assert.ok(Math.abs(y-.058-W.ground(x,z)-.26)<1e-5);
    assert.ok(W.roadGap(x,z)-w/2>.35);
    assert.ok(2.1-W.roadGap(x,z)-w/2>1.5);
    assert.ok(z<a||z>b);
    assert.ok(h>1&&h<1.1);
  }
  // The last post must also stay clear of the nearest road lamp.
  for(const [x,z,k] of data.items)if(k===3){
    for(const [,X,,Z] of posts)assert.ok(Math.hypot(x/10-X,z/10-Z)>.6);
  }
});

test('ramp lift follows both triangles of every cell and the barrier arms meet their readers',()=>{
  const surf=(x,z)=>W.ground(x,z)+schoolGarageLift(x,z,W.ground);
  for(const [,a,b,c,d] of quads.filter(([m,a])=>m==='lane'&&a[0]<300)){
    for(const q of [b,d]){
      const [x,y,z]=a.map((v,i)=>(v+q[i]+c[i])/3);
      assert.ok(Math.abs(surf(x,z)-y)<1e-6);
    }
  }
  const arms=boxes.filter(([,x,,,,,d])=>x===254.25&&d===7.21);
  assert.equal(arms.length,3);
  for(const [,x,y,z,,,d] of arms){
    const stripes=quads.filter(([m,a,b])=>m==='white'&&a[0]===x-.043&&a[1]===y&&
      a[2]>z-d/2&&b[2]<z+d/2);
    assert.equal(stripes.length,10);
    const reader=boxes.find(([,X,,Z,w])=>x===X&&w===.54&&Math.abs(Z-z+d/2)<.23);
    assert.ok(reader&&reader[2]<y&&reader[2]+reader[5]>y+.121);
    for(let i=-3;i<=3;i++)assert.ok(Math.abs(y-surf(x,z+i)-.91)<.19);
  }
  for(const [x,z] of [[245.82,-536],[251,-529],[247,-442],[252,-420],[259,-537],[250,-510]])
    assert.equal(schoolGarageLift(x,z,W.ground),0);
});

test('the 学院路 island tree, glazing and notice artwork stay inside the protected area',()=>{
  const print=quads.filter(([m])=>m==='xueyuanBooth');
  const [banner,...window]=print;
  assert.equal(window.length,7);
  for(const text of ['祈 福 新 邨','学 院 路','停车场','停车须知','福'])assert.ok(letters.includes(text));
  for(const [m,a,b,c,d,n,uv] of print){
    assert.ok(uv.flat().every(v=>v>0&&v<1));
    assert.ok((b[0]-a[0])*n[2]-(b[2]-a[2])*n[0]>0);
    assert.ok(c[1]>b[1]&&a[1]===b[1]&&d[1]===c[1]);
  }
  const [,a,b,,,n]=banner;
  assert.deepEqual(n,[0,0,-1]);
  assert.ok(a[0]>240&&b[0]<232&&a[2]<-520.1);
  for(let x=b[0];x<=a[0];x+=.2)assert.ok(a[1]-W.ground(x,a[2])>4.92);
  const leaves=quads.filter(([m,a])=>m==='hedge'&&Math.abs(a[0]-gate.tree[0])<1);
  const p=leaves.concat(window).flatMap(q=>q.slice(1,5));
  assert.ok(leaves.length>100&&leaves.length<450);
  for(const [x,y,z] of p){
    assert.ok(x>gate.island[0]&&x<gate.island[1]&&z>gate.from&&z<-514.5);
    assert.ok(y>W.ground(x,z)+.15&&y<W.ground(x,z)+4.8);
  }
  const signs=boxes.filter(([m,x,,z,w,h])=>m==='metal'&&x<247&&z< -541&&w===.045&&h===.98);
  assert.equal(signs.length,2);
  for(const [,x,,z] of signs)assert.ok(z< -542&&W.roadGap(x,z)>.4);
});

test('ticket window print stays upright and both exit disc markings stay on their faces',()=>{
  const pixel=(u,v)=>paint.findLast(([x,y,w,h])=>x<=u&&u<x+w&&y<=v&&v<y+h)[4];
  for(const y of [194,224]){
    assert.equal(pixel(80,y),'#637289');
    assert.equal(pixel(69,y),'#b6bbc7');
  }
  // Before the glyph is drawn, check the four points and clipped corners.
  for(const i of [-1,1]){
    assert.equal(pixel(382+i*46,184),'#95252b');
    assert.equal(pixel(382,184+i*46),'#95252b');
    for(const j of [-1,1])assert.equal(pixel(382+i*40,184+j*40),'#364448');
  }
  for(const z of [-544.245,-543.12]){
    const x=240.4-.4*(z+590.3)/194.5+5.95,h=W.ground(x,z)+2.158;
    const ink=quads.filter(([m,a])=>m==='metal'&&Math.abs(a[2]-z)<.3&&a[0]<x-.032&&a[0]>x-.041);
    assert.equal(ink.length,5);
    for(const [,a,b,c,d,n] of ink){
      assert.deepEqual(n,[-1,0,0]);
      assert.ok([a,b,c,d].every(([X,Y,Z])=>X===a[0]&&Math.hypot(Y-h,Z-z)<.293));
    }
  }
});
