import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyWall} from '../academy-site.js';
import {makeDormFacades,dormBlocked,dormLift} from '../academy-dorms.js';

W.setData(data);
W.prepRoads();
function build(academy){
  const [,floors,,,ring]=W.D.buildings[academy],p=W.pts(ring);
  const lo=Math.max(...p.map(q=>W.ground(...q)))+.25,top=lo+floors*3.6+1;
  const cells={},posts=[],boxes=[];
  makeDormFacades({
    ground:W.ground,lin:W.lin,buf:m=>cells[m]??=new W.Buf(),
    box(m,x,y,z,w,h,d){
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
      boxes.push({x,y,z,w,h,d});
    },
    solid:(x,z,w,d)=>posts.push({x,z,w,d})
  },{p,lo,top,floors,academy});
  return {p,lo,top,floors,cells,posts,boxes};
}
const sw=build(766),se=build(765);

test('dorm windows sit outside the source walls and each fold faces outward',()=>{
  let triangles=0;
  for(const [id,{cells,lo,top,p,boxes}] of [[766,sw],[765,se]]){
    assert.ok(p.every((a,i)=>academyWall(id,a,p[(i+1)%p.length])));
    triangles+=boxes.length*12;
    for(const [m,{P,N,I,ni}] of Object.entries(cells)){
      triangles+=ni/3;
      for(let i=0;i<ni;i+=3){
        const [a,b,c]=I.subarray(i,i+3),pt=k=>new Vector3().fromArray(P,k*3);
        const v=pt(a),n=pt(b).sub(v).cross(pt(c).sub(v));
        assert.ok(n.length()>1e-6&&n.normalize().dot(new Vector3().fromArray(N,a*4))>125);
        if(m==='foyer'&&v.y>=lo+4&&v.y<top)assert.ok(!W.inside(p,v.x,v.z));
      }
    }
  }
  assert.ok(triangles<=12576,'keep the two dorm facades within budget');
});

test('paired opening fanlights, stepped returns and a clear cafeteria landing',()=>{
  const {P,N,nv}=se.cells.white;
  const tilted=[0,0];
  for(let i=0;i<nv;i++){
    if(N[i*4+1]<35||N[i*4+1]>45)continue;
    const [x,y,z]=P.subarray(i*3,i*3+3);
    assert.ok(y>se.lo+4.66&&y<se.lo+5.37);
    assert.ok(z>36.65&&z<39.48);
    if(x<345.3)tilted[0]++;
    if(x>391.6)tilted[1]++;
  }
  assert.deepEqual(tilted,[8,8]);
  const returns=se.boxes.filter(b=>b.d===2.22&&b.x<346);
  assert.equal(returns.length,2);
  assert.ok(returns[0].z<42&&returns[1].z>50);
  for(const b of returns)assert.ok(b.y>se.lo+3.05);
  for(const b of se.boxes){
    if(b.x>=345.8||b.y>se.lo+2.31||b.y+b.h<se.lo+.16)continue;
    assert.ok(Math.abs(b.z-46)-b.w/2>.71,'central path past the open door');
  }
});

test('each fanlight grille has six sloping blades with shaded upper edges',()=>{
  const {P,N,C,nv}=se.cells.white,grilles=new Map();
  for(let i=0;i<nv;i+=4){
    if(N[i*4+1]!==76)continue;
    const [x,y,z]=P.subarray(i*3,i*3+3);
    if(y<se.lo+4.68||y>se.lo+5.28)continue;
    const [X,Y,Z]=P.subarray(i*3+9,i*3+12);
    assert.ok(Math.abs(Y-y-.072)<.001&&Math.abs(Math.hypot(X-x,Z-z)-.054)<.001);
    assert.ok(C[4*i]>C[4*i+12]);
    grilles.set(z,(grilles.get(z)||0)+1);
  }
  assert.deepEqual([...grilles.values()],[6,6,6,6]);
});

test('south-facing sunshades follow the projecting tips on all four and five room levels',()=>{
  for(const [building,tip,minZ] of [[se,358,60.91],[sw,267.77+1.28,59.19]]){
    const {P,nv}=building.cells.plain;
    const levels=new Set();
    for(let i=0;i<nv;i++){
      const [x,y,z]=P.subarray(i*3,i*3+3);
      if(Math.abs(x-tip)>.033||z<minZ||y>building.top||y<building.lo+5)continue;
      levels.add(Math.floor((y-building.lo-3.58)/3.6));
    }
    assert.equal(levels.size,building.floors-1);
  }
});

test('campus porticos have three step nosings, solid posts and room to enter',()=>{
  for(const [{posts,boxes},x,z] of [[sw,308.97,42.5],[se,342.28,46]]){
    assert.equal(posts.length,4);
    for(const post of posts){
      assert.ok(Math.abs(post.x-x)<.06);
      assert.ok(Math.abs(post.z-z)-post.w/2>1.67);
      assert.ok(dormBlocked({...post,k:0}));
    }
    const steps=boxes.filter(b=>b.w===3.86).sort((a,b)=>a.y-b.y);
    assert.equal(steps.length,3);
    assert.ok(steps.every(b=>Math.abs(b.z-z)<.05));
    for(let i=1;i<3;i++){
      const a=steps[i-1],b=steps[i];
      assert.ok(Math.abs(b.x-a.x)<a.d&&b.y-a.y>.08&&b.y-a.y<.25);
    }
  }
  assert.ok(!dormBlocked({x:322,z:38,k:0}));
  assert.ok(!dormBlocked({x:250,z:42,k:0}));
  assert.doesNotThrow(()=>makeDormFacades({}, {academy:767}));
});

test('bike heights match the two landings and all six treads, including on a slope',()=>{
  for(const {boxes} of [sw,se]){
    const floors=boxes.filter(b=>b.w===3.86||b.w===7.74);
    assert.equal(floors.length,4);
    for(const {x,y,z,h,w} of floors){
      const lift=dormLift(x,z,W.ground);
      assert.ok(Math.abs(W.ground(x,z)+lift-(y+h))<1e-6);
      assert.equal(dormLift(x,z+w/2+.06,W.ground),0);
    }
  }
  const slope=(x,z)=>30+.02*x+.01*z;
  for(const [x,z] of [[342.8,44],[344.9,47]]){
    assert.ok(Math.abs(slope(x,z)+dormLift(x,z,slope)-slope(341.03,46)-.343)<1e-6);
  }
  for(const [x,z] of [[304.4,42.5],[310.4,42.5],[340.9,46],[345.99,46]]){
    assert.equal(dormLift(x,z,W.ground),0);
  }
});

test('five repeated banks of paired condensers and two separate pointed canopies',()=>{
  assert.deepEqual([sw.floors,se.floors],[6,5]);
  const shelves=sw.boxes.filter(b=>b.w===2.42&&b.h===.137);
  assert.equal(shelves.length,20);
  const fronts=(mesh,w,h)=>{
    const {P,nv}=mesh,list=[];
    for(let i=0;i+2<nv;i++){
      const [a,y,b,c,,d]=P.subarray(3*i,3*i+6);
      if(Math.abs(Math.hypot(c-a,d-b)-w)<.001&&Math.abs(P[3*i+7]-y-h)<.001)
        list.push({x:(a+c)/2,y,z:(b+d)/2});
    }
    return list;
  };
  const units=fronts(sw.cells.foyer,.984,.667),lips=fronts(sw.cells.plain,2.42,.092);
  assert.equal(units.length,40);
  assert.equal(lips.length,20);
  for(const shelf of shelves){
    const near=({x,z})=>Math.hypot(x-shelf.x,z-shelf.z)<1;
    assert.equal(units.filter(q=>near(q)&&Math.abs(q.y-shelf.y-shelf.h)<.001).length,2);
    assert.ok(lips.some(q=>near(q)&&Math.abs(q.y-shelf.y-.904)<.001));
  }
  const heights=new Set(units.map(b=>b.y));
  assert.equal(heights.size,5);
  for(const y of heights)assert.equal(units.filter(b=>b.y===y).length,8);
  const {P,nv}=se.cells.metal;
  const xs=Array.from({length:nv},(_,k)=>P[3*k]);
  assert.ok(xs.some(x=>x>364&&x<365)&&xs.some(x=>x>372&&x<373));
  assert.ok(xs.every(x=>x<365||x>372));
});

test('Photo 2 shows paired lower windows and the intake ends of the condensers',()=>{
  const {P,U,nv}=sw.cells.foyer;
  const windows=[],intakes=[];
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    if(z>=0||x>=290)continue;
    const height=P[3*i+7]-y;
    if(Math.abs(height-2.067)<.001&&Math.abs(y-sw.lo-.79)<.001){
      assert.ok(U[i*2]>.75&&U[i*2+1]>.5);
      windows.push((x+P[3*i+3])/2);
    }
    if(Math.abs(height-.547)<.001){
      assert.ok(U[i*2]>.5&&U[i*2]<.51&&U[i*2+1]<.04);
      // Two columns by ten rows in the shared 24-pixel grille cell.
      const cols=(U[i*2+2]-U[i*2])*1024/24,rows=(U[i*2+5]-U[i*2+1])*512/24;
      assert.equal(Math.round(cols),2);
      assert.equal(Math.round(rows),10);
      intakes.push(x);
    }
  }
  assert.equal(windows.length,6);
  assert.equal(intakes.length,6);
  for(const x of [267.77,277.75,287.77]){
    assert.equal(intakes.filter(v=>Math.abs(v-x-.48)<.01).length,2);
    for(const sign of [-1,1])assert.ok(windows.some(v=>Math.abs(v-x-sign*.914)<.01));
  }
});
