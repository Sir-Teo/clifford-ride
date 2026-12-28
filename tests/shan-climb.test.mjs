import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {grid} from '../road-surface.js';
import {fifthZ} from '../shan-fifth-plan.js';
import {courtLift} from '../shan-court.js';
import {starEntry} from '../shan-star-entry.js';
import {fitYue} from '../yue-site.js';

W.setData(raw);
W.prepRoads();
const {ground,terr,roads,D}=W;
const limits=[raw.estate[0],raw.zones[4][3]].map(W.pts);
const near=(x,y)=>assert.ok(Math.abs(x-y)<.000005,[x,y].join());
function inside(x,z){
  for(const p of limits)assert.ok(W.inside(p,x,z),[x,z].join());
}

test('The western drive loses its steep crossfall before the plaza, without moving the foundations',()=>{
  let before=0,after=0;
  for(let d=304;d<roads[13].len;d+=.05){
    const [x,z,u,v]=W.at(roads[13],d);
    const cross=g=>Math.abs(g(x-v*2.7,z+u*2.7)-g(x+v*2.7,z-u*2.7))/5.4;
    before=Math.max(before,cross(grid));
    after=Math.max(after,cross(ground));
  }
  assert.ok(before>.12&&after<.059);
  for(let z=104.8;z<111;z+=.02){
    const rise=ground(-1313,z+.02)-ground(-1313,z);
    assert.ok(rise>0&&rise/.02<.145);
  }
  for(let x=-1312.9;x< -1294;x+=.05){
    const along=u=>ground(u,fifthZ(u));
    assert.ok(Math.abs(along(x+.05)-along(x))<.16*.05);
    assert.ok(Math.abs(ground(x,fifthZ(x,2.7))-ground(x,fifthZ(x,-2.7)))<.14*5.4);
  }
  for(const home of D.shan.sites){
    const a=fitYue(home,grid),b=fitYue(home,ground);
    near(a.base,b.base);
    near(a.foundation,b.foundation);
  }
});

test('The two new meshes share their edge heights with each other, the plaza and the map',()=>{
  const surface=W.terrainGeometry(terr,W.box),p=surface.attributes.position,idx=surface.index.array;
  const {star,eighth,ninth,third,edge,nx,nz,step}=terr;
  const cols=nx+Number((nx-1)*step<W.box[1]-W.box[0]);
  const rows=nz+Number((nz-1)*step<W.box[3]-W.box[2]);
  const first=cols*rows+edge.rows.length*2+star.vertices+eighth.vertices+ninth.vertices+third.vertices;
  const last=first+star.climb.reduce((s,g)=>s+g.vertices,0),samples=[];
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=last)continue;
    const t=Array.from(idx.subarray(i,i+3),j=>[p.getX(j),p.getY(j),p.getZ(j)]);
    for(const [x,y,z] of t){
      inside(x,z);
      near(y,ground(x,z));
    }
    const [x,y,z]=t[0].map((v,k)=>(v+t[1][k]+t[2][k])/3);
    near(y,ground(x,z));
    samples.push([x,y,z]);
  }
  surface.dispose();
  assert.equal(samples.length,1024);
  for(const z of [44,68,104])for(let x=-1318;x< -1294;x+=.3)
    near(ground(x,z-.000001),ground(x,z+.000001));
  try{
    restoreMap(structuredClone(baked));
    for(const [x,y,z] of samples)near(y,ground(x,z));
  }finally{W.setData(raw);W.prepRoads()}
});

test('Five metal posts, three stones and the lamp leave a clear run up the apron',()=>{
  const walls=[],parts=[],panels=[];
  starEntry({ground,walls,at:(x,z,h)=>[x,ground(x,z)+h,z],box(){},
    mesh:(g,x,y,z)=>{inside(x,z);parts.push(g);g.dispose()},
    quad:(m,p)=>{if(m==='lane')panels.push(p)}});
  assert.equal(parts.filter(g=>g.parameters.height===.915).length,5);
  assert.equal(parts.filter(g=>g.type==='IcosahedronGeometry').length,3);
  assert.equal(walls.length,9);
  for(const [x,,u] of walls)assert.ok(x> -1312.2||u< -1313.8);
  assert.equal(panels.length,80);
  for(const p of panels)for(const [x,y,z] of p){
    inside(x,z);
    near(y-ground(x,z),.158);
  }
  for(let z=105.82;z<111.5;z+=.025)for(const x of [-1313.56,-1313,-1312.44])
    assert.ok(courtLift(x,z,ground)>.15);
});
