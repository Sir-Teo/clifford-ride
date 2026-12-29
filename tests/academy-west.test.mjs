import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import compactTops from '../data/compact.json' with {type:'json'};
import {campusLayout} from '../campus-layout.js';
import {academyBlocked,academyLift,academyModel,upperWestY,lowerWestY} from '../academy-site.js';
import {academyWest} from '../academy-west.js';
import * as W from '../world.js';

W.setData(data);W.prepRoads();
const west=W.D.academy.west;
const lift=(x,z)=>academyLift(x,z,W.ground,null,null,west);
const estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z]);
const level=(x,z)=>lift(x,z)+W.ground(x,z);
const full=[767,5776].map(academy=>{
  const [,floors,,,ring]=W.D.buildings[academy],p=W.pts(ring);
  let lo=-Infinity;
  for(const [j,[x,z]] of p.entries()){
    const [X,Z]=p[(j+1)%p.length],n=Math.ceil(Math.hypot(x-X,z-Z)/2);
    for(let i=0;i<n;i++)lo=Math.max(lo,W.ground(x+(X-x)*i/n,z+(Z-z)*i/n)+.25);
  }
  return {academy,floors,p,lo,top:lo+floors*3.6+1};
});

function fixture(compact){
  const solids=[],boxes=[],panes=[],poles=[],patches=[];
  const tops=compact?compactTops:full;
  const env={...W,tops,compact,
    box:(m,x,y,z,w,h,d)=>{
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
      for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2])inside(u,v);
      boxes.push({m,x,y,z,w,h,d});
    },
    buf:m=>({quad:(...q)=>{
      assert.ok(q.flat(2).every(t=>t===undefined||Number.isFinite(t)));
      panes.push({m,q});
    }}),
    solid:(x,z,w,d)=>solids.push({x,z,w,d}),
    cyl:(m,x,y,z,r,h)=>{
      assert.ok([x,y,z,r,h].every(Number.isFinite)&&Math.min(r,h)>0);
      poles.push({m,x,y,z,r,h});
    },
    patch:(x,z,X,Z,res,draw)=>{
      const ops=[];
      const ctx=new Proxy({},{get:(o,k)=>(...args)=>ops.push([k,...args])});
      draw(ctx,X-x,Z-z);
      const heights=[];
      patches.push({x,z,X,Z,res,ops,heights});
      return {geometry:{attributes:{position:{count:6,setY:(i,y)=>heights[i]=y}},computeBoundingSphere(){}}};
    },speck(){}};
  academyWest(env);
  return {solids,boxes,panes,poles,patches};
}
const modes=[fixture(false),fixture(true)];

test('the two western surfaces require the original court records and the verified academy outlines',()=>{
  assert.deepEqual([...west],[data.sport[5],data.sport[6]]);
  for(const i of [5,6]){
    const b=campusLayout(data),sport=b.sport.slice();
    sport[i]=sport[i].with(1,sport[i][1]+.5);
    const stale=academyModel({...b,sport});
    assert.equal(stale.academy.west,null);
    assert.doesNotThrow(()=>academyWest({D:stale,tops:full}));
    assert.equal(academyLift(259,-99,W.ground,null,null,stale.academy.west),0);
  }
  for(const t of full){
    assert.doesNotThrow(()=>academyWest({D:W.D,tops:[t]}));
    for(const [x,z] of t.p)inside(x,z);
  }
});

test('six levels of Upper Elementary, three levels of Lower Elementary and the covered west gallery agree in both modes',()=>{
  const [a,b]=modes;
  assert.deepEqual(a.solids,b.solids);
  for(const {panes,poles,boxes} of modes){
    const shafts=poles.filter(t=>t.m==='pierTiles');
    assert.equal(shafts.length,42);
    for(const p of shafts){
      assert.ok(p.y<=lowerWestY&&p.r===.218);
      assert.ok(Math.abs(p.y+p.h-lowerWestY-3.288)<.001);
      assert.ok(a.solids.some(q=>q.x===p.x&&q.z===p.z));
    }
    const classrooms=panes.filter(p=>p.m==='academyPane'||p.m==='academyQuiet');
    for(const [id,n] of [[5776,6],[767,3]]){
      const t=full.find(t=>t.academy===id);
      const seen=new Set();
      for(const {q:[A,B,C,D,N]} of classrooms){
        const [x,y,z]=A;
        if((z< -178)!==(id===5776))continue;
        assert.ok(A[2]<B[2]&&D[1]>A[1]&&N[0]===-1);
        assert.ok(y>t.lo&&C[1]<t.top);
        seen.add(Math.floor((y-t.lo)/3.6));
        for(const [X,,Z] of [A,B]){
          assert.ok(!W.inside(t.p,X,Z)&&W.inside(t.p,X+.26,Z),[id,X,Z]);
        }
      }
      assert.equal(seen.size,n);
    }
    assert.equal(boxes.filter(p=>p.m==='metal'&&p.h===.512).length,6);
    assert.equal(boxes.filter(p=>p.h===.588).length,16);
  }
});

test('every painted surface matches the rider level over the approach bank',()=>{
  for(const {patches} of modes){
    assert.equal(patches.length,2);
    const [north,south]=patches;
    assert.equal(north.ops.filter(a=>a[0]==='moveTo').length,8);
    assert.equal(south.ops.filter(a=>a[0]==='strokeRect').length,10);
    assert.equal(south.ops.filter(a=>a[0]==='arc').length,6);
    let pixels=0;
    for(const [i,{x,z,X,Z,heights,res}] of patches.entries()){
      const y=i?lowerWestY:upperWestY;
      assert.deepEqual(heights,Array(6).fill(y));
      pixels+=(X-x)*(Z-z)*res**2;
      for(let u=x;u<=X;u+=.5)for(let v=z;v<=Z;v+=.5){
        assert.ok(y>W.ground(u,v)&&y-W.ground(u,v)<3);
        assert.equal(level(u,v),y);
      }
      for(let v=z;v<Z;v++)assert.ok(Math.abs(level(X,v)-level(X+.05,v))<.1);
    }
    assert.ok(pixels<12**2*(14*67+15*84));
  }
  for(let x=271.1;x<278;x+=.2)for(let z=-125;z<=-120;z+=.1){
    assert.ok(Math.abs(level(x,z+.1)-level(x,z))<.026);
  }
  assert.equal(lift(255,-90),0);
  assert.equal(lift(270,-162),0);
  assert.equal(lift(270,-199),0);
});

test('all support edges and planted borders clear the gate loop and the access to the central walk',()=>{
  const {solids}=modes[0];
  for(const {x,z,w,d} of solids){
    for(let i=0;i<=10;i++)for(const s of [-1,1]){
      for(const [u,v] of [[x+w*(i/10-.5),z+d*.5*s],[x+w*.5*s,z+d*(i/10-.5)]]){
        inside(u,v);assert.ok(W.roadGap(u,v)>1,[u,v]);
      }
    }
  }
  for(const [X,Z,k] of W.D.items){
    const x=X/10,z=Z/10;
    if(k<3&&x>=256&&x<=278&&z>=-120&&z<=-53)assert.ok(academyBlocked({x,z,k},west));
  }
  assert.ok(!academyBlocked({x:274,z:-97,k:0},null));
  for(let i=0;i<100;i++){
    const [x,z]=W.at(W.roads[409],W.roads[409].len*i/99);
    inside(x,z);assert.equal(lift(x,z),0);
  }
});

test('the west arcade has seven open skylights, lit beams and continuous jointed tiles',()=>{
  for(const [i,{panes,poles,solids}] of modes.entries()){
    const beams=poles.filter(p=>p.x===274.17&&p.r===.106);
    assert.equal(beams.length,21);
    const rings=panes.filter(({m,q:[A]})=>m==='white'&&Math.abs(A[1]-lowerWestY-3.848)<.0001);
    assert.equal(rings.length,7*(i?24:32));
    for(const {q:[a,b,c,d,n]} of rings){
      const cross=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
      assert.ok(cross>0&&n[1]===1);
      assert.ok(Math.abs(a[1]-d[1])<1e-6);
    }
    const row=panes.filter(p=>p.m==='walkTiles');
    let end=-120;
    for(const {q:[a,b,c]} of row){
      assert.ok(Math.abs(end-a[2])<1e-6);
      assert.ok(Math.abs(c[0]-a[0]-3.9)<1e-5);
      end=b[2];
    }
    assert.equal(end,-53);
    for(const {x,z,w} of solids)if(z>=-124.3&&z<=-50)
      assert.ok(Math.abs(x-274.17)-w/2>1.31,'clear centre aisle');
  }
});
