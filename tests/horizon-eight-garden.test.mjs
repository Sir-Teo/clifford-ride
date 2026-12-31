import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {trail} from '../horizon-eight-path.js';
import {eightGarden} from '../horizon-eight-garden.js';

W.setData(data);
W.prepRoads();
const walls=[],batches={};
let samples=0,tris=0;
eightGarden({...W,walls,fits:[],V(){},solid(){},
  buf:m=>batches[m]??=new W.Buf(),
  ground(x,z){samples++;return W.ground(x,z)},
  box(){tris+=12},beam(){tris+=12},cyl(m,x,y,z,r,h,c,n){tris+=4*n}
});

test('8座 hedge sections meet continuously above the existing collision line',()=>{
  const {P,N,nv}=batches.hedge;
  assert.equal(walls.length,16);
  const pos=i=>new Vector3().fromArray(P,3*i);
  let end,k=0;
  for(let i=0;i<nv;i+=4){
    if(N[i*4+1]!==127)continue;
    const [l,r,R,L]=[0,1,2,3].map(j=>pos(i+j));
    if(end)assert.deepEqual([l,r],end);
    const station=j=>trail(4.147,23.88+j*1.099);
    assert.deepEqual(walls[k],[...station(k),...station(k+1)]);
    for(const [a,b,[x,z]] of [[l,r,station(k)],[L,R,station(k+1)]]){
      assert.ok(Math.abs(a.distanceTo(b)-.717)<.0002);
      assert.ok(Math.hypot((a.x+b.x)/2-x,(a.z+b.z)/2-z)<.0001);
      assert.ok(Math.abs(a.y-W.ground(x,z)-.953)<.0001);
    }
    end=[L,R];k++;
  }
  assert.equal(k,16);
});

test('hedge and paving edges wind outwards before upload',()=>{
  for(const [name,{P,I,N,ni}] of Object.entries(batches)){
    tris+=ni/3;
    if(!['hedge','plain','pave'].includes(name))continue;
    for(let k=0;k<ni;k+=3){
      const [a,b,c]=Array.from(I.subarray(k,k+3),i=>new Vector3().fromArray(P,3*i));
      const n=new Vector3().fromArray(N,4*I[k]);
      assert.ok(b.sub(a).cross(c.sub(a)).dot(n)>0,name+' '+k);
    }
  }
  assert.ok(tris<=1316&&samples<=692);
});
