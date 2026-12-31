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
import {sixteenApproach} from '../college-sixteen.js';
import {academyBlocked} from '../academy-site.js';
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

function model(compact=false){
  const labels=[],posts=[],fences=[],positions=[],grid=[],windows=[];
  const night=[],lenses=[],rafters=[],bands=[];
  const part=(mat,...p)=>positions.push(p);
  const site={roads,ground,lin:W.lin,compact,night,cyl:part,ball:part,
    mats:{clubMesh:{},white:new T.MeshStandardMaterial()},
    box:(mat,...p)=>{
      part(mat,...p);
      if(mat==='metal'&&p[0]>252&&p[1]>ground(p[0],p[2])+2.4&&Math.max(p[3],p[5])>2.5)
        rafters.push(p);
    },
    solid:(...p)=>posts.push(p),put:(mat,mesh,p)=>{
      positions.push(p);
      if(mat==='gateOpal')lenses.push(p);
    },at:(...p)=>p,
    fence:p=>fences.push(p),sign:(...p)=>labels.push(p),V:(...p)=>new T.Vector3(...p),
    beam:(mat,a,b)=>positions.push(a.toArray(),b.toArray()),buf:(mat,x,z)=>({quad(...p){
      if(mat==='white'&&x===232.26&&z===-398.02)bands.push(p);
      positions.push(...p.slice(0,4));
      if(mat==='plain')grid.push(...p.slice(0,4));
      if(mat==='foyer')windows.push(p.slice(0,4));
    }})};
  assert.ok(collegeGates(site));
  return {labels,posts,fences,positions,grid,windows,night,lenses,rafters,bands};
}

test('booth 28 has one continuous raised arm and outward-facing tape on both barriers',()=>{
  for(const compact of [true,false]){
    const {positions,bands,posts}=model(compact);
    const [x,,width]=posts.find(([,z])=>z===-398.02);
    assert.ok(x+width/2<232.97-.36);
    assert.ok(x+width/2>=232.26+.343);
    const arm=positions.filter(([x,,,w,h])=>x===232.26+.259&&w===.083&&h===4);
    assert.equal(arm.length,1);
    assert.equal(bands.length,32);
    for(const side of [-1,1]){
      const faces=bands.filter(p=>p[4][0]===side);
      assert.equal(faces.filter(([[,,z]])=>z< -397).length,10);
      assert.equal(faces.filter(([[,,z]])=>z> -395).length,6);
      for(const [a,b,c,d] of faces){
        assert.ok(side*((b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]))>0);
        assert.ok([a,b,c,d].every(([x])=>x===a[0]));
      }
    }
  }
});

test('booth 28 has four sliding sashes and a desk clear of the adjoining street',()=>{
  const {posts,windows:glass}=model(),windows=glass.filter(([[x]])=>x<240);
  assert.equal(windows.length,4);
  for(const [a,b,c] of windows){
    assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-.55)<.001);
    assert.ok(Math.abs(c[1]-a[1]-.95)<.001);
  }
  assert.ok(posts.some(([x,z,w,d])=>x<230&&w>1&&d>.5&&z+d/2< -399));
});

for(const compact of [true,false])test('Gate 5 lamps, blue ⑤ and sheltered booth in '+(compact?'compact':'full'),()=>{
  const {labels,posts,windows,night,lenses,rafters,positions}=model(compact);
  assert.equal(night.length,1);
  assert.deepEqual(lenses.map(p=>p[2]),[-315,-304.21,-302.27]);
  const plate=labels.filter(t=>t[7].draw&&t[1]>250);
  assert.equal(plate.length,1);
  const [,x,y,z,,w,h,opt]=plate[0];
  assert.ok(Math.abs(x-252.975)<.001&&z===lenses[1][2]&&y<lenses[1][1]&&w===h);
  const arcs=[],digits=[];
  opt.draw({scale(){},beginPath(){},arc:(...p)=>arcs.push(p),fill(){},stroke(){},
    fillText:t=>digits.push(t)},128,128);
  assert.equal(arcs.length,1);
  assert.deepEqual(digits,['5']);
  // One glass sheet per face. The centre bar and transom divide it into four lights.
  const sheets=windows.filter(([[x]])=>x>255);
  assert.equal(sheets.length,3);
  for(const [a,b,c] of sheets){
    const X=(a[0]+b[0])/2,Z=(a[2]+b[2])/2;
    const frame=positions.filter(([x,,z])=>Math.hypot(x-X,z-Z)<.72);
    assert.equal(frame.filter(([,,,w,h,d])=>h===1.261&&Math.min(w,d)===.045).length,3);
    assert.equal(frame.filter(([,,,w,h,d])=>h===.043&&Math.max(w,d)===1.417).length,3);
    assert.ok(Math.abs(c[1]-a[1]-1.23)<1e-6);
  }
  assert.ok(posts.some(([x,z,w,d])=>x>256&&x<257&&z< -304.5&&w>1.8&&d>2));
  assert.equal(rafters.filter(p=>p[3]<.1).length,5);
  assert.equal(rafters.filter(p=>p[5]<.1).length,5);
});

test('the main avenue and south wicket connect to both lawns beside the plaza',()=>{
  const {posts,fences}=model();
  const trees=[];
  for(const [x,z,k] of D.items){
    const t={x:x/10,z:z/10,k};
    if(k===0&&x>2550&&!gatePlant(t)&&(t.x!==x/10||t.z!==z/10)){
      assert.ok(!academyBlocked(t,D.academy.west));
      trees.push([t.x,t.z,.61,.61]);
    }
  }
  assert.equal(trees.length,6);
  assert.equal(trees.filter(([,z])=>z< -310.55).length,3);
  const clear=(x,z,r)=>{
    for(const [u,v,w,d] of [...posts,...trees])
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(z-v)-d/2))>r,
        'blocked at '+[x,z]+' by '+[u,v]);
    for(const points of fences)for(let i=1;i<points.length;i++)
      assert.ok(seg(x,z,points[i-1],points[i])[0]>r);
  };
  for(let x=234;x<=281;x+=.125)clear(x,-307.75,x<247?.85:1.36);
  for(let x=247;x<=258.125;x+=.125)clear(x,-303.23,.36);
  for(let z=-307.75;z<=-303.23;z+=.125)clear(258.125,z,.48);
  for(let z=-316;z<=-301;z+=.125)clear(275.4,z,1.25);
  assert.ok(posts.some(([x,z,w,d])=>x>253.4&&Math.abs(z+302.59)<.01&&w>1.3&&d<.15));
});

test('booth 28, yellow grid, hedge and concertina gate leave both travel lines clear',()=>{
  const {labels,posts,fences,positions,grid}=model();
  assert.ok(labels.some(t=>t[0]==='28'));
  assert.ok(labels.some(t=>t[0]?.[1]==='车辆慢行'));
  assert.equal(labels.filter(t=>t[7].draw&&t[1]<250).length,4);
  assert.ok(grid.length>300);
  for(const [x,y,z] of grid){
    assert.ok(collegeApron(x,z)&&x>245.68&&x<251.82&&z> -314.78&&z< -304.3);
    assert.ok(Math.abs(y-ground(x,z)-.167)<.0001);
  }
  for(const [x,y,z] of positions){
    assert.ok(W.inside(estate,x,z)&&Number.isFinite(y));
    if(x>267.1)assert.ok(x<273.4&&z> -312.2&&z< -304.8&&Math.abs(z+308.5)>2.4);
    else assert.ok(x>=217&&z>=-405&&z<=-289);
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

test('the two markers sit on the west table and the parked row leaves the villa lane open',()=>{
  const blocks=[],feet=[],shade=[],panels=[];
  const items=sixteenApproach({roads,ground,lin:W.lin,solid:(...p)=>blocks.push(p),
    buf:(_,x,z)=>({quad(...q){panels.push({x,z,points:q.slice(0,4)})}}),
    box:(mat,x,y,z,w)=>{if(w===.35)feet.push([x,y,z])},
    cyl:(mat,...p)=>{if(mat==='white')shade.push(p)}});
  const table=tables.find(t=>t.r===main&&t.d===184.5);
  assert.equal(feet.length,2);
  for(const [x,y,z] of feet){
    assert.ok(x<table.x-3.78&&Math.abs(z-table.z)<.03);
    for(const u of [-.175,.175])assert.ok(lift(x+u,z)>.049);
    assert.ok(Math.abs(y+.022-ground(x,z)-W.roadY(main.c)-lift(x,z))<.002);
    assert.ok(blocks.some(([a,b,w,d])=>x===a&&z===b&&w===.35&&d===w));
  }
  const [bike,covered,saloon]=items;
  const [a,top,b,crown]=shade[0];
  const cloth=panels.filter(p=>p.x===a&&p.z===b).flatMap(p=>p.points);
  const radius=([x,,z])=>Math.hypot(x-a,z-b),r=Math.max(...cloth.map(radius));
  assert.ok(Math.abs(r-1.14)<1e-8);
  // All eight shoulder panels meet the crown and each pleat drops between ribs.
  assert.equal(cloth.filter(p=>p[1]===top&&Math.abs(radius(p)-crown)<1e-8).length,16);
  const hem=cloth.filter(p=>p[1]<ground(a,b)+1.6);
  assert.equal(hem.length,32);
  assert.equal(hem.filter(p=>p[1]<ground(a,b)+1.5&&radius(p)<r-.03).length,16);
  assert.ok(Math.hypot(bike.x-a,bike.z-b)<r&&bike.x>a+.4&&bike.x<229.2);
  assert.ok(Math.hypot(a-228.47,b+400.41)>r+1.55);
  assert.ok(covered.silverCover&&saloon.x+5<covered.x);
  const west=tables.find(t=>t.r===sixteen&&t.d===22.9);
  for(const car of [covered,saloon]){
    const d=seg(car.x,car.z,sixteen.p[1],sixteen.p[2])[0];
    assert.ok(car.x+2.4<west.x-.94&&car.z>west.z);
    assert.ok(d>2.11&&d<sixteen.w/2);
  }
});
