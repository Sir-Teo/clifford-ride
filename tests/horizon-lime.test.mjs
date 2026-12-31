import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {fiveGarden} from '../horizon-five.js';
import {steelPost} from '../horizon-paths.js';
import {limeGarden} from '../horizon-lime.js';
import {parkLift,parkCut,parkClears} from '../horizon-parking.js';
import {point,local,limeLift,limeCut,branch,depth,half,separation,span,postsAt,steps} from '../horizon-lime-plan.js';
import {fiveLift} from '../horizon-five-plan.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(raw);
W.prepRoads();
const {ground,D}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const towers=[1149,1153].map(i=>W.pts(D.buildings[i][4]));
function inside(x,z,walk=true){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
  if(walk)assert.ok(towers.every(t=>!W.inside(t,x,z)),[x,z].join());
}
const walls=[],posts=[],paving=[];
const frames=[];
let supports=0,triangles=0,samples=0;
function corners(x,z,w,d,a=0){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    [x+i*w*.5*Math.cos(a)+j*d*.5*Math.sin(a),z-i*w*.5*Math.sin(a)+j*d*.5*Math.cos(a)]);
}
const site={...W,walls,ground(x,z){samples++;return ground(x,z)},V:(...a)=>new T.Vector3(...a),
  solid(x,z,w,d,a){
    const q=corners(x,z,w,d,a);
    for(const [i,p] of q.entries())walls.push([...p,...q[(i+1)%q.length]]);
  },
  box(m,x,y,z,w,h,d,c,a){
    for(const p of corners(x,z,w,d,a))inside(...p);
    triangles+=12;
  },
  beam(m,a,b){
    inside(a.x,a.z);inside(b.x,b.z);
    triangles+=12;
  },
  cyl(m,x,y,z,r,h,c,n){
    for(const p of corners(x,z,2*r,2*r))inside(...p);
    if(h===.767)posts.push([x,y+.046,z]);
    if(r===.049&&h>3)supports++;
    triangles+=4*n;
  },
  buf:m=>({
    quad(a,b,c,d,n){
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y));
      }
      const v=p=>new T.Vector3(...p);
      for(const [r,s]of [[b,c],[c,d]])
        assert.ok(v(r).sub(v(a)).cross(v(s).sub(v(a))).dot(v(n))>1e-10,[a,n].join());
      triangles+=2;
      if(m==='plain'&&n[1]===1)frames.push(a,b,c,d);
      if(m==='pave')paving.push(...a,...b,...c,...a,...c,...d);

    }
  })
};
const plants=limeGarden(site,steelPost);
const groundItems=D.items.filter(([x,z,k])=>k<=2&&x>12600&&x<12980&&z>3640&&z<4040)
  .map(([x,z,k])=>({x:x/10,z:z/10,k}));

test('five posts between the two lamp stands leave four gaps inside the residential gate',()=>{
  assert.equal(posts.length,5);
  assert.equal(supports,2);
  assert.ok(triangles<=3330,String(triangles));
  assert.ok(samples<525,String(samples));
  for(const [j,[x,y,z]]of posts.entries()){
    const [a,d]=local(x,z);
    assert.ok(Math.abs(a-(j-2)*separation)<1e-6&&Math.abs(d-postsAt)<1e-6);
    assert.ok(Math.abs(y-ground(x,z)-parkLift(x,z))<.00001);
  }
  for(const {x,z}of plants)inside(x,z);
  const cut=W.kerbCuts([]);
  for(let u=-half;u<=half;u+=.045){
    const [x,z]=point(u,2.38);
    assert.ok(cut(x,z,W.roads[241],-.05)&&parkCut(x,z,241)&&!parkCut(x,z,240));
    assert.equal(parkLift(x,z),.142);
    assert.equal(parkLift(...point(u,0)),0);
  }
  for(const [x,z]of [point(-half-.34,2.38),point(half+.34,2.38)]){
    assert.ok(!limeCut(x,z)&&parkCut(x,z,241));
    assert.ok(parkLift(x,z)>.142);
  }
  for(const {x,z}of [...groundItems,...plants])assert.ok(!limeLift(x,z),[x,z].join());
  for(let d=2.256;d<depth;d+=.071){
    const y=u=>ground(...point(u,d))+parkLift(...point(u,d));
    assert.ok(Math.abs(y(-half)-y(half))<.05*2*half);
  }
  assert.equal(parkLift(...point(0,depth+.02)),0);
});

test('both sides of the turn support the rider without passing through trees, posts or stonework',()=>{
  const scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(paving,3));
  g.setIndex(Array.from({length:paving.length/3},(_,i)=>i));
  scene.add(new T.Mesh(g,mats.lane));
  // Both frames expose the diagonal paving and sit just above its triangles.
  assert.equal(frames.length,32);
  const y=parkingHeights(frames.map(q=>q[0]),frames.map(q=>q[2]),scene,mats,ground);
  for(const [i,[x,h,z]] of frames.entries()){
    const [u,d]=local(x,z),m=d<6.7?5.819:7.621;
    const a=Math.abs(u-2.749),b=Math.abs(d-m);
    assert.ok(a>.45&&a<.481&&Math.abs(a-b)<1e-6);
    assert.ok(h-y[i]>.001&&h-y[i]<.022,String(h-y[i]));
  }
  const beds=[],blocks=[];
  fiveGarden({...W,walls:blocks,fits:[],V:(...p)=>new T.Vector3(...p),buf:()=>({quad(){}}),
    box(){},beam(){},cyl(){},solid(x,z,w,d){blocks.push([x-w/2,z-d/2,x+w/2,z+d/2])}},beds);
  const all=[...plants,...groundItems,...beds],solids=[...walls,...blocks],X=[],Z=[];
  function check(x,z,ride=true){
    inside(x,z);
    assert.ok(parkClears({x,z,k:0})&&parkLift(x,z)>0,[x,z].join());
    if(ride){
      assert.ok(solids.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.575),[x,z].join());
      assert.ok(all.every(p=>Math.hypot(x-p.x,z-p.z)>.742),[x,z].join());
    }
    X.push(x);Z.push(z);
  }
  for(let j=-1.5;j<=1.5;j++)for(const offset of [-.069,0,.069])
    for(let d=2.274;d<depth;d+=.121)check(...point(j*separation+offset,d));
  for(const off of [-span+.018,-.131,0,.131,span-.018]){
    const q=branch(1,off);
    assert.equal(fiveLift(q[0]+.001,q[1]),.067);
    assert.ok(Math.abs(parkLift(...branch(.9999,off))-.067)<.0001);
    for(let i=0;i<steps;i++)for(const t of [.06,.45,.91])check(...branch((i+t)/steps,off),Math.abs(off)<.2);
  }
  const heights=parkingHeights(X,Z,scene,mats,ground);
  for(const [i,x]of X.entries()){
    const z=Z[i];
    assert.ok(Math.abs(heights[i]-ground(x,z)-parkLift(x,z))<.013,[x,z,heights[i],ground(x,z),parkLift(x,z)].join());
  }
  g.dispose();mats.lane.dispose();
});
