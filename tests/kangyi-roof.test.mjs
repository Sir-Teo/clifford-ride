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
      if(m!==(site.index===71?'white':'tile'))continue;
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

test('the runs of full-width L returns beside 1093 and 1094 change sides at the aerial breaks',()=>{
  for(const [first,last,side] of [[0,15,-1],[16,22,1],[23,27,-1],[54,64,-1],[65,65,1],[66,76,-1]]){
    for(const s of kangyiSites.slice(first,last+1)){
      const [rear,wing]=kangyiPlan(s);
      near(wing.u+side*wing.w/2,side*rear.w/2);
      assert.ok(s.fz>.99 && s.mirror===side);
      // The garage and its apron are opposite the projecting upper room.
      const drive=-s.mirror*.317*s.width;
      assert.ok(drive*wing.u<0 && s.edge(drive)>s.gate);
    }
  }
  const [a,b,c]=[28,53,77].map(i=>kangyiSites[i]);
  assert.deepEqual([a.mirror,b.mirror,c.mirror],[1,-1,-1]);
  assert.ok(kangyiPlan(a)[1].u<1);
});

test('the pale hipped house is sixth from 1100 on the north side of 1094',()=>{
  const row=kangyiSites.filter(s=>s.row==='C'&&s.x> -658.2);
  assert.equal(row.length,12);
  const pale=row[5];
  near(pale.x,-590.601);near(pale.z,413.3605);
  for(const s of kangyiSites){
    const {faces}=render(s);
    const parts=new Set(faces.map(([material])=>material));
    assert.equal(parts.has('white'),s===pale);
    assert.equal(parts.has('tile'),s!==pale);
    if(s===pale)assert.deepEqual([...parts].sort(),['plain','white']);
  }
});
