import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fireStationModel,fireStation,fireStationMap,fireStationLift,atFireStation} from '../fire-station.js';

W.setData(data);
W.prepRoads();
const marker=W.D.fireStation,p=W.pts(marker[4]);
test('the marker is separate from the survey array and disabled for revised sources',()=>{
  const d=fireStationModel(data);
  assert.deepEqual(marker,d.fireStation);
  assert.equal(data.fireStation,undefined);
  assert.equal(d.buildings,data.buildings);
  assert.ok(!W.D.buildings.includes(marker));
  assert.equal(marker[1],3);
  assert.equal(marker[3],'祈福消防救援站');
  assert.equal(fireStationModel(d),d);
  for(const raw of [{...data,pois:[]},{...data,roads:[]},
    {...data,buildings:[...data.buildings,marker]}])assert.equal(fireStationModel(raw),raw);
  assert.equal(p.length,12);
  assert.ok(p.every(([x,z])=>x> -426&&x< -407&&z>=874&&z<=907.4));
  assert.ok(p.every(([x,z])=>W.roadGap(x,z)>10));
  assert.ok(Math.max(...p.map(q=>q[0]))<Math.min(...W.pts(W.D.buildings[39][4]).map(q=>q[0]))-8);
});

const panels={},parts=[],walls=[],signs=[];
const {lo,top,floors}=fireStation({ground:W.ground,box:(...a)=>parts.push(a),
  buf:k=>panels[k]??=new W.Buf(),lin:W.lin,walls,sign:(...a)=>signs.push(a)},p);
test('west elevation has three recessed garage shutters, two upper floors and a rooftop motto',()=>{
  assert.equal(floors,3);
  assert.ok(lo>Math.max(...p.map(q=>W.ground(...q))));
  assert.ok(top-lo>12.7&&top-lo<13);
  assert.equal(signs.length,1);
  const [[name,x,y,,angle,,h]]=signs;
  assert.equal(name,'听党指挥 能打胜仗 作风优良');
  assert.ok(x< -425.6&&angle===-Math.PI/2&&y+h/2<=top+.24);
  assert.equal(parts.filter(([,x])=>x===-423.47).length,3);
  assert.equal(parts.filter(([,x])=>x===-413.91).filter(a=>a[4]>10).length,2);
  const glass=panels.dquPane;
  const west=[];
  for(let i=0;i<glass.nv;i+=4)if(glass.P[3*i]< -425.6)west.push(glass.P[3*i+1]);
  assert.equal(west.length,10);
  assert.equal(new Set(west).size,2);
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=top+.001);
  }
  for(const b of Object.values(panels)){
    assert.ok(b.P.subarray(0,3*b.nv).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  assert.ok(parts.length*12+Object.values(panels).reduce((n,b)=>n+b.ni/3,0)<7200);
});

test('the level court and descending yard agree with collision and tyre height',()=>{
  const [court]=fireStationMap.courts;
  assert.equal(fireStationMap.decks.length,2);
  assert.equal(walls.filter(a=>a.length===4&&a.every(Number.isFinite)).length,walls.length);
  for(let i=0;i<4;i++){
    const line=[...court[i],...court[(i+1)%4]];
    assert.ok(walls.some(w=>w.every((n,k)=>n===line[k])));
  }
  const ground=W.ground;
  for(const [[x,z],,[X,Z]] of [court,...fireStationMap.decks]){
    for(let a=x+.25;a<X;a+=.5)for(let b=z+.25;b<Z;b+=.5){
      const dy=fireStationLift(a,b,ground);
      assert.ok(dy>.05&&dy<3.4);
      if(z<880)assert.equal(dy+ground(a,b),16.22);
      assert.equal(atFireStation({x:a,z:b}),true);
    }
  }
  for(const z of [884,889,896,900])assert.ok(Math.abs(fireStationLift(-425.6,z,ground)+ground(-425.6,z)-lo)<1e-5);
  for(const [x,z] of [[-431,850],[-380,875],[-460,905],[-463,879]]){
    assert.equal(fireStationLift(x,z,ground),0);
    assert.equal(atFireStation({x,z}),false);
  }
});

test('both hoop arms meet their posts and carry the braced boards and tapered nets',()=>{
  const base=16.22,z=875.45;
  for(const side of [-1,1]){
    const x=-444+side*14;
    const frame=parts.filter(a=>a[7]==='#337850'&&Math.abs(a[1]-x)<2);
    assert.equal(frame.length,5);
    const [post,arm,beam,...stays]=frame;
    function end([,X,y,Z,,h,,,,rx=0,rz=0],dir){
      const d=h/2*dir;
      return [X-d*Math.sin(rz),y+h/2+d*Math.cos(rz)*Math.cos(rx),Z+d*Math.cos(rz)*Math.sin(rx)];
    }
    function inside(a,[X,y,Z]){
      assert.ok(Math.abs(a[1]-X)<=a[4]/2&&y>=a[2]&&y<=a[2]+a[5]&&Math.abs(a[3]-Z)<=a[6]/2);
    }
    inside(post,end(arm,-1));
    inside(beam,end(arm,1));
    const board=parts.find(a=>a[7]==='#91ada8'&&Math.abs(a[1]-x)<2);
    for(const stay of stays){
      inside(beam,end(stay,-1));
      inside(board,end(stay,1));
    }
    const rail=panels.rail,rows=[0,0];
    for(let i=0;i<rail.nv;i++){
      const [X,y,Z]=rail.P.subarray(i*3,i*3+3);
      if(Math.abs(X-x)>2||y<base+2.6)continue;
      const top=y>base+3;
      assert.ok(Math.abs(Math.hypot(X-x+side*1.58,Z-z)-(top?.23:.136))<.001);
      rows[+top]++;
    }
    assert.deepEqual(rows,[48,48]);
  }
});
