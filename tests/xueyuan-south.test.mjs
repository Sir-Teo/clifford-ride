import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {parkingHeights} from '../parking-pose.js';
import {lakesideBlocked} from '../lakeside-site.js';
import {xueyuanSouth} from '../xueyuan-south.js';

const grid=(x,z)=>(z+1900)/12*392+(x+2350)/12;
const school=grid(242,-220),lake=grid(554,572);
// A mismatched survey skips the two new profiles. The earlier bay
// correction already replaces the lake reference in the working grid.
const h=data.terrain.h.with(school,633).with(lake,542);
W.setData({...data,terrain:{...data.terrain,h}});
const before=W.terr.H;
before[school]=data.terrain.h[school]/20;
W.setData(data);
W.prepRoads();
const current=W.terr.H,roads=W.roads.slice();

test('only the gate approaches extend the street grade into the school',()=>{
  const H=before.slice(),terrain={...W.terr,H};
  xueyuanSouth({...W.D,roads:[]},terrain,W.box);
  assert.deepEqual(H,before);
  assert.equal(data.terrain.h[school],632);
  assert.equal(data.terrain.h[lake],541);
  let schoolPoints=0,drivePoints=0,avenuePoints=0,lakePoints=0;
  for(let i=0;i<H.length;i++){
    const delta=current[i]-before[i];
    if(!delta)continue;
    const x=i%392*12-2350,z=Math.floor(i/392)*12-1900;
    if(x>=230&&x<=254&&z>=-340&&z<=68){
      schoolPoints++;
      assert.ok(Math.abs(delta)<3.5);
    }else if((x===266||x===278)&&(z===-316||z===-304)){
      avenuePoints++;
      assert.ok(delta<0&&delta> -2.11);
    }else if(x===266&&z>=-184&&z<=-112||x===278&&(z===-172||z===-136)){
      // The paired bends of the school drop-off share the street blend.
      drivePoints++;
      assert.ok(delta>=-1.3&&delta<0);
    }else{
      lakePoints++;
      assert.ok(x>=530&&x<=794&&z>=392&&z<=692);
      assert.ok(x<686||z<=656);
      assert.ok(x<770||z<644);
      assert.ok(delta>=-5.04&&delta<4.01);
    }
  }
  assert.equal(drivePoints,9);
  assert.equal(avenuePoints,4);
  assert.ok(schoolPoints>=90&&lakePoints>=130);
});

test('the linked carriageways keep their climb without tipping into the lake',()=>{
  function peak(H,id,start,end){
    W.terr.H=H;
    const r=roads[id];
    let cross=0,slope=0;
    for(let d=start;d<=end;d+=.25){
      const [x,z,u,v]=W.at(r,d);
      const h=(a,b)=>W.ground(x+u*a+v*b,z+v*a-u*b);
      cross=Math.max(cross,Math.abs(h(0,r.w/2)-h(0,-r.w/2))/r.w);
      slope=Math.max(slope,Math.abs(h(2,0)-h(-2,0))/4);
    }
    return {cross,slope};
  }
  try{
    for(const [id,start,end,old,limit] of [[192,248,600,.155,.04],[620,0,355,.39,.10],
      [624,0,311,.22,.04],[717,0,64,.139,.065]]){
      assert.ok(peak(before,id,start,end).cross>old);
      assert.ok(peak(current,id,start,end).cross<limit);
    }
    const slope=peak(current,624,155,311).slope;
    assert.ok(slope>.16&&slope<.20);
  }finally{W.terr.H=current}
});

test('Gate 5 spreads the climb between the entrance and 小广场 over three cells',()=>{
  const old=current.slice();
  for(const x of [266,278])for(const z of [-316,-304]){
    const i=grid(x,z);
    old[i]=data.terrain.h[i]/20;
  }
  try{
    for(const z of [-309.9,-308.5,-307.75,-306.7]){
      W.terr.H=old;
      const a=W.ground(254,z),b=W.ground(290,z);
      assert.ok(W.ground(266,z)-W.ground(265,z)>.26);
      W.terr.H=current;
      assert.equal(W.ground(254,z),a);
      assert.equal(W.ground(290,z),b);
      for(let x=254;x<=289;x+=.25){
        const rise=W.ground(x+1,z)-W.ground(x,z);
        assert.ok(rise>.053&&rise<.088);
      }
    }
  }finally{W.terr.H=current}
});

test('upper Yihu excludes each unsupported generated car together with its bay',()=>{
  // Carry through the same fitted parking metadata as the ride. The two
  // 15座 verge cars have measured clearances outside the kindergarten.
  const unsupported=row=>{
    const [x,z,k]=row;
    return lakesideBlocked({x:x/10,z:z/10,k,...W.D.yihuDrive.paint.get(row)});
  };
  const bays=W.D.bays.map(([x,z])=>[x,z,4]).filter(unsupported);
  const cars=W.D.items.filter(t=>t[2]===4&&unsupported(t)).map(t=>t.slice(0,3));
  assert.equal(bays.length,9);
  assert.deepEqual(bays,cars);
  for(const [x,z] of bays){
    assert.ok(W.ground(x/10,z/10)-W.ground(x/10-1.5,z/10+3)>.7);
    assert.ok(!unsupported([x,z,1]));
  }
  assert.ok(!unsupported([6853,6425,4]));
});

for(const compact of [true,false])test('road triangles cover lake and school approaches in '+(compact?'compact':'full'),()=>{
  const batch=[192,635,620,624,717].map(i=>roads[i]);
  for(const key of ['road','lane','kerb','pave','plain','paint','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...batch);
  W.makeRoads([],compact);
  const scene=new T.Scene();
  W.flush(scene);
  const X=[],Z=[];
  for(const r of batch)for(let d=0;d<r.len;d+=.25){
    const [x,z,u,v]=W.at(r,d);
    for(let a=-r.w/2+.15;a<r.w/2-.13;a+=.2){
      X.push(x+v*a);Z.push(z-u*a);
    }
  }
  const Y=parkingHeights(X,Z,scene,{lane:W.mats.lane,pave:W.mats.pave},W.ground);
  assert.ok(Y.every((y,i)=>y-W.ground(X[i],Z[i])>.015));
});
