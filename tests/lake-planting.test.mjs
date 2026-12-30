import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {nearHedge} from '../lake-planting.js';
import {bankLimits,bankFloor,lakePaving,lakeWalk} from '../lake-walk.js';
import {lakeLook} from '../lake-view.js';

W.setData(data);
W.prepRoads();
const [height,ring]=data.water.find(row=>row[3]==='祈福湖');
const level=height/100,water=W.pts(ring);
const bank=bankLimits({o:water},W.roads[718]);
const floor=(x,z)=>bankFloor(x,z,W.ground,level);

test('the clipped hedge follows the bank, stays low and has no missing shrubs',()=>{
  const hedge=[];
  nearHedge(hedge,level);
  assert.equal(hedge.filter(t=>t.azimuth===undefined).length,36);
  let last=730;
  for(const t of hedge.sort((a,b)=>a.z-b.z)){
    assert.ok(t.z-last<.3);
    last=t.z;
    assert.ok(!lakePaving(t.x,t.z)&&!W.inside(water,t.x,t.z));
    const foot=floor(t.x,t.z);
    assert.ok(t.y<foot&&t.y>foot-.08);
    assert.ok(t.s*t.stretch<.42);
  }
  assert.ok(last>748);
});

test('the bank below the hedge follows the rising grass edge in Photo 1',()=>{
  const {x,z,p,d,fov,yaw,focus,bankRoll}=lakeLook('#lakeview',W.ground);
  const cam=new T.PerspectiveCamera(fov,959/1280,.1,9000),y=W.ground(x,z)+focus;
  cam.position.set(x+d*Math.cos(p)*Math.sin(yaw),y+d*Math.sin(p),z+d*Math.cos(p)*Math.cos(yaw));
  cam.lookAt(x,y,z);cam.rotateZ(bankRoll);cam.updateMatrixWorld();
  const hedge=[];
  nearHedge(hedge,level);
  for(const {x,z} of hedge){
    if(z<739.6||z>743.4)continue;
    const q=new T.Vector3(x-.21,floor(x-.21,z)+.022,z).project(cam);
    const px=(1+q.x)*479.5,py=(1-q.y)*640;
    assert.ok(Math.abs(py-(1094-.085*px))<32,[px,py].join());
  }
  // The path and its eastern margin are unchanged through the rise.
  assert.ok(Math.abs(floor(279,744)-(level+.7))<.001);
  for(const [z,[,x]] of bank)if(z>=739&&z<=745){
    assert.ok(floor(x-.45,z)-floor(x,z)>.21);
    assert.ok(floor(x,z)<level+.52);
  }
});

test('short foreground blades share the lawn buffer and leave the cycle path clear',()=>{
  const batches={};
  lakeWalk({...W,buf:name=>batches[name]??=new W.Buf()},level,bank);
  const turf=batches.lakeTurf;
  let count=0;
  for(let i=0;i<turf.nv;i++){
    if(turf.N[i*4+1]===127)continue;
    const [x,y,z]=turf.P.subarray(i*3,i*3+3);
    assert.ok(!lakePaving(x,z)&&!W.inside(water,x,z));
    assert.ok(Math.abs(y-floor(x,z))<.096);
    count++;
  }
  assert.ok(count>12000&&turf.nv<65536);
});

test('west bank shares shaded corners without changing the blade support triangles',()=>{
  const batches={};
  lakeWalk({...W,buf:name=>batches[name]??=new W.Buf()},level,bank);
  const {nv,ni,P,U,C,I}=batches.lakeTurf;
  const cells=(bank.size-1)*36,vertices=bank.size*37;
  assert.equal(nv,vertices+1960*4*3);
  assert.equal(ni,cells*6+1960*4*3);
  let index=0,row=0;
  for(const [z,[a,b]] of bank){
    for(let j=0;j<=36;j++){
      const k=row*37+j,x=a+(b-a)*j/36;
      assert.equal(P[k*3],Math.fround(x));
      assert.equal(P[k*3+2],z);
      assert.equal(U[k*2],Math.fround(x*.63+z*.28));
      assert.equal(U[k*2+1],Math.fround(z*.63-x*.28));
      assert(C[k*4]>0&&C[k*4+1]>C[k*4]&&C[k*4]>C[k*4+2]);
      if(row&&j)for(const v of [k-38,k-1,k,k-38,k,k-37])assert.equal(I[index++],v);
    }
    row++;
  }
  assert.equal(index,cells*6);
});
