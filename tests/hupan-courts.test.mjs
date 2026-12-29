import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {compactHupanCourt,gardenBays} from '../compact-hupan-courts.js';
import {hupanDeckTint,hupanYard} from '../hupan-east.js';
import {fitHupan} from '../hupan-site.js';
import {hupanPathFloor} from '../hupan-paths.js';
import {crossingTiles,warningStrip,zebraCrossings} from '../tactile.js';
import {passageLift,passageCut} from '../lakeview-passage.js';

W.setData(data);
W.prepRoads();
const sites=W.D.hupan.sites.map(s=>fitHupan(s,W.ground));

test('compact courts retain the surveyed pools, graded walls and east rooflights',()=>{
  const cells={},walls=[],buf=m=>cells[m]??=new W.Buf(),tints=new Set();
  let count=0;
  for(const s of sites){
    const start=buf('white').nv;
    compactHupanCourt({walls,buf,lin:W.lin},s);
    if(s.front<0){
      let high=-Infinity;
      for(let i=0;i<cells.plain.nv;i++)if(Math.abs(cells.plain.P[3*i+2]-s.z)<s.width/2)
        high=Math.max(high,cells.plain.P[3*i+1]);
      assert.ok(high>s.base+10.7);
      tints.add(hupanDeckTint(s.index));
    }
    assert.ok(walls.some(([x,z,X,Z])=>x===s.outer&&X===s.outer&&z<s.z&&Z>s.z));
    if(!s.pool)continue;
    count++;
    assert.equal(cells.white.nv-start,s.pool.p.length);
    for(const [i,[x,z]] of s.pool.p.entries()){
      const n=3*(i+start),[u,y,v]=cells.white.P.subarray(n,n+3);
      assert.ok(Math.hypot(x-u,z-v)<.0001);
      assert.ok(y>W.ground(x,z)+.18&&Math.abs(y-s.base-s.deck-.033)<.001);
    }
  }
  assert.equal(count,46);
  assert.equal(tints.size,4);
  assert.equal(hupanYard(sites.at(-1))[0],'hedge');
  let triangles=0;
  for(const b of Object.values(cells)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    triangles+=b.ni/3;
  }
  assert.ok(triangles<=2600,triangles);
});

test('both northern pergolas join their existing passage and kerb with no parked car or trunk',()=>{
  const floor=hupanPathFloor(sites,W.roads,W.ground);
  for(const centre of [x=>441.9+(238.2-x)*.8/51.5,()=>524.3]){
    const z=centre(222);
    // At the grade break the through path interpolates the two edge
    // vertices, while the spur samples the terrain at the centre.
    assert.ok(Math.abs(floor(222,z)-W.ground(222,z)-passageLift(222,z))<.003);
    assert.ok(passageCut(233.5,z,621)&&!passageCut(242.5,z,621));
    for(let x=222;x<=233.6;x+=.1){
      for(const d of [-.65,0,.65])assert.ok(passageLift(x,centre(x)+d)>.07);
    }
    for(const [x,v,k] of W.D.items)if(x>=2220&&x<=2380&&k!==2)
      assert.ok(Math.abs(v/10-centre(x/10))>(k===4?3.9:1.4));
  }
});

test('the two villa entrances preserve both approaches and all eligible warning tiles',()=>{
  const road=W.roads[621],clear=()=>false,cut=W.kerbCuts(W.D.bays);
  const marks=zebraCrossings(W.roads).get(road);
  assert.ok(marks.includes(68.4)&&marks.includes(166.2));
  for(const d of [68.4,166.2])for(const side of [-1,1]){
    // The normal slope filter still applies. The new paths must never
    // suppress a warning strip that the existing street can support.
    assert.deepEqual(warningStrip(road,d,side,cut,clear),warningStrip(road,d,side,clear,clear));
    for(let j=-20;j<=20;j++){
      const [x,z,tx,tz]=W.at(road,d+j*.1),reach=(road.w/2+1.25)*side;
      const u=x-tz*reach,v=z+tx*reach;
      assert.ok(!passageCut(u,v,621)&&!passageLift(u,v));
    }
  }
  const tiles=crossingTiles(new Map([[road,[166.2]]]),W.D,clear);
  assert.equal(tiles.geometry.attributes.position.count,8);
});

test('the blue basin has two lobes, a narrow waist and an inset ring',()=>{
  const s=sites.find(t=>t.front<0&&t.index===11),{p}=s.pool;
  const upper=p.slice(0,13);
  assert.ok(upper[6][1]>upper[4][1]+.5&&upper[6][1]>upper[8][1]+.5);
  const cells={},buf=m=>cells[m]??=new W.Buf(),walls=[];
  compactHupanCourt({buf,lin:W.lin,walls},s);
  let vertices=0;
  const mesh=cells.plain;
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
    if(Math.abs(y-s.base-s.deck-.061)>.001)continue;
    assert.ok(W.inside(p,x,z));
    vertices++;
  }
  assert.equal(vertices,40);
  for(const [x,z] of p)assert.ok(walls.some(([a,b])=>a===x&&b===z));
});

test('both garden bays stay above the ground floor and behind the pool edge',()=>{
  for(const s of sites.filter(t=>t.front<0&&t.group===2)){
    const body=new W.Buf(),glass=new W.Buf();
    const x=s.x+s.depth*.5+1.8,roof=s.base+10.3;
    gardenBays(body,glass,s,x,roof,4,W.lin);
    assert.ok(glass.nv>0&&(body.ni+glass.ni)/3<140);
    for(const m of [body,glass])for(let i=0;i<m.nv;i++){
      const [X,y,z]=m.P.subarray(3*i,3*i+3);
      assert.ok(X>=x-.001&&X<s.pool.bounds[0]-.2);
      assert.ok(y>s.base+3&&y<=roof);
      assert.ok(Math.abs(z-s.z)<s.width/2);
    }
  }
});
