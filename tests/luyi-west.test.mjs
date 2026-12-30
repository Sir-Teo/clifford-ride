import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {luyiSiteIndex} from '../luyi-site.js';
import {compactLuyi,rowWall} from '../luyi-compact.js';
import {nineCourt,nineLift,luyiNine} from '../luyi-nine.js';
import {roadIndex} from '../navigation.js';
import {signSites} from '../street-signs.js';
import {courtSigns,courtPoles} from '../cuiyi-signs.js';
import {nineProfile} from '../luyi-nine.js';
import {firstCourt,pairWalk} from '../luyi-one.js';
import {tenthCourt,tenthGardens} from '../luyi-courts.js';
import {luyiFoot,westEnds} from '../luyi-west.js';
import {westWall} from '../luyi-west-plan.js';
import {qingluPlan} from '../qinglu-elevation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,rows=luyiSiteIndex(D,W),compact=compactLuyi(roofs,W).houses;
const homes=[...rows.values()].filter(t=>t.westEnd);
const zone=D.zones.find(([s])=>s==='祈福新邨绿怡居');
const bounds=[D.estate[0],zone[3]].map(p=>W.pts(p));
const court=t=>nineCourt(t,ground)??tenthCourt(t,ground)??firstCourt(t,ground);
function check(x,z){
  assert.ok(bounds.every(p=>W.inside(p,x,z)),[x,z].join());
  assert.ok(W.roadGap(x,z)>1.18&&!nineLift(x,z),[x,z,W.roadGap(x,z)].join());
}

test('nine west pairs keep all original corners, facing streets and front doors',()=>{
  assert.deepEqual(homes.map(t=>t.westEnd.id),[457,459,461,462,534,543,545,547,582,590,663,671,699,720,739,760,785,788]);
  let n=0;
  for(const [roof,t] of compact){
    if(!t.westEnd)continue;
    const {id,x,z,X,Z,i,other}=t.westEnd;
    assert.deepEqual(t,rows.get(D.buildings[id]));
    assert.equal(homes.find(u=>u.westEnd.id===other).westEnd.other,id);
    assert.deepEqual([roof.p[i],roof.p[(i+1)%roof.p.length]],[[x,z],[X,Z]]);
    for(const p of roof.p)check(...p);
    assert.ok(roof.top-t.base>13.18);
    const plan=qingluPlan(roof.p,{luyi:t});
    assert.equal(plan[t.door.edge].cells[t.door.bay],'stair');
    for(let j=0;j<plan.length;j++)if(westWall(t,j)){
      assert.equal(rowWall(t,j,13),null);
      assert.ok(rowWall({...t,westEnd:null},j,13));
      assert.ok(plan[j].endWall&&plan[j].cells.every(c=>c==='solid'));
      n++;
    }
  }
  assert.equal(n,28);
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

test('seventy-two lights and nine complete screens face the avenue inside the two polygons',()=>{
  const {solids,plants,lights,boxes,quads,fits,hoods}=details();
  assert.deepEqual([lights.size,hoods.length,fits.length],[72,4,40]);
  assert.ok(24*boxes+4*quads<19200);
  for(const [k,x,y,z] of fits){
    assert.equal(k,3);
    assert.ok(homes.some(t=>{
      const e=t.westEnd;
      if(!e.jamb)return false;
      const {dx,dz,length}=t.edges[e.step],[X,Z]=e.jamb;
      return Math.hypot(X+dx*length/2-x,Z+dz*length/2-z)<.01;
    }));
    check(x,z);
  }
  const partitions=solids.filter(([, ,w])=>w===.328);
  assert.equal(partitions.length,9);
  for(const {westEnd:e} of homes){
    const [x,z]=e.sign>0?[e.x,e.z]:[e.X,e.Z];
    assert.equal(partitions.filter(([X,Z,w,d])=>Math.abs(X-x)<w/2&&
      Math.abs(Z+e.sign*d/2-z)<.001).length,1);
  }
  assert.equal(plants.filter(t=>t.k===1).length,11);
  for(const {x,z,k,s} of plants){
    check(x,z);
    const r=k===1?s*3.45:k===0?6*s:s;
    for(const i of [-1,1])for(const j of [-1,1])
      assert.ok(bounds.every(p=>W.inside(p,x+i*r,z+j*r)));
  }
});

test('the lawn opens to the shelter and stops short of the seats and gardens',()=>{
  const {solids}=details();
  for(let x=-109.5;x< -79.2;x+=.17){
    assert.ok(luyiFoot(x,33.9));
    for(const [X,Z,w,d] of solids)
      assert.ok(Math.abs(x-X)>w/2+.46||Math.abs(33.9-Z)>d/2+.46);
  }
  for(const p of [[-77.84,32.99],[-89.84,29.83],[-85.17,31.06],[-104,36],[-71,34]])
    assert.ok(!luyiFoot(...p));
});

test('the paired seats, tall palms and low walls leave every gate and parked car clear',()=>{
  const {solids,plants}=details();
  const gates=homes.map(court);
  const env={...W,ground,night:[],fits:[],tops:[],mats:{},buf:()=>new W.Buf(),box(){},solid(){},cyl(){}};
  const cars=[...luyiNine(env,true,compact.values()),...tenthGardens(env,[...compact.values()])]
    .filter(t=>t.k===4&&t.x< -54);
  assert.ok(cars.length>=35);
  const palms=plants.filter(t=>t.k===1);
  for(const t of palms){
    for(const [X,Z,k] of D.items)if(k<=2)assert.ok(Math.hypot(X/10-t.x,Z/10-t.z)>2.49);
  }
  assert.deepEqual([solids.length,solids.filter(([, ,w])=>w===.49).length],[35,8]);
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

test('the new walls leave the angled branch to 457 and the Second Street drive open',()=>{
  const {solids,plants}=details();
  const turn=court(homes.find(t=>t.westEnd.id===457));
  pairWalk({quad(a,b,c,d){
    for(const [x,z,w,h] of solids)assert.ok(x+w/2<=a[0]||x-w/2>=c[0]||
      z+h/2<=a[2]||z-h/2>=c[2]);
  }},turn,ground);
  const lawn=plants.filter(t=>t.x< -100&&Math.abs(t.z)<6);
  assert.equal(lawn.length,30);
  for(const {x,z,s} of lawn){
    assert.ok(x-s> -110.77&&z+s<6.04);
    for(const [X,Z,k] of D.items)if(k<2)assert.ok(Math.hypot(x-X/10,z-Z/10)>1);
  }
});

test('the west 2 hangs by the two bins with its face towards the entrance bend',()=>{
  const s=nineProfile(588),[x,z]=courtPoles(s).find(([x])=>x<0),posts=[],signs=[];
  courtSigns({...W,solid:(...a)=>posts.push(a),buf:()=>new W.Buf(),cyl(){},box(){},
    sign(_,X,Y,Z,a,w,h,p){if(X<0&&w===.87)signs.push({X,Y,Z,a,w,p})}},s);
  assert.equal(signs.length,1);
  const {X,Y,Z,a,w,p}=signs[0];
  const words=[],g=new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  p.draw(g,240,160);
  assert.deepEqual(words,['绿怡','2','MEADOWS','STREET','街']);
  assert.ok(posts.some(([u,v])=>u===x&&v===z)&&bounds.every(q=>W.inside(q,x,z)));
  assert.ok(x> -110.86&&x< -109.3&&z>11.06&&W.roadGap(x,z)>1);
  for(const u of [-w/2,w/2]){
    assert.ok(bounds.every(q=>W.inside(q,X+u*Math.cos(a),Z-u*Math.sin(a))));
  }
  assert.ok(Y>ground(x,z)+2.7&&Math.cos(a)>.89&&Math.sin(a)<-.2);
  for(const b of [-108.83,-108.14])assert.ok(Math.abs(b-x)>.72);
  const sites=signSites(W.roads,roadIndex(W.roads).roadH).filter(t=>t.name===s.name);
  assert.ok(sites.some(t=>t.meadows&&t.x===x&&t.z===z));
  assert.ok(!sites.some(t=>t.x===-118));
});
