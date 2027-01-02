import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {Vector3,MeshStandardMaterial} from '../lib/three.module.min.js';
import {academyEntrance} from '../academy-entrance.js';
import {academyFront} from '../academy-front.js';
import {collegeGates} from '../college-gates.js';
import {collegeVerges} from '../college-verges.js';
import {cuihuGates} from '../cuihu-gates.js';
import {schoolGatehouses} from '../landmarks.js';
import {walkAxis} from '../academy-drive-grade.js';

W.setData(data);W.prepRoads();
const ring=W.pts(data.estate[0]);
for(const compact of [true,false])test('学院路 planting fits the footways in '+(compact?'compact':'full'),()=>{
  const noop=()=>{},batches={},sheets=[];
  const g=new Proxy({},{get:(o,k)=>o[k]??noop});
  const site={...W,compact,mats:{white:new MeshStandardMaterial({vertexColors:true})},
    cv:(w,h)=>{sheets.push([w,h]);return [{},g]},tx:e=>e,
    box:noop,beam:noop,ball:noop,cyl:noop,put:noop,at:noop,fence:noop,sign:noop,
    V:(...v)=>new Vector3(...v),solid:noop,
    buf:(m,x,z)=>batches[m==='vergeSprays'&&(x>256||x>253&&z< -184)?(z< -298?'gate5':z< -184?'piers':z< -172||z> -135?'royal':'island'):m]??=new W.Buf()};
  academyEntrance(site,schoolGatehouses);
  collegeGates(site);academyFront(site);collegeVerges(site);cuihuGates(site);
  const b=batches.vergeSprays;
  // One shared leaf atlas and the two sizes of flagstones at Gate 5.
  assert.deepEqual(sheets,[[512,512],[256,256]]);
  const flags=batches.wicketPaving;
  let outside=0,inside=0;
  for(let i=0;i<flags.nv;i++){
    const [x,y,z]=flags.P.subarray(3*i,3*i+3),[u,v]=flags.U.subarray(2*i,2*i+2);
    assert.ok(Math.abs(y-W.ground(x,z)-.148)<.001);
    assert.ok(Math.abs(x-253.2-u*(u<0?6.432:1.368))<.001);
    if(u<0)outside++;
    if(u>0)inside++;
    if(Math.abs(u)>.001)assert.ok(Math.abs(z+304.21-v*(u<0?3.42:1.368))<.001);
  }
  assert.ok(outside&&inside);
  assert.ok(b.ni>0&&b.ni/3<32768);
  const stretches=new Set();
  for(let i=0;i<b.nv;i++){
    const x=b.P[3*i],y=b.P[3*i+1],z=b.P[3*i+2],h=y-W.ground(x,z);
    const creeper=x<232.2&&z>-404&&z<-396; // over the eaves of booth 28
    assert.ok(x>(creeper?227:230)&&x<(z>=-175&&z<=-134?255.2:z>-185&&z<-178?256:252)&&z> -579&&z<358&&h>-.1&&h<(creeper?3.5:2.6),[x,z,h].join());
    stretches.add(z< -400?'north':x>244&&z>=-175&&z<=-134?'school':z>300?'south':'other');
    // The gate walk is 3.48 m across. Allow another 20 cm free on each side.
    if(x>244&&z>=-175&&z<=-134)assert.ok(Math.abs(z-walkAxis(x))>1.94);
    assert.ok(W.inside(ring,x,z));
    if(x<238)assert.ok((z< -540||z> -514)&&(z< -129||z> -127.9));
  }
  assert.deepEqual(stretches,new Set(['school','north','south','other']));
  assert.ok(b.U.subarray(0,b.nv*2).every(v=>v>=0&&v<=1));
  // The new crowns are on the lawn inside the school. Their leaf mesh
  // shares the street texture, with separate height and triangle limits.
  const palm=batches.island;
  assert.ok(palm.ni/3>1620&&palm.ni/3<(compact?3400:5000));
  const banks=new Set();
  for(let i=0;i<palm.nv;i++){
    const [x,y,z]=palm.P.subarray(3*i,3*i+3),h=y-W.ground(x,z);
    assert.ok(x>263.7&&x<272&&z> -170&&z< -140&&W.inside(ring,x,z));
    assert.ok(h>-.1&&h<10.8);
    if(h>4)banks.add(Math.sign(z-walkAxis(x)));
    else if(h<2.8)assert.ok(Math.abs(z-walkAxis(x))>2);
  }
  assert.equal(banks.size,2);
  assert.ok(palm.U.subarray(0,palm.nv*2).every(v=>v>=0&&v<=1));
  // One royal palm beside each drive, clear of the loop road.
  const tall=batches.royal,stems=new Set();
  for(let i=0;i<tall.nv;i++){
    const [x,,z]=tall.P.subarray(3*i,3*i+3);
    assert.ok(x>266&&x<276&&Math.min(Math.abs(z+179),Math.abs(z+126.5))<4);
    stems.add(z< -150);
  }
  assert.equal(stems.size,2);
  const avenue=batches.gate5;
  assert.ok(avenue.ni>0&&avenue.ni/3<1800);
  const sides=new Set();
  for(let i=0;i<avenue.nv;i++){
    const [x,y,z]=avenue.P.subarray(i*3,i*3+3),h=y-W.ground(x,z);
    assert.ok(x>255&&x<274&&z> -315&&z< -303.8&&h>-.13&&h<1.5);
    assert.ok(W.inside(ring,x,z)&&Math.abs(z+308.5)>2.15);
    sides.add(Math.sign(z+308.5));
  }
  assert.equal(sides.size,2);
});
