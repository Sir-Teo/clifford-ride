import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {compactHaiqing} from '../haiqing.js';
import {haiqingBalconies} from '../haiqing-balconies.js';
import {haiqingService,detailedHaiqing} from '../haiqing-service.js';
import {remainingBlocks} from '../compact-grounds.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const sites=W.D.haiqing.sites.filter(detailedHaiqing);

function build(tops=roofs){
  const cells={},boxes=[],pane=new T.MeshStandardMaterial();
  const e={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
    buf:m=>cells[m]??=new W.Buf(),box:(...args)=>boxes.push(args)};
  compactHaiqing(e,tops);
  return {...e,cells,boxes};
}

test('all 74 matching 海晴居 roofs use the physical geometry',()=>{
  const {tops}=build();
  assert.equal(remainingBlocks(roofs,tops).length,roofs.length-74);
  assert.deepEqual(tops.filter(t=>t.haiqing.lane.i===469).map(t=>t.haiqing.index),[17,18,19,20,28,29,31,32]);
  assert.deepEqual(tops.filter(t=>[468,459].includes(t.haiqing.lane.i)).map(t=>t.haiqing.index),
    [30,41,42,43,44,45,52,53,54,55,56,64,65,66,67,68,69]);
  assert.deepEqual(tops.filter(t=>[470,471,472].includes(t.haiqing.lane.i)).map(t=>t.haiqing.index),
    [0,1,2,3,4,5,13,14,15,16,24,25,26,27,37,38,39,40]);
});

for(const [drives,n,limit,maxBoxes] of [[[459,468],11,90200,2970],[[469],8,66000,2100],[[470,471,472],18,151000,5300]]){
  test('all 海晴居 details on '+drives.join(', ')+' stay in the estate and off the road',()=>{
    // The six southern courtyards have their own wall and geometry tests.
    const selected=sites.filter(s=>s.index<64&&drives.includes(s.lane.i));
    const untouched=new Set(remainingBlocks(roofs,selected));
    const picked=roofs.filter(r=>!untouched.has(r));
    const {tops,walls,boxes,cells,fits,night}=build(picked);
    assert.equal(tops.length,n);
    assert.ok(tops.every(t=>drives.includes(t.haiqing.lane.i)));
    // The outside corner of 470 adds a three-sided iron fence on each patio.
    // 469 keeps its rear gardens and bank, plus four front enclosures.
    // The 20 bows add five panels each to its six back and 12 front rails.
    // On 468 the two entry patios and one screened porch add nine
    // edges. Only the patios and ten front bows use ironwork.
    const extra=drives.includes(470)?6:drives.includes(469)?24:9;
    assert.equal(walls.length,20*n+extra);
    assert.equal(night.length,1);
    assert.ok(cells.kyLight.nv>0&&cells.dquPane.nv>0);
    assert.equal(cells.tile.nv,n*20*4);
    const rails=drives.includes(470)?4:drives.includes(469)?6+12+20*5:6+10*5;
    assert.equal(cells.walkupIron.nv,(n*2*5*7+rails)*4);
    const [first]=picked;
    const changed=structuredClone(first);
    changed.p[0][0]+=.01;
    assert.equal(build([changed,{...first,lo:first.lo-.1},{...first,floors:7}]).tops.length,0);
    let vertices=0;
    for(const {P,nv,U} of Object.values(cells)){
      vertices+=nv;
      assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
      assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
      for(let i=0;i<nv;i++)assert.ok(W.inside(estate,P[3*i],P[3*i+2]));
    }
    assert.ok(vertices<limit);
    assert.ok(boxes.length<maxBoxes);
    for(const [,x,,z,w,h,d,,yaw] of boxes){
      assert.ok(w>0&&h>0&&d>0);
      for(const i of [-.5,.5])for(const j of [-.5,.5])
        assert.ok(W.inside(estate,x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw)));
    }
    for(const [kind,x,,z] of fits)assert.ok(kind===3&&W.inside(estate,x,z)&&W.roadGap(x,z)>.5);
  });
}

test('projecting leaves clear the lower lights and every AC lands on a bracket',()=>{
  for(const s of sites){
    const fits=[],shelves=[],leaves=[];
    haiqingBalconies({...W,fits,point:(...p)=>p,windowBay(){},
      block(x,y,z,w,h,d){if(w===.96&&h===.096)shelves.push([x,y+h,z])},
      quad(m,p,c){if(c==='#84a6ac'||c==='#88a9a4')leaves.push(p)}
    },{...s,foundation:-2});
    const wide=s.width/2-s.half>8.5;
    assert.equal(shelves.length,wide?24:12);
    assert.ok(leaves.length>0);
    for(const p of leaves){
      const [l,r,t]=p;
      assert.ok(t[1]-l[1]>1&&l[1]>2.95);
      assert.ok(Math.abs(l[2]-r[2])>.45);
    }
    for(const [,u,y] of fits)
      assert.ok(shelves.some(([x,h])=>Math.abs(x-u)<.001&&Math.abs(y-h-.35)<.001));
  }
});

test('seventeen shared service walls have six pairs of kitchen windows and supported condensers',()=>{
  const detailed=[];
  for(const s of W.D.haiqing.sites)for(const end of [-1,1]){
    const fits=[],windows=[],shelves=[];
    const drawn=haiqingService({
      fits,point:(...p)=>p,quad(){},
      windowBay:(...args)=>windows.push(args),
      block(x,y,z,w,h,d){
        if(Math.abs(h-.089)<.001&&Math.abs(Math.max(w,d)-.99)<.001)shelves.push([x,y+h,z,w>d]);
      }
    },{...s,foundation:-2},end);
    if(!drawn)continue;
    detailed.push(s.index);
    const front=windows.filter(q=>q[7]===2*end);
    assert.equal(front.length,12);
    assert.equal(windows.filter(q=>Math.abs(q[7])===1).length,12);
    for(let i=0;i<12;i+=2){
      const [wide,narrow]=front.slice(i,i+2);
      assert.ok(wide[3]>narrow[3]&&wide[2]*narrow[2]<0);
      if([16,17,27,28].includes(s.index))assert.equal(Math.sign(wide[2]),s.index===27?1:-1);
      if(s.index===17||s.index===28)assert.equal(end,-s.dir);
    }
    assert.ok(fits.length>=12);
    assert.equal(shelves.filter(q=>q[3]).length,6);
    for(const [,x,y,z] of fits){
      assert.ok(y+.2975<17.63);
      assert.ok(shelves.some(([u,h,v,inward])=>
        Math.abs(x+(inward?0:end*.204)-u)<.001&&Math.abs(y-h-.35)<.001&&
        Math.abs(z-(inward?Math.sign(z)*.204:0)-v)<.001));
    }
  }
  assert.deepEqual(detailed,[0,5,13,16,17,21,24,27,28,33,37,40,46,51,57,63,70]);
});
