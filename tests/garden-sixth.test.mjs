import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {rowGardens,villas,gardenTrees} from '../garden-lane.js';
import {gardenApproaches,gardenRowGateX,gardenRowGateHalf,gardenRowFrontage} from '../garden-row-frontage.js';
import {frontage} from '../compact-frontages.js';
import {sixthVerandas} from '../garden-sixth.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();

test('208 garden gates meet their lowered kerb and both profiles follow the same splay',()=>{
  const lift=gardenApproaches(rowGardens,W.roadGap);
  assert.equal(rowGardens.length,208);
  for(const g of rowGardens){
    const x=gardenRowGateX(g),h=gardenRowGateHalf(g),z=g.edge,f=g.front;
    const run=W.roadGap(x,z)-.145;
    const raw=[],noop=()=>{},capture={quad:(a,b,c,d)=>raw.push(a,b,c,d)};
    const env={ground:W.ground,roadGap:W.roadGap,lin:W.lin,box:noop,walls:[],
      buf:k=>k==='pave'||k==='gardenTile'?capture:new W.Buf()};
    const block=villas.find(v=>v===g||v.quarters?.includes(g));
    gardenRowFrontage(env,g,Math.max(...block.p.map(p=>W.ground(...p)))+.19);
    const detailed=raw.splice(0);
    const path=new W.Buf();
    frontage({kind:'garden',s:g},{},new W.Buf(),path,env);
    for(let i=0;i<path.nv;i++)raw.push(path.P.slice(3*i,3*i+3));
    for(const d of [0,run*.5,run]){
      const t=d/run;
      for(const side of [-1,1]){
        const X=x+side*(h+.16*t),Z=z+f*d,H=.078+.052*t;
        assert.ok(Math.abs(lift(X-side*.001,Z)-H)<.0001);
        assert.equal(lift(X+side*.01,Z),0);
        if(d===run*.5)continue;
        for(const points of [raw,detailed])assert.ok(points.some(([a,y,b])=>
          Math.hypot(a-X,b-Z)<.0001&&Math.abs(y-W.ground(X,Z)-H)<.0001),[g.seed,X,Z]);
      }
    }
    assert.equal(lift(x,z+f*(run+.144)),.13);
    assert.equal(lift(x,z+f*(run+.2)),0);
  }
});

test('sixth street arch sits on both piers and the side covers stay clear of the ground',()=>{
  const row=villas.filter(q=>q.row===20),g=row[1].quarters[3];
  const gate=gardenRowGateX(g),h=gardenRowGateHalf(g);
  const tree=gardenTrees.find(t=>t.k===0&&Math.abs(t.x-g.x-2.83)<.01&&Math.abs(t.z-g.edge)<1);
  assert.ok(tree&&tree.s<.5&&tree.x>gate+h+1);
  for(const compact of [true,false]){
    let triangles=0;
    for(const v of row){
      const mesh=new W.Buf();
      sixthVerandas({buf:k=>{assert.equal(k,'metal');return mesh},lin:W.lin},v,9.577,8.18,6.38,compact);
      triangles+=mesh.ni/3;
      assert.equal(mesh.nv>0,v.rowPlan.column<2);
      const supports=new Set();
      for(let i=0;i<mesh.nv;i++){
        const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
        assert.ok(Number.isFinite(x+y+z)&&z<g.edge+.06&&y>0);
        if(z>g.edge-.06&&y<1.2){
          const d=Math.abs(x-gate);
          assert.ok(d>h&&d<h+.334);
          supports.add(Math.sign(x-gate));
        }
        if(x>v.x+8.31)assert.ok(y>3);
      }
      if(v===row[1])assert.equal(supports.size,2);
    }
    assert.ok(triangles<=(compact?410:515));
  }
});

test('compact inner paving reaches each villa or the Ninth Street stair without duplicate partitions',()=>{
  let gates=0,partitions=0,stairs=0;
  for(const s of villas.filter(v=>v.quarters||v.rowPlan)){
    const path=new W.Buf(),walls=[],plots=s.quarters??[s];
    frontage({kind:'garden',s},{},new W.Buf(),path,{...W,walls});
    assert.equal(path.nv,plots.length*6);
    assert.equal(path.ni,plots.length*12);
    const dividers=walls.filter(([x,,X])=>x===X&&Math.abs(x-s.x)<.001);
    assert.equal(dividers.length,s.quarters?2:0);
    partitions+=dividers.length;
    for(const [i,g] of plots.entries()){
      const ninth=g.row===17||g.row===18&&g.front<0;
      const x=g.x+g.front*g.rowPlan.mirror*(g.rowPlan.jamb-1.18)/2;
      const z=ninth?g.edge-g.front*1.96:g.z+g.front*(g.partition?6.5:4.3);
      const end=18*i+12;
      assert.ok(Math.abs((path.P[end]+path.P[end+3])/2-x)<.0001);
      for(const k of [end+2,end+5])assert.ok(Math.abs(path.P[k]-z)<.0001);
      if(ninth)stairs++;
      gates++;
    }
    // Sample the actual two sloping triangles, including their diagonal.
    for(let i=0;i<path.ni;i+=3){
      const [a,b,c]=Array.from(path.I.subarray(i,i+3),k=>path.P.slice(3*k,3*k+3));
      for(let j=0;j<=10;j++)for(let k=0;k<=10-j;k++){
        const at=m=>a[m]+((b[m]-a[m])*j+(c[m]-a[m])*k)/10;
        const lift=at(1)-W.ground(at(0),at(2));
        assert.ok(lift>.015&&lift<.155,JSON.stringify([s.seed,lift]));
      }
    }
  }
  assert.deepEqual([gates,stairs,partitions],[208,14,56]);
});
