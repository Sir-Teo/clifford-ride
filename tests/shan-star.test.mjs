import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {restoreMap} from '../map-snapshot.js';
import {grid} from '../road-surface.js';
import {makeShanCourt,courtLift,courtBanks} from '../shan-court.js';
import {bend,circle,courtX,outer} from '../shan-star-plan.js';
import {makeStar} from '../shan-star.js';
import {seg} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const estate=W.pts(raw.estate[0]),district=W.pts(raw.zones[4][3]);
const local=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
const radius=(x,z)=>Math.hypot(x-circle[0],z-circle[1]);

test('the west landing and 1,536 paving terrain triangles lie within both boundaries',()=>{
  assert.equal(raw.zones[4][0],'山泉居');
  const {star,edge,nx,nz,step}=W.terr,g=W.terrainGeometry(W.terr,W.box);
  const cols=nx+Number((nx-1)*step<W.box[1]-W.box[0]);
  const rows=nz+Number((nz-1)*step<W.box[3]-W.box[2]);
  const first=cols*rows+2*edge.rows.length,last=first+star.vertices;
  const p=g.attributes.position,idx=g.index.array;
  let patch=0,west=0;
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i];
    const fine=a>=first&&a<last;
    if(!fine&&(![a,idx[i+1],idx[i+2]].some(k=>p.getX(k)===-1330&&p.getZ(k)===140)))continue;
    const xyz=Array.from(idx.subarray(i,i+3),k=>[p.getX(k),p.getY(k),p.getZ(k)]);
    for(const [x,,z] of xyz)local(x,z);
    const [x,y,z]=xyz[0].map((v,j)=>(v+xyz[1][j]+xyz[2][j])/3);
    assert.ok(Math.abs(W.ground(x,z)-y)<.000005);
    if(fine)patch++;
    else west++;
  }
  assert.equal(patch,1536);
  assert.equal(west,3);
  g.dispose();
});

test('all sixteen split points sit flush with two continuous fine inlays',()=>{
  const tips=new Set(),areas=[0,0],walls=[];
  const point=([x,y,z])=>{
    local(x,z);
    assert.ok(Math.abs(y-W.ground(x,z)-.19)<1e-6);
  };
  const tri=([x,,z],[a,,b],[c,,d])=>Math.abs((a-x)*(d-z)-(c-x)*(b-z))/2;
  makeStar({walls,ground:W.ground,box(){},bar(){},at:(x,z,h)=>[x,W.ground(x,z)+h,z],
    quad(m,p,c){
      if(m!=='pave'||p.some(([x,,z])=>radius(x,z)>outer+1e-7))return;
      p.forEach(point);
      if(c==='#876f5d'){
        const r=radius(p[0][0],p[0][2]);
        areas[r<6?0:1]+=tri(...p)+tri(p[0],p[2],p[3]);
      }
      if(c==='#787b81')for(const [x,,z] of p){
        const r=radius(x,z);
        if(Math.abs(r-9.5)<1e-6||Math.abs(r-7.95)<1e-6)tips.add([x,z].map(v=>v.toFixed(3)).join());
      }
    }});
  assert.equal(tips.size,16);
  for(const [i,r,R] of [[0,4.58,4.64],[1,8.53,8.596]])
    assert.ok(Math.abs(areas[i]-Math.PI*(R*R-r*r))<.003);
  for(const [x,z,X,Z] of walls){
    local(x,z);
    local(X,Z);
    const d=seg(...circle,[x,z],[X,Z])[0];
    assert.ok(d<2.17||d>10.82,d.toString());
  }
});

test('the upper walk stays open across the change in slope and the circular paving sheds less than 60 cm',()=>{
  const walls=[],paving=[],sink={nv:0,v(){this.nv++},tri(){},quad(){}};
  makeShanCourt({ground:W.ground,lin:W.lin,mats:{},walls,box(){},
    buf:m=>m!=='pave'?sink:{quad(...p){
      if(p[0][0]< -1318&&p[0][2]>=126&&p[0][2]<=140)paving.push(p.slice(0,4));
    }}},W.D.shan.sites);
  const ys=[],prior=[];
  for(let j=0;j<360;j++){
    const x=circle[0]+outer*Math.cos(j*Math.PI/180),z=circle[1]+outer*Math.sin(j*Math.PI/180);
    ys.push(W.ground(x,z));
    prior.push(grid(x,z));
  }
  assert.ok(Math.max(...prior)-Math.min(...prior)>2.9);
  assert.ok(Math.max(...ys)-Math.min(...ys)<.6);
  const plants=courtBanks();
  for(const t of plants)if(t.z<140&&t.z>102&&t.x< -1295&&radius(t.x,t.z)>2.3)
    assert.equal(courtLift(t.x,t.z),0);
  for(const offset of [-1.36,-.68,0,.68,1.36]){
    let last;
    for(let i=0;i<=560;i++){
      const z=126+i/40,x=courtX+bend(z)+offset,y=W.ground(x,z);
      assert.ok(courtLift(x,z)>0);
      if(last)assert.ok(Math.abs(y-last.y)/Math.hypot(x-last.x,.025)<(offset===0?.17:.215));
      for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>.55);
      last={x,y};
    }
  }
  assert.ok(paving.length>110);
  for(const p of paving)for(const [x,y,z] of p)assert.ok(y>W.ground(x,z)+.12);
});

test('the light map restores the same court and landing elevations',()=>{
  const values=[];
  for(let z=104;z<152;z+=.7)for(let x=-1335;x< -1294;x+=.7)
    values.push([x,z,W.ground(x,z)]);
  try{
    restoreMap(structuredClone(map));
    for(const [x,z,y] of values)assert.ok(Math.abs(W.ground(x,z)-y)<1e-6);
  }finally{W.setData(raw);W.prepRoads()}
});
