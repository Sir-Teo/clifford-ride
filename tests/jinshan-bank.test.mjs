import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {jinshanBank} from '../jinshan-bank.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice(),r=roads[239];

function gap(x,z,road=r){
  let min=Infinity;
  for(let i=1;i<road.p.length;i++)
    min=Math.min(min,seg(x,z,road.p[i-1],road.p[i])[0]);
  return min;
}

test('the reservoir fit is specific to this road and clears recorded planting and parking',()=>{
  for(const id of [104,182,188,216,229])assert.equal(jinshanBank({},roads[id]),false);
  for(const list of [data.items,data.bays])for(const [x,z] of list)
    if(x>7880&&x<9080&&z< -17440)assert.ok(gap(x/10,z/10)>9.6);
});

for(const compact of [true,false])test('continuous barriers and angled paint on road 239 in '+(compact?'compact':'full'),()=>{
  for(const name of ['road','lane','pave','kerb','plain','paint','metal','hedge','jinshanPanel'])
    W.mats[name]=new T.MeshBasicMaterial();
  const start=W.walls.length;
  try{
    W.roads.splice(0,roads.length,r);
    W.makeRoads([],compact);
    const batch=name=>W.buf(name,...r.p[0]);
    assert.equal(r.bankBarrier,true);
    assert.equal(batch('pave').nv,0);
    assert.equal(batch('kerb').nv,0);
    const walls=W.walls.slice(start);
    let prev,runs=0;
    for(const [x,z,X,Z] of walls){
      if(!prev||x!==prev[0]||z!==prev[1]){
        assert.ok(Math.hypot(x-r.p[0][0],z-r.p[0][1])<5.5);
        runs++;
      }
      prev=[X,Z];
      for(let t=0;t<=1;t+=.25){
        const d=gap(x+(X-x)*t,z+(Z-z)*t);
        assert.ok(d>5.4&&d<5.44);
      }
    }
    assert.equal(runs,2);
    const mesh=batch('jinshanPanel');
    let screens=0;
    for(let i=0;i<mesh.nv;i+=4){
      if(mesh.U[2*i]<.5&&mesh.U[2*i+1]>.5){
        assert.ok(Math.abs(mesh.P[3*i+10]-mesh.P[3*i+1]-.871)<1e-4);
        screens++;
      }
    }
    assert.equal(screens,73);
    for(const name of ['metal','hedge','jinshanPanel']){
      const b=batch(name);
      assert.ok(b.nv>0);
      for(let i=0;i<b.nv;i++){
        const [x,y,z]=b.P.subarray(3*i,3*i+3);
        assert.ok(Number.isFinite(y)&&gap(x,z)>5.45);
        for(const id of [216,104,182])assert.ok(gap(x,z,roads[id])>15);
      }
    }
    const paint=batch('paint');
    let area=0;
    for(let k=0;k<paint.ni;k+=3){
      const [a,b,c]=Array.from(paint.I.subarray(k,k+3),i=>paint.P.subarray(3*i,3*i+3));
      area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2;
    }
    // Four sets of 74 full slanted bars plus their clipped last tips.
    const expected=r.len*.142+4*74*1.084*.322;
    assert.ok(Math.abs(area-expected)<.45,area);
  }finally{
    W.roads.splice(0,W.roads.length,...roads);
    W.walls.length=start;
    W.flush(new T.Scene());
  }
});
