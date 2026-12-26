import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {gardenBlock} from '../garden-block.js';
import {gardenRowPlan} from '../garden-rows.js';
import {villas,rowGardens,gardenTurf,gardenBlocked,gardenTrees} from '../garden-lane.js';
import {gardenRowGateX,gardenRowGateHalf} from '../garden-row-frontage.js';
import data from '../data/world.json' with {type:'json'};
W.setData(data);
W.prepRoads();
const near=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps,[a,b]);

test('outside 18th Street the detached homes keep the west wing and the deeper eastern terrace',()=>{
  const rows=villas.filter(v=>v.rowPlan&&!v.quarters);
  assert.equal(rows.length,96);
  assert.deepEqual(new Set(rows.map(v=>v.front)),new Set([-1,1]));
  for(const v of rows){
    const {rowPlan:p,row,x,z,front}=v;
    assert.deepEqual(gardenRowPlan(row,v.seed-9100-row*6,front),p);
    assert.equal(p.mirror*front,-1);
    assert.equal(v.p.length,6);
    assert.ok(W.inside(v.p,x-2,z+front*5.85));
    assert.ok(!W.inside(v.p,x+2,z+front*5.85));
    near(v.p[2][0],x-p.jamb);
    assert.ok(p.rise>1.5&&p.rise<2);
  }
  assert.ok(rows.some(v=>v.rowPlan.glazed)&&rows.some(v=>!v.rowPlan.glazed));
  assert.equal(villas.filter(v=>v.plan).length,11);
  assert.equal(villas.filter(v=>v.feature).length,1);
});

test('28 broad roofs cover one whole rectangle apiece with four separate doors and glazed upper floors',()=>{
  const blocks=villas.filter(v=>v.quarters);
  assert.equal(blocks.length,28);
  for(const v of blocks){
    const {x,z,width,depth,quarters}=v;
    const cells={},boxes=[],base=Math.max(...v.p.map(p=>W.ground(...p)))+.19;
    gardenBlock({box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
      buf:k=>cells[k]??=new W.Buf(),lin:W.lin,rng:W.rng},v,base-1,base);
    for(const {x,y,z,w,h,d} of boxes)assert.ok([x,y,z].every(Number.isFinite)&&w>0&&h>0&&d>0);
    const {P,I,ni}=cells.tile;
    let area=0;
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=Array.from(I.subarray(i,i+3),n=>n*3);
      const A=(P[b]-P[a])*(P[c+2]-P[a+2])-(P[c]-P[a])*(P[b+2]-P[a+2]);
      assert.ok(Math.abs(A)>1);
      area+=Math.abs(A)/2;
      for(const k of [a,b,c]){
        assert.ok(Math.abs(P[k]-x)<=width/2+.32&&Math.abs(P[k+2]-z)<=depth/2+.32);
        near(P[k+1],base+9.577+(Math.abs(P[k+2]-z)<.1&&Math.abs(P[k]-x)<2?v.rowPlan.rise:0));
      }
    }
    near(area,(width+.62)*(depth+.62),.002);
    const doors=boxes.filter(b=>b.m==='metal'&&b.w===1.51);
    assert.equal(doors.length,4);
    for(const g of quarters){
      const door=g.x-.26*g.partition;
      assert.ok(doors.some(q=>Math.abs(q.x-door)<.001&&Math.abs(q.z-z-g.front*6.407)<.001));
      const {P,N,nv}=cells.dquPane;
      const levels=new Set();
      for(let i=0;i<nv;i+=4){
        if(N[i*4+2]===127*g.front&&Math.abs(P[3*i]-g.x)<g.width/2)
          levels.add(Math.floor((P[3*i+1]-base)/3.16));
      }
      assert.deepEqual(levels,new Set([0,1,2]));
      assert.ok((g.edge-z)*g.front>depth/2+3);
    }
  }
});

test('208 new aprons meet flush kerbs on the correct sides of all 16 other cross streets',()=>{
  assert.equal(rowGardens.length,208);
  const roads=W.roads.filter(r=>/^绿怡花园.+街$/.test(r.n)&&r.n!=='绿怡花园十八街');
  assert.equal(roads.length,16);
  const samples=[];
  for(const r of roads)for(const s of [-1,1]){
    const list=W.gardenKerbSamples(r,s);
    assert.ok(list.length<r.len*1.65);
    for(const d of list){
      const [x,z,dx,dz]=W.at(r,d),width=(r.w/2+.08)*s;
      samples.push([x-dz*width,z+dx*width]);
    }
  }
  for(const g of rowGardens){
    const gate=gardenRowGateX(g),half=gardenRowGateHalf(g);
    const line=samples.filter(([x,z])=>Math.abs(z-g.edge)<2&&Math.abs(x-gate)<half+1);
    for(const s of [-1,1])for(const extra of [.22,.62]){
      const point=line.find(([x])=>Math.abs(x-gate-s*(half+extra))<.001);
      assert.ok(point,g.seed);
      near(W.drivewayKerb(...point),extra===.22?0:.12);
    }
    for(const u of [-.9,0,.9])for(const d of [-1,.5,2.3]){
      assert.ok(gardenTurf(gate+u,g.edge-d*g.front));
      assert.ok(gardenBlocked({x:gate+u,z:g.edge-d*g.front,k:0}));
    }
    assert.ok(!gardenTrees.some(t=>Math.abs(t.x-gate)<half+.25&&Math.abs(t.z-g.edge)<2.4));
  }
});
