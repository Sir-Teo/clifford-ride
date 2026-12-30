import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {atBreezeCorner,breezeParking,cornerLift,makeBreezeJunction} from '../breeze-junction.js';
import {blocksBreezeSign} from '../breeze-signs.js';

W.setData(D);
W.prepRoads();

test('angled parking stays on the pavement, outside the gates and clear of road 20',()=>{
  const cars=breezeParking();
  assert.equal(cars.length,27);
  const gaps=W.kerbCuts([]);
  for(const car of cars){
    const {x,z,s}=car;
    assert.ok(atBreezeCorner(car));
    assert.ok(gaps(x,z,W.roads[20],-.05));
    for(const a of [-2.55,2.55])for(const b of [-1.05,1.05]){
      const X=x+a*Math.sin(s)+b*Math.cos(s),Z=z+a*Math.cos(s)-b*Math.sin(s);
      assert.equal(cornerLift(X,Z),.157);
      assert.ok(W.roadGap(X,Z)>0);
      assert.ok(!blocksBreezeSign(X,Z,.05));
      for(const v of cars)if(v!==car){
        const dx=X-v.x,dz=Z-v.z;
        assert.ok(Math.abs(dx*Math.sin(v.s)+dz*Math.cos(v.s))>2.55||
          Math.abs(dx*Math.cos(v.s)-dz*Math.sin(v.s))>1.05);
      }
    }
  }
  assert.equal(cornerLift(-1109.4,436.6),0);
  assert.ok(!gaps(-1092,432.58,W.roads[14],-.05));
});

test('the guard booth and fire gate preserve both through lanes and the yellow box',()=>{
  const solids=[],signs=[],canopyLamps=[];
  let paint=0;
  const items=makeBreezeJunction({ground:W.ground,lin:W.lin,canopyLamps,
    box(){},cyl(){},solid:(...v)=>solids.push(v),sign:t=>signs.push(t),
    buf:m=>({quad(...vertices){
      for(const [x,y,z] of vertices.slice(0,4))assert.ok(y>W.ground(x,z));
      if(m==='plain')paint++;
    }})});
  assert.ok(paint>=40);
  assert.deepEqual(signs,[['消防通道','禁止停车']]);
  assert.equal(canopyLamps.length,2);
  assert.ok(items.every(o=>Number.isFinite(o.s)&&W.roadGap(o.x,o.z)>0));
  for(const [x,z,w,d] of solids)for(const [dx,dz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
    const X=x+dx*w/2,Z=z+dz*d/2;
    assert.ok(W.roadGap(X,Z)>-.9,JSON.stringify([x,z,w,d]));
  }
});

test('north cabin, arm and iron return leave both pavements of 14 open',()=>{
  const parts=[];
  makeBreezeJunction({ground:W.ground,lin:W.lin,box(){},cyl(){},solid:(x,z,w,d)=>{
    if(z<250&&x< -1100)parts.push([x,z,w,d]);
  },sign(){},buf:()=>({quad(){}})});
  assert.equal(parts.length,5);
  for(const [x,z,w,d] of parts){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(W.roadGap(x+u,z+v)>.07);
    for(const lane of [228,232.96,237.62])assert.ok(Math.abs(z-lane)>d/2+.45);
  }
});

test('two east lids and one west hatch follow the sloping road in both profiles',async()=>{
  const T=await import('../lib/three.module.min.js');
  const {streetFinish}=await import('../road-wear.js');
  const r=W.roads[20],ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
  const batches=[W.buf(streetFinish(r)[0],...r.p[0]),W.buf('laneIron',-1112,427),W.buf('plain',-1112,427)];
  for(const compact of [false,true]){
    const starts=batches.map(b=>b.ni);
    W.makeRoads([],compact);
    const checked=[0,0,0],road=[];
    for(const [k,b] of batches.entries())for(let j=starts[k];j<b.ni;j+=3){
      const a=b.I[j]*3;
      if(Math.abs(b.P[a]+1111)>7||Math.abs(b.P[a+2]-428)>6)continue;
      const tri=[0,1,2].map(i=>new T.Vector3().fromArray(b.P,3*b.I[j+i]));
      if(!k){road.push(tri);continue}
      new T.Triangle(...tri).getMidpoint(ray.origin);
      const {x,y,z}=ray.origin;
      const id=[[828.78,1.11],[830.39,1.04],[830.91,-1.18]].findIndex(([d,o])=>{
        const [X,Z,u,v]=W.at(r,d);
        return Math.hypot(x-X+v*o,z-Z-u*o)<.71;
      });
      if(id<0)continue;
      assert.equal(k,id===2?2:1);
      checked[id]++;
      ray.origin.y++;
      let h=-Infinity;
      for(const t of road)if(ray.intersectTriangle(...t,false,hit))h=Math.max(h,hit.y);
      assert.ok(y-h>.002&&y-h<.02,[id,y-h].join());
    }
    assert.ok(checked[0]>=2&&checked[1]>=2&&checked[2]>=10,checked.join());
    assert.ok(checked.reduce((a,b)=>a+b)<65);
  }
});

test('tennis booth has a recessed band above the glazing on every return',()=>{
  const panels=[],x=-1091.76,z=443.05,y=W.ground(x,z)+.25;
  makeBreezeJunction({ground:W.ground,lin:W.lin,box(){},cyl(){},solid(){},sign(){},
    buf:(m,X,Z)=>({quad(a,b,c,d,n){
      if(m==='metal'&&X===x&&Z===z)panels.push({a,b,c,d,n});
    }})});
  assert.equal(panels.length,84);
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const side=panels.filter(({n})=>n[0]===u&&n[2]===v);
    const vents=side.filter(({a})=>Math.abs(a[1]-y-2.721)<.001);
    const shadow=side.filter(({a})=>Math.abs(a[1]-y-2.768)<.001);
    assert.equal(vents.length,7);
    assert.equal(shadow.length,7);
    const depth=p=>(p[0]-x)*u+(p[2]-z)*v;
    for(const [i,{a,b,c}] of vents.entries()){
      assert.ok(depth(a)>(u?1.86:1.885)&&depth(a)<1.91);
      assert.ok(depth(shadow[i].a)>depth(a)+.005);
      assert.ok(c[1]<y+3.14&&Math.hypot(b[0]-a[0],b[2]-a[2])>.3);
      if(i)assert.ok(Math.hypot(a[0]-vents[i-1].b[0],a[2]-vents[i-1].b[2])>.16);
    }
  }
});
