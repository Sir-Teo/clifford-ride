import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadGap} from '../landmarks.js';
import {isWonderland,shoppingCentre} from '../architecture.js';
import {wonderlandOpening,wonderlandFront} from '../wonderland-front.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const mall=data.buildings[925],p=W.pts(mall[4]);
const lo=30.079,top=lo+shoppingCentre.height;
function render(){
  const boxes=[],quads=[],signs=[],patches=[];
  wonderlandFront({p,lo,top,floors:shoppingCentre.floors},{
    ground:W.ground,box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),
    buf:m=>({quad:(...a)=>quads.push([m,...a])}),patch:(...a)=>patches.push(a)
  });
  return {boxes,quads,signs,patches};
}

test('only the two central north bays become the Wonderland entrance',()=>{
  assert.deepEqual(data.buildings.filter(isWonderland),[mall]);
  const open=[];
  p.forEach(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/10.5);
    for(let e=0;e<n;e++)if(wonderlandOpening(i,e,n))open.push([i,e]);
  });
  assert.deepEqual(open,[[8,6],[8,7]]);
  assert.equal(wonderlandOpening(8,6,19),false);
  const {signs,patches,quads}=render();
  const [,bk]=signs.find(([s])=>s[0]==='汉堡王');
  const [title,x,y,z,angle]=signs.find(([s])=>s[0]==='祈福缤纷世界');
  assert.deepEqual(title,['祈福缤纷世界','CLIFFORD WONDERLAND']);
  assert.ok(bk>x && x>signs.find(([s])=>s==='KFC')[1]);
  assert.ok(z<-880 && Math.cos(angle)<-.99 && y>lo && y<top);
  assert.equal(patches.length,1);
  const [[a,b,c,d]]=patches;
  assert.ok(a<x && x<c && b<z && z<d);
  for(const X of [a,c])assert.ok(roadGap(X,b)>1 && roadGap(X,b)<3);
  const doors=quads.filter(([m,A])=>m==='glass' && A[1]<W.ground(A[0],A[2])+.15);
  assert.equal(doors.length,4);
  for(const [,A,B] of doors)assert.ok(A[0]<c && B[0]>a && A[2]<d && B[2]<d);
});

test('the second storey remains below the roof and clears both bridge landings',()=>{
  const {boxes,quads}=render();
  const clearance=(x,z)=>{
    assert.ok(x<568 || Math.abs(z+832)>5);
    assert.ok(z<-624 || Math.abs(x-353)>5);
  };
  for(const [,x,y,z,w,h,d,,yaw,,roll] of boxes){
    assert.ok(w>0 && h>0 && d>0);
    assert.ok(y+h/2+Math.abs(Math.sin(roll))*w/2+Math.cos(roll)*h/2<=top);
    const span=(w*Math.cos(roll)+h*Math.abs(Math.sin(roll)))/2;
    for(const a of [-span,span])for(const b of [-d/2,d/2])
      clearance(x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw));
  }
  const seeds=[];
  for(const [m,A,B,C,D,N,uv,tint,seed] of quads){
    assert.ok([A,B,C,D,N,uv,tint].flat(2).every(Number.isFinite));
    for(const [x,y,z] of [A,B,C,D]){
      assert.ok(y<=top);
      clearance(x,z);
    }
    if(m==='glass'){
      assert.ok(!W.inside(p,A[0],A[2]));
      assert.ok((B[0]-A[0])*N[2]-(B[2]-A[2])*N[0]>0);
      seeds.push(seed);
    }
  }
  // North and east, including the north corners. The west and south
  // elevations have their own glazing, tested separately.
  assert.equal(seeds.length,82);
  assert.ok(seeds.every(n=>Number.isInteger(n) && n>=0 && n<65536));
  assert.equal(new Set(seeds).size,seeds.length);
  assert.ok(boxes.length*12+quads.length*2<6200);
});
