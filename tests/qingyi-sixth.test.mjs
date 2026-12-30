import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSixthPlan} from '../qingyi-sixth-plan.js';
import {qingyiSixth} from '../qingyi-sixth.js';
import {obstructedParking} from '../parking-clearance.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),street=W.roads[78];
const check=(x,z)=>assert.ok(x<=-168&&W.inside(estate,x,z),[x,z]);
const clearance=(x,z,[X,Z,A])=>{
  const u=x-X/10,v=z-Z/10,s=Math.sin(A/100),c=Math.cos(A/100);
  return Math.hypot(Math.max(0,Math.abs(u*s+v*c)-2.6),Math.max(0,Math.abs(u*c-v*s)-1.2));
};

test('original 六街 parking pairs retain their slots, street openings and surrounding canopy',()=>{
  const graded=new Set(),d=qingyiSixthPlan(data,graded);
  assert.equal(d.roads,data.roads);
  assert.equal(d.buildings,data.buildings);
  assert.equal(d.bays.length,data.bays.length);
  assert.equal(d.items.length,data.items.length);
  assert.equal(d.qingyiBays.size,13);
  assert.deepEqual(graded,d.qingyiBays);
  assert.equal(qingyiSixthPlan(d,graded),d);
  const changed={...data,roads:data.roads.with(78,data.roads[78].with(5,street.p.flat()))};
  assert.equal(qingyiSixthPlan(changed,new Set()),changed);
  const missing={...data,bays:data.bays.filter(b=>b[0]!==-1785)},skip=new Set();
  assert.equal(qingyiSixthPlan(missing,skip),missing);
  assert.equal(skip.size,0);
  for(let i=0;i<d.items.length;i++)if(d.items[i]!==data.items[i]){
    for(const [x,z] of [data.items[i],d.items[i]])check(x/10,z/10);
    assert.equal(d.items[i][2],data.items[i][2]);
  }
  const blocked=obstructedParking(d.items);
  for(const bay of d.qingyiBays){
    const [x,z,a]=bay,old=d.parkingMouth.get(bay);
    assert.equal(data.bays[d.bays.indexOf(bay)],old);
    assert.ok(!blocked(x,z));
    const j=data.items.findIndex(([u,v,k])=>u===old[0]&&v===old[1]&&k===4);
    const [X,Z,k,A]=d.items[j];
    assert.deepEqual([X,Z,k],[x,z,4]);
    assert.ok(Math.abs(Math.cos((A-a)/100))>.999);
    // The full model fits these same survey pairs into the two
    // perpendicular rows. Check the final pose against the final road.
    const [U,V,,B]=W.D.items.find(([u,v,k])=>k===4&&[...W.D.qingyiBays].some(b=>
      W.D.parkingMouth.get(b)===old&&b[0]===u&&b[1]===v));
    const c=Math.cos(B/100),s=Math.sin(B/100);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const p=U/10+u*s+v*c,q=V/10+u*c-v*s;
      check(p,q);
      assert.ok(W.roadGap(p,q)>0);
    }
  }
});

test('the hut, clear entrance lanes, drain slots and sign face stay inside the estate',()=>{
  const mesh={},walls=[],signs=[],boxes=[],posts=[],canopyLamps=[],grates=[];
  const site={...W,walls,canopyLamps,buf:m=>mesh[m]??=new W.Buf(),
    box(...args){boxes.push(args)},
    sign(...args){signs.push(args)},
    cyl(m,x,y,z,r){check(x+r,z);posts.push([x,z,r])},
    ball(m,x,y,z,r){check(x+r,z)},
    drawDrain(b,point){grates.push(point(0,.315));W.drawDrain(b,point)},
    solid(x,z,w,d){for(const side of [-1,1])walls.push([x-w/2,z+d*side/2,x+w/2,z+d*side/2])}};
  qingyiSixth({...site,D:{}});
  assert.equal(boxes.length,0);
  qingyiSixth(site);
  assert.equal(signs.length,1);
  assert.equal(signs[0][0].replaceAll(' ',''),'青怡居');
  assert.equal(signs[0][4],Math.PI/2);
  assert.equal(canopyLamps.length,2);
  const jambs=boxes.filter(b=>b[4]===.128&&b[5]===1.403&&b[6]===.42);
  assert.equal(jambs.length,2);
  const sill=boxes.find(b=>b[4]===.173&&b[6]===1.417);
  assert.ok(sill);
  const width=Math.abs(jambs[0][3]-jambs[1][3])-jambs[0][6];
  assert.ok(Math.abs(width-jambs[0][5])<.1&&sill[6]>width);
  assert.ok(jambs.every(b=>b[2]<=sill[2]+sill[5]&&b[1]<sill[1]));
  assert.equal(boxes.filter(b=>b[0]==='white'&&b[4]===.462&&b[6]===.436).length,2);
  const post=posts.find(([,z,r])=>z> -241&&r===.062);
  assert.ok(post);
  const [px,pz]=post;
  assert.ok(pz> -240&&pz< -239.7);
  assert.ok(walls.some(([x,z,X])=>x<px&&X>px&&Math.abs(pz-z)<.08));
  const housing=boxes.find(b=>b[4]===.152&&b[6]===.357);
  const lens=boxes.find(b=>b[4]===.122&&b[6]===.032);
  assert.ok(housing[2]>W.ground(px,pz)+3.6&&housing[3]<pz-.5);
  assert.ok(lens[3]<housing[3]&&lens[1]>housing[1]&&lens[2]<housing[2]);
  assert.equal(grates.length,3);
  for(const [x,y,z] of grates)assert.ok(y>W.ground(x,z)+.108);
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    for(const i of [-1,1])for(const j of [-1,1])check(x+i*w/2,z+j*d/2);
  }
  for(const b of Object.values(mesh)){
    for(let i=0;i<b.nv;i++)check(b.P[3*i],b.P[3*i+2]);
    const delta=(a,b0)=>[0,1,2].map(k=>b.P[3*a+k]-b.P[3*b0+k]);
    for(let i=0;i<b.ni;i+=3){
      const [a,r,s]=b.I.slice(i,i+3),[x,y,z]=delta(r,a),[X,Y,Z]=delta(s,a);
      const dot=(y*Z-z*Y)*b.N[4*a]+(z*X-x*Z)*b.N[4*a+1]+(x*Y-y*X)*b.N[4*a+2];
      assert.ok(dot>0,'solid faces with outward normals');
    }
  }
  const clear=(x,z)=>{
    for(const [X,Z,U,V] of walls)assert.ok(seg(x,z,[X,Z],[U,V])[0]>.6);
    for(const bay of W.D.qingyiBays)assert.ok(clearance(x,z,bay)>2);
  };
  for(let d=0;d<street.len;d+=.2){
    const [x,z,u,v]=W.at(street,d);
    for(const side of [-.65,.65])clear(x-side*v,z+side*u);
  }
  for(let x=-190;x<-168;x+=.15)clear(x,Math.max(-252.14,-246.5-(x+190)*1.17));
});
