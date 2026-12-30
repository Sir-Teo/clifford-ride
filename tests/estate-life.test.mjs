import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWalkers} from '../estate-life.js';
import {trackStop} from '../fuyi-track-stop.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';
import * as T from '../lib/three.module.min.js';
import {makeLife} from '../life.js';
import {positionOnPath} from '../campus-life.js';

W.setData(data);
W.prepRoads();
const colour=c=>c;

test('only populated sites receive their own groups',()=>{
  assert.deepEqual(estateWalkers({},colour),[]);
  for(const [flag,area,n] of [['clubKerb','canal',3],['fuyiSchool','stop',3],['estatesSchool','track',6]]){
    const group=estateWalkers({[flag]:true},colour);
    assert.equal(group.length,n);
    assert.ok(group.every(o=>o.path.area===area&&!o.visible));
  }
});

test('the two neighbours and the third passenger keep boarding gaps and the footpath clear',()=>{
  const posts=[],index=roadIndex(W.roads).roadH;
  trackStop({...W,solid:(...p)=>posts.push(p),sign(){},box(){},buf:()=>({quad(){}})});
  const stop=estateWalkers(W.D,colour).filter(o=>o.path.area==='stop');
  assert.equal(stop.length,3);
  for(const {path:p} of stop){
    assert.equal(roadLift(index,p.x,p.z,W.roadY),p.lift);
    assert.ok(p.x> -498.79+.55);
    for(const z of [62.2,67,70])assert.ok(Math.abs(p.z-z)>.55);
    for(const [x,z,w,d] of posts)
      assert.ok(Math.abs(x-p.x)>w/2+.24||Math.abs(z-p.z)>d/2+.24);
  }
  const [a,b]=stop.filter(o=>o.chat).map(o=>o.path);
  assert.ok((a.z-b.z)*Math.cos(a.h)<0&&(b.z-a.z)*Math.cos(b.h)<0);
  assert.ok(Math.abs(a.z-b.z)>.7);
});

// Inspect the rows sent to the renderer. Path coordinates intentionally
// stay on the centreline even while a person shifts aside.
function localCrowd(compact){
  const S=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.1,150);
  const life=makeLife({S,camera,compact,touch:compact,veh:[],surf:W.ground,
    W:{roads:[],at:W.at,ground:W.ground,D:{fuyiSchool:true,clubKerb:true}},
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  life.people.length=0;
  const meshes=S.children.filter(m=>m.geometry?.attributes.iTop);
  const rows=(x,z,on=true,preview=false)=>{
    life.update(0,x,z,on,99,null,false,0,preview);
    const points=[];
    for(const m of meshes)if(m.visible)for(let i=0;i<m.count;i++)
      points.push(new T.Vector3().fromArray(m.instanceMatrix.array,16*i+12));
    assert.equal(points.length,life.estate.filter(o=>o.visible).length);
    return points;
  };
  return {rows,camera,estate:life.estate,meshes};
}

for(const compact of [false,true]){
  test('stop passengers yield to a walker but stay put under a survey camera, compact='+compact,()=>{
    const {rows,camera,estate}=localCrowd(compact);
    const passenger=estate.find(o=>o.path.area==='stop'&&!o.chat),{x,z}=passenger.path;
    assert.equal(rows(x-.6,z).length,3);
    assert.equal(rows(x,z).length,2);
    assert.equal(passenger.visible,false);
    camera.position.set(x,W.ground(x,z)+8,z);
    assert.equal(rows(0,0,false,true).length,3);
    assert.ok(passenger.visible);
    camera.position.set(0,8,0);
    assert.equal(rows(x,z,false,true).length,0);
    assert.equal(rows(x-.6,z).length,3);
  });

  test('canal walkers ease aside and forget the passing side after leaving range, compact='+compact,()=>{
    const {rows,camera,estate}=localCrowd(compact);
    const walker=estate.find(o=>o.path.area==='canal'),{path}=walker;
    const {x,z,h}=positionOnPath(path,0,{});
    assert.equal(h,0);
    const check=(points,offset)=>{
      assert.equal(points.length,3);
      assert.ok(points.some(p=>Math.hypot(p.x-x-offset,p.z-z,p.y-path.height)<.0001));
    };
    check(rows(x+2.1,z),0);
    check(rows(x+1.425,z),-path.dodge/2);
    check(rows(x+.3,z),-path.dodge);
    for(const leave of [
      ()=>rows(0,0),
      ()=>rows(x+(compact?65:98)+.1,z),
      ()=>rows(x,z,false),
      ()=>rows(0,0,false,true)
    ]){
      leave();
      assert.equal(walker.visible,false);
      check(rows(x-.3,z),path.dodge);
      check(rows(x-2.1,z),0);
      check(rows(x+.3,z),-path.dodge);
    }
    camera.position.set(x+.3,path.height+8,z);
    check(rows(0,0,false,true),0);
    check(rows(x-.3,z),path.dodge);
    assert.equal(rows(0,0).length,0);
  });
}

test('multiple ticks before a draw queue one active prefix per crowd stream',()=>{
  const {rows,meshes}=localCrowd(true);
  const streams=m=>[m.instanceMatrix,...['iA','iTop','iBot','iHair'].map(k=>m.geometry.attributes[k])];
  for(const x of [-497,-498.19,-497]){
    rows(x,68.4);
    for(const m of meshes)if(m.count)for(const attr of streams(m)){
      assert.deepEqual(attr.updateRanges,[{start:0,count:m.count*attr.itemSize}]);
      assert.ok(m.count<attr.count);
    }
  }
  const versions=()=>meshes.flatMap(m=>streams(m).map(a=>a.version));
  const last=versions();
  assert.equal(rows(0,0).length,0);
  assert.deepEqual(versions(),last);
});

test('local set retains approaching passengers across its padded edge and clears stale poses on jumps',()=>{
  const {rows,estate}=localCrowd(true);
  const x=-498.19,z=68.4;
  assert.equal(rows(x+84,z).length,0);
  assert.equal(rows(x+64,z).length,3);
  assert.equal(rows(x+65.1,z).length,0);
  assert.equal(rows(x+64,z).length,3);
  rows(0,0);
  assert.ok(estate.every(o=>!o.visible&&!o.side));
  assert.equal(rows(x-1,z).length,3);
});

test('the fixed booth visitor samples the ground once across frames and a night away',()=>{
  let samples=0;
  const life=makeLife({S:new T.Scene(),compact:true,touch:true,veh:[],surf:()=>{samples++;return 7},
    W:{roads:[],at:W.at,ground:W.ground,D:{shan:true}},
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  life.people.length=0;
  const [visitor]=life.estate,{x,z}=visitor.path;
  for(const night of [false,false,true,false]){
    life.update(.05,x+2,z,true,99,null,night);
    assert.equal(visitor.visible,!night);
    assert.equal(visitor.ground,7);
  }
  assert.equal(samples,1);
});

test('the daytime pool walker passes the entry and stays on the paving through both sidesteps',()=>{
  const {path}=estateWalkers(W.D,colour).find(o=>o.path.area==='northPool');
  assert.ok(path.day&&path.speed>0);
  const first=positionOnPath(path,0,{});
  assert.ok(Math.hypot(first.x-271.94,first.z-388.55)<1.5);
  for(let t=0;t<2*path.half/path.speed;t+=.1){
    const {x,z,h}=positionOnPath(path,t,{});
    for(const d of [-path.dodge,path.dodge]){
      const r=Math.hypot(x+d*Math.cos(h)-268.5,z-d*Math.sin(h)-398.3);
      assert.ok(r>9.58+.32&&r<10.91-.32);
    }
  }
});

test('a nearby street outside the estate cannot supply local walkers or riders',()=>{
  const road={i:17,len:60,c:5,w:8,s:1};
  const world={
    D:{estate:[[[10,10],[110,10],[110,110],[10,110]]]},
    inside:W.inside,pts:p=>p,roads:[road],at:(_,d)=>[d+20,0,1,0]
  };
  const life=makeLife({W:world,S:new T.Scene(),veh:[],compact:true,touch:true,
    surf:()=>0,blocked:()=>false,advance:()=>{throw Error('exterior road selected')},
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  life.update(.05,45,20,true,99,null);
  assert.ok(life.people.some(o=>o.rider)&&life.people.some(o=>o.chat));
  assert.ok(life.people.every(o=>o.r==null));
});

for(const compact of [false,true])test('each resident and road user reserves one fallback rig slot, compact='+compact,()=>{
  const {estate,meshes}=localCrowd(compact);
  const counts=meshes.map(m=>m.instanceMatrix.count);
  assert.equal(counts.reduce((a,b)=>a+b,0),estate.length+(compact?32:84));
  for(const m of meshes)for(const name of ['iA','iTop','iBot','iHair'])
    assert.equal(m.geometry.attributes[name].count,m.instanceMatrix.count);
});

for(const compact of [false,true])test('Hujing visitors follow daylight and camera changes, compact='+compact,()=>{
  const life=makeLife({S:new T.Scene(),compact,touch:compact,veh:[],surf:W.ground,
    W:{roads:[],at:W.at,ground:W.ground,D:{hujing:true}},
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  life.people.length=0;
  const areas=(x,z,night=false)=>{
    life.update(.05,x,z,true,99,null,night);
    return life.estate.filter(o=>o.visible).map(o=>o.path.area).sort();
  };
  const shop=['hujingNotice','hujingShop','hujingTerminal'];
  assert.deepEqual(areas(-76,128),shop);
  assert.deepEqual(areas(-76,128,true),[]);
  assert.deepEqual(areas(3,864),Array(3).fill('southBayWalk'));
  assert.deepEqual(areas(3,864,true),[]);
  assert.deepEqual(areas(-76,128),shop);
});

test('海晴居 walking partners stay together and can both give way on the stone rings',()=>{
  const paths=estateWalkers(W.D,colour).filter(o=>o.path.area==='haiqingRing').map(o=>o.path);
  assert.equal(paths.length,2);
  const [a,b]=paths;
  assert.ok(a.day&&a.dry&&b.day&&b.dry);
  for(let i=0;i<=360;i++){
    const t=i*a.half/180/a.speed;
    const p=positionOnPath(a,t,{}),q=positionOnPath(b,t,{});
    assert.ok(Math.abs(Math.hypot(p.x-q.x,p.z-q.z)-1.02)<1e-6);
    assert.ok(Math.cos(p.h-q.h)>.9999);
    assert.ok(a.r-a.dodge>2.22&&b.r+b.dodge<5.15);
  }
});
