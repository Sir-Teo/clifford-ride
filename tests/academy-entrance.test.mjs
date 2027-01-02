import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {academyDriveGrade,walkAxis} from '../academy-drive-grade.js';
import {academyEntrance} from '../academy-entrance.js';
import {academyLift} from '../academy-site.js';
import {schoolGatehouses,clearSchoolRoofs} from '../landmarks.js';
import {gate} from '../academy-entrance-plan.js';
import {xueyuanSouth} from '../xueyuan-south.js';

W.setData(data);
W.prepRoads();
const {roads,D,terr,ground,at}=W,r=roads[409],ring=W.pts(D.estate[0]);
const grid={...terr,H:Float32Array.from(terr.h,y=>y/20)};
xueyuanSouth(D,grid,W.box);
const prior=grid.H.slice(),current=terr.H;
assert.ok(academyDriveGrade(D,grid,W.box));

test('the approach uses only the matching school and street profile inside 祈福新邨',()=>{
  for(const stale of [{...D,academy:null},{...D,roads:[]},{...D,roads:D.roads.with(409,D.roads[408])}]){
    const H=prior.slice();
    assert.equal(academyDriveGrade(stale,{...grid,H},W.box),false);
    assert.deepEqual(H,prior);
  }
  assert.equal(academyDriveGrade(D,grid,W.box),false);
  let count=0;
  for(let i=0;i<grid.H.length;i++)if(grid.H[i]!==prior[i]){
    const x=i%grid.nx*12-2350,z=Math.floor(i/grid.nx)*12-1900;
    const delta=grid.H[i]-prior[i];
    assert.ok(x>=254&&x<=278&&z>=-196&&z<=-112);
    assert.equal(current[i],grid.H[i]);
    assert.ok(delta> -1.7&&delta<.66);
    // Check the full support of the changed vertices, including each
    // neighbouring triangle in each of the four adjacent cells.
    for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++)assert.ok(W.inside(ring,x+a,z+b));
    count++;
  }
  assert.equal(count,17);
});

function profile(H){
  let grade=0,cross=0;
  terr.H=H;
  for(let d=0;d<r.len-2;d+=.1){
    const point=(d,v)=>{const [x,z,a,b]=at(r,d);return [x-b*v,z+a*v]};
    cross=Math.max(cross,Math.abs(ground(...point(d,-2.75))-ground(...point(d,2.75)))/5.5);
    for(const v of [-2.75,-.69,0,.69,2.75]){
      const p=point(d,v),q=point(d+2,v);
      const delta=Math.abs(ground(...p)-ground(...q));
      grade=Math.max(grade,delta/Math.hypot(q[0]-p[0],q[1]-p[1]));
    }
  }
  return {grade,cross};
}

test('both bends flatten without moving 学院路, the classroom footings or the centre walk',()=>{
  try{
    const old=profile(prior),now=profile(current);
    assert.ok(old.grade>.28&&old.cross>.09&&now.grade<.145&&now.cross<.105);
    const unchanged=(x,z)=>{
      terr.H=prior;
      const h=ground(x,z);
      terr.H=current;
      assert.equal(ground(x,z),h,[x,z]);
    };
    for(const id of [767,5776]){
      const p=W.pts(D.buildings[id][4]);
      for(const [i,[x,z]] of p.entries()){
        const [X,Z]=p[(i+1)%p.length];
        for(let j=0;j<100;j++)unchanged(x+(X-x)*j/100,z+(Z-z)*j/100);
      }
    }
    for(let d=360;d<495;d+=.25)unchanged(...at(roads[192],d));
    for(let d=0;d<=roads[584].len;d+=.1)unchanged(...at(roads[584],d));
  }finally{terr.H=current}
});

for(const compact of [false,true])test('entrance signs, gatehouses, both yellow boxes and unobstructed drives in '+(compact?'compact':'full'),()=>{
  const mesh={},signs=[],posts=[],objects=[];
  const site={...W,compact,sign:(...v)=>signs.push(v),solid:(...v)=>posts.push(v),
    V:(...p)=>p,beam(){},box:(...v)=>objects.push(v),ball:(...v)=>objects.push(v),cyl:(...v)=>objects.push(v),
    buf:k=>mesh[k]??=new W.Buf()};
  academyEntrance({...site,D:{...D,academy:null}},schoolGatehouses);
  assert.equal(posts.length,0);
  academyEntrance(site,schoolGatehouses);
  for(const [,x,y,z] of objects)assert.ok(Number.isFinite(y)&&W.inside(ring,x,z));
  const front=signs.filter(q=>q[4]===-Math.PI/2&&q[5]>1);
  assert.deepEqual(front.map(s=>s[0]),['祈福英语实验学校','CLIFFORD SCHOOL','','']);
  assert.ok(front[0][3]<front[2][3]&&front[2][3]<front[1][3]);
  assert.equal(signs.filter(s=>s[0]==='2号门').length,1);
  // The upper bar has openwork crosses on both sides of the footpath.
  // Leave the opening free at every height, including the folded tips.
  const crosses=mesh.metal;
  assert.ok(crosses.ni/3>1300&&crosses.ni/3<2400);
  for(let i=0;i<crosses.nv;i++){
    const [x,y,z]=crosses.P.subarray(i*3,i*3+3);
    assert.ok(Number.isFinite(y)&&Math.abs(z-walkAxis(x))>1.96);
  }
  for(const [mat,x,y,z,w,h,d] of objects){
    if(mat!=='metal'||Math.abs(x-gate.x)>.5||Math.abs(z-gate.z)>3.7)continue;
    assert.ok(Math.abs(z-walkAxis(x))-(d??0)/2>1.82);
  }
  // Two rows of palms, inside the existing oval of turf. A broad walk
  // passes between them without crossing any of the new collision walls.
  const trunks=posts.filter(([x,z,w,d])=>x>265&&w===.54&&d===.54);
  assert.equal(trunks.length,6);
  assert.equal(trunks.filter(([x,z])=>z<walkAxis(x)).length,3);
  const crowns=[[-165.78,4.31],[-161.66,4.39],[-157.72,3.72],[-149.51,3.88],[-146.02,4.35],[-143.46,4.12]];
  for(const [x,z] of trunks.sort((a,b)=>a[1]-b[1])){
    assert.ok(((x-268)/3.7)**2+((z+155)/12)**2<.95);
    // Match the six crown bases in the CA flyover after accounting for
    // the flared foot and taper above the cylindrical part of the trunk.
    const [Z,H]=crowns.shift();
    assert.ok(Math.abs(Z-z)<.01);
    assert.ok(objects.some(([m,X,,v,r,h])=>m==='plain'&&X===x&&v===z&&r===.217&&Math.abs(h+.96-H)<.01));
  }
  const grass=mesh.westPaver;
  assert.equal(grass.ni/3,280);
  for(let i=0;i<grass.nv;i++){
    const [x,y,z]=grass.P.subarray(3*i,3*i+3);
    assert.ok(x>246.79&&x<256.21&&Math.abs(z-walkAxis(x))<1.741);
    assert.ok(Math.abs(y-ground(x,z)-.122)<.0001);
  }
  const [X,Z]=at(r,9),[northX,northZ]=at(r,r.len-9);
  const paint=mesh.kerb;
  let yellow=0,other=0;
  for(let i=0;i<paint.nv;i++){
    const [x,y,z]=paint.P.subarray(3*i,3*i+3);
    assert.ok(Number.isFinite(y)&&W.inside(ring,x,z));
    if(paint.C[i*4+1]<paint.C[i*4+2]*2)continue;
    if(z< -155){
      assert.ok(Math.hypot(x-northX,z-northZ)<3.1&&Math.abs(y-ground(x,z)-.145)<.031);
      other++;
      continue;
    }
    assert.ok(Math.hypot(x-X,z-Z)<3.2);
    yellow++;
  }
  assert.ok(yellow>350&&other>350);
  const plants=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>t.k<=2);
  clearSchoolRoofs(plants);
  for(const [x,z,w,d] of posts){
    for(const t of plants)assert.ok(Math.abs(t.x-x)>w/2+.36||Math.abs(t.z-z)>d/2+.36);
    for(let j=0;j<r.len;j+=.2){
      const [X,Z]=at(r,j);
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-X)-w/2),Math.max(0,Math.abs(z-Z)-d/2))>r.w/2);
    }
  }
  for(let x=246.8;x<274;x+=.1)for(const u of [-.69,.69]){
    const z=walkAxis(x)+u;
    if(x<264)assert.ok(academyLift(x,z,ground)>=.116);
    for(const [a,b,w,d] of posts)assert.ok(Math.abs(a-x)>w/2+.55||Math.abs(b-z)>d/2+.55);
  }
});
