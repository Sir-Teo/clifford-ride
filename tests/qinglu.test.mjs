import {northFront} from '../cuiyi-seventeen-north.js';
import {seventeenFront} from '../cuiyi-seventeen-front.js';
import {sixteenHood} from '../cuiyi-sixteen-west.js';
import {tenthTrees,tenthShade} from '../luyi-ten.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {qingyiSite} from '../qingyi-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {gardenLook} from '../garden-lane.js';
import {luyiNineSite} from '../luyi-nine.js';
import {qingluCanopy} from '../qinglu-canopy.js';
import {qingyiPlates,qingluDoors} from '../qinglu-doors.js';
import {walkupPanels} from '../diewu-elevation.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
const {osm}=JSON.parse(readFileSync(new URL('../docs/footprint-sources.json',import.meta.url)));
W.setData(data);W.prepRoads();
const {roads,ground,roadGap,pts}=W;
const pairs=cuiyiIndex(data.buildings,roads);
const rows=luyiSiteIndex(data,{ground,roadGap});
const area=p=>p.reduce((s,[x,z],i)=>{
  const [u,v]=p[(i+1)%p.length];return s+x*v-z*u;
},0)/2;
const tops=data.buildings.flatMap((b,i)=>{
  const pair=pairs.get(b);
  if(pair&&pair.owner!==b)return [];
  const p=pair?.p||pts(b[4]),cuiyi=pair?.site,qingyi=qingyiSite(b,roads),luyi=rows.get(b);
  if(!cuiyi&&!qingyi&&!luyi)return [{p}];
  if(area(p)>0)p.reverse();
  let high=-Infinity;
  for(const [j,[x,z]] of p.entries()){
    const [u,v]=p[(j+1)%p.length],count=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let k=0;k<count;k++)high=Math.max(high,ground(x+(u-x)*k/count,z+(v-z)*k/count));
  }
  return [{i,p,qingyi,cuiyi,luyi,lo:high+.25}];
});
const blocked=planDiewuDoors(tops,{ground,roadGap,items:data.items});
const sites=tops.filter(t=>t.qingyi||t.cuiyi||t.luyi);

test('74 shared walls close 148 records, leaving the shallow rows and outlier untouched',()=>{
  assert.equal(pairs.size,148);
  const ledger=osm.filter(row=>row[6]===34);
  const expected=ledger.filter(([i])=>!rows.has(data.buildings[i])&&i!==843);
  assert.equal(expected.length,148);
  assert.ok(expected.every(([i,,,,,,,,levels])=>levels==='4'&&pairs.has(data.buildings[i])));
  assert.equal(pairs.has(data.buildings[843]),false);
  for(const pair of new Set(pairs.values())){
    const [a,b]=pair.members.map(i=>data.buildings[i]);
    assert.equal(pairs.get(a),pairs.get(b));
    const A=pts(a[4]),B=pts(b[4]);
    const seam=A.filter(([x,z])=>B.some(([u,v])=>u===x&&v===z));
    assert.equal(seam.length,2);
    assert.ok(Math.abs(seam[0][1]-seam[1][1])>=14);
    assert.equal(pair.p.length,A.length+B.length-4);
    assert.ok(area(pair.p)<0);
    // Omitted seam endpoints differ slightly from the interpolated line
    // because the source vertices were rounded to decimetres.
    assert.ok(Math.abs(area(pair.p)+Math.abs(area(A))+Math.abs(area(B)))<2.4);
    assert.equal(cuiyiIndex([a],roads).size,0);
    const changed=b.slice();changed[1]++;
    assert.equal(cuiyiIndex([a,changed],roads).size,0);
  }
});

test('all 585 plans have a primary stair, matching level and independent window lighting',()=>{
  assert.equal(sites.length,585);
  const mats=new Map(),buf=m=>{
    if(!mats.has(m))mats.set(m,new W.Buf());
    return mats.get(m);
  };
  const fits=[];
  for(const t of sites){
    const {luyi,p,lo}=t,door=luyi?.door||t.walkup,F=luyi?4:5;
    assert.ok(door,'door at '+t.i);
    const walls=qingluPlan(p,t);
    assert.equal(walls.flatMap(w=>w.cells).filter(k=>k==='stair').length,[50,51,52,63,64,65,77,78,79,847,848,849].includes(t.i)?2:1);
    assert.equal(walls[door.edge].cells[door.bay],'stair');
    if(!luyi){
      assert.equal(walls[door.edge].cells.filter(k=>k==='balcony').length,2);
      assert.equal(door.bay,(walls[door.edge].cells.length-1)/2);
      assert.equal(door.edge,(t.qingyi||t.cuiyi).frontEdge);
    }
    for(const [i,w] of walls.entries()){
      assert.equal(w.floors,F);
      if(w.party)assert.ok(w.cells.every(k=>k==='solid'));
      const detail={a:p[i],b:p[(i+1)%p.length],hi:lo,top:lo+3.1*F,par:1,trim:[1,1,1],tint:[1,1,1],
        Q:buf('plain'),buf,bi:t.i,rng:W.rng,cx:0,cz:0,fits};
      if(Math.hypot(detail.a[0]-detail.b[0],detail.a[1]-detail.b[1])<2)continue;
      let rowsDrawn=0;
      walkupPanels(w,detail,{quad(a,b,c,d,n,uv,col,seed){
        assert.ok(Number.isInteger(seed));
        const rows=(uv[2][1]-uv[0][1])*4;
        assert.equal(uv[0][1]%1,.25);
        assert.ok(rows>0&&rows<=3&&Math.abs(c[1]-a[1]-rows*3.1)<1e-5);
        rowsDrawn+=rows;
      }},i);
      assert.equal(rowsDrawn,w.cells.filter(c=>c==='window'||c==='balcony').length*F);
      qingluTrim(w,detail);
    }
  }
  for(const [name,b] of mats){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite),name);
    assert.ok(b.I.subarray(0,b.ni).every(v=>v<b.nv));
  }
  for(const mat of ['crossRail','flowerRail','tile','foyer','cloth'])assert.ok(mats.get(mat).nv>0);
});

test('Qingyi plates retain the exact street and block. Cuiyi has no invented numbers',()=>{
  const addresses=sites.filter(t=>t.qingyi),text=[];
  const plates=qingyiPlates(addresses,{fillRect(){},strokeRect(){},fillText(s){text.push(s)}});
  assert.equal(plates.size,163);
  assert.equal(new Set([...plates.values()].map(String)).size,163);
  for(const [i,t] of addresses.entries()){
    assert.equal(text[2*i],'祈福'+t.qingyi.street);
    assert.equal(text[2*i+1],data.buildings[t.i][3].match(/\d+/)[0]);
    assert.ok(plates.get(t.qingyi.address).flat().every(v=>v>0&&v<1));
  }
  const counts={};
  qingluDoors(sites,{ground,plates,box:(m,x,y,z,w,h,d)=>{
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
  },buf:m=>({quad(a,b,c,d,n,uv){
    assert.ok([a,b,c,d,n,uv].flat(2).every(Number.isFinite));
    counts[m]=(counts[m]||0)+1;
  }})});
  assert.equal(counts.qingyiNumber,163);
  // Twenty-three primary hoods have a twelve-strip clay bed under the glazed tiles.
  const glazed=sites.filter(t=>sixteenHood(t.p,t.cuiyi,t.walkup)||seventeenFront(t.p,t.cuiyi,t.walkup)||northFront(t.p,t.cuiyi,t.walkup));
  assert.equal(glazed.length,23);
  assert.equal(counts.tile-12*glazed.length,74-glazed.length);
});

test('74 shared approaches reach their lane without paving over its edge',()=>{
  const shared=sites.filter(t=>t.cuiyi);
  assert.equal(shared.length,74);
  assert.equal(shared.filter(t=>t.cuiyi.street).length,62);
  for(const {i,cuiyi,walkup} of shared){
    const {roadIndex,street,faces}=cuiyi;
    assert.equal(roads[roadIndex].n||null,street);
    assert.equal(faces[0].edge,walkup.edge);
    assert.equal(faces[0].roadIndex,roadIndex);
    const setback=faces[0].gap-walkup.depth;
    assert.ok(walkup.depth>1.55,'canopy clearance at '+i);
    assert.ok(setback>=.119&&setback<.25,'pavement setback at '+i);
  }
});

test('separate tiled strips close at both ends and continuous runs close at the outer ends',()=>{
  const families=new Set();
  for(const t of sites){
    const {p,lo}=t;
    for(const [i,wall] of qingluPlan(p,t).entries()){
      const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(L<=2)continue;
      const points=[],ends=[],Q={quad(){},get nv(){return points.length},
        v(...p){points.push(p)},tri(...ids){ends.push(ids.map(id=>points[id]))}};
      let roof;
      qingluTrim(wall,{a,b,Q,buf:m=>({quad(...p){if(m==='tile')roof=p}}),
        top:lo+3.1*wall.floors,hi:lo,par:1,trim:[1,1,1],tint:[1,1,1],
        bi:t.i,cx:0,cz:0,rng:W.rng,fits:[]});
      if(!roof){assert.equal(ends.length,0);continue}
      families.add(wall.family);
      // The continuous 十街 tile covers five faces of the same wall.
      // Its four shared joints are checked in qingyi-tenth-ends.test.mjs.
      const sides=wall.service===undefined?[0,1]:wall.service===0?[0]:wall.service===4?[1]:[];
      assert.equal(ends.length,sides.length);
      for(const [index,end] of ends.entries()){
        const side=sides[index];
        for(const point of [roof[side],roof[3-side]])
          assert.ok(end.some(v=>point.every((x,j)=>x===v[j])));
        const dot=(end[0][3]*(b[0]-a[0])+end[0][5]*(b[1]-a[1]))/L;
        assert.ok(side?dot>.999:dot<-.999);
      }
    }
  }
  assert.deepEqual(families,new Set(['cuiyi','luyi','qingyi']));
});

test('the infill trees shade the paired rows without closing any of the approaches',()=>{
  const items=luyiNineSite(data).items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>!blocked(t)&&!rows.blocksItem(t));
  tenthTrees(items);
  const before=items.map(t=>[t.x,t.z,t.k,t.s]);
  assert.deepEqual(qingluCanopy({tops:[],roads,roadGap,rng:W.rng},items),[]);
  const trees=[...tenthShade(),...qingluCanopy({tops,roads,roadGap,rng:W.rng},items)];
  assert.ok(trees.length>=20&&trees.length<=60);
  assert.ok(items.filter(t=>t.growth>1).length>300);
  for(const [i,t] of items.entries()){
    const [x,z,k,s]=before[i];
    assert.equal(t.x,x);
    assert.equal(t.z,z);
    assert.equal(t.k,k);
    if(t.growth===undefined)assert.equal(t.s,s);
    else assert.ok(k===0&&t.s>=s&&t.growth<1.25&&t.x<94);
  }
  for(const [i,t] of trees.entries()){
    assert.ok(roadGap(t.x,t.z)>=.90);
    assert.ok(t.azimuth!=null&&t.stretch>1&&t.c.length===3);
    for(const q of items)if(q.k<2)assert.ok(Math.hypot(q.x-t.x,q.z-t.z)>=6.25);
    for(const q of trees.slice(0,i))assert.ok(Math.hypot(q.x-t.x,q.z-t.z)>=6.25);
    for(const {p,walkup,luyi} of tops){
      assert.ok(!W.inside(p,t.x,t.z));
      const e=walkup??luyi?.door;
      if(!e)continue;
      const x=t.x-e.x,z=t.z-e.z,u=x*e.dx+z*e.dz,v=x*e.nx+z*e.nz;
      if(v<0||v>e.depth+.45)continue;
      for(const [side,run,w] of e.walk??[[0,v,1]]){
        if(Math.abs(v-run)<.66)assert.ok(Math.abs(u-side)>w+.35);
      }
    }
  }
});

test('the pitched entrance stays in front of the camera across 绿怡十二街',()=>{
  const {x,z,yaw,p,d,minD,focus}=gardenLook('#cuiyi');
  assert.ok(d>minD&&minD>10);
  const eye=[x+Math.sin(yaw)*Math.cos(p)*d,z+Math.cos(yaw)*Math.cos(p)*d];
  assert.ok(eye[1]< -304&&eye[1]> -310,'the eye must clear the opposite rooftop');
  assert.ok(!tops.some(t=>W.inside(t.p,...eye)));
  const height=ground(x,z)+focus+Math.sin(p)*d;
  const wall=tops.find(t=>t.i===70);
  assert.ok(height>wall.lo+16&&height<wall.lo+22);
  const row=gardenLook('#lvyi');
  assert.ok(row.minD<row.d&&row.minD*Math.sin(.22)+row.focus>14);
});
