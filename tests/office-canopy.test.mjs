import test from 'node:test';
import assert from 'node:assert/strict';
import {conventionFront,entrances} from '../office-convention.js';

test('two short pendants are suspended from the canopy rail above the gold name',()=>{
  const boxes=[],cylinders=[];
  conventionFront({
    ground:()=>0,mats:{},night:[],solid(){},sign(){},buf:()=>({quad(){}}),
    lin:x=>x,rng:()=>()=>.5,tx:x=>x,
    cv:()=>[{}, {fillRect(){},createLinearGradient:()=>({addColorStop(){}})}],
    box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
    cyl:(m,x,y,z,r,h)=>cylinders.push({m,x,y,z,r,h})
  },0);
  const bodies=cylinders.filter(c=>c.m==='conventionHall');
  const lights=cylinders.filter(c=>c.m==='conventionLamp');
  const rails=boxes.filter(b=>b.w>20&&b.m==='metal'&&b.h<.1);
  assert.equal(rails.length,2);
  assert.equal(bodies.length,2);
  assert.equal(lights.length,2);
  assert.ok(bodies[0].x<entrances[0].x&&bodies[1].x>entrances[0].x);
  for(const p of bodies){
    assert.ok(rails.some(b=>b.z===p.z&&p.y+p.h>=b.y&&p.y+p.h<=b.y+b.h));
    assert.ok(lights.some(l=>l.x===p.x&&l.z===p.z&&l.r<p.r&&l.y>4&&l.y<p.y&&l.y+l.h>=p.y));
  }
});
