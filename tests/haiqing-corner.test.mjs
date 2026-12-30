import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {haiqingBlocked} from '../haiqing-site.js';
import {segmentDistance} from '../navigation.js';
import {haiqingCorner} from '../haiqing-corner.js';
import {west,east,north,south,cornerRoof,cornerRing,cornerLift,cornerPlan,cornerLane,doorWalk,doors} from '../haiqing-corner-plan.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
const cells={},boxes=[],fittings=[],env={...W,walls:[],tops:[],canopyLamps:[],
  buf:m=>cells[m]??=new W.Buf(),box:(...args)=>boxes.push(args),
  cyl:(m,x,y,z)=>fittings.push([x,y,z]),V:(...args)=>args,
  beam:(m,a,b)=>fittings.push(a,b)};
const plants=haiqingCorner(env);

test('the separate louvred building at the end of 459 matches the map and a changed plan takes precedence',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.ok(D.haiqingCorner);
  assert.deepEqual(env.tops,[cornerRoof(ground)]);
  const i=map.footprints.findIndex(p=>p[0][0]===cornerRing[0][0]&&p[0][1]===north);
  assert.deepEqual(map.footprints[i],cornerRing);
  assert.equal(map.D.floorsByRoof[i],2);
  const absent={...D,haiqingCorner:false};
  const ring=cornerRing.flat().map(x=>Math.round(x*10));
  const existing={...absent,buildings:[...D.buildings,[2,0,'',0,ring]]};
  assert.equal(cornerPlan(existing),existing);
  assert.equal(cornerPlan(D),D);
  assert.ok(!cornerPlan({...absent,estate:[[1,2,3,4]]}).haiqingCorner);
  assert.ok(!cornerPlan({...absent,zones:[]}).haiqingCorner);
  assert.deepEqual(haiqingCorner({D:absent}),[]);
  assert.equal(env.tops[0].name,'');
  for(const i of [458,459,462,474]){
    const changed={...absent,roads:D.roads.with(i,D.roads[457])};
    assert.equal(cornerPlan(changed),changed);
  }
  for(const site of D.haiqing.sites){
    const apart=site.p.every(([x])=>x<west-2.7)||site.p.every(([x])=>x>east+2.7)||
      site.p.every(([,z])=>z<north-2.7)||site.p.every(([,z])=>z>south+2.7);
    assert.ok(apart);
  }
  for(const [x,z] of cornerRing){
    assert.ok(ground(x,z)>env.tops[0].lo&&ground(x,z)+6<env.tops[0].top);
    assert.ok(W.roadGap(x,z)>2.6);
  }
});

test('birds, four louvre levels, grilles, lanterns, cycles and beds fit the interior and existing batches',()=>{
  assert.equal(cells.tile.nv,16);
  assert.ok(cells.white.nv>=3000);
  assert.equal(cells.metal.nv,10096);
  assert.equal(env.canopyLamps.length,6);
  assert.equal(env.walls.length,32);
  assert.equal(plants.length,54);
  let vertices=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[3*i],P[3*i+2]);
  }
  assert.ok(vertices<16000&&boxes.length<350);
  for(const [,x,,z,w,h,d,,a=0] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const [x,y,z] of fittings){inside(x,z);assert.ok(Number.isFinite(y))}
  for(const {x,z} of plants){
    inside(x,z);
    assert.equal(cornerLift(x,z),0);
  }
});

test('both west doors and the private east lane have continuous paving clear of walls, vehicles and planting',()=>{
  const cuts=W.kerbCuts(D.bays);
  assert.ok(!cuts(-638.42,315.22,W.roads[459],0));
  assert.ok(cuts(-630.42,315.22,W.roads[459],0));
  assert.equal(cornerLift(-638.38,315.91),.247);
  assert.ok(cuts(-619.12,314.26,W.roads[462],0));
  assert.ok(cuts(-617.78,345.49,W.roads[474],0));
  assert.equal(cornerLift(-617.78,345.67),0);
  const near=D.items.filter(([X,Z,k,S])=>X>=-6440&&X<=-6110&&Z>=3090&&Z<=3520&&
    !haiqingBlocked({x:X/10,z:Z/10,k,s:S/100}));
  for(const [X,Z,k] of near)if(k<=2)assert.equal(cornerLift(X/10,Z/10),0);
  const {P,nv}=cells.kerb;
  function contact(x,z){
    // Intersect each top triangle and compare its elevation to surf().
    for(let i=0;i<nv;i+=4){
      const p=n=>P.subarray((i+n)*3,(i+n)*3+3);
      const [a,h,b]=p(0);
      for(let j=1;j<=2;j++){
        const [c,H,d]=p(j),[e,y,f]=p(j+1);
        const det=(c-a)*(f-b)-(d-b)*(e-a);
        if(det>=-1e-6)continue;
        const u=((x-a)*(f-b)-(z-b)*(e-a))/det;
        const v=((z-b)*(c-a)-(x-a)*(d-b))/det;
        if(u>=-1e-4&&v>=-1e-4&&u+v<1.0001)return h+u*(H-h)+v*(y-h);
      }
    }
  }
  // The wider strips below the bin row still carry the bay paint.
  for(let x=-632.45;x< -624.6;x+=.22)for(let z=315.17;z<319.83;z+=.13){
    const h=contact(x,z);
    assert.ok(Math.abs(h-ground(x,z)-.155)<.017,[x,z,h]);
  }
  function clear(x,z){
    inside(x,z);
    const lift=cornerLift(x,z);
    assert.ok(lift>=.155&&lift<=.247);
    assert.ok(Math.abs(ground(x,z)+lift-contact(x,z))<.029,x+','+z);
    for(const wall of env.walls)
      assert.ok(segmentDistance(x,z,wall.slice(0,2),wall.slice(2))>.54,wall.join());
    for(const [X,Z,k,S] of near){
      const dx=x-X/10,dz=z-Z/10,a=S/100;
      if(k===4)assert.ok(Math.abs(dx*Math.sin(a)+dz*Math.cos(a))>2.94||
        Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>1.59);
      else assert.ok(Math.hypot(dx,dz)>(k===2?S/100+.34:.64),[X,Z]);
    }
    for(const p of plants)assert.ok(Math.hypot(p.x-x,p.z-z)>.87);
  }
  for(let j=1;j<cornerLane.length;j++){
    const [z,l,r]=cornerLane[j-1],[Z,L,R]=cornerLane[j];
    for(let t=.001;t<1;t+=.009)for(const u of [-.65,0,.65]){
      const x=((l+r)*(1-t)+(L+R)*t)/2+u;
      clear(x,z+(Z-z)*t);
    }
  }
  for(const d of [-.38,0,.38]){
    for(let z=doorWalk[0][0]+.002;z<doors[1]+.48;z+=.095)clear(-638.38+d,z);
    for(const z of doors)for(let x=-638.38;x<west-.6;x+=.08)clear(x,z+d);
  }
});

test('the stepped wall, bowl and three bicycles stay out of the painted spaces and the lanes',()=>{
  const [f,g]=env.tops[0].p;
  assert.ok(g[1]-f[1]>14);
  assert.equal(boxes.filter(a=>a[4]===.593).length,7);
  assert.equal(boxes.filter(a=>a[4]===.223).length,3);
  const cycles=env.walls.slice(-3);
  for(const [x,z,X,Z] of cycles){
    assert.equal(z,Z);
    assert.ok(X-x>1.6&&X< -620.85);
    for(const a of [x,X])assert.equal(cornerLift(a,z),.155);
  }
  const d=env.walls.filter(([x,z])=>x>=-631&&x<=-629&&z>=316.7&&z<=318);
  assert.equal(d.length,8);
  const {P,nv}=cells.white;
  let paint=0;
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    if(Math.abs(y-ground(x,z)-.173)>.001)continue;
    assert.ok(Math.hypot(x+630.117,z-317.336)>.61);
    assert.equal(cornerLift(x,z),.155);
    paint++;
  }
  assert.equal(paint,36);
});

test('seven labels face lane 462 and the three visible blue bins have dark openings',()=>{
  const {P,nv}=cells.white;
  const labels=[],lips=[];
  for(let j=0;j<3*nv;j+=12){
    const [x,y,z,X,Y,Z]=P.subarray(j,j+6);
    if(x< -625||x> -620)continue;
    if(Math.abs(z-315.52)<.001&&Math.abs(Y-y-.338)<.001)labels.push(x+.169);
    if(Math.abs(z-315.552)<.001&&Math.abs(Z-z-.476)<.001)lips.push(x+.222);
  }
  assert.equal(labels.length,7);
  assert.equal(lips.length,3);
  for(const [i,x] of labels.entries())assert.ok(Math.abs(x+621.19+i*.557)<.001);
  for(const [i,k] of [0,2,3].entries())assert.ok(Math.abs(lips[i]-labels[k])<.001);
});

test('two yellow boxes and paired teeth stay clear of the crossing on 459',()=>{
  const counts=[0,0,0];
  for(const b of [cells.white,cells.laneIron])for(let k=0;k<b.nv;k++){
    const [x,y,z]=b.P.subarray(k*3,k*3+3);
    if(b===cells.white&&Math.abs(y-ground(x,z)-.166)>.001)continue;
    const d=-628-x;
    assert.ok(Math.abs(d-8.8)>2.7);
    assert.ok(Math.abs(z-311.4-d*.3/153.9)<3.75);
    assert.ok(Math.abs(y-ground(x,z)-.166)<.001);
    if(b===cells.laneIron)continue;
    counts[d<8?0:d<16?1:2]++;
  }
  assert.deepEqual(counts,[32,32,96]);
  assert.equal(cells.laneIron.nv,4);
});
