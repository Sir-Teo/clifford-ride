import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import {courtEdge} from '../school-court-edge.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const trees=W.D.items.filter(([x,z,k])=>k===0&&x>3960&&x<4100&&z> -3900&&z< -3200);
for(const compact of [false,true])test('east court gate, two-sided lookout and walk clearances, '+(compact?'compact':'full'),()=>{
  const boxes=[],hits=[],quads=[];
  courtEdge({compact,ground:W.ground,lin:W.lin,solid:(...b)=>hits.push(b),
    box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
    buf:m=>({quad(...q){
      assert.ok(m==='metal'||m==='foyer'||m==='plain');
      assert.ok(q.flat(2).every(a=>a===undefined||Number.isFinite(a)));
      quads.push({m,points:q.slice(0,4),n:q[4],shade:q[8]});
    }})});
  // The flowered band between the top rails takes ten triangles a square.
  assert.ok(boxes.length*12+quads.length*2<2750);
  const hut=quads.filter(q=>q.points[0][0]<404);
  // Both sides render, but reversed faces invert the reflected light.
  for(const {points:[a,b,,d],n} of hut){
    const edge=p=>new Vector3(...p).sub(new Vector3(...a));
    assert.ok(edge(b).cross(edge(d)).normalize().dot(new Vector3(...n))>.999);
  }
  const canopy=hut.filter(q=>q.n[1]>0);
  const lip=hut.filter(q=>q.points.every(p=>p[0]===399.76));
  assert.equal(canopy.length,6);assert.equal(lip.length,6);
  for(const [i,{points:[a,b,c,d]}] of canopy.entries()){
    assert.equal(a[0],400.76);
    assert.deepEqual(lip[i].points[0],b);
    assert.deepEqual(lip[i].points[3],c);
    if(i){
      assert.deepEqual(canopy[i-1].points[2],b);
      assert.deepEqual(canopy[i-1].points[3],a);
    }
    assert.ok(i<3?d[1]>a[1]:d[1]<a[1]);
    for(const [x,y,z] of lip[i].points)assert.ok(y-W.ground(x,z)>2.05);
  }
  const door=hut.filter(q=>q.m==='foyer'&&q.n[0]===-1&&q.points[0][2]<-337.4);
  assert.equal(door.length,1);
  assert.ok(door[0].points.every(p=>p[2]>canopy[0].points[0][2]&&p[2]<canopy.at(-1).points[2][2]));
  const frame=hut.find(q=>q.points[0][0]===400.743);
  const sill=boxes.find(b=>b.x===400.71);
  assert.ok(sill.z-sill.d/2>frame.points[1][2]+.01);
  const walls=hut.filter(q=>q.m==='plain');
  const slab=boxes.find(b=>b.w===2.32),roof=boxes.find(b=>b.w===2.4);
  assert.equal(walls.length,4);
  for(const {points:[a,b,c,d],shade} of walls){
    assert.ok(Math.abs(a[1]-slab.y-slab.h)<1e-6&&b[1]===a[1]);
    assert.ok(c[1]===roof.y&&d[1]===c[1]);
    assert.ok(shade[0]>shade[3]&&shade[1]>shade[2]);
    assert.ok(walls.some(w=>w.points[0].every((v,i)=>v===b[i])));
  }
  for(const k of [0,2]){
    const front=quads.filter(q=>q.n[k]===-1&&q.points[0][0]<404&&q.points[0][2-k]>(k?400:-337.4));
    const glass=front.filter(q=>q.m==='foyer');
    assert.equal(glass.length,2);
    for(const {points:[a,b]} of glass){
      assert.ok(Math.abs(a[2-k]-b[2-k])>.78);
      const below=front.filter(({points:[p,q,r]})=>p[2-k]===a[2-k]&&q[2-k]===b[2-k]&&r[1]<a[1]);
      assert.equal(below.length,2);
    }
  }
  for(const {points:[a,b]} of quads){
    if(a[0]===405&&a[2]>-348&&b[2]<-342)
      assert.ok(a[2]>=-348+.296&&b[2]<=-342-.296);
  }
  assert.deepEqual(boxes.filter(o=>o.h>2.65).map(o=>o.z),[-348,-342]);
  assert.ok(quads.length>200);
  assert.ok(trees.some(([x,z])=>x===4015&&z===-3428));
  for(const {x,y,z,w,h,d} of boxes){
    assert.ok(w>0&&h>0&&d>0&&x-w/2>400.4);
    if(h>2.4)assert.ok(y<W.ground(x,z)&&y+h>W.ground(x,z)+2.2);
    for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2]){
      assert.ok(W.inside(estate,u,v));
      assert.ok(W.roadGap(u,v)>4);
    }
    for(const [a,b] of trees)
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-a/10)-w/2),Math.max(0,Math.abs(z-b/10)-d/2))>.8);
  }
  // The pale disc sits on the extended bar and faces the court. Count
  // the complete rim, including the vertices opposite the fan origin.
  const disc=quads.filter(q=>q.points[0][0]===405-.018);
  const rim=disc.flatMap(q=>q.points);
  assert.equal(new Set(rim.map(p=>p.join())).size,16);
  const z=(Math.min(...rim.map(p=>p[2]))+Math.max(...rim.map(p=>p[2])))/2;
  const stem=quads.find(({points:[a,b]})=>a[0]===405&&Math.abs((a[2]+b[2])/2-z)<.001);
  const h=(stem.points[2][1]+stem.points[3][1])/2;
  assert.ok(z<-349&&z>-350);
  for(const [x,y,u] of rim){
    assert.ok(Math.abs(Math.hypot(u-z,y-h)-.34)<.001);
    assert.ok(y>W.ground(x,u)+2.43);
  }
  const centre=quads.filter(({points:[a,b]})=>a[0]===405&&Math.abs((a[2]+b[2])/2+345)<.13);
  assert.equal(centre.length,2);
  for(const {points:[a,b,c,d]} of centre){
    assert.ok(Math.abs(b[2]-a[2]-.096)<1e-6);
    const slope=(W.ground(405,-342)-W.ground(405,-348))/6;
    for(const p of [c,d])assert.ok(Math.abs(p[1]-W.ground(405,-348)-slope*(p[2]+348)-2.405)<1e-6);
  }
  const blocked=(u,v)=>hits.some(([x,z,w,d])=>Math.abs(u-x)<w/2+.31&&Math.abs(v-z)<d/2+.31);
  for(let x=392;x<=400.3;x+=.1)assert.ok(!blocked(x,-339.35));
  for(let z=-388;z<=-341;z+=.1)assert.ok(!blocked(394,z));
  for(let z=-388;z<=-325.6;z+=.1)assert.ok(blocked(405,z));
  assert.ok(blocked(401.81,-336.94));
});
