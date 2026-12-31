import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {recessFace} from '../horizon-recess.js';
import {firstDetails} from '../horizon-one.js';

W.setData(raw);W.prepRoads();
const {D,pts}=W,zone=pts(D.zones[14][3]),estate=pts(D.estate[0]),p=pts(D.buildings[1148][4]);
const inside=(x,z)=>assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z),[x,z].join());

test('1座 has a single recessed wing facing the north garden',()=>{
  for(const [i,[x,z]]of p.entries()){
    assert.equal(recessFace('1座',p,i),i===7?'vent':i===8?'wing':undefined);
    assert.equal(recessFace('1座',p.with(7,[1265,255]),i),undefined);
    const [X,Z]=p[(i+1)%p.length];
    for(let k=0;k<=99;k++)inside(x+(X-x)*k/99,z+(Z-z)*k/99);
  }
  for(let s=98;s<=128;s+=.0625){
    const [x,z,a,b]=W.at(W.roads[241],s);
    for(const d of [-2.3,2.3])inside(x-d*b,z+d*a);
  }
});

test('the lamp arms stay behind the kerb and the clipped rails leave all three openings clear',()=>{
  const axis=(x,z)=>(x-1260.85)*.36903294791234603+(z-274.3)*.9294163132607066;
  let rail=0,diagonals=0,planter=0;
  const walls=[],lamps=[],ring=new W.Buf();
  firstDetails({...W,walls,buf:m=>m==='metal'?ring:{},V:(...p)=>new T.Vector3(...p),
    box(m,x,y,z,w,h,d,c,a){
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
        const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
        inside(X,Z);
        assert.ok(W.inside(p,X,Z)&&axis(X,Z)< -9.918);
      }
      if(m==='hedge')planter++;
    },
    cyl(m,x,y,z,r){
      inside(x,z);
      assert.ok(W.roadGap(x,z)>r+.44);
      if(m==='shoreLens')lamps.push(axis(x,z));
    },
    beam(m,a,b,w){
      for(const {x,z}of [a,b]){
        inside(x,z);
        if(w===.018)assert.ok(Math.abs(axis(x,z))<6.82&&Math.abs(axis(x,z))>4);
        if(axis(x,z)>7)assert.ok(W.inside(p,x,z));
      }
      if(w===.018)rail++;
      if(axis(a.x,a.z)>7&&(w===.033||w===.041))diagonals++;
    }});
  assert.deepEqual([walls.length,lamps.length,planter,rail,diagonals],[2,2,2,56,6]);
  assert.equal(ring.nv,80);
  assert.equal(ring.ni,80*3);
  for(let i=0;i<ring.nv;i++){
    const [x,y,z]=ring.P.subarray(i*3,i*3+3);
    const r=Math.hypot(Math.abs(axis(x,z))-1.883,y-(27.0839143+.327+3.386));
    assert.ok(Math.abs(r-(i%2?.539:.502))<.0001);
    const d=(z-274.3)*.36903294791234603-(x-1260.85)*.9294163132607066;
    assert.ok(Math.abs(d-.147)<.0001);
    inside(x,z);
  }
  for(let i=0;i<ring.ni;i+=3){
    const [a,b,c]=ring.I.subarray(i,i+3);
    const point=k=>new T.Vector3().fromArray(ring.P,k*3);
    const cross=point(b).sub(point(a)).cross(point(c).sub(point(a)));
    assert.ok(cross.x<0&&cross.z>0);
  }
  assert.ok(lamps[0]< -5.6&&lamps[1]>5.6);
  firstDetails({D:{buildings:D.buildings.with(1148,null)}});
});
