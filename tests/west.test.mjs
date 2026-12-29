import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {westModel,makeWest,westBlocked,westLift,westMap} from '../west.js';
import {mapFootprints} from '../ride-charts.js';
import {siteBuildings} from '../hupan-site.js';
import {westRowShell} from '../west-front-row.js';

W.setData(raw); W.prepRoads();
const {D,ground}=W;
const tops=[],walls=[],boxes=[],meshes={};
const items=makeWest({...W,tops,walls,box:(...args)=>boxes.push(args),solid(){},cyl(){},
  buf:k=>meshes[k]??=new W.Buf()});

test('The west overlay matches the two original records and all three roads',()=>{
  assert.equal(D.west.old.length,2);
  assert.equal(D.west.plan.length,8);
  assert.equal(westModel(D),D);
  for(const input of [{},{...raw,roads:[]},
    ...[20,243,474].map(i=>({...raw,roads:raw.roads.with(i,null)})),
    ...[5768,5769].map(i=>({...raw,buildings:raw.buildings.with(i,null)}))])
    assert.equal(westModel(input),input);
});

test('Eight west roofs agree in the renderer, terrain, map and planner',()=>{
  assert.deepEqual(tops.map(t=>t.floors),[1,4,1,9,5,1,3,2]);
  assert.ok(tops.every(t=>t.west&&t.top>t.lo));
  const terrain=siteBuildings(D);
  for(const old of D.west.old)assert.ok(!terrain.includes(old));
  for(const b of D.west.plan)assert.ok(terrain.includes(b));
  for(const polys of [mapFootprints(W),mapFootprints({...W,tops})]){
    const rings=polys.map(p=>JSON.stringify(p));
    for(const b of D.west.plan)assert.equal(rings.filter(r=>r===JSON.stringify(W.pts(b[4]))).length,1);
    for(const b of D.west.old)assert.ok(!rings.includes(JSON.stringify(W.pts(b[4]))));
  }
  for(const {p} of tops){
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let d=0;d<=1;d+=.5/Math.hypot(X-x,Z-z)){
        const a=x+d*(X-x),b=z+d*(Z-z);
        assert.ok(W.roadGap(a,b)>2.65,'pavement at '+[a,b]);
        assert.ok(!tops.some(t=>t.p!==p&&W.inside(t.p,a,b)));
      }
    }
  }
  for(const [,x,y,z,w,h,d] of boxes)assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0);
  for(const b of Object.values(meshes))assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
});

test('West garden beds and the two ranks of cars leave the street and buildings clear',()=>{
  const cars=items.filter(t=>t.k===4);
  assert.equal(cars.length,17);
  for(const {x,z,k,s} of items){
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
    if(k!==4)continue;
    for(const along of [-2.29,2.29])for(const across of [-.89,.89]){
      const u=x+along*Math.sin(s)+across*Math.cos(s),v=z+along*Math.cos(s)-across*Math.sin(s);
      assert.ok(W.roadGap(u,v)>1.9,'clear of the kerb at '+[u,v]);
      assert.ok(!tops.some(t=>W.inside(t.p,u,v)));
      assert.ok(westLift(u,v,ground)>.06,'paving at '+[u,v]);
    }
  }
  const conflicts=raw.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>
    t.x> -1010&&t.x< -800&&t.z> -120&&t.z<80&&!westBlocked(t)&&tops.some(s=>W.inside(s.p,t.x,t.z)));
  assert.deepEqual(conflicts,[]);
  for(const [x,z] of W.roads[243].p)assert.equal(westLift(x,z,ground),0);
  assert.equal(westMap.circles.length,2);
});

test('The paved apron meets the diagonal wall and the bike reaches the treads',()=>{
  // Walk from SE to NW across the splayed approach to the middle door.
  for(let z=-91;z< -71;z+=.25){
    const x=-837+(-71-z)*23/21;
    for(let a=x+.01;a< -811;a+=.35)
      assert.ok(westLift(a,z,ground)>=.089);
  }
  // At the south end of the low connector the first step is above the paving.
  const stairBoxes=boxes.filter(([m,x,y,z,w,h,d])=>m==='plain'&&Math.abs(w-3.84)<.001&&d===.34);
  assert.ok(stairBoxes.length>=5);
  for(const [,x,y,z,,h] of stairBoxes)
    assert.ok(Math.abs(ground(x,z)+westLift(x,z,ground)-y-h)<.005,'step centre at '+[x,z]);
});

test('the building across from the yard keeps both door approaches and the long pavement free',()=>{
  const {p}=tops.at(-1);
  assert.equal(tops.filter(t=>westRowShell(t,D)).length,1);
  assert.equal(westRowShell(tops.at(-1),{}),false);
  assert.equal(westRowShell({...tops.at(-1),p:p.slice().reverse()},D),false);
  assert.ok(boxes.some(([m,x,,z,w])=>m==='plain'&&w===147&&x===-1013.5&&z===-78.75));
  for(const [x,z] of p)assert.ok(W.inside(W.pts(raw.estate[0]),x,z));
  const planters=boxes.filter(([m,x,,z])=>m==='hedge'&&z===-65.37&&x< -940);
  assert.ok(planters.length>10);
  for(const x of [-1078.6,-1059,-951.64]){
    for(let z=-73;z< -61.55;z+=.2){
      assert.equal(westLift(x,z,ground),.115);
      assert.ok(westBlocked({x,z}));
      assert.ok(!planters.some(([,X,,Z,w,,d])=>Math.abs(x-X)<w/2+.46&&Math.abs(z-Z)<d/2+.46));
    }
    assert.equal(westLift(x,-55.78,ground),0);
  }
  for(let x=-1087;x<=-940;x+=.5){
    assert.equal(westLift(x,-69.5,ground),.115);
    assert.ok(westBlocked({x,z:-69.5}));
  }
  assert.equal(items.filter(p=>p.k===1&&p.z===-65.37).length,4);
});
