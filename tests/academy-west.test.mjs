import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import compactTops from '../data/compact.json' with {type:'json'};
import {campusLayout} from '../campus-layout.js';
import {academyBlocked,academyLift,academyModel,upperWestY,lowerWestY} from '../academy-site.js';
import {academyWest} from '../academy-west.js';
import {steps,classWalkY} from '../school-yard-plan.js';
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
    box:(m,x,y,z,w,h,d,color)=>{
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
      for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2])inside(u,v);
      boxes.push({m,x,y,z,w,h,d,color});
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
    patch:(x,z,X,Z,res,draw,yo,rough,grass,level)=>{
      const ops=[];
      const ctx=new Proxy({},{get:(o,k)=>(...args)=>ops.push([k,...args])});
      draw(ctx,X-x,Z-z);
      patches.push({x,z,X,Z,res,ops,level});
      return {};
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
      assert.ok(Math.abs(p.y+p.h-lowerWestY-4.02)<.001);
      assert.ok(a.solids.some(q=>q.x===p.x&&q.z===p.z));
    }
    // The projecting banks of Upper Elementary share the same glass.
    // They have their own test, so follow the panes set in the wall here.
    const classrooms=panes.filter(({m,q:[A,B,,,N]})=>m==='classroom'&&N[0]===-1&&
      (A[2]> -178||B[2]-A[2]<5.2));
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

test('low fan boards, bare rims and their collisions stay beyond the two touchlines',()=>{
  for(const {panes,boxes,solids,patches} of modes){
    const {x,z,ops}=patches[1];
    const lines=ops.filter(([op,,,,d])=>op==='strokeRect'&&d>20);
    assert.equal(lines.length,2);
    const faces=panes.filter(({m,q:[A,,,,N]})=>m==='plain'&&N[0]===-1&&A[0]>270.6&&A[0]<270.8);
    const guards=solids.filter(t=>t.x>270&&t.x<271.2&&t.d>1&&t.d<2);
    assert.equal(guards.length,4);
    for(const t of guards){
      const [,u,,w]=lines.find(([,,lo,,d])=>z+lo<t.z&&z+lo+d>t.z);
      assert.ok(t.x-t.w/2>x+u+w&&t.x+t.w/2<272);
      const q=faces.filter(({q:[A]})=>Math.abs(A[2]-t.z)<.601);
      const crown=q.flatMap(({q:[,,c,d]})=>[c[1],d[1]]);
      assert.ok(Math.max(...crown)-Math.min(...crown)>.17&&Math.max(...crown)<lowerWestY+2.2);
      const rim=boxes.filter(b=>b.color==='#d85839'&&b.x<270.62&&b.d>.08&&Math.abs(t.z-b.z)<.25);
      assert.ok(rim.length>=12);
      for(const b of rim){
        assert.ok(b.x>t.x-t.w/2&&b.y>lowerWestY+1.25&&b.y<lowerWestY+1.55);
        assert.ok(Math.abs(Math.hypot(b.z-t.z,b.x-270.415)-.195)<.001);
      }
    }
    for(const t of solids)if(t.x<274&&t.x>266)
      assert.ok(Math.abs(t.z+88.3)-t.d/2>.8,'west access gap');
  }
});

test('the Lower Elementary coloured panels bridge two rows of glazing inside the projecting wall strips',()=>{
  for(const {boxes,panes} of modes){
    const panels=boxes.filter(b=>b.color==='#6abeb5');
    assert.equal(panels.length,14);
    for(const panel of panels){
      const glazing=panes.filter(({m,q:[a,b]})=>m==='classroom'&&Math.abs((a[2]+b[2])/2-panel.z)<.001);
      assert.ok(glazing.length>=2);
      const upper=glazing.find(({q:[a]})=>Math.abs(a[1]-panel.y-panel.h)<.08);
      assert.ok(upper&&panel.h>1.5&&panel.x-panel.w/2<upper.q[0][0]);
      const rails=boxes.filter(b=>b.m==='metal'&&b.z===panel.z&&b.d>3&&
        b.y>upper.q[0][1]&&b.y+b.h<upper.q[2][1]);
      assert.equal(rails.length,2);
    }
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
    for(const [i,{x,z,X,Z,level:surface,res}] of patches.entries()){
      const y=i?lowerWestY:upperWestY;
      assert.equal(surface,y);
      pixels+=(X-x)*(Z-z)*res**2;
      for(let u=x;u<=X;u+=.5)for(let v=z;v<=Z;v+=.5){
        assert.ok(y>W.ground(u,v)&&y-W.ground(u,v)<3);
        if(i||u<steps.foot-.14)assert.equal(level(u,v),y);
      }
      // The bus yard ends at a retaining wall, apart from the two flights.
      for(let v=z;v<Z;v++){
        const step=Math.abs(level(X,v)-level(X+.05,v));
        assert.ok(i||steps.at.some(c=>Math.abs(v-c)<=1)?step<.1:Math.abs(step-classWalkY+upperWestY)<.01);
      }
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

test('the west arcade has ten open skylights, lit beams and continuous jointed tiles',()=>{
  for(const [i,{panes,poles,solids}] of modes.entries()){
    const beams=poles.filter(p=>p.x===274.17&&p.r===.106);
    assert.equal(beams.length,21);
    const rings=panes.filter(({m,q:[A]})=>m==='white'&&Math.abs(A[1]-lowerWestY-4.58)<.0001);
    // Five exposed slab panels per skylight pair now share the roof batch.
    assert.equal(rings.length,10*((i?24:32)+5));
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
