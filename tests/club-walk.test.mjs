import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,inside} from '../world.js';
import {clubWalk} from '../club-walk.js';
import {upperWalk,lowerWalk,walkTop} from '../club-water.js';

const buffers={},boxes=[],beams=[],signs=[],mats={};
const env={mats,lin,buf:m=>buffers[m]??=new Buf(),box:(...a)=>boxes.push(a),
  beam:(...a)=>beams.push(a),sign:(...a)=>signs.push(a),cyl(){}};
const plants=clubWalk(env);

test('both terrace slabs stop at the pool and leave a real opening for the paired flights',()=>{
  const b=buffers.clubPavers;
  const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{
    const [u,v]=p[(i+1)%p.length];
    return s+x*v-z*u;
  },0))/2;
  let sum=0;
  for(let j=0;j<b.ni;j+=3){
    const t=[...b.I.subarray(j,j+3)].map(i=>{
      assert.ok(Math.abs(b.P[3*i+1]-walkTop)<.0001);
      return [b.P[3*i],b.P[3*i+2]];
    });
    sum+=area(t);
    for(const x of [762,764,766])for(const z of [-835,-830,-826])assert.ok(!inside(t,x,z));
  }
  assert.ok(Math.abs(sum-area(upperWalk)-area(lowerWalk)+4.94*10.56)<.015);
  for(const {x,z,y} of plants){
    assert.ok(inside(upperWalk,x,z)||inside(lowerWalk,x,z));
    assert.ok(y>walkTop&&y<walkTop+.61);
  }
});

test('stair to the flume has a clear path through the glazed south guard',()=>{
  const hits=(x,z)=>x>710.016&&x<711.464&&Math.abs(z+783.34)<.2;
  for(const [,x,y,z,w,h] of boxes){
    if(y+h<walkTop+.04||Math.abs(z+783.34)>.2)continue;
    assert.ok(x+w/2<=710.03||x-w/2>=711.45);
  }
  const glass=buffers.clubGlass;
  for(let j=0;j<glass.nv;j+=4){
    const x=glass.P[3*j],z=glass.P[3*j+2],u=glass.P[3*j+3];
    assert.ok(!hits(x,z)&&!hits(u,z)&&!hits((x+u)/2,z));
  }
  assert.ok(mats.clubGlass.transparent&&!mats.clubGlass.depthWrite);
});

test('canopy turf supports the frog and both escalators end under its roof',()=>{
  const turf=buffers.hedge;
  const roof=[];
  for(let i=0;i<turf.nv;i++){
    const [x,y,z]=turf.P.subarray(i*3,i*3+3);
    if(Math.abs(y-42.8)<.0001)roof.push([x,z]);
  }
  assert.equal(roof.length,4);
  const frog=buffers.clubFrog;
  let low=Infinity;
  for(let i=0;i<frog.nv;i++){
    const [X,Y,Z]=frog.P.subarray(i*3,i*3+3);
    low=Math.min(low,Y);
    if(Y<42.92)assert.ok(inside(roof,X,Z));
  }
  assert.ok(low>=42.799&&low<42.81);
  for(const x of [762.82,765.18]){
    const steps=boxes.filter(([m,X,,,width])=>m==='metal'&&X===x&&width===1.96).slice(2);
    assert.equal(steps.length,26);
    assert.ok(steps.every(([,X,,Z],i)=>Math.abs(X-x)<.001&&inside(roof,X,Z)&&(!i||steps[i-1][2]>steps[i][2])));
  }
  assert.ok(signs.some(([text])=>text.includes('地铁站')));
  for(const [,a,b] of beams)assert.ok(a.distanceTo(b)>.01);
});
