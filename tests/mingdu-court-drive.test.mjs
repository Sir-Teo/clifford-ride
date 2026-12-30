import test from 'node:test';
import assert from 'node:assert/strict';
import {mingduCourtDrive as drive,mingduMap} from '../mingdu-court.js';

test('Mingdu rear parking connects to the open gate without a gap',()=>{
  const lane=[[-656,-310],[-639,-325],[-634,-318],[-616,-302],[-603,-290],
    [-595,-279],[-590,-267],[-582,-257],[-566,-244],[-566,-205],[-573,-197],
    [-607.3,-197],[-607.3,-130.6]];
  for(let i=1;i<lane.length;i++){
    const [x,z]=lane[i-1],[u,v]=lane[i];
    const steps=Math.ceil(Math.hypot(u-x,v-z)*4);
    for(let j=0;j<=steps;j++)assert.ok(drive(x+(u-x)*j/steps,z+(v-z)*j/steps));
  }
});

test('Mingdu drive stays off the raised court, stairs and garden walks',()=>{
  for(const [a,b,,d] of mingduMap.courts.slice(1,3)){
    for(let i=0;i<=64;i++)for(let j=0;j<=64;j++){
      const p=a.map((v,k)=>v+((b[k]-v)*i+(d[k]-v)*j)/64);
      assert.equal(drive(...p),false);
    }
  }
  for(const p of [[-697,-214],[-612.4,-233],[-648,-237],[-671,-259],
    [-586,-282],[-633,-210],[-642,-370],[-645.4,-401.6]])
    assert.equal(drive(...p),false);
});
