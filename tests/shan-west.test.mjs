import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {makeShanWest} from '../shan-west.js';
import {westWidth,westWalks} from '../shan-west-plan.js';
import {shanSites,shanWalks} from '../shan-site.js';
import {shanGardens,shanBlocked,shanLift} from '../shan-gardens.js';
import {shanBays} from '../shan-parking.js';
import {endHome} from '../shan-west-homes.js';
import {fitYue,yuePoint} from '../yue-site.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),walks=shanWalks.filter(w=>westWalks[w.up]);
const homes=walks.flatMap(w=>westWalks[w.up].walls.map(i=>shanSites[i]));
const gap=(p,[x,z,X,Z])=>seg(...p,[x,z],[X,Z])[0];

function render(compact){
  const mesh={},walls=[],parts=[],words=[],sheets=[];
  const g=new Proxy({fillText:s=>words.push(s)},{get:(t,k)=>t[k]??(()=>{})});
  const build={rng:W.rng,ground:W.ground,mats:{shanWeave:true},lin:W.lin,
    walls,box:(...a)=>parts.push(a),buf:k=>mesh[k]??=new W.Buf(),
    cv:(w,h)=>{sheets.push([w,h]);return [{},g]},tx:()=>null};
  const plants=makeShanWest(build,W.D.shan.sites,compact);
  return {mesh,words,walls,plants,sheets,parts};
}
const full=render(false),compact=render(true);

test('Three west walks have double-sided street ovals and the same gardens in both modes',()=>{
  assert.deepEqual(makeShanWest({},[]),[]);
  assert.deepEqual(walks.map(w=>w.z),[13.5,264,357]);
  assert.deepEqual(homes.map(s=>s.source),[5430,5436,5455,5461,5465,5469]);
  assert.deepEqual(full.words,['二   街','2ND STREET','八   街','8TH STREET','九   街','9TH STREET']);
  assert.deepEqual(compact.words,full.words);
  assert.deepEqual(compact.sheets,[[448,672]]);
  assert.equal(compact.mesh.shanWest.nv,24);
  assert.deepEqual(compact.plants,full.plants);
  assert.deepEqual(compact.walls,full.walls);
  assert.equal(full.plants.filter(t=>!t.k).length,20);
  assert.equal(full.parts.filter(([,x,,,w])=>x===-1198.58&&w===.506).length,8);
  assert.equal(compact.parts.filter(([,x,,,w])=>x===-1198.58&&w===.083).length,12);
  // The detailed renderer already supplies its own utility windows.
  assert.equal(full.mesh.dquPane,undefined);
  assert.equal(compact.mesh.dquPane.nv,6*6*(3+2*2)*4);
  // Replacing projecting joints with flat faces also saves enough
  // triangles for the new 八街 bank and screen.
  const triangles=Object.values(compact.mesh).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(compact.parts.length<1310);
  assert.ok(12*compact.parts.length+triangles<18500);
  assert.equal(full.mesh.hedge.nv,4);
  assert.equal(full.mesh.walkupIron.nv,4*(6+3));
});

test('Garden walls, trellis, lamp posts and six apartment ends clear the public-road side',()=>{
  const check=(x,z,limit=-1198)=>{
    assert.ok(x<limit&&W.inside(estate,x,z),[x,z].join());
  };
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
      check(x,z,w?w.kerb(z)+.0001:-1198);
      assert.ok(Number.isFinite(y));
    }
  }
  for(const t of full.plants){
    const r=t.k===5?1.17:t.s*(t.k===2?1:6.25);
    for(const x of [t.x-r,t.x+r])for(const z of [t.z-r,t.z+r])check(x,z);
    assert.ok(t.c&&Number.isFinite(t.k===5?t.s:t.azimuth));
    if(!t.k)assert.ok(Number.isFinite(t.stretch));
  }
});

test('Posts and trees clear all three paths, six entrance links, parking and both riding offsets',()=>{
  const {walls,plants}=full;
  const clear=(x,z,r)=>{
    assert.ok(walls.every(w=>gap([x,z],w)>r),[x,z].join());
    assert.ok(plants.every(t=>Math.hypot(t.x-x,t.z-z)>r),[x,z].join());
  };
  for(const w of walks){
    for(let x=w.x;x<w.kerb(w.z)-.03;x+=.15)for(const d of [-.65,0,.65]){
      clear(x,w.z+d,.53);
      assert.equal(shanLift(x,w.z+d),.16);
    }
    const x=w.kerb(w.z)-.55;
    assert.ok(westWidth(w,x)>w.width/2);
    for(const d of [-1,1]){
      assert.equal(shanLift(x,w.z+d*(westWidth(w,x)-.01)),.16);
      assert.equal(shanLift(x,w.z+d*(westWidth(w,x)+.01)),0);
    }
  }
  for(const s of homes)for(let v=s.sill;v<s.reach;v+=.12)
    clear(...yuePoint(s,0,v*s.entry),1.48);
  for(const [x,z] of shanBays())clear(x/10,z/10,3.05);
  const auto=shanGardens(shanSites,W.roads,W.D.items);
  for(const t of auto)assert.ok(walls.every(w=>gap([t.x,t.z],w)>(t.k===2?.55*t.s:.44)));
  for(const [X,Z,k,s] of W.D.items){
    const x=X/10,z=Z/10;
    if(k>2||x< -1307||x> -1192||shanBlocked({x,z,k,s:s/100},shanSites))continue;
    for(const w of walks){
      if(x<=w.kerb(z)&&x>=w.x)
        assert.ok(Math.abs(z-w.z)>westWidth(w,x)+(k===2?.006*s:.003*s),[x,z].join());
    }
  }
});

test('The woven paths and borders stay above every break in the existing grade',()=>{
  const {mesh}=compact;
  let count=0;
  for(const b of [mesh.shanWeave,mesh.plain])for(let i=0;i<b.ni;i+=3){
    if(b.N[b.I[i]*4+1]<90)continue;
    const p=Array.from(b.I.subarray(i,i+3),k=>b.P.subarray(k*3,k*3+3));
    count++;
    for(let j=0;j<3;j++){
      const q=p[j],r=p[(j+1)%3];
      const [x,y,z]=q.map((v,k)=>(v+r[k])/2);
      const delta=y-W.ground(x,z);
      assert.ok(delta>.105&&delta<.215,[x,z,delta].join());
    }
  }
  assert.ok(count>850);
});

test('Stepped front parapets follow the sixth slab, including the earlier pair beside 五街 and 七街',()=>{
  const district=W.pts(data.zones[4][3]);
  for(const index of [14,23,29,35,39,43]){
    const s=fitYue(shanSites[index],W.ground);
    const parts=[],mesh={};
    endHome({ground:W.ground,lin:W.lin,rng:W.rng,walls:[],
      box:(...q)=>parts.push(q),buf:k=>mesh[k]??=new W.Buf()},s,true);
    const check=(x,y,z)=>{
      assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
      assert.ok(y<=s.base+17.76+.821,[index,y-s.base].join());
    };
    for(const b of Object.values(mesh))for(let i=0;i<b.nv;i++)
      check(...b.P.subarray(i*3,i*3+3));
    for(const [,x,y,z,w,h,d,,t=0,p=0] of parts){
      for(const i of [-w/2,w/2])for(const j of [-h/2,h/2])for(const k of [-d/2,d/2]){
        const v=j*Math.sin(p)+k*Math.cos(p);
        check(x+i*Math.cos(t)+v*Math.sin(t),y+h/2+j*Math.cos(p)-k*Math.sin(p),z-i*Math.sin(t)+v*Math.cos(t));
      }
    }
    const coping=parts.filter(([,x,y,z,w,h])=>w===.28&&h===.08);
    assert.equal(coping.length,2);
    assert.ok(coping.every(p=>Math.abs(p[2]-s.base-18.08)<1e-8));
    if(index===35)assert.ok(mesh.dquFoliage.nv>=336);
    if(index!==39)continue;
    const posts=parts.filter(p=>p[4]===.111&&p[6]===.108);
    assert.equal(posts.length,6);
    const slab=parts.find(p=>p[4]===3.19&&p[5]===.125);
    assert.ok(posts.every(p=>p[2]===slab[2]+slab[5]));
    const diagonals=parts.filter(p=>p[4]===.047&&p[5]===.046);
    const falls=new Set(diagonals.map(p=>Math.abs(p[9]).toFixed(4)));
    assert.equal(falls.size,2);
  }
});

test('The two patios face ten re-sited shrubs clear of the new foundations',()=>{
  const beds=shanGardens(shanSites,W.roads,W.D.items);
  for(const [i,n] of [[29,3],[39,7]]){
    const s=shanSites[i];
    for(const t of beds){
      if(t.k!==2)continue;
      const x=t.x-s.x,z=t.z-s.z,u=x*s.fz-z*s.fx,v=x*s.fx+z*s.fz;
      if(u<1.75||u>(i===29?5.82:10.97)||v<=s.depth/2)continue;
      assert.ok(v>s.sill+1.57);
    }
    for(let j=0;j<n;j++){
      const [x,z]=yuePoint(s,4.33+1.28*j,14.14+.15*Math.sin(j*2.9));
      const plant=beds.find(t=>t.x===x&&t.z===z&&t.k===2);
      assert.ok(plant&&beds.every(t=>t===plant||Math.hypot(t.x-x,t.z-z)>1.15));
      for(const dx of [-plant.s,plant.s])for(const dz of [-plant.s,plant.s])
        assert.ok(W.inside(estate,x+dx,z+dz)&&W.inside(W.pts(data.zones[4][3]),x+dx,z+dz));
    }
  }
});

test('二街 has a brick fan under the bins and a longer open grid under the two scooters',()=>{
  const w=walks[0];
  for(const {plants,mesh,parts} of [full,compact]){
    const bikes=plants.filter(t=>t.k===5&&t.z<20);
    assert.equal(bikes.length,2);
    assert.equal(parts.filter(([,x,,z,d])=>z===10.67&&d===.464).length,2);
    for(const {x,z} of bikes){
      assert.ok(w.z-z>2.6);
      for(const d of [-.88,.88])assert.equal(shanLift(x,z+d),.16);
      assert.equal(shanLift(x,2*w.z-z),0);
    }
    const grid=mesh.shanPaver;
    assert.ok(grid.nv>44&&grid.nv<100);
    for(let i=0;i<grid.nv;i++){
      const [x,y,z]=grid.P.subarray(3*i,3*i+3);
      assert.ok(Number.isFinite(y)&&Math.abs(y-W.ground(x,z)-.16)<.001);
      assert.ok(z<=w.z-1.599&&z>=w.z-4.061);
    }
    for(const [,x,,z,width] of parts)if(x===-1198.58&&z<20&&width===.506)
      for(const d of [-.25,.25])assert.equal(shanLift(x,z+d),.16);
  }
});

test('the three sacks and hose remain on the open grid beside 二街',()=>{
  for(const {mesh,walls} of [compact,full]){
    const B=mesh.white;
    let count=0;
    for(let i=0;i<B.nv;i++){
      const [x,y,z]=B.P.subarray(i*3,i*3+3);
      if(x< -1202.7||x> -1197.55||z<9.44||z>11.7)continue;
      const h=y-W.ground(x,z);
      assert.equal(shanLift(x,z),.16);
      assert.ok(h>.11&&h<(x< -1199.5?.22:.9),String([x,z,h]));
      count++;
    }
    assert.equal(count,23*3+3*8*5);
    assert.equal(walls.filter(([x,z])=>x> -1199&&x< -1198&&z<11&&z>9.44).length,3);
  }
});
