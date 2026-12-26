import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hilltopModel,hilltopBlocked,hilltopMap,hilltopLift,makeHilltop} from '../hilltop.js';
import {yuxiuMap,yuxiuLift} from '../yuxiu.js';

W.setData(data);
W.prepRoads();
const {hilltop}=W.D;
const mesh={},parts=[],signs=[],walls=[],tops=[],goals=[];
const plants=makeHilltop({ground:W.ground,lin:W.lin,buf:k=>mesh[k]??=new W.Buf(),walls,tops,
  box:(...a)=>parts.push(a),sign:(...a)=>signs.push(a),cyl(){},schoolGoal:(...a)=>goals.push(a)},hilltop);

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
test('terraces stay above the ground and the six treads match rider height',()=>{
  for(const p of hilltopMap.decks){
    const [[x,z],,[X,Z]]=p;
    for(let u=x;u<X;u+=.4)for(let v=z;v<Z;v+=.4){
      const d=hilltopLift(u,v,W.ground);
      assert.ok(d>.061,[u,v,d].join());
    }
  }
  const stairs=parts.filter(a=>a[6]===.33);
  assert.equal(stairs.length,6);
  for(const [,x,y,z,,h] of stairs)assert.ok(Math.abs(W.ground(x,z)+hilltopLift(x,z,W.ground)-y-h)<.001);
  for(const [x,z] of [[-1010,122],[-994,132],[-922,90],[-1018,102],[-990,10]])
    assert.equal(hilltopLift(x,z,W.ground),0);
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
