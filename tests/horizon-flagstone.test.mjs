import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {arbourFloor,westCourt} from '../horizon-court.js';
import {parkLift,parkClears,westPoint,westStation} from '../horizon-parking.js';
import {paths,foot,south,half,toe,door,threshold,arbour} from '../horizon-flagstone-plan.js';
import {flagstones} from '../horizon-flagstone.js';

W.setData(raw);W.prepRoads();
const {D,ground,pts}=W,estate=pts(D.estate[0]),zone=pts(D.zones[14][3]),home=pts(D.buildings[1148][4]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&W.roadGap(x,z)>.09,[x,z].join());
}
function corners(x,z,w,d,a=0){
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
}
const V=(...q)=>new T.Vector3(...q),walls=[],plants=[],paving=[],stones=[];
const posts=[],rails=[];
let triangles=0;
const site={...W,walls,V,
  box(m,x,y,z,w,h,d,c,a,pitch=0){
    triangles+=12;
    corners(x,z,w,d,a);
    if(m!=='metal')return;
    if(!pitch)posts.push(V(x,y+h,z));
    else {
      const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,a,0,'YXZ')).setPosition(x,y+h/2,z);
      rails.push(new T.Line3(...[-d/2,d/2].map(t=>V(0,0,t).applyMatrix4(matrix))));
    }
  },
  cyl(m,x,y,z,r,h,c,n,R=r){
    triangles+=n*4;
    const d=2*Math.max(r,R);
    corners(x,z,d,d);
    if(m==='plain')stones.push([x,z]);
  },
  buf:()=>({quad(a,b,c,d,n){
    triangles+=2;
    for(const [x,,z]of [a,b,c,d])inside(x,z);
    for(const [r,s]of [[b,c],[c,d]])assert.ok(V(...r).sub(V(...a)).cross(V(...s).sub(V(...a))).dot(V(...n))>1e-8);
    if(n[1]===1)paving.push(...a,...b,...c,...a,...c,...d);
  }})
};
flagstones(site,plants);
const g=new T.BufferGeometry(),ray=new T.Raycaster(V(0,0,0),V(0,-1,0));
g.setAttribute('position',new T.Float32BufferAttribute(paving,3));
const mesh=new T.Mesh(g);
function check(x,z,tolerance){
  inside(x,z);
  assert.ok(!W.inside(home,x,z));
  assert.ok(parkClears({x,z,k:2}));
  const y=ground(x,z)+parkLift(x,z,ground);
  ray.ray.origin.set(x,38,z);
  const surface=ray.intersectObject(mesh)[0]?.point.y;
  assert.ok(surface>ground(x,z)+.042&&Math.abs(surface-y)<tolerance,[x,z,surface,y].join());
  return y;
}
const gap=(x,z)=>Math.min(...walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));

test('the two side openings, both edges of 241 and the 1座 garden remain in Tianhu',()=>{
  assert.equal(stones.length,12);
  assert.equal(walls.length,5);
  assert.ok(triangles<2120,triangles);
  for(const {x,z}of plants)inside(x,z);
  for(const [x,z,X,Z]of walls)for(let j=0;j<=60;j++)inside(x+(X-x)*j/60,z+(Z-z)*j/60);
  for(let s=88;s<=128;s+=.0625){
    const [x,z,a,b]=W.at(W.roads[241],s);
    for(const d of [-2.3,2.3]){
      const X=x-d*b,Z=z+d*a;
      assert.ok(W.inside(estate,X,Z)&&W.inside(zone,X,Z));
    }
  }
  flagstones({D:{buildings:D.buildings.with(1148,null)}});
  flagstones({D:{buildings:D.buildings.with(1148,D.buildings[1150])},pts});
});

test('the graded handrail and short return meet all nine posts without stepped joints',()=>{
  assert.equal(posts.length,9);
  assert.equal(rails.length,3);
  const lower=rails.reduce((a,b)=>a.distance()>b.distance()?a:b);
  assert.ok(lower&&Math.abs(lower.start.y-lower.end.y)>.3);
  const touches=(r,p)=>r.closestPointToPoint(p,true,V()).distanceTo(p)<.002;
  for(const [i,p] of posts.entries()){
    const [x,z]=foot(-11.85,-3.234-.562*i);
    assert.ok(Math.hypot(x-p.x,z-p.z)<1e-7);
    assert.ok(rails.some(r=>touches(r,p)));
    assert.ok(touches(lower,V(x,p.y-(i?.186:.095),z)));
  }
  const bend=rails.find(r=>r.distance()<.2),top=rails.find(r=>r!==lower&&r!==bend);
  assert.ok(bend.start.distanceTo(top.end)<.02);
});

test('the fork meets the lowered brick edge at s=105.85 and lands below the arbour stairs',()=>{
  for(const row of [threshold.rows[0],arbour.rows.at(-1)])for(const p of [row.left,row.p,row.right]){
    const y=ground(...p)+parkLift(...p,ground);
    if(row===threshold.rows[0]){
      const [s,t]=westStation(...p);
      assert.ok(Math.abs(t+3.586)<1e-7&&Math.abs(s-105.85)<.94);
      assert.ok(Math.abs(y-ground(...p)-.191)<1e-6);
    }else assert.ok(Math.abs(y-arbourFloor(...p,ground))<.006);
  }
  const empty=()=>{};
  const trees=westCourt({...site,buf:()=>({quad:empty}),walls:[],beam:empty,cyl:empty,solid:empty,box:empty});
  const survey=D.items.filter(([x,z,k])=>k<=2&&x>12498&&x<12664&&z>2500&&z<2695)
    .map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!parkClears(t));
  const roots=[...plants,...trees,...survey];
  assert.deepEqual(paths.map(p=>Math.round(p.rows.at(-1).s*100)),[209,1691,810]);
  for(const {rows,half}of paths)for(const off of [-half+.027,-.161,0,.161,half-.027]){
    let last;
    for(let j=1;j<rows.length;j++)for(let k=0;k<7;k++){
      const a=rows[j-1].at(off),b=rows[j].at(off);
      const [x,z]=a.map((q,i)=>q+(b[i]-q)*(k+.5)/7);
      const y=check(x,z,.013);
      if(Math.abs(off)>.17)continue;
      if(last!=null)assert.ok(Math.abs(y-last)<.021);
      last=y;
      assert.ok(roots.every(t=>Math.hypot(x-t.x,z-t.z)>.76));
      if(rows.at(-1).s-rows[j].s>.78)assert.ok(gap(x,z)>.74);
    }
  }
});

test('two steps beside the footway and one at the south colonnade replace the deep flight',()=>{
  for(const off of [-.91,-.32,0,.32,.91]){
    const u=south+off,end=toe(u);
    const [s,t]=westStation(...foot(u,end));
    assert.ok(s>122.31&&s<124.44&&Math.abs(t+2.424)<1e-7);
    let steps=0,last;
    for(let d=end-.005;d>door;d-=.023){
      const [x,z]=foot(u,d),y=check(x,z,.003);
      if(last!=null){
        assert.ok(y>=last-.0026&&y-last<.142,[u,d,y,last].join());
        if(y-last>.085)steps++;
      }
      if(d>1&&Math.abs(off)<.33)assert.ok(gap(x,z)>.61&&stones.every(([X,Z])=>Math.hypot(x-X,z-Z)>.77));
      last=y;
    }
    assert.equal(steps,2);
    assert.ok(27.381-last>.15&&27.381-last<.16);
    assert.ok(gap(...foot(u,door))<1e-6);
  }
  // The two step noses are entirely clear of the central footway.
  for(const d of [2.881,2.993,3.106]){
    let last;
    for(let s=121;s<=126;s+=.045){
      const p=westPoint(s,-d),y=ground(...p)+parkLift(...p,ground);
      if(last!=null)assert.ok(Math.abs(last-y)<.048);
      assert.ok(gap(...p)>.62);
      last=y;
    }
  }
  mesh.material.dispose();g.dispose();
});
