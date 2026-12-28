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
const roofs=all.filter(t=>t.p.some(([,z])=>z>49));

function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
const first=[298,300,301,302,327,329,330,332,333];
const east=roofs.filter(t=>t.p.some(([x])=>x> -310));

test('一街 keeps the nine southern five-floor roofs and shares the 六街 plate sheet',()=>{
  const s=site();
  compactQingyi(s,all);
  const ids=[...first,369,370,371,372,398,399,400,408,409,411,413,415,416,419,420,440,
    292,293,294,295,296,297,299,303,304,305,306,307,308,309,310,311,312,
    313,314,315,316,317,318,319,320,321,322,323,324,325,326,328,331,334,
    335,336,337,339,340,341,343,344,345,346,347,348,349,350,353,354,355,
    356,357,358,359,360,361,362,363,364,365,366,367,368,375,376,377,378,
    379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,
    396,397,401,402,403,404,405,406,407,410,412,414,417,418,421,422,423,
    424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,441,
    442,443,444,445,446,447,448,449,450,451,452,453,454,455,456];
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  assert.deepEqual(s.text,ids.flatMap(bi=>['祈福青怡'+data.buildings[bi][3].replace(/\d+栋$/,''),data.buildings[bi][3].match(/\d+/)[0]]));
  const sheet=s.mats.qingyiNumber.map.image;
  assert.deepEqual([sheet.width,sheet.height,s.mesh.qingyiNumber.nv],[1024,640,636]);
  const plans=s.tops.slice(0,first.length);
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

test('The lane reaches all nine north porches. The new details stay inside the residential block',()=>{
  const s=site();
  compactQingyi(s,roofs);
  const seen=new Set();
  for(const b of Object.values(s.mesh))for(let i=0;i<b.nv*3;i+=3){
    const [x,y,z]=b.P.subarray(i,i+3);
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
    assert.ok(x> -457&&x< -198&&z>36&&z<81);
    if(b!==s.mesh.lane&&b!==s.mesh.pave)continue;
    const h=y-W.ground(x,z);
    assert.ok([.05,.055,.088].some(v=>Math.abs(h-v)<.001));
    if(b===s.mesh.pave&&z>46)for(const {bi,walkup:e} of s.tops){
      if(Math.abs(e.x-x)<1.1&&Math.abs(e.z+e.nz*e.depth-z)<.1)seen.add(bi);
    }
  }
  assert.deepEqual([...seen].sort((a,b)=>a-b),first);
  for(const w of [...s.boxes,...s.fits]){
    const [,x,y,z]=w;
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
  const clear=W.D.items.filter(([x,z,k])=>x< -1980&&x> -3130&&z>360&&z<810&&
    atQingyiDoor({x:x/10,z:z/10,k}));
  assert.ok(clear.length&&clear.every(([, ,k])=>k===0||k===2));
  const original=site();
  compactQingyi(original,east);
  assert.ok(Object.values(original.mesh).reduce((n,b)=>n+b.ni/3,0)<14500);
  assert.ok(original.fits.length<660);
  assert.ok(Object.values(s.mesh).reduce((n,b)=>n+b.ni/3,0)<34000);
  assert.ok(s.fits.length<1600,s.fits.length.toString());
});

test('The bowed corner, three paired rear stacks and their gardens share their positions in both modes',()=>{
  const s=site(),full=site();
  compactQingyi(s,east);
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

test('The five western galleries share their spans, screens and drying rails in both modes',async()=>{
  const {firstRear}=await import('../qingyi-first.js');
  const {entryApron}=await import('../qingyi-entry.js');
  const model=site();
  compactQingyi(model,roofs);
  const west=model.tops.filter(t=>t.qingyi.cx< -320);
  assert.deepEqual(west.map(t=>t.bi),[327,329,330,332,333]);
  const lane=model.mesh.lane;
  for(let j=0;j<=237;j++){
    const x=-455+j,z=45-j*2.5/237;
    let gap=Infinity;
    for(let k=0;k<lane.nv;k++)gap=Math.min(gap,Math.hypot(lane.P[k*3]-x,lane.P[k*3+2]-z));
    assert.ok(gap<1.06,[x,z,gap].join());
  }
  const full=site();
  qingyiDoorDetail(full,west);
  assert.equal(full.walls.length,5);
  for(const t of west){
    const plan=qingluPlan(t.p,t).filter(p=>p.gallery);
    assert.equal(plan.length,1);
    const {edge,cells}=plan[0],mid=cells.length/2;
    assert.deepEqual(cells.flatMap((c,i)=>c==='balcony'?[i]:[]),[mid-1,mid]);
    const [x,z]=t.p[edge],[X,Z]=t.p[(edge+1)%t.p.length],width=Math.hypot(X-x,Z-z);
    const sample=site(),faces=[];
    const quad=W.Buf.prototype.quad;
    sample.buf('plain').quad=function(...args){
      const [a,b,c,d,n]=args;
      if(n[1]===-1&&Math.abs(a[1]-t.lo-2.885)<.001)faces.push([a,b,c,d]);
      quad.apply(this,args);
    };
    firstRear(sample,t);
    assert.equal(faces.length,10);
    const depth=([u,,v])=>((v-z)*(X-x)-(u-x)*(Z-z))/width;
    for(const [a,b,c,d] of faces){
      assert.ok(depth(a)<-.09&&depth(b)<-.09);
      assert.ok(depth(c)>1&&depth(d)>1);
    }
    assert.equal(sample.mesh.flowerRail.nv,10*4*4);
    assert.ok(sample.mesh.cloth.nv>=6*8);
    const [line]=sample.walls;
    assert.ok(model.walls.some(w=>w.every((v,i)=>v===line[i])));
    for(const [,u,y,v,w,h,d,,angle=0] of sample.boxes){
      assert.ok(Number.isFinite(y)&&h>0&&w>0&&d>0);
      for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
        const X=u+a*Math.cos(angle)+b*Math.sin(angle),Z=v-a*Math.sin(angle)+b*Math.cos(angle);
        assert.ok(W.inside(estate,X,Z)&&W.roadGap(X,Z)>3.5);
        assert.ok(!entryApron(X,Z));
      }
    }
  }
});
