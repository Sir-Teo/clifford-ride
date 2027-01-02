import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {schoolDeckHeight} from '../school-garage.js';
import {makeSchoolSports} from '../school-sports.js';

W.setData(data);W.prepRoads();
const deck=schoolDeckHeight(W.ground),near=(a,b)=>Math.abs(a-b)<1e-5;
for(const compact of [false,true])test('west stand cover, screen and folded tails clear the centre crossing, compact='+compact,()=>{
  const boxes=[],faces=[],noop=()=>{},centre=(x,z)=>x>=252.5&&x<257.6&&Math.abs(z+491.5)<8.99;
  makeSchoolSports({compact,ground:W.ground,lin:W.lin,walls:[],mats:{},night:[],beam:noop,cyl:noop,speck:noop,
    cv:()=>[{}, {fillRect:noop,strokeRect:noop,fillText:noop}],tx:c=>c,
    patch:()=>({geometry:{attributes:{position:{count:0}},computeBoundingSphere:noop}}),
    buf:m=>({quad:(a,b,c,d,n,uv,col,seed,shade)=>{if(centre(a[0],a[2]))faces.push({m,a,b,c,d,n,shade,col})}}),
    box:(m,x,y,z,w,h,d)=>{if(centre(x,z))boxes.push({x,y:y-deck,z,w,h,d})}},W.D);
  const middle=boxes.filter(b=>near(b.z,-491.5));
  const roof=middle.find(b=>b.w>4&&b.d>8),casework=middle.find(b=>b.d===9.42);
  // The front courses meet the booth fascias end to end. The upper
  // lip sits directly on the roof and the lower one covers its edge.
  const lips=faces.filter(f=>f.m==='white'&&f.a[0]>257.3&&f.n[0]>.99&&f.d[2]-f.a[2]>8);
  assert.equal(lips.length,2);
  for(const {a,b,d} of lips){
    const fascia=boxes.filter(t=>near(t.y,a[1]-deck)&&near(t.y+t.h,b[1]-deck)&&near(t.x+t.w/2,a[0]));
    assert.equal(fascia.length,2);
    assert.ok(fascia.some(t=>near(t.z+t.d/2,a[2])));
    assert.ok(fascia.some(t=>near(t.z-t.d/2,d[2])));
  }
  assert.ok(near(lips[1].a[1]-deck,roof.y+roof.h));
  assert.ok(lips[0].a[1]-deck<roof.y&&lips[0].b[1]-deck>roof.y);
  const screen=faces.find(f=>near(f.a[2]-f.b[2],9)&&near(f.c[1]-f.b[1],5));
  const base=screen.a[1]-deck;
  assert.ok(base>roof.y+roof.h&&base-roof.y<1);
  const offset=screen.a[0]-casework.x-casework.w/2;
  assert.ok(offset>.005&&offset<.015);
  assert.ok(screen.shade[0]>screen.shade[3]&&screen.shade[1]>screen.shade[2]);
  const ribs=faces.filter(f=>f.m==='metal'&&f.a[0]===252.5);
  assert.equal(ribs.length,14);
  for(const {a,b,c} of ribs){
    assert.ok(a[1]-deck>casework.y&&c[1]-deck<casework.y+casework.h);
    if(a[0]!==b[0]){
      assert.ok(near(b[0],casework.x-casework.w/2));
      assert.ok(ribs.some(r=>near(r.a[0],r.b[0])&&near((r.a[2]+r.b[2])/2,a[2])));
    }
  }
  assert.ok(middle.every(b=>b.y>3.21));
  assert.equal(boxes.filter(b=>near(b.x,257.225)&&b.h>1.2&&b.d>1).length,4);
  const panes=faces.filter(f=>near(f.a[0],257.252)&&near(f.a[1],deck+1.665));
  assert.equal(panes.length,4);
  const north=panes.filter(f=>f.a[2]<-491.5);
  assert.equal(north.length,2);
  for(const {a,b,c,d,shade} of north){
    assert.ok(shade[0]>shade[3]&&shade[1]>shade[2]);
    assert.ok(faces.some(f=>near(f.a[1],d[1])&&near(f.b[1],c[1])&&near(f.a[2],a[2])&&near(f.b[2],b[2])));
  }
  const doors=faces.filter(f=>near(f.a[1],deck+.045)&&near(f.d[1]-f.a[1],2.388));
  assert.equal(doors.length,2);
  for(const {a,n} of doors)assert.ok((a[2]+491.5)*n[2]<0);
  const cloth=faces.filter(f=>f.a[1]>deck+3&&f.a[0]>253.8&&f.a[0]<254&&f.a[1]<deck+3.3);
  assert.equal(cloth.length,10);
  for(let i=0;i<cloth.length;i+=2){
    const l=cloth[i],r=cloth[i+1];
    assert.equal(l.m,'white');
    assert.deepEqual(l.b,r.a);
    assert.deepEqual(l.c,r.d);
    assert.ok(l.n[0]*r.n[0]>0&&l.n[2]*r.n[2]<0);
    assert.deepEqual(l.col,r.col);
  }
  assert.ok(cloth[0].col[2]>cloth[0].col[0]&&cloth[0].a[2]>-488);
  for(const {a,b,c,d,n} of cloth){
    assert.ok(Math.abs(n[0])>.8);
    for(const [x,y,z] of [a,b,c,d]){
      assert.ok(x>253.8&&x<254&&y>deck+2.62&&y<deck+3.31);
      assert.ok(Math.abs(z+491.5)<4.34&&Math.abs(z+491.5)>.49);
    }
  }
  assert.ok(boxes.length*12+faces.length*2<850);
});
