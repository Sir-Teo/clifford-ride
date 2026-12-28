import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {bankLimits,bankFloor,lakePlants,lakePaving} from '../lake-walk.js';
import {lakePromenade} from '../lake-view.js';
import {promenadeRail} from '../lake-recreation.js';
import {onLakePlaza} from '../lake-plaza.js';
import {onPier} from '../lake-pier.js';
import {southLakeEntry} from '../lake-access.js';
import {yihuJunction} from '../yihu-junction.js';
import {streetTree,companionTree} from '../street-trees.js';

W.setData(data);
W.prepRoads();
const [height,ring]=data.water.find(q=>q[3]==='祈福湖');
const level=height/100,lake=W.pts(ring),bank=bankLimits({o:lake},W.roads[718]);
const distance=(x,z,id)=>{
  const p=W.roads[id].p;
  return Math.min(...p.slice(1).map((b,i)=>segmentDistance(x,z,p[i],b)));
};
const noop=()=>{},V=(...p)=>new Vector3(...p);

test('the south and east tree rows clear both paths, the landing and the two shelters',()=>{
  const items=[],cells={};
  lakePromenade({...W,items,mats:{},buf:m=>cells[m]??=new W.Buf(),V,
    box:noop,beam:noop,cyl:noop,solid:noop},level);
  // The final walk pass also receives the trees placed from the map.
  for(const [u,v,k,s] of data.items){
    if(k>1||u<2400||u>5950||v<4200||v>8720)continue;
    const t={x:u/10,z:v/10,k,s:s/100};
    southLakeEntry(t);
    items.push(t);
  }
  const trees=items.filter(t=>t.k<2);
  lakePlants(items,W.ground,level,bank,W.roads);
  assert.equal(items.filter(t=>t.k<2).length,trees.length);
  for(const {x,z,y} of trees){
    const label=[x,z].join();
    assert.ok(distance(x,z,713)>1.9&&distance(x,z,718)>1.9,label);
    assert.ok(x<324||x>335.7||z<813.8||z>824.6,label);
    assert.ok(x<332.6||x>342.6||z<828.5||z>843.2,label);
    if(x===276.18&&z===745.3)assert.equal(y,bankFloor(x,z,W.ground,level)-.085);
    if(x>=360&&z>=700&&distance(x,z,713)<3.5){
      assert.ok(!W.inside(lake,x,z)&&!onPier(x,z,.75)&&!onLakePlaza(x,z,.75)&&!lakePaving(x,z),label);
    }
  }
  assert.ok(trees.some(t=>t.x===276.18&&t.z===745.3));
});

test('overhanging branches clear a rider along both raised sections of 713',()=>{
  const items=[],cells={};
  lakePromenade({...W,items,mats:{},buf:m=>cells[m]??=new W.Buf(),V,
    box:noop,beam:noop,cyl:noop,solid:noop},level);
  lakePlants(items,W.ground,level,bank,W.roads);
  // Use actual branch joints on the posed trees. Compact always draws
  // the first tree of a pair, while full can also draw its companion.
  const models=[[17,38],[29,58]].map((seeds,k)=>seeds.map(seed=>streetTree(seed,k,W.rng)));
  let east=0,south=0;
  for(const t of items){
    if(t.k!==0||t.azimuth==null||t.stretch==null||!models[t.crown])continue;
    if(distance(t.x,t.z,713)>1+5*t.s)continue;
    const c=Math.cos(t.azimuth),s=Math.sin(t.azimuth);
    const root=W.ground(t.x,t.z)-.08;
    for(let i=0;i<=companionTree(t);i++)for(const {points} of models[t.crown][i].paths){
      for(const p of points){
        const x=t.x+t.s*(c*p.x+s*p.z),z=t.z+t.s*(c*p.z-s*p.x);
        if(distance(x,z,713)>1)continue;
        const clearance=root+t.s*t.stretch*p.y-W.ground(x,z)-.09;
        assert.ok(clearance>2.4,`tree at ${t.x}, ${t.z} has only ${clearance} m of clearance`);
        if(z<794)east++;
        if(z>805&&x<551)south++;
      }
    }
  }
  assert.ok(east>10&&south>10);
});

test('the hedge, kerb blocks and palms leave a through route to the circular garden',()=>{
  const items=[],cells=[],solids=[];
  yihuJunction({...W,mats:{},items,buf:()=>new W.Buf(),cyl:noop,sign:noop,
    solid:(...p)=>solids.push(p),box:(m,x,y,z,w,h,d,c,yaw)=>{
      if(x>=244&&z>850&&z<864&&h===.43)cells.push([x,z,w,d,yaw]);
    }});
  assert.equal(cells.length,28);
  for(const [x,z,w,d,a] of cells)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    assert.ok(distance(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),718)>1.3);
  for(const {x,z} of items.filter(t=>t.k===1)){
    assert.ok(distance(x,z,718)>1.9);
    assert.ok(solids.some(([u,v])=>u===x&&v===z));
  }
});

test('the grass between the eastern guardrail and path ends before the paving',()=>{
  const grass=new W.Buf(),site={...W,V,buf:()=>grass,box:noop,beam:noop};
  for(const [i,a] of lake.entries())if(a[0]>536&&a[1]>700&&a[1]<790)
    promenadeRail(site,a,lake[i+1],level,lake);
  assert.ok(grass.nv>400);
  // Sample through each face as well as at the ends of each row.
  for(let i=0;i<grass.ni;i+=3){
    const [a,b,c]=grass.I.subarray(i,i+3).map(j=>3*j);
    for(const t of [0,.5,1])for(const s of [0,.5,1]){
      if(t+s>1)continue;
      const f=k=>grass.P[a+k]*(1-t-s)+grass.P[b+k]*t+grass.P[c+k]*s;
      assert.ok(distance(f(0),f(2),713)>1.3);
    }
  }
});
