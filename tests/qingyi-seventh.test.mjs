import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {hasSeventhFinish} from '../qingyi-courts.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {wingStart} from '../qingyi-twelve.js';
import {qingyiLanes,qingyiSite} from '../qingyi-site.js';
import {qingyiPaths,qingyiPassage} from '../qingyi-lanes.js';
import {compactQingyi,compactWalkupShell,atQingyiDoor,qingyiDoorDetail} from '../qingyi-fronts.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const inBounds=(x,z)=>W.inside(estate,x,z)&&W.inside(district,x,z);
function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
for(const [street,ids,z0] of [
  ['青怡七街',[398,400,413,394,401,402,403,404,412,421,422,423,424,425,426,427,434,435,436],-325.8],
  ['青怡八街',[399,411,415,440,387,388,389,395,397,410,414,428,429,430,431,432,433,437,438,439],-401.25],
  ['青怡九街',[416,390,391,392,396,417,418,441,442,443,444,445,446,447,448,449,450,451,452],-476.7]
])test('fitted '+street+' fronts reuse their roof outlines and meet the same private passage',()=>{
  const nearby=all.filter(t=>t.p.some(([x,z])=>x< -167&&x> -462&&Math.abs(z-z0)<29));
  const s=site(),full=site();
  compactQingyi(s,nearby);
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  assert.deepEqual(s.text,ids.flatMap(i=>['祈福'+street,data.buildings[i][3].match(/\d+/)[0]]));
  const row=data.buildings.flatMap((b,bi)=>{
    const qingyi=qingyiSite(b,W.roads);
    if(qingyi?.street!==street)return [];
    const p=W.pts(b[4]),roof=nearby.find(t=>t.p[0][0]===p[0][0]&&t.p.join()===p.join());
    return [{...roof,p,bi,qingyi}];
  });
  planDiewuDoors(row,{...W,items:W.D.items});
  assert.deepEqual(row.map(t=>t.bi),ids.toSorted((a,b)=>a-b));
  for(const t of s.tops){
    assert.deepEqual(t.p,W.pts(data.buildings[t.bi][4]));
    for(const [x,z] of t.p)assert.ok(inBounds(x,z));
    const e=t.walkup;
    assert.equal(e.edge,t.qingyi.frontEdge);
    assert.deepEqual(e,row.find(r=>r.bi===t.bi).walkup);
    const v=e.z+e.nz*(e.depth+.4);
    assert.equal(t.qingyi.roadIndex,null);
    assert.ok(e.nz*(v>z0?-1:1)>.97);
    const walk=s.mesh.pave;
    const [[a,b],[c,d]]=t.qingyi.lane.path,slope=(d-b)/(c-a);
    const gap=(b+(e.x-a)*slope-e.z)/(e.nz-e.nx*slope);
    assert.ok(gap>e.depth+2&&gap<14);
    for(const h of [e.depth,gap-2.14/Math.abs(e.nz-e.nx*slope)])for(const k of [-.94,.94]){
      const X=e.x+h*e.nx+k*e.dx,Z=e.z+h*e.nz+k*e.dz;
      let closest=Infinity;
      for(let j=0;j<walk.nv*3;j+=3)closest=Math.min(closest,Math.hypot(walk.P[j]-X,walk.P[j+2]-Z));
      assert.ok(closest<.001,[t.bi,h,k,closest]);
    }
    for(const [x,z] of s.walls){
      const l=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(d>.05&&d<gap)assert.ok(Math.abs(l)>1.4);
    }
  }
  for(const {P,nv} of Object.values(s.mesh))for(let i=0;i<nv*3;i+=3)
    assert.ok(Number.isFinite(P[i+1])&&inBounds(P[i],P[i+2]),P.subarray(i,i+3).toString());
  for(const [,x,y,z,w,h,d,,angle=0] of s.boxes)
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
      assert.ok(inBounds(x+a*Math.cos(angle)+b*Math.sin(angle),z-a*Math.sin(angle)+b*Math.cos(angle)),[x,z]);
  for(const [,x,y,z] of s.fits)assert.ok(inBounds(x,z));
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

test('fifty court shells keep their end recesses facing the outside of each row',()=>{
  const s=site(),lean=site(),whole=site();
  compactQingyi(s,all);
  const side=s.tops.filter(t=>t.court&&/^青怡[七八九]街$/.test(t.qingyi.street));
  assert.equal(side.length,50);
  const outward=side.filter(t=>wingStart(t.p,t.qingyi));
  assert.deepEqual(outward.map(t=>t.bi),[392,395,396,397,410,412,414,417]);
  for(const t of outward){
    const start=wingStart(t.p,t.qingyi);
    assert.equal(start,t.qingyi.cx< -400?11:1);
    assert.equal(wingStart(t.p.with(2,[0,0]),t.qingyi),undefined);
  }
  for(const t of side){
    compactWalkupShell(lean,t);
    compactWalkupShell(whole,{...t,court:false});
  }
  const count=t=>Object.values(t.mesh).reduce((n,m)=>n+m.ni/3,0);
  assert.ok(count(lean)<68000&&count(lean)<.48*count(whole));
  assert.ok(lean.fits.length<2000&&lean.fits.length<.23*whole.fits.length);
  const stale=site();
  stale.D={...W.D,qiTurn:null};
  compactQingyi(stale,side.map(t=>({...t,st:1,floors:5})));
  assert.deepEqual(stale.tops.map(t=>t.bi),side.filter(t=>t.qingyi.street==='青怡七街').map(t=>t.bi));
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

test('the four 七街 colour patches follow both roof datums and avoid service recesses',()=>{
  const s=site(),full=site();
  const ids=[401,421,426,435];
  const keys=ids.map(i=>W.pts(data.buildings[i][4]).join());
  compactQingyi(s,all.filter(t=>keys.includes(t.p.join())));
  qingyiDoorDetail(full,s.tops);
  assert.deepEqual(s.tops.map(t=>t.bi),ids);
  for(const {bi,p,qingyi} of s.tops){
    assert.ok(hasSeventhFinish(bi,p,qingyi,W.inside));
    assert.ok(!hasSeventhFinish(bi,p.with(0,[-320,-401]),qingyi,W.inside));
    assert.ok(!hasSeventhFinish(bi,p,{...qingyi,address:'七街9栋'},W.inside));
  }
  const bands=(mesh,offset)=>{
    const {P,nv}=mesh.plain,spans=[];
    for(const t of s.tops){
      let count=0;
      for(let i=0;i<nv*3;i+=3){
        if(Math.abs(P[i+1]-(t.top+offset))>.0001||!W.inside(t.p,P[i],P[i+2]))continue;
        spans.push([P[i],P[i+2]]);
        count++;
      }
      assert.equal(count,t.bi===426?24:12);
    }
    return spans;
  };
  assert.deepEqual(bands(s.mesh,.027),bands(full.mesh,-.923));
});
