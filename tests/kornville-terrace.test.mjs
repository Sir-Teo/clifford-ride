import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fitKangyi,gardenPoint,oldKangyiPlant} from '../kangyi-site.js';
import {kangyiHouse} from '../kangyi-house.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {sideGateLift} from '../kornville-gate.js';
import {kornvilleTerrace,terracePlan} from '../kornville-terrace.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{gardenBay,saloon}=D.kornvilleEntry,estate=W.pts(data.estate[0]);
const {roadH,nearRoad}=roadIndex(roads);
const inside=(x,z)=>assert.ok(x>=-541&&x<=-496&&z>=358&&z<=404&&W.inside(estate,x,z),[x,z].join());
const meshes={},solids=[],boxes=[];
kornvilleTerrace({...W,buf:k=>meshes[k]??=new W.Buf(),solid:(...p)=>solids.push(p),box:(...p)=>boxes.push(p)});

test('garden ironwork continues from row C with no opening to the boulevard',()=>{
  for(const x of [-541,-496])for(const z of [358,404]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>491);
  }
  for(const [,x,y,z,w,h,d,c,t=0] of boxes)for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
    inside(x+a*Math.cos(t)+b*Math.sin(t),z+b*Math.cos(t)-a*Math.sin(t));
  for(const b of Object.values(meshes))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
  let end=402.065;
  const fence=solids.filter(p=>p[0]===-504.32);
  assert.equal(fence.length,6);
  for(const [x,z,w,d,t] of fence){
    assert.ok(Math.abs(z+w/2-end)<.001&&Math.abs(t-Math.PI/2)<.001);
    assert.ok(nearRoad(x,z).e>4);
    end=z-w/2;
  }
  assert.ok(Math.abs(end-381.55)<.001);
  assert.equal(boxes.filter(p=>p[4]===.482).length,6);
});

test('1093 stops before the photographed car, its unmarked pad and the L return',()=>{
  assert.deepEqual(roads[1093].p.at(-1),[-514.2,381.1]);
  assert.deepEqual(gardenBay,[-5084,3904,0]);
  assert.equal(D.items.filter(t=>t===saloon).length,1);
  assert.equal(D.bays.filter(t=>t===gardenBay).length,1);
  assert.deepEqual(saloon,[-5084,3904,4,0]);
  assert.equal(D.qiBays.paint.get(saloon).parkModel,0);
  assert.equal(D.items.at(-1),saloon);
  assert.equal(terracePlan(D,new Set()),D);
  assert.ok(!obstructedParking(D.items)(saloon[0],saloon[1]));
  assert.ok(!blocksTravelLane(-508.4,390.4,roadH,0));
  for(const u of [-1.43,1.43])for(const v of [-2.9,2.9]){
    const x=-508.4+u,z=390.4+v;
    inside(x,z);
    assert.ok(nearRoad(x,z).e>3&&x< -506);
  }
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads));
  for(const {x,z,k} of plants)if(x> -516&&x< -505&&z>377&&z<395){
    assert.equal(sideGateLift(x,z),0);
    if(k<2)assert.ok(Math.hypot(Math.max(0,Math.abs(x+508.4)-1.43),Math.max(0,Math.abs(z-390.4)-2.9))>.68);
  }
  const b=meshes.lane;
  for(let i=0;i<b.ni;i+=3){
    if(b.N[b.I[i]*4+1]===0)continue;
    const f=Array.from(b.I.slice(i,i+3),k=>b.P.slice(3*k,3*k+3));
    for(let j=1;j<9;j++)for(let k=1;k<10-j;k++){
      const [x,y,z]=f[0].map((v,n)=>v+(f[1][n]-v)*j/10+(f[2][n]-v)*k/10);
      assert.ok(Math.abs(W.ground(x,z)+sideGateLift(x,z)-y)<.002);
    }
  }
});

for(const compact of [true,false]){
  test('B garden parking supports the four tyres in '+(compact?'compact':'full'),()=>{
    const X=[],Z=[],scene=new T.Scene();
    for(const u of [-1.63,1.63])for(const v of [-.89,.89]){
      X.push(-508.4+v);Z.push(390.4+u);
    }
    for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
    W.makeRoads([gardenBay],compact);W.flush(scene);
    const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
    for(const [i,h] of Y.entries())assert.ok(Math.abs(h-W.ground(X[i],Z[i])-sideGateLift(X[i],Z[i]))<.002);
  });

  test('B end alone has a projecting terrace with three lanterns in '+(compact?'compact':'full'),()=>{
    for(const i of [52,53]){
      const s=fitKangyi(D.kangyi.sites[i],W.ground),lights=[],clay=[],boxes=[];
      kangyiHouse({...W,block:(...p)=>boxes.push(p),quad:(m,p)=>{if(m==='tile')clay.push(p)},
        windowBay(){},ball:(...p)=>lights.push(p),point:(...p)=>p},s,compact);
      assert.equal(clay.length,i===53?3:0);
      const red=lights.filter(p=>p[5]==='#ae241a');
      assert.equal(red.length,i===53?3:0);
      if(i!==53)continue;
      assert.equal(lights.filter(([m,,,,r])=>m==='kyGlobe'&&r===.066).length,3);
      const [x,z,w,d,t]=solids[0];
      const posts=boxes.filter(([u,y,v,w,h])=>w===.112&&h===2.534);
      assert.equal(posts.length,2);
      for(const [u,y,v] of posts){
        const [X,Z]=gardenPoint(s,u,v);
        inside(X,Z);
        assert.ok(Math.abs((X-x)*Math.cos(t)-(Z-z)*Math.sin(t))<w/2);
        assert.ok(Math.abs((X-x)*Math.sin(t)+(Z-z)*Math.cos(t))<d/2);
      }
      for(const [u,y,v] of clay.flat()){
        const [x,z]=gardenPoint(s,u,v);
        inside(x,z);
        assert.ok(x>s.x&&s.base+y-W.ground(x,z)>2.68);
      }
    }
  });
}
