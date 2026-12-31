import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {mapFootprints} from '../ride-charts.js';
import {shoreEntries} from '../shore-towers.js';
import {clearLobbyApproaches} from '../tower-entry.js';
import {yihuEast} from '../yihu-east.js';
import {eastLift,eastTowerPlan,eastTower,sevenRoof,sevenRing} from '../yihu-east-plan.js';
import {yihuBrickLift} from '../yihu-junction.js';
import {lowBlocks} from '../yihu-plan.js';
import {yihuOneWall} from '../yihu-one-plan.js';
import {oneTower} from '../yihu-one.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';
import {speedHumps} from '../speed-humps.js';

W.setData(data);W.prepRoads();
const {ground,D,roads}=W,{roadH}=roadIndex(roads);
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const towers=entries.filter(t=>eastTower(t.lobby.yihuDrive));
const polygons=[W.pts(D.estate[0]),W.pts(data.zones.find(t=>t[0]==='祈福新邨倚湖湾')[3])];
function check(x,z){
  for(const p of polygons)assert.ok(W.inside(p,x,z),[x,z].join());
}
const parked=D.yihuEast.cars.map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100}));
function clear(x,z,w=0,d=0,ignore=null){
  for(const q of parked)if(q!==ignore){
    const long=Math.abs(Math.sin(q.s))>.707;
    assert.ok(Math.abs(q.x-x)>w/2+(long?2.54:1.13)+.03||
      Math.abs(q.z-z)>d/2+(long?1.13:2.54)+.03,[q.x,q.z,x,z].join());
  }
}

test('three south-facing tower entries and a separate single-storey roof in 倚湖湾',()=>{
  assert.equal(eastTowerPlan(D),D);
  const changed={...D,yihuEast:null};
  assert.equal(eastTowerPlan(changed),changed);
  assert.deepEqual(towers.map(t=>t.name),['7座','8座','9座']);
  for(const t of towers){
    const e=t.lobby;
    assert.equal(e.edge,13);
    assert.ok(e.dx>.999&&e.dz<0);
    for(const [i,p] of t.p.entries()){
      check(...p);
      assert.equal(yihuOneWall(i,e.yihuDrive),i===13);
    }
    assert.ok(e.y>ground(e.x,e.z)&&e.y<t.lo);
  }
  const index=mapFootprints(W).indexOf(sevenRing);
  assert.ok(index>=0);
  assert.deepEqual(mapFootprints(W)[index],sevenRing);
  assert.deepEqual(map.footprints[index],sevenRing);
  assert.equal(map.D.floorsByRoof[index],1);
  for(const [i,[x,z]] of sevenRing.entries()){
    const [X,Z]=sevenRing[(i+1)%4];
    for(let j=0;j<=128;j++){
      const u=x+j*(X-x)/128,v=z+j*(Z-z)/128;
      check(u,v);
      assert.ok(!entries.some(t=>W.inside(t.p,u,v))&&W.roadGap(u,v)>3.8);
    }
  }
});

test('the kerbs, the 33 parked vehicles and the eight modules on the approach to the brick turn',()=>{
  assert.equal(parked.length,33);
  // Both cars face east, with the short white hatchback behind the SUV.
  const pair=D.yihuEast.cars.filter(([x])=>x>4200&&x<4300).sort((a,b)=>a[0]-b[0]);
  assert.deepEqual(pair.map(t=>D.yihuDrive.paint.get(t).parkModel),[2,1]);
  assert.ok(pair[1][0]-pair[0][0]>=60&&pair.every(t=>t[3]===157));
  const kept=[...parked];clearLobbyApproaches(entries,kept);
  assert.deepEqual(kept,parked);
  const cut=W.kerbCuts(D.bays);
  for(const x of [401,415,427,440,461,473,479,523,541])assert.ok(cut(x,917.1,roads[19],.1));
  for(const t of parked){
    const {x,z,s}=t;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    const long=Math.abs(Math.sin(s))>.707;
    clear(x,z,long?5.08:2.26,long?2.26:5.08,t);
    for(const u of [-1.05,1.05])for(const v of [-2.45,0,2.45]){
      const X=x+v*Math.sin(s)+u*Math.cos(s),Z=z+v*Math.cos(s)-u*Math.sin(s);
      check(X,Z);
      assert.ok(W.roadGap(X,Z)>.01&&eastLift(X,Z)>.1,[X,Z].join());
      assert.ok(![...entries,...lowBlocks,sevenRoof(ground)].some(b=>W.inside(b.p,X,Z)));
    }
  }
  const hump=speedHumps(roads,roadH,[]).find(q=>q.r===roads[623]);
  assert.equal(hump.count,8);
  assert.equal(hump.d,43.5);
  assert.ok(!yihuBrickLift(hump.x,hump.z));
  assert.ok(!speedHumps(roads,roadH,[[hump.x,hump.z,2.75]]).some(q=>q.r===roads[623]));
  for(const z of [870.2,916,920])assert.ok(yihuBrickLift(501.3,z)>.14);
});

for(const compact of [true,false])test((compact?'compact':'full')+' keeps the palms, canopies and vented doors clear of vehicles',()=>{
  const cells={},walls=[],tops=[],visors=[],boxes=[];
  const borders=[],lintel=[],sleeves=[],ropes=[],cases=[[],[]];
  class Panels extends W.Buf{
    constructor(m){super();this.material=m}
    quad(a,b,c,d,n,uv,col,...rest){
      if(this.material==='hedge'&&a[0]>=464.68&&a[0]<=474.82&&Math.abs(a[2]-914.427)<1){
        assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
        const [x,y,z]=b.map((v,i)=>v-a[i]),[X,Y,Z]=c.map((v,i)=>v-a[i]);
        assert.ok((y*Z-z*Y)*n[0]+(z*X-x*Z)*n[1]+(x*Y-y*X)*n[2]>0);
        if(n[1]>.9)borders.push([a,b,c,d]);
      }
      if(this.material==='plain'&&col[0]===.386&&Math.abs(a[2]-924.047)<.001){
        assert.equal(n[2],-1);
        lintel.push([a,b,c,d]);
      }
      if(this.material==='metal'&&a[0]>492.5&&a[0]<497.1&&Math.abs(a[2]-875.866)<.09){
        const i=Number(a[0]>495),x=i?496.14:493.54;
        for(const [X,Y,Z] of [a,b,c,d]){
          assert.ok(Math.abs(X-x)<.947&&Z<875.866-.0525&&n[2]===-1);
          assert.ok(Y-ground(x,875.866)>.765&&Y-ground(x,875.866)<1.877);
        }
        cases[i].push(col);
      }
      if(this.material==='metal'){
        if(a[0]===498.301&&b[0]===498.301&&a[2]!==b[2])ropes.push([a,b,c,d]);
        if(Math.abs(a[0]-498.301)<.055&&a[2]>876&&a[2]<900&&a[2]===b[2]&&b[1]>a[1]&&n[1]===0)
          sleeves.push([a,b,c,d]);
      }
      super.quad(a,b,c,d,n,uv,col,...rest);
    }
  }
  const part=(_,x,y,z)=>{check(x,z);assert.ok(Number.isFinite(y))};
  const site={...W,compact,tops,walls,mats:{yihuBond:{}},cyl:part,ball:part,
    buf:m=>cells[m]??=new Panels(m),solid:(x,z,w,d)=>{
      check(x,z);clear(x,z,w,d);assert.ok(W.roadGap(x,z)>.19);
    },box:(m,x,y,z,w,h,d,c)=>{
      part(m,x,y,z);
      assert.ok(w>0&&h>0&&d>0);
      if(m==='metal'&&w===.094&&h===.222)visors.push([x,z+d*.5]);
      boxes.push({x,z,c});
    }};
  for(const t of towers)oneTower(site,t,[]);
  const items=yihuEast(site,compact);
  assert.deepEqual(tops,[sevenRoof(ground)]);
  // Notice, 5 and 8 must be above the top rail and below the roof.
  assert.equal(lintel.length,1+10+13);
  for(const [x,y] of lintel.flat()){
    const h=y-ground(505.671,924.796);
    assert.ok(x>505.2&&x<506.2&&h>2.167&&h<2.45);
  }
  assert.ok(walls.some(([x,z,X,Z])=>z===Z&&Math.abs(z-925.491)<.001&&x-X>.7));
  assert.deepEqual(cases.map(q=>q.length),[15,17]);
  assert.equal(sleeves.length,8*6*8);
  assert.equal(ropes.length,70);
  for(const [i,[a,b,c,d]] of ropes.entries()){
    assert.ok(a[2]>b[2]&&c[1]>b[1]&&d[1]>a[1]);
    if(i%10){
      assert.deepEqual(ropes[i-1][1],a);
      assert.deepEqual(ropes[i-1][2],d);
    }
  }
  assert.equal(boxes.filter(b=>b.c==='#eba925').length,7);
  assert.equal(items.filter(t=>t.k===1).length,6);
  assert.equal(borders.length,32);
  for(let i=0;i<32;i+=2){
    const low=borders[i],high=borders[i+1];
    for(const [row,h,prior] of [[low,.417,borders[i-2]],[high,.543,borders[i-1]]]){
      for(const [x,y,z] of row)assert.ok(Math.abs(y-ground(x,914.427)-h)<1e-6);
      if(i)assert.deepEqual([row[0],row[3]],[prior[1],prior[2]]);
    }
    assert.ok(low[0][2]>low[3][2]&&low[3][2]===high[0][2]);
  }
  assert.equal(items.filter(t=>t.k===5).length,11);
  assert.equal(visors.length,33);
  assert.ok(boxes.some(b=>b.x===430.02&&b.c==='#b1c54a'));
  assert.ok(walls.some(([x,z,X,Z])=>x===430.291&&z===914.578&&X===431.38&&Z===916.534));
  const tub=boxes.find(b=>b.c==='#934938'&&b.x>480&&b.x<483);
  const red=parked.find(t=>t.x===485.2);
  assert.ok(red.x-tub.x>3.45&&red.z-tub.z>.52&&red.s<0);
  for(const {k,x,z} of items){
    check(x,z);
    assert.ok(W.roadGap(x,z)>.34);
    if(k===1)assert.ok(visors.every(([X,Z])=>Math.abs(x-X)>.64||z-Z>.37));
    if(k!==2)clear(x,z,k===5?.89:.372,k===5?1.896:.372);
  }
  for(const [a,b,c,d] of walls)clear((a+c)/2,(b+d)/2,Math.abs(c-a),Math.abs(d-b));
  for(const b of Object.values(cells)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
