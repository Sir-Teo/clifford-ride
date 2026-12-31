import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {yihuBendSite,bendGarden} from '../yihu-bend.js';
import {atBend,bendLift,bendRoof,bendRing,approach,enclosure,east} from '../yihu-bend-plan.js';
import {segmentDistance} from '../navigation.js';
import {mapFootprints} from '../ride-charts.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z),[x,z].join());
}

test('the narrow roof at 倚湖湾 is inside both the neighbourhood and estate',()=>{
  const zone=W.pts(data.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3]);
  for(const [x,z] of bendRing){
    inside(x,z);
    assert.ok(W.inside(zone,x,z));
    assert.ok(W.roadGap(x,z)>2);
  }
  assert.ok(atBend(W.D));
  assert.ok(!atBend({...W.D,yihuBend:undefined}));
  const i=map.footprints.findIndex(t=>t.join()===bendRing.join());
  assert.ok(i>=0);
  assert.equal(map.D.floorsByRoof[i],2);
  assert.deepEqual(mapFootprints(W)[i],bendRing);
  assert.equal(bendRoof(W.ground).name,'');
});

for(const compact of [true,false])test((compact?'compact':'full')+' louvres, door vents, lamps and wall stay within the estate and clear of the rider',()=>{
  const boxes=[],solids=[],walls=[],tops=[],signs=[],cells={},plates=[];
  const part=(m,x,y,z,w,h,d,c,angle=0)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      inside(x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle));
    boxes.push([x,z,w,h,d,c]);
    if(c==='#dd9e30')plates.push({x,y,z,w,h,d});
  };
  const site={...W,walls,tops,mats:{},buf:m=>cells[m]??=new W.Buf(),box:part,
    sign:(...args)=>signs.push(args),solid:(...q)=>solids.push(q),
    cyl:(_,x,y,z)=>inside(x,z),ball:(_,x,y,z)=>inside(x,z),V:(...q)=>new T.Vector3(...q),
    beam:(_,p,q)=>{inside(p.x,p.z);inside(q.x,q.z)}};
  yihuBendSite(site,compact);
  assert.deepEqual(tops,[bendRoof(W.ground)]);
  assert.equal(signs.length,1);
  assert.equal(plates.length,6);
  const {P,N,nv}=cells.plain;
  for(const {x,y,z,w,h,d} of plates){
    assert.ok(x-w/2<=east+.005&&x+w/2>east+.005);
    assert.ok(h/d>.84&&h/d<1.1);
    let marks=0;
    for(let i=0;i<nv;i+=4){
      const [X,Y,Z]=P.subarray(i*3,i*3+3);
      if(Math.abs(Z-z)>d/2||Y<y||Y>y+h)continue;
      assert.ok(X>x+w/2&&X<x+w/2+.006&&N[i*4]===127);
      assert.ok(P[(i+2)*3+1]<y+h&&P[(i+2)*3+2]<z+d/2);
      marks++;
    }
    assert.equal(marks,13);
  }
  const blades=cells.metal;
  const light=W.lin('#b5b1a3')[0]*32768;
  let lower=0;
  for(let i=0;i<blades.nv;i+=4)if(blades.C[i*4]>=light-1)lower++;
  assert.equal(lower,120);
  assert.ok(cells.metal.nv>1400);
  for(const b of Object.values(cells)){
    for(let i=0;i<b.nv;i++)inside(b.P[3*i],b.P[3*i+2]);
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  }
  assert.equal(walls.length,enclosure.length+5);
  for(const [x,z] of solids)assert.ok(W.roadGap(x,z)>.5,[x,z].join());
  for(const w of walls)for(let j=0;j<=20;j++){
    const x=w[0]+(w[2]-w[0])*j/20,z=w[1]+(w[3]-w[1])*j/20;
    assert.ok(W.roadGap(x,z)>1);
  }
});

test('the short concrete service path meets the kerb opening without crossing the hedge',()=>{
  const r=W.roads[19],cut=W.kerbCuts(W.D.bays),plants=bendGarden();
  for(const {x,z} of plants){
    inside(x,z);
    assert.ok(!W.inside(bendRing,x,z)&&W.roadGap(x,z)>.45&&!bendLift(x,z));
    for(let i=1;i<approach.length;i++)
      assert.ok(segmentDistance(x,z,approach[i-1],approach[i])>1.17);
  }
  let open=false;
  for(let i=1;i<approach.length;i++)for(let j=0;j<=80;j++){
    const [a,b]=approach[i-1],[c,d]=approach[i];
    const x=a+(c-a)*j/80,z=b+(d-b)*j/80;
    assert.ok(bendLift(x,z)>.09);
    if(Math.abs(W.roadGap(x,z))<.05){
      assert.ok(cut(x,z,r,.01));open=true;
    }
  }
  assert.ok(open);
});
