import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {warehouseSite,warehouseShell,warehouseFronts,warehouseLift} from '../warehouse-fronts.js';
import {sceneBuildings} from '../hupan-site.js';
import D from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(D);
W.prepRoads();
const road=W.roads[1064];
const plan=W.D.warehouse;
const tops=roofs.filter(t=>warehouseShell(t,W.D));
const [x,z,u,v]=W.at(road,0);
const along=(X,Z)=>(X-x)*u+(Z-z)*v;
const offset=(X,Z)=>(Z-z)*u-(X-x)*v;

test('the steel shed stays separate from the two numbered concrete roofs in all maps',()=>{
  assert.equal(warehouseSite(W.D),W.D);
  assert.equal(tops.length,3);
  assert.deepEqual(tops.map(t=>t.floors),[1,3,3]);
  assert.deepEqual(tops.slice(1).map(t=>t.name),['中创汇 · 1栋','中创汇 · 2栋']);
  for(const [i,t] of tops.entries()){
    assert.ok(sceneBuildings(W.D).includes(plan[i]));
    assert.deepEqual(t.p,W.pts(plan[i][4]).reverse());
    assert.ok(t.p.every(p=>W.roadGap(...p)>6));
    const moved=structuredClone(t);
    moved.p[1][1]+=.1;
    assert.ok(!warehouseShell(moved,W.D));
  }
  for(const index of [5360,5361]){
    const d={...D,buildings:D.buildings.slice()};
    d.buildings[index]=structuredClone(d.buildings[index]);
    d.buildings[index][4][0]++;
    assert.equal(warehouseSite(d),d);
  }
  const gap=along(...tops[1].p[1])-along(...tops[2].p[0]);
  assert.ok(gap>6.8&&gap<7.2);
  assert.ok(along(...tops[1].p[0])+3<along(...tops[0].p[1]));
  assert.ok(along(...tops[2].p[1])>Math.max(...W.pts(D.buildings[5364][4]).map(p=>along(...p)))+1);
});

test('generated parking and trees clear the three entrances and the realigned long sides',()=>{
  const site=warehouseSite(D);
  assert.ok(site.items.length<D.items.length);
  for(const [X,Z,k] of site.items){
    if(X<11900||X>13600||Z> -5550||Z< -7000||k===3)continue;
    const s=along(X/10,Z/10),d=offset(X/10,Z/10);
    if(k<3)assert.ok(s<=43||s>=117||Math.abs(d)>=5);
    if(k===4&&s>101&&s<118)assert.ok(d<0||d>=9.8);
    if(k===4&&s>46.8&&s<100.5)assert.ok(d<0||d>=109);
  }
});

function build(compact){
  const batches={},boxes=[],signs=[],stops=[],night=[],mats={};
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},
    {get:(t,k)=>t[k]??(()=>{})});
  let beams=0;
  const frame=warehouseFronts({...W,tops,night,mats,buf:k=>batches[k]??=new W.Buf(),
    cv:(width,height)=>[{width,height},ctx],tx:x=>x,V:(...a)=>a,beam(){beams++},
    box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),solid:(...a)=>stops.push(a)},compact);
  return {batches,boxes,beams,signs,stops,night,mats,frame};
}

test('wheel height follows both concrete strips and the gate grate in their rotated frame',()=>{
  assert.equal(warehouseLift(1234,-642),0);
  for(const compact of [true,false]){
    const {frame,batches}=build(compact),{x,z,a,b,w}=frame;
    const at=(u,v)=>warehouseLift(x+a*u-b*v,z+b*u+a*v,frame);
    for(const [u,v] of [[-2.01,4],[w+29.01,0],[w+.87,6.51],[w-.01,-8],[w+6.94,-3],[w+1,-94.01]])
      assert.equal(at(u,v),0);
    for(const [u,v] of [[-1.99,4],[w+28.99,2],[w+.87,5.99],[w+.01,-8],[w+6.92,-3],[w+1,-93.99]])
      assert.equal(at(u,v),.112);
    for(let i=0;i<18;i++){
      const u=w+.38+i*.277;
      assert.equal(at(u+.228,.281),.13);
      assert.equal(at(u+.111,.232),.13);
      for(let j=0;j<3;j++)assert.equal(at(u+.111,.286+j*.33),.139);
    }
    const {P,nv}=batches.lane;
    for(let i=0;i<nv;i+=4){
      const [X,Z]=[0,2].map(k=>(P[3*i+k]+P[3*i+k+6])/2);
      assert.ok(warehouseLift(X,Z,frame)>=.112);
      assert.ok(Math.abs(P[3*i+1]-W.ground(P[3*i],P[3*i+2])-.112)<.001);
    }
  }
});

test('the gate opens only the near kerb with continuous paving across the join',()=>{
  const cut=W.kerbCuts([]),{frame}=build(true);
  for(let d=68;d<79;d+=.1){
    const [x,z,u,v]=W.at(road,d);
    assert.equal(cut(x+v*2.38,z-u*2.38,road,0),false);
    if(d>70&&d<76.7){
      assert.equal(cut(x-v*2.38,z+u*2.38,road,0),true);
      for(let w=2.3;w<7;w+=.04)
        assert.ok(warehouseLift(x-v*w,z+u*w,frame)>=.112);
    }else if(d<69.5||d>77)assert.equal(cut(x-v*2.38,z+u*2.38,road,0),false);
  }
});

test('both profiles share the gate, screens, building numbers, entrance signs and lit glazing',()=>{
  const lite=build(true),full=build(false);
  assert.deepEqual(lite.stops,full.stops);
  assert.deepEqual(lite.signs,full.signs);
  assert.ok(full.boxes.length>lite.boxes.length);
  for(const {batches,boxes,beams,signs,stops,night,mats} of [lite,full]){
    const glass=mats.warehouseGlass;
    assert.equal(glass.map.image,null);
    glass.onBeforeRender(null,null,{position:{x:1260,y:21,z:-638}});
    assert.deepEqual(glass.map.image,{width:512,height:384});
    assert.deepEqual(glass.emissiveMap.image,{width:256,height:192});
    assert.equal(night[0][0],mats.warehouseGlass);
    assert.ok(night[0][1]>night[0][2]);
    assert.equal(boxes.filter(b=>b[4]===.093&&b[5]===2.17).length,2*2*2*12);
    const names=signs.map(([s])=>[].concat(s).join(''));
    for(const name of ['1栋','2栋','欣欣便利店','中创汇'])assert.ok(names.includes(name));
    for(const [,X,Y,Z,,w,h,opt] of signs){
      assert.ok(Y>W.ground(X,Z)+1);
      assert.ok(Math.max(w,h)*opt.pixelsPerMetre<430);
    }
    for(const [X,Z,w,d,yaw] of stops){
      const a=Math.cos(yaw),b=Math.sin(yaw);
      for(const i of [-w/2,w/2])for(const j of [-d/2,d/2]){
        const s=along(X+i*a+j*b,Z-i*b+j*a);
        assert.ok(offset(X+i*a+j*b,Z-i*b+j*a)>4.9);
        assert.ok(s<71.9||s>75.3,'keep the central drive clear');
      }
    }
    for(const [,x,y,z,w,h,d] of boxes)
      assert.ok(Number.isFinite(x+y+z)&&Math.min(w,h,d)>0);
    let triangles=12*(boxes.length+beams);
    for(const b of Object.values(batches)){
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
      triangles+=b.ni/3;
    }
    assert.ok(triangles<(boxes===lite.boxes?6850:8000),triangles);
  }
});

test('the service board and shutter notice face the pavement with a single ridge on the blue shed',()=>{
  for(const compact of [true,false]){
    const {boxes,batches}=build(compact);
    const {P,nv}=batches.plain;
    const sizes=[];
    for(let i=0;i<nv*3;i+=12)
      sizes.push([Math.hypot(P[i+3]-P[i],P[i+5]-P[i+2]),P[i+7]-P[i+1]]);
    const count=(w,h)=>sizes.filter(([l,y])=>Math.abs(l-w)<.001&&Math.abs(y-h)<.001).length;
    assert.equal(count(.237,.329),1);
    assert.equal(count(1.13,.064),12);
    assert.equal(boxes.filter(b=>b[7]==="#527da2").length,compact?9:19);
  }
});
