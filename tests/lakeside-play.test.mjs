import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {Buf,lin} from '../world.js';
import {climbingFrame,playhouse} from '../lakeside-play.js';
import {campusFloor} from '../lakeside-site.js';

test('the front playground has a round saucer and two toothed shades above the decks',()=>{
  const sheet=new Buf(),posts=new Buf(false),masts=[];
  climbingFrame({lin,mats:{},buf:m=>m==='schoolChute'?sheet:posts,box(){},solid(){},
    cyl(m,x,y,z,r,h){if(r===.061)masts.push({x,y:y+h,z})}});
  assert.equal(masts.length,3);
  const {P,N,I,C,ni}=sheet;
  const totals=[0,0,0],radii=masts.map(()=>new Set());
  for(let i=0;i<ni;i+=3){
    const j=I[i];
    if(P[j*3+1]<campusFloor+3)continue;
    const [a,b,c]=Array.from(I.subarray(i,i+3),k=>new Vector3().fromArray(P,3*k));
    const normal=new Vector3().fromArray(N,4*j);
    assert.ok(b.sub(a).cross(c.sub(a)).dot(normal)>0);
    const k=masts.findIndex(({x,z})=>Math.hypot(a.x-x,a.z-z)<.87);
    assert.ok(k>=0);
    totals[k]++;
    const {x,y,z}=masts[k];
    if(normal.y===127){
      assert.ok(a.y>y&&a.y-y<.01);
      const u=I[i+1]*3;
      radii[k].add(Math.round(Math.hypot(P[u]-x,P[u+2]-z)*1000));
      const [r,g,b]=C.subarray(j*4,j*4+3);
      assert.ok(k===0?r>g*2:k===1?r>g&&g>b:b>g&&g>r);
    }
  }
  assert.deepEqual(totals,[112,208,208]);
  assert.deepEqual(radii.map(s=>[...s].sort()),[[842],[721,865],[721,865]]);
});

test('the arched playhouse and connected toddler deck flank the original clear route',()=>{
  const roofs=[],solids=[],parts=new Set(),sheet=new Buf(),ramps=[[],[]];
  let count=0,arches=0;
  playhouse({lin,solid:(...args)=>solids.push(args),
    box(...args){
      assert.ok(!parts.has(args.join()),'duplicated playhouse part');
      parts.add(args.join());
      if(args[7]==='#ba3135')roofs.push(args);
      count+=12;
    },
    cyl(m,x,y,z,r,h,c,n){count+=4*n},
    buf:m=>{
      assert.equal(m,'schoolChute');
      return {quad(a,b,c,d,n,...rest){
        sheet.quad(a,b,c,d,n,...rest);
        assert.ok(Math.abs(Math.hypot(...n)-1)<1e-8);
        if(a[2]<713)arches++;
        if(b[2]-a[2]>.4&&d[0]>a[0])ramps[Number(a[2]>723)].push([a,d]);
      }};
    }
  });
  assert.equal(arches,6);
  assert.equal(roofs.length,4);
  for(const [i,[,,,z,,,d,,yaw,pitch]] of roofs.entries()){
    const ridge=723.3+(i<2?-.833:.833);
    assert.equal(yaw,0);
    assert.ok((z-ridge)*pitch>0);
    assert.ok(Math.abs(Math.abs(z-ridge)-d*Math.cos(pitch)/2)<1e-7);
  }
  assert.deepEqual(solids,[[716.97,711.81,1.86,1.84],[716.45-.713,723.3,2.41,2.52]]);
  assert.ok(count+sheet.ni/3<=900);
  for(const steps of ramps){
    assert.equal(steps.length,6);
    for(const [i,[a,d]] of steps.entries()){
      assert.ok(d[1]>a[1]);
      if(i)assert.deepEqual(steps[i-1][1],a);
    }
    const end=steps.at(-1)[1];
    assert.ok(Math.abs(end[0]-716)<1e-8&&Math.abs(end[1]-campusFloor-.76)<1e-8);
  }
  assert.ok(ramps[0][2][1][1]>ramps[1][2][1][1]+.15);
});
