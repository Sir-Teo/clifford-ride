import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {gardenReturn,returnFace} from '../horizon-returns.js';
import {eightPath} from '../horizon-paths.js';
import {parkLift,parkCut,parkClears} from '../horizon-parking.js';
import {vergePoint as point} from '../horizon-pergola-plan.js';
import {trail,left,right,half,depth,eightBay,vergeEdge} from '../horizon-eight-path.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(raw);
W.prepRoads();
const {ground,lin,D}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const towers=[1143,1152].map(i=>W.pts(D.buildings[i][4]));
function inside(x,z,walk=true){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
  if(walk)assert.ok(towers.every(t=>!W.inside(t,x,z)),[x,z].join());
}
const walls=[],posts=[],fits=[],paving=[],bay=[];
let supports=0,triangles=0;
function corners(x,z,w,d,a=0){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    [x+i*w*.5*Math.cos(a)+j*d*.5*Math.sin(a),z-i*w*.5*Math.sin(a)+j*d*.5*Math.cos(a)]);
}
const site={...W,walls,fits,V:(...a)=>new T.Vector3(...a),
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
    if(h>3)supports++;
    triangles+=4*n;
  },
  buf:m=>({
    quad(a,b,c,d){
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y));
      }
      triangles+=2;
      if(m==='pave')paving.push(...a,...b,...c,...a,...c,...d);
      if(m==='lane')bay.push(...a,...b,...c,...a,...c,...d);
    },
    v(x,y,z){inside(x,z);return 0},tri(...t){triangles+=t.length/3}
  })
};
const plants=eightPath(site);
eightBay(site);

test('the five steel posts and the no-entry support fit inside Tianhu and the two tower outlines stay clear',()=>{
  assert.equal(posts.length,5);
  assert.equal(supports,2);
  assert.ok(triangles<2300,String(triangles));
  for(const [x,y,z] of posts)assert.ok(Math.abs(y-ground(x,z)-parkLift(x,z))<.00001);
  for(const {x,z} of plants)inside(x,z);
  for(const p of towers)for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length];
    for(let j=0;j<=90;j++)inside(x+(X-x)*j/90,z+(Z-z)*j/90,false);
  }
  const cut=W.kerbCuts([]);
  for(let s=397.26;s<416;s+=.089){
    const [x,z]=point(s,2.38);
    assert.ok(cut(x,z,W.roads[241],-.05)&&parkCut(x,z,241)&&!parkCut(x,z,240));
    if(s<left){
      assert.equal(parkLift(...point(s,vergeEdge(s)+.06)),.211);
      assert.equal(parkLift(...point(s,vergeEdge(s)+.773)),.191);
    }else if(s<right)assert.equal(parkLift(x,z),.142);
  }
});
function deck(points){
  const scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setIndex(Array.from({length:points.length/3},(_,i)=>i));
  scene.add(new T.Mesh(g,mats.lane));
  return {scene,mats};
}
test('all four lines have continuous tyre support, clear walls and no trees through the turn',()=>{
  const {scene,mats}=deck(paving),X=[],Z=[];
  const trunks=D.items.filter(([x,z,k])=>k<=1&&x>13790&&x<14260&&z>3800&&z<4410)
    .map(([x,z])=>({x:x/10,z:z/10}));
  const trees=[...trunks,...plants.filter(t=>t.k<2)];
  for(let j=-1.5;j<=1.5;j++)for(const offset of [-.058,0,.058]){
    const u=j*1.465+offset;
    for(let d=2.276;d<depth-.012;d+=.154){
      const [x,z]=trail(u,d);
      inside(x,z);
      X.push(x);Z.push(z);
      assert.ok(parkClears({x,z,k:0}));
      assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.603),[j,offset,d].join());
      assert.ok(trees.every(p=>Math.hypot(x-p.x,z-p.z)>.64),[j,offset,d].join());
    }
  }
  const H=parkingHeights(X,Z,scene,mats,ground);
  for(const [i,x] of X.entries()){
    const z=Z[i];
    assert.ok(Math.abs(H[i]-ground(x,z)-parkLift(x,z,ground))<.011,[x,z,H[i],ground(x,z),parkLift(x,z)].join());
  }
  const y=(u,d)=>ground(...trail(u,d))+parkLift(...trail(u,d));
  for(let d=10;d<depth;d+=.4)assert.ok(Math.abs(y(-half,d)-y(half,d))<.05*2*half);
});

test('the silver saloon faces towards 8座 with tyres supported by the tapered concrete',()=>{
  const row=D.tianhuPark.gardenCar;
  const [X,Z,,a]=row,{parkModel,c}=D.tianhuPark.paint.get(row),x=X/10,z=Z/10,s=a/100;
  assert.equal(parkModel,0);
  assert.ok(Math.min(...c)>.45&&Math.max(...c)<.58);
  assert.equal(parkLift(x,z),.139);
  const [u,v]=point(406,3.78);
  assert.ok((u-x)*Math.sin(s)+(v-z)*Math.cos(s)>1);
  const {scene,mats}=deck(bay);
  for(const q of corners(x,z,2.26,5.06,s))inside(...q);
  const wx=[],wz=[];
  for(const [a,b] of corners(x,z,1.51,2.75,s)){wx.push(a);wz.push(b)}
  const heights=parkingHeights(wx,wz,scene,mats,ground);
  for(let i=0;i<4;i++)assert.ok(Math.abs(heights[i]-ground(wx[i],wz[i])-.139)<.007);
});

test('the 7.15 m wall keeps both windows well above the garden with a frame and condenser in both modes',()=>{
  const p=towers[0];
  assert.equal(returnFace('8座',p,12),'path');
  const changed=structuredClone(p);
  changed[12][0]+=.1;
  assert.equal(returnFace('8座',changed,12),undefined);
  assert.equal(returnFace('9座',p,12),undefined);
  assert.deepEqual(fits.map(f=>f[0]),[3,0,0]);
  for(const [,x,y,z] of fits)assert.ok(y-ground(x,z)>2.4);
  for(const compact of [true,false]){
    let vertices=0,lower=0,upper=0;
    const buf=m=>({quad(a,b,c,d,N,uv){
      vertices+=4;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z,false);assert.ok(y<=71.02);
        if(m==='foyer'&&y<21)assert.ok(y-ground(x,z)>1.85);
      }
      if(m==='foyer'&&a[1]<21)lower++;
      if(m==='compactTower'||m==='foyer'&&a[1]>=21)upper++;
      const v=q=>new T.Vector3(...q);
      assert.ok(v(b).sub(v(a)).cross(v(c).sub(v(a))).dot(v(N))>0);
      assert.ok(uv.flat().every(Number.isFinite));
    }});
    assert.ok(gardenReturn({ground,lin,buf},'8座',p,12,16.92,71.02,compact));
    assert.equal(lower,2);assert.equal(upper,compact?1:26);
    assert.ok(vertices<=(compact?36:472));
  }
});
