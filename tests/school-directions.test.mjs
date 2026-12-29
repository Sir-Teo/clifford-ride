import test from 'node:test';
import assert from 'node:assert/strict';
import {directions} from '../school-directions.js';
import {entrances,doorstep,doorFor,foyerDoors,foyers,entering,names} from '../school-entries.js';
import {frontX,frontZ,steps,studioDoors} from '../international-plan.js';
import {campusPose} from '../international-axis.js';

function checkDoor(room,d){
  const body=doorstep(d,1.98);
  for(const zh of [false,true]){
    const name=names(d.id)[zh?1:0];
    assert.equal(directions(room,body,zh),(zh?'前方':'Ahead')+' · '+name+(zh?' · 2 米':' · 2 m'));
    const close=doorstep(d,.48);
    assert.equal(directions(room,close,zh),(zh?'向前进入':'Walk in')+' · '+name);
    assert.equal(entering(room?.doors||entrances,{...close,dx:Math.sin(close.h),dz:-Math.cos(close.h)}),d);
  }
}

test('both language prompts lead to all 15 real lobby rooms and entrances on five levels',()=>{
  for(const d of entrances){
    checkDoor(null,d);
    if(foyers[d.id]){
      const room={id:d.id,doors:foyerDoors(d.id)};
      for(const leaf of room.doors)checkDoor(room,leaf);
    }
  }
});

test('Facing the courtyard picks the opening ahead, turning east picks the garden',()=>{
  const p={x:307.65,z:-97.3,h:Math.PI};
  assert.equal(directions(null,p,false),'Ahead · '+names('atrium')[0]+' · 2 m');
  assert.equal(directions(null,{...p,h:Math.PI/2},true),'前方 · '+names('garden')[1]+' · 2 米');
  assert.equal(directions(null,{x:308.8,z:-69,h:Math.PI}),undefined);
});

test('Secondary directions distinguish the gallery from the opposite CA classroom',()=>{
  const room={id:'high',doors:foyerDoors('high').filter(d=>d.id==='ca')};
  const body=Object.freeze({x:0,z:-6.91,h:Math.PI/2});
  assert.equal(directions(room,body,false),'Ahead · CA high school classroom · 2 m');
  assert.equal(directions(room,{...body,h:-Math.PI/2},true),'前方 · 科创长廊');
  assert.equal(directions(room,{...body,h:0},false),'Gallery left · CA right');
  assert.equal(directions(room,{...body,h:0,x:-1.62},false),'Left · Science gallery');
  assert.equal(directions(room,{...body,h:2*Math.PI,x:1.62},true),'右侧 · 中美班教室');
  assert.equal(directions(room,{...body,x:-1.62},false),'Ahead · CA high school classroom · 4 m');
  const gallery={id:'high',studies:true,doors:foyerDoors('high').slice(0,4)};
  assert.equal(directions(gallery,{...body,x:-6.32,h:0},false),'Ahead · Secondary classroom · 4 m');
  assert.equal(directions(gallery,{...body,x:-18.82,h:0},true),'前方 · 运动会餐厅 · 4 米');
  assert.equal(directions(gallery,{...body,x:-13},false),'Ahead · Stairs and CA classroom');
});

test('studio entrances face the rotating walker on the gallery side of the doors',()=>{
  for(const local of studioDoors){
    const door=doorFor(local.id),p=campusPose(local);
    assert.ok(Math.hypot(door.x-p.x,door.z-p.z)<1e-6);
    assert.ok(Math.cos(door.h-p.h)>.99999);
    const approach=doorstep(door,1.44);
    assert.match(directions(null,approach,false),/^Ahead/);
    assert.match(directions(null,{...approach,h:approach.h+Math.PI},true),/^回头/);
  }
});

test('a wall, side of the theatre stair, stairs upstairs and unrelated interiors hide prompts',()=>{
  const sports=doorFor('sports'),at=doorstep(sports);
  assert.equal(directions(null,doorstep(sports,-.1)),undefined);
  assert.equal(directions(null,{...at,z:at.z+3}),undefined);
  assert.equal(directions(null,{...at,x:at.x-20}),undefined);
  const theatre=doorstep(doorFor('theatre'));
  assert.equal(directions(null,{...theatre,z:theatre.z+1.1}),undefined);
  const art=doorstep(doorFor('art'));
  assert.match(directions(null,{...art,storey:1}),/Maker/);
  assert.match(directions(null,{...art,storey:3}),/Fringe Festival/);
  for(const flags of [{storey:0},{upstairs:true},{tunnel:true}])
    assert.equal(directions(null,{...art,...flags}),undefined);
  assert.equal(directions(null,campusPose({x:frontX+1,z:frontZ+steps.end,h:Math.PI})),undefined);
  assert.equal(directions(null,{x:doorFor('drama').x,z:-326.99,h:Math.PI}),undefined);
  assert.equal(directions({id:'ca',doors:[]},at),undefined);
  assert.equal(directions(null,{}),undefined);
});
