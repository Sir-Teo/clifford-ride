import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {compactQingyi} from '../qingyi-fronts.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {addTenthEnds,tenthStart} from '../qingyi-tenth-ends.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const adjacent=roofs.filter(t=>t.p.some(([x,z])=>x> -356&&x< -277&&z> -584&&z< -550));
function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
function point(B,i){return Array.from(B.P.subarray(3*i,3*i+3))}
const s=site();
compactQingyi(s,adjacent);
test('only the two ends beside the 十街 parking row get the special recesses',()=>{
  assert.deepEqual(s.tops.map(t=>t.bi),[375,376,379,382]);
  const selected=s.tops.filter(t=>tenthStart(t.p,t.qingyi)!==undefined);
  assert.deepEqual(selected.map(t=>t.bi),[375,379]);
  assert.deepEqual(s.text,['祈福青怡十街','10','祈福青怡十街','8','祈福青怡十街','12','祈福青怡十街','16']);
  for(const t of selected){
    assert.equal(t.walkup.edge,15);
    assert.equal(tenthStart(t.p,t.qingyi),t.bi===375?8:18);
    assert.ok(t.p.every(([x,z])=>W.inside(estate,x,z)));
    assert.ok(t.walkup.z> -566&&t.walkup.nz>.99);
    assert.equal(tenthStart(t.p.toReversed(),t.qingyi),undefined);
    for(const [i,[x,z]] of t.p.entries()){
      assert.equal(tenthStart(t.p.with(i,[x+.1,z]),t.qingyi),undefined);
    }
  }
  for(const other of [{qiTenth:null},{zones:[]},{estate:[[0,0,10,0,10,10]]}]){
    const m=new Map();
    addTenthEnds({...W,D:{...W.D,...other}},m);
    assert.equal(m.size,0);
  }
  assert.ok(adjacent.every(t=>!t.tenth&&!t.walkup));
});
for(const bi of [375,379])test('five connected faces, two clear piers and five tiers at '+bi,()=>{
  const b=data.buildings[bi],qingyi=qingyiSite(b,W.roads),p=W.pts(b[4]);
  const t=s.tops.find(t=>t.bi===bi);
  const plan=qingluPlan(p,{qingyi,walkup:t.walkup}),first=bi===375?8:18;
  assert.equal(plan.filter(t=>t.service!==undefined).length,5);
  const S=site(),{buf,fits}=S;
  const units=[],windows=[];
  for(let j=0;j<5;j++){
    const i=(first+j)%20,a=p[i],b=p[(i+1)%20];
    assert.equal(plan[i].service,j);
    assert.ok(plan[i].cells.every(c=>c==='solid'));
    const start=fits.length;
    qingluTrim(plan[i],{a,b,bi,top:t.top-1,hi:t.lo,par:1,Q:buf('plain'),buf,fits,cx:p[0][0],cz:p[0][1]});
    const next=fits.slice(start);
    units.push(next.filter(([k])=>k===3).length);
    windows.push(next.filter(([k])=>k===0).length);
  }
  assert.deepEqual(units,bi===375?[0,0,5,5,0]:[0,5,0,0,0]);
  assert.deepEqual(windows,bi===375?[0,0,10,5,0]:[0,0,10,0,0]);
  for(const B of Object.values(S.mesh))for(let i=0;i<B.nv;i++){
    const [x,y,z]=point(B,i);
    assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z));
    assert.ok(y>=t.lo-.001&&y<t.top+.04);
    assert.ok(bi===375?x> -302&&x< -297:x> -333&&x< -328);
  }
  const {tile,dquPane}=S.mesh;
  assert.equal(tile.nv,20);
  for(let j=0;j<4;j++)for(const [a,b] of [[1,4],[2,7]]){
    assert.deepEqual(point(tile,4*j+a),point(tile,4*j+b));
  }
  // One quarter of each atlas dimension keeps a single room in each frame.
  for(let i=0;i<dquPane.nv;i+=4){
    const uv=Array.from(dquPane.U.slice(2*i,2*i+8));
    assert.equal(Math.max(...uv)-Math.min(...uv),.25);
  }
  for(const [kind,x,y,z] of fits){
    assert.ok(W.inside(district,x,z)&&W.inside(estate,x,z)&&!W.inside(p,x,z));
    if(kind!==3)continue;
    for(const [type,u,v,w] of fits)if(type===0&&Math.abs(y-v)<1.6)
      assert.ok(Math.hypot(u-x,w-z)>1.25);
  }
  // The west recess wraps from edge 19 to edge 0. Compact emits
  // edges in ring order even when the service bay starts at 18.
  for(let i=0;i<20;i++){
    const index=bi===375?i:20+(i+12)%20;
    assert.deepEqual(point(tile,i),point(s.mesh.tile,index));
  }
});
