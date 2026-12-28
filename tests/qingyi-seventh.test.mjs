import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiPaths,lowPassage} from '../qingyi-lanes.js';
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
const ids=[398,400,413];
const nearby=all.filter(t=>t.p.some(([x,z])=>x< -275&&x> -353&&z> -355&&z< -298));

test('three fitted 七街 fronts reuse their roof outlines and meet the same private passage',()=>{
  const s=site(),full=site();
  compactQingyi(s,nearby);
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  assert.deepEqual(s.text,ids.flatMap(i=>['祈福青怡七街',data.buildings[i][3].match(/\d+/)[0]]));
  for(const t of s.tops){
    assert.deepEqual(t.p,W.pts(data.buildings[t.bi][4]));
    for(const [x,z] of t.p)assert.ok(W.inside(estate,x,z));
    const e=t.walkup;
    assert.equal(e.edge,t.qingyi.frontEdge);
    const u=e.x+e.nx*(e.depth+.4),v=e.z+e.nz*(e.depth+.4);
    assert.equal(t.qingyi.roadIndex,null);
    assert.ok(e.nz*(v> -326?-1:1)>.97);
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
  const rows=new Set();
  for(let j=0;j<lane.ni;j+=3){
    let x=0,z=0;
    for(const k of lane.I.subarray(j,j+3)){
      x+=lane.P[3*k]/3;z+=lane.P[3*k+2]/3;
    }
    assert.ok(lowPassage(x,z)&&W.inside(estate,x,z));
    rows.add(Math.floor(z/75));
  }
  assert.equal(rows.size,3);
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
