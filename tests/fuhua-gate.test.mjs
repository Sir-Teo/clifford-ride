import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fuhuaGate} from '../fuhua-gate.js';
import {inFuhuaVerge} from '../fuhua-verge.js';
import {northernSite} from '../north-landmarks.js';

W.setData(data);W.prepRoads();
const X=600.7,Z=-584.25;
function gate(compact){
  const boxes=[],walls=[],columns=[],signs=[],canopyLamps=[],parts={};
  const capture=a=>(...q)=>a.push(q);
  const site={...W,box:capture(boxes),solid:capture(walls),cyl:capture(columns),
    sign:capture(signs),canopyLamps,buf:k=>parts[k]??=new W.Buf()};
  const palms=fuhuaGate(compact?northernSite(site):site);
  return {boxes,walls,columns,signs,canopyLamps,parts,palms};
}

for(const compact of [true,false])test('福华路 gate clears both streets and both lanes in '+(compact?'compact':'full'),()=>{
  const {boxes,walls,columns,signs,canopyLamps,parts,palms}=gate(compact);
  assert.equal(columns.filter(([,x,y,z,r])=>r===.477).length,4);
  assert.equal(walls.length,5);
  const [x,z,w,d]=walls.find(([,z])=>z< -619);
  const [,u,y,v,angle,width,height,plate]=signs.find(([,x,y,z])=>z< -619);
  assert.ok(Math.abs(u-x)+width/2<w/2+.001&&Math.abs(v-z)<d/2);
  assert.equal(angle,0);
  assert.ok(y-height/2>W.ground(u,v)+1.28);
  assert.ok(x-w/2>604.3&&W.inside(W.pts(W.D.estate[0]),x,z));
  const labels=[],noop=()=>{};
  plate.draw({scale:noop,beginPath:noop,fill:noop,save:noop,restore:noop,
    rotate:noop,translate:noop,fillRect:noop,arc:noop,fillText:t=>labels.push(t)},120,180);
  assert.deepEqual(labels,['全路段','禁止停车']);
  for(const [x,z,w,d] of walls)for(const i of [-1,1])for(const j of [-1,1]){
    const gap=W.roadGap(x+i*w/2,z+j*d/2);
    assert.ok(gap>.8,[x,z,w,d,gap]);
  }
  for(const [,x,y,z,w,h] of boxes){
    assert.ok(Number.isFinite(x+y+z+w+h));
    if(Math.abs(x-X)-w/2<=4.5)assert.ok(y>W.ground(x,z)+4.5,[x,y,z]);
  }
  let apex=0,opening=Infinity;
  const mesh=parts.plain;
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
    const h=y-W.ground(x,z)-.15;
    if(Math.abs(x-X)<=4.5)assert.ok(h>4.75,[x,y,z]);
    if(Math.abs(x-X)<.01){
      apex=Math.max(apex,h);
      opening=Math.min(opening,h);
    }
  }
  assert.ok(apex>8.4&&apex<8.7&&opening>5.9&&opening<6.2);
  assert.equal(canopyLamps.length,6);
  for(const {x,z,h} of canopyLamps){
    assert.ok(h>4.5&&h<6.4);
    assert.ok(boxes.some(([m,u,y,v])=>m==='goldScreen'&&x===u&&v===z&&y-W.ground(x,z)===h));
  }
  assert.deepEqual(signs.filter(([t])=>t==='2').map(([,x,y,z,ry])=>[x<X,z<Z,ry]),[[true,true,Math.PI]]);
  for(const name of ['祈福新邨','CLIFFORD ESTATES']){
    assert.deepEqual(signs.filter(([t])=>t===name).map(([,x,y,z,ry])=>[z<Z,ry]),[[true,Math.PI],[false,0]]);
  }
  assert.equal(palms.length,6);
  for(const {x,z} of palms)assert.ok(W.roadGap(x,z)>1);
});

test('only the displaced shrubs, trees and corner lamp are removed at the arch',()=>{
  const road=W.roads[245];
  for(const [x,z,k] of [[608.3,-587.7,0],[608.7,-585.3,2],[595.6,-589.9,3]]){
    assert.ok(inFuhuaVerge({x,z,k},road));
    assert.ok(!inFuhuaVerge({x,z,k},{...road,i:-1}));
  }
  for(const [x,z,k] of [[610.3,-572.4,4],[622.4,-587.3,0],[595.5,-589.9,3]])
    assert.ok(!inFuhuaVerge({x,z,k},road));
  assert.deepEqual(fuhuaGate({roads:[]}),[]);
});
