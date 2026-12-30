import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {mingduArcade,arcadeBays,beds} from '../mingdu-arcade.js';
import {mingduGateCars,mingduDrive,mingduGateLift} from '../mingdu-gate.js';

W.setData(data);W.prepRoads();
function checkSite(){
  const edges=[],signs=[],boxes=[],panels=[],plates=[],bands=[];
  const ctx={ground:W.ground,lin:W.lin,
    box:(mat,x,y,z,w,h,d,color)=>boxes.push({mat,x,y,z,w,h,d,color}),
    solid:(x,z,w,d)=>edges.push({x,z,w,d}),
    buf:mat=>({quad(...v){
      if(mat==='mingduSigns')(v[1][0]-v[0][0]<.4?plates:signs).push(v);
      if(mat==='metal'&&v[0][2]< -146)bands.push(v);
      if(mat==='plain'&&v[0][2]< -143)panels.push(v);
      for(const p of v.slice(0,4))assert(p.every(Number.isFinite));
    }})};
  mingduArcade(ctx);
  return {edges,signs,boxes,panels,plates,bands,ctx};
}

test('Jinfu storefronts have recessed doors behind one sign per bay',()=>{
  const {signs,boxes}=checkSite();
  assert.equal(signs.length,arcadeBays.reduce((n,b)=>n+b[2].length,0));
  for(const [a,b,c,d,,uv] of signs){
    assert(a[0]<b[0]&&a[1]<d[1]&&c[1]===d[1]);
    assert(uv.flat().every(v=>v>=0&&v<=1));
    const x=(a[0]+b[0])/2;
    assert(boxes.some(p=>p.mat==='metal'&&Math.abs(p.x-x)<.01&&p.z<a[2]-2.5&&p.h>3));
  }
  for(const p of boxes)assert(p.w>0&&p.h>0&&p.d>0&&Number.isFinite(p.y));
  assert(boxes.length<1600);
});
test('planters, shelter, parked vehicles and scooters leave access to the shops',()=>{
  const {edges}=checkSite();
  for(const {x,z,w,d} of edges){
    for(const a of [-1,1])for(const b of [-1,1])
      assert.ok(W.roadGap(x+w/2*a,z+d/2*b)>.9);
    // A continuous walking strip in front of every arcade pier.
    assert.ok(Math.abs(z+142.1)>d/2+.7);
  }
  const parked=mingduGateCars().filter(p=>p.x<-625);
  assert.equal(parked.filter(p=>p.k===5).length,9);
  for(const p of parked){
    assert.ok(Math.abs(p.x+720.41)>3.5);
    const [halfLength,halfWidth]=p.k===4?[2.52,1.02]:[.98,.38];
    const extent=halfLength*Math.abs(Math.cos(p.s))+halfWidth*Math.abs(Math.sin(p.s));
    for(const [a,b] of beds)if(a<p.x&&p.x<b)
      assert.ok(-134.76-p.z>extent+.54);
  }
});
test('the sign sheet is drawn lazily, reuses its night image and releases CPU pixels',()=>{
  const {ctx}=checkSite(),mats={},night=[],sizes=[];
  const cv=size=>{
    sizes.push(size);
    return [{width:size,height:size},new Proxy({},{get:()=>()=>{}})];
  };
  mingduArcade({...ctx,cv,mats,night,compact:true});
  assert.deepEqual(sizes,[]);
  const m=mats.mingduSigns;
  assert.equal(m.map,m.emissiveMap);
  for(const x of [0,-200,-729]){
    m.onBeforeRender(null,null,{position:{x,y:14,z:-128}});
    if(m.map.onUpdate)m.map.onUpdate(m.map);
  }
  assert.deepEqual(sizes,[128,768]);
  assert.equal(m.map.image.width,1);
  assert.equal(night[0][0],m);
});

test('the western aisle reaches the gate deck clear of the arcade and the parked row',()=>{
  const {edges}=checkSite(),parked=mingduGateCars().filter(p=>p.x< -640&&p.k===4);
  assert.equal(parked.length,13);
  for(const t of parked){
    assert.ok(mingduDrive(t.x,t.z));
    assert.ok(t.z-2.52*Math.abs(Math.cos(t.s))-1.02*Math.abs(Math.sin(t.s))> -141.18);
  }
  for(let x=-823;x< -613;x+=.25){
    assert.ok(mingduDrive(x,-142.2)&&mingduGateLift(x,-142.2)>0);
    assert.ok(edges.every(e=>Math.abs(x-e.x)>e.w/2+1||Math.abs(e.z+142.2)>e.d/2+1));
  }
  assert.ok(mingduDrive(-618,-130));
  for(const [x,z] of [[-824,-142],[-612,-142],[-730,-145],[-740,-128],[-620,-128]])
    assert.equal(mingduDrive(x,z),false);
});


test('bank piers have single cage lights and paired lights at the cladding joins',()=>{
  const {boxes,panels}=checkSite();
  const lights=boxes.filter(p=>p.mat==='metal'&&p.w===.301&&p.h===.781);
  const count=x=>lights.filter(p=>Math.abs(p.x-x)<.25).length;
  assert.equal(count(-746.6),1);
  for(const x of [-759.2,-716.5])assert.equal(count(x),2);
  assert.equal(lights.length,47);
  assert.equal(panels.length,8*lights.length);
  for(const [a,b,c,d] of panels){
    assert.ok(a[0]<b[0]&&a[1]<d[1]&&a[2]===c[2]);
  }
});

test('four CCB warnings share the sign atlas and blue bands sit behind the handles',()=>{
  const {plates,bands,signs}=checkSite();
  assert.equal(plates.length,4);
  assert.equal(bands.length,6);
  for(const [a,b,c,d,,uv] of plates){
    assert(a[0]>-717&&b[0]<-699&&a[2]>-143.76&&a[2]<-143.74);
    assert(a[0]<b[0]&&a[1]<d[1]&&b[1]<c[1]);
    assert(uv.every(([u,v])=>u>.8125&&u<1&&v>0&&v<.125));
  }
  for(const [,,,,,uv] of signs)assert(uv.every(([u,v])=>v>.125||u<.8125));
  for(const [a,b,c] of bands){
    assert(a[2]>-146.678&&a[2]<-146.644);
    assert(a[0]<b[0]&&b[1]<c[1]&&b[0]-a[0]>5.5);
  }
});
