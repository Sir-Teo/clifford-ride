import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeHongfuTunnel} from '../hongfu-tunnel.js';

W.setData(data);
W.prepRoads();
const {tunnel}=W;
function build(compact){
  const boxes=[],labels=[],buffers={},mats={road:{map:null}};
  const gradient=()=>({addColorStop(){}});
  const g={fillRect(){},scale(){},save(){},restore(){},translate(){},
    fillText:t=>labels.push(t),createLinearGradient:gradient,createRadialGradient:gradient};
  makeHongfuTunnel({...W,mats,night:[],cv:(w,h)=>[{w,h},g],tx:c=>c,
    buf:name=>buffers[name]??=new W.Buf(),box:(...a)=>boxes.push(a),cyl(){},sign(){}},tunnel,compact);
  return {boxes,buffers,labels,mats};
}
function centre(batch,i){
  const c=[0,0,0];
  for(let k=0;k<4;k++)for(let j=0;j<3;j++)c[j]+=batch.P[(i+k)*3+j]/4;
  return c;
}

for(const compact of [true,false]){
  const {boxes,buffers,mats,labels}=build(compact),name=compact?'compact':'full';
  test('Hongfu equipment stays above the kerb and clear of the ride in '+name,()=>{
    assert.ok(labels.includes('灭火器箱'));
    const doors=boxes.filter(([m,,,,w,h,d])=>m==='hongfuInterior'&&w===.038&&h===1.18&&d===.767);
    assert.equal(doors.length,1);
    const [,x,,z]=doors[0],open=tunnel.nearest(x,z);
    assert.ok(Math.abs(open.s-tunnel.entry-92)<1&&open.o>3);
    const B=buffers.hongfuInterior;
    let blue=0;
    for(let i=0;i<B.nv;i+=4){
      if(B.C[4*i+2]<.25*32768||B.C[4*i]>.05*32768)continue;
      const [x,,z]=centre(B,i),q=tunnel.nearest(x,z);
      assert.ok(q.o>3&&q.o<3.22&&q.s>tunnel.entry+77&&q.s<tunnel.entry+146);
      assert.ok(Math.abs(q.s-open.s)>.88,'open door at '+q.s);
      blue++;
    }
    assert.ok(blue>42&&blue<55);
    for(const [m,x,y,z,w,h,d,,yaw] of boxes){
      if(m!=='hongfuInterior'&&m!=='boreLight')continue;
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
        const q=tunnel.nearest(x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw));
        assert.ok(q&&[x,y,z,w,h,d,yaw].every(Number.isFinite));
        assert.ok(y-q.y>3.7||Math.abs(q.o)>2.81,[q.s,q.o,y-q.y]);
      }
    }
  });
  test('Hongfu ceiling lights and floor stay continuous between portals in '+name,()=>{
    const B=buffers.boreFloor,H=buffers.hongfuHalo;
    assert.equal(mats.boreWall.map,mats.rampKerb.map);
    assert.equal(mats.hongfuHalo.depthWrite,false);
    assert.equal(H.nv,8*Math.ceil((tunnel.exit-tunnel.entry-2)/8));
    let s=tunnel.entry;
    // Compare consecutive cross sections directly. Nearest on the polyline
    // can select the next segment around the left-hand bend.
    const rows=new Map();
    for(let i=0;i<B.nv;i+=4){
      const [x,y,z]=B.P.subarray(i*3,i*3+3),u=B.U[2*i+1];
      if(rows.has(u))assert.deepEqual([x,y,z],rows.get(u));
      rows.set(u,[...B.P.subarray(i*3+9,i*3+12)]);
      if(u!==0)continue;
      assert.ok(Math.abs(B.U[i*2]/.157-s)<.001);
      s=B.U[i*2+6]/.157;
      assert.ok(s>tunnel.entry&&s<=tunnel.exit+.001);
    }
    assert.ok(Math.abs(s-tunnel.exit)<.001&&rows.size>=8);
    for(let i=0;i<H.nv;i+=4){
      const [x,y,z]=centre(H,i),q=tunnel.sample(tunnel.entry+2+8*Math.floor(i/8));
      assert.ok(Math.abs((x-q.x)*q.u+(z-q.z)*q.v)<.001);
      assert.ok(Math.abs(Math.hypot(x-q.x,z-q.z)-2.15)<.001);
      assert.ok(Math.abs(y-q.y-4.41)<.001);
    }
  });
}

test('daylight adaptation at each portal leaves the motorway and night lighting alone',()=>{
  const {mats}=build(true);
  const level=(s,night=0)=>{
    mats.rampBed.emissiveIntensity=night;
    mats.boreWall.onBeforeRender(null,null,{position:tunnel.sample(s)});
    return mats.boreWall.color.r;
  };
  for(const [s,k] of [[tunnel.entry,1],[tunnel.exit,-1]]){
    assert.ok(level(s-10*k)<.1);
    assert.ok(level(s-10*k)<level(s)&&level(s)<level(s+5*k));
    assert.equal(level(s+13*k),1);
    assert.equal(level(s-10*k,1),1);
  }
  assert.equal(mats.boreLight.color.r,1);
});
