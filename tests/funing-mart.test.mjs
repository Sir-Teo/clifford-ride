import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {roadIndex,blocksTravelLane,segmentDistance} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {mapFootprints} from '../ride-charts.js';
import {funingMartPlan,funingMartCut,funingMartClear,funingPave,funingRing,funingRoof,
  funingMartLift,east,north,south,stepEdge,frontLevel} from '../funing-mart-plan.js';
import {funingHatch} from '../funing-mart-court.js';
import {funingMart,primeBoard} from '../funing-mart.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {carLow} from '../models.js';

W.setData(data);W.prepRoads();
const {D,ground,roads}=W,{roadH}=roadIndex(roads);
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones[13][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
const cars=D.funingMart.cars.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));

test('the shop sits in D区, has a single selectable floor and respects a future survey',()=>{
  assert.equal(funingMartPlan(D),D);
  for(const change of [{estate:[]},{roads:[]},{zones:[]},{items:[]},{bays:[]},
    {buildings:[...data.buildings,[4,1,0,'',funingRing.flat().map(x=>Math.round(x*10))]]}]){
    const stale={...data,...change};
    assert.equal(funingMartPlan(stale),stale);
  }
  assert.deepEqual(funingMart({D:{}}),[]);
  const index=mapFootprints(W).indexOf(funingRing);
  assert.ok(index>=0);
  assert.deepEqual(map.footprints[index],funingRing);
  assert.equal(map.D.floorsByRoof[index],1);
  for(const [x,z] of funingRing){
    inside(x,z);assert.ok(W.roadGap(x,z)>5);
    assert.ok(ground(x,z)>funingRoof(ground).lo);
    assert.ok(data.buildings.every(t=>!W.inside(W.pts(t[4]),x,z)));
    for(let j=0;j<estate.length;j++)
      assert.ok(segmentDistance(x,z,estate[j],estate[(j+1)%estate.length])>76);
  }
  for(const [x,z,k] of data.items)if(funingMartClear({x:x/10,z:z/10,k})){
    inside(x/10,z/10);assert.ok(k<=2);
  }
  assert.ok(!D.items.some(([x,z,k])=>funingMartClear({x:x/10,z:z/10,k})));
});

test('four parking positions along 18th leave the travel lane clear and keep all three kerb openings',()=>{
  const invalid=obstructedParking(D.items),cut=W.kerbCuts(D.bays);
  assert.equal(cars.length,4);
  // West of the loading doors the front wheels turn into the lane.
  // Keep the original diagonal within the centiradian export precision.
  assert.ok(Math.abs(cars[0].s-Math.PI-cars[1].s)<.005);
  assert.ok(Math.cos(cars[0].s)<0&&cars.slice(1).every(t=>Math.cos(t.s)>0));
  for(const [i,t] of cars.entries()){
    const {x,z,s}=t,c=Math.cos(s),v=Math.sin(s);
    assert.ok(!invalid(...D.funingMart.cars[i])&&!blocksTravelLane(x,z,roadH,s));
    if(i)assert.ok((x-cars[i-1].x)*v>5.2);
    for(const a of [-1.16,1.16])for(const b of [-2.52,2.52]){
      const X=x+a*c+b*v,Z=z-a*v+b*c;
      inside(X,Z);
      assert.ok(W.roadGap(X,Z)>.12&&funingPave(X,Z)&&Z<north-.38,[X,Z].join());
    }
  }
  for(const [x,z,i] of [[1142,38.35,709],[1165.5,49,48],[1147,76.64,4]]){
    assert.ok(funingMartCut(x,z,i)&&cut(x,z,roads[i],.1));
    assert.ok(!funingMartCut(x,z,i+1));
  }
  assert.ok(!funingMartCut(1174,51,48)&&!funingMartCut(1143,32.8,709));
});

test('the arcade hatch stays on the northern road edge before the table',()=>{
  const b=new W.Buf(),r=roads[4],lift=W.roadY(r.c);
  funingHatch({...W,buf:()=>b},r,lift);
  assert.equal(b.nv,48*4);
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.slice(i*3,i*3+3);
    const offset=82.6-(x-858.1)/311.7-z;
    assert.ok(offset>4&&offset<4.95&&x>1137.9&&x<1154.1);
    assert.ok(Math.abs(y-ground(x,z)-lift-.013)<.00001);
  }
  for(let i=0;i<b.ni;i+=3){
    const [a,c,d]=Array.from(b.I.subarray(i,i+3),j=>new T.Vector3().fromArray(b.P,j*3));
    assert.ok(c.sub(a).cross(d.sub(a)).y>0);
  }
});

for(const compact of [true,false]){
  const boxes=[],trunks=[],walls=[],solids=[],signs=[],tops=[],mats={},batch={};
  const noop=()=>{},letters=[];
  const pen=new Proxy({createLinearGradient:()=>({addColorStop:noop}),fillText:t=>letters.push(t)},
    {get:(o,k)=>o[k]??noop});
  const items=funingMart({...W,compact,mats,tops,walls,night:[],tx:()=>null,cv:()=>[{},pen],
    box:(...p)=>boxes.push(p),cyl:(...p)=>trunks.push(p),solid:(...p)=>solids.push(p),
    buf:k=>batch[k]??=new W.Buf(),sign:(...p)=>signs.push(p)});

  test('arcade, shop, sign, nine cycads and forecourt meshes, compact='+compact,()=>{
    assert.deepEqual(tops,[funingRoof(ground)]);
    assert.equal(signs.length,1);assert.equal(signs[0].at(-1).draw,primeBoard);
    letters.length=0;
    primeBoard(pen,344,130);
    assert.equal([...new Set(letters)].join('').replaceAll(' ',''),'你我他PrimeMart便利店');
    assert.equal(trunks.filter(([,,,,,h])=>h>.8).length,9);
    assert.ok(batch.martGlass.nv>100&&batch.funingTile.nv>650);
    assert.ok(boxes.length<400);
    const tags=boxes.filter(b=>b[4]===.268&&b[5]===.072);
    assert.deepEqual(tags.map(b=>b[7]),['#21705a','#21705a','#21705a','#396493']);
    for(const [,x,y,z,w,h,d] of boxes){
      assert.ok(Number.isFinite(y)&&w>0&&d>0&&h>0);
      for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])inside(X,Z);
    }
    for(const [,x,,z,r,,,,R=r] of trunks){
      const d=Math.max(r,R);inside(x-d,z-d);inside(x+d,z+d);
    }
    for(const {x,z} of items)inside(x,z);
    for(const b of Object.values(batch)){
      for(let i=0;i<b.nv;i++)inside(b.P[3*i],b.P[3*i+2]);
      for(let i=0;i<b.ni;i+=3){
        const [a,b1,c]=Array.from(b.I.subarray(i,i+3),j=>new T.Vector3().fromArray(b.P,j*3));
        const n=new T.Vector3().fromArray(b.N,4*b.I[i]);
        assert.ok(b1.sub(a).cross(c.sub(a)).dot(n)>0);
      }
    }
  });

  test('both doorways have paired low sills and a clear centre, compact='+compact,()=>{
    const y=frontLevel(ground);
    for(const [a,b] of [[47.149,50.291],[60.107,63.57]]){
      const z=(a+b)/2;
      const front=boxes.filter(([,x,Y,Z,w,h,d])=>x+w/2>east-.21&&x-w/2<east&&
        Y<y+2.3&&Y+h>y+.09&&Z-d/2<b&&Z+d/2>a);
      assert.ok(front.every(([,,,Z,,,d])=>Math.abs(Z-z)-d/2>.75));
      const sills=front.filter(t=>t[7]==='#f2f0e9'&&t[5]===.317);
      assert.equal(sills.length,2);
      const bands=front.filter(t=>t[7]==='#177a9c');
      assert.equal(bands.length,2);
      for(const [,x,Y,Z,w,,d] of sills){
        assert.equal(Y,y);
        assert.ok(bands.some(t=>t[3]===Z&&t[6]===d&&Math.abs(t[1]-x)<w/2));
      }
    }
  });

  test('raised sale card stays between the feet and left of the entry mat, compact='+compact,()=>{
    const X=east+.779,Y=frontLevel(ground),Z=63.338;
    const legs=boxes.filter(b=>b[1]===X&&b[2]===Y&&b[6]===.025);
    assert.equal(legs.length,2);
    const card=boxes.find(b=>b[1]===X&&b[7]==='#b63566');
    assert.ok(card[2]>Y+.15&&card[2]+card[5]<=Y+legs[0][5]);
    const mat=boxes.find(b=>b[7]==='#af2c35');
    assert.ok(legs.every(b=>b[3]-b[6]/2>mat[3]+mat[6]/2));
    const b=batch.plain;
    let ink=0;
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(3*i,3*i+3);
      if(Math.abs(x-X-.081)>.0001)continue;
      assert.ok(Math.abs(z-Z)<.4935&&y>Y+.36&&y<Y+1.44);
      ink++;
    }
    assert.equal(ink,6*6*2*4);
  });

  test('the colonnade and the island lane stay open, compact='+compact,()=>{
    assert.equal(items.filter(t=>t.k===5).length,8);
    const clear=(x,z)=>{
      inside(x,z);assert.ok(funingPave(x,z));
      for(const [a,b,w,d] of solids){
        assert.ok(Math.abs(a-x)>w/2+.74||Math.abs(b-z)>d/2+.74,[x,z,a,b].join());
        assert.ok(W.roadGap(a,b)>.9);
      }
      for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d])>1);
      for(const t of items)assert.ok(Math.hypot(x-t.x,z-t.z)>1.57);
    };
    for(let z=45;z<70;z+=.16)clear(1159.21,z);
    for(let x=1137.32;x<1161;x+=.16)clear(x,68.24);
    for(let i=0;i<=4;i++){
      const x=stepEdge-.08+i*.319;
      assert.ok(Math.abs(ground(x,62)+funingMartLift(x,62,ground)-frontLevel(ground)+i*.143)<.0001);
    }
    assert.equal(funingMartLift(1169.79,60,ground),0);
    assert.equal(funingMartLift(east,35.5,ground),0);
    assert.equal(funingMartLift(east,81.6,ground),0);
  });

  test('north loading apron holds all sixteen tyres above the terrain, compact='+compact,()=>{
    const scene=new T.Scene(),lane=new T.MeshBasicMaterial(),a=cars;
    const b=batch.lane,g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.P.subarray(0,3*b.nv),3));
    g.setIndex(Array.from(b.I.subarray(0,b.ni)));
    scene.add(new T.Mesh(g,lane));
    const m=new Float32Array(16*a.length),tyres=[];
    a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
    poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,{lane},ground);
    for(let i=0;i<a.length;i++){
      const t=new T.Matrix4().fromArray(m,16*i);
      for(const u of [-.82,.82])for(const v of [-1.35,1.35])
        tyres.push(new T.Vector3(u,0,v).applyMatrix4(t));
    }
    const heights=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,{lane},ground);
    for(const [i,{x,y,z}] of tyres.entries()){
      assert.ok(heights[i]>ground(x,z)+.089);
      assert.ok(Math.abs(y-heights[i])<.011,Math.abs(y-heights[i]).toFixed(4));
    }
  });
}
