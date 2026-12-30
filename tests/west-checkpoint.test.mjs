import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {westCheckpoint} from '../west-checkpoint.js';
import {clearWestGate,onWestGate,westGateHeight,gateZ,boothX} from '../west-checkpoint-apron.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
function scene(){
  const boxes=[],solids=[],buffers={},cylinders=[],lamps=[],signs=[];
  westCheckpoint({...W,buf:k=>buffers[k]??=new W.Buf(),canopyLamps:lamps,
    box:(...args)=>boxes.push(args),solid:(...args)=>solids.push(args),
    cyl:(...args)=>cylinders.push(args),sign:(...args)=>signs.push(args)});
  return {boxes,solids,buffers,cylinders,lamps,signs};
}

test('the western road signature enables one numbered Hilltop checkpoint',()=>{
  westCheckpoint({D:{}});
  assert(W.D.west);
  assert.equal(W.roads[20].w,7.6);
  const {boxes,lamps,signs,buffers,cylinders}=scene();
  assert.equal(lamps.length,2);
  assert.deepEqual(signs.map(([s])=>[].concat(s).join('').replaceAll(' ','')),['半山区CLIFFORDHILLTOP','7','P','半山会所SKYLINECLUB']);
  assert(signs[0][3]<gateZ&&signs[0][4]===Math.PI);
  assert.equal(boxes.filter(([m,x,y,z,w,h,d])=>m==='white'&&d===1.71).length,60);
  assert.equal(boxes.filter(([,x,y,z,w,h,d,c])=>c==='#aa2827').length,9);
  let triangles=boxes.length*12+cylinders.length*32;
  for(const {P,nv,I,ni} of Object.values(buffers)){
    assert(P.subarray(0,nv*3).every(Number.isFinite));
    assert(I.subarray(0,ni).every(i=>i<nv));
    triangles+=ni/3;
  }
  assert(triangles<9200,triangles);
});

test('full width of road 20 remains open on both sides of the centreline',()=>{
  const {boxes,solids}=scene();
  for(const [x,z,w,d] of solids){
    for(const i of [-1,1])assert(W.roadGap(x,z+d*i/2)>w/2,[x,z,w,d]);
  }
  for(const [,x,y,z,w,,d] of boxes){
    if(W.roadGap(x,z)>w/2)continue;
    for(const t of [-.5,.5])assert(y-W.ground(x,z+t*d)-westGateHeight>4.4,[x,y,z,w,d]);
  }
  const shut=W.kerbCuts([]);
  for(const x of [-1122.48,-1114.73]){
    for(const z of [0,gateZ,37])assert(shut(x,z,W.roads[20],.2));
    for(const z of [-8,44])assert(!shut(x,z,W.roads[20],.2));
  }
});

test('the striped apron and rider follow the same hillside grade',()=>{
  const {buffers}=scene();
  assert(onWestGate(boothX,gateZ));
  assert(!onWestGate(boothX,-2));
  for(const [p,h] of [[buffers.lane,0],[buffers.white,.016]])for(let k=0;k<p.ni;k+=3){
    const avg=j=>(p.P[3*p.I[k]+j]+p.P[3*p.I[k+1]+j]+p.P[3*p.I[k+2]+j])/3;
    const x=avg(0),z=avg(2);
    if(x< -1132.95||x> -1109.67||z<=-1.49||z>=37.49||avg(1)>24)continue;
    assert(onWestGate(x,z));
    assert(Math.abs(avg(1)-W.ground(x,z)-westGateHeight-h)<.021,[x,z,avg(1)]);
  }
});

test('repositioning existing trees, lamp and parking preserves vehicle and riding clearances',()=>{
  const {solids}=scene();
  let parked=0;
  for(const [X,Z,k] of data.items){
    const p={x:X/10,z:Z/10,k};
    if(!onWestGate(p.x,p.z))continue;
    clearWestGate(p);
    if(k!==4){assert(!onWestGate(p.x,p.z));continue}
    parked++;
    assert(W.roadGap(p.x,p.z)>1.2);
    for(const [x,z,w,d] of solids)
      assert(Math.abs(p.x-x)>w/2+1.2||Math.abs(p.z-z)>d/2+2.6,[p.x,p.z,x,z]);
  }
  assert.equal(parked,5);
});

test('the club directory and opposite camera pole stand in planting beyond the two huts',()=>{
  const {boxes,solids,signs,cylinders,buffers}=scene();
  const [,x,y,z,angle]=signs.find(([t])=>t[1]==='SKYLINE CLUB');
  assert(Math.sin(angle)>.7&&Math.cos(angle)<-.4);
  assert(x<boothX&&y>W.ground(x,z)+3);
  const beds=solids.filter(([,z,w])=>z===11.27&&w===1.45);
  assert.equal(beds.length,2);
  for(const [X,Z,w,d] of beds){
    assert(Z-d/2>2.31+2.01+1.5&&Z+d/2<gateZ-2.96);
    assert(onWestGate(X-w/2,Z)&&onWestGate(X+w/2,Z));
    assert.equal(boxes.filter(([m,u,h,v,width])=>m==='metal'&&width===.147&&Math.abs(u-X)<1).length,20);
  }
  const mast=cylinders.find(([,x,y,z,r,h])=>h===3.49&&r===.073);
  assert(mast&&Math.abs(mast[1]-beds[1][0])<.5&&Math.abs(x-beds[0][0])<.5);
  assert.equal(buffers.hedge.ni/6,6*8*3);
});

test('the west bay faces south beside its blue board and the round cover cuts the north lane stripe',()=>{
  const t={k:4,x:-1115.8,z:21.5,s:-3.14};
  clearWestGate(t);
  assert.equal(t.x,-1128.25);
  assert.equal(t.s,0);
  assert.equal(t.parkModel,0);
  assert.ok(t.c&&t.samplePaint);
  const {boxes,buffers,solids}=scene();
  const [,x,,z,w,,d]=boxes.find(q=>q[7]==='#204880');
  assert.ok(solids.some(([X,Z,W,D])=>Math.abs(x-X)+w/2<=W/2&&Math.abs(z-Z)+d/2<=D/2));
  const {P,nv}=buffers.laneIron;
  assert.equal(nv,4);
  let X=0,Z=0;
  for(let i=0;i<4;i++){
    const [a,y,b]=P.subarray(i*3,i*3+3);
    assert.ok(Math.abs(y-W.ground(a,b)-westGateHeight-.026)<.001);
    X+=a/4;Z+=b/4;
  }
  assert.ok(Math.abs(X+1118.58)<.3&&Z<gateZ-7.74&&Z>gateZ-10.9);
});
