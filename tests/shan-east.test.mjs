import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {makeShanEast} from '../shan-east.js';
import {eastWidth,eastWalks} from '../shan-east-plan.js';
import {shanSites,shanWalks} from '../shan-site.js';
import {shanGardens,shanBlocked,shanLift} from '../shan-gardens.js';
import {shanBays} from '../shan-parking.js';
import {yuePoint} from '../yue-site.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),walks=shanWalks.filter(w=>eastWalks[w.up]);
const homes=walks.flatMap(w=>eastWalks[w.up].walls.map(i=>shanSites[i]));
const gap=(p,[x,z,X,Z])=>seg(...p,[x,z],[X,Z])[0];

function render(compact){
  const mesh={},walls=[],parts=[],words=[],sheets=[];
  const g=new Proxy({fillText:s=>words.push(s)},{get:(t,k)=>t[k]??(()=>{})});
  const build={ground:W.ground,mats:{shanWeave:true},lin:W.lin,
    walls,box:(...a)=>parts.push(a),buf:k=>mesh[k]??=new W.Buf(),
    cv:(w,h)=>{sheets.push([w,h]);return [{},g]},tx:()=>({})};
  const plants=makeShanEast(build,W.D.shan.sites,compact);
  return {mesh,words,walls,plants,sheets,parts};
}
const full=render(false),compact=render(true);

test('Five signed eastern walks, six service courts and the new rear path at 三街',()=>{
  assert.deepEqual(makeShanEast({},[]),[]);
  assert.deepEqual(walks.map(w=>w.z).sort((a,b)=>a-b),[-12.3,33.25,76,245,329.5]);
  assert.deepEqual(homes.map(s=>s.source),[null,5432,5437,5456,5462,5466]);
  // The rear walk between the two central apartments must not flip their stairs.
  const third=walks.find(w=>w.up==='e2');
  assert.equal(third.down,'e3');
  for(const s of shanSites.filter(s=>s.row==='e2'||s.row==='e3')){
    const z=yuePoint(s,0,s.entry*s.reach)[1];
    assert.ok(Math.abs(z-(s.row==='e2'?-10.7:74.4))<.001);
  }
  assert.deepEqual(full.words,['二   街','2ND STREET','三   街','3RD STREET','五   街','5TH STREET',
    '八   街','8TH STREET','九   街','9TH STREET']);
  assert.deepEqual(compact.words,full.words);
  assert.deepEqual(compact.sheets,[[128,128],[448,1120]]);
  assert.equal(compact.mesh.shanEast.nv,40);
  assert.deepEqual(compact.plants,full.plants);
  assert.deepEqual(compact.walls,full.walls);
  assert.equal(full.plants.filter(t=>!t.k).length,24);
  assert.equal(full.parts.filter(([,x,,,w])=>w===.506).length,10);
  assert.equal(compact.parts.filter(([,x,,,w,h])=>w===.083&&h===.87).length,20);
  assert.equal(full.mesh.dquPane,undefined);
  assert.equal(compact.mesh.dquPane.nv,6*6*(3+2*2)*4);
  // Flat joins replace 72 boxes. Count the 12 triangles per box as
  // well as the batched faces, so the combined ceiling can come down.
  const triangles=Object.values(compact.mesh).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(compact.parts.length<1450);
  assert.ok(12*compact.parts.length+triangles<20500);
});

test('Every eastern frontage, parking corner and garden stays on the interior stretches',()=>{
  const check=(x,z)=>{
    assert.ok(x> -1190&&(z<102||z>235)&&W.inside(estate,x,z),[x,z].join());
  };
  const rows=shanBays().filter(([x,z])=>x> -11890&&x< -11820&&z<3700);
  assert.equal(rows.length,43);
  for(const [X,Z,S] of rows){
    const a=S/100;
    for(const l of [-2.9,2.9])for(const d of [-1.75,1.75])
      check(X/10+l*Math.sin(a)+d*Math.cos(a),Z/10+l*Math.cos(a)-d*Math.sin(a));
  }
  for(const s of homes)for(const [x,z] of s.p)check(x,z);
  for(const [,x,y,z,w,h,d,,ry=0,rx=0] of compact.parts){
    assert.ok([x,y,z,w,h,d,ry,rx].every(Number.isFinite)&&Math.min(w,h,d)>0);
    const u=w/2,v=(Math.abs(Math.sin(rx))*h+Math.abs(Math.cos(rx))*d)/2;
    for(const a of [-u,u])for(const b of [-v,v]){
      check(x+a*Math.cos(ry)+b*Math.sin(ry),z-a*Math.sin(ry)+b*Math.cos(ry));
    }
  }
  for(const b of Object.values(compact.mesh)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(3*i,3*i+3);
      const w=walks.find(w=>Math.abs(z-w.z)<4.1);
      check(x,z);
      if(w)assert.ok(x>=w.kerb(z)-.0001);
      assert.ok(Number.isFinite(y));
    }
  }
  for(const t of full.plants){
    const r=t.s*(t.k===2?1:6.25);
    for(const x of [t.x-r,t.x+r])for(const z of [t.z-r,t.z+r])check(x,z);
    assert.ok(t.c&&Number.isFinite(t.azimuth));
    if(!t.k)assert.ok(Number.isFinite(t.stretch));
  }
});

test('Posts and trees clear all five paths, six entrance links, parking and both riding offsets',()=>{
  const {walls,plants}=full;
  const clear=(x,z,r)=>{
    assert.ok(walls.every(w=>gap([x,z],w)>r),[x,z].join());
    assert.ok(plants.every(t=>Math.hypot(t.x-x,t.z-z)>r),[x,z].join());
  };
  for(const w of walks){
    for(let x=w.kerb(w.z)+.03;x<w.x;x+=.15)for(const d of [-.65,0,.65]){
      clear(x,w.z+d,.53);
      assert.equal(shanLift(x,w.z+d),.16);
    }
    const x=w.kerb(w.z)+.55;
    assert.ok(eastWidth(w,x)>w.width/2);
    for(const d of [-1,1]){
      assert.equal(shanLift(x,w.z+d*(eastWidth(w,x)-.01)),.16);
      assert.equal(shanLift(x,w.z+d*(eastWidth(w,x)+.01)),0);
    }
  }
  for(const s of homes)for(let v=s.sill;v<s.reach;v+=.12)
    clear(...yuePoint(s,0,v*s.entry),1.48);
  for(const [x,z] of shanBays())clear(x/10,z/10,3.05);
  const auto=shanGardens(shanSites,W.roads,W.D.items);
  for(const t of auto)assert.ok(walls.every(w=>gap([t.x,t.z],w)>(t.k===2?.55*t.s:.44)));
  for(const [X,Z,k,s] of W.D.items){
    const x=X/10,z=Z/10;
    if(k>2||x< -1190||x> -1130||shanBlocked({x,z,k,s:s/100},shanSites))continue;
    assert.ok(walls.every(w=>gap([x,z],w)>(k===2?.006*s:.44)),[x,z,k].join());
    for(const w of walks){
      if(x>=w.kerb(z)&&x<=w.x)
        assert.ok(Math.abs(z-w.z)>eastWidth(w,x)+(k===2?.006*s:.003*s),[x,z].join());
    }
  }
});

test('The checkerboard and woven paths and borders stay above every break in the existing grade',()=>{
  const {mesh}=compact;
  let count=0;
  for(const b of [mesh.shanSquares,mesh.shanWeave,mesh.plain])for(let i=0;i<b.ni;i+=3){
    if(b.N[b.I[i]*4+1]<90)continue;
    const p=Array.from(b.I.subarray(i,i+3),k=>b.P.subarray(k*3,k*3+3));
    const [A,B,C]=p;
    assert.ok((B[2]-A[2])*(C[0]-A[0])>(B[0]-A[0])*(C[2]-A[2]));
    count++;
    for(let j=0;j<3;j++){
      const q=p[j],r=p[(j+1)%3];
      const [x,y,z]=q.map((v,k)=>(v+r[k])/2);
      const delta=y-W.ground(x,z);
      assert.ok(delta>.105&&delta<.215,[x,z,delta].join());
    }
  }
  assert.ok(count>1150);
});
