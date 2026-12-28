import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hilltopModel,hilltopBlocked,hilltopMap,hilltopLift,makeHilltop} from '../hilltop.js';
import {yuxiuMap,yuxiuLift} from '../yuxiu.js';

W.setData(data);
W.prepRoads();
const {hilltop}=W.D,estate=W.pts(data.estate[0]);
const mesh={},round=[],parts=[],signs=[],walls=[],tops=[],goals=[];
const plants=makeHilltop({ground:W.ground,lin:W.lin,buf:k=>mesh[k]??=new W.Buf(),walls,tops,
  box:(...a)=>parts.push(a),sign:(...a)=>signs.push(a),cyl:(...a)=>round.push(a),schoolGoal:(...a)=>goals.push(a)},hilltop);

test('POI 50 guards an additive pair of Hilltop outlines',()=>{
  const d=hilltopModel(data);
  assert.equal(d.buildings,data.buildings);
  assert.equal(data.hilltop,undefined);
  assert.equal(hilltopModel(d),d);
  assert.equal(d.hilltop.old,undefined);
  assert.deepEqual(hilltop.plan,d.hilltop.plan);
  const roads=data.roads.slice();roads[474]=[];
  for(const raw of [{...data,roads},{...data,buildings:[]},{...data,pois:[]}]){
    assert.equal(hilltopModel(raw),raw);
  }
  assert.deepEqual(tops.map(t=>t.floors),[3,2]);
  let area=0;
  for(const [i,t] of tops.entries()){
    assert.deepEqual(t.p,W.pts(hilltop.plan[i][4]));
    assert.ok(t.hilltop&&t.top>t.lo+3.6*t.floors);
    for(const [j,[x,z]] of t.p.entries()){
      const [X,Z]=t.p[(j+1)%t.p.length];
      area+=(z*X-x*Z)/2;
      assert.ok(W.ground(x,z)<t.lo);
    }
  }
  assert.equal(area,1561);
});

test('Hilltop clears the road and the full Yuxiu uphill drive',()=>{
  for(const poly of [...hilltopMap.decks,...hilltopMap.courts,...hilltopMap.beds,...tops.map(t=>t.p)]){
    for(const [i,[x,z]] of poly.entries()){
      const [X,Z]=poly[(i+1)%poly.length],steps=Math.ceil(Math.hypot(X-x,Z-z)/.2);
      for(let j=0;j<=steps;j++){
        const u=x+(X-x)*j/steps,v=z+(Z-z)*j/steps;
        assert.ok(W.inside(estate,u,v));
        assert.ok(W.roadGap(u,v)>10);
        assert.equal(yuxiuLift(u,v),0);
        assert.ok(hilltopBlocked({x:u,z:v}),[u,v].join());
        assert.ok(v<117&&(u> -1005||v<98+.17*(u+1114)));
      }
    }
  }
  assert.ok(walls.length>=32);
  for(const p of walls)assert.ok(p.length===4&&p.every(Number.isFinite));
  for(const t of [...plants,...yuxiuMap.trees]){
    assert.equal(hilltopBlocked(t),plants.includes(t));
    assert.ok(tops.every(s=>!W.inside(s.p,t.x,t.z)));
  }
});
test('terraces and flared gate apron clear the terrain and meet the actual drive height',()=>{
  for(const p of hilltopMap.decks){
    const [[x,z],,[X,Z]]=p;
    for(let u=x;u<X;u+=.4)for(let v=z;v<Z;v+=.4){
      if(!W.inside(p,u,v))continue;
      const d=hilltopLift(u,v,W.ground);
      assert.ok(d>.061,[u,v,d].join());
    }
  }
  assert.equal(tops[0].lo,27.49);
  const lift=(x,z)=>Math.max(hilltopLift(x,z,W.ground),yuxiuLift(x,z));
  const height=(x,z)=>W.ground(x,z)+lift(x,z);
  // Both approach offsets and the exact join to the Yuxiu strip must
  // be free of steps, even the centimetre between the map polygons.
  for(let x=-1012.8;x<=-1005.02;x+=.08){
    for(let i=0;i<450;i++){
      const z=111.5+.01*i;
      assert.ok(lift(x,z)>.099,[x,z].join());
      assert.ok(Math.abs(height(x,z+.01)-height(x,z))<.00013);
    }
  }
  for(let x=-1005;x<=-942;x+=.23)
    for(let z=111.99;z<=112.07;z+=.005)assert.ok(lift(x,z)>.099);
  for(const [x,z] of [[-1010,122],[-994,132],[-922,90],[-1018,102],[-990,10]])
    assert.equal(hilltopLift(x,z,W.ground),0);
});
test('the five steel posts and both gate leaves leave the central riding line open',()=>{
  const posts=round.filter(([,x,y,z,r])=>z===113.87&&r===.055);
  assert.equal(posts.length,5);
  for(const [,x,y,z] of posts){
    assert.ok(y<tops[0].lo&&Math.abs(x+1007.7)>1.35);
    assert.ok(walls.some(([u,v,U,V])=>v===z&&V===z&&u<x&&U>x));
  }
  // Check physical obstruction at 0.65m on either side of the route.
  for(let z=105.7;z<=115;z+=.13)for(const x of [-1008.35,-1007.7,-1007.05]){
    for(const [a,b,c,d] of walls){
      const dx=c-a,dz=d-b,p=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz);
      const t=Math.min(1,Math.max(0,p));
      assert.ok(Math.hypot(x-a-dx*t,z-b-dz*t)>.6);
    }
    assert.ok(plants.every(t=>Math.hypot(x-t.x,z-t.z)>.93));
  }
  const saplings=plants.filter(t=>t.z===105.5);
  assert.equal(saplings.length,4);
  for(const t of saplings){
    assert.ok(Math.abs(t.lift+W.ground(t.x,t.z)-tops[0].lo)<1e-5);
    assert.ok(t.stretch&&t.c&&Number.isFinite(t.azimuth));
  }
});

test('paired condensers, glazed stair return and apron remain in the estate',()=>{
  const pairs=parts.filter(([m,x,y,z,w])=>m==='metal'&&z===103.28&&w===.957);
  assert.equal(pairs.length,28);
  const glass=mesh.dquPane;
  let west=0,south=0;
  for(let i=0;i<glass.nv;i++){
    const [x,,z]=glass.P.subarray(3*i,3*i+3);
    if(Math.abs(x+958.04)<.001&&z>99)west++;
    if(Math.abs(z-105.04)<.001&&x< -947)south++;
  }
  assert.deepEqual([west,south],[36,60]);
  for(const b of Object.values(mesh))for(let i=0;i<b.nv;i++)
    assert.ok(W.inside(estate,b.P[i*3],b.P[i*3+2]));
  for(const [,x,,z,w,,d] of parts)for(const dx of [-1,1])for(const dz of [-1,1]){
    const r=Math.hypot(w,d)/2;
    assert.ok(W.inside(estate,x+dx*r,z+dz*r));
  }
});

test('west sign, glazing, courts and canopy emit finite geometry',()=>{
  assert.deepEqual(signs.map(a=>a[0]),['祈福半山幼儿园','CLIFFORD HILLTOP KINDERGARTEN']);
  assert.ok(signs.every(([,x,y,z,a])=>a===-Math.PI/2&&x< -1006&&z>95&&y<tops[0].top));
  assert.equal(goals.length,2);
  assert.ok(mesh.dquPane.nv>400);
  for(const [,x,y,z,w,h,d] of parts)assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&d>0&&h>0);
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
