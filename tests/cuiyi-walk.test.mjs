import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {cuiyiWalk,cuiyiWalkSite,cuiyiWalkCut,cuiyiWalkLift} from '../cuiyi-walk.js';
import {cruiseRoad,mapPlaces,roadIndex,roadLift} from '../navigation.js';
import {routePlanner} from '../routing.js';
import {cuiyiSouthProfile} from '../cuiyi-south.js';
import {courtSigns} from '../cuiyi-signs.js';
import {signSites} from '../street-signs.js';
import {luyiTables} from '../luyi-tables.js';
import {humpField} from '../speed-humps.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),r=W.roads[578],{roadH}=roadIndex(W.roads);

test('the walk retains both ends and all 380 planned trips stay connected without using it',()=>{
  assert.deepEqual([r.c,r.w,r.one],[9,1.8,0]);
  assert.ok(!cruiseRoad(r)&&r.len>229&&r.len<230);
  const p=W.pts(data.roads[578][5]),len=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);
  assert.deepEqual([r.p[0],r.p.at(-1)],p);
  for(const [j,i] of [8,580].entries())assert.ok(W.roads[i].p.some(q=>q.join()===p[j].join()));
  const old=W.roads.with(578,{...r,p,c:7,w:4.6,L:[0,len],len});
  const places=mapPlaces(W.D,W.roads);
  const plans=[old,W.roads].map(q=>routePlanner(q,places,roadIndex(q)));
  assert.equal(places.length,20);
  const detours=[];
  for(const i of places.keys())for(const j of places.keys())if(i!==j){
    const [a,b]=plans.map(plan=>plan(i,j));
    assert.ok(a&&b);
    if(a.segments.some(s=>s.r.i===578)){
      detours.push([i,j]);
      assert.ok(b.length>=a.length&&b.length-a.length<.3);
      assert.ok(b.segments.some(s=>s.r.i===579));
    }else assert.equal(a.length,b.length);
    assert.ok(b.segments.every(s=>s.r!==r));
  }
  assert.deepEqual(detours,[[13,3],[14,3]]);
  const stale={...data,roads:data.roads.with(578,data.roads[579])};
  assert.equal(cuiyiWalkSite(stale),stale);
  assert.equal(cuiyiWalkSite(W.D),W.D);
});

function site(){
  const mesh={},boxes=[],posts=[],signs=[];
  return {...W,mesh,boxes,posts,signs,buf:m=>mesh[m]??=new W.Buf(),
    box:(...a)=>boxes.push(a),cyl:(...a)=>boxes.push(a),solid:(...a)=>posts.push(a),
    sign:(...a)=>signs.push(a)};
}
for(const compact of [true,false])test('pavilion, scooter and planting leave both directions open in '+(compact?'compact':'full'),()=>{
  const s=site(),items=cuiyiWalk(s,compact);
  assert.equal(items.length,1);
  const [bike]=items;
  assert.equal(bike.k,5);
  assert.ok(s.mesh.tile.nv>=128&&s.mesh.white.nv>=300);
  assert.equal(s.posts.filter(([x,z])=>x< -95&&x> -102&&z< -334).length,5);
  for(const m of Object.values(s.mesh))for(let i=0;i<m.nv;i++){
    const [x,y,z]=m.P.subarray(3*i,3*i+3);
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
  for(const [,x,y,z] of s.boxes)assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  const plants=W.D.items.filter(([x,z,k])=>k<3&&x> -1300&&x<1000&&z>=-3450&&z<=-3320);
  const shut=W.kerbCuts([]);
  for(const dir of [-1,1]){
    assert.ok(shut(-124.37,-338.5+dir*.65,W.roads[8],-.05));
    assert.ok(shut(94.4,-339.45+dir*.65,W.roads[580],-.05));
    assert.ok(!cuiyiWalkCut(-135,-338.5,8)&&!cuiyiWalkCut(103.45,-339.45,580));
    let last=.15;
    for(let d=0;d<r.len;d+=.1){
      const [a,b,u,v]=W.at(r,d),x=a-dir*v*.65,z=b+dir*u*.65;
      assert.ok(W.inside(estate,x,z));
      const lift=cuiyiWalkLift(x,z)||roadLift(roadH,x,z,W.roadY);
      assert.ok(lift>.085&&Math.abs(lift-last)<.021,[d,x,z,last,lift].join());
      last=lift;
      for(const [X,Z] of plants)assert.ok((X/10-x)**2+(Z/10-z)**2>1);
      for(const [X,Z,w,h] of s.posts)assert.ok(Math.abs(X-x)>w/2+.54||Math.abs(Z-z)>h/2+.54);
      assert.ok(Math.abs(x-bike.x)>1.26||Math.abs(z-bike.z)>.85);
    }
  }
});

test('east and west traffic posts alternate sides with the photographed signs on 十二街 and 十三街',()=>{
  for(const i of [595,596]){
    const profile=cuiyiSouthProfile(i),road=W.roads[i],s=site();
    assert.ok(profile.fitted(road));
    assert.equal(signSites([road],roadH).length,0);
    assert.equal(signSites([{...road,p:road.p.with(4,[-107,-310])}],roadH).length,2);
    courtSigns(s,profile);
    assert.equal(s.posts.length,2);
    for(const [x,z] of s.posts){
      assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.52);
      assert.ok(Math.sign(z-profile.axis(x))===-Math.sign(x));
    }
    const dir=i===595?1:-1;
    assert.equal(s.signs.length,2);
    const [arrow,limit]=s.signs;
    assert.ok(arrow[2]>limit[2]+.7);
    for(const [,x,,z,a] of s.signs)assert.ok(Math.sign(x)===dir&&Math.sin(a)===dir&&W.inside(estate,x,z));
    const bars=s.boxes.filter(q=>q[7]==='#fffaf1');
    assert.equal(bars.length,1);
    assert.equal(Math.sin(bars[0][8]),-dir);
    const words=[];
    limit[7].draw(new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})}),128,128);
    assert.deepEqual(words,['20']);
  }
});

test('the garden table stays beside the entrance, and the narrow bands stop before the bend on 十二街',()=>{
  const strips=luyiTables(W.roads,[]),lift=humpField(strips);
  const table=strips.find(s=>s.r.i===8&&s.d===377),band=strips.find(s=>s.r.i===595);
  assert.ok(table.table&&table.centred&&Math.abs(table.z-r.p[0][1])<2.7);
  assert.ok(band.diagonal&&!band.table&&band.count===18&&band.d+.175<band.r.L[8]);
  for(const s of [table,band])for(const v of [-s.half+.01,s.half-.01]){
    assert.ok(W.inside(estate,...s.point(0,v)));
    assert.equal(lift(...s.point(0,v)),.05);
    assert.equal(lift(...s.point(0,v+Math.sign(v)*.02)),0);
  }
});
