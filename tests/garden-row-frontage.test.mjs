import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {villas,gardenTrees} from '../garden-lane.js';
import {gardenRowFrontage,gardenRowGateX,gardenRowGateHalf} from '../garden-row-frontage.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
function render(v){
  const boxes=[],quads=[],walls=[];
  const box=(mat,x,y,z,w,h,d,c)=>boxes.push({mat,x,y,z,w,h,d,c});
  const buf=mat=>({quad(a,b,c,d,n,uv,color){quads.push({mat,p:[a,b,c,d],n,uv,color})}});
  const base=Math.max(...v.p.map(p=>W.ground(...p)))+.19;
  gardenRowFrontage({ground:W.ground,roadGap:W.roadGap,lin:W.lin,box,buf,walls},v,base);
  const path=quads.filter(q=>q.mat==='pave'||q.mat==='gardenTile');
  return {v,base,boxes,quads,walls,path,gate:gardenRowGateX(v),half:gardenRowGateHalf(v)};
}
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,[a,b]);
const rows=villas.filter(v=>v.width<15&&v.row!==1&&v.row!==2).map(render);

test('96 narrow frontages keep closed split gates and their hedges inside separate plots',()=>{
  assert.equal(rows.length,96);
  const finishes=new Set();
  for(const {v,boxes,quads,walls,gate,half} of rows){
    const {x,z,edge,width,front}=v;
    assert.ok(half>1.03&&half<1.51);
    assert.ok(walls.some(([a,b,c,d])=>b===edge&&d===edge&&a===gate-half&&c===gate+half));
    assert.ok(boxes.length*12+quads.length*2<=600,v.seed);
    const piers=boxes.filter(b=>b.mat==='plain'&&b.h>1.44);
    assert.equal(piers.length,2);
    finishes.add(piers[0].c);
    for(const s of [-1,1]){
      const pier=piers.find(p=>(p.x-gate)*s>0);
      near(pier.x-s*pier.w/2,gate+s*half);
      assert.ok(boxes.some(b=>b.mat==='hedge'&&(b.x-gate)*s>half+b.w/2));
      assert.ok(walls.some(([a,b,c,d])=>a===c&&b===edge&&front*(d-z)>0&&s*(a-x)>width/2));
      const bars=quads.filter(q=>q.mat==='metal'&&q.p[2][1]-q.p[0][1]>.65&&q.n[2]===front);
      assert.ok(bars.filter(q=>(q.p[0][0]-gate)*s>0).length>=6);
    }
    for(const {x:X,y,z:Z,w,h,d} of boxes){
      assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
      for(const i of [-1,1])for(const j of [-1,1]){
        assert.ok(W.roadGap(X+i*w/2,Z+j*d/2)>.5);
        assert.ok(Math.abs(X+i*w/2-x)<width/2+.65);
      }
    }
    for(const {p,n,uv,color} of quads){
      assert.ok([...n,...uv.flat(),...color].every(Number.isFinite));
      for(const [X,y,Z] of p){
        assert.ok(Number.isFinite(y)&&Math.abs(X-x)<width/2+.65);
        assert.ok(W.roadGap(X,Z)>.09,[X,Z]);
      }
    }
  }
  assert.ok(finishes.size>=4);
});

test('bordered paths meet the kerb, pass the tree trunks and climb to the actual mirrored door',()=>{
  for(const {v,path,quads,base,gate,half} of rows){
    const {x,z,edge,front,depth,rowPlan}=v;
    const door=x+front*(rowPlan?.mirror??1)*((rowPlan?.jamb??.66)-1.18)/2;
    const strip=path.flatMap(q=>q.p);
    const atGate=strip.filter(p=>p[2]===edge).map(p=>p[0]);
    near(Math.min(...atGate),gate-half);
    near(Math.max(...atGate),gate+half);
    const end=Math.min(...strip.map(([X,,Z])=>W.roadGap(X,Z)));
    near(end,.145,.014);
    const minX=Math.min(...strip.map(p=>p[0])),maxX=Math.max(...strip.map(p=>p[0]));
    for(const t of gardenTrees){
      if(t.k!==0||front*(t.z-z)<depth/2-1||front*(t.z-edge)>1.9)continue;
      assert.ok(t.x<minX-.35||t.x>maxX+.35,[v.seed,t.x,t.z]);
    }
    const stairs=quads.filter(q=>q.mat==='white'&&q.n[1]===1&&
      q.p.every(([X])=>Math.abs(X-door)<.8)&&q.p[1][0]-q.p[0][0]>.9);
    const start=stairs[0].p;
    near((start[0][0]+start[1][0])/2,door);
    near(start[0][1],base);
    near(start[0][2],z+front*(depth/2-.12-2.2));
    for(let j=1;j<stairs.length;j++){
      const a=stairs[j-1].p[2],b=stairs[j].p[1];
      near(a[2],b[2]);
      assert.ok(a[1]>b[1]&&a[1]-b[1]<.2);
    }
    const foot=stairs.at(-1).p[2],endpoints=strip.filter(p=>Math.abs(p[2]-foot[2])<1e-6);
    const xs=endpoints.map(p=>p[0]);
    near((Math.min(...xs)+Math.max(...xs))/2,door);
    for(const [X,Y,Z] of endpoints)near(Y,W.ground(X,Z)+.078);
  }
});

test('adjacent halves of a southern garden share one wall and meet the unrecessed facade',()=>{
  const blocks=villas.filter(v=>v.quarters);
  assert.equal(blocks.length,28);
  for(const v of blocks)for(const front of [-1,1]){
    const halves=v.quarters.filter(q=>q.front===front).map(q=>render({...q,p:v.p}));
    assert.equal(halves.length,2);
    const shared=halves.flatMap(h=>h.walls).filter(([a,,b])=>Math.abs(a-v.x)<.001&&Math.abs(b-v.x)<.001);
    assert.equal(shared.length,1);
    near(shared[0][3],v.z+front*6.38);
    for(const {base,quads,boxes,v:g,path} of halves){
      assert.ok(boxes.length*12+quads.length*2<=600);
      const door=g.x-.26*g.partition;
      const steps=quads.filter(q=>q.mat==='white'&&q.n[1]===1&&q.p.every(([x])=>Math.abs(x-door)<.8));
      near((steps[0].p[0][0]+steps[0].p[1][0])/2,door);
      near(steps[0].p[0][1],base);
      near(steps[0].p[0][2],v.z+front*6.38);
      for(const q of steps)assert.ok(Math.abs(q.p[0][2]-q.p[2][2])>.24,g.seed);
      for(const q of path)for(const [x,,z] of q.p)assert.ok(W.roadGap(x,z)>.09);
    }
  }
});
