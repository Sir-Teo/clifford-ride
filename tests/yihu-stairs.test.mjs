import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {yihuLow,yihuDoors} from '../yihu-low.js';
import {yihuTerraces} from '../yihu-terraces.js';
import {gardenSteps} from '../yihu-plan.js';
import {shoreGardens,shorePaths} from '../shore-gardens.js';
import {segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {ground,roads,D}=W,{sites}=D.shore;
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones.find(q=>q[0]==='祈福新邨倚湖湾')[3]);
const numbers=[21,22,23,24,25,26,27,28,29,30,31,32,41,42];
const doors=sites.flatMap(s=>yihuDoors(s,ground).map(d=>({...d,a:s.a})));
function inside(x,z){
  for(const ring of [estate,zone])assert.ok(W.inside(ring,x,z),[x,z].join());
}

test('the original seven roofs and both stairs of each are inside the estate and 倚湖湾',()=>{
  assert.equal(sites.length,7);
  for(const {p} of sites)for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length];
    for(let j=0;j<=100;j++){
      const u=x+(X-x)*j/100,v=z+(Z-z)*j/100;
      inside(u,v);
      for(const [ring,margin] of [[estate,8.61],[zone,1.14]])
        assert.ok(ring.every((q,k)=>segmentDistance(u,v,q,ring[(k+1)%ring.length])>margin));
    }
  }
  assert.deepEqual(doors.map(d=>d.number),numbers);
  for(const d of doors)inside(d.x,d.z);
  const paths=shorePaths(sites,ground,roads);
  assert.deepEqual(paths.walks.filter(w=>w.id===19).map(w=>w.x),doors.map(d=>d.x));
  assert.equal(paths.lift(218.4,924.8),0);
  for(const d of doors.slice(2,4))assert.ok(paths.lift(d.x,d.z-.37)>.1);
});

function drawn(compact){
  const mats={},walls=[],batches={},items=[],boxes=[],night=[],digits=[],sheets=[];
  const env={...W,compact,mats,walls,night,
    cv(w,h){
      sheets.push([w,h]);
      return [{width:w,height:h},{scale(){},fillText(d){digits.push(d)}}];
    },
    tx:c=>new Texture(c),
    buf:m=>batches[m]??=new W.Buf(),
    box(m,x,y,z,w,h,d,c,a=0){
      boxes.push({x,y,z,w,h,d,m});
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
    },
    cyl:(m,x,y,z)=>inside(x,z),ball(){},
  };
  for(const s of sites){
    yihuLow(env,s);
    yihuTerraces(env,s,items);
  }
  return {env,batches,items,boxes,digits,sheets};
}

for(const compact of [false,true]){
  test('the gold numbers read left to right from the street, compact='+compact,()=>{
    const {batches,env,items,boxes,digits,sheets}=drawn(compact);
    assert.deepEqual(sheets,[compact?[140,21]:[320,48]]);
    assert.deepEqual([...new Set(digits)],[0,1,2,3,4,5,6,7,8,9]);
    assert.ok(env.night.some(([m])=>m===env.mats.yihuBrass));
    const {P,N,U,nv}=batches.yihuBrass;
    assert.equal(nv,numbers.length*8);
    for(const [i,d] of doors.entries()){
      const chars=[];
      for(const j of [0,1]){
        const k=i*8+j*4;
        const [x,y,z]=P.subarray(k*3,k*3+3);
        assert.ok(Math.abs(y-d.base-2.111)<.001);
        assert.ok(Math.abs((x-d.x)*Math.sin(d.a)-(z-d.z)*Math.cos(d.a)-.185)<.001);
        assert.ok(N[k*4+2]<-125&&P[k*3]>P[k*3+3]);
        assert.ok(U[k*2]<U[k*2+2]&&U[k*2+1]<U[k*2+5]);
        chars.push(Math.floor(U[k*2]*10));
      }
      assert.equal(+chars.join(''),numbers[i]);
    }
    for(const b of Object.values(batches))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
    // The down-facing lens stays centred in front of the digits,
    // including on the two entrances turned with the road.
    const lens=batches.shoreLens;
    assert.ok(!boxes.some(b=>b.m==='shoreLens'));
    for(const d of doors){
      const x=d.x+.805*Math.sin(d.a),z=d.z-.805*Math.cos(d.a);
      const rim=new Set();
      for(let i=0;i<lens.nv;i++){
        const [X,Y,Z]=lens.P.subarray(3*i,3*i+3);
        if(Math.abs(Y-d.base-2.486)>.001||Math.hypot(X-x,Z-z)>.2)continue;
        assert.ok(Math.abs(Math.hypot(X-x,Z-z)-.093)<.001);
        assert.ok(lens.N[i*4+1]<0);
        if(lens.N[i*4+1]===-127)rim.add(X+','+Z);
      }
      assert.equal(rim.size,8,String(d.number));
    }
    const paths=shorePaths(sites,ground,roads);
    items.push(...shoreGardens(env,sites,paths));
    assert.ok(items.some(t=>t.k===1&&Math.abs(t.x-218.4)<.5&&t.z>923&&t.z<926));
    let count=0;
    for(const d of doors)for(const side of [-1,1]){
      if(!gardenSteps(d.number,side))continue;
      count++;
      const u=side*3.559,c=Math.cos(d.a),s=Math.sin(d.a);
      const tread=boxes.filter(b=>b.m==='pave'&&b.w===1.127&&Math.abs((b.x-d.x)*c+(b.z-d.z)*s-u)<.01);
      assert.ok(tread.length>=3);
      for(const [i,b] of tread.entries()){
        assert.ok(W.roadGap(b.x,b.z)>1.2);
        if(i)assert.ok(b.y>tread[i-1].y&&b.y-tread[i-1].y<.179);
      }
      for(let v=-3.665;v<-.3;v+=.1){
        const x=d.x+c*u-s*v,z=d.z+s*u+c*v;
        inside(x,z);
        assert.ok(items.every(t=>Math.hypot(t.x-x,t.z-z)>.64));
      }
    }
    assert.equal(count,9);
  });
}
