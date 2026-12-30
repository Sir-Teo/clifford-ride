import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {haiqingBlocked} from '../haiqing-site.js';
import {haiqingWestParking} from '../haiqing-west-parking.js';
import {westLids,westInlets} from '../haiqing-plates.js';
import {haiqingWestDrive} from '../haiqing-west-drive.js';
import {roadIndex,blocksTravelLane,segmentDistance} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {carLow} from '../models.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {luyiTables} from '../luyi-tables.js';
import {humpField} from '../speed-humps.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),ring=W.pts(data.estate[0]);
const {roadH,nearRoad}=roadIndex(roads),bays=[...D.haiqingWestBays];
const active=([x,z,k,s])=>!haiqingBlocked({x:x/10,z:z/10,k,s:s/100});
const cars=D.items.filter(t=>t[2]===4&&bays.some(([X,Z])=>t[0]===X&&t[1]===Z));

test('west parking only replaces the original 海晴居 rows and leaves 469 intact',()=>{
  const source={...data,haiqing:D.haiqing,haiqingBays:D.haiqingBays},graded=new Set();
  const fitted=haiqingWestParking(source,graded);
  assert.equal(haiqingWestParking(fitted,graded),fitted);
  assert.deepEqual(graded,fitted.haiqingWestBays);
  assert.equal(graded.size,95);
  assert.deepEqual([...graded].filter(([x,z])=>(x> -8063||z<1366||z>1484)&&z!==1818&&z!==1930&&(z<2254||z>2370)),
    bays.filter(t=>!D.bendCourt.bays.has(t)&&!D.orchard.bays.has(t)&&!D.twin.bays.has(t)));
  assert.equal(fitted.items.length,source.items.length+23);
  assert.equal(fitted.bays.length,source.bays.length+45);
  assert.equal(fitted.haiqingWestPavers.size,38);
  assert.equal(cars.length,74);
  assert.equal(bays.length,74);
  assert.equal(fitted.roads[469],source.roads[469]);
  assert.ok([...D.haiqingBays].every(b=>D.bays.includes(b)&&!D.haiqingWestBays.has(b)));
  let shrubs=0,moved=0;
  for(const [i,old] of source.items.entries()){
    const t=fitted.items[i];
    if(old===t)continue;
    for(const [x,z] of [old,t])assert.ok(W.inside(ring,x/10,z/10));
    assert.equal(t[2],old[2]);
    if(t[2]===4){moved++;continue}
    assert.equal(t[2],2);
    assert.ok(active(t)&&active(old));
    assert.equal(t[3],old[3]);
    assert.ok(W.roadGap(t[0]/10,t[1]/10)>t[3]/100+.18);
    shrubs++;
  }
  assert.equal(moved,72);
  assert.ok(shrubs>100);
  for(const changed of [{...source,roads:data.roads.with(478,data.roads[471])},
    {...source,items:data.items.filter(t=>t[0]!==-8987||t[1]!==1059)}]){
    const fresh=new Set();
    assert.equal(haiqingWestParking(changed,fresh),changed);
    assert.equal(fresh.size,0);
  }
});

test('the 74 remaining stalls clear the carriageways, trees, eighteen entrances and western approaches',()=>{
  const blocked=obstructedParking(D.items),cut=W.kerbCuts(bays),counts={};
  const plants=D.items.filter(t=>t[2]<4&&t[0]>=-9200&&t[0]<=-7210&&t[1]>900&&t[1]<=3070&&active(t));
  const sites=D.haiqing.sites.filter(s=>[470,471,472].includes(s.lane.i));
  assert.equal(sites.length,18);
  for(const bay of bays){
    const [X,Z,A]=bay;
    const car=cars.find(t=>t[0]===X&&t[1]===Z);
    const x=X/10,z=Z/10,a=car[3]/100;
    assert.ok(active(car)&&Math.abs(Math.cos(a-A/100))>.999,[X,Z].join());
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,a));
    const {r,x:u,z:v,d}=nearRoad(x,z,r=>r.c<8);
    counts[r.i]=(counts[r.i]||0)+1;
    if(r.i!==457){
      for(const [p,q] of r.p)if(p< -880)assert.ok(Math.hypot(x-p,z-q)>=16);
    }
    const c=(x-u)/d,s=(z-v)/d;
    const half=D.bendCourt.narrow.has(bay)||D.orchard.narrow.has(bay)||D.twin.narrow.has(bay)?1.398:1.75;
    for(const offset of [.15-half,0,half-.15]){
      assert.ok(cut(u+c*r.w/2-offset*s,v+s*r.w/2+offset*c,r,0),[X,Z,offset].join());
    }
    for(const [u,v,k,s] of plants){
      const dx=Math.max(0,Math.abs(X-u)-(A?29:half*10)),dz=Math.max(0,Math.abs(Z-v)-(A?half*10:29));
      assert.ok(Math.hypot(dx,dz)>(k===2?s/10:2.7),[X,Z,u,v,k,s].join());
    }
    for(const [L,B,yaw,gap] of [[2.6,1.2,a,.18],[2.9,half,A/100,-.12]]){
      const s=Math.sin(yaw),c=Math.cos(yaw);
      for(const u of [-L,L])for(const v of [-B,B]){
        const p=x+s*u+c*v,q=z+c*u-s*v;
        assert.ok(W.inside(ring,p,q)&&W.roadGap(p,q)>gap);
        for(const site of sites){
          const dx=p-site.x,dz=q-site.z,b=Math.abs(dx*site.fz-dz*site.fx),l=dx*site.fx+dz*site.fz;
          assert.ok(b>1.5||l<0||l>site.reach+.2);
        }
      }
    }
  }
  assert.deepEqual(counts,{457:51,478:23});
});

for(const compact of [true,false])test('all west tyre contacts and cord endpoints in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene(),walls=[];
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...[457,469,470,471,472,478].map(i=>roads[i]));
  try{W.makeRoads(bays,compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=cars.map(([X,Z,,A])=>({x:X/10,z:Z/10,s:A/100}));
  const m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,16*i));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,ground);
  const tyres=[];
  for(let i=0;i<a.length;i++){
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  const errors=tyres.map((p,i)=>Math.abs(p.y-H[i]));
  assert.ok(Math.max(...errors)<.004,Math.max(...errors));
  const noop=()=>{};
  haiqingWestDrive({roads,ground,walls,box:noop,cyl:noop,V:noop,beam:noop},compact);
  assert.equal(walls.length,13);
  for(const [x,z,u,v] of walls){
    assert.ok(W.inside(ring,x,z)&&W.inside(ring,u,v));
    for(const [a,b] of [[x,z],[u,v]]){
      for(const id of [469,470,471,472]){
        const {p,w}=roads[id];
        p.slice(1).forEach((t,i)=>assert.ok(segmentDistance(a,b,p[i],t)>w/2+1.5));
      }
    }
    const p=[x,z],q=[u,v];
    for(let d=74;d<188;d+=.25){
      const [a,b,s,c]=W.at(roads[457],d);
      for(const off of [-.69,.69])assert.ok(segmentDistance(a-off*c,b+off*s,p,q)>.6);
    }
  }
});

test('photographed striped ridges clear junctions and lift both sides of each drive',()=>{
  const tables=luyiTables(roads,[]).filter(t=>t.r.i===457||t.r.i===599);
  assert.deepEqual(tables.map(t=>[t.r.i,t.d,t.table]),[[457,79.5,true],[457,205.5,true],[599,85.5,false],[599,173.11,false]]);
  const lift=humpField(tables);
  for(const t of tables)for(const lateral of [-.69,.69]){
    for(const d of [-1.2,0,1.2]){
      const p=t.point(d,lateral);
      assert.ok(W.inside(ring,...p));
      assert.equal(nearRoad(...p).r,t.r);
      assert.ok(Math.abs(lift(...p)-(d?0:.05))<.00001);
    }
  }
});

test('the northern castings flank the crest and the tight west drive spaces face out',()=>{
  const drains=[...westLids,...westInlets].filter(([d])=>d<100);
  assert.equal(drains.length,8);
  for(const [d,t] of drains){
    assert.ok(Math.abs(d-79.5)>1.48);
    const [x,z,tx,tz]=W.at(roads[457],d);
    assert.ok(W.inside(ring,x-tz*t,z+tx*t)&&Math.abs(t)<3.53);
  }
  for(const [x,z] of [[-7970,1708],[-7837,1765],[-7834,2229]]){
    const a=D.items.find(([X,Z,k])=>X===x&&Z===z&&k===4)[3];
    assert.ok((x< -7900?1:-1)*Math.sin(a/100)>.99);
  }
});
