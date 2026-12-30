import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {grid} from '../road-surface.js';
import {seg} from '../navigation.js';
import {restoreMap} from '../map-snapshot.js';
import {makeThird} from '../shan-third.js';
import {thirdPath,thirdLift,thirdOpening,centre,half,eastKerb,westKerb} from '../shan-third-plan.js';
import {shanLift,shanGardens,shanBlocked} from '../shan-gardens.js';
import {shanCars} from '../shan-parking.js';
import {fitYue} from '../yue-site.js';

W.setData(raw);
W.prepRoads();
const {ground,terr,roads,D}=W;
const limits=[raw.estate[0],raw.zones[4][3]].map(W.pts);
const near=(x,y)=>assert.ok(Math.abs(x-y)<.00002,[x,y].join());
const parts=[],walls=[],mesh={};
const plants=makeThird({box:(...b)=>parts.push(b),walls,ground,lin:W.lin,
  mats:{shanWeave:true,shanPaver:true,shanEast:true},buf:m=>mesh[m]??=new W.Buf()});
function inside(x,z,r=0){
  for(const u of [x-r,x+r])for(const v of [z-r,z+r])for(const p of limits)
    assert.ok(W.inside(p,u,v),[u,v].join());
}

test('The two ends of western 三街 meet their own kerbs with room for a bicycle between the posts',()=>{
  const cut=W.kerbCuts([]),path=thirdPath;
  for(const [x,z] of [path[0],path.at(-1)]){
    for(const t of [-.67,0,.67]){
      const u=(x< -1300?westKerb:eastKerb)(z+t);
      assert.ok(cut(u,z+t,roads[13],-.03));
      assert.ok(thirdOpening(u,z+t));
      assert.ok(!thirdOpening(u,z+t+6));
    }
  }
  assert.equal(parts.filter(b=>b[4]===.506).length,2);
  assert.equal(parts.filter(b=>b[4]===.085&&b[5]===.92).length,2);
  assert.equal(mesh.shanEast.nv,8);
  assert.equal(mesh.shanPaver.nv,80);
  assert.equal(plants.filter(t=>!t.k).length,15);
  for(const [,x,y,z,w,h,d] of parts){
    inside(x,z,Math.hypot(w,d)/2);
    assert.ok(Number.isFinite(y)&&Math.min(w,h,d)>0);
  }
  for(const t of plants)inside(t.x,t.z,t.k===2?t.s:6.25*t.s);
  const source=raw.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x> -1317&&t.x< -1189&&t.z>50&&t.z<70&&!shanBlocked(t,D.shan.sites));
  const roots=[...source,...plants,...shanGardens(D.shan.sites,roads,raw.items)]
    .filter(t=>t.x> -1315&&t.x< -1190&&t.z>51&&t.z<70);
  for(let x=path[0][0]-.1;x>path.at(-1)[0]+.18;x-=.12){
    const z=centre(x);
    assert.ok(thirdLift(x,z)>.1);
    for(const [u,v,X,Z] of walls)assert.ok(seg(x,z,[u,v],[X,Z])[0]>1.16);
    for(const t of roots)assert.ok(Math.hypot(t.x-x,t.z-z)>(t.k===2?t.s+.86:1.35),[x,z,t.x,t.z].join());
    for(const t of shanCars())assert.ok(Math.hypot(t.x-x,t.z-z)>4.9);
  }
});

test('The wash line stays behind the coping and both pale stacks rest on it',()=>{
  const cap=parts.find(([,x,,,,,d])=>x===-1202.37&&d>6.8);
  const top=cap[2]+cap[5],ends=parts.filter(([m,,,,w])=>m==='metal'&&w===.036);
  assert.equal(ends.length,2);
  const layers=parts.filter(([,x,,,w])=>Math.abs(x+1202.43)<.001&&w===.345);
  assert.equal(layers.length,6);
  layers.forEach(([,x,y],i)=>near(y,top+i%3*.145));
  const {P,nv}=mesh.cloth;
  assert.equal(nv,24);
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    assert.ok(x<cap[1]-cap[4]/2&&z>ends[0][3]&&z<ends[1][3]);
    assert.ok(y>top-.1&&y<top+.8);
  }
});

test('The two vacant grass pads meet the narrow stone walk. Every paving triangle clears the hillside',()=>{
  near(half(-1305),.8);
  near(half(-1250),1.37);
  for(const [mat,b] of Object.entries(mesh)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      inside(x,z);
      assert.ok(Number.isFinite(y));
    }
    if(mat==='shanEast')continue;
    for(let i=0;i<b.ni;i+=3){
      if(b.N[b.I[i]*4+1]<=0)continue;
      const [a,c,d]=Array.from(b.I.subarray(i,i+3),k=>b.P.subarray(3*k,3*k+3));
      assert.ok((c[2]-a[2])*(d[0]-a[0])>(c[0]-a[0])*(d[2]-a[2]));
      for(const s of [.17,.41,.55]){
        const [x,y,z]=a.map((v,k)=>v+s*(c[k]-v)+.3*(d[k]-v));
        const lift=shanLift(x,z,D.shan.sites,ground);
        assert.ok(y>ground(x,z)+.067&&Math.abs(y-ground(x,z)-lift)<.039,[x,z,lift,y-ground(x,z)].join());
      }
    }
  }
});

test('The 1.5 m grid across 三街 keeps both rows of foundations, the map and both drives aligned',()=>{
  const cross=(g,x)=>(g(x,63.07)-g(x,60.33))/2.74;
  assert.ok(cross(grid,-1291)>.121);
  for(let x=-1295;x< -1205;x+=.1){
    assert.ok(Math.abs(cross(ground,x))<.019);
    assert.ok(Math.abs(ground(x+.1,61.7)-ground(x,61.7))<.0101);
  }
  for(const home of D.shan.sites){
    const a=fitYue(home,grid),b=fitYue(home,ground);
    near(a.base,b.base);
    near(a.foundation,b.foundation);
  }
  for(let z=44;z<68;z+=.33)for(const x of [-1310,-1305.9,-1197,-1194,-1190])near(grid(x,z),ground(x,z));
  const surface=W.terrainGeometry(terr,W.box),p=surface.attributes.position,idx=surface.index.array;
  const {star,eighth,ninth,third,edge,nx,nz,step}=terr;
  const cols=nx+Number((nx-1)*step<W.box[1]-W.box[0]);
  const rows=nz+Number((nz-1)*step<W.box[3]-W.box[2]);
  const first=cols*rows+edge.rows.length*2+star.vertices+eighth.vertices+ninth.vertices;
  const samples=[];
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]>=first+third.vertices)continue;
    const t=Array.from(idx.subarray(i,i+3),j=>[p.getX(j),p.getY(j),p.getZ(j)]);
    for(const [x,,z] of t)inside(x,z);
    const [x,y,z]=t[0].map((v,k)=>(v+t[1][k]+t[2][k])/3);
    near(y,ground(x,z));
    samples.push([x,y,z]);
  }
  surface.dispose();
  assert.equal(samples.length,2560);
  try{
    restoreMap(structuredClone(baked));
    for(const [x,y,z] of samples)near(y,ground(x,z));
  }finally{W.setData(raw);W.prepRoads()}
});
