import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {roadIndex,blocksTravelLane,segmentDistance} from '../navigation.js';
import {mapFootprints} from '../ride-charts.js';
import {obstructedParking} from '../parking-clearance.js';
import {utilityRings,utilityRoofs,utilityPlan,utilityClear,utilityLift,utilityCut,yardPoint} from '../yihu-utility-plan.js';
import {serviceHouse,yihuUtility} from '../yihu-utility.js';

W.setData(raw);W.prepRoads();
const {D,roads,ground}=W,estate=W.pts(raw.estate[0]),{roadH}=roadIndex(roads);
const zone=W.pts(raw.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const cars=D.yihuUtility.cars.map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100}));
const occupied=(x,z)=>utilityRings.some(p=>W.inside(p,x,z));
function clear(x,z,w,except){
  for(const q of cars)if(q!==except){
    const u=x-q.x,v=z-q.z,c=Math.cos(q.s),s=Math.sin(q.s);
    assert.ok(Math.abs(u*c-v*s)>1.2+w||Math.abs(u*s+v*c)>2.6+w,[x,z,q.x,q.z].join());
  }
}

test('three utility roofs in 祈福新邨, two crossing the narrower 倚湖湾 zone',()=>{
  assert.equal(utilityPlan(D),D);
  const stale={...D,yihuUtility:null,buildings:{1132:[,,,'13座']}};
  assert.equal(utilityPlan(stale),stale);
  const roofs=utilityRoofs(ground);
  assert.equal(roofs.length,3);
  const charts=mapFootprints(W);
  for(const [j,{p,lo,top,floors}] of roofs.entries()){
    const chart=map.footprints.findIndex(r=>r.flat().join()===p.flat().join());
    const shape=charts.find(q=>q.flat().join()===p.flat().join());
    assert.ok(shape);
    assert.equal(map.D.floorsByRoof[chart],2);
    assert.equal(floors,2);
    assert.equal(p.every(q=>W.inside(zone,...q)),j===2);
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%4];
      for(let k=0;k<=48;k++){
        const a=x+(X-x)*k/48,b=z+(Z-z)*k/48,y=ground(a,b);
        inside(a,b);
        for(let n=0;n<estate.length;n++)
          assert.ok(segmentDistance(a,b,estate[n],estate[(n+1)%estate.length])>[18.5,8.7,16.5][j]);
        assert.ok(W.roadGap(a,b)>[5.8,4.2,2.1][j]);
        assert.ok(lo<y&&top>y+7);
        assert.ok(utilityClear({x:a,z:b,k:0}));
        assert.ok(!charts.some(q=>q!==shape&&W.inside(q,a,b)));
      }
    }
  }
});

test('the new parking follows the outer kerb, clear of the lane, old trunks and the opposite court',()=>{
  const cut=W.kerbCuts(D.bays),blocked=obstructedParking(D.items);
  assert.equal(cars.length,13);
  for(const [i,t] of cars.entries()){
    const row=D.yihuUtility.cars[i];
    assert.ok(D.items.includes(row)&&D.yihuDrive.paint.has(row)&&!blocked(row[0],row[1]));
    const {x,z,s}=t;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const u of [-1.2,0,1.2])for(const v of [-2.6,0,2.6]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      inside(X,Z);clear(X,Z,.075,t);
      assert.ok(W.roadGap(X,Z)>.01&&!occupied(X,Z));
      assert.equal(utilityLift(X,Z),.12);
    }
  }
  for(const [x,z,k] of raw.items)if(utilityClear({x:x/10,z:z/10,k})){
    inside(x/10,z/10);assert.ok(k<=2&&W.roadGap(x/10,z/10)>0);
  }
  for(let s=143;s<217;s+=.5){
    const p=yardPoint(s,2.75);
    assert.ok(utilityCut(...p,19)&&cut(...p,roads[19],.1));
    assert.ok(!utilityCut(...p,5)&&!utilityCut(...yardPoint(s,-2.75),19));
    assert.equal(utilityLift(...yardPoint(s,2.39)),0);
    assert.ok(!utilityClear({x:p[0],z:p[1],k:3}));
  }
});

for(const compact of [true,false])test('stone reveals, inclined louvres, yard fittings and cart, compact='+compact,()=>{
  let vents=0,plates=0,signs=0,cart=0;
  const walls=[],tops=[];
  const part=(m,x,y,z)=>{inside(x,z);assert.ok(Number.isFinite(y))};
  const site={...W,tops,walls,sign:(text,x,y,z)=>{
    part('sign',x,y,z);
    assert.equal(text,'请留路口');signs++;
  },cyl:part,ball:part,solid:(x,z,w,d,a=0)=>{
    if(w===1.257)cart++;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      inside(X,Z);clear(X,Z,.02);
      assert.ok(W.roadGap(X,Z)>.18&&!occupied(X,Z),[X,Z].join());
    }
  },box:(m,x,y,z,w,h,d,c,a=0)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    if(c==='#e4a220')plates++;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
  },buf:m=>({quad(a,b,c,d,n,uv,col){
    assert.ok(uv.flat().every(Number.isFinite));
    for(const [x,y,z] of [a,b,c,d])part(m,x,y,z);
    if(col[0]===.312||col[0]===.367)vents++;
    const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
    const normal=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    assert.ok(n.reduce((sum,x,i)=>sum+x*normal[i],0)>0,m+' '+a.join());
  }})};
  const items=yihuUtility(site,compact);
  assert.deepEqual(tops,utilityRoofs(ground));
  assert.equal(walls.length,12);
  assert.equal(plates,2);assert.equal(signs,1);assert.equal(cart,1);
  assert.ok(vents>(compact?450:540),String(vents));
  assert.equal(items.filter(t=>t.k===5).length,2);
  for(const {x,z,k,s} of items){
    inside(x,z);clear(x,z,k===5?.34:.18);
    assert.ok(!occupied(x,z)&&W.roadGap(x,z)>.46,[x,z].join());
    if(k<2)for(const p of utilityRings)for(let i=0;i<4;i++)
      assert.ok(segmentDistance(x,z,p[i],p[(i+1)%4])>.75);
    if(k===5)for(const u of [-.34,.34])for(const v of [-.96,.96]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      assert.ok(!occupied(X,Z));clear(X,Z,.02);
    }
  }
});

test('the main west and north piers share fine tile courses across their returns',async()=>{
  const {compactSite}=await import('../landmarks.js');
  const site=compactSite({add(){}}),roof=utilityRoofs(ground)[1],belt=roof.top-4.08;
  const tile=site.buf('schoolTile',725.55,879.18),piers=[],grilles=[];
  const prior=tile.v(720,12,875,1,0,0,.125,.25,1,1,1);
  serviceHouse({...site,tops:[],walls:[],ball(){},box(m,x,y,z,w,h,d,c,a){
    if(m==='shoreStone'&&y===roof.lo&&w<2)piers.push(w);
    if(m==='metal'&&c==='#403d38'&&w>1.8&&h>1.5)grilles.push(y+h);
    if(m==='schoolTile')site.box(m,x,y,z,w,h,d,c,a);
  }},roof,1,true);
  assert.equal(grilles.length,2);
  assert.ok(grilles.every(y=>Math.abs(y-belt+.465)<1e-6));
  assert.equal(piers.length,7+5);
  assert.ok(Math.abs(piers.reduce((a,b)=>a+b,0)+8*1.765+2*1.888-31)<1e-6);
  assert.deepEqual(Array.from(tile.U.slice(prior*2,prior*2+2)),[.125,.25]);
  let faces=0;
  for(let j=prior+1;j<tile.nv;j+=4){
    if(tile.N[j*4+1])continue;
    const [x,y,z,X,,Z]=tile.P.subarray(j*3,j*3+6);
    assert.ok(Math.abs(tile.U[j*2+1]/2+belt-y)<.00001);
    const repeat=Math.abs(tile.U[j*2]-tile.U[j*2+2]);
    assert.ok(Math.abs(Math.hypot(X-x,Z-z)-repeat*8*.0625)<.00001);
    faces++;
  }
  assert.ok(faces>100);
});
