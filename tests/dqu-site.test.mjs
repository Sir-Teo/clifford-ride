import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {dquSiteIndex,dquEntrances} from '../dqu-site.js';
import {dquSide} from '../dqu-side.js';

const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const data=load('../data/world.json');
W.setData(data);
W.prepRoads();
const plans=dquSiteIndex(data,W),rows=[...plans.values()];
const {buildings}=data;

test('cover all 300 D区 records exactly once and join only complete shared walls',()=>{
  const source=load('../docs/footprint-sources.json').osm.filter(r=>r[6]===13);
  assert.equal(source.length,300);
  assert.equal(plans.size,249);
  assert.equal(plans.skipped.size,51);
  assert.deepEqual(rows.flatMap(t=>t.members).sort((a,b)=>a-b),source.map(r=>r[0]));
  const singles=[];
  for(const [owner,{members,p,cz,door,fronts}] of plans){
    const [a,b]=members;
    assert.equal(owner,buildings[a]);
    assert.ok(!plans.skipped.has(owner));
    assert.ok(p.reduce((area,[x,z],i)=>{
      const [u,v]=p[(i+1)%p.length];
      return area+x*v-u*z;
    },0)<0);
    if(members.length===1){
      assert.deepEqual(p,W.pts(owner[4]));
      if(cz>90)singles.push(a);
      continue;
    }
    assert.equal(members.length,2);
    assert.ok(cz>90&&plans.skipped.has(buildings[b])&&!plans.has(buildings[b]));
    const A=W.pts(owner[4]),B=W.pts(buildings[b][4]);
    const shared=A.filter(v=>B.some(q=>v[0]===q[0]&&v[1]===q[1]));
    assert.equal(shared.length,2);
    assert.ok(Math.abs(shared[0][1]-shared[1][1])>10);
    const centre=fronts?{x:(door.x+fronts[1].door.x)/2,z:(door.z+fronts[1].door.z)/2}:door;
    assert.ok(shared.some(([x,z])=>Math.hypot(x-centre.x,z-centre.z)<.08));
    assert.deepEqual(p.map(String).sort(),A.concat(B).map(String)
      .filter(v=>!shared.map(String).includes(v)).sort());
  }
  assert.deepEqual(singles,[1185,1189,1196,1221,1255]);
});

test('centre each portal, clear every mapped approach and leave two southern fronts unnamed',()=>{
  assert.deepEqual(rows.filter(t=>t.fallback).map(t=>t.members),[[1165,1172],[1166,1167]]);
  const counts=new Map();
  const shells=buildings.map(b=>W.pts(b[4])).filter(p=>
    p.some(([x,z])=>x>850&&x<1390&&z> -90&&z<230));
  for(const {door:e,edges,frontEdge,street,roadIndex,base,fallback} of rows.flatMap(dquEntrances)){
    assert.equal(e.edge,frontEdge);
    const f=edges[frontEdge];
    assert.equal(f.kind,'front');
    assert.equal(f.count,f.length>=11.55?5:3);
    assert.ok(e.width>=2.32-1e-6&&e.bay===(f.count-1)/2);
    assert.ok(e.y<=base&&e.y>e.grade&&e.steps>=1&&e.steps<=3);
    assert.ok((e.y-e.grade)/e.steps<=.17);
    assert.ok(e.depth>e.run&&(Math.abs(e.x-1214.95)<.01?e.run>=1.36:e.run===1.37));
    assert.ok(e.gardenDepth===0||e.gardenDepth>=1.55&&e.gardenDepth<=2.6);
    if(fallback){
      assert.equal(street,null);
      assert.equal(roadIndex,null);
      assert.ok(e.nz>.99);
    }else{
      const r=W.roads[roadIndex];
      assert.equal(r.n,street);
      counts.set(street,(counts.get(street)||0)+1);
      // Follow the doorway normal to the actual lane centreline.
      assert.ok(r.p.some(([x,z],i)=>{
        if(!i)return false;
        const [a,b]=r.p[i-1],u=x-a,v=z-b;
        const k=((e.x-a)*e.dx+(e.z-b)*e.dz)/(u*e.dx+v*e.dz);
        const d=(a+k*u-e.x)*e.nx+(b+k*v-e.z)*e.nz;
        return k>=0&&k<=1&&d>0&&d<23;
      }));
    }
    for(const wall of edges){
      for(let q=0;q<wall.count;q++){
        const d=wall.projectDepth[q];
        if(wall.kind==='party')assert.equal(d,0);
        if(d<.1)continue;
        for(const j of [.05,.5,.95]){
          const u=(q+j)*wall.width,x=wall.x+u*wall.dx-d*wall.dz,z=wall.z+u*wall.dz+d*wall.dx;
          assert.ok(!shells.some(p=>W.inside(p,x,z)));
          assert.ok(W.roadGap(x,z)>.15);
        }
      }
    }
  }
  assert.deepEqual(Object.fromEntries(counts),{'福华十六街':20,'福华十七街':63,'福华十八街':66,
    '绿怡南路':54,'福华二十街':26,'福华二十一街':8,'祈福天湖路':14});
  const removed=data.items.filter(([x,z,k])=>plans.blocksItem({x:x/10,z:z/10,k}));
  assert.deepEqual([0,1,2,3,4].map(k=>removed.filter(o=>o[2]===k).length),[64,6,561,0,0]);
});

test('only the 120 exposed ends receive pipework, service shelves and condenser instances',()=>{
  let sides=0,triangles=0,units=0;
  for(const {members:[bi],p,edges,base} of rows)for(const edge of edges){
    const batches={},fits=[];
    const lo=Math.min(...p.map(v=>W.ground(...v)))-.6;
    dquSide(edge,{bi,lo,base,buf:m=>batches[m]??=new W.Buf(),fits,rng:W.rng,lin:W.lin});
    if(edge.kind!=='side'){
      assert.equal(fits.length,0);
      assert.equal(Object.keys(batches).length,0);
      continue;
    }
    sides++;
    units+=fits.length;
    for(const f of fits){
      assert.equal(f[0],3);
      assert.ok(f.flat().every(Number.isFinite));
      assert.ok(f[2]>base&&f[2]<base+12.4);
    }
    const b=batches.plain,ys=b.P.slice(0,b.nv*3).filter((_,i)=>i%3===1);
    assert.ok(Math.abs(Math.min(...ys)-lo)<1e-5);
    assert.ok(Math.abs(Math.max(...ys)-base-13.13)<1e-5);
    for(const {P,N,I,ni} of Object.values(batches)){
      triangles+=ni/3;
      for(let i=0;i<ni;i+=3){
        const a=I[i],delta=q=>[0,1,2].map(j=>P[q*3+j]-P[a*3+j]);
        const u=delta(I[i+1]),v=delta(I[i+2]);
        const dot=[0,1,2].reduce((s,k)=>{
          const l=(k+1)%3,r=(k+2)%3;
          return s+N[a*4+k]*(u[l]*v[r]-u[r]*v[l]);
        },0);
        assert.ok(dot>0);
      }
    }
  }
  assert.equal(sides,120);
  assert.ok(units>400&&units<800);
  assert.ok(triangles<50000);
});
