import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {frontageIndex} from '../compact-frontages.js';
import {compactTerrace} from '../bqu-compact.js';
import {terraceGarden} from '../bqu-gardens.js';
import {fulinPatio} from '../bqu-patios.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const near=(a,b)=>assert.ok(Math.abs(a-b)<.012,a+' vs '+b);

test('the two arch rows retain each ridge and close the exposed sides of the upper setback',()=>{
  const match=frontageIndex(W.D,roofs),B=new W.Buf(),R=new W.Buf();
  let homes=0,twins=0,sides=0,pairs=0;
  for(const t of roofs){
    const row=match(t);
    if(row?.kind!=='aqu'&&row?.kind!=='bqu')continue;
    const {s}=row;
    B.nv=R.nv=B.ni=R.ni=0;
    compactTerrace(row,t,B,R,W.ground,W.lin,{'.':'#bbb'});
    const pos=(buf,i)=>{
      const [x,y,z]=buf.P.subarray(3*i,3*i+3);
      return [x-s.x,y-t.lo,(z-s.z-(x-s.x)*s.slope)*s.side];
    };
    assert.equal(t.floors,3);
    const twin=s.width>=7;
    assert.equal(B.nv,twin?14:8);
    if(twin){
      assert.deepEqual([...B.I.slice(6,18)],[4,5,6,4,6,7,8,5,6,8,6,9]);
      near(pos(B,5)[0],0);near(pos(B,6)[0],0);
      assert.equal(B.U[10],.25);assert.equal(B.U[12],.25);
    }
    near(pos(B,0)[2],11.4);
    near(pos(B,B.nv-5)[1],7.25);
    for(let i=B.nv-4;i<B.nv;i++)near(pos(B,i)[2],9.23);
    for(let i=0;i<8;i++){
      const [,h,v]=pos(R,i);
      if(i%4>=2){near(v,4.67);near(h,t.top-t.lo)}
      else near(v,i<4?0:9.23);
    }
    for(let i=8;i<12;i++)near(pos(R,i)[1],7.25);
    const exposed=[row.west,row.east].filter(h=>h==null||h<s.base).length;
    assert.ok([12+5*exposed,16+5*exposed].includes(R.nv));
    if(R.nv===16+5*exposed&&pos(R,R.nv-2)[0]>s.width/2){
      pairs++;
      assert.ok(!twin&&row.door>0&&row.east!=null&&!s.last);
      assert.ok(Math.abs(row.east-s.base)<.12);
      const l=pos(R,R.nv-4),r=pos(R,R.nv-2);
      near(l[0]+r[0],s.width);
      assert.ok(l[0]<row.door&&r[0]>s.width-row.door);
      near(l[1],2.983);near(r[1],2.74);
    }
    R.orient();
    for(let i=18;i<18+15*exposed;i+=3){
      const [a,b,c]=Array.from(R.I.subarray(i,i+3),j=>pos(R,j));
      near(a[0],b[0]);near(a[0],c[0]);
      assert.ok(Math.abs((b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]))>.05);
    }
    homes++;sides+=exposed;if(twin)twins++;
  }
  assert.equal(homes,1773);
  assert.ok(sides>1800);assert.equal(twins,92);assert.equal(pairs,104);
});

test('short exposed rails and taller translucent screens follow the numbered street approaches',()=>{
  const A=W.D.aqu.sites,B=W.D.bqu.sites;
  assert.ok(A.filter(s=>s.road===693).every(s=>terraceGarden(s)==='open'));
  const east=B.filter(s=>s.road===251&&s.x>690&&s.x<818);
  assert.ok(east.length>14&&east.every(s=>terraceGarden(s)==='screen'));
  assert.ok(B.filter(s=>s.road===251&&s.x<690).every(s=>terraceGarden(s)==='open'));
  assert.deepEqual(B.map(fulinPatio).filter(Boolean),['glass','tiles','canvas']);
  assert.ok(A.every(s=>!fulinPatio(s)));
  for(const s of [A[399],A[585],A[586],B[247],B[248]])assert.equal(terraceGarden(s),undefined);
});
