import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {gardenAxis,gardenHeight} from '../oldyard-west.js';
import {makeYardPlatforms} from '../oldyard-platforms.js';
import {platforms,platformRings,gallery,frame,deck,oldYardModel,yardTrees,yardLook} from '../oldyard-site.js';
import {yardLinkPlan} from '../oldyard-link.js';
import {yardTrip} from '../oldyard-ride.js';

W.setData(data);
W.prepRoads();
const boxes=[],solids=[],roofs=[],mats={},night=[],beds=[],sprays=[];
const plants=makeYardPlatforms({...W,mats,night,box:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q),
  buf:m=>{
    const faces=[];
    if(m==='yardGlass')roofs.push(faces);
    if(m==='plain')return {quad:(...q)=>beds.push(q)};
    if(m==='dquFoliage')return {quad:(...q)=>sprays.push(q)};
    return {quad:(...q)=>faces.push(q)};
  }});
const runs=[...platforms,...gallery.slice(1).map((b,i)=>[gallery[i],b])];
const close=(x,y)=>Math.abs(x-y)<1e-6;
const footprint=([,x,,z,w,,d,,yaw=0])=>[x,z,w,d,yaw];
const corners=([x,z,w,d,yaw])=>[-1,1].flatMap(i=>[-1,1].map(j=>[
  x+Math.cos(yaw)*i*w/2+Math.sin(yaw)*j*d/2,z-Math.sin(yaw)*i*w/2+Math.cos(yaw)*j*d/2]));
function distance([x,z,w,d,yaw],X,Z){
  // Cull distant boxes before the full rotated clearance check.
  if(Math.abs(X-x)+Math.abs(Z-z)>w+d+4)return Infinity;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return Math.hypot(Math.max(0,Math.abs((X-x)*c-(Z-z)*s)-w/2),
    Math.max(0,Math.abs((X-x)*s+(Z-z)*c)-d/2));
}

test('yard activation depends on the five mapped roads and both surrounding footprints',()=>{
  assert.equal(oldYardModel(data).oldYard,true);
  assert.equal(data.oldYard,undefined);
  const stale=d=>assert.equal(oldYardModel(d),d);
  stale({...data,oldYard:null});
  for(const i of [538,286,726,333,724]){
    const r=data.roads[i];
    for(const q of [null,r.with(0,8),r.with(1,r[1]+1),r.with(3,0),r.with(5,r[5].with(0,r[5][0]+1))])
      stale({...data,roads:data.roads.with(i,q)});
  }
  for(const i of [925,5770]){
    const b=data.buildings[i],p=b[4];
    stale({...data,buildings:data.buildings.with(i,b.with(4,p.with(0,p[0]+1)))});
  }
  for(const hash of ['#platforms','#square'])assert.ok(Object.values(yardLook(hash)).every(Number.isFinite));
  assert.equal(yardLook('#elsewhere'),undefined);
});

test('three blue roof strips and the folded gallery span the platforms above working lights',()=>{
  assert.equal(platformRings.length,3);
  assert.equal(roofs.length,runs.length);
  assert.equal(night.length,1);
  assert.ok(night[0][0]===mats.yardLamp&&night[0][1]>night[0][2]);
  const lamps=boxes.filter(([m])=>m==='yardLamp');
  const glass=roofs.flat().map(q=>q.slice(0,4).map(([x,y,z])=>[x,z]));
  for(const [i,[a,b,w]] of runs.entries()){
    const {L,c,s,xy,yaw:angle}=frame(a,b);
    if(w)assert.deepEqual(platformRings[i],[xy(0,-w/2),xy(L,-w/2),xy(L,w/2),xy(0,w/2)]);
    const u=([x,y,z])=>(x-a[0])*c+(z-a[1])*s;
    // Permit a small separation where the higher gallery canopy begins.
    if(w){
      let exposed=0;
      for(let d=.025;d<5;d+=.05){
        const p=xy(L-d,0);
        if(!glass.some(ring=>W.inside(ring,...p)))exposed+=.05;
      }
      assert.ok(exposed<.3);
    }
    const points=roofs[i].flatMap(q=>q.slice(0,4)),heights=points.map(p=>p[1]);
    assert.ok(Math.min(...points.map(u))<.3&&Math.max(...points.map(u))>L-(w?4:.1));
    const lip=Math.min(...heights),lower=i===1||i===2;
    assert.ok(Math.max(...heights)-lip>.28);
    if(lower){
      assert.ok(lip<deck-1);
      for(const [x,y,z] of points){
        assert.ok(y-W.ground(x,z)>4.1&&y-W.ground(x,z)<6.3);
      }
    }else assert.ok(lip>deck+3);
    for(const q of roofs[i]){
      assert.ok(q.flat(2).every(Number.isFinite));
      assert.ok(close(Math.hypot(...q[4]),1)&&q[4][1]>.93);
    }
    const lights=lamps.filter(([,x,y,z,,,,,yaw])=>close(yaw,angle)&&
      u([x,y,z])>0&&u([x,y,z])<L&&(lower?y<lip-.16&&y>lip-.32:y<deck-.6&&y>deck-1));
    assert.ok(lights.length>=L/10);
  }
});

test('each pier and seating plinth is grounded, collidable and clear of the kerbs and vegetation',()=>{
  assert.deepEqual(plants,yardTrees);
  assert.ok(solids.length>60&&solids.some(q=>q[2]>4));
  for(const [,x,y,z,w,h,d,,yaw=0] of boxes)
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite)&&Math.min(w,h,d)>0);
  for(const q of solids){
    const [x,z,w,d]=q,g=W.ground(x,z);
    assert.ok(boxes.some(([,X,y,Z,W,h,D])=>close(X,x)&&close(Z,z)&&y<g&&y+h>g&&Math.abs(W-w)<.07&&Math.abs(D-d)<.07));
    for(const p of corners(q)){
      assert.ok(W.roadGap(...p)>1);
      assert.ok(!solids.some(other=>other!==q&&distance(other,...p)===0),'overlapping footings at '+p);
    }
    for(const t of plants)assert.ok(distance(q,t.x,t.z)>1.5);
  }
});

test('the approach lane passes under the northern span with full-width vehicle headroom',()=>{
  const road=W.roads[538],trip=yardTrip(W.roads);
  const structures=boxes.filter(q=>q[2]<deck).map(q=>[footprint(q),q[2]]);
  let covered=0;
  for(let d=8;d<=8+trip.length;d+=.25){
    const [x,z,c,s]=W.at(road,d);
    for(const q of solids)assert.ok(distance(q,x-s*road.w*.24,z+c*road.w*.24)>2.4);
    for(const side of [-.5,-.24,0,.24,.5]){
      const X=x-s*road.w*side,Z=z+c*road.w*side,level=W.ground(X,Z)+W.roadY(road.c);
      for(const [q,y] of structures){
        if(distance(q,X,Z)>.1)continue;
        assert.ok(y>level+5.2,'low obstruction at '+[X,Z]);
        if(side===.24)covered++;
      }
    }
  }
  assert.ok(covered>100);
});

test('the high northern roof leads onto a continuous elevated gallery and the plaza link',()=>{
  const floors=boxes.filter(([,x,y,z,w,h,d])=>Math.abs(y+h-deck)<.03&&w>2&&d>2).map(footprint);
  const barriers=boxes.filter(([,x,y,z,w,h])=>y+h>deck+.15&&y<deck+2.42).map(footprint);
  // Turn south through the opening in the last gallery railing and then east.
  for(const [a,b,w] of [runs[0],...runs.slice(3),[[375,-921.47],[375,-917.6]],[[375,-917.6],yardLinkPlan[0]]]){
    const {L,xy}=frame(a,b);
    for(let i=0;i<=Math.ceil(L*4);i++){
      const u=Math.min(i/4,L);
      assert.ok(floors.some(q=>distance(q,...xy(u,0))<.001),'deck gap at '+xy(u,0));
      if(w&&u<1)continue; // Rail across the western end.
      // Walk south of the strip centre to clear the transverse roof columns.
      const p=xy(u,w?.73:0);
      assert.ok(barriers.every(q=>distance(q,...p)>.62),'blocked at '+xy(u,0));
    }
  }
});

test('the two graded soil beds enclose the tree lines and the elevated planting stays behind the rail',()=>{
  // Match patch()'s two triangles in each apron cell. The apron and
  // planter grids don't coincide, so test the surface, not just grade.
  function apron(x,z){
    const u=(x-239)*53/157,v=(z+997)*36/106;
    const X=Math.floor(u),Z=Math.floor(v),r=u-X,t=v-Z;
    const g=(i,j)=>W.ground(239+(X+i)*157/53,-997+(Z+j)*106/36)+.085;
    return r+t<=1?g(0,0)*(1-r-t)+r*g(1,0)+t*g(0,1):
      g(1,1)*(r+t-1)+(1-r)*g(0,1)+(1-t)*g(1,0);
  }
  const soil=[];
  for(const q of beds){
    const corners=q.slice(0,4);
    for(const [x,y,z] of corners)assert.ok(W.roadGap(x,z)>1);
    if(corners.every(([x,y,z])=>close(y-W.ground(x,z),.157))){
      soil.push(corners.map(([x,y,z])=>[x,z]));
      const centre=corners[0].map((v,i)=>(v+corners[2][i])/2);
      for(const [x,y,z] of [...corners,centre])assert.ok(y>apron(x,z)+.04);
    }
  }
  for(const {x,z} of plants)assert.ok(soil.some(p=>W.inside(p,x,z)));
  const [a,b]=platforms[0],{s,c}=frame(a,b);
  assert.ok(sprays.length>0);
  for(const q of sprays){
    assert.ok(Math.abs(Math.hypot(...q[4])-1)<.001);
    for(const [x,y,z] of q.slice(0,4)){
      if(x<270){
        const {s,c,L}=frame(...gardenAxis),[X,Z]=gardenAxis[0];
        const v=-(x-X)*s+(z-Z)*c,u=(x-X)*c+(z-Z)*s;
        assert.ok(u>0&&u<L);
        if(y<gardenHeight){
          assert.ok(v>2.8&&v<4.8&&u<11);
          assert.ok(y>W.ground(x,z)+.68);
        }else assert.ok(Math.abs(v)<2.9&&y>gardenHeight+.34);
        continue;
      }
      const v=(x-a[0])*(-s)+(z-a[1])*c;
      assert.ok(v>2.53&&v<3.9);
      assert.ok(y>deck+.58&&y<deck+1.21);
    }
  }
});

test('the western garden leaves a clear approach and a continuous 108 m south aisle',()=>{
  const h=1.3295;
  for(let d=0;d<=108;d+=.25){
    const x=255+Math.sin(h)*d,z=-920.5-Math.cos(h)*d;
    for(const q of solids)assert.ok(distance(q,x,z)>2.4,'footing at '+[x,z]);
    if(d>14)continue;
    for(const q of boxes){
      if(distance(footprint(q),x,z)<1.6)
        assert.ok(q[2]-W.ground(x,z)>4.5,'headroom at '+[x,z]);
    }
  }
});
