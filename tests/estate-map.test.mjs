import test from 'node:test';
import assert from 'node:assert/strict';
import {toScreen,toWorld,clampView,zoomAt,inRing,estateMap} from '../estate-map.js';
import {paneRatio} from '../map-pane.js';
import {stale,sheetSize} from '../drive-hud.js';
import baked from '../data/map.json' with {type:'json'};

const box=[-1500,1500,-1000,1000],near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,a+' '+b);

test('a point survives the trip to the glass and back',()=>{
  const v={x:120,z:-340,s:1.7};
  for(const [x,z] of [[0,0],[-900,700],[120,-340]]){
    const [X,Z]=toWorld(v,390,844,...toScreen(v,390,844,x,z));
    near(X,x);near(Z,z);
  }
  // North is up and east is right.
  const [a,b]=toScreen(v,390,844,121,-341);
  assert.ok(a>195&&b<422);
});
test('zooming keeps the ground under the finger',()=>{
  const v={x:10,z:20,s:1},before=toWorld(v,800,600,200,150);
  zoomAt(v,800,600,200,150,2.5,box,6);
  assert.equal(v.s,2.5);
  const after=toWorld(v,800,600,200,150);
  near(before[0],after[0]);near(before[1],after[1]);
});
test('the view stays on the estate at any zoom',()=>{
  const v=clampView({x:9000,z:-9000,s:.0001},box,390,844,6);
  assert.deepEqual([v.x,v.z],[1500,-1000]);
  assert.ok(v.s>.05&&v.s*3000<390);
  assert.equal(clampView({x:0,z:0,s:99},box,390,844,6).s,6);
});
test('a phone map keeps to its pixel budget',()=>{
  const r=paneRatio(390,844,3,900000);
  assert.ok(390*844*r*r<=900001&&r>1);
  assert.equal(paneRatio(390,844,3,9e9),2);
});

class Path{ops=[];moveTo(...p){this.ops.push(p)}lineTo(...p){this.ops.push(p)}closePath(){}}
const pts=f=>{const o=[];for(let i=0;i<f.length;i+=2)o.push([f[i]/10,f[i+1]/10]);return o};
const drawn=()=>{const list=[];return {list,stroke(p){list.push([this.lineWidth,p,this.strokeStyle])},fill(p){list.push([0,p,this.fillStyle])}}};
test('the survey map holds the estate, its districts and every street in view',()=>{
  const map=estateMap({D:baked.D,pts,roads:baked.roads,roofs:[],make:()=>new Path()});
  assert.ok(map.inside(290,-152)&&!map.inside(-1400,-900));
  assert.ok(map.zones.some(z=>z.zh==='绿怡居')&&map.streets.some(s=>s.zh==='学院路'));
  const g=drawn();map.ground(g,-9999,9999,-9999,9999,1,2,3);
  const have=new Set(g.list.flatMap(([,p])=>p.ops.map(String)));
  let count=0;
  for(const r of baked.roads)if(r.c<11&&r.p.length>1&&map.inside(...r.p[0])){count++;for(const q of r.p)assert.ok(have.has(String(q)),'street '+r.i)}
  assert.ok(count>250,String(count));
  // A tile is skipped only when none of it can be seen.
  const part=drawn();map.ground(part,200,500,-300,0,1,2,3);
  const some=new Set(part.list.flatMap(([,p])=>p.ops.map(String)));
  assert.ok(part.list.length<g.list.length);
  for(const r of baked.roads)if(r.c<11)for(const [x,z] of r.p)if(x>200&&x<500&&z>-300&&z<0)assert.ok(some.has(x+','+z));
});
test('a ring test respects concave corners',()=>{
  const ring=[[0,0],[10,0],[10,10],[5,5],[0,10]];
  assert.ok(inRing(ring,2,2)&&!inRing(ring,5,8));
});
test('the little map is redrawn before its edge can show',()=>{
  const at={x:0,z:0,zoom:.95,key:1};
  assert.equal(stale(null,0,0,.95,1),true);
  assert.equal(stale(at,20,-20,.95,1),false);
  assert.equal(stale(at,0,0,.62,1),true);assert.equal(stale(at,0,0,.95,2),true);
  // The disc reaches 150 px from the walker in the direction of travel.
  let x=0;while(!stale(at,x,0,.95,1))x+=.1;
  assert.ok(x*.95+150<=sheetSize/2+.1);
});
