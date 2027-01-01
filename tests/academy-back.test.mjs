import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Matrix4,Euler,Quaternion,BoxGeometry} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {schoolBack} from '../academy-back.js';
import {backLift,backPlant,lane,gate,drum,theatreEdge,skew,fenceX,path,inGate} from '../academy-back-plan.js';

W.setData(data);W.prepRoads();
const block=i=>{
  const p=W.pts(W.D.buildings[i][4]),lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
  return {academy:i,p,lo,top:lo+1+3.6*W.D.buildings[i][1],floors:W.D.buildings[i][1]};
};
const tops=[767,5777,5778].map(block);
function build(){
  const quads=[],boxes=[],walls=[],solids=[],lamps=[],signs=[],fits=[];let round=0;
  const env={...W,tops,walls,fits,canopyLamps:lamps,night:null,
    buf:m=>({quad:(...q)=>quads.push([m,...q]),tri(){},v(){}}),
    box:(m,...b)=>boxes.push([m,...b]),put:(m,g)=>{round+=(g.index?g.index.count:g.attributes.position.count)/3},
    at:()=>new Matrix4(),cyl:(...c)=>{round+=(c[7]??14)*4},sign:(...s)=>signs.push(s),
    solid(x,z,w,d,ry=0){
      solids.push([x,z,w,d,ry]);
      const c=Math.cos(ry),s=Math.sin(ry),q=[[-1,-1],[1,-1],[1,1],[-1,1]]
        .map(([i,j])=>[x+i*w/2*c+j*d/2*s,z-i*w/2*s+j*d/2*c]);
      q.forEach((a,i)=>walls.push([...a,...q[(i+1)%4]]));
    }};
  const items=schoolBack(env);
  return {quads,boxes,walls,solids,lamps,signs,items,round};
}
const b=build();
const gap=(x,z,[a,c,A,C])=>{
  const u=A-a,v=C-c,t=Math.max(0,Math.min(1,((x-a)*u+(z-c)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-t*u,z-c-t*v);
};

test('every face of the rear elevation looks the way its normal says',()=>{
  let bad=[];
  for(const [m,A,B,C,D,n] of b.quads){
    assert.ok([A,B,C,D,n].flat().every(Number.isFinite),m);
    const v=p=>new Vector3(...p),e=v(C).sub(v(A)).cross(v(D).sub(v(B)));
    if(e.length()<1e-7)continue;
    if(e.normalize().dot(v(n).normalize())<.6)bad.push([m,A,B,n].join(' | '));
  }
  assert.deepEqual(bad.slice(0,4),[]);
  assert.ok(b.boxes.every(x=>x.slice(1,7).every(Number.isFinite)&&x[4]>0&&x[5]>0&&x[6]>0));
});

test('a walker can enter beside 3号门, follow the lane north and reach the kindergarten side',()=>{
  const e=gate.x+skew(-150),routes=[
    [[410.2,-148.3],[405,-148.35],[e+.05,-148.3],[398.5,-148.4],[396,-152]],
    [[396,-152],[396.8,-172],[396.6,-200],[396.8,-262],[398.8,-284]],
    [[396,-152],[396,-130],[396,-100],[395.5,-74],[395.1,-58],[395.1,-6]]];
  for(const r of routes)for(let i=1;i<r.length;i++){
    const [a,c]=r[i-1],[A,C]=r[i],n=Math.ceil(Math.hypot(A-a,C-c)/.1);
    for(let k=0;k<=n;k++){
      const x=a+(A-a)*k/n,z=c+(C-c)*k/n;
      for(const w of b.walls)assert.ok(gap(x,z,w)>.34,[x,z,...w].map(v=>v.toFixed(2)).join());
      assert.ok(!tops.some(t=>W.inside(t.p,x,z)),x+','+z);
    }
  }
});

test('the lane, drives and bays join without a step a walker could trip on',()=>{
  const h=(x,z)=>W.ground(x,z)+backLift(x,z);
  for(const z of [-148.3,-153,-64])for(let x=396;x<408.7;x+=.05){
    assert.ok(Math.abs(h(x+.05,z)-h(x,z))<.05,x+','+z);
  }
  for(let z=-289;z<-58;z+=.5){const l=lane(z),x=(l[0]+l[1])/2;assert.ok(backLift(x,z)===.05)}
});

test('the drum overhangs its set-back base and stays inside the lane',()=>{
  const ring=tops[1].p;
  for(const [x,z] of drum){
    assert.ok(!W.inside(ring,x,z),'base is set back at '+z);
    const l=lane(z);assert.ok(!l||x<l[0]+4);
  }
  assert.ok(theatreEdge.every(([x])=>x<=387.6));
});

test('planting leaves both gates open and cars stay in the angled bays',()=>{
  const trees=b.items.filter(t=>t.k===0),cars=b.items.filter(t=>t.k===4);
  assert.ok(trees.length>35&&trees.length<70,String(trees.length));
  assert.ok(cars.length>20&&cars.length<46,String(cars.length));
  for(const t of trees){
    assert.ok(!inGate(t.z)&&t.x<fenceX+skew(t.z));
    const l=lane(t.z);if(l)assert.ok(t.x>l[1]+.3||t.x<l[0]-2, // one court tree stands west of the lane
      t.x+','+t.z);
  }
  for(const c of cars){
    const u=c.x-skew(c.z);
    assert.ok(u>406.4&&u<407.6);
    assert.ok(W.roadGap(c.x,c.z)>3.3);
    assert.ok(!inGate(c.z));
  }
  assert.ok(backPlant({x:406,z:-100,k:2})&&!backPlant({x:410.3,z:-100,k:3})&&!backPlant({x:419,z:-100,k:0}));
  assert.ok(!backPlant({x:406,z:-320,k:0}));
});

test('the whole rear elevation stays light',()=>{
  const tris=b.quads.length*2+b.boxes.length*12+b.round;
  console.log('academy-back triangles',tris,'quads',b.quads.length,'boxes',b.boxes.length,'round',b.round,'lamps',b.lamps.length);
  assert.ok(tris<34000,String(tris));
  assert.ok(b.signs.length<=3);
});

test('map taps behind the school land on the lane, outside every wall',async()=>{
  const {campusMapStart}=await import('../campus-map-start.js');
  const ids=new Set();
  for(const [x,z] of [[396,-250],[396,-180],[398,-150],[396,-100],[395,-65],[395,-30]]){
    const p=campusMapStart(x,z);ids.add(p.id);
    assert.equal(backLift(p.x,p.z),.05);
    for(const w of b.walls)assert.ok(gap(p.x,p.z,w)>.6);
  }
  assert.deepEqual([...ids].sort(),['gate3','rearcourt','rearlane']);
});
