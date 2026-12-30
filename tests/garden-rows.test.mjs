import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {gardenBlock,broadHip} from '../garden-block.js';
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

test('broad roof treatments keep the pale end repairs and dark sectors on the correct corners',()=>{
  const row=n=>villas.filter(v=>v.row===n).map(v=>v.rowPlan);
  assert.equal(row(18)[1].treatment[3],'b');
  assert.equal(row(19)[3].treatment,'b.w.');
  assert.equal(row(21)[3].treatment[3],'b');
  assert.equal(row(23)[1].treatment[2],'b');
  assert.equal(row(23)[3].treatment,'p..w');
  assert.equal(row(24)[0].treatment[3],'w');
  assert.equal(row(24)[1].treatment[2],'p');
  assert.equal(row(23)[3].collectors.length,2);
  assert.ok(row(24)[2].collectors[0][1]<0);
  for(const {rowPlan:p} of villas.filter(v=>v.quarters)){
    assert.equal(p.panels.length,4);
    assert.ok(p.panels.flat().every(c=>c>0&&c<2));
  }
});

test('hot water racks meet both roof slopes and keep the absorbers above the tile',()=>{
  for(const v of villas.filter(v=>v.quarters)){
    const cells={},boxes=[];
    gardenBlock({box:(m,x,y,z,w,h,d,c,ry,rx)=>boxes.push({m,x:x-v.x,y,z:z-v.z,w,h,d,rx}),
      buf:k=>cells[k]??=new W.Buf(),lin:W.lin,rng:W.rng},v,-.5,0);
    const panels=boxes.filter(b=>b.w===2.14&&b.rx>0);
    assert.equal(panels.length,v.rowPlan.collectors.length);
    const rise=v.rowPlan.rise,top=9.577+rise;
    const height=(x,z)=>top-Math.max(Math.abs(z),Math.abs(x)-1.8)*rise/6.81;
    for(const panel of panels){
      const legs=boxes.filter(b=>b.w===.073&&Math.abs(b.x-panel.x)<.81);
      assert.equal(legs.length,4);
      for(const leg of legs){
        const floor=height(leg.x,leg.z);
        assert.ok(leg.y<=floor&&leg.y+leg.h>floor);
        near(leg.y+leg.h,panel.y+.029-(leg.z-panel.z)*Math.tan(panel.rx));
      }
      for(const s of [-1,1])for(const t of [-1,1]){
        const z=panel.z+t*panel.d/2*Math.cos(panel.rx);
        const bottom=panel.y-t*panel.d/2*Math.sin(panel.rx);
        assert.ok(bottom>height(panel.x+s*panel.w/2,z)+.09);
      }
    }
    for(const b of Object.values(cells)){
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    }
  }
});

for(const compact of [false,true])test((compact?'compact':'full')+' · each pale repair covers one whole quarter through the hip without collapsed faces',()=>{
  for(const v of villas.filter(v=>v.quarters&&/[pw]/.test(v.rowPlan.treatment))){
    const cells={};
    const env={box(){},buf:k=>cells[k]??=new W.Buf(),lin:W.lin,rng:W.rng};
    if(compact)broadHip(env,v,9.577,v.width/2-.12,v.depth/2-.12,true);
    else gardenBlock(env,v,-.5,0);
    if(compact)assert.ok(cells.white.ni/3<760);
    const {P,I,N,ni}=cells.white,areas=[0,0,0,0];
    for(let i=0;i<ni;i+=3){
      const [p,q,r]=Array.from(I.subarray(i,i+3),j=>j*3);
      if(N[I[i]*4+1]<120||P[p+1]<9.58)continue;
      const area=Math.abs((P[q]-P[p])*(P[r+2]-P[p+2])-(P[q+2]-P[p+2])*(P[r]-P[p]))/2;
      assert.ok(area>1e-6);
      const east=P[p]+P[q]+P[r]>3*v.x,south=P[p+2]+P[q+2]+P[r+2]>3*v.z;
      areas[(south?2:0)+(east?1:0)]+=area;
    }
    areas.forEach((area,j)=>near(area,/[pw]/.test(v.rowPlan.treatment[j])?8.61*6.81:0,.001));
  }
});
