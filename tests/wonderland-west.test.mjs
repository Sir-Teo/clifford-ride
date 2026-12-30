import {westRing,westCourtLift,openWest} from '../wonderland-west-plan.js';
import {westArcade} from '../wonderland-west-court.js';
import {wonderCourtRing,openWonderCourt} from '../wonderland-court.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {isWonderland,shoppingCentre} from '../architecture.js';
import {wonderlandWest,wonderlandWestCuts,blocksWonderlandWest} from '../wonderland-west.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const mall=data.buildings[925],p=W.pts(mall[4]),top=30.079+shoppingCentre.height;
const boxes=[],quads=[],signs=[],SHOPS=[],patches=[],rails=[],barriers=[];
wonderlandWest({p,top},{
  beam:(...a)=>rails.push(a),solid:(...a)=>barriers.push(a),
  box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),patch:(...a)=>patches.push(a),
  buf:m=>({quad:(...a)=>quads.push([m,...a])}),ground:W.ground,lin:W.lin,SHOPS
});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);

test('west shop thresholds step with the grade and the relocated sign faces the road',()=>{
  assert.ok(isWonderland(mall));
  assert.deepEqual(p.slice(2,4),[[259.2,-828.4],[261.4,-628.7]]);
  const doors=[],seeds=[];
  for(const [,x,y,z,w,h,d,,yaw] of boxes){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0&&y+h<=top);
  }
  for(const [m,A,B,C,D,N,uv,tint,seed] of quads){
    assert.ok([A,B,C,D,N,uv,tint].flat(2).every(Number.isFinite));
    const [x,y,z]=B.map((v,k)=>v-A[k]),[a,b,c]=D.map((v,k)=>v-A[k]);
    assert.ok(N[0]*(y*c-z*b)+N[1]*(z*a-x*c)+N[2]*(x*b-y*a)>0,
      `reversed ${m} face at ${A}`);
    if(!['glass','foyer','streetWindow'].includes(m))continue;
    assert.ok(N[0]<-.99 && !W.inside(p,A[0],A[2]) && !W.inside(p,C[0],C[2]));
    if(m==='glass')seeds.push(seed);
    if(m==='streetWindow')for(const [u,v] of uv)assert.ok(u>=0 && u<4 && v>=0 && v<=1);
    const h=A[1]-W.ground((A[0]+B[0])/2,(A[2]+B[2])/2);
    if(h<.2){
      assert.ok(h>.09 && b>2.6 && z>2);
      doors.push(A[2]);
    }
  }
  assert.equal(new Set(doors).size,17);
  assert.ok(seeds.length>15 && seeds.every(s=>Number.isInteger(s)&&s>=0&&s<65536));
  assert.equal(new Set(seeds).size,seeds.length);
  assert.ok((boxes.length+rails.length)*12+quads.length*2<12000);
  assert.deepEqual(signs.map(a=>a[0]),['COFFEE','潮流服饰','遇见小面']);
  const [name,x,y,z,yaw]=signs.at(-1);
  assert.equal(name,'遇见小面');
  assert.ok(Math.abs(z+673)<.15 && Math.sin(yaw)<-.99 && y>W.ground(x,z)+4);
  assert.deepEqual(SHOPS,[[name,x,z,Math.sin(yaw),Math.cos(yaw)]]);
});

test('the flared branch meets road 282, then runs seven metres wide to the west wall',()=>{
  const lane=quads.filter(([m])=>m==='lane');
  const [,L,R]=lane[0];
  for(const [x,,z] of [L,R])assert.ok(Math.abs(W.roadGap(x,z))<.05);
  near(R[2]-L[2],16.4);
  for(const [i,[,A,B,C,D]] of lane.entries()){
    if(i){
      assert.deepEqual(A,lane[i-1][4]);
      assert.deepEqual(B,lane[i-1][3]);
    }
    for(const [x,y,z] of [A,B,C,D])near(y,W.ground(x,z)+.155);
    near((A[2]+B[2])/2,-747);
    assert.ok(C[2]-D[2]<=B[2]-A[2] && C[2]-D[2]>=7);
  }
  const [,,,[x,,r],[u,,l]]=lane.at(-1);
  near(r-l,7);
  assert.ok(W.inside(p,x,r) && W.inside(p,u,l));
  assert.ok(!quads.some(([m])=>m==='paint')); // black and yellow lane dividers
  for(const [,x,y,z,w] of boxes){
    if(x>257.7 && x<259.5 && Math.abs(z+747)<w/2+3.4)
      assert.ok(y-W.ground(x,z)>4.3);
  }
});

test('the unnumbered fashion stair has two clear flights and a shared landing',()=>{
  const risers=quads.filter(([m,A,B,,,n])=>m==='plain'&&n[0]===-1&&B[2]-A[2]>8&&A[2]<-790);
  assert.equal(risers.length,12);
  const z=-793.2;
  for(const [,A,B,C,D] of risers){
    assert.ok(A[0]>=253&&A[0]<258);
    near((A[2]+B[2])/2,z);
    near(westCourtLift(A[0],z),(A[1]+D[1])/2-W.ground(A[0],A[2]));
    near(C[1]-B[1],D[1]-A[1]);
  }
  assert.equal(rails.filter(([m])=>m==='metal').length,4);
  const open=(x,z)=>!barriers.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.4&&Math.abs(z-b)<d/2+.4);
  const floor=(x,q)=>W.ground(x,q)+westCourtLift(x,q);
  for(const q of [z-1.79,z+1.86]){
    for(let x=241.77;x<258.39;x+=.27){
      assert.ok(open(x,q));
      assert.ok(Math.abs(floor(x+.27,q)-floor(x,q))<.125);
    }
    for(const [x,v,k] of data.items)if(x>=2410&&x<2596&&Math.abs(v/10-q)<1.2&&k<3)
      assert.ok(blocksWonderlandWest({x:x/10,z:v/10,k}));
  }
  for(let q=z-1.79;q<z+1.87;q+=.12){
    assert.ok(open(258.39,q));
    near(westCourtLift(258.39,q),1.45);
  }
  assert.ok(!open(255,z)&&!open(259,z));
  for(let q=z-8;q<z+8;q+=.25){
    assert.ok(open(252,q));
    near(westCourtLift(252,q),.082);
  }
  for(const [x,q] of [[240.8,z],[260,z],[255,z+5],[255,z-5]])near(westCourtLift(x,q),0);
});

test('the apron cuts only the east kerb and clears planting and parked cars',()=>{
  const shut=W.kerbCuts(wonderlandWestCuts),road=W.roads[282];
  for(const z of [-757,-754,-750,-747,-742,-740,-737]){
    const x=237.6+(z+696.5)*1.3/166.9;
    assert.equal(shut(x+3.88,z,road,-.05),Math.abs(z+747)<8);
    assert.equal(shut(x-3.88,z,road,-.05),false);
  }
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(blocksWonderlandWest);
  assert.ok(items.some(({x,z})=>x===243.4 && z===-746.7));
  assert.deepEqual(items.filter(t=>t.k===4).map(t=>t.z).sort((a,b)=>a-b),[-754.1,-741.7]);
  assert.ok(items.every(({k})=>k<3||k===4));
  assert.equal(blocksWonderlandWest({x:235,z:-747,k:0}),false);
  assert.equal(blocksWonderlandWest({x:244,z:-735,k:0}),false);
});

test('two runs of paving meet the apron without overlapping it',()=>{
  assert.equal(patches.length,3);
  const [apron,north,south]=patches;
  assert.equal(north[1],p[2][1]);
  assert.equal(north[3],apron[1]);
  assert.equal(apron[3],south[1]);
  assert.equal(south[3],p[3][1]);
  for(const [x,z,u,v,px,draw,h] of patches){
    const w=u-x,d=v-z;
    assert.ok(w>0 && d>0 && Math.max(w,d)*px<=2048 && h>0 && h<.155);
    const rect=(x,z,w,d)=>assert.ok(Number.isFinite(x+z) && w>0 && d>0);
    draw({fillRect:rect,strokeRect:rect,save(){},restore(){},transform(){}},w,d);
  }
});

test('both arcade recesses coexist with the original tower outline and separate ceilings',()=>{
  const footprint=westRing(wonderCourtRing(p)),roof=westRing(p,true);
  const walls=p.map((a,i)=>[...a,...p[(i+1)%p.length]]);
  openWonderCourt(walls);
  openWest(walls);
  openWest(walls);
  assert.deepEqual(walls,footprint.map((a,i)=>[...a,...footprint[(i+1)%footprint.length]]));
  assert.ok(!W.inside(footprint,478,-635));
  for(const x of [261,270,275,280,290,299]){
    assert.ok(W.inside(p,x,-747));
    for(const z of [-752,-748,-745,-741]){
      assert.ok(!W.inside(footprint,x,z)&&!W.inside(roof,x,z));
      near(westCourtLift(x,z),z===-752&&x<290?(x===261?.155+.082/3:.237):.155);
    }
  }
  assert.ok(W.inside(roof,284,-737)&&!W.inside(footprint,284,-737));
  for(const [x,z] of [[284,-735.5],[302,-747],[269,-755],[279,-738]]){
    assert.ok(W.inside(footprint,x,z)&&W.inside(roof,x,z));
    near(westCourtLift(x,z),0);
  }
  const other=p.slice(1);assert.strictEqual(westRing(other),other); // unrelated polygons
});

test('bridge, signs, treeline and bollards leave two continuous lanes to the sphere line',()=>{
  const pieces=[],faces=[],blocks=[],words=[],posts=[];
  const trees=westArcade({ground:W.ground,lin:W.lin,buf:m=>({quad:(...q)=>faces.push([m,...q])}),
    box:(...v)=>pieces.push(v),sign:(...v)=>words.push(v),cyl:(...v)=>posts.push(v),
    solid:(...v)=>blocks.push(v)},top);
  for(const [m,a,b,c,d,n,coords,tint] of faces){
    assert.ok([a,b,c,d,n,coords,tint].flat(2).every(Number.isFinite));
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((v,i)=>v-a[i]);
    assert.ok(n[0]*(y*w-z*v)+n[1]*(z*u-x*w)+n[2]*(x*v-y*u)>0,'winding '+m+' '+a);
  }
  for(const [,x,y,z,w,h,d] of pieces){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&d>0&&h>0&&y+h<=top);
  }
  for(const z of [-748.6,-745.35])for(const [x,Z,w,d] of blocks)
    assert.ok(x-w/2>=290||Math.abs(z-Z)>d/2+.32,'lane clear at '+[x,z]);
  assert.equal(blocks.filter(([x,z])=>x===292).length,5);
  assert.equal(trees.length,5);
  const stripes=faces.filter(([m,a,b])=>m==='pave'&&a[2]===-754&&b[2]===-750.5);
  assert.equal(stripes.length,60);
  for(const [i,[,a,b,c,d,,,colour]] of stripes.entries()){
    if(i){
      const prev=stripes[i-1];
      assert.deepEqual(a,prev[4]);assert.deepEqual(b,prev[3]);
      assert.notDeepEqual(colour,prev[7]);
    }
    assert.ok(d[0]>a[0]&&c[0]>b[0]);
    for(const [x,y,z] of [a,b,c,d])near(y,W.ground(x,z)+westCourtLift(x,z));
  }
  const lips=faces.filter(([m,a,b,c,d,n])=>m==='plain'&&a[2]===-750.5&&n[2]===1);
  assert.equal(lips.length,15);
  for(const [,a,b,c,d] of lips){
    for(const [x,y,z] of [c,d])near(y-.004,W.ground(x,z)+westCourtLift(x,z));
    for(const [x,y,z] of [a,b])near(y+.012,W.ground(x,z)+westCourtLift(x,z+.01));
  }
  const trough=pieces.find(([m,x,,z])=>m==='metal'&&x===281.6&&z===-751.13);
  near(trough[2]+.05,W.ground(281.6,-751.13)+.237);
  const troughWall=blocks.find(([x,z])=>x===281.6&&z===-751.13);
  near(trough[6],troughWall[3]);
  assert.ok(troughWall[1]-troughWall[3]/2>-752+.285);
  const pendants=posts.filter(([,x,,z,r])=>z===-753.14&&r===.221);
  assert.equal(pendants.length,2);
  for(const [,x,y,z] of pendants)assert.ok(y-W.ground(x,z)>2.2);
  assert.equal(faces.filter(([m,a,,,d,n])=>m==='metal'&&n[0]===-1&&a[0]===298.18&&d[1]===34.81).length,30);
  assert.ok(words.some(([s])=>s==='名家五街')&&words.some(([s])=>s==='Ⓟ  学院路'));
  const letters=[];
  const g=new Proxy({fillText:t=>letters.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  for(const [s,,,,,,,{draw}] of words)if(!s)draw(g,620,490);
  assert.match(letters.join(''),/祈祈福福食食街街/);
  assert.ok(letters.includes('5')&&letters.includes('2.2m')&&letters.includes('3'));
  const triangles=pieces.length*12+faces.length*2+posts.reduce((n,c)=>n+4*c[7],0)+words.length*2;
  const caps=faces.filter(([m,a,b,c,d,n])=>m==='plain'&&n[1]===1&&Math.abs(d[0]-a[0]-.268)<1e-6);
  assert.equal(caps.length,19);
  assert.ok(triangles<7744,String(triangles));
});
