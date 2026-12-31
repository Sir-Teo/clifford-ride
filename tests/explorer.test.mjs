import assert from 'node:assert/strict';
import test from 'node:test';
import {catalogue,districtNames,streetName} from '../explore-places.js';
import {parsePosition,ridePoint,transformView,viewHash} from '../explore-position.js';
import {restoreMap} from '../map-snapshot.js';
import {compactMode} from '../graphics.js';
import {rideable} from '../navigation.js';
import {rideStart} from '../ride-starts.js';
import data from '../data/map.json' with {type:'json'};

const world=restoreMap(data),{box,roads}=world;
const places=catalogue(world,data.pins);
test('free map has searchable districts, real streets and numbered buildings',()=>{
  for(const query of ['千色园','qianse garden','Tortoise']){
    const p=places.search(query)[0];
    assert.equal(p.start,'#parkride');
    assert.equal(rideStart(p.start).z,-525.7);
  }
  for(const query of ['绿怡花园十八街','绿怡花园18街','luyi 18','Lüyi 18th Street']){
    const p=places.search(query)[0];
    assert.equal(p.start,'#ride18');
  }
  assert.equal(streetName('湖景二十三街'),'Hujing 23rd Street');
  assert.equal(streetName('未知路'),'未知路');
  const no2=places.search('no. 2')[0];
  assert.equal(no2.entrance.n,'绿怡花园十八街');
  assert.equal(no2.floors,3);
  assert(data.footprints[no2.id].length>=4);
  assert.ok(ridePoint(roads,no2.x,no2.z,no2.entrance).z<-519);
  const building=places.search('五街12栋').find(p=>p.type==='building');
  assert.ok(building.floors>0);
  assert.ok(districtNames(data.D.zones)(building.x,building.z));
});
test('all selectable positions lead to a finite start inside the game',()=>{
  for(const p of places.all){
    const start=rideStart(p.start)||ridePoint(roads,p.x,p.z,p.entrance||p.r);
    const {x,z,h,r}=start;
    if(r)assert.ok(rideable(r));
    assert.ok(parsePosition(viewHash('bike',x,z,h),box),p.zh);
  }
});
test('ride starts honor road direction and keep away from the endpoints',()=>{
  const r={p:[[0,0],[0,100]],c:7,w:5,L:[0,100],len:100,one:1};
  const far={...r,p:[[0,0],[0,10]],len:10};
  const highway={...r,c:1};
  assert.equal(ridePoint([far,highway],5,3),null);
  const start=ridePoint([r],0,99);
  assert.deepEqual([start.x,start.z,start.h],[-1,96,Math.PI]);
  const reverse=ridePoint([{...r,one:0}],0,99);
  assert.deepEqual([reverse.x,reverse.z],[1,96]);
});
test('pinch and pointer zoom preserve the world point even at the scale limit',()=>{
  const view={x:6,z:55,s:.42},a=[44,62],b=[47,72];
  for(const factor of [.001,1,2,150]){
    const next=transformView(view,a,b,factor,.16,box);
    assert.ok(next.s>=.16&&next.s<=14);
    assert.ok(Math.abs(next.x+b[0]/next.s-view.x-a[0]/view.s)<1e-8);
    assert.ok(Math.abs(next.z+b[1]/next.s-view.z-a[1]/view.s)<1e-8);
  }
  assert.equal(transformView(view,[0,0],[5000,0],1,.16,box).x,box[0]);
});
test('map links stay bounded and graphics stay compact on desktop-mode iPad',()=>{
  for(const hash of ['#bike/NaN/7/0','#air//0/0','#explore/4/0/Infinity','#bike/44444/0/0','#air/1/2/3/4'])
    assert.equal(parsePosition(hash,box),null);
  assert.equal(parsePosition('#explore/1/2/90',box).s,14);
  assert.equal(parsePosition('#air/1/2/0',box).d,60);
  for(const agent of ['iPhone','iPad','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'])
    assert.ok(compactMode({agent,requested:'full',touches:5,hdr:true,maxTexture:16384}));
});

test('driving links share the world bounds and preserve the pickup direction',()=>{
  const at=parsePosition(viewHash('drive',-1115,648.4,Math.PI),box);
  assert.deepEqual(at,{x:-1115,z:648.4,h:3.14159,drive:true});
  for(const hash of ['#drive','#drive///','#drive/40000/0/2','#drive/0/0/NaN','#drive/1/2/3/4'])
    assert.equal(parsePosition(hash,box),null);
});

test('local street searches and highlights preserve the continuous villa roads',()=>{
  const parts=places.labelRoads.filter(r=>r.source);
  assert.equal(parts.filter(r=>r.n.startsWith('福祥')).length,14);
  assert.equal(parts.filter(r=>r.n.startsWith('福临')).length,11);
  for(const r of parts){
    assert.equal(roads[r.i],r.source);
    assert.equal(r.L[0],0);
    assert.equal(r.L.at(-1),r.len);
    assert.equal(r.L.length,r.p.length);
    assert.ok(places.search(r.n).some(p=>p.r===r));
  }
  for(const [prefix,x,zone] of [['福华',508.45,'C区'],['福临',729.65,'B区'],['福祥',988.7,'A区']]){
    const name=prefix+'十一街',p=places.search(name)[0];
    assert.equal(p,places.search(streetName(name))[0]);
    assert.ok(Math.abs(p.x-x)<.001);
    assert.equal(places.district(p.x,p.z),zone);
    assert.equal(p.r.source,roads[261]);
  }
  assert.equal(roads[261].n,'福华十一街');
  assert.equal(roads[261].p.length,4);
});

test('Cuihu aliases and separate numbered streets preserve both entrances',()=>{
  for(const [key,i] of [['翠湖居二十六街',678],['翠湖居二十六路',678],['翠湖25路东',677],
    ['Cuihu 25th Road East',677],['Cuihu 25 West',651],['翠湖二十五路西',651],
    ['C区福华二十街',684],['Zone D Fuhua 21st Street',706]]){
    const p=places.search(key)[0];
    assert.equal(p.r,roads[i],key);
    assert.equal(ridePoint(roads,p.x,p.z,p.r).r,p.r);
  }
  assert.deepEqual(places.search('翠湖居二十五街').map(p=>p.r.i),[677,651]);
  for(const [n,x,z] of [[17,863.69,-.71],[18,863.76,40.34],[19,880.43,94.97]]){
    const p=places.search('D区第'+n+'街')[0];
    assert.equal(places.search('Zone D '+n+'th Street')[0],p);
    assert.ok(Math.abs(Math.atan2(x-p.x,p.z-z)-p.look.h)<.02);
  }
  assert.equal(roads[4].n,'绿怡南路');
});
