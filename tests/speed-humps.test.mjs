import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {roadIndex} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {speedHumps,drawHump,humpField,wheelResponse,steerBar} from '../speed-humps.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const {roadH,nearRoad}=roadIndex(W.roads),crossings=[];
for(const [r,marks] of zebraCrossings(W.roads)){
  for(const d of marks)crossings.push([...W.at(r,d).slice(0,2),r.w/2]);
}
const strips=speedHumps(W.roads,roadH,crossings),lift=humpField(strips);
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' versus '+b);

test('all 44 strips clear other streets, gutters and crossing paint',()=>{
  assert.equal(strips.length,44);
  const eighteen=strips.find(s=>s.r.n==='绿怡花园十八街');
  assert.equal(eighteen.count,8);
  assert.ok(eighteen.x>207&&eighteen.x<209);
  const eighth=strips.find(s=>s.r===W.roads[251]);
  assert.equal(eighth.count,8);
  assert.ok(Math.abs(eighth.x-870.5)<2);
  const corner=strips.find(s=>s.r===W.roads[261]);
  assert.equal(corner.count,8);
  assert.ok(Math.abs(corner.x-619)<2);
  for(const {x,z,r,point,half} of strips){
    assert.ok(crossings.every(([X,Z,R])=>Math.hypot(x-X,z-Z)>half+R+2));
    close(nearRoad(x,z).d,0);
    for(const u of [-.175,.175])for(let v=-half;v<=half;v+=.125){
      const p=point(u,v);
      const road=nearRoad(...p),other=nearRoad(...p,q=>q!==r && q.c<=8);
      assert.equal(road.r,r);
      assert.ok(road.e<=-.59999);
      assert.ok(!other||other.e>0);
    }
    close(lift(x,z),.05);
    close(lift(...point(0,half+.02)),0);
    close(lift(...point(-.27,0)),0);
  }
});

test('rubber crowns sit 50 mm above the actual road ribbon triangles',()=>{
  const all=W.roads.slice();
  let modules=0;
  try{
    for(const r of new Set(strips.map(s=>s.r))){
      W.roads.length=0;
      W.roads.push(r);
      const road=W.buf(/大道/.test(r.n)?'road':'lane',...r.p[0]),start=road.ni;
      W.makeRoads([]);
      for(const s of strips.filter(s=>s.r===r)){
        const batch=new W.Buf();
        drawHump(s,batch);
        modules+=s.count;
        assert.equal(batch.ni,s.count*40*3);
        // Centre vertex at the inner edge of each module, after two panels.
        for(let i=0;i<s.count;i++){
          const offset=(i*80+2*12+2)*3;
          const [x,y,z]=batch.P.subarray(offset,offset+3);
          let height;
          for(let j=start;j<road.ni;j+=3){
            const a=road.I[j]*3,b=road.I[j+1]*3,c=road.I[j+2]*3,p=road.P;
            const u=p[b]-p[a],v=p[b+2]-p[a+2],l=p[c]-p[a],m=p[c+2]-p[a+2];
            const det=u*m-v*l,dx=x-p[a],dz=z-p[a+2];
            if(Math.abs(det)<1e-6)continue;
            const A=(dx*m-dz*l)/det,B=(u*dz-v*dx)/det;
            if(A>=0 && B>=0 && A+B<=1){
              height=p[a+1]*(1-A-B)+p[b+1]*A+p[c+1]*B;
              break;
            }
          }
          close(y-height,.05,.0001);
        }
      }
    }
  }finally{W.roads.length=0;W.roads.push(...all)}
  console.log({modules,triangles:modules*40});
});

test('two impacts even at sprint speed, oblique angles, in reverse and at 20 Hz',()=>{
  const s=strips[8];
  for(const dt of [.05,.016])for(const speed of [1.2,5.6,11.5,-1.2])for(const angle of [0,.41]){
    const h=Math.atan2(s.tx,-s.tz)+angle;
    const hits=[],response=wheelResponse(lift,()=>hits.push(distance));
    let min=0,max=0,distance=-3;
    for(;distance<=4;distance+=dt*Math.abs(speed)){
      const d=distance*Math.sign(speed);
      const bike=Object.freeze({h,x:s.x+d*Math.sin(h),z:s.z-d*Math.cos(h)});
      const {rise,pitch}=response(bike,dt);
      assert.ok(rise>=0 && rise<.05);
      min=Math.min(min,pitch);max=Math.max(max,pitch);
    }
    assert.equal(hits.length,2);
    close(hits[1]-hits[0],1.49,Math.abs(speed)*dt+.0001);
    assert.ok(min<-.002 && max>.002);
  }
});

test('steering fixes the head tube, contact follows the tyre, and a stationary or relocated rider stays quiet',()=>{
  const bar=new T.Group(),stem=new T.Vector3(0,0,-.84),s=strips[2];
  const response=wheelResponse(lift,()=>assert.fail('unexpected impact'));
  for(const a of [-.65,0,.65]){
    bar.rotation.y=a;steerBar(bar);
    close(bar.localToWorld(stem.clone()).distanceTo(stem),0);
    const p=bar.localToWorld(new T.Vector3(0,.34,-1.07));
    const bike={x:s.x-p.x,z:s.z-p.z,h:0};
    const rest=response(bike,0,a);
    close(rest.pitch,Math.atan2(.05,1.49));
    for(let i=0;i<30;i++)assert.deepEqual(response(bike,.05,a),rest);
    assert.deepEqual(response({x:0,z:0,h:0},.05,a),{rise:0,pitch:0});
  }
});
