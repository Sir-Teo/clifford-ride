import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {busWalk} from '../school-bus-walk.js';
import {busWalkY,steps,classWalkY} from '../school-yard-plan.js';
import {academyLift,academyBlocked,upperWestY} from '../academy-site.js';
import {gateWalkLift} from '../school-apron.js';
import {gatePlant} from '../college-gates.js';
import {collegeApron} from '../college-road.js';
import {collegeVerge} from '../college-corner.js';
import {schoolPlant} from '../academy-front.js';
import {roadIndex,roadLift,segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {ground,D,roads}=W,west=D.academy.west,road=roads[409];
const {roadH}=roadIndex(roads);
const lift=(x,z)=>academyLift(x,z,ground,null,null,west);
const floor=(x,z)=>ground(x,z)+(collegeApron(x,z)?.148:Math.max(lift(x,z),roadLift(roadH,x,z,W.roadY)));
const walls=[],paving=[],beds=[],rims=[];
const solid=(x,z,w,d)=>walls.push([x,z,w,d]);
busWalk({ground,lin:W.lin,solid,box(m,x,y,z,w,h,d){
  if(x>272.5&&m==='plain')rims.push([x,y,z,w,h,d]);
},buf:m=>({quad(a,b,c,d,n,uv,col,seed,shade){
  if(m==='pave')paving.push([a,b,c,d]);
  if(m==='plain'&&shade&&a[0]>272.5)beds.push({a,b,c,d,n,shade});
}})},upperWestY,solid);

// Find the north edge of the road from the survey polyline, including
// the rounded junction between successive segments near the wider ramp.
function kerb(x){
  const gap=z=>Math.min(...road.p.slice(1).map((b,i)=>segmentDistance(x,z,road.p[i],b)))-road.w/2;
  let z=-184;
  while(z< -171&&gap(z)>0)z+=.25;
  assert.ok(gap(z)<=0);
  let lo=z-.25,hi=z;
  for(let i=0;i<16;i++){
    const m=(lo+hi)/2;
    if(gap(m)>0)lo=m;
    else hi=m;
  }
  return lo;
}

test('both bus approaches meet road 409 across their widths, including the outer corners',()=>{
  for(const [left,right] of [[263,267],[274,276.6]])for(let i=0;i<=80;i++){
    const x=left+(right-left)*i/80,z=kerb(x);
    const roadY=W.roadY(road.c);
    assert.ok(Math.abs(lift(x,z)-roadY)<.002,[x,z]);
    assert.ok(Math.abs(floor(x,z-.002)-floor(x,z+.002))<.003);
    assert.equal(busWalkY(x,z+.05,ground,upperWestY),undefined);
    const ends=paving.filter(([a,,c])=>x>=a[0]&&x<=c[0]).map(([,b,c])=>
      b[2]+(c[2]-b[2])*(x-b[0])/(c[0]-b[0]));
    const overlap=Math.max(...ends)-z;
    assert.ok(overlap>=0&&overlap<.05,[x,z,overlap]);
  }
});

test('Gate 5 apron, classroom walk and both ends of the level yard have continuous grades',()=>{
  for(const [x,start] of [[265,-302.5],[275.4,-306.45]]){
    const apron=x===265?.148:gateWalkLift(x,start);
    assert.ok(Math.abs(busWalkY(x,start,ground,upperWestY)-ground(x,start)-apron)<1e-6);
    const end=kerb(x)+.15;
    for(let z=start-.2;z<end;z+=.05){
      assert.ok(Math.abs(floor(x,z+.05)-floor(x,z))<.018,[x,z]);
      if(z>=-286&&z<=-202)assert.ok(Math.abs(floor(x,z)-(x===265?upperWestY:classWalkY))<1e-6);
    }
  }
  for(const quad of paving)for(const [x,y,z] of quad)
    assert.ok(Math.abs(floor(x,z)-y)<.003,[x,y,z]);
});

test('the two through lanes and cross paths clear the caps, planted beds and transplanted trees',()=>{
  // Gate 5 moves its avenue trees before schoolPlant adjusts the verge.
  const trees=D.items.filter(([x,z,k])=>k<=2&&x>2450&&x<2850&&z>=-3200&&z<=-1690)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>{
      collegeVerge(t);
      return !gatePlant(t)&&!schoolPlant(t)&&!academyBlocked(t,west);
    });
  assert.ok(trees.some(t=>t.x>261&&t.x<263));
  assert.ok(walls.some(([x])=>x>272.5&&x<275)&&walls.some(([x])=>x>275.4));
  function clear(x,z){
    for(const [u,v,w,d] of walls)
      assert.ok(Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))>.36,[x,z,u,v]);
    for(const t of trees)assert.ok(Math.hypot(t.x-x,t.z-z)>.6,[x,z,t.x,t.z]);
  }
  for(const x of [265,275.4]){
    const end=kerb(x);
    for(let z=-306.45;z<end;z+=.1)clear(x,z);
  }
  // Step down between the beds and out into the yard, one riser at a time.
  for(const z of steps.at)for(let x=270;x<276.7;x+=.05){
    clear(x,z);
    assert.ok(Math.abs(floor(x+.05,z)-floor(x,z))<.045,[x,z]);
  }
  for(let z=-264;z<=-204;z+=10)for(let x=273.2;x<276.7;x+=.1)clear(x,z);
});

test('the tiled planter bases meet the slope beyond the south end of the yard',()=>{
  assert.equal(rims.length,16);
  assert.equal(beds.length,4*rims.length);
  assert.ok(beds.some(({a})=>a[2]> -202));
  for(const {a,b,c,d,n,shade} of beds){
    const [x,y,z]=a;
    assert.ok(y<=floor(x,z)&&d[1]>floor(x,z));
    assert.ok(b[1]<=floor(b[0],b[2])&&c[1]>floor(b[0],b[2]));
    assert.ok((b[0]-x)*n[2]-(b[2]-z)*n[0]>0);
    assert.ok(shade[0]>shade[3]&&shade[1]>shade[2]);
    assert.ok(rims.some(([u,v,t,w,,depth])=>[c,d].every(([X,Y,Z])=>
      Math.abs(X-u)<w/2&&Math.abs(Z-t)<depth/2&&Y===v)));
  }
});
