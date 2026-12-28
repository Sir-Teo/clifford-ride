import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {grid} from '../road-surface.js';
import {seg} from '../navigation.js';
import {fitYue,yueApproach,yuePoint} from '../yue-site.js';
import {ninthVerge} from '../shan-ninth-verge.js';
import {shanGardens} from '../shan-gardens.js';

W.setData(raw);
W.prepRoads();
const sites=W.D.shan.sites,homes=sites.filter(s=>s.row==='w8'||s.row==='w9');
const {ground}=W;
const close=(a,b,d=.00001)=>assert.ok(Math.abs(a-b)<d,[a,b].join());
const limits=[raw.zones[4][3],raw.estate[0]].map(a=>W.pts(a));

test('九街 sheds water to one side without changing a foundation or moving the public kerb',()=>{
  const cross=(g,x)=>(g(x,358.6)-g(x,355.4))/3.2;
  assert.ok(cross(grid,-1230)>.079);
  for(let x=-1236;x<=-1205;x+=.10){
    close(cross(ground,x),.016);
    assert.ok(Math.abs(ground(x+.1,357)-ground(x,357))<=.017);
  }
  for(const s of sites){
    const old=fitYue(s,grid),now=fitYue(s,ground);
    close(old.base,now.base);
    close(old.foundation,now.foundation);
  }
  for(let x=-1197.9;x<-1186;x+=.3)for(let z=344;z<368;z+=.4)
    close(ground(x,z),grid(x,z));
});

test('each of the four level approaches fans into the cross street without a short steep lip',()=>{
  assert.equal(homes.length,4);
  for(const home of homes){
    const s=fitYue(home,ground),{end,width,grade,edge,h}=yueApproach(s,ground);
    for(const u of [-width,-1.06,0,1.06,width]){
      const v=edge(u),fall=(grade(u,v)-h)/(v-end);
      assert.ok(Math.abs(fall)<.17,[home.source,fall].join());
      for(let j=0;j<=40;j++){
        const d=end+(v-end)*j/40;
        assert.ok(h+fall*(d-end)-grade(u,d)+.16>.12);
      }
    }
  }
});

test('parked scooters, rain covers and hedge leave the doorways, mature trees and cycle path clear',()=>{
  const faces=[];
  const items=ninthVerge({ground,lin:W.lin,buf(m,X,Z){return {quad(...q){faces.push({X,Z,q})}}}});
  const bikes=items.filter(t=>t.k===5);
  assert.equal(bikes.length,19);
  const trees=shanGardens(sites,W.roads,W.D.items).filter(t=>t.k<2);
  for(const [i,t] of items.entries()){
    const {x,z,k}=t,r=k===5?1.14:t.s;
    assert.ok(Math.abs(z-357)-r>1.6);
    for(const p of limits)for(const u of [x-r,x+r])for(const v of [z-r,z+r])assert.ok(W.inside(p,u,v));
    for(const s of homes){
      const path=[s.sill,s.reach].map(v=>yuePoint(s,0,v*s.entry));
      assert.ok(seg(x,z,...path)[0]>1.37+r,[x,z,s.source].join());
    }
    if(k===5){
      for(const a of bikes.slice(0,i))assert.ok(Math.hypot(x-a.x,z-a.z)>1.04);
      for(const a of trees)assert.ok(Math.hypot(x-a.x,z-a.z)>1.4);
    }
  }
  let grates=0;
  const covers=new Set();
  for(const {X,Z,q} of faces){
    close(Math.hypot(...q[4]),1,.001);
    for(const [x,y,z] of q.slice(0,4)){
      for(const p of limits)assert.ok(W.inside(p,x,z));
      if(z>360)continue;
      assert.ok(z<355.4&&y-ground(x,z)>.09);
      assert.ok(Math.hypot(X-x,Z-z)<1.09);
      const bike=bikes.findIndex(t=>t.x===X&&t.z===Z);
      assert.ok(bike>=0);
      covers.add(bike);
    }
    if(q[0][2]>360)grates++;
  }
  assert.equal(grates,11);
  assert.equal(covers.size,4);
});

test('all 1280 refined terrain triangles fit inside both boundaries and the light map agrees',()=>{
  const mesh=W.terrainGeometry(W.terr,W.box),p=mesh.attributes.position,idx=mesh.index.array;
  const {star,eighth,ninth,edge,nx,nz,step}=W.terr;
  const cols=nx+Number((nx-1)*step<W.box[1]-W.box[0]);
  const rows=nz+Number((nz-1)*step<W.box[3]-W.box[2]);
  const first=cols*rows+edge.rows.length*2+star.vertices+eighth.vertices,samples=[];
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=first+ninth.vertices)continue;
    const t=Array.from(idx.subarray(i,i+3),k=>[p.getX(k),p.getY(k),p.getZ(k)]);
    for(const [x,,z] of t)for(const poly of limits)assert.ok(W.inside(poly,x,z));
    const [a,b,c]=t[0].map((v,k)=>(v+t[1][k]+t[2][k])/3);
    close(ground(a,c),b);
    samples.push([a,b,c]);
  }
  mesh.dispose();
  assert.equal(samples.length,1280);
  try{
    restoreMap(structuredClone(map));
    for(const [a,b,c] of samples)close(ground(a,c),b);
  }finally{W.setData(raw);W.prepRoads()}
});
