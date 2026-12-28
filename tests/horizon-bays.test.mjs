import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {lobbyIndex} from '../tower-entry.js';
import {bayFront,bayWall,westBalconies} from '../horizon-bays.js';
import {horizonGarden,horizonPortico,horizonLift} from '../horizon-west.js';
import {poseParkedCars} from '../parking-pose.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);W.prepRoads();
const {D,ground}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const towers=shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)})
  .filter(t=>bayFront(t.name,t.p,9));
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
const V=(...v)=>new T.Vector3(...v);
assert.deepEqual(towers.map(t=>t.name),['1座','3座','2座']);

for(const {name,p,lo,top,lobby:e}of towers){
  const one=name==='1座',two=name==='2座',id=one?1148:two?1150:1149;
  const lift=([x,,z])=>(z-e.z)*e.dx-(x-e.x)*e.dz;

  test('both profiles have four projecting bay stacks to the same crown on the west face of '+name,()=>{
    assert.deepEqual(p,W.pts(D.buildings[id][4]));
    assert.deepEqual([name,lo,top,e.edge],one?['1座',27.59,81.69,9]:two?['2座',24.41,78.51,9]:['3座',22.95,77.05,9]);
    assert.equal(lobbyIndex(D,W.roads,W)(id,p,lo).base,lo);
    assert.ok(!bayFront(two?'3座':'2座',p,9)&&!bayFront(name,p,10)&&!bayFront(name,p.with(9,[1265.8,332.9]),9));
    const pots=[],leaves=[];
    const capture=draw=>{
      const panels=[];
      draw({...W,box(m,x,y,z,w,h,d,c,a){
        for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
          inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
        if(m==='hedge')leaves.push(y);
        if(c==='#966348')pots.push(y);
      },buf:m=>({quad(a,b,c,d,n,uv,tint,id){
        for(const [x,y,z]of [a,b,c,d]){
          inside(x,z);
          assert.ok(y>=lo+6.138&&y<=top+.001&&W.roadGap(x,z)>(one?2.13:3.12));
        }
        for(const [r,s]of [[b,c],[c,d]])assert.ok(V(...r).sub(V(...a)).cross(V(...s).sub(V(...a))).dot(V(...n))>1e-8);
        panels.push({m,id,a,b,c,d});
      }})});
      return panels;
    };
    const full=capture(w=>bayWall(w,p,lo,top,false)),small=capture(w=>bayWall(w,p,lo,top,true));
    assert.deepEqual([full.length,small.length],[492,15]);
    const facets=small.filter(q=>q.m==='compactTower'&&q.id%240===11);
    assert.equal(facets.length,12);
    for(let j=5;j<15;j++){
      const glazing=full.filter(q=>q.m==='foyer'&&Math.abs(q.a[1]-lo-3.1*j-.622)<.001);
      assert.equal(glazing.length,12);
      for(const [i,g]of glazing.entries())for(const end of ['a','b']){
        const [x,,z]=g[end],[X,,Z]=facets[i][end];
        assert.ok(Math.abs(Math.hypot(x-X,z-Z)-.028)<1e-7);
        assert.ok(Math.abs(facets[i].c[1]-lo-46.5)<1e-7);
      }
    }
    const shared=capture(w=>westBalconies(w,id));
    assert.equal(leaves.length,one?4:two?20:0);
    assert.deepEqual(pots.map(y=>Math.round((y-lo)/3.1)),two?[2,2,2,2,5]:[]);
    assert.equal(shared.length,one?464:two?460:435);
    assert.equal(shared.filter(q=>q.m==='rail').length,one?0:two?2:4);
    const slabEdges=shared.filter(q=>Math.abs(lift(q.a)-1.956)<1e-6);
    assert.equal(slabEdges.length,13);
    for(const [i,q]of slabEdges.entries())assert.ok(Math.abs(q.c[1]-lo-(i+3)*3.1-.046)<1e-7);
  });

  test('scooters rest on the sloping tiles either side of a clear approach to '+name,()=>{
    const walls=[],tiles=[],a=[],m=new Float64Array(one?48:two?80:32);
    const site={...W,walls,box(){},cyl(){},buf:m=>({quad(a,b,c,d){
      if(m==='pave')tiles.push(...a,...b,...c,...a,...c,...d);
    }})};
    horizonPortico(site,e);
    horizonGarden(site,e,[],a);
    assert.equal(a.length,one?3:two?5:2);
    const scene=new T.Scene(),mats={pave:new T.MeshBasicMaterial()},g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(tiles,3));
    g.setIndex(Array.from({length:tiles.length/3},(_,i)=>i));
    scene.add(new T.Mesh(g,mats.pave));
    for(const [i,{x,z,k,s,c}]of a.entries()){
      assert.equal(k,5);
      if(one){
        if(i){
          assert.equal(a[i].deckY,e.y+.297);
          assert.ok(Math.abs(s-Math.atan2(-e.dz,e.dx))<.109);
        }else assert.equal(s,Math.atan2(e.dx,e.dz));
      }else if(two){
        assert.ok(Math.abs(s-Math.atan2(e.dz,-e.dx))<.22);
        assert.equal((x-e.x)*e.dx+(z-e.z)*e.dz<0,i<2);
      }else{
        assert.equal(c[0]>c[2],i===1);
        assert.ok(Math.abs(s-Math.atan2(e.dx,e.dz))<.036);
      }
      const r=new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z);
      r.toArray(m,i*16);
      for(const q of a.slice(0,i)){
        const dx=q.x-x,dz=q.z-z;
        // Separating axis between the two oriented scooter footprints.
        assert.ok([s,q.s].some(yaw=>{
          for(const b of [yaw,yaw+Math.PI/2]){
            const radius=t=>.38*Math.abs(Math.cos(t.s-b))+.96*Math.abs(Math.sin(t.s-b));
            if(Math.abs(dx*Math.cos(b)-dz*Math.sin(b))>radius(q)+radius(a[i]))return true;
          }
        }));
      }
      for(const u of [-.38,.38])for(const d of [-.96,.96]){
        const q=V(u,0,d).applyMatrix4(r);
        inside(q.x,q.z);
        if(a[i].deckY!=null){
          assert.ok(W.inside(p,q.x,q.z));
          const u=(q.x-e.x)*e.dx+(q.z-e.z)*e.dz,d=(q.z-e.z)*e.dx-(q.x-e.x)*e.dz;
          assert.ok(u> -9.965&&u< -7.539&&d> -2.46&&d<0);
        }else assert.equal(horizonLift(e,q.x,q.z),.065);
        assert.ok(Math.abs((q.x-e.x)*e.dx+(q.z-e.z)*e.dz)>.98);
        assert.ok(walls.every(w=>segmentDistance(q.x,q.z,w.slice(0,2),w.slice(2))>.06));
      }
    }
    poseParkedCars({a:[],m:[]},[],scene,mats,ground,{a,m});
    for(const i of a.keys())for(const [y,d]of [[0,.662],[.027075,-.57]]){
      const q=V(0,y,d).applyMatrix4(new T.Matrix4().fromArray(m,i*16));
      assert.ok(Math.abs(q.y-(a[i].deckY??(ground(q.x,q.z)+.065)))<.002);
    }
    mats.pave.dispose();g.dispose();
  });
}
