import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hupanSites,fitHupan} from '../hupan-site.js';
import {hupanEnv} from '../hupan-kit.js';
import {hupanRoof,hupanHeight} from '../hupan-roofs.js';

W.setData(data);
const deck=9.656;
const east=hupanSites.filter(s=>s.front===-1).map(s=>fitHupan(s,W.ground));
function render(site){
  const quads=[],boxes=[];
  const point=([x,y,z])=>[site.z-z,y-site.base,site.x-x];
  const buf=m=>({quad(a,b,c,d,n,uv,col){
    quads.push({m,p:[a,b,c,d].map(point),n,uv,col});
  }});
  function box(m,X,Y,Z,d,h,w,col){
    const [u,y,v]=point([X,Y,Z]);
    boxes.push({m,u,y,v,w,h,d,col});
  }
  hupanRoof(hupanEnv({box,buf,rng:W.rng,lin:W.lin},site),site);
  return {site,quads,boxes};
}
const roofs=east.map(render);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,[x,y]);

test('east additions fit the existing slab and advertised height, leaving other roofs intact',()=>{
  assert.equal(roofs.length,32);
  const west=hupanSites.find(s=>s.front===1&&s.index===7);
  assert.equal(render(west).quads.length,0);
  assert.equal(render(west).boxes.length,0);
  let triangles=0,untouched=0;
  for(const {site,quads,boxes} of roofs){
    const height=hupanHeight(site);
    let top=10.299; // peak of hupanEast glazing bars
    function check(u,y,v){
      assert.ok(Math.abs(u)<site.width/2-.46&&Math.abs(v)<site.depth/2-.13);
      assert.ok(y>deck-1e-6&&y<=height+1e-6);
      top=Math.max(top,y);
    }
    for(const {u,y,v,w,d,h,col} of boxes){
      assert.ok(w>0&&h>0&&d>0&&col.every(Number.isFinite));
      check(Math.abs(u)+w/2,y,Math.abs(v)+d/2);
      check(u,y+h,v);
    }
    for(const {p,n,uv,col} of quads){
      assert.ok([...n,...uv.flat(),...col].every(Number.isFinite));
      near(Math.hypot(...n),1);
      for(const q of p)check(...q);
    }
    assert.ok(height-top<.002);
    triangles+=quads.length*2+boxes.length*12;
    if(!quads.length&&!boxes.length)untouched++;
  }
  assert.ok(untouched>16);
  assert.ok(triangles<=7248,triangles);
});

test('stairs meet the existing hatch and the barrel lights clear its glazing bars',()=>{
  let lights=0;
  for(const {site,quads,boxes} of roofs){
    const x=-site.width*.189,z=site.depth*.256;
    const steps=boxes.filter(b=>b.w===1.29);
    const panels=quads.filter(q=>q.m==='foyer');
    if(steps.length){
      assert.equal(steps.length,3);
      for(const [j,b] of steps.entries()){
        near(b.u,x);near(b.y,deck);
        near(b.v+b.d/2,z-1.269-.322*j);
        near(b.h,.141*(3-j));
      }
    }
    if(!panels.length)continue;
    lights++;
    assert.equal(panels.length,8);
    for(const {p,n} of panels){
      assert.ok(n[1]>.84);
      for(const [u,y,v] of p){
        near(Math.abs(u-x),1.367);
        assert.ok(y>10.299&&Math.abs(v-z)<1.118);
      }
    }
  }
  assert.equal(lights,6);
});

test('both beveled rims join the curved glass to uniformly tinted ends and close at the curb',()=>{
  for(const {site,quads} of roofs){
    if(!quads.some(q=>q.m==='foyer'))continue;
    const x=-site.width*.189,z=site.depth*.256;
    const covers=(p,a)=>p.some(q=>q.every((v,i)=>Math.abs(v-a[i])<1e-6));
    for(const s of [-1,1]){
      const ends=quads.filter(q=>q.p.every(([u])=>Math.abs(u-x-s*1.404)<1e-6));
      assert.equal(ends.length,8);
      for(const {p,col,n} of ends){
        assert.deepEqual(col,ends[0].col);
        near(n[2],-s);
        for(const [u,y,v] of p){
          if(y<deck+.56){near(y,deck+.558);continue}
          const join=[x+s*1.367,y+.038,v];
          assert.ok(quads.some(q=>q.m==='foyer'&&covers(q.p,join)));
          const rim=quads.filter(q=>q.n[1]>.5&&covers(q.p,join)&&covers(q.p,[u,y,v]));
          assert.ok(rim.length);
          if(Math.abs(v-z)>1.115)assert.ok(quads.some(q=>Math.abs(q.n[0])>.99&&covers(q.p,join)));
        }
      }
    }
  }
});

test('solar collectors face south and the two planted roofs have distinct foliage',()=>{
  const counts=[];
  for(const {site,quads} of roofs){
    const panels=quads.filter(q=>q.m==='metal'&&q.n[1]>.88&&q.n[2]>.45);
    if(panels.length)counts.push([site.index,panels.length]);
    const leaves=quads.filter(q=>q.m==='white');
    if(site.index===7||site.index===9)assert.ok(leaves.length>600);
    else assert.equal(leaves.length,0);
  }
  assert.deepEqual(counts,[[8,36],[9,18],[11,36]]);
  assert.deepEqual(render(east[9]),roofs[9]);
});
