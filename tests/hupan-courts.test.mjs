import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {compactHupanCourt} from '../compact-hupan-courts.js';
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
