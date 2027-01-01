import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {gateApproach,gateGrille,gateFlag,gateSurface,gateLane,
  gateTrees,onGateApron,clearGateLamps} from '../gate-approach.js';
import {gatePier,gateTower} from '../gate-tower.js';
import {lensPosition} from '../street-lighting.js';
import {rideStart} from '../ride-starts.js';
import {roadProfile} from '../road-wear.js';

W.setData(data);
W.prepRoads();
const batches={},walls=[],plants=[],arms=[],signs=[],boxes=[],posts=[];
const kit={
  ground:W.ground,lin:W.lin,walls,plants,buf:m=>batches[m]??=new W.Buf(),
  cyl:(...a)=>posts.push(a),box:(...a)=>boxes.push(a),V:(...v)=>v,beam:(...a)=>arms.push(a),sign:(...a)=>signs.push(a)
};
gateApproach(kit);
const y=W.ground(-139,-529);
const solid=(x,z,w,d)=>{
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+w*a/2,z+d*b/2]);
  p.forEach((a,i)=>walls.push([...a,...p[(i+1)%4]]));
};
const pier={...kit,solid,pyr(){},beam(){},sign(){}};
for(const x of [-168,-158,-120.6,-110])gatePier(pier,x,y,-529);
gateTower(pier,-139,y,-529);

test('the gate apron uses a continuous concrete grid across the four spans',()=>{
  const b=batches.lane;
  let area=0;
  for(let k=0;k<b.ni;k+=3){
    const i=b.I[k];
    if(!b.N[4*i+1])continue;
    const [x,h,z]=b.P.subarray(3*i,3*i+3);
    assert.ok(onGateApron(x,z));
    assert.ok(Math.abs(h-W.ground(x,z)-gateSurface)<.00001);
    assert.equal(b.C[4*i+3],roadProfile({w:58},0,true));
    assert.equal(b.U[2*i],x+139);
    assert.equal(b.U[2*i+1],z+556);
    const j=b.I[k+1],l=b.I[k+2];
    area+=Math.abs((b.P[3*j]-x)*(b.P[3*l+2]-z)-(b.P[3*l]-x)*(b.P[3*j+2]-z))/2;
  }
  assert.equal(area,58*39);
  assert.ok(plants.every(([x,z])=>onGateApron(x,z)));
});

test('all four readers have clear indicators and raised arms outside the overhead grille',()=>{
  assert.equal(arms.length,32);
  const leds=signs.filter(([text])=>text.includes('●'));
  assert.equal(leds.length,4);
  assert.equal(leds.filter(s=>s[4]===Math.PI).length,2);
  for(const [,a,b] of arms){
    assert.ok(a[1]<b[1]);
    assert.ok(Math.abs(a[2]+529)>3);
    assert.ok(onGateApron(b[0],b[2]));
  }
  const words=[];
  const board=signs.at(-1),lines=[];
  assert.equal(board.at(-1).gateNotice,true);
  assert.ok(board[6]/board[5]>1.8);
  board.at(-1).draw({fillText:ch=>words.push(ch),beginPath(){},stroke(){},
    moveTo:(x,y)=>lines.push([x,y]),lineTo:(x,y)=>lines.push([x,y])},100,200);
  assert.ok(lines[1][0]<lines[0][0]&&lines[1][1]>lines[0][1]);
  assert.equal(words.join(''),'持住户证登记及无牌车辆');
});

test('rider, buses and scooters pass the gate towers and planted islands',()=>{
  const start=rideStart('#maingate');
  const minGap=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]));
  let old=Infinity;
  for(let d=15;d<61;d+=.25){
    const [x,z,tx,tz]=W.at(W.roads[7],d);
    const bikeX=start.x-(z-start.z)*Math.tan(start.h);
    assert.ok(minGap(bikeX,z)>.6);
    for(const [o,r] of [[.16,1.35],[.3,.48]]){
      const u=x-tz*7.6*o,v=z+tx*7.6*o;
      old=Math.min(old,minGap(u,v));
      assert.ok(minGap(gateLane(u,v),v)>r);
    }
    const road=W.roads[8];
    const [a,b,c,e]=W.at(road,road.len-d);
    for(const o of [.16,.3])assert.ok(minGap(a-e*road.w*o,b+c*road.w*o)>1.35);
  }
  assert.ok(old<.1);
  assert.equal(gateLane(-156,-560),-156);
  assert.equal(gateLane(-156,-500),-156);
  assert.equal(gateLane(-131,-529),-131);
});

test('tree stems clear the buildings and all three moved lamps still light the carriageway',()=>{
  for(const {x,z} of gateTrees()){
    assert.ok(W.roadGap(x,z)>2);
    assert.ok(!onGateApron(x,z));
    assert.ok(!data.buildings.some(b=>W.inside(W.pts(b[4]),x,z)));
  }
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const {nearRoad}=roadIndex(W.roads),before=items.map(t=>t.z);
  clearGateLamps(items);
  const changed=items.filter((t,i)=>before[i]!==t.z);
  assert.equal(changed.length,3);
  for(const p of changed){
    assert.equal(p.k,3);
    assert.ok(!onGateApron(p.x,p.z));
    assert.ok(nearRoad(p.x,p.z).e>.4);
    const {x,z}=lensPosition(p);
    assert.ok(nearRoad(x,z).e<0);
  }
});

test('rings, folds and sloping bed faces have no collapsed triangles',()=>{
  for(const x of [-145.2,-131.3])gateFlag(kit,x,y,-529);
  for(const [a,b] of [[-168,-158],[-158,-141],[-137,-120.6],[-120.6,-110]])
    gateGrille(kit,(a+b)/2,y,-529,b-a);
  let count=0;
  for(const b of Object.values(batches)){
    count+=b.ni/3;
    b.orient();
    for(let k=0;k<b.ni;k+=3){
      const [a,c,d]=b.I.subarray(k,k+3);
      const delta=i=>[0,1,2].map(j=>b.P[i*3+j]-b.P[a*3+j]);
      const [x,y,z]=delta(c),[X,Y,Z]=delta(d);
      const [nx,ny,nz]=b.N.subarray(a*4,a*4+3);
      assert.ok((y*Z-z*Y)*nx+(z*X-x*Z)*ny+(x*Y-y*X)*nz>0);
    }
  }
  assert.equal(batches.mainGateGlass.ni/6,8);
  assert.ok(count<2820);
});

test('each gate controller stands between two clipped shrubs on exposed paving',()=>{
  const cabinets=boxes.filter(([m,,,,w,h])=>m==='metal'&&w===.43&&h===1.14);
  assert.equal(cabinets.length,4);
  for(const [,x,y,z,w,,d] of cabinets){
    const hedges=boxes.filter(([m,X])=>m==='hedge'&&X===x);
    assert.equal(hedges.length,2);
    assert.ok((hedges[0][3]<z)!==(hedges[1][3]<z));
    for(const [,,Y,Z,W0,,D] of hedges){
      assert.ok(Math.abs(Y-W.ground(x,Z)-gateSurface-.14)<.005);
      assert.ok(W0>w&&Math.abs(Z-z)>(D+d)/2);
      assert.ok(Math.abs(y-Y-.06)<.001);
    }
  }
  const bases=boxes.filter(([m,,,,w,h,d])=>m==='metal'&&w===.17&&d===.17&&h===.036);
  assert.equal(bases.length,6);
  for(const [,x,y,z] of bases){
    const lift=y-W.ground(x,z)-gateSurface;
    assert.ok(Math.min(Math.abs(lift),Math.abs(lift-.14))<.005);
    assert.ok(walls.some(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]<.5));
  }
});

test('both inner spans have rideable lanes on each side of the splitter',()=>{
  for(const x of [-154.4,-147.7,-134.8,-128.7]){
    for(let z=-537;z< -519;z+=.17){
      const clearance=Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]));
      assert.ok(clearance>1.35,[x,z,clearance].join());
    }
  }
  for(const [m,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    if(m==='metal'&&w===1.26)assert.ok(y-W.ground(x,z)-gateSurface>2.1);
  }
});
