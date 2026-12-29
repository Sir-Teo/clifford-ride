import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {waterClubModel,waterClub,compactClubClock,compactClubLobby,waterClubMap,waterClubLift,atWaterClub} from '../water-club.js';
import {bridgePlans} from '../wonderland-bridges.js';
import {shoppingCentre} from '../architecture.js';

W.setData(data);
W.prepRoads();
const {ground,roadGap,inside}=W;
const d=waterClubModel(data),p=W.pts(d.waterClub[4]);
const panels={},boxes=[],fans=[],signs=[],walls=[],mats={};
const {lo,top,floors}=waterClub({ground,buf:k=>panels[k]??=new W.Buf(),lin:W.lin,
  box:(...args)=>boxes.push(args),cyl:(...args)=>fans.push(args),sign:(...args)=>signs.push(args),walls,mats},p);
const centre=([a,,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2];

test('the club is a guarded replacement, preserving original data and roof marking',()=>{
  assert.equal(W.D.waterClub,W.D.buildings[923]);
  assert.equal(d.waterClub,data.buildings[923]);
  assert.equal(d.buildings,data.buildings);
  assert.equal(d.sport,data.sport);
  assert.equal(waterClubModel(d),d);
  assert.deepEqual(waterClubMap.decks,[W.pts(data.areas[43][1])]);
  const copy=structuredClone(data.buildings[923]);
  copy[4][2]++;
  const buildings=data.buildings.slice();
  buildings[923]=copy;
  for(const raw of [{...data,buildings},{...data,areas:[]},{...data,sport:[]}]){
    assert.equal(waterClubModel(raw),raw);
  }
});

test('four roof courts have doubles lines, three-foot net centres and screened edges',()=>{
  const mesh=panels.clubMesh;
  assert.ok(mesh&&mats.clubMesh?.alphaTest>0);
  assert.equal(waterClubMap.courts.length,4);
  assert.ok(walls.length>0);
  for(const [x,z,X,Z] of walls){
    assert.ok(!inside(waterClubMap.decks[0],(x+X)/2,(z+Z)/2));
    assert.ok(roadGap(x,z)>0&&roadGap(X,Z)>0);
  }
  const [apron]=waterClubMap.decks;
  for(const court of waterClubMap.courts){
    const [x,z]=centre(court);
    for(const v of court)assert.ok(inside(apron,...v)&&inside(p,...v));
    assert.ok(Math.abs(court[1][1]-court[0][1]-23.77)<.001);
    assert.ok(Math.abs(court[2][0]-court[1][0]-10.97)<.001);
    let low=Infinity,high=-Infinity,posts=0;
    for(let i=0;i<mesh.nv*3;i+=3){
      const [u,y,v]=mesh.P.subarray(i,i+3);
      assert.ok(y>48&&y<=top&&inside(p,u,v));
      if(Math.abs(x-u)<.001&&Math.abs(z-v)<.001){
        high=Math.max(high,y);low=Math.min(low,y);
      }
    }
    for(const [,u,y,v,,h] of boxes){
      if(Math.abs(Math.abs(u-x)-6.387)<.001&&Math.abs(z-v)<.001&&y>48&&h>1)posts++;
    }
    assert.equal(posts,2);
    assert.ok(Math.abs(high-low-.914)<.001);
    assert.ok(court.every(([u,v])=>waterClubLift(u,v,ground)===0));
  }
});

test('both wings and the swept forecourt clear the landing, road network and water slide',()=>{
  const tops=data.buildings.map(([st,,,name,ring])=>({st,name,p:W.pts(ring)}));
  tops[925].top=30.079342+shoppingCentre.height;
  const east=bridgePlans(tops,ground).find(t=>t.east);
  const [X,Z]=east.point(east.length,0);
  assert.ok(Math.abs(X-635.35)<.01&&Z===-832);
  assert.equal(floors,5);
  assert.ok(top>57&&top<59&&lo<=ground(655,-721));
  assert.ok(signs.some(([label])=>[].concat(label).join('').includes('祈福水上世界')));
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok([x,y,z,w,h,d,a].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=top+.001);
    const dx=(Math.abs(w*Math.cos(a))+Math.abs(d*Math.sin(a)))/2;
    const dz=(Math.abs(w*Math.sin(a))+Math.abs(d*Math.cos(a)))/2;
    if(x-dx<X&&Math.abs(z-Z)<2.39+dz)assert.ok(y+h<east.y-.35||y>east.roof+.36);
    assert.ok(Math.abs(x-708.3)>5+dx||Math.abs(z+792.6)>5+dz);
  }
  const patio=panels.pave;
  for(let i=0;i<patio.nv*3;i+=3){
    const [x,y,z]=patio.P.subarray(i,i+3);
    assert.ok(roadGap(x,z)>4);
    assert.ok(Math.abs(y-ground(x,z)-waterClubLift(x,z,ground))<.001);
  }
  assert.ok(!atWaterClub({x:X,z:Z})&&!atWaterClub({x:619,z:-744}));
});

test('surfaces have finite normals and valid winding within the club geometry budget',()=>{
  let triangles=boxes.length*12+fans.reduce((s,b)=>s+4*b[7],0);
  for(const b of Object.values(panels)){
    b.orient();
    triangles+=b.ni/3;
    for(let i=0;i<b.ni;i+=3){
      const [k,l,r]=b.I.subarray(i,i+3);
      const d=t=>[0,1,2].map(j=>b.P[t*3+j]-b.P[k*3+j]);
      const [x,y,z]=d(l),[u,v,w]=d(r),[nx,ny,nz]=b.N.subarray(k*4,k*4+3);
      assert.ok((y*w-z*v)*nx+(z*u-x*w)*ny+(x*v-y*u)*nz>1e-5);
    }
  }
  assert.ok(triangles<51000,'triangles '+triangles);
});

test('clock and curved forecourt are paved from the doors to the edge of the lane',()=>{
  for(const [x,z] of [[622.3,-808.7],[628,-809],[634,-808.7],[623,-739.4],[628.2,-736.7],[637.2,-742.2]]){
    assert.ok(atWaterClub({x,z,k:0})&&atWaterClub({x,z,k:2}));
    assert.ok(waterClubLift(x,z)>.05);
  }
  for(const z of [-814,-808.7,-744,-739.4,-731]){
    assert.equal(waterClubLift(619,z),0);
    assert.ok(!atWaterClub({x:619,z,k:0}));
  }
});

test('the inset roof rails flank the clock outside the higher court fence',()=>{
  const mesh=panels.clubMesh,rails=[];
  for(let i=0;i<mesh.nv;i+=4){
    const [x,y,z,X,,Z,,top]=mesh.P.subarray(i*3,i*3+8);
    if(x>=636)continue;
    assert.ok(x>635.4&&X>635.4&&X<636);
    assert.ok(Math.abs(y-49.826)<.001&&top-y>1&&top-y<1.1);
    assert.ok(Math.min(Math.abs(z+808.7),Math.abs(Z+808.7))>4.9);
    assert.ok(boxes.some(([mat,,,u,w,h,,col])=>mat==='metal'&&col==='#384748'&&h===.062&&
      Math.abs((z+Z)/2-u)<.001&&w>Math.abs(z-Z)));
    rails.push((z+Z)/2);
  }
  assert.equal(rails.length,2);
  assert.ok(Math.abs(rails[0]+rails[1]+2*808.7)<.001);
  const braces=boxes.filter(([mat,,,,,,,col,,,angle])=>mat==='metal'&&col==='#384748'&&angle);
  assert.equal(braces.filter(b=>b[10]>0).length,8);
  assert.equal(braces.filter(b=>b[10]<0).length,8);
});

test('compact mode keeps the clock, plaque, roof guards and threshold within 5,000 triangles',()=>{
  const cells={},materials={},signs=[],walls=[],boxes=[];
  const env={ground,lin:W.lin,mats:materials,walls,
    buf:key=>cells[key]??=new W.Buf(),box:(...args)=>boxes.push(args),sign:(...args)=>signs.push(args)};
  const moved=structuredClone(p);
  moved[6][0]-=.1;
  compactClubClock(env,moved);
  compactClubClock(env,p.slice().reverse());
  assert.deepEqual([Object.keys(cells).length,boxes.length,walls.length,signs.length],[0,0,0,0]);
  compactClubClock(env,p);
  assert.equal(signs.length,4);
  assert.ok(signs.some(([text])=>text==='35'));
  assert.deepEqual(Object.keys(materials).sort(),['clubMesh','clubWest']);
  assert.equal(walls.length,3);
  assert.equal(cells.clubMesh.nv,8);
  const panes=cells.clubWest;
  assert.equal(panes.nv,19*4*4);
  for(let i=2;i<panes.nv*3;i+=3){
    const z=panes.P[i];
    assert.ok(Math.abs(z+832)>2.7&&Math.abs(z+808.7)>5.4);
  }
  const triangles=boxes.length*12+Object.values(cells).reduce((sum,b)=>sum+b.ni/3,0);
  assert.ok(triangles<5000,'triangles '+triangles);
  const landing=cells.plain.P.subarray(0,cells.plain.nv*3);
  assert.ok(landing.some((x,i)=>i%3===0&&Math.abs(x-621.95)<.001));
});

test('compact south lobby shares the four curved bays and driveway with full, without new barriers',()=>{
  const cells={},boxes=[],signs=[],walls=[];
  const env={ground,lin:W.lin,walls,
    buf:key=>cells[key]??=new W.Buf(),box:(...args)=>boxes.push(args),sign:(...args)=>signs.push(args)};
  const moved=structuredClone(p);
  moved[7][0]+=.1;
  assert.equal(compactClubLobby(env,moved),false);
  assert.deepEqual(Object.keys(cells),[]);
  assert.equal(compactClubLobby(env,p),true);
  assert.equal(signs.length,2);
  assert.equal(walls.length,0);
  assert.equal(cells.lobbyGlass.nv,4*4);
  const apron=cells.pave;
  assert.equal(apron.nv,24*12*4);
  assert.deepEqual(apron.P.subarray(0,3*apron.nv),panels.pave.P.subarray(0,3*apron.nv));
  // Sample each outer course against the same lift used by the bicycle.
  let outer=0;
  for(let i=0;i<cells.plain.nv;i++){
    const [x,y,z]=cells.plain.P.subarray(3*i,3*i+3);
    if(x<624&&z>=-744&&z<=-734&&Math.abs(y-ground(x,z)-.085)<.002)outer++;
  }
  assert.ok(outer>10,outer);
  const triangles=boxes.length*12+Object.values(cells).reduce((sum,b)=>sum+b.ni/3,0);
  assert.ok(triangles<5000,'triangles '+triangles);
});
