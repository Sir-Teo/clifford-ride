// Raised slabs stop at driveways and side streets. Walking height, kerb
// tiles and the exposed ends must follow the paving that is drawn there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';
import {dropPavement,dropAt,dropsWithin} from '../pavement-drops.js';
import {cquLift} from '../cqu-gardens.js';
import {warningStrip,zebraCrossings} from '../tactile.js';

W.setData(data);W.prepRoads();
const all=W.roads.slice(),{roadH}=roadIndex(all);
const lift=(x,z)=>roadLift(roadH,x,z,W.roadY);
const near=(r,...ids)=>all.filter(q=>q===r||ids.includes(q.i)||q.c<=8&&
  q.p.some(([x,z],k)=>k&&r.p.some(([u,v],j)=>j&&Math.hypot(x-u,z-v)<1.5))||
  q.c<=8&&[0,q.len].some(d=>{
    const [x,z]=W.at(q,d);
    return roadH.get(x,z).some(([a,b,s])=>s===r&&Math.hypot(x-a[0],z-a[1])+Math.hypot(x-b[0],z-b[1])-Math.hypot(a[0]-b[0],a[1]-b[1])<.1);
  }));

// Draw a few streets and index the finished triangles by two-metre cell.
function draw(roads,bays,compact){
  const scene=new T.Scene(),cells=new Map(),ends=[];
  for(const k of ['lane','laneIron','kerb','pave','road','paint','plain','iron','crack'])W.mats[k]=new T.MeshBasicMaterial();
  for(const r of all)delete r.drops;
  try{
    W.roads.splice(0,W.roads.length,...roads);
    W.makeRoads(bays,compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...all)}
  const p=[0,1,2].map(()=>new T.Vector3());
  scene.traverse(m=>{
    if(!m.isMesh)return;
    const {position:P}=m.geometry.attributes,I=m.geometry.index;
    for(let i=0;i<I.count;i+=3){
      p.forEach((v,j)=>v.fromBufferAttribute(P,I.getX(i+j)).applyMatrix4(m.matrixWorld));
      const [a,b,c]=p,area=(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z);
      if(Math.abs(area)<1e-5){
        if(m.material===W.mats.kerb)ends.push([(a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3,
          Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y)]);
        continue;
      }
      if(area>0)continue;
      const t=[a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,area];
      for(let x=Math.floor(Math.min(a.x,b.x,c.x)/2);x<=Math.floor(Math.max(a.x,b.x,c.x)/2);x++)
        for(let z=Math.floor(Math.min(a.z,b.z,c.z)/2);z<=Math.floor(Math.max(a.z,b.z,c.z)/2);z++){
          const k=x*8192+z;
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(t);
        }
    }
  });
  const top=(x,z)=>{
    let best=-Infinity;
    for(const [ax,ay,az,bx,by,bz,cx,cy,cz,area] of cells.get(Math.floor(x/2)*8192+Math.floor(z/2))??[]){
      const u=((bx-x)*(cz-z)-(cx-x)*(bz-z))/area,v=((cx-x)*(az-z)-(ax-x)*(cz-z))/area;
      if(Math.min(u,v,1-u-v)>=-1e-6)best=Math.max(best,u*ay+v*by+(1-u-v)*cy);
    }
    return best-W.ground(x,z);
  };
  return {top,ends};
}

test('openings interpolate in both modes and join up along the kerb',()=>{
  const list=[];
  dropPavement(list,3,4.5,.2);dropPavement(list,4.5,6,.2);dropPavement(list,20,21,.2);
  assert.deepEqual(list,[3,0,3,.2,6,.2,6,0,20,0,20,.2,21,.2,21,0]);
  for(const [d,h] of [[-1,0],[2.9,0],[3.3,.2],[5.7,.2],[6.1,0],[13,0],[20.5,.2],[22,0]])
    assert.equal(dropAt(list,d),h,'at '+d);
  assert.ok(Math.abs(dropAt([0,0,3,.2,6,0],1.5)-.1)<1e-9);
  assert.equal(dropAt(undefined,2),0);
  assert.ok(dropsWithin(list,1,3.5)&&dropsWithin(list,3.5,5)&&dropsWithin(list,19,25));
  assert.ok(!dropsWithin(list,7,19)&&!dropsWithin(undefined,0,9));
});

const fuhua=all[230],streets=near(fuhua);
for(const compact of [false,true])test((compact?'compact':'full')+' · feet stay on the 福华路 pavement through every side street and its dropped corners',()=>{
  assert.equal(fuhua.n,'福华路');
  assert.ok(streets.length>20,streets.length);
  const {top}=draw(streets,[],compact);
  let low=0,count=0;
  const wrong=[];
  for(let d=2;d<fuhua.len-2;d+=.37)for(const side of [-1,1])for(const o of [.5,1.1,1.9]){
    const [x,z,u,v]=W.at(fuhua,d),f=side*(fuhua.w/2+o),X=x-v*f,Z=z+u*f;
    const drawn=top(X,Z);
    // The compact streets include the lanes carried out to the C verges.
    const feet=Math.max(lift(X,Z),compact?cquLift(X,Z,W.D.cqu.sites,W.ground):0);
    if(!roadH.get(X,Z).every(([a,b,r])=>streets.includes(r)||r.c>8))continue;
    count++;
    if(feet<.1)low++;
    // Skip the rounded ends of side streets, drawn as separate discs.
    if(Math.abs(drawn-feet)>(compact?.05:.03))wrong.push([X,Z,feet,drawn]);
  }
  assert.ok(count>3000&&low>60,[count,low]);
  assert.ok(wrong.length<count*.012,wrong.length+' of '+count+' '+JSON.stringify(wrong.slice(0,4)));
});

test('each exposed slab on 福华路 has a closed end down to the underlay',()=>{
  const {ends}=draw(streets,[],false);
  let checked=0;
  for(const [k,side] of [[0,-1],[1,1]]){
    const list=fuhua.drops[k];
    for(let i=0;i<list.length;i+=2)if(list[i]>1&&list[i]<fuhua.len-1&&list[i+1]===0){
      const [x,z,u,v]=W.at(fuhua,list[i]),f=side*(fuhua.w/2+1.135),X=x-v*f,Z=z+u*f;
      // The full 1.93 m width can add up to 25 cm of crossfall.
      assert.ok(ends.some(([a,b,h])=>Math.hypot(a-X,b-Z)<.4&&h>.17&&h<.45),[X,Z]);
      checked++;
    }
  }
  assert.ok(checked>40,checked);
});

test('a footpath beneath the west bank pavement leaves the slabs on top',()=>{
  // The mapped path at x=244 overlaps the outer 75 cm of 环湖西路.
  for(let z=837;z<847;z+=.5){
    assert.ok(roadH.get(243.6,z).some(([,,r])=>r.c>8));
    assert.equal(lift(243.6,z),W.roadY(all[621].c)+.11);
    assert.equal(lift(240,z),W.roadY(all[621].c));
  }
});

test('warning tiles leave the zebra end by 湖景路 open where its kerb drops into parking bays',()=>{
  const r=all[17],marks=zebraCrossings(all).get(r),clear=()=>false;
  const near=marks.filter(d=>Math.abs(W.at(r,d)[1]-838.7)<2);
  assert.equal(near.length,1);
  const [d]=near,strip=()=>warningStrip(r,d,1,clear,clear);
  r.drops=[[],[]];
  assert.ok(strip());
  r.drops=[[],[d-5,0,d-5,.195,d-1,.195,d-1,0]];
  assert.equal(strip(),undefined);
  r.drops=[[d-5,0,d-5,.195,d+5,.195,d+5,0],[]];
  assert.ok(strip());
  delete r.drops;
});

test('pavement stops square at the last point of a street and a rebuild clears old openings',()=>{
  // A lone straight street with unbroken slabs on both sides.
  const r={i:-1,c:6,w:8,s:1,p:[[0,0],[30,0],[60,0]],L:[0,30,60],len:60,drops:[[],[],[],[]]};
  const lone=roadIndex([r]).roadH,at=(x,z)=>roadLift(lone,x,z,W.roadY),top=W.roadY(6)+.11;
  for(const z of [-5,5]){
    for(const x of [.5,29.9,30,30.1,59.5])assert.equal(at(x,z),top);
    for(const x of [-.5,-1.5,60.5,61.5])assert.equal(at(x,z),0);
  }
  for(const compact of [false,true]){
    draw([fuhua],[],compact);
    const once=structuredClone(fuhua.drops);
    fuhua.drops=[[1,0,1,9,2,9,2,0]];
    const scene=new T.Scene();
    try{
      W.roads.splice(0,W.roads.length,fuhua);
      W.makeRoads([],compact);W.makeRoads([],compact);
      W.flush(scene);
    }finally{W.roads.splice(0,W.roads.length,...all)}
    assert.deepEqual(fuhua.drops,once);
  }
});

test('a step down at the end of a slab spreads over 20 cm in both directions',()=>{
  const list=[];
  dropPavement(list,10,14,.195);
  assert.equal(dropAt(list,9.99),0);
  assert.ok(Math.abs(dropAt(list,12)-.195)<1e-9);
  assert.ok(Math.abs(dropAt(list,10.1)-.0975)<1e-9);
  assert.ok(Math.abs(dropAt(list,13.9)-.0975)<1e-9);
  // No walking step of 4 cm changes the height by more than a stair riser.
  for(let d=9.5;d<14.5;d+=.04)assert.ok(Math.abs(dropAt(list,d+.04)-dropAt(list,d))<.06,d);
});
