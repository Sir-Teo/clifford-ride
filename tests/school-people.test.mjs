import * as T from '../lib/three.module.min.js';
import {makeLife} from '../life.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {campusWalkers,positionOnPath} from '../campus-life.js';
import {academyLift} from '../academy-site.js';
import {createDeck} from '../campus-deck.js';

W.setData(data);
W.prepRoads();

test('plaza visitors and sports groups keep both passing sides on their own floor',()=>{
  const deck=createDeck(W);
  const groups=campusWalkers(W.ground,x=>x).filter(o=>o.path.day);
  assert.equal(groups.filter(o=>o.chat).length,8);
  assert.equal(groups.filter(o=>o.path.speed).length,5);
  for(const {path:p,deck:y} of groups){
    for(let t=0;t<(p.speed?2*p.half/p.speed:1);t+=.08){
      const {x,z,h}=p.speed?positionOnPath(p,t,{}):p;
      for(const d of p.speed?[-p.dodge,0,p.dodge]:[0]){
        const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
        if(p.deck){
          assert.ok(deck.safe(X,Z));
          assert.equal(deck.height(X,Z),y);
        }else assert.equal(academyLift(X,Z,W.ground),p.area==='reception' ? .116 : .045);
      }
    }
  }
});

test('low survey retains the shelter group through a transition to walking',()=>{
  for(const compact of [false,true]){
    const camera=new T.PerspectiveCamera(),S=new T.Scene();
    const life=makeLife({S,camera,compact,touch:compact,veh:[],surf:W.ground,
      W:{roads:[],at:W.at,ground:W.ground,D:{academy:true}},
      scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
    life.people.length=0;
    const group=life.campus.filter(o=>o.path.day&&o.path.deck);
    const count=()=>group.filter(o=>o.visible).length;
    camera.position.set(353,group[0].deck+2,-476);
    const preview=(night=false)=>life.update(0,0,0,false,99,null,night,0,true);
    preview();
    assert.equal(count(),3);
    const before=group.map(o=>[o.x,o.z,o.ground]);
    life.update(0,353,-476,true,99,null);
    assert.deepEqual(group.map(o=>[o.x,o.z,o.ground]),before);
    assert.equal(count(),3);
    preview(true);
    assert.equal(count(),0);
    preview();
    assert.equal(count(),3);
    camera.position.set(0,10,0);
    preview();
    assert.equal(count(),0);
  }
});

test('opposing International visitors leave the doors and drain clear, even when passing',()=>{
  const visitors=campusWalkers(W.ground,x=>x).filter(o=>o.path.eastWest&&!o.path.evening);
  assert.equal(visitors.length,2);
  const [a,b]=visitors.map(o=>o.path);
  assert.ok(a.day&&b.day);
  for(let t=0;t<2*a.half/a.speed;t+=.05){
    const u=positionOnPath(a,t,{}),v=positionOnPath(b,t,{});
    assert.ok(Math.hypot(u.x-v.x,u.z-v.z)>a.dodge+b.dodge+.8);
    for(const {x,z} of [u,v]){
      assert.ok(x+a.dodge<302.5&&x-a.dodge>281);
      assert.ok(z-a.dodge> -320&&z+a.dodge< -309);
    }
  }
});

test('reception visitors face the volunteers across both tables with the central path open',()=>{
  const group=campusWalkers(W.ground,x=>x).filter(o=>o.path.area==='reception');
  assert.equal(group.length,4);
  for(const s of [-1,1]){
    const pair=group.filter(o=>(o.path.x-307.65)*s>0);
    assert.equal(pair.length,2);
    for(const {path:p,chat} of pair){
      const u=(p.x-307.65)*s;
      assert.ok(chat&&p.day&&!p.speed&&u>1.48&&u<3.16);
      assert.ok(Math.abs(u-2.404)>.64&&Math.abs(p.z+183.05)<1.3);
      assert.ok((2.404-u)*s*Math.sin(p.h)>.6);
    }
  }
});

test('the lesson sits on the modelled chairs, faces the front and runs by day and for evening study',()=>{
  const group=campusWalkers(W.ground,x=>x).filter(o=>o.path.area==='lesson'),[teacher,...pupils]=group;
  assert.equal(teacher.path.cast,'teacher');
  assert.equal(pupils.length,3);
  // Back into the room's own frame: it stands a quarter turn round.
  const local=p=>[p.z+120.3,309.11-p.x];
  const [tx,tz]=local(teacher.path);
  for(const {path:p} of pupils){
    const [x,z]=local(p);
    assert.ok(z>7.281+.475&&z<7.281+.7,'behind the table');
    assert.ok(Math.cos(p.h+Math.PI/2)<-.97,'towards the board');
    assert.ok(Math.hypot(x-tx,z-tz)>2);
    assert.equal(p.seat,.386);
  }
  for(const {path:p} of group){assert.ok(!p.day&&!p.evening);assert.ok(Math.abs(p.height-W.ground(307.65,-132.36)-.464)<1e-9)}
});
