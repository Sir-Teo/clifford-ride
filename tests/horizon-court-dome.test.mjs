import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {centre,arbourFloor,westCourt} from '../horizon-court.js';

W.setData(data);
W.prepRoads();
const [X,Z]=centre,Y=arbourFloor(X,Z,W.ground),local={},other=new W.Buf();
const blocks=[];
westCourt({...W,walls:[],V:(...p)=>new Vector3(...p),solid(){},cyl(){},beam(){},
  box(m,x,y,z,w,h,d){
    if(Math.hypot(x-X,z-Z)<2.2&&y>=Y+2.7&&y<Y+3.3)blocks.push([w,h,d]);
  },
  buf:(m,x,z)=>x===X&&z===Z?(local[m]??=new W.Buf()):other
});

function normal(b,i){
  const [p,q,r]=Array.from(b.I.slice(i,i+3),k=>new Vector3().fromArray(b.P,k*3));
  const n=q.sub(p).cross(r.sub(p)).normalize();
  assert.ok(n.dot(new Vector3().fromArray(b.N,4*b.I[i]).normalize())>.9999);
  return n;
}

test('stone bands close at the mitres without buried box ends',()=>{
  const b=local.plain,edges=new Map();
  const point=k=>Array.from(b.P.slice(k*3,k*3+3)).join(',');
  let count=0;
  for(let i=0;i<b.ni;i+=3){
    if(b.P[3*b.I[i]+1]<Y+2.73)continue;
    normal(b,i);
    count++;
    for(let j=0;j<3;j++){
      const edge=[point(b.I[i+j]),point(b.I[i+(j+1)%3])].sort().join('|');
      edges.set(edge,(edges.get(edge)||0)+1);
    }
  }
  assert.equal(count,512);
  for(const n of edges.values())assert.equal(n,2);
  assert.equal(blocks.length,64);
  assert.equal(blocks.filter(([w,h])=>h===.319&&w<.2).length,32);
});

test('twenty glazed sectors flatten from eaves to crown',()=>{
  const b=local.foyer;
  assert.equal(b.ni,80*6);
  for(let i=0;i<b.ni;i+=24){
    let y=0;
    for(let j=0;j<24;j+=6){
      const n=normal(b,i+j);
      assert.ok(n.y>y&&Math.abs(n.y-normal(b,i+j+3).y)<.001);
      y=n.y;
    }
    assert.ok(y>.98);
  }
});
