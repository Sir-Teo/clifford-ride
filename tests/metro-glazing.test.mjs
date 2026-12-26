import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {metroGlassBands} from '../landmarks.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));

test('metro contrast bands stay on the glazing between the frames and above the slope',()=>{
  const walls=W.walls.length;
  assert.equal(W.metroSite.portals.length,3);
  for(const portal of W.metroSite.portals)for(const side of [-1,1]){
    const {front:[x0,z0],angle,length,ref}=portal;
    const c=Math.cos(angle),s=Math.sin(angle),y0=W.ground(x0,z0);
    const batch=new W.Buf();
    metroGlassBands(batch,portal,side);
    assert.ok(batch.ni/3<=130);
    const bays=new Set();
    for(let i=0;i<batch.nv;i++){
      const [x,y,z]=batch.P.subarray(i*3,i*3+3);
      const u=c*(x-x0)-s*(z-z0),v=s*(x-x0)+c*(z-z0);
      assert.ok(Math.abs(u-side*3.64)<.001,'outside glass face');
      assert.ok(y-y0>1.36&&y-y0<2.67,'clear of horizontal rails');
      assert.ok(y>W.ground(x,z)+.5,'clear of terrain at '+ref);
      const bay=-5*v/length;
      assert.ok(Math.abs(bay-Math.round(bay))*length/5>.11,'clear of posts');
      bays.add(Math.floor(bay));
    }
    assert.deepEqual([...bays].sort(),[0,1,2,3,4]);
    batch.orient();
    for(let i=0;i<batch.ni;i+=3){
      const [a,b,d]=batch.I.subarray(i,i+3);
      const delta=k=>[0,1,2].map(j=>batch.P[3*k+j]-batch.P[3*a+j]);
      const [x,y,z]=delta(b),[X,Y,Z]=delta(d);
      assert.ok(side*((y*Z-z*Y)*c-(x*Y-y*X)*s)>0,'nondegenerate exterior face');
    }
  }
  assert.equal(W.walls.length,walls);
});
