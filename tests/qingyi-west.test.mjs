import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {westPlan,qiWestDrive,qiWestLift,westPole,westZebra,westGate,westPaving} from '../qingyi-west.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {qingyiLanes} from '../qingyi-site.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[6],{cars}=D.qiWest;
const estate=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const cut=W.kerbCuts(D.bays);

test('the west driveway lies inside 青怡居, with no new public turn',()=>{
  for(const x of [-471,-446])for(const z of [38,98]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>388);
  }
  assert.equal(westPlan(D),D);
  const original={...D,qiWest:null,items:data.items};
  const changed={...original,roads:data.roads.with(224,data.roads[6])};
  assert.equal(westPlan(changed),changed);
  const revised=westPlan(original);
  assert.equal(revised.roads,original.roads);
  for(const [i,t] of revised.items.entries())if(t!==data.items[i]){
    for(const [x,z] of [t,data.items[i]].filter(Boolean))
      assert.ok(x>=-4710&&x<=-4460&&z>=380&&z<=980);
  }
});

test('a two-way entrance through the paired pillars reaches the western end of 一街',()=>{
  const [x,z]=qingyiLanes().find(t=>t.street==='青怡一街').path[0];
  const plants=D.items.filter(([X,Z,k])=>X>=-4690&&X<=-4510&&Z>=410&&Z<=851&&k<3);
  const fixed=[],plates=[];
  const noop=()=>{};
  westGate({...W,buf:()=>new W.Buf(),box:noop,cyl:noop,solid:(...v)=>fixed.push(v),sign:(...v)=>plates.push(v)});
  assert.ok(fixed.some(([x,z])=>x===westPole[0]&&z===westPole[1]));
  const words=[];
  plates.find(t=>t[7].draw)[7].draw({scale:noop,fillRect:noop,fillText:t=>words.push(t)},240,160);
  assert.equal(words[0],'青怡南路');
  assert.equal(r.n,'绿怡南路');
  for(let i=0;i<=10;i++){
    const u=-462.2+i*.42;
    assert.ok(cut(u,85.1,r,-.05));
    // The mouth of 498 interrupts the opposite pavement east of here.
    if(u< -460)assert.ok(!cut(u,95.2,r,-.05));
    for(let v=z;v<85.1;v+=.25){
      assert.ok(qiWestLift(u,v)>.08);
      for(const [X,Z] of plants)assert.ok(Math.hypot(u-X/10,v-Z/10)>1);
      for(const [X,Z,w,d] of fixed)assert.ok(Math.abs(X-u)>w/2+.49||Math.abs(Z-v)>d/2+.49);
    }
  }
  for(let u=-460;u<=x;u+=.1)for(const v of [z-1.8,z,z+1.8])assert.ok(qiWestLift(u,v)>.08);
});

test('the blue P sits on its backing above the right pier from the garden approach',()=>{
  const boxes=[],signs=[];
  westGate({...W,buf:()=>new W.Buf(),box:(...b)=>boxes.push(b),cyl:()=>{},solid:()=>{},sign:(...s)=>signs.push(s)});
  const [,x,y,z,,w,h]=signs.find(([t])=>t==='P');
  const [,X,Y,Z,width,height,depth]=boxes.find(b=>b[7]==='#243d68');
  assert.equal(x,X);
  assert.ok(w<width&&y-h/2>=Y&&y+h/2<=Y+height);
  assert.ok(z>Z+depth/2&&z-Z-depth/2<.003);
  assert.ok(x-w/2> -456.4&&z<77.6&&y>W.ground(-456.4,77.6)+2.692);
  assert.equal(boxes.filter(b=>b[4]===.024&&b[5]===1.78).length,61);
});

test('the garden edging follows the driveway and leaves the return to 一街 clear',()=>{
  const strips=[];
  westPaving({...W,buf:()=>({quad(a,b,c,d,n){if(n[1]&&a[0]===-456.4&&d[2]>=47.3)strips.push([a,b,c,d]);}})});
  let start=47.3;
  for(const [a,b,c,d] of strips){
    assert.equal(d[2],start);
    for(const [x,y,z] of [a,b,c,d]){
      assert.ok(x>=-456.4&&x<=-456.25);
      assert.ok(Math.abs(y-W.ground(x,z)-qiWestLift(-456.4,z))<.001);
    }
    start=a[2];
  }
  assert.ok(start>77.3&&start<77.4);
});

test('the zebra fits both warning strips between the inlet and the driveway',()=>{
  assert.ok(zebraCrossings(roads).get(r).includes(westZebra));
  for(const side of [-1,1])assert.ok(warningStrip(r,westZebra,side,cut,()=>false));
  const nearby=[];
  W.streetDrains(r,cut,(_,point,d,side)=>{
    if(side>0||Math.abs(d-westZebra)>13)return;
    nearby.push(d);
    assert.ok(Math.abs(d-westZebra)>1.6+.425);
  });
  assert.deepEqual(nearby,[244.5,245.4,259.5,260.4]);
});

for(const compact of [false,true])test('four cars face the drive and clear the road and posts in '+(compact?'compact':'full'),()=>{
  assert.equal(cars.length,4);
  assert.equal(D.qiBays.paint.get(cars[0]).parkModel,1);
  const X=[],Z=[],scene=new T.Scene();
  for(const t of cars){
    const [x,z,,s]=t;
    assert.ok(D.items.includes(t)&&D.qiBays.paint.has(t));
    assert.ok(!blocksTravelLane(x/10,z/10,roadH,s/100));
    for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
      X.push(x/10+u*Math.cos(s/100)+v*Math.sin(s/100));
      Z.push(z/10-u*Math.sin(s/100)+v*Math.cos(s/100));
    }
  }
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.146)<.012);
});

test('only the paved bay fingers and drive connect the cars to road 6',()=>{
  for(const [X,Z] of cars){
    for(let x=X/10;x<-460;x+=.1)assert.ok(qiWestDrive(x,Z/10));
    assert.ok(!qiWestDrive(-469.15,Z/10));
  }
  for(let z=65.5;z<=85.14;z+=.1){
    assert.ok(qiWestDrive(-460,z));
    assert.ok(!qiWestDrive(-456,z));
  }
  for(const z of [77.6,80,81,84])assert.ok(!qiWestDrive(-466.3,z));
  assert.ok(!qiWestDrive(-462.9,84));
  assert.ok(!qiWestDrive(-460,85.2));
});
