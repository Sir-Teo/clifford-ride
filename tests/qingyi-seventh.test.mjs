import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiLanes} from '../qingyi-site.js';
import {qingyiPaths,qingyiPassage} from '../qingyi-lanes.js';
import {compactQingyi,atQingyiDoor,qingyiDoorDetail} from '../qingyi-fronts.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
for(const [street,ids,z0] of [
  ['青怡七街',[398,400,413],-325.8],
  ['青怡八街',[399,411,415,440],-401.25]
])test('fitted '+street+' fronts reuse their roof outlines and meet the same private passage',()=>{
  const nearby=all.filter(t=>t.p.some(([x,z])=>x< -275&&x> -353&&Math.abs(z-z0)<29));
  const s=site(),full=site();
  compactQingyi(s,nearby);
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  assert.deepEqual(s.text,ids.flatMap(i=>['祈福'+street,data.buildings[i][3].match(/\d+/)[0]]));
  for(const t of s.tops){
    assert.deepEqual(t.p,W.pts(data.buildings[t.bi][4]));
    for(const [x,z] of t.p)assert.ok(W.inside(estate,x,z));
    const e=t.walkup;
    assert.equal(e.edge,t.qingyi.frontEdge);
    const u=e.x+e.nx*(e.depth+.4),v=e.z+e.nz*(e.depth+.4);
    assert.equal(t.qingyi.roadIndex,null);
    assert.ok(e.nz*(v>z0?-1:1)>.97);
    const walk=s.mesh.pave;
    let closest=Infinity;
    for(let j=0;j<walk.nv*3;j+=3)closest=Math.min(closest,Math.hypot(walk.P[j]-u,walk.P[j+2]-v));
    assert.ok(closest<1.2);
    for(const [x,z] of s.walls){
      const l=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(d>.05&&d<5)assert.ok(Math.abs(l)>1.4);
    }
  }
  const lane=s.mesh.lane;
  assert.ok(lane.ni>0);
  for(let j=0;j<lane.ni;j+=3){
    let x=0,z=0;
    for(const k of lane.I.subarray(j,j+3)){
      x+=lane.P[3*k]/3;z+=lane.P[3*k+2]/3;
    }
    assert.ok(qingyiPassage(x,z)&&W.inside(estate,x,z));
    assert.ok(Math.abs(z-z0)<3.3);
  }
  const fullCheck=qingyiPaths(s.tops,{...W,buf:full.buf,items:W.D.items});
  for(const [x,z,k] of W.D.qiNorth.cars){
    const car={x:x/10,z:z/10,k};
    assert.ok(!atQingyiDoor(car)&&!fullCheck(car));
  }
  qingyiDoorDetail(full,s.tops);
  assert.equal(full.fits.length,ids.length*4*2);
  assert.deepEqual(s.fits.slice(-full.fits.length),full.fits);
  assert.equal(full.mesh.qingyiLantern.nv,ids.length*5*4);
});

test('all nine private passages have identical pavement in both modes, up to the gate road',()=>{
  const s=site(),full=site();
  compactQingyi(s,all,{allPassages:true});
  qingyiPaths(s.tops,{...W,buf:full.buf,items:W.D.items});
  const a=s.mesh.lane,b=full.mesh.lane;
  assert.ok(a.ni>12000);
  assert.deepEqual(a.P.subarray(0,3*a.nv),b.P.subarray(0,3*b.nv));
  assert.deepEqual(a.I.subarray(0,a.ni),b.I.subarray(0,b.ni));
  const lanes=qingyiLanes();
  assert.equal(lanes.length,9);
  for(const {path:[[x,z],[X,Z]],width} of lanes){
    const n=Math.hypot(X-x,Z-z),dx=(X-x)/n,dz=(Z-z)/n;
    for(let i=.1;i<n;i+=.75)for(const h of [0,width/2-.01,width/2+.01])for(const side of [-1,1]){
      const u=x+i*dx-side*h*dz,v=z+i*dz+side*h*dx;
      assert.ok(W.inside(estate,u,v));
      assert.equal(qingyiPassage(u,v),h<width/2);
    }
  }
});

test('no 青怡路 kerb stones continue across any of the private passages',()=>{
  const cuts=W.kerbCuts(W.D.bays);
  const openings=new Set();
  for(const i of [479,574,573,68,77,90,92]){
    const r=W.roads[i],n=Math.round(r.len/1.5);
    for(const side of [-1,1])for(let j=0;j<=n;j++){
      const [x,z,dx,dz]=W.at(r,j*r.len/n),v=(r.w/2+.08)*side;
      const u=x-dz*v,w=z+dx*v;
      if(!qingyiPassage(u,w))continue;
      openings.add(i);
      assert.ok(cuts(u,w,r,-.05),i+' at '+u+','+w);
    }
  }
  assert.deepEqual([...openings],[479,574,573,68,77,92]);
});
