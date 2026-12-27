import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {equPoint} from '../equ-site.js';
import {equPaths} from '../equ-paths.js';
import {equCars} from '../equ-parking.js';
import {hedgeRuns,drawEquHedges} from '../equ-hedges.js';
import {compactEquStairs} from '../equ-stairs.js';
import {frontage} from '../compact-frontages.js';
import {rowDoors} from '../equ-row.js';
import {glazedVerge,terraceFences} from '../equ-gardens.js';

W.setData(data);
W.prepRoads();
const {sites}=W.D.equ,rows=sites.filter(s=>s.side);
const paths=equPaths(sites,W.ground,W.roads),cars=equCars(sites,W.ground,W.roads,paths);

test('clipped hedge edges leave the doors, car envelopes and travel lanes clear',()=>{
  let length=0;
  const hedge=new W.Buf();
  drawEquHedges({ground:W.ground,buf:()=>hedge},sites,paths,cars);
  assert.ok(hedge.nv>9000&&hedge.nv<14000);
  assert.ok(hedge.P.subarray(0,3*hedge.nv).every(Number.isFinite));
  for(const s of rows){
    for(const {l,r,v} of hedgeRuns(s,W.ground,paths,cars)){
      length+=r-l;
      const count=Math.ceil((r-l)/.2);
      for(let i=0;i<=count;i++)for(const d of [-.299,.299]){
        const [x,z]=equPoint(s,l+i*(r-l)/count,v+d);
        assert.ok(paths.clear(x,z,.02));
        assert.ok(W.roadGap(x,z)>2);
        for(const t of cars){
          const X=x-t.x,Z=z-t.z;
          if(Math.abs(X)>4||Math.abs(Z)>4)continue;
          const c=Math.cos(t.s),sn=Math.sin(t.s);
          assert.ok(Math.abs(X*c-Z*sn)>1.2||Math.abs(X*sn+Z*c)>2.6);
        }
      }
    }
  }
  assert.ok(length>750&&length<850);
});

test('seventy shared entrances keep rectangular casements, square porches and two projecting balcony tiers',()=>{
  let count=0,panels=0;
  const cells={},mats={};
  const buf=m=>cells[m]??=new W.Buf();
  for(const s of rows.filter(s=>s.k!=='V')){
    const doors=rowDoors(s,W.ground),boxes=[],walls=[];
    const site={buf,box:(...args)=>boxes.push(args),ground:W.ground,lin:W.lin,walls,mats};
    const B=new W.Buf();
    const top=Math.max(...doors.map(d=>d.base))+12.645;
    frontage({kind:'equ',s},{top,floors:4},B,new W.Buf(),site);
    const k=s.k==='L'?4:2;
    for(const [i,d] of doors.entries()){
      for(let j=0;j<k;j++){
        const p=(i*(k+1)+j)*4;
        for(let m=p;m<p+4;m++)assert.ok(B.U[m*2]>.75&&B.U[m*2]<1);
        assert.ok(Math.abs(B.P[p*3+1]-(d.base-.06))<.001);
      }
      count++;
    }
    compactEquStairs(site,s);
    assert.equal(walls.length,terraceFences(s,doors).length);
    assert.equal(boxes.filter(q=>q[4]===2.49&&q[5]===.133).length,s.n);
    assert.equal(boxes.filter(q=>q[5]===.815&&q[6]===.135).length,s.n*4);
    if(glazedVerge(s))panels+=walls.length;
  }
  assert.equal(count,70);
  assert.ok(panels>50&&mats.equGlass.transparent&&!mats.equGlass.depthWrite);
  assert.equal(cells.equGlass.nv,4*panels);
  for(const b of Object.values(cells))assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
});
