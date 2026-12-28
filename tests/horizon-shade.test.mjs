import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {fiveGarden} from '../horizon-five.js';
import {limeGarden} from '../horizon-lime.js';
import {point} from '../horizon-lime-plan.js';
import {steelPost,discPole} from '../horizon-paths.js';
import {parkLift,parkCut,parkClears} from '../horizon-parking.js';
import {shadeGarden} from '../horizon-shade.js';
import {bend,start,end,near,far,cuts,dais,terrace,bed} from '../horizon-shade-plan.js';

W.setData(raw);W.prepRoads();
const {ground,D}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const towers=[1149,1153].map(i=>W.pts(D.buildings[i][4]));
const walls=[],plants=[],tris=[],poles=[],stones=[];
let triangles=0,shade=true;
const v=(...a)=>new T.Vector3(...a);
function inside(x,z,clear=shade){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
  if(clear)assert.ok(!towers.some(q=>W.inside(q,x,z)),[x,z].join());
}
function corners(x,z,w,d,a=0){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    [x+i*w*.5*Math.cos(a)+j*d*.5*Math.sin(a),z-i*w*.5*Math.sin(a)+j*d*.5*Math.cos(a)]);
}
const site={...W,walls,fits:[],V:v,
  solid(x,z,w,d,a){
    const q=corners(x,z,w,d,a);
    for(const [i,p] of q.entries())walls.push([...p,...q[(i+1)%q.length]]);
  },
  box(m,x,y,z,w,h,d,c,a){
    if(!shade)return;
    for(const p of corners(x,z,w,d,a))inside(...p);
    triangles+=12;
  },
  beam(m,a,b){
    if(!shade)return;
    inside(a.x,a.z);inside(b.x,b.z);
    triangles+=12;
  },
  cyl(m,x,y,z,r,h,c,n){
    if(!shade)return;
    for(const p of corners(x,z,2*r,2*r))inside(...p);
    if(h>3)poles.push([x,z]);
    if(r===.277)stones.push([x,z]);
    triangles+=4*n;
  },
  buf:m=>({
    quad(a,b,c,d,n){
      if(n[1]===1&&(shade||m==='pave'||m==='plain'))tris.push(...a,...b,...c,...a,...c,...d);
      if(!shade)return;
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y));
      }
      let area=0;
      for(const [r,s]of [[b,c],[c,d]]){
        const k=v(...r).sub(v(...a)).cross(v(...s).sub(v(...a))).dot(v(...n));
        assert.ok(k>=-1e-10,[m,a,n,k].join());
        area+=k;
      }
      assert.ok(area>1e-10);
      triangles+=2;
    },
    v(x,y,z){inside(x,z);return 0},
    tri(...args){triangles+=args.length/3}
  })
};
shadeGarden(site,plants,discPole);
for(const {x,z}of plants)inside(x,z);
shade=false;
plants.push(...limeGarden(site,steelPost));
fiveGarden(site,plants);
for(const [x,z,k]of D.items)if(x>12550&&x<12940&&z>3610&&z<4100&&k<3)plants.push({x:x/10,z:z/10,k});

test('the two plates, three stepping stones and raised T are behind the private kerb',()=>{
  assert.equal(poles.length,3);
  assert.equal(stones.length,3);
  for(const q of stones)assert.equal(parkLift(...q,ground),.112);
  assert.ok(triangles<3500,String(triangles));
  for(const [x,z] of [...poles,...stones]){
    const [s,d]=bend.station(x,z,3,6);
    assert.ok(s>212&&s<224&&d>far+.2);
  }
  for(const [a,b,c,d]of dais)for(let u=a+.01;u<b;u+=.22)for(let w=c+.01;w<d;w+=.23){
    const [x,z]=point(u,w),y=ground(x,z),h=parkLift(x,z,ground);
    assert.ok(h>bed+.099);
    assert.ok(Math.abs(terrace(u)-y-h)<1e-7);
  }
  assert.equal(parkLift(...point(-5,8),ground),0);
});

test('the brick walk fits both oblique mouths and the tyre follows the joined triangles',()=>{
  const scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(tris,3));
  g.setIndex(Array.from({length:tris.length/3},(_,i)=>i));
  scene.add(new T.Mesh(g,mats.lane));
  const X=[],Z=[],Y=[],cut=W.kerbCuts([]);
  for(let s=start+.011;s<end-.004;s+=.081){
    for(const d of [-2.3,0,2.3])inside(...bend.point(s,d),true);
    const [a,b]=bend.point(s,2.32);
    assert.ok(cut(a,b,W.roads[241],-.05)&&parkCut(a,b,241)&&!parkCut(a,b,240));
    assert.equal(parkLift(...bend.point(s,0)),0);
    for(const d of [near+.047,2.702,2.862,3.017,3.229,far-.05]){
      const [x,z]=bend.point(s,d);
      assert.ok(parkClears({x,z,k:0}));
      if(d>2.7&&d<3.23){
        assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.58),[s,d,x,z].join());
        assert.ok(plants.every(t=>Math.hypot(x-t.x,z-t.z)>.696),[s,d,x,z].join());
      }
      X.push(x);Z.push(z);Y.push(ground(x,z)+parkLift(x,z,ground));
    }
  }
  for(const [i,cut]of cuts.entries())for(let d=near+.01;d<far;d+=.03){
    const s=cut(d),h=u=>parkLift(...bend.point(u,d),ground);
    assert.ok(Math.abs(h(s-.01)-h(s+.01))<.0011,[i,d,s].join());
  }
  const y=parkingHeights(X,Z,scene,mats,ground);
  for(const [i,x]of X.entries())assert.ok(Math.abs(Y[i]-y[i])<.016,[x,Z[i],y[i],Y[i]].join());
  g.dispose();mats.lane.dispose();
});
