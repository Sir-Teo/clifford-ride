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
    V:(...v)=>new Vector3(...v),solid:noop,buf:m=>batches[m]??=new W.Buf()};
  academyEntrance(site,schoolGatehouses);
  collegeGates(site);academyFront(site);collegeVerges(site);cuihuGates(site);
  const b=batches.vergeSprays;
  assert.deepEqual(sheets,[[512,512]]);
  assert.ok(b.ni>0&&b.ni/3<32768);
  const stretches=new Set();
  for(let i=0;i<b.nv;i++){
    const x=b.P[3*i],y=b.P[3*i+1],z=b.P[3*i+2],h=y-W.ground(x,z);
    assert.ok(x>230&&x<252&&z> -579&&z<358&&h>-.1&&h<2.6);
    stretches.add(z< -400?'north':x>244&&z>=-175&&z<=-134?'school':z>300?'south':'other');
    // The gate walk is 3.48 m across. Allow another 20 cm free on each side.
    if(x>244&&z>=-175&&z<=-134)assert.ok(Math.abs(z-walkAxis(x))>1.94);
    assert.ok(W.inside(ring,x,z));
    if(x<238)assert.ok((z< -540||z> -514)&&(z< -129||z> -127.9));
  }
  assert.deepEqual(stretches,new Set(['school','north','south','other']));
  assert.ok(b.U.subarray(0,b.nv*2).every(v=>v>=0&&v<=1));
});
