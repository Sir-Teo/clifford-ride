import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../world.js';
import {kangyiPlan} from '../kangyi-house.js';
import {kangyiHeight,kangyiRoof} from '../kangyi-roof.js';
import {kangyiSites} from '../kangyi-site.js';

function render(site){
  const blocks=[],faces=[];
  kangyiRoof({rng,block:(...b)=>blocks.push(b),quad:(...q)=>faces.push(q)},site);
  return {blocks,faces};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,[a,b]);

test('matched double cornices and clay ridge caps fit all 康怡雅园 homes',()=>{
  assert.equal(kangyiSites.length,222);
  let collectors=0;
  for(const site of kangyiSites){
    const {blocks,faces}=render(site);
    const inside=(u,v)=>Math.abs(u)<site.width/2+.231&&Math.abs(v)<site.depth/2+.231;
    assert.equal(blocks.length,4);
    for(const [u,y,v,w,h,d] of blocks){
      assert.ok(y>9.289&&y+h<=9.451&&inside(Math.abs(u)+w/2,Math.abs(v)+d/2));
      assert.ok(w>0&&h>0&&d>0);
    }
    let top=0;
    for(const [,points] of faces)for(const [u,y,v] of points){
      assert.ok(inside(u,v)&&y>9.4,[site.index,u,y,v]);
      top=Math.max(top,y);
    }
    near(top,kangyiHeight(site));
    assert.ok(blocks.length*12+faces.length*2<200);
    if(faces.some(([m])=>m==='metal'))collectors++;
  }
  assert.ok(collectors>0&&collectors<kangyiSites.length*.3);
});

test('joined hips cover each upper plan exactly with aligned valleys and true-scale tile courses',()=>{
  for(const site of kangyiSites){
    const [rear,wing]=kangyiPlan(site);
    const [w,d,k]=[rear.w+.34,rear.d+.34,wing.w+.34];
    assert.ok(w>d&&d>k);
    const pitch=(kangyiHeight(site)-9.45-.083)/(d/2),F=rear.v+d/2;
    // The main slope and projecting return meet where their heights
    // coincide. Check interior samples as well as the corner heights.
    function check([u,y,v]){
      const main=Math.min(w/2-Math.abs(u-rear.u),d/2-Math.abs(v-rear.v));
      const side=Math.min(k/2-Math.abs(u-wing.u),F+wing.d-v,v-(F-k));
      near(y,9.45+pitch*Math.max(main,side));
    }
    let area=0;
    for(const [m,P,,uv] of render(site).faces){
      if(m!=='tile')continue;
      for(let j=0;j<4;j++){
        const a=P[j],b=P[(j+1)%4];
        check(a);
        const dist=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]));
        near(dist(a,b),dist(uv[j],uv[(j+1)%4])*2.52);
      }
      for(const j of [1,2]){
        const a=P[0],b=P[j],c=P[j+1];
        const twice=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
        assert.ok(twice>0,[site.index,twice]);
        area+=twice/2;
        check(a.map((x,i)=>(x+b[i]+c[i])/3));
      }
    }
    near(area,w*d+k*wing.d);
  }
});
