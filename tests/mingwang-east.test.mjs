import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin,inside} from '../world.js';
import {eastCourtPlan as ring,eastChannel,makeEastCourtMingwang} from '../mingwang-east.js';

const boxes=[],walls=[],cells={};
makeEastCourtMingwang({walls,lin,buf:m=>cells[m]??=new Buf(),box:(...args)=>boxes.push(args)});

test('the eastern plaza has one continuous opening and a complete lower floor',()=>{
  const {P,I,ni}=cells.pave;
  let voidArea=0,upper=0,lower=0;
  for(const [j,[x,z]] of ring.entries()){
    const [X,Z]=ring[(j+1)%ring.length];
    voidArea+=(x*Z-X*z)/2;
  }
  assert.ok(voidArea>350&&voidArea<415);
  for(let i=0;i<ni;i+=3){
    const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
    const area=((P[c]-P[a])*(P[b+2]-P[a+2])-(P[c+2]-P[a+2])*(P[b]-P[a]))/2;
    assert.ok(area>0,'upward triangle');
    const y=P[a+1],atGrade=Math.abs(y-32.18)<.001;
    assert.equal(P[b+1],y);
    assert.equal(P[c+1],y);
    const centre=[0,2].map(k=>(P[a+k]+P[b+k]+P[c+k])/3);
    assert.equal(inside(ring,...centre),!atGrade);
    if(atGrade)upper+=area;
    if(Math.abs(y-27.38)<.001)lower+=area;
  }
  assert.ok(Math.abs(lower-voidArea)<.01);
  assert.ok(Math.abs(upper+lower-(750-717)*(705-664))<.01);
});

test('collision edges follow the entire rim and every edge carries a glass guard',()=>{
  assert.equal(walls.length,ring.length);
  let perimeter=0,glazing=0;
  for(const [i,p] of ring.entries()){
    const q=ring[(i+1)%ring.length];
    assert.deepEqual(walls[i],[...p,...q]);
    perimeter+=Math.hypot(p[0]-q[0],p[1]-q[1]);
  }
  const {P,nv}=cells.courtGlass;
  for(let i=0;i<3*nv;i+=12){
    assert.ok(P[i+1]>32.18&&P[i+7]>33.27);
    glazing+=Math.hypot(P[i]-P[i+3],P[i+2]-P[i+5]);
  }
  assert.ok(glazing>perimeter*.97&&glazing<perimeter);
});

test('the tower 4 approach stays free, with shop trim and planting down at B1',()=>{
  for(const mat of ['foyer','courtGlow','hedge'])assert.ok(boxes.some(q=>q[0]===mat));
  for(const [m,x,y,z,w,h,d,,r] of boxes){
    assert.ok([x,y,z,r].every(Number.isFinite)&&[w,h,d].every(t=>t>0));
    const recessed=['foyer','courtGlow','hedge'].includes(m);
    if(recessed)assert.ok(y+h<32.18);
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
      const X=x+a*Math.cos(r)+b*Math.sin(r),Z=z+b*Math.cos(r)-a*Math.sin(r);
      assert.ok(X>717&&X<750&&Z> -705&&Z< -664);
      assert.ok(X<740||Z< -683);
      if(recessed)assert.ok(inside(ring,X,Z));
    }
  }
});

test('angled low planting follows both benches and leaves the channel clear',()=>{
  const cores=boxes.filter(q=>q[0]==='hedge');
  for(const [,x,,z,w] of cores)
    for(const [,X,,Z,W] of cores)
      if(z<Z)assert.ok(Math.hypot(X-x,Z-z)>(w+W)/2+.005);
  const {nv,P}=cells.dquFoliage,rows=new Set();
  for(let i=0;i<nv;i++){
    const x=P[3*i],y=P[3*i+1],z=P[3*i+2];
    assert.ok(y>27.96&&y<28.7&&inside(ring,x,z));
    assert.ok(!inside(eastChannel,x,z));
    const bed=boxes.find(([m,X,,Z,w,h,d,k,a])=>m==='plain'&&d===.78&&
      Math.abs((x-X)*Math.cos(a)-(z-Z)*Math.sin(a))<w/2+.35&&
      Math.abs((z-Z)*Math.cos(a)+(x-X)*Math.sin(a))<d/2+.19);
    assert.ok(bed);
    if(y>28.3)rows.add(bed);
  }
  assert.equal(rows.size,2);
});
