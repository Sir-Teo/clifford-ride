import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg,roadIndex,cruiseRoad} from '../navigation.js';
import {motorRoad} from '../traffic-turns.js';
import {roadFollower} from '../follower.js';
import {signSites} from '../street-signs.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {laneMarks} from '../road-markings.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {collegeGates,gatePlant} from '../college-gates.js';
import {gardenGates,collegeApron} from '../college-road.js';

W.setData(data);W.prepRoads();
const {D,roads,ground}=W,main=roads[192],sixteen=roads[630],thirteen=roads[632],service=roads[635];
const {roadH}=roadIndex(roads),advance=roadFollower(roads),estate=W.pts(D.estate[0]);
const marks=zebraCrossings(roads),points=[];
for(const [r,ds] of marks)for(const d of ds)points.push([...W.at(r,d).slice(0,2),r.w/2]);
const tables=speedHumps(roads,roadH,points),lift=humpField(tables);

test('十三街 still joins the service lane and only 十六街 opens onto 学院路',()=>{
  assert.ok(gardenGates(roads));
  assert.deepEqual(thirteen.p,[[138.8,-305.1],service.p[12]]);
  assert.deepEqual(sixteen.p.slice(0,2),[main.p[1],service.p[14]]);
  assert.deepEqual(data.roads[632][5],[1388,-3051,2398,-3055]);
  const old=roads.with(632,{...thirteen,p:[...thirteen.p,main.p[2]]});
  assert.equal(collegeGates({roads:old}),false);
  assert.ok(!zebraCrossings(old).get(main).includes(291.5));
  const run=(r,d,dir,allowed)=>{
    const f={r,d,dir};
    assert.ok(advance(f,6,allowed,()=>0,true));
    return f.r.i;
  };
  assert.equal(run(thirteen,82,1,cruiseRoad),635);
  assert.equal(run(main,189,1,cruiseRoad),630);
  assert.equal(run(main,189,1,motorRoad),192);
  for(const dir of [1,-1])assert.equal(run(main,main.L[2]-dir*3,dir,cruiseRoad),192);
  const plates=signSites(roads,roadH);
  assert.ok(plates.some(t=>t.name===sixteen.n&&t.x===217.34));
  assert.ok(!plates.some(t=>t.name===thirteen.n&&t.x>221.4));
});

test('both painted tables have wheel contact and both zebra ends keep their raised pavement',()=>{
  const cut=W.kerbCuts(D.bays);
  for(const [r,d] of [[sixteen,22.9],[main,184.5]]){
    const local=tables.filter(t=>t.r===r&&Math.abs(d-t.d)<8);
    assert.deepEqual(local.map(t=>[t.d,t.table]),[[d,true]]);
    const t=local[0];
    for(const side of [-1,1]){
      assert.ok(lift(...t.point(0,side*r.w*.25))>.049);
      assert.equal(lift(...t.point(side*1.08,0)),0);
    }
    for(const profile of [true,false])for(const [a,b] of laneMarks(r,marks.get(r),profile))
      assert.ok(a>d+.94||b<d-.94);
  }
  assert.deepEqual(marks.get(main).filter(d=>d>=250&&d<320),[291.5]);
  for(const side of [-1,1])assert.ok(warningStrip(main,291.5,side,cut,()=>false));
  assert.ok(cut(245.5,-310,main)&&!cut(234.2,-305.5,main));
  assert.ok(collegeApron(249,-309)&&!collegeApron(249,-298.8));
});

function model(){
  const labels=[],posts=[],fences=[],positions=[],grid=[];
  const part=(mat,...p)=>positions.push(p);
  const site={roads,ground,lin:W.lin,box:part,cyl:part,ball:part,mats:{clubMesh:{}},
    solid:(...p)=>posts.push(p),put:(mat,mesh,p)=>positions.push(p),at:(...p)=>p,
    fence:p=>fences.push(p),sign:(...p)=>labels.push(p),V:(...p)=>new T.Vector3(...p),
    beam:(mat,a,b)=>positions.push(a.toArray(),b.toArray()),buf:mat=>({quad(...p){
      positions.push(...p.slice(0,4));
      if(mat==='plain')grid.push(...p.slice(0,4));
    }})};
  assert.ok(collegeGates(site));
  return {labels,posts,fences,positions,grid};
}

test('booth 28, yellow grid, hedge and concertina gate leave both travel lines clear',()=>{
  const {labels,posts,fences,positions,grid}=model();
  assert.ok(labels.some(t=>t[0]==='28'));
  assert.ok(labels.some(t=>t[0]?.[1]==='车辆慢行'));
  assert.equal(labels.filter(t=>t[7].draw).length,4);
  assert.ok(grid.length>300);
  for(const [x,y,z] of grid){
    assert.ok(collegeApron(x,z)&&x<253.01);
    assert.ok(Math.abs(y-ground(x,z)-.167)<.0001);
  }
  for(const [x,y,z] of positions){
    assert.ok(W.inside(estate,x,z)&&Number.isFinite(y));
    assert.ok(x>=217&&x<=267.1&&z>=-405&&z<=-289);
  }
  for(const [x,z,w,d] of posts){
    assert.ok(Math.min(...estate.map((a,i)=>seg(x,z,a,estate[(i+1)%estate.length])[0]))>540);
    assert.ok(x+w/2<234.3||x-w/2>245.3);
    if(z< -380)assert.ok(Math.abs(z+395.8)-d/2>1.82);
  }
  assert.ok(posts.some(([x,z,w,d])=>x===231.79&&d===32));
  assert.deepEqual(fences.map(f=>f.at(-1)),[[253.2,-315],[253.2,-302.27]]);
  assert.ok(labels.some(t=>t[0]==='5号门'));
  assert.ok(posts.some(([x,z,w,d])=>x===253.2&&d>4.8&&d<4.9));
  for(const [x,z,w,d] of posts)if(x+w/2>=246&&x-w/2<=267)
    assert.ok(Math.abs(z+307.75)>d/2+1,'Gate 5 walking route');
  for(const [x,z,k] of D.items){
    const t={x:x/10,z:z/10,k};
    if(gatePlant(t))assert.ok(k===0||k===2);
    else if(k<=2)assert.ok(!collegeApron(t.x,t.z));
  }
});
