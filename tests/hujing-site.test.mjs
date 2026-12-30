import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {hujingPoint,hujingRoads,hujingNorth,hujingModel} from '../hujing-site.js';
import {hujingCourts,hujingGreens,courtHeight} from '../hujing-courts.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {hujingLook,hujingSpeed,hujingTrip,hujingView} from '../hujing-ride.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {hujing}=W.D,{sites}=hujing;
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

test('the Lake View overlay replaces only the known terraces and keeps all raw seeds in place',()=>{
  assert.equal(hujingModel(W.D,W.ground),W.D);
  const before=sceneBuildings({...W.D,equ:null,aqu:null,bqu:null,cqu:null,hujing:null}),after=hujing.buildings;
  assert.equal(after.length,before.length-986+366+9);
  assert.deepEqual(hujing.removed,new Set(data.buildings.slice(1913,2899)));
  let cursor=0;
  for(const b of before)if(!hujing.removed.has(b))assert.equal(after[cursor++],b);
  for(const s of [...sites,...hujingNorth])
    assert.deepEqual(after[cursor++][4],s.p.flat().map(n=>10*n));
  for(const [key,i,j] of [['buildings',1913,4],['buildings',2898,4],['roads',667,5],
    ['roads',650,1],['yards',947,0]]){
    const record=structuredClone(data[key][i]);
    if(Array.isArray(record[j]))record[j][1]+=1;
    else record[j]+=1;
    const changed={...data,[key]:data[key].with(i,record)};
    assert.equal(hujingModel(changed,W.ground),changed);
  }
});

test('both faces of 85 terrace pairs follow their streets and meet at shared party walls',()=>{
  assert.equal(sites.length,366);
  assert.equal(sites.filter(s=>s.first).length,170);
  assert.deepEqual(['S','M','L'].map(type=>sites.filter(s=>s.type===type).length),[146,116,104]);
  for(const s of sites){
    const road=W.roads[s.road];
    assert.equal(s.road,hujingRoads[s.n-(s.side<0?1:0)]);
    for(const u of [-s.width/2,0,s.width/2]){
      const p=hujingPoint(s,u,s.kerb(u));
      const d=Math.min(...road.p.slice(1).map((q,j)=>seg(...p,road.p[j],q)[0]));
      close(d,road.w/2,.003);
      assert.ok(s.kerb(u)>11);
    }
    const opposite=sites.find(q=>q.side!==s.side&&q.x===s.x&&q.n===s.n);
    close(s.side*(s.z-opposite.z),3.5);
    if(!s.last){
      const t=sites[s.index+1];
      assert.equal(t.westBase,s.base);
      assert.equal(t.base,s.eastBase);
      for(const v of [0,4.05,8.22]){
        const [x,z]=hujingPoint(s,s.width/2,v),[X,Z]=hujingPoint(t,-t.width/2,v);
        close(x,X);close(z,Z);
      }
    }
    for(const [x,z] of s.p){
      assert.ok(s.foundation<W.ground(x,z)&&W.ground(x,z)<s.base);
      assert.ok(W.roadGap(x,z)>2.3);
    }
  }
  // Four narrow stairs opposite two medium ones where the layout changes.
  const east=n=>{
    const face=sites.filter(s=>s.road===650&&s.n===n);
    return face.length-face.findLastIndex(s=>s.first);
  };
  assert.deepEqual([east(7),east(8)],[2,4]);
});

test('five groves, two paved courts and the nine northern roofs clear the apartment rows',()=>{
  assert.equal(hujingGreens.length,5);
  assert.equal(hujingNorth.length,9);
  assert.deepEqual(hujingCourts.map(c=>c.n),[11,19]);
  const plots=[...hujingCourts,...hujingNorth.map(s=>({...s,w:10.2,d:8.7})),
    ...hujingGreens.map(([x,z])=>({x,z,w:22,d:17}))];
  for(const {x,z,w,d} of plots){
    for(const s of sites){
      const dx=Math.abs(x-s.x)-w/2-s.width/2;
      const dz=Math.abs(z-s.z-4.11*s.side)-d/2-4.11-Math.abs(s.slope)*s.width/2;
      assert.ok(dx>0||dz>0,'overlap at '+[x,z]+' with row '+s.n);
    }
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(W.roadGap(x+u,z+v)>1.6);
  }
  for(const c of hujingCourts){
    assert.equal(courtHeight(c.x,c.z),.14);
    assert.equal(courtHeight(c.x,c.z+c.d),0);
  }
});

test('ride out on 12th Street and back along 18th, looking ahead into the junctions',()=>{
  const trip=hujingTrip(W.roads);
  assert.deepEqual([...new Set(trip.segments.map(s=>s.r.i))],[667,622,650]);
  assert.equal(trip.turns.length,2);
  close(trip.length,630.5,.01);
  for(const t of trip.turns)
    assert.equal(Math.abs(hujingView(t.position,trip.length-t.position).pan),0);
  for(let d=0;d<trip.length-.25;d+=.25){
    const a=trip.point(d),b=trip.point(d+.25);
    const p=hujingView(d,trip.length-d),q=hujingView(d+.25,trip.length-d-.25);
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<=.25001);
    assert.ok(Math.abs(p.pan-q.pan)*4*hujingSpeed<.22);
    assert.ok(Math.abs(p.tilt-q.tilt)*4*hujingSpeed<.14);
    assert.ok(Math.abs(W.ground(...a)-W.ground(...b))<.028);
  }
});

test('the five slots line up with the western photograph at 800 by 600',()=>{
  const {x,z,d,p,yaw,focus,fov,condenserRadius}=hujingLook('#hujingwest');
  const y=W.ground(x,z)+focus,cam=new PerspectiveCamera(fov,4/3,.1,1500);
  cam.position.set(x+Math.sin(yaw)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(yaw)*Math.cos(p)*d);
  cam.lookAt(x,y,z);
  cam.updateMatrixWorld();
  const marks=[[124,404],[278,403],[433,404],[582,402],[727,400]];
  for(const [j,[u,v]] of marks.entries()){
    const s=sites.find(s=>s.n===j+8&&s.side===1);
    const [X,Z]=hujingPoint(s,-s.width/2,-1.75);
    // Both stacks sit less than eight metres from the centre of the gap.
    assert.ok(Math.hypot(X-x,Z-z)+8<condenserRadius);
    const q=new Vector3(X,s.base+12.7,Z).project(cam);
    assert.ok(Math.hypot((1+q.x)*400-u,(1-q.y)*300-v)<9,[s.n,q.x,q.y]);
  }
});

test('compact Lake View keeps the same two paved courts and ten seats within a small mesh budget',async()=>{
  const {hujingCourtDetails}=await import('../hujing-courts.js');
  const render=compact=>{
    const walls=[],mesh=new W.Buf();
    let triangles=0;
    const plants=hujingCourtDetails({...W,walls,box(){triangles+=12},buf:()=>mesh},compact);
    return {walls,plants,triangles:triangles+mesh.ni/3,mesh};
  };
  const full=render(false),small=render(true);
  assert.equal(small.walls.length,10);
  assert.deepEqual(small.walls,full.walls);
  assert.ok(small.triangles<1500&&small.triangles<full.triangles/2);
  assert.equal(small.plants.length,65);
  for(const t of small.plants){
    assert.ok(Number.isFinite(t.azimuth)&&Array.isArray(t.c));
    assert.ok(t.k===2||Number.isFinite(t.stretch));
    assert.ok(full.plants.some(p=>p.x===t.x&&p.z===t.z&&p.k===t.k));
  }
  const {P,nv}=small.mesh;
  for(const {x,z,w,d} of hujingCourts)for(const a of [-1,1])for(const b of [-1,1]){
    const u=x+a*w/2,v=z+b*d/2,y=W.ground(u,v)+.14;
    let found=false;
    for(let i=0;i<nv*3;i+=3)if(Math.hypot(P[i]-u,P[i+1]-y,P[i+2]-v)<.001)found=true;
    assert.ok(found);
  }
});

test('each court has one continuous pale rim and a darker unmarked field at walking height',async()=>{
  const {hujingCourtDetails}=await import('../hujing-courts.js');
  for(const compact of [true,false]){
    const tones=[new Set(),new Set()],rims=[0,0];
    const mesh={quad(a,b,c,d,n,uv,color){
      if(!n[1])return;
      const index=a[2]<600?0:1,{x,z,w,d:depth}=hujingCourts[index];
      const corners=[a,b,c,d];
      for(const [X,Y,Z] of corners)close(Y,W.ground(X,Z)+.14);
      const rim=corners.some(([X,,Z])=>Math.abs(X-x)>w/2-.001||Math.abs(Z-z)>depth/2-.001);
      if(rim){
        assert.deepEqual(color,W.lin('#e2decc'));
        rims[index]++;
      }else tones[index].add(color[0]);
    }};
    hujingCourtDetails({...W,walls:[],box(){},buf:()=>mesh},compact);
    assert.ok(tones.every(t=>t.size>=3));
    assert.ok(Math.min(...tones[0])>Math.max(...tones[1]));
    assert.deepEqual(rims,compact?[28,28]:[52,52]);
  }
});
