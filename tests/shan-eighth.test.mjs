import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {fitYue} from '../yue-site.js';
import {grid} from '../road-surface.js';
import {square,centre,half} from '../shan-eighth-plan.js';
import {eighthPanel} from '../shan-eighth.js';
import {shanLift} from '../shan-gardens.js';

W.setData(raw);
W.prepRoads();
const sites=W.D.shan.sites;
const [x,z,X,Z]=square;
const close=(a,b,d=.00001)=>assert.ok(Math.abs(a-b)<d,[a,b].join());
const limits=[raw.zones[4][3],raw.estate[0]].map(a=>W.pts(a));

test('the 八街 terrace falls 20 cm without moving any of the 44 apartment bases',()=>{
  const span=h=>h(x,Z)-h(X,z);
  assert.ok(span(grid)>1.35);
  close(span(W.ground),.2016);
  for(const s of sites){
    const old=fitYue(s,grid),current=fitYue(s,W.ground);
    close(old.base,current.base);
    close(old.foundation,current.foundation);
  }
  const south=sites.find(t=>t.source===5458);
  close(south.z-south.reach,Z);
  for(let u=x;u<X;u+=.2)for(let v=z;v<Z;v+=.2){
    const h=W.ground(u,v);
    assert.ok(Math.hypot(W.ground(u+.01,v)-h,W.ground(u,v+.01)-h)<.00018);
    close(shanLift(u,v,sites,W.ground),.16);
  }
});

test('the tiled circle and corner stone fill the 9.6 m square exactly once',()=>{
  const area=([x,,z],[a,,b],[c,,d])=>Math.abs((a-x)*(d-z)-(b-z)*(c-x))*.5;
  const colours=new Set();
  let total=0;
  eighthPanel({at:(x,z)=>[x,W.ground(x,z)+.16,z],quad(m,p,c){
    if(m!=='pave')return;
    colours.add(c);
    for(const [x,y,z] of p){
      assert.ok(Math.max(Math.abs(x-centre[0]),Math.abs(z-centre[1]))<=half+1e-6);
      close(y,W.ground(x,z)+shanLift(x,z,sites,W.ground));
    }
    total+=area(...p)+area(p[0],p[2],p[3]);
  }});
  assert.ok(colours.size>=10);
  close(total,4*half**2);
});

test('the new terrain is wholly inside both boundaries and agrees with the planner',()=>{
  const g=W.terrainGeometry(W.terr,W.box),p=g.attributes.position,idx=g.index.array;
  const {star,eighth,edge,nx,nz,step}=W.terr;
  const cols=nx+Number((nx-1)*step<W.box[1]-W.box[0]);
  const rows=nz+Number((nz-1)*step<W.box[3]-W.box[2]);
  const first=cols*rows+edge.rows.length*2+star.vertices;
  const samples=[];
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=first+eighth.vertices)continue;
    const v=Array.from(idx.subarray(i,i+3),k=>[p.getX(k),p.getY(k),p.getZ(k)]);
    for(const [u,,w] of v)for(const poly of limits)assert.ok(W.inside(poly,u,w));
    const [a,b,c]=v[0].map((q,k)=>(q+v[1][k]+v[2][k])/3);
    close(W.ground(a,c),b);
    samples.push([a,b,c]);
  }
  g.dispose();
  assert.equal(samples.length,768);
  try{
    restoreMap(structuredClone(map));
    for(const [a,b,c] of samples)close(W.ground(a,c),b);
  }finally{W.setData(raw);W.prepRoads()}
});
