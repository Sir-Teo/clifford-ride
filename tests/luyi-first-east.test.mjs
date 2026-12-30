import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {parkedModel} from '../parking-pose.js';
import {firstGardenPlant} from '../luyi-one.js';
import {firstPlant} from '../luyi-streets.js';
import {horizonPalm} from '../street-trees.js';
import {signSites} from '../street-signs.js';
import {firstBend,firstLawn,southPlate,eastPlate} from '../luyi-first-east.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{nearRoad,roadH}=roadIndex(roads);
const estate=W.pts(D.estate[0]),district=W.pts(D.zones.find(t=>t[0]==='祈福新邨绿怡居')[3]);
const signs=[],posts=[],mesh=new W.Buf();
let touched=0;
const onSite=(x,z)=>{
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
};
function box(m,x,y,z,w,h,d,c,a=0){
  assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
    const X=x+Math.cos(a)*u+Math.sin(a)*v,Z=z-Math.sin(a)*u+Math.cos(a)*v;
    onSite(X,Z);
    assert.ok(nearRoad(X,Z).e>1.8,[X,Z,m].join());
  }
  touched++;
}
firstLawn({...W,buf:()=>mesh,box,cyl:(m,x,y,z,r,h,c)=>box(m,x,y,z,2*r,h,2*r,c),
  solid:(...p)=>posts.push(p),sign:(text,x,y,z,a,w,h,meta)=>{
    box('face',x,y,z,w,h,.05,null,a);
    signs.push({x,z,a,w,h,...meta});
  }});

const local=D.items.filter(([x,z,k])=>x>=935&&x<=1076&&z>200&&z<=820&&k<=4)
  .map(([X,Z,k,s])=>{
    const t=firstPlant({x:X/10,z:Z/10,k,s:s/100});
    firstGardenPlant(t,!!D.luyiEastCars);
    return t;
  });

test('the two enamel street names and speed signs face their own approaches inside the lawn',()=>{
  assert.ok(firstBend(roads)&&!firstBend(roads.with(580,roads[585])));
  firstLawn({roads:roads.with(585,roads[588])});
  assert.equal(posts.length,6);
  assert.equal(signs.length,4);
  assert.ok(touched>45&&mesh.nv>=44);
  const words=[],g=new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  for(const s of signs)s.draw(g,240,160);
  assert.deepEqual(words,['绿怡东路','MEADOWS EAST','绿怡南路','MEADOWS SOUTH','20','20']);
  const sites=signSites(roads,roadH);
  for(const [i,name] of ['绿怡东路','绿怡南路'].entries()){
    const [x,z]=i?southPlate:eastPlate;
    assert.ok(sites.some(s=>s.name===name&&s.x===x&&s.z===z&&s.meadows&&s.angle===signs[i].a));
  }
  assert.ok(Math.sin(signs[0].a)>.95&&Math.cos(signs[1].a)>.95);
  assert.ok(Math.cos(signs[2].a)<-.95&&Math.sin(signs[3].a)>.95);
  assert.ok(!sites.some(s=>s.name==='绿怡东路'&&!s.meadows&&s.z>0));
  for(const [x,z] of posts)for(const [X,Z] of posts)
    if(X!==x||Z!==z)assert.ok(Math.hypot(x-X,z-Z)>1.25);
});

test('seven fans, three broad crowns and the low beds leave the pavement, lantern and doors clear',()=>{
  const plants=local.filter(t=>t.k<=2);
  assert.deepEqual([0,1,2].map(i=>plants.filter(t=>t.k===i).length),[3,7,27]);
  const outlines=[492,496,500,504].map(i=>W.pts(D.buildings[i][4]));
  for(const t of plants){
    onSite(t.x,t.z);
    assert.ok(nearRoad(t.x,t.z).e>1.9);
    assert.ok(outlines.every(p=>!W.inside(p,t.x,t.z)));
    if(t.k===1)assert.ok(horizonPalm(t)&&t.s*t.crownPose.stretch>1.29);
    if(t.k===2)assert.ok(t.bendShrub);
    for(const [x,z] of posts)assert.ok(Math.hypot(x-t.x,z-t.z)>.84);
    for(const u of plants)if(t!==u)assert.ok(Math.hypot(u.x-t.x,u.z-t.z)>.79,[u.x,u.z,t.x,t.z].join());
  }
  const lamp=local.find(t=>t.k===3&&t.x===107.6&&t.z===79.3);
  assert.ok(lamp&&nearRoad(lamp.x,lamp.z).e>.68);
  assert.ok(nearRoad(lamp.x+1.5*Math.cos(lamp.s),lamp.z-1.5*Math.sin(lamp.s)).e<0);
  onSite(lamp.x,lamp.z);
  for(const [x,z] of posts)assert.ok(Math.hypot(lamp.x-x,lamp.z-z)>1.75);
});

test('black and silver saloons keep the fitted positions and both original parking clearances',()=>{
  const cars=local.filter(t=>t.k===4);
  assert.deepEqual(cars.map(({x,z,s})=>[x,z,s]),[[107.2,68.8,.23],[105.8,62.7,.23]]);
  assert.ok(cars[0].c[0]<.021&&cars[1].c[0]>.45);
  for(const car of cars){
    assert.equal(car.samplePaint,1);
    assert.equal(parkedModel(car,6),0);
    for(const u of [-1.01,1.01])for(const v of [-2.52,2.52]){
      const X=car.x+u*Math.cos(car.s)+v*Math.sin(car.s),Z=car.z+v*Math.cos(car.s)-u*Math.sin(car.s);
      onSite(X,Z);
      assert.ok(nearRoad(X,Z).e<0);
      for(const [x,z] of posts)assert.ok(Math.hypot(X-x,Z-z)>4);
    }
  }
});

test('the east blind on 496 spans the wall cap to the eave within the former nine-post budget',()=>{
  const y=W.ground(94.91,78.9),screen=new W.Buf(),frames=[];
  firstLawn({...W,buf:(m,x)=>x===94.93?screen:new W.Buf(),cyl(){},solid(){},
    box:(m,x,h,z,w,d)=>{if(x===94.946)frames.push([z,h,h+d]);}});
  assert.equal(frames.length,3);
  assert.ok(frames.every(([z,b,t])=>b<=y+1.346&&t>=y+2.944&&z>=74.08&&z<=78.688));
  assert.ok(screen.ni/3+frames.length*12<=9*12);
  const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001);
  let end=74.08;
  for(let i=0;i<screen.nv;i+=4){
    const k=i*3;
    near(screen.P[k+2],end);
    end=screen.P[k+8];
    for(let j=i;j<i+4;j++){
      near(screen.P[3*j],94.93);
      near(screen.P[3*j+1],y+(j===i||j===i+3?1.31:2.97));
      assert.equal(screen.N[4*j],127);
      onSite(screen.P[3*j],screen.P[3*j+2]);
    }
    assert.ok(screen.C[i*4]>screen.C[(i+1)*4]);
  }
  near(end,78.688);
});

test('four flush castings follow the hydrant around to East Road before the zebra',()=>{
  const lids=new W.Buf();
  firstLawn({...W,buf:m=>m==='laneIron'?lids:new W.Buf(),box(){},solid(){},cyl(){}});
  assert.equal(lids.ni,24);
  assert.equal(lids.nv,16);
  const centers=[];
  for(let i=0;i<16;i+=4){
    const x=lids.P[i*3]+.43,z=lids.P[i*3+2]+.43;
    centers.push([x,z]);
    for(let j=i;j<i+4;j++){
      const [X,Y,Z]=lids.P.subarray(3*j,3*j+3);
      assert.ok(W.inside(estate,X,Z));
      assert.ok(Math.abs(Math.abs(X-x)-.43)<1e-4&&Math.abs(Math.abs(Z-z)-.43)<1e-4);
      assert.ok([4,580].some(k=>{
        const r=roads[k],[a,b]=r.p,[c,d]=k===4?b:a;
        const dist=Math.abs((X-c)*(a[1]-b[1])-(Z-d)*(a[0]-b[0]))/r.L[1];
        return dist<r.w/2&&Math.abs(Y-W.ground(X,Z)-W.roadY(r.c)-.012)<1e-4;
      }));
    }
  }
  assert.ok(centers[0][0]>105&&centers.at(-1)[0]<112&&centers.at(-1)[1]>83);
  for(let i=1;i<4;i++)assert.ok(centers[i][0]>centers[i-1][0]+.86&&centers[i][1]<centers[i-1][1]);
});
