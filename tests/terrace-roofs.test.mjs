import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {bquBlock} from '../bqu-block.js';
import {terraceRoof,terraceHatch} from '../terrace-roofs.js';

W.setData(data);
const sheet=tone=>'pbs'.includes(tone);
const near=(a,b)=>Math.abs(a-b)<1e-6;

test('A and B roof survey stays registered to the two compass slopes of each house',()=>{
  for(const [key,expected] of [['aqu',[1035,72,34,72]],['bqu',[738,61,17,29]]]){
    const sites=W.D[key].sites;
    let full=0,split=0,hatches=0;
    for(const [i,s] of sites.entries()){
      assert.equal(s.index,i);
      const pair=[-s.side,s.side].map(sign=>terraceRoof(s,sign));
      for(const tone of pair)assert.match(tone,/^[.rdagkpbs]$/);
      if(pair.every(sheet))full++;
      else if(pair.some(sheet))split++;
      const hatch=terraceHatch(s);
      if(!hatch)continue;
      hatches++;
      assert.ok(Math.abs(hatch[0])+.526<s.width*.5-.116);
      assert.ok(Math.abs(hatch[1])>.136+.424&&Math.abs(hatch[1])<4.807-.424);
      assert.ok(!sheet(pair[Number(hatch[1]>0)]));
    }
    assert.deepEqual([sites.length,full,split,hatches],expected);
  }
});

test('mirrored fronts keep surveyed repairs and raised details on the same world side',()=>{
  const a=W.D.aqu.sites,b=W.D.bqu.sites;
  for(const [s,materials] of [
    [a[10],['tile','tile']], [a[29],['tile','tile']],
    [b[4],['metal','metal']], [b[13],['tile','metal']], [b[14],['tile','tile']],
    [a.find(s=>s.side>0&&sheet(terraceRoof(s,-1))&&!sheet(terraceRoof(s,1))),['metal','tile']]
  ]){
    const faces=[],lids=[];
    const buf=m=>({v(){},tri(){},quad(A,B,C,D,n,uv,col,id,shade){
      const p=[A,B,C,D];
      if(!p.every(q=>q[1]>=s.base+9.249))return;
      const span=Math.abs(C[0]-A[0]);
      if((m==='tile'||m==='metal')&&near(span,s.width)){
        assert.ok(n[1]>.9);
        faces[Number(n[2]>0)]=m;
        p.forEach((q,i)=>assert.equal(shade[i]===1,near(q[1]-s.base,10.697)));
      }
      if(m==='metal'&&near(span,.908)){
        assert.ok(n[1]>.9);
        const x=(A[0]+C[0])*.5-s.x;
        lids.push([x,(A[2]+C[2])*.5-s.z-s.slope*x-4.67*s.side]);
      }
    }});
    bquBlock({mats:{bquTile:{}},buf,box(){},lin:W.lin,rng:W.rng},s);
    assert.deepEqual(faces,materials);
    const hatch=terraceHatch(s);
    assert.equal(lids.length,hatch?1:0);
    if(hatch)assert.ok(hatch.every((t,i)=>near(t,lids[0][i])));
  }
});
