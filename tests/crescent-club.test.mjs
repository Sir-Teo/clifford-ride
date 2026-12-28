import test from 'node:test';
import assert from 'node:assert/strict';
import {clubLift} from '../club-parking.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {crescentModel,crescentMap,crescentLift,crescentBlocked,makeCrescent} from '../crescent-club.js';

W.setData(data);
W.prepRoads();
const D=crescentModel(W.D),walls=[],tops=[],mesh={},boxes=[],signs=[],patches=[];
const plants=makeCrescent({...W,D,walls,tops,buf:k=>mesh[k]??=new W.Buf(),
  box:(...a)=>boxes.push(a),cyl(){},ball(){},sign:(...a)=>signs.push(a),patch:(...a)=>patches.push(a)});
test('three joined volumes on the existing road bend, no source replacements',()=>{
  assert.equal(D.buildings,W.D.buildings);
  assert.equal(crescentModel(data).buildings,data.buildings);
  assert.equal(crescentModel(D),D);
  assert.deepEqual(makeCrescent({D:{}}),[]);
  for(const r of [14,20]){
    const stale={roads:structuredClone(data.roads)};
    stale.roads[r][5][0]++;
    assert.equal(crescentModel(stale),stale);
  }
  assert.equal(tops.length,3);
  tops.forEach(({p,crescent,floors,lo,top},i)=>{
    const b=D.crescent.plan[i];
    assert.ok(crescent&&floors===b[1]&&top>lo+8);
    assert.deepEqual(p,W.pts(b[4]));
    assert.equal(b[3],i===1?'半山会所':'');
    assert.ok(p.every(([x,z])=>W.ground(x,z)<top-(i===2?1.34:6)&&crescentBlocked({x,z})));
  });
});
test('the two striped lobes are retained on separate terraces above the existing grade',()=>{
  const {decks,pools,courts}=crescentMap;
  assert.equal(pools.length,2);
  const lift=(x,z)=>W.ground(x,z)+crescentLift(x,z,W.ground);
  for(const [i,ring] of [...pools,...courts].entries()){
    const level=lift(...ring[0]);
    for(const p of ring){
      assert.ok(W.inside(decks[i],...p));
      assert.ok(Math.abs(lift(...p)-level)<1e-5);
      assert.ok(W.ground(...p)+.15<level);
      assert.ok(tops.every(t=>!W.inside(t.p,...p)));
    }
  }
  assert.ok(lift(...pools[1][0])>lift(...pools[0][0])+1);
  assert.equal(crescentLift(-1083,506,W.ground),.09);
  assert.equal(crescentLift(-1095,506,W.ground),0);
});
test('collision geometry and planting leave both roads clear',()=>{
  for(const [x,z,X,Z] of walls)for(let i=0;i<=10;i++){
    const u=x+(X-x)*i/10,v=z+(Z-z)*i/10;
    assert.ok(W.roadGap(u,v)>2&&crescentBlocked({x:u,z:v}));
  }
  for(const {x,z} of plants){
    assert.ok(W.roadGap(x,z)>3);
    assert.ok(tops.every(t=>!W.inside(t.p,x,z)));
  }
  const removed=data.items.filter(([x,z,k])=>k>=3&&crescentBlocked({x:x/10,z:z/10,k}));
  assert.deepEqual(removed.map(([x,z,k])=>[x,z,k]),[[-10905,5033,3],[-10923,5024,4],[-10937,4964,4]]);
  assert.ok(crescentLift(-1090.3,499.8,W.ground)>.12);
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(j=>j<b.nv));
  }
  assert.ok(boxes.every(([,x,y,z,w,h,d])=>Number.isFinite(x+y+z)&&w>0&&h>0&&d>0));
});

test('The south shop roof follows the Esri footprint across the site of the former dome',()=>{
  const south=tops[2];
  assert.equal(south.floors,1);
  assert.ok(W.inside(south.p,-1065,516.8));
  assert.ok(south.top>37.5&&south.top<38&&tops[1].top>40);
  const heights=Array.from(mesh.plain.P.slice(0,mesh.plain.nv*3));
  for(const [j,[x,z]] of south.p.entries()){
    const target=j<2?33.77:37.06;
    assert.ok(heights.some((X,i)=>i%3===0&&Math.abs(X-x)<.001&&
      Math.abs(heights[i+1]-target)<.001&&Math.abs(heights[i+2]-z)<.001));
  }
  assert.ok(!signs.some(([s])=>s==='品味生活'||s==='新鲜 · 丰富'));
  assert.ok(signs.some(([s])=>s==='焖喜  Cook Well'));
  assert.ok(signs.some(([s])=>s==='你我他'));
  assert.ok(mesh.clubPosters.nv>=80);
  assert.ok(boxes.filter(([m,x,y,z,w,h])=>m==='plain'&&x< -1068&&z>514&&w>10&&h>0&&y===26.49).length===8);
});

test('A 32 metre line leads through the kerb cut and past the clipped round bed',()=>{
  const a=92*Math.PI/180;
  for(let i=0;i<=320;i++){
    const x=-1091+i*.1*Math.sin(a),z=499-i*.1*Math.cos(a);
    assert.ok(crescentLift(x,z,W.ground)>=.09);
    for(const [u,v,U,V] of walls){
      const t=Math.max(0,Math.min(1,((x-u)*(U-u)+(z-v)*(V-v))/((u-U)**2+(v-V)**2)));
      assert.ok(Math.hypot(x-u-t*(U-u),z-v-t*(V-v))>.8);
    }
    for(const p of plants)if(p.k!==2)assert.ok(Math.hypot(p.x-x,p.z-z)>1.4);
  }
  assert.equal(patches.filter(a=>a[6]===.09).length,2);
  assert.equal(patches.filter(a=>a[6]===.127).length,1);
});

test('The fenced green court has service lines, a lowered net centre and a red border',()=>{
  assert.ok(boxes.filter(([m,x,y,z,w,h])=>m==='white'&&x===-1073&&h===.049).length===2);
  assert.ok(boxes.some(([m,x,y,z,w,h])=>m==='plain'&&y>29&&x===-1073&&Math.abs(w-12.812)<.001));
  assert.ok(boxes.some(([m,x,y,z,w,h])=>m==='metal'&&y>32.9&&z===442.5&&w>=30));
});

test('Scooters clear shop steps and canopy piers, and gallery eyes sit on dry ground',()=>{
  const parked=plants.filter(t=>t.k===5);
  assert.equal(parked.length,10);
  for(const {x,z} of parked){
    assert.equal(crescentLift(x,z,W.ground),.09);
    for(const [u,v,U,V] of walls){
      const t=Math.max(0,Math.min(1,((x-u)*(U-u)+(z-v)*(V-v))/((u-U)**2+(v-V)**2)));
      assert.ok(Math.hypot(x-u-t*(U-u),z-v-t*(V-v))>1.3);
    }
  }
  for(const [x,z,y] of [[-1083,501,28.44],[-1093,515,29.12],[-1093,451,30.05],[-1014.1,455.7,32.42]]){
    assert.equal(crescentMap.pools.some(p=>W.inside(p,x,z)),false);
    assert.ok(Math.abs(W.ground(x,z)+crescentLift(x,z,W.ground)+1.63-y)<.02);
  }
});

test('the two shop windows face road 20 with a projecting sign pair at the forecourt corner',()=>{
  const L=Math.hypot(12,32),estate=W.pts(W.D.estate[0]);
  const local=(x,z)=>[(-12*(x+1062)-32*(z-551))/L,(-32*(x+1062)+12*(z-551))/L];
  const disks=signs.filter(([t,,,,,w,h,o])=>t===''&&w===1.006&&h===1.006&&o.draw);
  assert.equal(disks.length,4);
  const faces=[];
  for(const [,x,y,z,a] of disks){
    const [u,d]=local(x,z);
    assert.ok(u>L-1&&u<L&&Math.abs(d-.813)<.001);
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>3);
    const n=(-12*Math.sin(a)-32*Math.cos(a))/L;
    assert.ok(Math.abs(n)>.999&&Math.sign(n)===Math.sign(u-(L-.61)));
    faces.push([Math.sign(n),y]);
  }
  assert.deepEqual(faces,[[-1,32.587],[1,32.587],[-1,31.522],[1,31.522]]);
  const red=boxes.filter(([m,,,,w,h])=>m==='metal'&&w===.377&&h>2.4);
  assert.equal(red.length,2);
  const awning=boxes.find(([m,,,,w])=>m==='foyer'&&Math.abs(w-7.954)<1e-5);
  assert.ok(awning);
  for(const [,x,y,z,w,h,d] of [...red,awning]){
    const [u,t]=local(x,z);
    const roof=33.77+3.29*(1-(u+w/2)/L);
    assert.ok(t-d/2>0&&t+d/2<2&&y+h<roof&&y>W.ground(x,z)+.15);
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>3);
  }
});

test('the two clipped tiers follow the hillside at a constant height',()=>{
  const {P,I,N,nv,ni}=mesh.hedge;
  assert.equal(nv,2*(54*5+4)*4);
  for(let j=0;j<ni;j+=3){
    const [a,b,c]=Array.from(I.subarray(j,j+3),v=>v*3);
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2];
    const vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    const k=I[j]*4;
    assert.ok((uy*vz-uz*vy)*N[k]+(uz*vx-ux*vz)*N[k+1]+(ux*vy-uy*vx)*N[k+2]>0);
  }
  for(let i=0;i<nv;i++){
    const j=i*3,x=P[j],z=P[j+2];
    const h=P[j+1]-W.ground(x,z);
    assert.ok(h>-.21&&h<1.025&&W.roadGap(x,z)>3);
  }
});

const L=Math.hypot(18,7);
const side=(u,d)=>[-1044+(-18*u+7*d)/L,544+(7*u+18*d)/L];
const sideLocal=(x,z)=>[(-18*(x+1044)+7*(z-544))/L,(7*(x+1044)+18*(z-544))/L];
const sideLift=(x,z)=>Math.max(clubLift(x,z),crescentLift(x,z,W.ground));

test('the uphill treads meet raised tiles all the way around the end of the boarding walk',()=>{
  const steps=boxes.filter(([m,x,y,z])=>m==='plain'&&y===32.37&&Math.abs(sideLocal(x,z)[0]-10.35)<1e-5);
  assert.equal(steps.length,5);
  const estate=W.pts(D.estate[0]);
  for(const [i,[,x,y,z,w,h,d]] of steps.entries()){
    assert.ok(Math.abs(sideLocal(x,z)[1]-d/2)<1e-6);
    for(const s of [-1,1])assert.ok(W.inside(estate,...side(10.35+s*w/2,d)));
    if(i){
      assert.ok(Math.abs(steps[i-1][5]-h-.13)<.0001);
      assert.ok(d>steps[i-1][6]+.28&&w>steps[i-1][4]+.51);
    }
  }
  const [,,y,,w,h,d]=steps.at(-1);
  for(let j=0;j<=720;j++){
    const u=10.35+w*(j/720-.5),[x,z]=side(u,d+.019);
    const riser=y+h-W.ground(x,z)-sideLift(x,z);
    assert.ok(riser>.07&&riser<.2,[u,riser].join());
  }
  for(const t of [2.1,2.52,2.95]){
    let last;
    for(let u=2;u<19;u+=.023){
      const [x,z]=side(u,t),lift=sideLift(x,z),now=W.ground(x,z)+lift;
      assert.ok(lift>=.171&&W.inside(estate,x,z));
      if(last)assert.ok(Math.abs(now-last)<.005);
      last=now;
    }
  }
});

test('the paired doors sit behind an open reveal under the uphill canopy',()=>{
  const byDoor=boxes.filter(([,x,,z])=>{
    const [u,d]=sideLocal(x,z);
    return u>13&&u<15.55&&Math.abs(d)<1.53;
  });
  const glass=byDoor.filter(([m])=>m==='foyer');
  assert.equal(glass.length,2);
  const soffit=byDoor.find(([m,,,,w])=>m==='metal'&&Math.abs(w-5.76)<1e-5);
  assert.ok(soffit&&soffit[2]-34.235>2.2);
  for(const [,x,y,z,,h] of glass){
    assert.ok(sideLocal(x,z)[1]<-.8&&y+h<soffit[2]);
  }
  for(const [,x,y,z,w,h,d] of boxes){
    const [u,t]=sideLocal(x,z);
    if(y>=36.43||y+h<=34.24||Math.abs(t)>.3)continue;
    assert.ok(Math.abs(u-14.26)>w/2+.73||d>2);
  }
});
