import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {dormLift} from '../academy-dorms.js';
import {makeDormCourt,dormCourtBlocked,dormCourtLift} from '../dorm-court.js';

W.setData(d);
W.prepRoads();
const tops=[765,766].map(academy=>({academy,p:W.pts(W.D.buildings[academy][4])}));
function build(tops){
  const q=new W.Buf(),rects=[],patches=[];
  let samples=0;
  const ctx=new Proxy({},{
    get:(_,key)=>(...v)=>{
      assert.ok(v.every(n=>typeof n==='boolean'||Number.isFinite(n)));
      if(key==='fillRect')rects.push(v);
    }
  });
  const trees=makeDormCourt({...W,tops,buf:()=>q,ground:(x,z)=>{samples++;return W.ground(x,z)},
    patch(x,z,u,v,px,draw,lift){
      patches.push([x,z,u,v,px,lift]);
      draw(ctx,u-x,v-z);
    }
  });
  return {trees,q,patches,rects,samples};
}
const {trees,q,patches,rects,samples}=build(tops);

test('the garden requires both dormitories and uses one graded surface below both sets of steps',()=>{
  for(const t of tops)assert.deepEqual(makeDormCourt({tops:[t]}),[]);
  assert.equal(patches.length,1);
  const [x,z,u,v,px,lift]=patches[0];
  assert.ok(Math.max(u-x,v-z)*px<=1200&&lift>.018&&lift<.065);
  for(const [xx,zz] of [[310.2,42.5],[341.01,46]]){
    assert.ok(rects.some(([a,b,w,h])=>a<xx&&a+w>xx&&b<=zz-1.88&&b+h>=zz+1.88));
  }
  assert.deepEqual(trees,build(tops).trees);
});

test('ride height follows both curved walks, oval, coping and the two raised beds',()=>{
  const walk=patches[0][5];
  for(let i=0;i<=100;i++){
    assert.equal(dormCourtLift(310.21+.308*i,42.5+.035*i),walk);
  }
  for(const [x,z] of [[310.72,42.5],[318.92,22.53],[325,27],[325,28],[327,56]]){
    assert.equal(dormCourtLift(x,z),walk);
  }
  for(const [x,z] of [[311.7,39],[338.3,44],[325,64.65]])assert.equal(dormCourtLift(x,z),.079);
  for(const z of [38.73,50.7,34.1,55.25])assert.equal(dormCourtLift(325,z),.209);
  for(const z of [36,53])assert.ok(Math.abs(dormCourtLift(325,z)-.134)<.005);
  for(const [x,z] of [[307,30],[312,23],[325,20],[325,65],[339,42],[341.1,46]]){
    assert.equal(dormCourtLift(x,z),0);
  }
});

test('the crossing from landing to landing never drops to bare ground or snaps up a riser',()=>{
  let previous;
  for(let i=0;i<=3600;i++){
    const x=307+i*.01,z=42.5+(x-309)*3.5/33;
    const lift=Math.max(dormLift(x,z,W.ground),dormCourtLift(x,z));
    const y=W.ground(x,z)+lift;
    assert.ok(lift>=patches[0][5]);
    if(i)assert.ok(Math.abs(y-previous)<.008);
    previous=y;
  }
});

test('the pale border follows grade and leaves an uninterrupted path between entrances',()=>{
  assert.ok(q.nv>800&&q.nv<3500);
  for(let i=0;i<q.nv;i++){
    const [x,y,z]=q.P.subarray(i*3,i*3+3);
    const h=y-W.ground(x,z);
    assert.ok(Number.isFinite(h)&&h>=-.028&&h<=.211);
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
    if(q.N[4*i+1]>100)assert.ok(h>.05);
  }
  for(let i=0;i<q.ni;i+=3){
    const [a,b,c]=Array.from(q.I.slice(i,i+3),k=>q.P.slice(k*3,k*3+3));
    const [x,y,z]=b.map((v,j)=>v-a[j]),[u,v,w]=c.map((v,j)=>v-a[j]);
    const k=q.I[i]*4;
    assert.ok((y*w-z*v)*q.N[k]+(z*u-x*w)*q.N[k+1]+(x*v-y*u)*q.N[k+2]>0);
  }
  for(let j=0;j<=100;j++){
    const x=310.25+.307*j,z=42.5+3.5*j/100;
    for(let i=0;i<q.nv;i++)assert.ok(Math.hypot(q.P[i*3]-x,q.P[i*3+2]-z)>1.34);
    for(const t of trees)assert.ok(Math.hypot(t.x-x,t.z-z)>1.72);
  }
});

test('two broadleaf crowns stay in the oval and the old scatter is cleared without touching the outer planting',()=>{
  const oval=(x,z)=>Math.hypot(x-325,Math.max(0,40.3-z,z-51.4))<13.4;
  const trunks=trees.filter(t=>t.k===0&&oval(t.x,t.z));
  assert.equal(trunks.length,2);
  assert.ok(trunks[0].z<38&&trunks[1].z>52&&trunks.every(t=>Math.abs(t.x-325)<1));
  for(const [a,b,k,s] of W.D.items){
    const item={x:a/10,z:b/10,k,s:s/100};
    if(k<=2&&oval(item.x,item.z))assert.ok(dormCourtBlocked(item));
  }
  for(const t of trees){
    assert.ok(W.roadGap(t.x,t.z)>4);
    assert.ok(!tops.some(q=>W.inside(q.p,t.x,t.z)));
    if(t.k===0)assert.ok(trees.every(u=>u===t||u.k!==0||Math.hypot(t.x-u.x,t.z-u.z)>4));
  }
  assert.ok(dormCourtBlocked({x:308.5,z:33.8,k:0}));
  assert.ok(!dormCourtBlocked({x:325,z:43,k:3}));
  assert.ok(!dormCourtBlocked({x:343,z:63,k:1}));
});

test('the cropped texture retains a transparent margin around both curves, the oval and the landings',()=>{
  const [l,t,r,b,px]=patches[0];
  assert.ok((r-l)*(b-t)*px**2<=881280);
  // Sample every boundary at the resolution of the pavement mask or finer.
  for(let i=0;i<=500;i++){
    const x=l+(r-l)*i/500,z=t+(b-t)*i/500;
    for(const d of [l+.1,r-.1])assert.equal(dormCourtLift(d,z),0);
    for(const d of [t+.1,b-.1])assert.equal(dormCourtLift(x,d),0);
  }
});

test('each bed shares a shaded centre under its own trunk and closes under the straight kerb',()=>{
  assert.ok(samples<=460&&q.ni/3<=1244);
  const trunks=trees.filter(t=>t.k===0&&t.lift);
  assert.equal(trunks.length,2);
  for(const {x,z} of trunks){
    const centre=Array.from({length:q.nv},(_,i)=>i).find(i=>
      Math.hypot(q.P[3*i]-x,q.P[3*i+2]-z)<.0001);
    assert.ok(Math.abs(q.P[3*centre+1]-W.ground(x,z)-dormCourtLift(x,z))<.00001);
    const boundary=new Map();
    for(let i=0;i<q.ni;i+=3){
      const [a,b,c]=q.I.subarray(i,i+3);
      if(a!==centre)continue;
      assert.ok(q.C[4*b]>q.C[4*a]);
      assert.ok(!boundary.has(b));
      boundary.set(b,c);
    }
    assert.equal(boundary.size,24);
    const start=boundary.keys().next().value;
    let i=start;
    do{
      const next=boundary.get(i);
      assert.ok(boundary.delete(i));
      i=next;
    }while(i!==start);
    assert.equal(boundary.size,0);
  }
});
