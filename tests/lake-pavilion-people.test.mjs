import test from 'node:test';
import assert from 'node:assert/strict';
import {lakePavilionPeople} from '../lake-pavilion-people.js';
import {positionOnPath} from '../campus-life.js';
import {sandCourt} from '../lake-south.js';
import data from '../data/world.json' with {type:'json'};

test('south shelter pair clear benches and the sand court crossing',()=>{
  const group=[],add=(area,p)=>group.push(p);
  lakePavilionPeople({},add);
  assert.equal(group.length,0);
  lakePavilionPeople(data,add);
  assert.equal(group.length,4);
  for(const p of group.slice(0,2)){
    assert.ok(p.day&&!p.speed&&p.z>836.73+.5);
    assert.ok(Math.abs(p.x-336.95)<2.18-.35-.5);
    assert.ok(p.z<839.74-.277-.5);
    assert.equal(p.lift,.114);
  }
  const [a,b]=group;
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1);
  for(const [p,q] of [[a,b],[b,a]])
    assert.ok((q.x-p.x)*Math.sin(p.h)+(q.z-p.z)*Math.cos(p.h)>1);
});

test('both sand walkers clear the court lines and net posts even when giving way',()=>{
  const paths=[];
  lakePavilionPeople(data,(area,p)=>{if(area==='lakeSand')paths.push(p)});
  assert.equal(paths.length,2);
  for(const [i,p] of paths.entries()){
    assert.ok(p.day&&p.dry&&p.speed>0&&p.lift===.06);
    for(let j=0;j<=256;j++){
      const {x,z}=positionOnPath(p,j*p.half/128/p.speed,{});
      const pad=p.dodge+.32;
      for(const dx of [-pad,pad])for(const dz of [-pad,pad]){
        assert.ok(sandCourt(x+dx,z+dz));
        assert.ok(i?z+dz<831.55:z+dz>839.55);
        assert.ok(i?x+dx>355.8+.15:x+dx<355.8-.15);
      }
    }
  }
});
