import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {clubNorth,clubNorthPlanting,clubHall,clubHallMap,clubHallTop,clubHallBlocked} from '../club-hall.js';

W.setData(data);
W.prepRoads();
const club=W.pts(data.buildings[923][4]);
const boxes=[],walls=[],cylinders=[],panels={};
clubHall({box:(...args)=>boxes.push(args),walls,cyl:(...args)=>cylinders.push(args),
  buf:name=>panels[name]??=new W.Buf(),lin:W.lin},club);
const extent=(w,d,angle=0)=>(Math.abs(w*Math.cos(angle))+Math.abs(d*Math.sin(angle)))/2;

test('the four low projections touch the original club and clear the public road',()=>{
  assert.equal(clubHallMap.length,4);
  const edges=[];
  for(const p of clubHallMap){
    let contact=false;
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
      edges.push([x,z,X,Z]);
      for(let step=0;step<=24;step++){
        const a=x+(X-x)*step/24,b=z+(Z-z)*step/24;
        contact||=W.inside(club,a,b);
        assert.ok(W.roadGap(a,b)>4.4);
        assert.ok(!W.inside(W.pts(data.areas[43][1]),a,b));
      }
    }
    assert.ok(contact);
  }
  assert.deepEqual(edges,walls);
  for(const [x,z] of [[642,-876],[668,-886],[686,-886],[702,-843]]){
    assert.ok(clubHallMap.some(p=>W.inside(p,x,z)));
  }
});

test('two glazed projections flank the office crossing with a clear gap for the abutments',()=>{
  for(const [,x,y,z,w,h,d,,a] of boxes){
    if(z+extent(d,w,a)< -884&&y<42)
      assert.ok(x+extent(w,d,a)<676.5||x-extent(w,d,a)>683);
    assert.ok(y+h<=clubHallTop+.001);
    if(y>=48.95)assert.ok(x-extent(w,d,a)>677||z+extent(d,w,a)< -844.10);
  }
  for(const [,x,y,z,r,h] of cylinders){
    assert.ok(y+h<clubHallTop);
    assert.ok(z+r< -844.5);
    assert.ok(z+r>=-884||x+r<676.5||x-r>683);
  }
  const returns=boxes.filter(([m,x,y,z,w,h])=>m==='plain'&&y+h===clubHallTop);
  assert.equal(returns.length,4);
  assert.equal(returns.filter(([,x])=>x<650).length,2);
  assert.equal(returns.filter(([,x])=>x>720).length,2);
});

test('twelve gallery windows align with the upper deck and three paired entrances',()=>{
  const {P,nv}=panels.dquPane;
  let windows=0,entrances=0;
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=P.slice(i*3,i*3+3);
    if(x<682||z< -840.8||y<38.48||y>41)continue;
    windows++;
    if(y<38.7)entrances++;
  }
  assert.equal(windows,12);
  assert.equal(entrances,3);
  const handles=boxes.filter(([m,x,y,z])=>m==='metal'&&x>682&&z> -840.8&&y===39.25);
  assert.equal(handles.length,6);
  const doors=boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&x>682&&z> -840.8&&w>3&&y<38.48&&y+h>38.48);
  assert.equal(doors.length,3);
});

test('mature trees leave the diamond, decks and air plant clear without removing verge planting or parking',()=>{
  const points=data.items.map(([x,z,k])=>({x:x*.1,z:z*.1,k}));
  const blocked=points.filter(clubHallBlocked);
  assert.ok(blocked.some(t=>Math.hypot(t.x-640.9,t.z+870.1)<.01));
  assert.ok(blocked.some(t=>Math.hypot(t.x-666.1,t.z+891.5)<.01));
  assert.ok(!blocked.some(t=>t.k>2));
  assert.equal(clubHallBlocked({x:665.8,z:-890.4,k:2}),false);
  assert.equal(clubHallBlocked({x:672.3,z:-891.4,k:4}),false);
  for(const t of points){
    if(t.k<3&&clubHallMap.some(p=>W.inside(p,t.x,t.z)))assert.ok(clubHallBlocked(t));
  }
});

test('all upper-hall faces are finite, oriented and batched within the local budget',()=>{
  let triangles=boxes.length*12;
  for(const [,x,y,z,r,h,,n] of cylinders){
    assert.ok([x,y,z,r,h,n].every(Number.isFinite)&&r>0&&h>0);
    triangles+=4*n;
  }
  for(const [,x,y,z,w,h,d,,...angles] of boxes){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite)&&Math.min(w,h,d)>0);
  }
  for(const q of Object.values(panels)){
    q.orient();
    triangles+=q.ni/3;
    for(let i=0;i<q.ni;i+=3){
      const [a,b,c]=q.I.slice(i,i+3);
      assert.ok(Math.max(a,b,c)<q.nv);
      const delta=k=>[0,1,2].map(t=>q.P[3*k+t]-q.P[3*a+t]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c),[X,Y,Z]=q.N.slice(4*a,4*a+3);
      assert.ok((y*w-z*v)*X+(z*u-x*w)*Y+(x*v-y*u)*Z>1e-5);
    }
  }
  assert.ok(triangles<19600,'triangles '+triangles);
});

test('Yingfu Road sees two rows of five dark windows west of the office link in both profiles',()=>{
  const cells={},signs=[],materials={},compactWalls=[];
  clubNorth({box(){},lin:W.lin,mats:materials,walls:compactWalls,
    buf:name=>cells[name]??=new W.Buf(),sign:(...a)=>signs.push(a)});
  assert.ok(materials.clubNorth&&materials.clubGlass.transparent);
  const {P,nv}=cells.clubNorth;
  assert.deepEqual(P.slice(0,nv*3),panels.clubNorth.P.slice(0,panels.clubNorth.nv*3));
  assert.equal(compactWalls.length,10);
  const front=[];
  for(let i=0;i<nv*3;i+=12){
    const [x,y,z,X,,Z]=P.slice(i,i+6);
    if(x<676&&z< -888&&Z===z&&X<x)front.push(y);
  }
  assert.equal(front.filter(y=>y<36).length,5);
  assert.equal(front.filter(y=>y>36).length,5);
  assert.deepEqual(signs[0][0][1],'CLIFFORD RESORT CENTER');
  const plants=clubNorthPlanting(W.ground),palms=plants.filter(t=>t.k===1);
  assert.equal(palms.length,2);
  assert.ok(palms.every(t=>t.x>659&&t.x<664));
  assert.ok(plants.every(t=>t.z> -891&&W.roadGap(t.x,t.z)>3));
  assert.ok(plants.some(t=>t.y>32.4));
});
