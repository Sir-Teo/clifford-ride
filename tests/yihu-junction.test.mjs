import test from 'node:test';
import assert from 'node:assert/strict';
import {RedFormat} from '../lib/three.module.min.js';
import * as W from '../world.js';
import source from '../data/world.json' with {type:'json'};
import {yihuCorner,yihuJunction,yihuBrickLift,yihuVerge} from '../yihu-junction.js';
import {roadIndex} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';

W.setData(source);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads),crossings=zebraCrossings(W.roads);
const trim={},mats={},buffers={},solids=[],items=[],signs=[];
yihuJunction({...W,mats,items,details:{batch:key=>trim[key]??=new W.Buf()},buf:key=>buffers[key]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>assert.ok(Number.isFinite(x+y+z)&&w>0&&h>0&&d>0),
  cyl:(m,x,y,z,r,h)=>assert.ok(Number.isFinite(x+y+z)&&r>0&&h>0),
  solid:(...p)=>solids.push(p),
  sign:(t,x,y,z,ry)=>signs.push({x,y,z,ry})});

test('the two versions of the map require the same three streets at this entrance',()=>{
  assert.ok(yihuCorner(W.roads));
  for(const id of [5,621,330])assert.ok(!yihuCorner(W.roads.with(id,undefined)));
  assert.ok(!yihuCorner(W.roads.with(330,{...W.roads[330],w:6})));
  assert.equal(yihuBrickLift(238,850),0);
  assert.equal(yihuBrickLift(228,887),0);
  assert.equal(yihuBrickLift(229,870),.18);
  assert.equal(yihuBrickLift(238,862),.18);
});

test('three brick runs meet without overlapping, sit on the grade and avoid crossing paint',()=>{
  const {P,I,ni}=buffers.yihuBond;
  let total=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.slice(i,i+3).map(v=>3*v);
    const area=((P[b+2]-P[a+2])*(P[c]-P[a])-(P[c+2]-P[a+2])*(P[b]-P[a]))*.5;
    assert.ok(area>0);
    total+=area;
    const x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3;
    const n=nearRoad(x,z);
    assert.ok([5,621,330].includes(n.r.i)&&n.e<0);
    assert.ok((crossings.get(n.r)||[]).every(s=>Math.abs(s-n.at)>2.15));
    assert.ok(Math.abs((P[a+1]+P[b+1]+P[c+1])/3-W.ground(x,z)-yihuBrickLift(x,z))<.007);
  }
  assert.ok(Math.abs(total-(30.8*9+10.9*9+4.8*5.5))<.01);
  assert.equal(mats.yihuBond.map.image.width,512);
  const {map,bumpMap}=mats.yihuBond;
  assert.notEqual(map,bumpMap);
  assert.equal(bumpMap.format,RedFormat);
  assert.equal(bumpMap.image.data.byteLength,512*512);
  assert.equal(map.image.data.byteLength,4*512*512);
  // Both halves of the first paver share the same height across x=16.
  const row=bumpMap.image.data.subarray(8*512,9*512);
  assert.ok(row[0]<60&&row[15]>160&&row[16]>160&&row[31]<60);
});

test('the old angled bays no longer occupy the noticeboard and the entry remains open',()=>{
  const blocked=W.D.bays.filter(([x,z])=>yihuVerge({x:x/10,z:z/10,k:4}));
  assert.deepEqual(blocked.map(b=>b[1]),[8853,8798]);
  assert.equal(signs.length,2);
  assert.ok(signs.every(s=>s.ry===Math.PI&&s.x>231));
  for(const [x,z,w,d] of solids){
    const p=nearRoad(x,z,r=>r.c<=7);
    assert.ok(p.e>Math.hypot(w,d)/2);
  }
  for(const {x,z} of items)assert.ok(nearRoad(x,z,r=>r.c<=7).e>.55);
});

test('the access covers follow the brick surface without a raised walking edge',()=>{
  const {P,nv}=buffers.plain;
  let rails=0,plates=0;
  for(let i=0;i<nv;i+=4){
    const corners=Array.from({length:4},(_,j)=>P.slice(3*(i+j),3*(i+j+1)));
    if(!corners.every(([x,,z])=>x>225.13&&x<230.67&&z>875.19&&z<876.01))continue;
    const widths=[0,2].map(axis=>{
      const values=corners.map(p=>p[axis]);
      return Math.max(...values)-Math.min(...values);
    });
    if(Math.min(...widths)<.02)rails++;
    else plates++;
    for(const [x,y,z] of corners){
      const gap=y-W.ground(x,z)-yihuBrickLift(x,z);
      assert.ok(gap>.008&&gap<.01);
    }
  }
  assert.equal(rails,31);
  assert.equal(plates,40);
});

test('notice sheets face the alley inside the teal frame, pink sheet to the south',()=>{
  const {P,C,N,ni,nv}=buffers.white,y=W.ground(223.68,881.1);
  let sheets=0,pink=0;
  assert.ok(ni/3<=64);
  for(let i=0;i<nv;i+=4){
    const j=3*i;
    if(Math.abs(P[j]-223.764)<.001){
      sheets++;
      if(C[i*4]>C[i*4+1]*1.5){
        pink++;
        assert.ok(P[j+5]>881.6);
      }
    }
    assert.ok(P[j+2]>P[j+5]&&P[j+7]>P[j+1]);
    for(let k=i;k<i+4;k++){
      const [x,h,z]=P.slice(k*3,k*3+3);
      assert.equal(N[k*4],127);
      assert.ok(x>223.752&&x<223.804);
      assert.ok(h-y>.678&&h-y<1.725&&Math.abs(z-881.1)<.868);
    }
  }
  assert.equal(sheets,6);
  assert.equal(pink,1);
});

test('striped fittings have outward faces, one top per marker and no hidden band caps',()=>{
  const {plain,metal}=trim;
  // Five octagonal posts, four square cones, four wheels. All reuse
  // the existing plain and metal distance batches at runtime.
  assert.equal(metal.ni/3,5*86);
  let cones=0,wheels=0,tops=0;
  for(const {P,N,I,ni} of [plain,metal]){
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=Array.from(I.slice(j,j+3),i=>3*i);
      if(P===plain.P){
        if(P[a]>231&&P[a]<232.4&&P[a+2]<864.5)wheels++;
        else cones++;
      }
      const n=I[j]*4;
      if(N[n+1]===127)tops++;
      const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
      const u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];
      assert.ok((y*w-z*v)*N[n]+(z*u-x*w)*N[n+1]+(x*v-y*u)*N[n+2]>0);
    }
  }
  assert.equal(cones,4*42);
  assert.equal(wheels,4*28);
  assert.equal(tops,5*6+4*2);
});

test('painted arrowheads taper in opposite directions on the two sides of the alley',()=>{
  const {P,nv}=buffers.plain;
  const tips=[];
  for(let i=0;i<nv*3;i+=3){
    const [x,y,z]=P.slice(i,i+3);
    if(z<902||z>906||Math.abs(x-228.55)<.1)continue;
    assert.ok(Math.abs(y-W.ground(x,z)-.144)<.0001);
    if(z<902.8||z>904.75)tips.push([x,z]);
  }
  assert.equal(tips.length,4);
  for(const [x,z] of tips){
    assert.ok(Math.abs(Math.abs(x-227.9)-1.33)<.013);
    assert.equal(x>227.9,z<902.8);
  }
});
