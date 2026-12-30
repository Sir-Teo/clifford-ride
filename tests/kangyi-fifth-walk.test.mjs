import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {diewuSite} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {kangyiStreetLift} from '../kangyi-streets.js';
import {fifthWalk,fifthWalkLift} from '../kangyi-fifth-walk.js';

W.setData(data);
W.prepRoads();
const {ground,D}=W;
const B=new W.Buf();
fifthWalk({ground,buf:k=>{assert.equal(k,'pave');return B}});
const point=i=>B.P.subarray(i*3,i*3+3);
const near=D.items.filter(([x,z])=>x> -2700&&x< -2300&&z>5480&&z<5660);

test('the pale walk reaches both existing Fifth Street approaches and the north widening',()=>{
  const blocks=[977,979].map(i=>{
    const b=D.buildings[i],p=W.pts(b[4]);
    return {p,diewu:diewuSite(b),lo:Math.max(...p.map(q=>ground(...q)))+.25};
  });
  planDiewuDoors(blocks,{...W,items:D.items});
  for(const [i,{walkup:e}] of blocks.entries()){
    for(const z of [555.8,556.5,557.2]){
      const x=e.x+(z-e.z)*e.nx/e.nz;
      const lip=x+(i?-.94:.94)/e.nz;
      assert.equal(kangyiStreetLift(lip,z,true),.082);
      assert.equal(fifthWalkLift(x,z),0);
    }
  }
  assert.equal(fifthWalkLift(-252.8,554.4),.082);
  assert.equal(fifthWalkLift(-245,554.4),0);
  for(let i=0;i<=100;i++){
    const x=-262+26.9*i/100;
    assert.ok(fifthWalkLift(x,556.48+1.27*Math.sin(Math.PI*i/100)**2));
  }
  for(const t of near)assert.equal(fifthWalkLift(t[0]/10,t[1]/10),0);
});

test('the grade follows the mesh, clearing parked cars, tree trunks and lane 488',()=>{
  assert.ok(B.ni/3<=424);
  let top=0;
  for(let i=0;i<B.ni;i+=3){
    const [a,b,c]=[0,1,2].map(j=>point(B.I[i+j]));
    const area=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(Math.abs(area)<.0001)continue;
    assert.ok(area>0);
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
    const h=kangyiStreetLift(x,z,true);
    assert.equal(h,.082);
    assert.ok(Math.abs((a[1]+b[1]+c[1])/3-ground(x,z)-h)<.0016);
    assert.ok(W.roadGap(x,z)>4.9);
    for(const [u,v,k] of near){
      assert.ok(Math.hypot(u/10-x,v/10-z)>(k===4?3.4:.8));
    }
    top++;
  }
  assert.equal(top,252);
});
