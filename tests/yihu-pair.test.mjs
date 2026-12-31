import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {clearLobbyApproaches} from '../tower-entry.js';
import {blooms} from '../yihu-pair-garden.js';
import {pairPlan} from '../yihu-pair-plan.js';
import {yihuBrickLift} from '../yihu-junction.js';
import {lowBlocks} from '../yihu-plan.js';
import {yihuOneWall} from '../yihu-one-plan.js';
import {oneTower} from '../yihu-one.js';
import {blocksTravelLane,roadIndex,segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads,ground}=W,estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const towers=entries.filter(t=>[1126,1128].includes(t.lobby.yihuDrive));
const {pair:{cars},paint}=D.yihuDrive;
const parked=cars.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const {roadH}=roadIndex(roads);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const cut=W.kerbCuts(D.bays);
function carGap(x,z,t){
  const c=Math.cos(t.s),s=Math.sin(t.s),u=x-t.x,v=z-t.z;
  return Math.hypot(Math.max(0,Math.abs(u*c-v*s)-1.2),Math.max(0,Math.abs(u*s+v*c)-2.6));
}

test('the two street-level letters face south, with the 6座 end wall clear',()=>{
  assert.equal(pairPlan(D),D);
  assert.equal(pairPlan(data),data);
  assert.deepEqual(towers.map(t=>t.lobby.yihuDrive),[1126,1128]);
  for(const {p,lobby:e} of towers){
    const six=e.name==='6座';
    assert.equal(e.edge,0);
    assert.ok(Math.abs(e.x-(six?355.65:305.55))<.01&&e.dx>.999);
    assert.deepEqual(p.flatMap((q,i)=>yihuOneWall(i,e.yihuDrive)?[i]:[]),
      six?[0,2,3,4,5,6]:[0,20,21,22,23,24]);
    for(const q of p)inside(...q);
  }
  for(let z=870.2;z<=919.9;z+=.1)for(const x of [381.25,384,386.75])inside(x,z);
});

test('the thirteen parked vehicles stay clear of each other, buildings and actual travel lanes',()=>{
  assert.equal(cars.length,13);
  assert.ok(cars.every(row=>D.items.includes(row)&&paint.has(row)));
  assert.deepEqual(cars.slice(0,8).map(row=>row[3]),[157,157,-157,157,-157,-157,-157,-157]);
  assert.ok(!D.bays.some(([x,z])=>x>3700&&x<3950&&z>8780&&z<9190));
  const actual=[...parked];
  clearLobbyApproaches(entries,actual);
  assert.deepEqual(actual,parked);
  for(const [j,t] of parked.entries()){
    const {x,z,s}=t;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    if(j<8)assert.ok(cut(j<4?381.25:386.75,z,roads[331],.1));
    for(const a of [-2.6,0,2.6])for(const b of [-1.2,0,1.2]){
      const X=x+a*Math.sin(s)+b*Math.cos(s),Z=z+a*Math.cos(s)-b*Math.sin(s);
      inside(X,Z);
      assert.ok(W.roadGap(X,Z)>.01,[X,Z].join());
      assert.ok(![...entries,...lowBlocks].some(t=>W.inside(t.p,X,Z)));
      assert.ok(parked.every(other=>t===other||carGap(X,Z,other)>.09),[j,X,Z].join());
    }
  }
});

for(const compact of [true,false])test('both entrances, brick returns and scooter rows, compact='+compact,()=>{
  const pads=[],walls=[],signs=[],items=[];
  let glass=0,bricks=0;
  const buf=m=>({quad(a,b,c,d,n,uv){
    assert.ok(uv.flat().every(Number.isFinite)&&n.every(Number.isFinite));
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y));
      if(m==='yihuBond'){
        assert.ok(Math.abs(y-ground(x,z)-yihuBrickLift(x,z))<.0001,[x,y,z].join());
        assert.ok(W.roadGap(x,z)<.013);
      }
    }
    if(m==='lane'&&n[1]>.99)pads.push([a,b,c,d].map(([x,,z])=>[x,z]));
    if(m==='foyer'&&b[0]-a[0]>1.4&&a[1]>25.3)glass++;
    if(m==='yihuBond')bricks++;
  }});
  const box=(m,x,y,z,w,h,d,c,a=0)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(x+y+z));
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2])
      inside(x+i*Math.cos(a)+j*Math.sin(a),z-i*Math.sin(a)+j*Math.cos(a));
  };
  const check=(_,x,y,z)=>inside(x,z);
  for(const t of towers)oneTower({...W,mats:{},box,buf,compact,walls,cyl:check,ball:check,
    sign:(_,x,y,z,a)=>signs.push([x,z,a])},t,items);
  assert.equal(glass,28*2*4*2);
  assert.equal(bricks,15*9+14*6+6*3+6*3);
  assert.equal(signs.length,1);
  assert.ok(signs[0][0]<382.3&&Math.abs(signs[0][1]-875.314)<.001&&signs[0][2]===Math.PI);
  assert.equal(yihuBrickLift(384,891),0);
  assert.equal(yihuBrickLift(394,870),0);
  const paved=(x,z)=>assert.ok(pads.some(p=>W.inside(p,x,z)),[x,z].join());
  for(const t of parked)for(const i of [-1,1])for(const j of [-1,1]){
    const a=1.55*i,b=.89*j;
    paved(t.x+a*Math.sin(t.s)+b*Math.cos(t.s),t.z+a*Math.cos(t.s)-b*Math.sin(t.s));
  }
  for(const [a,b,c,d] of walls){
    inside(a,b);inside(c,d);
    for(const [x,z] of [[a,b],[c,d],[(a+c)/2,(b+d)/2]]){
      assert.ok(parked.every(car=>carGap(x,z,car)>.06),[x,z].join());
    }
    for(const x of [383.35,384.65])for(let z=870.2;z<920;z+=.28)
      assert.ok(segmentDistance(x,z,[a,b],[c,d])>.76);
  }
  const live=[...items];
  clearLobbyApproaches(entries,live);
  assert.equal(live.filter(t=>t.k===1).length,2);
  assert.equal(live.filter(t=>t.k===5).length,35);
  for(let z=905.1;z<917.1;z+=.1){
    paved(372,z);
    assert.ok(parked.every(car=>carGap(372,z,car)>.66));
  }
  for(const {x,z,k} of items){
    inside(x,z);
    if(k===5){
      paved(x,z);
      assert.ok(Math.abs(x-384)>3.14);
    }
    assert.ok(parked.every(car=>carGap(x,z,car)>.09),[x,z].join());
  }
});

test('pointed clusters overhang the two mouldings without widening either planter stop',()=>{
  for(const [x,z] of [[315.02,915.75],[349.19,916.307]]){
    const leaves=new W.Buf(),walls=[],foliage=[],boards=[];
    blooms({...W,walls,buf:()=>leaves,ball:(...v)=>foliage.push(v),
      box:(...v)=>boards.push(v)},x,z,true);
    assert.deepEqual(walls,[[x-.334,z,x+.334,z]]);
    assert.equal(foliage.length,1);
    assert.equal(boards.length,4);
    assert.ok(boards[2][4]>boards[0][4]&&boards[2][4]<boards[1][4]);
    const {P,N,ni,nv}=leaves;
    assert.equal(ni/3,252);
    const roots=new Map();
    let overhang=0;
    for(let i=0;i<nv;i++){
      const [u,h,v]=P.subarray(3*i,3*i+3),r=Math.hypot(u-x,v-z);
      inside(u,v);
      assert.ok(r<.5&&N[i*4+1]>90);
      assert.ok(h>boards[1][2]+boards[1][5]&&h<ground(x,z)+1.3);
      if(r>.395)overhang++;
      if(i%4===0){
        const key=[u,h,v].join();
        roots.set(key,(roots.get(key)||0)+1);
      }
    }
    assert.ok(overhang>10);
    assert.equal(roots.size,18);
    for(const count of roots.values())assert.equal(count,7);
  }
});
