import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {clearLobbyApproaches} from '../tower-entry.js';
import {drivePlan} from '../yihu-drive-plan.js';
import {yihuOneWall} from '../yihu-one-plan.js';
import {oneTower} from '../yihu-one.js';
import {blocksTravelLane,roadIndex,segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads,ground}=W,estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const towers=entries.filter(t=>[1125,1127].includes(t.lobby.yihuDrive));
const {cars,paint}=D.yihuDrive;
const parked=cars.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const {roadH}=roadIndex(roads);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const cut=W.kerbCuts(D.bays);
function carGap(x,z,t){
  const c=Math.cos(t.s),s=Math.sin(t.s),u=x-t.x,v=z-t.z;
  return Math.hypot(Math.max(0,Math.abs(u*c-v*s)-1.2),Math.max(0,Math.abs(u*s+v*c)-2.6));
}

test('only two matching 30-storey rings flank the interior drive',()=>{
  assert.equal(drivePlan(D),D);
  const raw={...D,yihuDrive:null};
  assert.equal(drivePlan(raw),raw);
  assert.deepEqual(towers.map(t=>t.lobby.yihuDrive),[1125,1127]);
  for(const {p,lobby:e} of towers){
    const west=e.yihuDrive===1125;
    assert.equal(p.length,27);
    assert.equal(e.edge,0);
    assert.ok(Math.abs(e.x-(west?199.05:256.95))<.001);
    assert.ok(e.dx>.999);
    for(const q of p)inside(...q);
    assert.deepEqual(p.flatMap((q,i)=>yihuOneWall(i,e.yihuDrive)?[i]:[]),
      west?[0,2,3,4,5,6]:[0,21,22,23,24,25]);
  }
  for(const i of [19,330]){
    const r=roads[i];
    for(let d=0;d<r.len;d+=.25){
      const [x,z,a,b]=W.at(r,d);
      for(const s of [-r.w/2,0,r.w/2])inside(x+s*b,z-s*a);
    }
  }
});

test('four outward-facing cars per side stand behind the cut kerbs',()=>{
  assert.equal(parked.length,11);
  assert.ok(cars.every(row=>D.items.includes(row)&&paint.has(row)));
  assert.deepEqual(cars.slice(0,4).map(row=>paint.get(row).parkModel),[3,4,0,0]);
  assert.ok(!D.bays.some(([x,z])=>x>1810&&x<2790&&z>8990&&z<9200));
  const actual=[...parked];
  clearLobbyApproaches(entries,actual);
  assert.deepEqual(actual,parked);
  for(const [j,t] of parked.entries()){
    const {x,z,s}=t;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    if(j<8){
      assert.ok(Math.abs(x-227.9)>5);
      assert.equal(s,j<4?1.57:-1.57);
      assert.ok(cut(j<4?225.15:230.65,z,roads[330],.1));
      assert.ok(Math.abs(z-903.5-2.7*(j%4))<.001);
    }
    for(const a of [-2.6,0,2.6])for(const b of [-1.2,0,1.2]){
      const X=x+a*Math.sin(s)+b*Math.cos(s),Z=z+a*Math.cos(s)-b*Math.sin(s);
      inside(X,Z);
      assert.ok(W.roadGap(X,Z)>.01,[X,Z].join());
      assert.ok(!towers.some(t=>W.inside(t.p,X,Z)));
      assert.ok(parked.every(other=>t===other||carGap(X,Z,other)>.09));
    }
  }
});

for(const compact of [true,false])test('four lights per balcony, supported tyres and both island entrances, compact='+compact,()=>{
  const walls=[],pads=[],items=[];
  const box=(m,x,y,z,w,h,d,c,a=0)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(x+y+z));
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2])
      inside(x+i*Math.cos(a)+j*Math.sin(a),z-i*Math.sin(a)+j*Math.cos(a));
  };
  for(const t of towers){
    const panels=[new Map(),new Map()],lights=[[],[]];
    let faces=0;
    const buf=m=>({quad(a,b,c,d,n,uv){
      ++faces;
      assert.ok(uv.flat().every(Number.isFinite));
      assert.ok(n.every(Number.isFinite));
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(y<=t.top+.001);
      }
      if((m==='shoreLens'||m==='metal')&&Math.abs(a[2]-916.41)<.09&&Math.abs(Math.abs(a[0]-t.lobby.x)-2.19)<.09){
        const side=Number(a[0]>t.lobby.x),x=t.lobby.x+(side?2.19:-2.19);
        const [X,Y,Z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i]);
        const dot=(Y*w-Z*v)*n[0]+(Z*u-X*w)*n[1]+(X*v-Y*u)*n[2];
        assert.ok(dot>0&&Math.abs(Math.hypot(...n)-1)<1e-6);
        assert.ok(n[1]>=0&&n[0]*(a[0]-x)+n[2]*(a[2]-916.41)>=0);
        lights[side].push([m,Math.round(1000*(a[1]-ground(x,916.41)))]);
      }
      if(m==='lane'&&n[1]>.99)pads.push([a,b,c,d].map(([x,,z])=>[x,z]));
      if(m==='foyer'&&a[1]>t.lo+6&&b[0]-a[0]>1.4){
        const floor=Math.floor((a[1]-t.lo)/3.1),row=panels[+(a[0]>t.lobby.x)];
        row.set(floor,(row.get(floor)||0)+1);
      }
    }});
    const check=(_,x,y,z)=>inside(x,z);
    oneTower({...W,compact,buf,box,ball:check,cyl:check,walls},t,items);
    assert.ok(faces<7650);
    for(const lamp of lights){
      assert.equal(lamp.length,43);
      const panes=lamp.filter(([m])=>m==='shoreLens');
      for(const y of [401,636])assert.equal(panes.filter(([,h])=>h===y).length,8);
      assert.equal(lamp.filter(([,h])=>h===748).length,3);
    }
    for(const row of panels)assert.deepEqual([...row.values()],Array(28).fill(4));
  }
  for(const [x,z,X,Z] of walls){
    inside(x,z);inside(X,Z);
    assert.ok(W.roadGap(x,z)>.09);
    assert.ok(parked.every(car=>carGap(x,z,car)>.06));
  }
  const paved=(x,z)=>assert.ok(pads.some(p=>W.inside(p,x,z)),[x,z].join());
  for(const t of parked)for(const i of [-1,1])for(const j of [-1,1]){
    const a=1.55*i,b=.89*j;
    paved(t.x+a*Math.sin(t.s)+b*Math.cos(t.s),t.z+a*Math.cos(t.s)-b*Math.sin(t.s));
  }
  const scooters=items.filter(t=>t.k===5);
  assert.equal(scooters.length,5);
  for(const t of items){
    inside(t.x,t.z);
    if(t.k===5)paved(t.x,t.z);
    assert.ok(parked.every(car=>carGap(t.x,t.z,car)>.1),[t.x,t.z].join());
  }
  function clear(x,z){
    paved(x,z);
    assert.ok(parked.every(car=>carGap(x,z,car)>.71));
    for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d])>.72);
  }
  for(const {lobby:e} of towers){
    const z=e.z+.94;
    for(const side of [-1,1]){
      const x=e.x+5.2*side;
      assert.ok(cut(x,917.1,roads[19],.1));
      for(let v=z;v<=917.09;v+=.075)clear(x,v);
      for(let u=0;u<=5.2;u+=.075)clear(e.x+u*side,z);
    }
  }
  for(const x of [213.27,242.67])for(let z=906.31;z<917.09;z+=.08){
    clear(x,z);
    assert.ok(scooters.every(t=>Math.hypot(x-t.x,z-t.z)>1.62));
  }
});
