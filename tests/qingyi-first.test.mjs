import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingluPlan} from '../qinglu-elevation.js';
import {compactQingyi,atQingyiDoor,qingyiDoorDetail} from '../qingyi-fronts.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const roofs=all.filter(t=>t.p.some(([,z])=>z>20));

function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const first=[298,300,301,302];

test('一街 replaces exactly four surveyed five-floor roofs and shares the 六街 plate sheet',()=>{
  const s=site();
  compactQingyi(s,all);
  const ids=[...first,370,371,372,409,419,420];
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  assert.deepEqual(s.text,ids.flatMap((bi,i)=>[i<4?'祈福青怡一街':'祈福青怡六街',data.buildings[bi][3].match(/\d+/)[0]]));
  const sheet=s.mats.qingyiNumber.map.image;
  assert.deepEqual([sheet.width,sheet.height,s.mesh.qingyiNumber.nv],[640,64,40]);
  const plans=s.tops.slice(0,4);
  for(const t of plans){
    assert.deepEqual(t.p,W.pts(data.buildings[t.bi][4]));
    assert.equal(t.walkup.edge,t.qingyi.frontEdge);
    assert.equal(t.qingyi.address,data.buildings[t.bi][3]);
    assert.ok(Math.abs(t.top-t.lo-16.5)<.02);
  }
  const changed=site();
  compactQingyi(changed,roofs.map(t=>plans.some(p=>p.p===t.p)?{...t,floors:4}:t));
  assert.equal(changed.tops.length,0);
});

test('The lane reaches all four north porches. The new details stay inside the residential block',()=>{
  const s=site();
  compactQingyi(s,roofs);
  const seen=new Set();
  for(const b of Object.values(s.mesh))for(let i=0;i<b.nv*3;i+=3){
    const [x,y,z]=b.P.subarray(i,i+3);
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
    assert.ok(x> -313&&x< -198&&z>36&&z<81);
    if(b!==s.mesh.lane&&b!==s.mesh.pave)continue;
    const h=y-W.ground(x,z);
    assert.ok([.05,.055,.088].some(v=>Math.abs(h-v)<.001));
    if(b===s.mesh.pave&&z>46)for(const {bi,walkup:e} of s.tops){
      if(Math.abs(e.x-x)<1.1&&Math.abs(e.z+e.nz*e.depth-z)<.1)seen.add(bi);
    }
  }
  assert.deepEqual([...seen],first);
  for(const w of [...s.boxes,...s.fits]){
    const [,x,y,z]=w;
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
  const clear=W.D.items.filter(([x,z,k])=>x< -1980&&x> -3130&&z>360&&z<810&&
    atQingyiDoor({x:x/10,z:z/10,k}));
  assert.ok(clear.length&&clear.every(([, ,k])=>k===0||k===2));
  assert.ok(Object.values(s.mesh).reduce((n,b)=>n+b.ni/3,0)<14500);
  assert.ok(s.fits.length<660);
});

test('The bowed corner, three paired rear stacks and their gardens share their positions in both modes',()=>{
  const s=site(),full=site();
  compactQingyi(s,roofs);
  qingyiDoorDetail(full,s.tops);
  const arc=qingluPlan(s.tops[0].p,s.tops[0]);
  assert.deepEqual(arc.filter(p=>p.curve).map(p=>p.edge),[22,23,24]);
  for(const t of s.tops.slice(1)){
    const [p]=qingluPlan(t.p,t);
    assert.deepEqual(p.cells,['window','window','balcony','balcony','window','window']);
    const [x,z]=t.p[0],w=(t.p[1][0]-x)/6;
    for(const j of [0,1,4,5])for(let f=0;f<5;f++){
      const X=x+w*(j+215/256),Y=t.lo+3.1*(f+97/256);
      assert.ok(s.fits.some(([k,u,y,v])=>k===3&&Math.abs(X-u)<.01&&Math.abs(z-v)<.03&&Math.abs(Y-y)<.01));
    }
  }
  assert.equal(full.mesh.flowerRail.nv,12*4*4);
  assert.equal(full.mesh.dquFoliage.nv,4*20*4);
  assert.equal(full.walls.length,9);
  for(const line of full.walls)assert.ok(s.walls.some(q=>q.every((v,i)=>v===line[i])));
  const posts=full.boxes.filter(([m,,,,w])=>m==='metal'&&w===.112);
  assert.equal(posts.length,4);
  for(const [,x,y,z,,h] of posts){
    assert.ok(y<W.ground(x,z));
    assert.ok(Math.abs(y+h-s.tops[0].lo-2.7)<.001);
  }
  for(const [,x,,z] of full.boxes)assert.ok(W.roadGap(x,z)>9);
  const stale=site();
  qingyiDoorDetail(stale,s.tops.map(t=>({...t,p:t.p.slice(1)})));
  assert.equal(stale.walls.length,0);
});
