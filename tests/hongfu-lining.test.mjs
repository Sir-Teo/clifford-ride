import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeHongfuTunnel} from '../hongfu-tunnel.js';
import {bayWidth,markBays} from '../hongfu-bays.js';
import {tunnelStep} from '../hongfu-route.js';

W.setData(data);
W.prepRoads();
const {tunnel}=W;
function build(compact){
  const boxes=[],labels=[],buffers={},mats={road:{map:null}};
  const gradient=()=>({addColorStop(){}});
  const g={fillRect(){},scale(){},save(){},restore(){},translate(){},
    beginPath(){},lineTo(){},moveTo(){},bezierCurveTo(){},fill(){},stroke(){},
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
  test('the left bays remain covered and the two through lanes clear in '+name,()=>{
    const floor=buffers.boreFloor,wall=buffers.boreWall;
    // The bore keeps its existing materials and atlas. Check the actual
    // west edge of the surface mesh as well as both nominal offsets.
    assert.deepEqual([mats.boreWall.map.w,mats.boreWall.map.h],[512,832]);
    for(const [s,z] of [[426,-817],[566,-956]]){
      const q=tunnel.sample(s);
      assert.ok(Math.abs(q.z-z)<1);
      const west=B=>{
        let min=0;
        for(let i=0;i<B.nv;i++){
          const x=B.P[3*i],Z=B.P[3*i+2];
          if(Math.abs(Z-z)<3)min=Math.min(min,tunnel.nearest(x,Z).o);
        }
        return min;
      };
      assert.ok(Math.abs(west(floor)+6.17)<.01);
      assert.ok(Math.abs(west(wall)+6.12)<.01);
      for(let d=-18;d<=74;d+=.5){
        const t=tunnel.sample(s+d),w=3.2+bayWidth(t.s);
        assert.ok(W.ground(t.x+w*t.v,t.z-w*t.u)>t.y+5.25);
        const [x,Z]=tunnelStep(tunnel,{v:6,h:t.h,tunnel:t},t.x+4*t.v,t.z-4*t.u,1,.04);
        assert.ok(Math.abs(tunnel.nearest(x,Z).o+2.52)<.002);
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
    // Width and transverse UV change along the tapers. Compare both
    // physical edges and both UVs of each strip with its predecessor.
    const point=i=>[...B.P.subarray(i*3,i*3+3),...B.U.subarray(i*2,i*2+2)];
    let previous=[];
    for(let i=0;i<B.nv;){
      const start=B.U[2*i],end=B.U[2*i+6],row=[];
      assert.ok(Math.abs(start/.157-s)<.001);
      s=end/.157;
      assert.ok(s>start/.157&&s<=tunnel.exit+.001);
      while(i<B.nv&&B.U[2*i]===start){
        assert.equal(B.U[2*i+6],end);
        if(row.length){
          assert.deepEqual(point(i),point(i-3));
          assert.deepEqual(point(i+3),point(i-2));
        }
        if(previous.length)assert.deepEqual([point(i),point(i+1)],previous[row.length]);
        row.push([point(i+3),point(i+2)]);
        i+=4;
      }
      assert.ok(row.length>=8);
      if(previous.length)assert.equal(previous.length,row.length);
      previous=row;
    }
    assert.ok(Math.abs(s-tunnel.exit)<.001);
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

test('the posts sit off the riding strip and dashed marks stay thin at both mouths',()=>{
  const mesh=new W.Buf(),marks=[];
  markBays({buf:()=>mesh,lin:W.lin},tunnel,(...a)=>marks.push(a));
  assert.ok(mesh.nv/2<700);
  for(const s of [426,566]){
    const dashes=marks.filter(([d])=>d>s&&d<s+73);
    assert.equal(dashes.length,14);
    for(const [d,l,r,w] of dashes){
      assert.ok(r-l<.23&&w<1.6&&r< -2.3);
      assert.ok(l> -2.81-bayWidth(d));
    }
    let caps=0;
    for(let i=0;i<mesh.nv;i++){
      const [x,y,z]=mesh.P.subarray(i*3,i*3+3),q=tunnel.nearest(x,z);
      if(Math.abs(q.s-s)>6)continue;
      assert.ok(q.o< -2.8&&q.o> -5.2);
      if(y-q.y>.05)assert.ok(q.o< -2.92);
      if(i%4===0&&y-q.y>.69)caps++;
    }
    assert.equal(caps,9);
  }
});
