import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {mapPlans} from '../ride-charts.js';
import {archCourt,courtLine,dquApron} from '../dqu-courts.js';
import {parkCourt,parkRows} from '../dqu-park.js';
import {dquSiteIndex} from '../dqu-site.js';
import {dquBuilding} from '../dqu-elevation.js';
import {compactDquCourts,dquStreet} from '../dqu-street.js';
import {dquWalks} from '../dqu-walks.js';
import {obstructedParking} from '../parking-clearance.js';

W.setData(raw);
W.prepRoads();
const homes=[...dquSiteIndex(W.D,W).values()].filter(parkCourt);
const rows=[
  [1351,1348,1347,1384,1345],[1437,1432,1428,1426,1427],
  [1436,1434,1433,1430,1431],[1392,1386,1420,1417,1418],[1390,1388,1387,1424,1385]
];
const estate=W.pts(raw.estate[0]),district=W.pts(raw.zones[13][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
const {park,covered}=W.D.dquCourts;

test('five complete rows west of 福宁路 match their roofs, facing streets and paired arch geometry',()=>{
  const plans=mapPlans(W),local=[],fits=[];
  assert.equal(homes.length,25);
  for(const [i,row] of rows.entries())for(const bi of row){
    const t=homes.find(v=>v.members[0]===bi);
    const {p,base,door}=t;
    assert.ok(archCourt(t));
    assert.equal(t.roadIndex,[258,258,709,709,4][i]);
    assert.equal(Math.sign(door.nz),i%2?-1:1);
    assert.ok(!parkCourt({...t,roadIndex:48}));
    assert.ok(!parkCourt({...t,p:[[p[0][0]+.3,p[0][1]],...p.slice(1)]}));
    const roof=roofs.find(r=>r.p.join()===p.join());
    local.push(roof);
    assert.ok(roof.flat&&roof.floors===3&&Math.abs(roof.top-base-10.03)<.006);
    assert.equal(map.D.floorsByRoof[plans.indexOf(W.D.buildings[bi])],3);
    const cells={},buf=m=>cells[m]??=new W.Buf();
    dquBuilding(t,{...W,bi,base,lo:base-1.8,buf,fits});
    const arcs=[0,0];
    for(const [name,{P,nv}] of Object.entries(cells))for(let j=0;j<nv;j++){
      const [x,y,z]=P.subarray(j*3,j*3+3);
      inside(x,z);
      assert.ok(y<base+10.031);
      if(name==='foyer'&&j%4===0&&Math.abs(y-base-4.841)<.001){
        const s=(x-door.x)*door.dx+(z-door.z)*door.dz;
        arcs[s>0?1:0]++;
      }
    }
    assert.deepEqual(arcs,[18,18]);
  }
  const tops=[],cells={},buf=m=>cells[m]??=new W.Buf(),fittings=[];
  compactDquCourts({...W,tops,fits:fittings,walls:[],mats:{dquEntry:true},box(){},buf},local);
  assert.deepEqual(tops.map(t=>t.dqu.members[0]),homes.map(t=>t.members[0]));
  assert.equal(fittings.length,fits.length);
});

test('the paired houses have continuous paving from all 25 portals to the kerb or sidewalk',()=>{
  for(const dqu of homes){
    const strips=[];
    dquWalks([{dqu}],{...W,items:W.D.items,bays:W.D.bays,
      buf:()=>({quad:(...p)=>strips.push(p.slice(0,4))})});
    assert.ok(strips.length,dqu.members.join());
    for(const [x,,z] of strips.flat())inside(x,z);
    for(const [x,,z] of [strips.at(-3)[3],strips.at(-1)[2]])
      assert.ok(Math.abs(W.roadGap(x,z)-(dqu.roadIndex===4?2.04:.13))<.006);
  }
});

test('fourteen spaces clear the trees, preserve the centre and stop before the arcade paving',()=>{
  assert.equal(park.length,14);
  assert.equal(park.filter(([,z])=>z<0).length,8);
  assert.deepEqual([...covered].map(([x])=>x),[10726,11315]);
  assert.equal(parkRows(W.D,courtLine),W.D);
  const hit=obstructedParking(W.D.items),walls=[],pads=[];
  dquStreet({...W,walls,box(){},cyl(){},sign(){},
    buf:m=>({nv:0,v(){},tri(){},quad(...q){
      if(m==='lane'&&q[0][0]>1068&&q[0][0]<1134.25)pads.push(q.slice(0,4).map(([x,,z])=>[x,z]));
    }})});
  for(const [x,z] of pads.flat()){
    inside(x,z);
    assert.ok(x<1134.17);
  }
  const fixtures=walls.filter(([x])=>x>1068&&x<1135);
  assert.equal(fixtures.length,9);
  for(const [x,z,X,Z] of fixtures)for(const [u,v] of [[x,z],[X,Z]]){
    inside(u,v);
    assert.ok(W.roadGap(u,v)>.33);
  }
  // Compare projected extents on all four axes, including the existing
  // neighbouring cars by the shop outside the easternmost parking pad.
  const apart=([x,z,,a],[X,Z,,A])=>[a,A].some(yaw=>{
    const r=yaw/100,c=Math.cos(r),s=Math.sin(r),d=(A-a)/100;
    const w=1.2*(1+Math.abs(Math.cos(d)))+2.6*Math.abs(Math.sin(d));
    const h=2.6*(1+Math.abs(Math.cos(d)))+1.2*Math.abs(Math.sin(d));
    return Math.abs((X-x)*c-(Z-z)*s)>10*w||Math.abs((X-x)*s+(Z-z)*c)>10*h;
  });
  for(const row of park){
    const [X,Z,,a]=row,x=X/10,z=Z/10,c=Math.cos(a/100),s=Math.sin(a/100),i=z<0?258:709;
    assert.ok(W.D.items.includes(row)&&!hit(X,Z));
    assert.ok(dquApron(x,z,i));
    for(const t of W.D.items)if(t!==row&&t[2]===4&&Math.hypot(t[0]-X,t[1]-Z)<58)
      assert.ok(apart(row,t),[row,t].join(' / '));
    for(const u of [-1.2,1.2])for(const v of [-2.6,2.6]){
      const px=x+u*c+v*s,pz=z-u*s+v*c;
      inside(px,pz);
      assert.ok(Math.abs(courtLine(i,px)-pz)>1.08);
    }
    for(const u of [-.87,.87])for(const v of [-1.44,1.44]){
      const px=x+u*c+v*s,pz=z-u*s+v*c;
      if(W.roadGap(px,pz)<-.03)continue;
      assert.ok(pads.some(q=>W.inside(q,px,pz)),[x,z,px,pz].join());
    }
  }
});

test('Nineteenth Street compact entrances require the four matching roof records',()=>{
  const ids=[1210,1223,1216,1218];
  const plans=[...dquSiteIndex(W.D,W).values()].filter(t=>ids.includes(t.members[0]));
  const records=plans.map(t=>roofs.find(r=>r.p.join()===t.p.join()));
  assert.equal(records.length,4);
  function build(input){
    const tops=[],cells={};
    compactDquCourts({...W,tops,fits:[],walls:[],mats:{dquEntry:true},box(){},
      buf:m=>cells[m]??=new W.Buf()},input);
    return tops.map(t=>t.dqu.members[0]);
  }
  assert.deepEqual(new Set(build(records)),new Set(ids));
  assert.deepEqual(build(records.map(t=>({...t,top:t.top+.1}))),[]);
});

test('compact rail simplification keeps glazing, wall surfaces and fittings unchanged',()=>{
  function count(compact){
    const cells={},fits=[],buf=m=>cells[m]??=new W.Buf();
    for(const plan of dquSiteIndex(W.D,W).values()){
      if(![1210,1223,1216,1218].includes(plan.members[0]))continue;
      const {base,members:[bi]}=plan;
      dquBuilding(plan,{...W,bi,base,lo:base-1.8,buf,fits,compact});
    }
    const {metal,...rest}=cells;
    return {metal:metal.nv,other:Object.fromEntries(Object.entries(rest).map(([m,v])=>[m,v.nv])),fits};
  }
  const a=count(false),b=count(true);
  assert.deepEqual(b.other,a.other);
  assert.deepEqual(b.fits,a.fits);
  assert.ok(b.metal>0&&b.metal<a.metal);
});
