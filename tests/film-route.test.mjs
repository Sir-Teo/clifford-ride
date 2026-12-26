import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {shots,pose} from '../tools/ride-footage.cjs';
import {COURT} from '../garden-lane.js';
import {schoolLaneX} from '../school-garage.js';

test('the seven camera runs match the player chapters and stop after 48 seconds',()=>{
  const html=readFileSync(new URL('../tour.html',import.meta.url),'utf8');
  const times=[...html.matchAll(/data-time="([\d.]+)"/g)].map(m=>Number(m[1]));
  assert.equal(times.length,shots.length);
  let frame=0;
  for(const [i,shot] of shots.entries()){
    assert.ok(Math.abs(times[i]-frame/24)<.001);
    frame+=shot[1];
    for(let j=0;j<shot[1];j++){
      const p=pose(shot,j);
      assert.ok(Object.values(p).every(Number.isFinite));
      const next=pose(shot,j+1);
      const speed=Math.hypot(next.x-p.x,next.z-p.z)*24;
      assert.ok(Math.abs(speed-(p.v+next.v)*.5)<.0001,shot[0]+' camera speed');
    }
  }
  assert.equal(frame,48*24);
});

test('school camera clears the booth and the last street frame faces the gate',()=>{
  const school=shots.find(s=>s[0]==='school');
  for(let i=0;i<school[1];i++){
    const {x,z,h}=pose(school,i);
    assert.equal(x,schoolLaneX(x,z,h));
  }
  const street=shots.find(s=>s[0]==='street');
  const p=pose(street,street[1]-1);
  const target=Math.atan2(COURT.x-p.x,p.z-COURT.z);
  assert.ok(Math.abs(target-(p.h-p.pan))<Math.PI/180);
  assert.ok(p.v<.13&&p.x<COURT.x);
});
