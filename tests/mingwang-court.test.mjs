import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,inside,lin} from '../world.js';
import {courtPlan,makeMingwangCourt} from '../mingwang-court.js';

const boxes=[],walls=[],night=[],mats={},buffers={};
makeMingwangCourt({box:(...q)=>boxes.push(q),buf:m=>buffers[m]??=new Buf(),lin,walls,mats,night});
const close=(x,y)=>Math.abs(x-y)<.0001;

test('plaza paving has a real opening matching the B1 floor and closed bike barrier',()=>{
  assert.equal(walls.length,courtPlan.length);
  let area=0;
  for(const [i,a] of courtPlan.entries()){
    const b=courtPlan[(i+1)%courtPlan.length];
    assert.deepEqual(walls[i],[...a,...b]);
    area+=(a[0]*b[1]-a[1]*b[0])/2;
  }
  const {P,I,ni}=buffers.pave;
  const areas={};
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=[i,i+1,i+2].map(j=>I[j]*3);
    assert.ok(P[a+1]===P[b+1]&&P[b+1]===P[c+1]);
    const size=((P[c]-P[a])*(P[b+2]-P[a+2])-(P[b]-P[a])*(P[c+2]-P[a+2]))/2;
    assert.ok(size>0);
    const y=P[a+1].toFixed(3);
    const centre=[0,2].map(k=>(P[a+k]+P[b+k]+P[c+k])/3);
    assert.equal(inside(courtPlan,...centre),y!=='32.180');
    areas[y]=(areas[y]??0)+size;
  }
  assert.ok(area>1050&&area<1120);
  assert.ok(Math.abs(areas['27.380']-area)<.01);
  assert.ok(Math.abs(areas['32.180']+area-(717-654.4)*(688-661.1))<.01);
  assert.ok(areas['29.780']>75&&areas['29.780']<80);
});

test('the two mirrored pairs of diagonal stairs connect through the intermediate landing',()=>{
  const steps=boxes.filter(([m,x,y,z,w,h,d])=>m==='white'&&d>3&&close(h,.042));
  for(const s of [-1,1]){
    const flight=steps.filter(q=>(q[3]+675)*s>0).sort((a,b)=>a[1]-b[1]);
    let level=32.18;
    for(const [,x,y,z,w,h,d,,angle] of flight){
      assert.ok(inside(courtPlan,x,z));
      assert.ok(close(level-y-h,.16)&&w>.29&&w<.32);
      assert.ok(close(angle,Math.sign(x<666?s:-s)*Math.PI/4));
      level=y+h;
    }
    assert.ok(close(level-.16,27.38));
    assert.ok(close(flight[14][2]+flight[14][5],29.78));
  }
});

test('paired escalators descend west to B1 with level landings and clear tread centres',()=>{
  for(const side of [-1,1]){
    const z=-668.595+.8125*side;
    const track=boxes.filter(([m,x,y,Z,w,h,d])=>close(z,Z)&&m==='metal'&&close(d,1.31))
      .sort((a,b)=>a[1]-b[1]);
    assert.equal(track.length,32);
    let edge=695.1,level=27.38;
    for(const [i,[,x,y,Z,w,h]] of track.entries()){
      assert.ok(Math.abs(x-w/2-edge)<.005);
      assert.ok(Math.abs(y+h-level-(i&&i<31?.16:0))<.012);
      assert.ok(inside(courtPlan,x,Z));
      edge=x+w/2;level=y+h;
    }
    assert.ok(close(edge,716.45)&&Math.abs(level-32.18)<.012);
    const b=buffers.courtGlass;
    for(let i=0;i<b.nv;i++)if(b.P[i*3]>695&&b.P[i*3]<716)
      assert.ok(Math.abs(b.P[i*3+2]-z)>.7);
  }
});

test('court fixtures stay within the plaza and reuse one dimmable light material',()=>{
  for(const [,x,y,z,w,h,d,,...angles] of boxes){
    assert.ok([x,y,z,w,h,d,...angles].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(x>=654.4&&x<=717&&z>=-688&&z<=-661.1);
  }
  assert.ok(boxes.some(([m])=>m==='courtGlow'));
  assert.equal(night.length,1);
  assert.equal(night[0][0],mats.courtGlow);
  assert.ok(night[0][1]>night[0][2]);
  assert.ok(mats.courtGlass.transparent&&!mats.courtGlass.depthWrite);
  for(const b of Object.values(buffers)){
    assert.ok(b.ni&&b.P.subarray(0,3*b.nv).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});

test('the six B1 beds have leaves above the hedge cores without overlapping box faces',()=>{
  const hedge=boxes.filter(([m])=>m==='hedge');
  const beds=boxes.filter(([,x,y,z,w,h])=>close(y,27.38+.608)&&close(h,.066));
  assert.equal(beds.length,6);
  for(const [,x,,z,w] of hedge)
    for(const [,X,,Z,W] of hedge)
      if(x<X&&close(z,Z))assert.ok(X-x>(w+W)/2+.005);
  const {nv,P,U}=buffers.dquFoliage,occupied=new Set();
  for(let i=0;i<nv;i++){
    const x=P[3*i],y=P[3*i+1],z=P[3*i+2];
    assert.ok(y>28.01&&y<28.96);
    const bed=beds.find(([,X,,Z,w,h,d])=>Math.abs(x-X)<w/2+.25&&Math.abs(z-Z)<d/2+.25);
    assert.ok(bed);
    if(y>28.45)occupied.add(bed);
    for(const j of [2*i,2*i+1])assert.ok(U[j]>0&&U[j]<1);
  }
  assert.equal(occupied.size,beds.length);
});

test('the inset has its own glazed finish, below the coping and clear of the lower paving',()=>{
  const {P,nv,ni}=buffers.courtTile;
  assert.ok(ni>6);
  for(let i=0;i<nv;i++){
    assert.ok(inside(courtPlan,P[3*i],P[3*i+2]));
    assert.ok(close(P[3*i+1],27.38+.175));
  }
  const {map,normalMap}=mats.courtTile;
  assert.ok(map.generateMipmaps&&normalMap.generateMipmaps);
  assert.equal(map.image.width,normalMap.image.width);
  assert.ok(map.image.data[1]<map.image.data[4*(map.image.width+4)+1]);
});
