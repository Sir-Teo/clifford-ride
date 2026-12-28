import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {luyiSiteIndex} from '../luyi-site.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {nineCourt,nineLift,luyiNine} from '../luyi-nine.js';
import {tenthCourt,tenthGardens} from '../luyi-courts.js';
import {westEnds} from '../luyi-west.js';
import {westWall} from '../luyi-west-plan.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,rows=luyiSiteIndex(D,W),compact=compactLuyi(roofs,W).houses;
const homes=[...rows.values()].filter(t=>t.westEnd);
const zone=D.zones.find(([s])=>s==='祈福新邨绿怡居');
const bounds=[D.estate[0],zone[3]].map(p=>W.pts(p));
const court=t=>nineCourt(t,ground)??tenthCourt(t,ground);
function check(x,z){
  assert.ok(bounds.every(p=>W.inside(p,x,z)),[x,z].join());
  assert.ok(W.roadGap(x,z)>1.18&&!nineLift(x,z),[x,z,W.roadGap(x,z)].join());
}

test('five west pairs keep all original corners, facing streets and front doors',()=>{
  assert.deepEqual(homes.map(t=>t.westEnd.id),[582,590,663,671,699,720,739,760,785,788]);
  let n=0;
  for(const [roof,t] of compact){
    if(!t.westEnd)continue;
    const {id,x,z,X,Z,i,other}=t.westEnd;
    assert.deepEqual(t,rows.get(D.buildings[id]));
    assert.equal(homes.find(u=>u.westEnd.id===other).westEnd.other,id);
    assert.deepEqual([roof.p[i],roof.p[(i+1)%6]],[[x,z],[X,Z]]);
    for(const p of roof.p)check(...p);
    assert.ok(roof.top-t.base>13.18);
    const plan=qingluPlan(roof.p,{luyi:t});
    assert.equal(plan[t.door.edge].cells[t.door.bay],'stair');
    for(let j=0;j<6;j++)if(westWall(t,j)){
      assert.equal(rowWall(t,j,13),null);
      assert.ok(rowWall({...t,westEnd:null},j,13));
      assert.ok(plan[j].endWall&&plan[j].cells.every(c=>c==='solid'));
      n++;
    }
  }
  assert.equal(n,12);
  const buildings=D.buildings.slice(),b=buildings[720]=buildings[720].slice();
  b[4]=b[4].slice();
  b[4][0]--;
  const changed=luyiSiteIndex({...D,buildings},W);
  assert.ok(!changed.get(b)?.westEnd&&!changed.get(buildings[699])?.westEnd);
  const roads=D.roads.slice();
  roads[8]=D.roads[7];
  assert.ok(![...luyiSiteIndex({...D,roads},W).values()].some(t=>t.westEnd));
});

function details(){
  let quads=0,boxes=0;
  const fits=[],lights=new Set(),solids=[],hoods=[];
  const env={ground,fits,solid:(...p)=>solids.push(p),box(m,x,y,z,w,h,d,c,a=0){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z+v*Math.cos(a)-u*Math.sin(a);
      check(X,Z);
      if(h>2.8)assert.ok(y<ground(X,Z)&&y+h>ground(X,Z)+2.3);
    }
    boxes++;
  },buf:m=>({quad(a,b,c,d,n,uv,tint,id){
    for(const p of [a,b,c,d])check(p[0],p[2]);
    const [x,y,z]=b.map((q,i)=>q-a[i]),[X,Y,Z]=c.map((q,i)=>q-a[i]);
    assert.ok((y*Z-z*Y)*n[0]+(z*X-x*Z)*n[1]+(x*Y-y*X)*n[2]>0,[m,a,b,c].join());
    if(m==='dquPane'){
      assert.ok(n[0]<-.99&&Number.isInteger(id)&&!lights.has(id));
      lights.add(id);
    }
    if(n[1]>.99)hoods.push(a);
    quads++;
  }})};
  const plants=westEnds(env,homes,court);
  return {solids,plants,lights,boxes,quads,fits,hoods};
}

test('forty lights and five complete screens face the avenue inside the two polygons',()=>{
  const {solids,plants,lights,boxes,quads,fits,hoods}=details();
  assert.deepEqual([lights.size,hoods.length,fits.length],[40,2,8]);
  assert.ok(24*boxes+4*quads<8900);
  for(const [k,x,y,z] of fits){
    assert.equal(k,3);
    assert.ok(Math.abs(x+109.2)<.01);
    check(x,z);
  }
  const partitions=solids.filter(([, ,w])=>w===.328);
  assert.equal(partitions.length,5);
  for(const {westEnd:e} of homes){
    const [x,z]=e.sign>0?[e.x,e.z]:[e.X,e.Z];
    assert.equal(partitions.filter(([X,Z,w,d])=>Math.abs(X-x)<w/2&&
      Math.abs(Z+e.sign*d/2-z)<.001).length,1);
  }
  assert.equal(plants.filter(t=>t.k===1).length,11);
  for(const {x,z,k,s} of plants){
    check(x,z);
    const r=k===1?s*3.45:s;
    for(const i of [-1,1])for(const j of [-1,1])
      assert.ok(bounds.every(p=>W.inside(p,x+i*r,z+j*r)));
  }
});

test('the paired seats, tall palms and low walls leave every gate and parked car clear',()=>{
  const {solids,plants}=details();
  const gates=homes.map(court);
  const env={...W,ground,night:[],fits:[],tops:[],mats:{},buf:()=>new W.Buf(),box(){},solid(){},cyl(){}};
  const cars=[...luyiNine(env,true,compact.values()),...tenthGardens(env,[...compact.values()])]
    .filter(t=>t.k===4&&t.x< -95);
  assert.ok(cars.length>=12);
  const palms=plants.filter(t=>t.k===1);
  for(const t of palms){
    for(const [X,Z,k] of D.items)if(k<=2)assert.ok(Math.hypot(X/10-t.x,Z/10-t.z)>2.49);
  }
  assert.deepEqual([solids.length,solids.filter(([, ,w])=>w===.49).length],[21,6]);
  for(const [x,z,w,d] of solids){
    const distance=(X,Z)=>Math.hypot(Math.max(0,Math.abs(X-x)-w/2),Math.max(0,Math.abs(Z-z)-d/2));
    for(const g of gates){
      assert.ok(distance(g.e.x,g.e.z)>1.32);
      assert.ok(distance(g.x,g.z)>1.32);
    }
    for(const t of palms)assert.ok(distance(t.x,t.z)>.44);
    for(const t of cars){
      const side=Math.abs((x-t.x)*Math.cos(t.s)-(z-t.z)*Math.sin(t.s));
      const along=Math.abs((x-t.x)*Math.sin(t.s)+(z-t.z)*Math.cos(t.s));
      const c=Math.abs(Math.cos(t.s)),s=Math.abs(Math.sin(t.s));
      assert.ok(side>1.07+(w*c+d*s)/2||along>2.42+(w*s+d*c)/2,[x,z,t.x,t.z].join());
    }
  }
});
