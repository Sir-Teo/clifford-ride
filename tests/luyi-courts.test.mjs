import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactLuyi} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {tenthCourt,tenthGardens,tenthLane,tenthTrees} from '../luyi-courts.js';
import {tenth,tenthCut,tenthLift} from '../luyi-streets.js';

W.setData(data);
W.prepRoads();
const rows=luyiSiteIndex(W.D,W),plans=Array.from(rows.values());
const gates=rows=>Array.from(rows,l=>tenthCourt(l,W.ground)).filter(Boolean).sort((a,b)=>a.x-b.x);
const doors=gates(plans),arches=doors.filter(t=>!t.partner);
const estate=W.pts(data.estate[0]),district=W.pts(data.zones.find(t=>t[0]==='祈福新邨绿怡居')[3]);
const here=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());

test('both renderers share ten arches on each side of 十街 and retain all forty inner doors',()=>{
  assert.equal(doors.length,40);
  assert.equal(arches.length,20);
  assert.deepEqual(gates(compactLuyi(roofs,W).houses.values()),doors);
  for(const side of [true,false]){
    const row=arches.filter(t=>t.north===side);
    assert.deepEqual(row.map(t=>t.x),side?tenth.north:tenth.south);
    for(const {x,y,z,north,e,left,right,end} of row){
      const pair=doors.filter(t=>t.x===x&&t.north===north);
      assert.equal(pair.length,2);
      assert.equal(pair.filter(g=>g.partner).length,1);
      assert.equal(pair[0].z,pair[1].z);
      assert.ok(x>left&&x<right&&e.x<x&&pair.some(t=>t.e.x>x));
      assert.ok(Math.abs(y-W.ground(x,z)-.056)<.001);
      assert.ok((z-e.z)*e.nz>2.1&&(z-e.z)*e.nz<5.5,[x,e.z,z].join());
      assert.ok(tenthCut(x,z,593));
      if(north)assert.ok(W.roadGap(x,end)<0);
      else assert.equal(tenthLift(x,end),.13);
    }
  }
  for(const [b,t] of rows)if(t.roadIndex===593){
    assert.equal(t.edges[t.door.edge].kind,'front');
    for(const [x,z] of W.pts(b[4])){
      here(x,z);
      assert.ok(W.inside(district,x,z));
    }
  }
});

test('the planted screens, stair towers, lanterns and signs clear the lane and every shared gate',()=>{
  const mats={},cells={},walls=[],signs=[],fits=[];
  const box=(m,x,y,z,w,h,d)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const a of [x-w/2,x+w/2])for(const b of [z-d/2,z+d/2]){
      here(a,b);
      assert.ok(W.roadGap(a,b)>.05,[a,b,m,w,h,d].join());
    }
  };
  const plants=tenthGardens({...W,mats,box,fits,cyl:()=>{},buf:k=>cells[k]??=new W.Buf(),
    sign:(...args)=>signs.push(args),solid:(...args)=>walls.push(args)},plans);
  assert.equal(signs.length,4);
  assert.equal(plants.filter(t=>t.k===0).length,10);
  assert.equal(fits.filter(([id])=>id===3).length,168);
  assert.ok(plants.length>75&&mats.courtScreen.transparent);
  assert.ok(cells.courtScreen.nv>800);
  const trees=W.D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>t.k<=2&&
    t.x>=-122&&t.x<92&&t.z>=-222&&t.z<=-208);
  tenthTrees(trees);
  for(const t of [...trees,...plants]){
    here(t.x,t.z);
    assert.ok(W.roadGap(t.x,t.z)>.35&&!tenthLift(t.x,t.z),[t.x,t.z].join());
  }
  for(const g of arches){
    for(let v=Math.min(g.end,g.z);v<Math.max(g.end,g.z);v+=.1){
      for(const t of [...trees,...plants,...tenthLane()]){
        if(t.k===4)continue;
        assert.ok(Math.hypot(t.x-g.x,t.z-v)>.84,[g.x,v,t.x,t.z].join());
      }
      for(const [x,z,w,d] of walls){
        if(Math.abs(v-z)>d/2+.08)continue;
        assert.ok(Math.abs(g.x-x)-w/2>.65,[x,z,g.x].join());
      }
    }
  }
});

test('angled parking leaves every entrance and both riding lines open',()=>{
  const row=tenthLane(),cars=row.filter(t=>t.k===4);
  assert.equal(cars.length,16);
  assert.equal(row.filter(q=>q.k===5).length,5);
  const extent=(t,u,v)=>1.2*Math.abs(u*Math.cos(t.s)-v*Math.sin(t.s))+
    2.6*Math.abs(u*Math.sin(t.s)+v*Math.cos(t.s));
  for(const a of cars){
    const {x,z,s}=a,S=Math.sin(s),C=Math.cos(s);
    here(x,z);
    for(const g of arches)if(!g.north)assert.ok(Math.abs(x-g.x)-extent(a,1,0)>1.25);
    for(const j of [-1,1])for(const k of [-1,1]){
      const X=x+2.6*S*j+1.2*C*k,Z=z+2.6*C*j-1.2*S*k;
      assert.ok(Z-tenth.axis(X)>1.08&&Z-tenth.axis(X)<6.27,[x,X,Z].join());
    }
    for(const b of row){
      if(b===a)continue;
      if(b.k===4){
        assert.ok([[S,C],[C,-S],[Math.sin(b.s),Math.cos(b.s)],[Math.cos(b.s),-Math.sin(b.s)]]
          .some(([u,v])=>Math.abs((b.x-x)*u+(b.z-z)*v)>extent(a,u,v)+extent(b,u,v)),[x,b.x].join());
      }else{
        const u=b.x-x,v=b.z-z;
        assert.ok(Math.abs(u*S+v*C)>3.17||Math.abs(u*C-v*S)>1.77,[x,b.x].join());
      }
    }
  }
});
