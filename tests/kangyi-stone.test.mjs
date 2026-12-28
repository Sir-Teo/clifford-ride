import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kornvillePlan,kornvilleGarden,kornvillePalms} from '../kangyi-stone.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{car,bay}=D.kornvilleEntry;
const {roadH,nearRoad}=roadIndex(roads),estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(x>=-572&&x<=-495&&z>=484&&z<=535&&W.inside(estate,x,z),[x,z].join());

test('the name stone, palm crowns, gate cabin, barrier arms and fences stay inside the villa entrance',()=>{
  assert.equal(data.zones[2][0],'祈福新邨康怡雅园');
  for(const x of [-572,-495])for(const z of [484,535]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>363);
  }
  const faces=[],walls=[],batches={};
  const corners=(x,z,w,d,t=0)=>{
    const c=Math.cos(t),s=Math.sin(t);
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])inside(x+c*a+s*b,z-s*a+c*b);
  };
  kornvilleGarden({...W,buf:k=>batches[k]??=new W.Buf(),
    solid:(...p)=>walls.push(p),sign:(_,x,y,z,t,w,h,opt)=>{
      corners(x,z,w,0,t);
      const letters=[];
      opt.draw({fillText:l=>letters.push(l)},200,96);
      faces.push([t,letters.filter((_,i)=>i%2).join('')]);
    },V:(...v)=>v,beam:(_,a,b)=>{for(const [x,,z] of [a,b])corners(x,z,.14,.14);},
    box:(k,x,y,z,w,h,d,c,t=0)=>corners(x,z,w,d,t),
    cyl:(k,x,y,z,r)=>corners(x,z,2*r,2*r)});
  for(const b of Object.values(batches))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
  assert.deepEqual(faces,[[Math.PI/2,'康怡雅园KORNVILLE']]);
  assert.equal(walls.filter(([x,z,w])=>w===.322).length,8);
  assert.equal(walls.filter(([x,z,w])=>w===.42).length,2);
  assert.equal(walls.filter(([x,z,w])=>w===4.41).length,1);
  for(const [x,z,w,d,t=0] of walls){
    const c=Math.cos(t),s=Math.sin(t);
    for(let i=-8;i<=8;i++)for(const v of [-d/2,d/2]){
      const a=x+c*w*i/16+s*v,b=z-s*w*i/16+c*v;
      inside(a,b);
      const r=nearRoad(a,b);
      // Only the small weighted marker feet sit in the gutter.
      assert.ok(r.d>(w===.322?2.04:r.r.w/2),[x,z,i,r.d].join());
    }
  }
  const palms=kornvillePalms();
  assert.equal(palms.length,13);
  for(const {x,z,k,c,s,azimuth,stretch} of palms){
    corners(x,z,s*7,s*7);
    assert.ok(nearRoad(x,z).e>.5&&k===1);
    assert.ok(c&&Number.isFinite(azimuth+stretch));
  }
});

test('one parallel car and a matching pad replace a contiguous run of 19 angled pairs',()=>{
  const site=([x,z])=>x>=-5670&&x< -5000&&z>4950&&z<5210;
  const old=data.items.flatMap((t,i)=>site(t)&&t[2]===4?[i]:[]);
  assert.equal(old.length,19);
  assert.equal(old.at(-1)-old[0],18);
  assert.equal(data.bays.filter(site).length,19);
  assert.deepEqual(D.bays.filter(site),[bay]);
  assert.deepEqual(D.items.filter(t=>site(t)&&t[2]===4),[car]);
  assert.equal(D.qiBays.paint.get(car).samplePaint,19);
  assert.ok(!obstructedParking(D.items)(car[0],car[1]));
  assert.ok(!blocksTravelLane(car[0]/10,car[1]/10,roadH,car[3]/100));
  for(const u of [-2.9,2.9])for(const v of [-1.75,1.75]){
    inside(bay[0]/10+u,bay[1]/10+v);
    assert.ok(nearRoad(bay[0]/10+u,bay[1]/10+v).d>2.15);
  }
  assert.equal(kornvillePlan(D,new Set()),D);
  const stale={...D,kornvilleEntry:null,roads:D.roads.with(476,D.roads[477])};
  assert.equal(kornvillePlan(stale,new Set()),stale);
});

test('the yellow teeth on the eastbound return clear the bend and actuate both wheel tracks',()=>{
  const cross=[];
  for(const [r,ds] of zebraCrossings(roads))for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
  const all=speedHumps(roads,roadH,cross),lift=humpField(all);
  const row=all.filter(t=>t.r.i===477);
  assert.equal(row.length,1);
  const [t]=row;
  assert.ok(t.table&&t.centred&&t.count===7&&Math.abs(t.x+511.52)<.01);
  for(const v of [-2,-.69,0,.69,2]){
    assert.equal(lift(...t.point(0,v)),.05);
    for(const u of [-1.5,1.5])assert.equal(lift(...t.point(u,v)),0);
  }
  assert.ok(!speedHumps(roads,roadH,[[t.x,t.z,2.75]]).some(t=>t.r.i===477));
  assert.ok(!all.some(t=>t.r.i===476));
});

for(const compact of [true,false])test('all four tyre contacts sit on the single graded pad in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const u of [-1.63,1.63])for(const v of [-.89,.89]){
    X.push(car[0]/10+u);Z.push(car[1]/10+v);
  }
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([bay],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,h] of Y.entries())assert.ok(Math.abs(h-W.ground(X[i],Z[i])-.115)<.01);
});
