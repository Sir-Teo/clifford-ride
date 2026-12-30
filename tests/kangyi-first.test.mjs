import assert from 'node:assert/strict';
import test from 'node:test';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {kangyiFirst} from '../kangyi-first.js';
import {gateRing,gateRoof,gatePlan,entry,north,south,east,west} from '../kangyi-first-plan.js';
import {ridePoint} from '../explore-position.js';
import {mapFootprints} from '../ride-charts.js';
import {restoreMap} from '../map-snapshot.js';
import {seg,blocksTravelLane,roadIndex} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const {D,ground,roads}=W,cells={},boxes=[],posts=[];
const district=W.pts(D.zones[7][3]),estate=W.pts(D.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),x+','+z);
const env={...W,tops:[],walls:[],ball:(_,x,y,z,r)=>inside(x+r,z+r),box:(...v)=>boxes.push(v),cyl:(...v)=>posts.push(v),
  buf:m=>cells[m]??=new W.Buf()};
kangyiFirst(env);
const clearance=(x,z)=>Math.min(...env.walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]));
const {roadH}=roadIndex(roads);
const bays=raw.bays.filter(([x,z,s])=>!blocksTravelLane(x/10,z/10,roadH,s/100));
const shut=W.kerbCuts(bays);

test('The small louvred roof fits only the vacant plot beside the three southern walk-ups',()=>{
  assert.ok(D.kangyiFirst);
  const plan=gatePlan(raw);
  assert.ok(plan.kangyiFirst);
  assert.equal(plan.items.length,raw.items.length);
  assert.equal(plan.buildings,raw.buildings);
  assert.equal(gatePlan(plan),plan);
  const moved=plan.items.filter((q,i)=>q!==raw.items[i]);
  assert.equal(moved.length,8);
  for(const [x,z] of moved)inside(x/10,z/10);
  const ring=gateRing.flat().map(x=>Math.round(x*10));
  for(const d of [{...raw,estate:[]},{...raw,zones:[]},{...raw,items:[]},
    {...raw,buildings:[...raw.buildings,[1,4,1,'',ring]]},
    {...raw,roads:raw.roads.with(494,raw.roads[493])},{...raw,roads:raw.roads.with(498,raw.roads[492])}]){
    assert.equal(gatePlan(d),d);
  }
  assert.deepEqual(env.tops,[gateRoof(ground)]);
  assert.equal(env.tops[0].name,'');
  for(const [x,z] of gateRing){
    assert.ok(ground(x,z)>env.tops[0].lo&&ground(x,z)+8<env.tops[0].top);
    assert.ok(W.roadGap(x,z)>4);
  }
  for(const [x,z,k] of D.items)if(k<=2&&x/10>west-1&&x/10<east+1)
    assert.ok(z/10<north-.7||z/10>south+.7);
});

test('Mapped selection is unique, has no fabricated label or pin and lands on the internal drive',()=>{
  const x=(west+east)/2,z=(north+south)/2;
  const ids=map.footprints.flatMap((p,i)=>W.inside(p,x,z)?[i]:[]);
  assert.equal(ids.length,1);
  const i=ids[0];
  assert.deepEqual(map.footprints[i],gateRing);
  assert.deepEqual(mapFootprints(W)[i],gateRing);
  assert.equal(map.D.floorsByRoof[i],4);
  assert.ok(!map.D.buildings.some(b=>b[4]===i));
  assert.ok(!map.pins.some(q=>W.inside(gateRing,q.x,q.z)));
  const restored=restoreMap(map);
  for(const roadSet of [roads,restored.mapRoads]){
    const arrival=ridePoint(roadSet,x,z);
    assert.equal(arrival.r.i,498);
    inside(arrival.x,arrival.z);
    assert.ok(clearance(arrival.x,arrival.z)>2);
    assert.equal(ridePoint(roadSet,entry,north).r.i,494);
  }
});

test('Cabinet, gate piers, hedge, coping, grille stacks and shadow geometry remain within both boundaries',()=>{
  assert.deepEqual(Object.keys(cells).sort(),['metal','pave','plain','tile']);
  assert.equal(cells.plain.nv,28*9*4); // Nine exposed faces per southern fence pier.
  // The continuation beside 950–952 shares the grille batch.
  const gateMetal=Array.from(cells.metal.P.subarray(0,cells.metal.nv*3)).filter((x,i)=>i%3===0&&x<-433.39);
  assert.ok(gateMetal.length>4300&&gateMetal.length<5200);
  assert.equal(cells.tile.nv,16);
  assert.equal(posts.filter(([,x])=>x<-433.39).length,6);
  assert.ok(boxes.filter(([,x])=>x<=-433.39).length<720);
  for(const {P,nv,I,ni} of Object.values(cells)){
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++){
      inside(P[i*3],P[i*3+2]);
      assert.ok(Number.isFinite(P[i*3+1]));
    }
  }
  for(const [,x,y,z,w,h,d,,yaw=0] of boxes){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const a of [-.5,.5])for(const b of [-.5,.5])
      inside(x+a*w*Math.cos(yaw)+b*d*Math.sin(yaw),z-a*w*Math.sin(yaw)+b*d*Math.cos(yaw));
  }
  for(const [,x,,z,r] of posts)for(const t of [-1,1])inside(x+t*r,z+t*r);
});

test('Both directions through the open posts and the north landing clear all wall and tree contacts',()=>{
  const clear=(x,z)=>{
    inside(x,z);
    assert.ok(clearance(x,z)>.66,x+','+z);
    for(const [u,v,k] of trunks)assert.ok(Math.hypot(x-u/10,z-v/10)>(k===4?2.7:.85));
  };
  const trunks=D.items.filter(([x,z,k])=>k!==2&&x< -4370&&x> -4608&&z>=8060&&z<8420);
  for(let z=809;z<840.9;z+=.25){
    const x=-456.3+4.4*(z-90.2)/759.6;
    for(const lateral of [-1.68,-.65,.65,1.68])clear(x+lateral,z);
  }
  for(let z=812;z<north-.7;z+=.2)for(const x of [entry-.5,entry,entry+.5])clear(x,z);
  for(const x of [entry-.88,entry,entry+.88])assert.ok(shut(x,814.23,roads[494],0));
  for(const x of [entry-1.94,entry+1.94])assert.ok(!shut(x,814.23,roads[494],0));
});

test('Both relocated east inlets on 康怡三街 clear the new and existing approaches',()=>{
  const raised=[];
  for(const i of [489,490,494,498]){
    const r=roads[i];
    W.streetDrains(r,shut,(_,point,d,side)=>{
      if(i===490&&side>0&&d>220)raised.push(d);
      for(const u of [-.45,0,.45]){
        const [x,,z]=point(u,.3);
        assert.ok(!shut(x,z,r,0));
        if(i===494&&side>0)assert.ok(Math.abs(x-entry)>1.6);
      }
    });
  }
  assert.deepEqual(raised,[226.5,265.5]);
});

test('The cabinet rods sit on the lid and the five south vents clear the panel above its vertical seam',()=>{
  const x=-457.21,z=835.11,g=ground(x,z);
  const rods=boxes.filter(([m,X,y,Z])=>m==='metal'&&Math.abs(X-x)<1.12&&Math.abs(Z-z)<.97&&y>=g+2.86);
  assert.equal(rods.length,2);
  for(const [,,y,,w,h,d] of rods){
    assert.ok(y<=g+2.869&&y+h>g+4.9&&w<.04&&d<.04);
  }
  const {P,nv}=cells.metal;
  const verts=[];
  for(let i=0;i<nv*3;i+=3)if(Math.abs(P[i]-x)<1&&P[i+2]>z+.897&&P[i+2]<z+.92)
    verts.push([P[i]-x,P[i+1]-g,P[i+2]-z]);
  assert.equal(verts.length,24);
  const seam=verts.filter(([u])=>u>0&&u<.4);
  assert.equal(seam.length,4);
  const top=Math.max(...seam.map(p=>p[1]));
  for(const [u,y] of verts)if(Math.abs(u)>.9)assert.ok(y>top&&y<2.71);
});
