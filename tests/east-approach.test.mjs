import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {blocksTravelLane,roadIndex,segmentDistance} from '../navigation.js';
import {lakesideBlocked} from '../lakeside-site.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {makeEastCourt,eastCourtLift} from '../east-court.js';
import {upperApron,upperClear,upperCars} from '../east-approach.js';
import {gardenName} from '../east-garden.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),r=W.roads[624];
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const key=(x,z)=>(z+1900)/12*392+(x+2350)/12;
test('the climb, turning space and every changed terrain cell are internal to the estate',()=>{
  const now=W.terr.H,old=now.slice();
  const changes=[45.66,47.93,50.2,52.47,54.74,57.01].map((y,j)=>[698+j*12,644,y]);
  changes.push([770,632,59.54]);
  for(const [x,z,y] of changes){
    old[key(x,z)]=y;
    assert.ok(Math.abs(now[key(x,z)]-y)<=.331);
    for(let a=-12;a<=12;a++)for(const b of [-12,12]){
      inside(x+a,z+b);
      inside(x+b,z+a);
    }
  }
  let margin=Infinity;
  for(let s=0;s<=r.len;s+=.25){
    const [x,z]=W.at(r,s);
    inside(x,z);
    for(let j=0;j<estate.length;j++)
      margin=Math.min(margin,segmentDistance(x,z,estate[j],estate[(j+1)%estate.length]));
  }
  assert.ok(margin>9.4);
  const cleared=W.D.items.filter(([x,z,k])=>upperClear({x:x/10,z:z/10,k}));
  assert.ok(cleared.length>0);
  for(const [x,z,k] of cleared){
    assert.ok(k<3);
    inside(x/10,z/10);
  }
  const peak=grid=>{
    W.terr.H=grid;
    let grade=0,cross=0,change=0;
    for(let s=219;s<r.len;s+=.25){
      const [x,z,u,v]=W.at(r,s),h=(a,b=0)=>W.ground(x+a*u+b*v,z+a*v-b*u);
      grade=Math.max(grade,Math.abs(h(2)-h(-2))/4);
      cross=Math.max(cross,Math.abs(h(0,r.w/2)-h(0,-r.w/2))/r.w);
      change=Math.max(change,Math.abs(h(1)+h(-1)-2*h(0)));
    }
    return {grade,cross,change};
  };
  try{
    const before=peak(old),after=peak(now);
    assert.ok(before.grade>.198&&after.grade<.191&&after.grade>.18);
    assert.ok(after.cross<.016&&after.change<before.change-.025);
    for(const [x,z,y] of [[728,711,31.32],[800,680,59.4]])
      assert.ok(Math.abs(W.ground(x,z)-y)<.0001);
  }finally{W.terr.H=now}
});

function sample(compact){
  const lane=[],solids=[],walls=[],tops=[],signs=[];
  const V=p=>new T.Vector3(...p);
  const quad=m=>(a,b,c,d,n)=>{
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y));
    }
    const cross=V(b).sub(V(a)).cross(V(c).sub(V(a)));
    assert.ok(cross.dot(V(n))>0,[m,a,b,c,d,n].join());
    if(m==='lane')lane.push(...a,...b,...c,...a,...c,...d);
  };
  const items=makeEastCourt({...W,compact,walls,tops,
    buf:m=>({quad:quad(m),nv:0,v:(x,y,z)=>inside(x,z),tri(){}}),
    box(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
      const rot=new T.Euler(rx,ry,rz,'YXZ');
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])for(const t of [-h/2,h/2]){
        const q=new T.Vector3(u,t,v).applyEuler(rot);
        inside(x+q.x,z+q.z);
      }
    },
    cyl(m,x,y,z,r,h,c,n,R=r){
      const d=Math.max(r,R);
      for(const u of [x-d,x+d])for(const v of [z-d,z+d])inside(u,v);
    },
    sign(t,x,y,z,a,w,h,o){signs.push(o.draw);inside(x-w/2,z);inside(x+w/2,z)},
    solid:(...q)=>solids.push(q),schoolGoal(){}
  });
  for(const {x,z} of items)inside(x,z);
  return {lane,solids,walls,tops,signs,cars:items.filter(t=>t.k===4)};
}

for(const compact of [true,false]){
  test('court and garden faces, arch, lobby and two paths stay clear, compact='+compact,()=>{
    const {solids,walls,tops,signs}=sample(compact);
    assert.deepEqual(signs,[gardenName]);
    assert.equal(tops[0].floors,3);
    const check=(x,z,radius)=>{
      inside(x,z);
      assert.ok(upperApron(x,z)||eastCourtLift(x,z,W.ground)>.1||W.roadGap(x,z)<=0);
      for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d])>radius);
      for(const [a,b,w,d] of solids){
        const gap=Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-d/2));
        assert.ok(gap>radius,[x,z,a,b,w,d].join());
      }
    };
    for(let x=724;x<=788.25;x+=.25)check(x,640.2,1.52);
    for(const x of [783.29,788.24])for(let z=640.2;z<=657.84;z+=.2)check(x,z,1.14);
    for(let x=826;x<=848.23;x+=.2)check(x,688.9,.753);
    for(let z=688.9;z<=707;z+=.2)check(848.23,z,.891);
  });

  test('four uphill cars fit outside the lane and all sixteen tyres touch the apron, compact='+compact,()=>{
    const {lane,cars:a}=sample(compact);
    assert.equal(a.length,4);
    assert.deepEqual(a,upperCars);
    const {roadH}=roadIndex(W.roads);
    const cut=W.kerbCuts(W.D.bays.filter(([x,z])=>!lakesideBlocked({x:x/10,z:z/10,k:4})));
    const g=new T.BufferGeometry(),scene=new T.Scene(),mat=new T.MeshBasicMaterial();
    g.setAttribute('position',new T.Float32BufferAttribute(lane,3));
    g.setIndex(Array.from({length:lane.length/3},(_,i)=>i));
    scene.add(new T.Mesh(g,mat));
    const m=new Float32Array(16*a.length),tyres=[];
    a.forEach(({x,z,s},i)=>{
      if(i)assert.ok(x-a[i-1].x>5.6);
      assert.ok(!blocksTravelLane(x,z,roadH,s));
      assert.ok(cut(x,z+1.46,r,.2)&&!cut(x,z+6.98,r,.2));
      for(const u of [-1.2,1.2])for(const v of [-2.6,2.6]){
        const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
        inside(X,Z);
        assert.ok(upperApron(X,Z)&&W.roadGap(X,Z)>.2);
      }
      new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16);
    });
    poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,{lane:mat},W.ground);
    for(let i=0;i<a.length;i++){
      const t=new T.Matrix4().fromArray(m,i*16);
      assert.ok(Math.abs(t.elements[1])<.014&&Math.abs(t.elements[9])<.191);
      for(const u of [-.82,.82])for(const v of [-1.35,1.35])
        tyres.push(new T.Vector3(u,0,v).applyMatrix4(t));
    }
    const heights=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,{lane:mat},W.ground);
    for(const [i,{x,y,z}] of tyres.entries()){
      assert.ok(heights[i]>W.ground(x,z)+.1);
      assert.ok(Math.abs(y-heights[i])<.01,Math.abs(y-heights[i]).toFixed(4));
    }
  });
}

test('the car at the lower junction moves up the same row without closing the crossing or turn',()=>{
  const road=W.roads[620],rows=W.D.items;
  assert.equal(rows.filter(([x,z,k])=>x===5475&&z===5106&&k===4).length,1);
  const row=rows.filter(([x,z,k])=>k===4&&x>=5380&&x<5550&&z>4900&&z<5700);
  for(const d of [169.4,186.4]){
    const [X,Z]=W.at(road,d);
    for(const [x,z] of row)assert.ok(Math.hypot(x/10-X,z/10-Z)>road.w/2+4.6);
  }
  for(const [x,z] of row)if(x!==5475||z!==5106)
    assert.ok(Math.hypot(x/10-547.5,z/10-510.6)>6);
});
