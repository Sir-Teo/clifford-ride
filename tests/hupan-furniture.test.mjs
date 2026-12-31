import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {hupanEnv} from '../hupan-kit.js';
import {hupanSites,fitHupan} from '../hupan-site.js';
import {hupanTrees} from '../hupan-trees.js';
import {hupanFurniture} from '../hupan-furniture.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const sites=hupanSites.map(s=>fitHupan(s,W.ground));
const plants=hupanTrees(sites);
function build(site,items=plants){
  const boxes=[],layers={};
  const box=(key,x,y,z,w,h,d,c)=>{
    assert.ok([w,h,d].every(v=>v>0)&&c.every(Number.isFinite));
    boxes.push({key,x,y,z,w,h,d,c});
  };
  const buf=m=>layers[m]??=new W.Buf();
  hupanFurniture(hupanEnv({box,buf,lin:W.lin,rng:W.rng},site),site,items);
  const vertices=[];
  for(const {x,y,z,w,h,d} of boxes){
    for(const s of [-1,1])for(const t of [-1,1])for(const v of [0,1])
      vertices.push([x+s*w/2,y+v*h,z+t*d/2]);
  }
  let tris=boxes.length*12;
  for(const {P,N,nv,ni} of Object.values(layers)){
    tris+=ni/3;
    for(let i=0;i<nv;i++){
      vertices.push(Array.from(P.subarray(3*i,3*i+3)));
      assert.ok(Math.abs(Math.hypot(...N.subarray(4*i,4*i+3))-127)<1);
    }
  }
  return {vertices,boxes,tris};
}

test('paired lounges, slatted tables and occasional parasols sit on the fitted eastern decks',()=>{
  let furnished=0,shaded=0;
  for(const s of sites){
    const {vertices,boxes,tris}=build(s);
    if(!tris)continue;
    assert.equal(s.front,-1);
    assert.ok(s.pool);
    assert.ok(tris<600);
    furnished++;
    const floor=s.base+s.deck;
    assert.equal(boxes.filter(b=>b.h===.114&&Math.max(b.w,b.d)>1.2).length,2);
    assert.equal(boxes.filter(b=>b.h===.024&&Math.max(b.w,b.d)>.5).length,5);
    const h=vertices.map(p=>p[1]-floor);
    assert.ok(Math.abs(Math.min(...h))<.0001);
    const top=Math.max(...h);
    if(top>2){
      shaded++;
      assert.ok(top>2.4&&top<2.8);
      assert.ok(h.filter(y=>y>2).length>100);
    }else assert.ok(top>.62&&top<1);
  }
  assert.ok(furnished>=5&&furnished<sites.filter(s=>s.front===-1&&s.pool).length);
  assert.ok(shaded>=2&&shaded<furnished);
});

test('the entire furniture footprint including the canopy leaves the water, view and plants clear',()=>{
  for(const site of sites){
    const {vertices}=build(site);
    if(!vertices.length)continue;
    const X=vertices.map(p=>p[0]),Z=vertices.map(p=>p[2]);
    const x=Math.min(...X),z=Math.min(...Z),u=Math.max(...X),v=Math.max(...Z);
    const [a,c,b,d]=site.pool.bounds;
    assert.ok(x>site.back+4.1&&u<site.outer-.38);
    assert.ok(z>site.z-site.pitch/2+.38&&v<site.z+site.pitch/2-.38);
    // Test the complete projected bounds, including the empty space
    // between seats, against the coping and the centreline of the view.
    assert.ok(x>b+.83||z>d+.83||v<c-.83,site.index);
    assert.ok(x>a&&!(z<site.z+.8&&v>site.z-.8));
    for(const p of plants){
      const dx=Math.max(x-p.x,0,p.x-u),dz=Math.max(z-p.z,0,p.z-v);
      assert.ok(Math.hypot(dx,dz)>[4.35,3.05,.86][p.k]*p.s+.1,[site.index,p.x,p.z]);
    }
  }
});

test('site-local planting produces the same result and congested plots stay empty',()=>{
  for(const site of sites.filter(s=>s.front===-1&&s.pool)){
    const built=build(site);
    assert.deepEqual(build(site,hupanTrees([site])),built);
    if(!built.tris)continue;
    const full=[];
    for(let x=site.back;x<site.outer;x+=2)for(let z=site.z-site.pitch/2;z<site.z+site.pitch/2;z+=2)
      full.push({x,z,k:1,s:1});
    assert.equal(build(site,full).tris,0);
  }
});

test('both towel stripes wrap around the outer rail without covering the table gap',()=>{
  let count=0,total=0;
  for(const site of sites){
    const {vertices,boxes,tris}=build(site);
    if(!tris)continue;
    total+=tris;
    const table=boxes.find(b=>b.h===.041);
    const cross=site.pool.type==='z'?2:0;
    const centre=cross===2?table.z:table.x;
    for(const side of [-1,1]){
      const hem=vertices.filter(p=>Math.abs(p[1]-site.base-site.deck-.2)<.0001
        &&(p[cross]-centre)*side>0);
      if(!hem.length)continue;
      count++;
      assert.equal(hem.length,10); // five adjacent strips
      for(const p of hem)assert.ok(Math.abs((p[cross]-centre)*side-1.078)<.0001);
      assert.equal(new Set(hem.map(p=>p[2-cross])).size,6);
    }
  }
  assert.equal(count,8);
  assert.ok(total<=4216);
});
