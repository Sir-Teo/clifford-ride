import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {freightRoad,freightPoint,freightLift,freightGate,freightKerb,freightBands} from '../freight-gate.js';

W.setData(data);
W.prepRoads();
const road=W.roads[1064];
const [x,z,a,b]=W.at(road,0);
const local=(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b];
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' versus '+b);

function scene(compact){
  const signs=[],solids=[],walls=[],boxes=[],batches={},canopyLamps=[];
  freightGate({...W,walls,canopyLamps,buf:m=>batches[m]??=new W.Buf(),V:(...p)=>p,beam(){},cyl(){},
    box:(...p)=>boxes.push(p),
    sign:(text,x,y,z,yaw,w,h)=>{const sign={text,x,y,z,yaw,w,h,scale:{x:1}};signs.push(sign);return sign},
    solid:(x,z,w,d)=>solids.push([...local(x,z),w,d])},compact);
  assert.deepEqual(canopyLamps.map(p=>Math.round(p.h)),[7,7,5,3]);
  return {signs,solids,walls,boxes,batches};
}

test('the staggered checks stay on opposite shoulders, with a third check past the shops',()=>{
  assert.ok(freightRoad(road));
  for(const r of [null,{...road,w:5},{...road,i:1063},{...road,p:road.p.slice(0,2)}]){
    assert.deepEqual(freightBands(r,[],W.at),[]);
  }
  const strips=freightBands(road,[],W.at);
  assert.equal(strips.length,3);
  assert.deepEqual(strips.map(t=>[t.d,t.offset,t.count]),[[1.5,2.13,14],[10.5,-2.13,14],[88.5,0,14]]);
  for(const {x,z,d,offset,point,half} of strips){
    const [s,v]=local(x,z);
    close(s,d);close(v,offset);
    if(offset)for(const i of [-1,1])close(freightLift(...point(0,i*half)),.115);
  }
  assert.deepEqual(freightBands(road,[[...freightPoint(1.5,2),2]],W.at).map(t=>t.d),[10.5,88.5]);
});

test('the two open driveways reach both the office and the workshop',()=>{
  for(const [s,left,right] of [[11,-17.93,-2.3],[16,-17.9,-6.5],[24,2,5],[46,2.3,7],
    [101,2.3,10.48],[117,2.3,10.37]]){
    for(let v=left;v<=right;v+=.11){
      close(freightLift(...freightPoint(s,v)),.115);
      assert.ok(freightKerb(...freightPoint(s,v)));
    }
  }
  for(const [s,v] of [[-16,0],[3,10],[25,6],[49,7],[95,4],[101,11],[120,3], [107,-4]])
    close(freightLift(...freightPoint(s,v)),0);
  for(const [s,v] of [[106,-1],[51,4],[120,3]])assert.equal(freightKerb(...freightPoint(s,v)),false);
});

for(const compact of [true,false]){
  test('clearance through the gates and distinct faces of the portal, compact='+compact,()=>{
    const {signs,solids,walls,boxes,batches}=scene(compact);
    const letters=signs.filter(t=>t.text==='曙 光 物 流');
    assert.equal(letters.length,2);
    close(Math.abs(letters[0].yaw-letters[1].yaw),Math.PI);
    assert.deepEqual(letters.map(t=>t.scale.x),[1,-1]);
    for(const text of ['唯 捷 城 配','上 海 郑 明 物 流 华 南 基 地']){
      const sign=signs.find(t=>t.text===text);
      assert.ok(sign.y-W.ground(sign.x,sign.z)>6);
    }
    assert.equal(walls.length,26);
    assert.ok(solids.length>=8);
    for(const [,v,w] of solids)assert.ok(Math.abs(v)-w/2>4);
    for(const [x,z,X,Z] of walls){
      const [s,v]=local(x,z),[t,w]=local(X,Z);
      assert.ok(v*w>0&&Math.abs(v)>=5&&Math.abs(w)>=5);
      if(v<0)assert.ok(Math.min(s,t)>18);
    }
    for(const [,x,y,z,w,h,d] of boxes){
      assert.ok(w>0&&h>0&&d>0);
      if(Math.abs(local(x,z)[1])-w/2<4)assert.ok(y>W.ground(x,z)+5.8);
    }
    const lane=batches.lane;
    for(let i=0;i<lane.nv;i++){
      const [x,y,z]=lane.P.subarray(i*3,i*3+3);
      close(y-W.ground(x,z),.115,.00002);
    }
    assert.ok(lane.nv>1200);
  });
}

test('the ticket windows use outward-facing sheets under the wider canopy',()=>{
  for(const compact of [true,false]){
    const {batches:{foyer:g},boxes}=scene(compact);
    assert.equal(g.ni/3,28);
    const indices=g.I.slice(0,g.ni);
    g.orient();
    assert.deepEqual(g.I.subarray(0,g.ni),indices);
    const widths=[];
    for(let i=0;i<g.nv;i+=4){
      const [s,v]=local(g.P[3*i],g.P[3*i+2]);
      if(v<4.84)widths.push(Math.abs(s-local(g.P[3*i+3],g.P[3*i+5])[0]));
    }
    assert.equal(widths.length,4);
    assert.ok(Math.max(...widths)>1&&Math.min(...widths)<.3);
    assert.ok(boxes.some(([m,x,,z,w,,d])=>m==='metal'&&w>4.9&&d>4&&local(x,z)[1]>6.5));
  }
});
