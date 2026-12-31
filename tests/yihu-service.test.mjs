import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import world from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {serviceRings,servicePlan,serviceLift,serviceRoofs,serviceClear} from '../yihu-service-plan.js';
import {yihuService,frontage} from '../yihu-service.js';
import {sevenRoof} from '../yihu-east-plan.js';
import {yihuMarks} from '../road-markings.js';
import {speedHumps} from '../speed-humps.js';
import {mapFootprints} from '../ride-charts.js';
import {lowBlocks} from '../yihu-plan.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';

W.setData(world);
W.prepRoads();
const {roads,D,ground}=W,r=roads[19],{roadH}=roadIndex(roads);
const area=[W.pts(D.estate[0]),W.pts(world.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3])];
function check(x,z){
  for(const p of area)assert.ok(W.inside(p,x,z),[x,z].join());
}
test('both additional roofs remain in 祈福新邨 and 倚湖湾 between the existing apartment rows',()=>{
  const existing=[1126,1128].map(i=>W.pts(D.buildings[i][4])).concat(lowBlocks.map(t=>t.p));
  const index=mapFootprints(W).indexOf(serviceRings[0]);
  assert.ok(index>=0);
  assert.deepEqual(mapFootprints(W).slice(index,index+2),serviceRings);
  assert.deepEqual(map.footprints.slice(index,index+2),serviceRings);
  assert.deepEqual(map.D.floorsByRoof.slice(index,index+2),[1,1]);
  for(const {p,name} of serviceRoofs(ground)){
    assert.equal(name,'');
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%4];
      for(let j=0;j<=100;j++){
        const u=x+(X-x)*j/100,v=z+(Z-z)*j/100;
        check(u,v);
        assert.ok(!existing.some(poly=>W.inside(poly,u,v)));
        assert.ok(W.roadGap(u,v)>3.6);
        assert.ok(serviceClear({x:u,z:v,k:0}));
      }
    }
  }
});

test('the occupied parallel bays and the van on grass pavers leave the through lane clear',()=>{
  assert.equal(servicePlan(D),D);
  const changed={...D,yihuService:null};
  assert.equal(servicePlan(changed),changed);
  const cars=D.yihuService.cars;
  assert.equal(cars.length,4);
  const cut=W.kerbCuts(D.bays);
  for(const row of cars){
    const [a,b,,yaw]=row,x=a/10,z=b/10;
    assert.ok(D.items.includes(row)&&D.yihuDrive.paint.has(row));
    assert.equal(serviceLift(x,z),.12);
    assert.ok(!blocksTravelLane(x,z,roadH,yaw/100));
    assert.ok(cut(x,z>920?922.65:917.15,r,.01));
    for(const u of [-.924,.924])for(const v of [-2.265,2.265]){
      const X=x+u*Math.cos(yaw/100)+v*Math.sin(yaw/100),Z=z+v*Math.cos(yaw/100)-u*Math.sin(yaw/100);
      check(X,Z);
      assert.ok(W.roadGap(X,Z)>.1);
      assert.ok(serviceLift(X,Z));
    }
  }
  assert.ok(!D.bays.some(([x,z])=>x>2790&&x<3440&&z===9169));
});

for(const compact of [true,false])test((compact?'compact':'full')+' louvred leaves and planting respect the lane edge',()=>{
  const tops=[],walls=[],cells={},boxes=[],posts=[],lids=[];
  const checkPart=(_,x,y,z)=>{check(x,z);assert.ok(Number.isFinite(y))};
  const env={...W,tops,walls,buf:m=>cells[m]??=new W.Buf(),ball:checkPart,
    cyl:(m,x,y,z,r)=>{
      checkPart(m,x,y,z);
      if(m==='plain'&&z===923.033&&r===.366)lids.push(x);
    },
    box:(m,x,y,z,w,h,d,c)=>{
      assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])check(x+u,z+v);
      boxes.push({x,z,w,c});
    },solid:(x,z)=>{
      assert.ok(W.roadGap(x,z)>.25);
      if(z===922.985)posts.push(x);
    }};
  const items=yihuService(env,compact);
  assert.deepEqual(tops,serviceRoofs(ground));
  // The first cover lies on the van's projected path. Both flanking
  // posts must stay clear of the mirrors while the nose passes them.
  const [X,Z,,S]=D.yihuService.cars.find(row=>row[1]>9200);
  const nose=X/10+(922.985-Z/10)*Math.tan(S/100);
  assert.equal(posts.length,3);
  assert.equal(lids.length,2);
  assert.ok(nose-posts[0]>1.2&&posts[1]-nose>1.2&&Math.abs(lids[0]-nose)<.15);
  for(const [i,x] of lids.entries())assert.ok(x-posts[i]>.44&&posts[i+1]-x>.44);
  assert.equal(walls.length,8);
  const plates=boxes.filter(t=>t.c==='#eba925');
  assert.deepEqual([plates.filter(t=>t.z<920).length,plates.filter(t=>t.z>920).length],[9,6]);
  assert.equal(items.filter(t=>t.k===5).length,1);
  assert.equal(items.filter(t=>t.k===0).length,6);
  for(const {x,z} of items){
    check(x,z);
    assert.ok(W.roadGap(x,z)>.51&&!serviceRings.some(p=>W.inside(p,x,z)));
  }
  assert.ok(cells.metal.nv>2100);
  // The two grilles interrupt the stone courses. No buff facing
  // should show through the dark gaps between their inclined slats.
  const {P,N,nv}=cells.plain,base=tops[0].lo+.72;
  const panel=boxes.filter(t=>t.c==='#958d7e');
  assert.equal(panel.length,4);
  const rows=new Map();
  let faces=0;
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=P.subarray(i*3,i*3+3),[X,Y]=P.subarray(i*3+6,i*3+8);
    if(Math.abs(z-912.9125)>.0001)continue;
    assert.ok(x<X&&y<Y&&N[i*4+2]===127);
    assert.ok(panel.some(t=>x>=t.x-t.w/2&&X<=t.x+t.w/2));
    for(const centre of [327.42,330.39]){
      assert.ok(Y<=base+1.869||y>=base+3.086||X<=centre-.5||x>=centre+.5);
    }
    if(X<328.41&&Y<=base+1.869)rows.set(y,(rows.get(y)||0)+1);
    faces++;
  }
  assert.equal(faces,94);
  assert.deepEqual([...rows.values()],[4,5,4,5,4,5]);
  for(const b of Object.values(cells)){
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  }
});

test('the centre dashes skip the rubber strip and the yellow edge stops at the van access',()=>{
  const strip=speedHumps(roads,roadH,[]).find(t=>t.r===r&&t.d===673.5);
  assert.equal(strip.count,8);
  assert.ok(!speedHumps(roads,roadH,[[strip.x,strip.z,3]]).some(t=>t.r===r&&t.d===strip.d));
  const batch=new W.Buf(),cols=[[-2.75],[0],[2.75]],stations=[],cells={};
  for(let d=630;d<=717;d+=3){
    const [x,z]=W.at(r,d);
    stations.push(d);
    for(const [v] of cols)batch.v(x,ground(x,z-v),z-v,0,1,0,0,0,1,1,1);
  }
  yihuMarks({batch,first:0,stations,cols},{buf:m=>cells[m]??=new W.Buf(),lin:W.lin});
  for(const [m,b] of Object.entries(cells)){
    assert.ok(b.nv>90);
    for(let j=0;j<b.ni;j+=3){
      const X=Array.from(b.I.slice(j,j+3),i=>b.P[i*3]);
      if(m==='paint')assert.ok(Math.max(...X)<strip.x-.45||Math.min(...X)>strip.x+.45);
      else assert.ok(Math.min(...X)>341.67||Math.max(...X)<335.05);
    }
  }
});

test('the stone panel between 7 and 8 leaves both grille recesses clear',()=>{
  const roof=sevenRoof(ground),base=roof.lo+1.72,z=roof.p[1][1];
  for(const compact of [true,false]){
    const openings=[];
    let count=0,tris=0;
    frontage({...W,tops:[],walls:[],box(m,x,y,Z,w,h,d,c){
      tris+=12;
      if(m==='metal'&&c==='#282621'&&w===.964)openings.push([x,Z+d/2]);
      if(m==='plain'&&x>439&&x<446&&y<base+3.12&&y+h>base+1.97)
        assert.ok(Z+d/2<z-.108);
    },buf:m=>({quad(a,b,c,d,n){
      tris+=2;
      if(m!=='plain')return;
      const [x,y,Z]=a,[X,Y]=c;
      assert.ok(x<X&&y<Y&&n[2]===1&&Z>z-.092);
      for(const u of [440.178,444.961])
        assert.ok(X<=u-.538||x>=u+.538||Y<=base+1.97||y>=base+3.119);
      count++;
    }})},roof,false,compact,true);
    assert.deepEqual(openings.map(([x])=>x),[440.178,444.961]);
    for(const [,Z] of openings)assert.ok(Math.abs(Z-z+.092)<1e-7);
    assert.equal(count,193);
    assert.ok(tris<=(compact?3926:4038));
  }
});
