import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiCircle,qingyiFoot} from '../qingyi-circle.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const before=JSON.stringify(W.roads);
function build(tops,withSigns=false){
  const batches={},walls=[],items=[],boxes=[],plinths=[],pads=[],signs=[];
  const env={...W,tops,walls,buf:m=>batches[m]??=new W.Buf(),
    box:(...args)=>boxes.push(args),cyl:(...args)=>plinths.push(args),
    patch:(...args)=>pads.push(args)};
  if(withSigns)Object.assign(env,{sign:(...a)=>signs.push(a),solid:()=>{}});
  const blocks=qingyiCircle(env,items,t=>t.x===-415);
  return {batches,walls,items,boxes,plinths,pads,blocks,signs};
}
const site=build(compact);
const vertices=b=>Array.from({length:b.nv},(_,i)=>Array.from(b.P.slice(3*i,3*i+3)));
const radius=(x,z)=>Math.hypot(x+314.5,z+242.45);

test('the central circle has a level pool, five cups and a tilted spout within the collision ring',()=>{
  const {batches,plinths}=site;
  const walls=site.walls.filter(([x,z])=>radius(x,z)<19);
  const water=vertices(batches.yueWater),metal=vertices(batches.metal);
  const level=water[0][1];
  assert.ok(water.every(([x,y,z])=>y===level&&y>W.ground(x,z)+.15));
  assert.ok(Math.abs(Math.max(...water.map(([x,,z])=>radius(x,z)))-14.49)<.001);
  assert.equal(plinths.filter(([m,x,y,z])=>m==='plain'&&radius(x,z)>1).length,5);
  assert.ok(metal.some(([x,y,z])=>y>level+3.98&&z> -241.55&&Math.abs(x+314.5)<.07));
  assert.ok(metal.some(([,y,z])=>y>level+2.85&&z> -240.75));
  assert.equal(walls.length,54);
  assert.equal(walls.filter(([x,z])=>radius(x,z)<16).length,6);
  for(const [i,[x,z,X,Z]] of walls.entries()){
    const [u,v]=walls[(i+1)%walls.length];
    assert.ok([18.05,15.04].some(r=>Math.abs(radius(x,z)-r)<1e-6)&&Math.hypot(X-u,Z-v)<1e-6);
  }
  const {kettleLeaves,...fixed}=batches;
  assert.ok(kettleLeaves.nv<=2160);
  assert.ok(Object.values(fixed).reduce((n,b)=>n+b.nv,0)<9000);
  for(const b of Object.values(batches)){
    assert.ok(vertices(b).flat().every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});

test('the kettle and cups face outwards and their five bowls and finial close at the centre',()=>{
  const {metal,yueWater}=site.batches,p=vertices(metal);
  const {I,N}=metal;
  let faces=0;
  for(let i=0;i<metal.ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    if(radius(p[a][0],p[a][2])>5.5)continue;
    const delta=j=>p[j].map((t,k)=>t-p[a][k]);
    const [u,v,w]=delta(b),[U,V,W]=delta(c);
    const [x,y,z]=[0,1,2].map(k=>N[4*a+k]+N[4*b+k]+N[4*c+k]);
    assert.ok((v*W-w*V)*x+(w*U-u*W)*y+(u*V-v*U)*z>0,'metal face '+i/3);
    faces++;
  }
  assert.ok(faces>0&&faces<=3494);
  for(const [m,x,,z] of site.plinths){
    if(m!=='plain')continue;
    const cup=radius(x,z)>1;
    const h=cup?.647:1.32+3.076*Math.cos(.334),Z=cup?z:z+3.076*Math.sin(.334);
    const centre=p.findIndex(([X,Y,v])=>Math.hypot(X-x,Y-yueWater.P[1]-h,v-Z)<.001);
    assert.equal(I.subarray(0,metal.ni).filter(j=>j===centre).length,cup?16:22);
  }
});

test('the two leaf strips follow the coping, expose all three paths and replace the round shrubs',()=>{
  const {items,batches:{kettleLeaves:b}}=site;
  assert.equal(items.filter(t=>t.k===2&&radius(t.x,t.z)<18.2).length,0);
  assert.equal(b.ni/3,90*12);
  const groups=[0,0];
  for(const [i,[x,y,z]] of vertices(b).entries()){
    const r=radius(x,z),bed=b.U[i*2+1]>.5?1:0;
    groups[bed]++;
    assert.equal(b.C[i*4+3],65535);
    assert.ok(bed?r>15.5&&r<17.22:r>17.44&&r<18.16);
    for(const j of [3,43,71]){
      const a=j*Math.PI/48;
      const point=d=>[-314.5+d*Math.cos(a),-242.45+d*Math.sin(a)];
      assert.ok(seg(x,z,point(15),point(20))[0]>.96);
    }
    assert.ok(y>W.ground(x,z)-.15);
  }
  assert.deepEqual(groups,[720,1440]);
});

test('the bilingual plaque faces the east track, clear of the hedge and on the left of the opening',()=>{
  const {signs,batches}=build(compact,true);
  const [text,x,y,z,a,w,h]=signs.find(([text])=>text[0]==='警示');
  assert.deepEqual(text.filter(Boolean),['警示','Warning']);
  const r=radius(x,z);
  assert.ok(Math.abs(Math.sin(a)*(x+314.5)+Math.cos(a)*(z+242.45)-r)<.001);
  for(const side of [-1,1]){
    const X=x+side*w/2*Math.cos(a),Z=z-side*w/2*Math.sin(a);
    assert.ok(radius(X,Z)<18.05&&Math.atan2(Z+242.45,X+314.5)>4*Math.PI/48);
  }
  const nearby=vertices(batches.hedge).filter(([X,,Z])=>Math.hypot(x-X,z-Z)<.67);
  assert.ok(nearby.length&&nearby.every(([,Y])=>y-h/2>Y));
});

test('all five cups expose their crossed bronze ribs to the outside',()=>{
  const {batches,plinths}=site,metal=batches.metal,p=vertices(metal);
  const level=batches.yueWater.P[1];
  for(const [mat,x,,z] of plinths){
    if(mat!=='plain'||radius(x,z)<1)continue;
    const onRib=([X,Y,Z])=>Math.hypot(X-x,Z-z)<.46&&
      [.382,.593,.801].some(h=>Math.abs(Y-level-h)<.001);
    let faces=0;
    for(let i=0;i<metal.ni;i+=3){
      const a=p[metal.I[i]],b=p[metal.I[i+1]],c=p[metal.I[i+2]];
      if(!onRib(a)||!onRib(b)||!onRib(c))continue;
      const [u,v,w]=b.map((t,j)=>t-a[j]),[U,V,W]=c.map((t,j)=>t-a[j]);
      assert.ok((v*W-w*V)*(a[0]-x)+(u*V-v*U)*(a[2]-z)>0);
      faces++;
    }
    assert.equal(faces,96);
  }
});

test('radial parking and palms leave the road surfaces clear and preserve the road graph',()=>{
  const {items,pads,blocks}=site;
  const cars=items.filter(t=>t.k===4);
  assert.equal(pads.length,1); // Road 90 now uses the fitted pavement only.
  assert.equal(cars.filter(t=>t.z> -300).length,37);
  assert.equal(cars.filter(t=>t.z< -500).length,12);
  for(const t of cars){
    const s=Math.sin(t.s),c=Math.cos(t.s);
    for(const a of [-2.6,2.6])for(const b of [-1.2,1.2]){
      const x=t.x+a*s+b*c,z=t.z+a*c-b*s;
      assert.ok(W.roadGap(x,z)>1.2);
      for(const u of cars)if(u!==t){
        const dx=x-u.x,dz=z-u.z,S=Math.sin(u.s),C=Math.cos(u.s);
        assert.ok(Math.abs(dx*S+dz*C)>2.6||Math.abs(dx*C-dz*S)>1.2);
      }
    }
  }
  for(const t of items.filter(t=>t.k===1)){
    assert.ok(W.roadGap(t.x,t.z)>2);
    assert.ok(!compact.some(({p})=>W.inside(p,t.x,t.z)));
  }
  const original=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  assert.ok(original.filter(t=>radius(t.x,t.z)<33).every(blocks));
  assert.ok(!blocks({x:-315,z:-522,k:0}),'the north grove remains');
  assert.ok(blocks({x:-415,z:-325,k:0}),'existing passage filter retained');
  assert.equal(JSON.stringify(W.roads),before);
});

test('only the two matching Sixth Street ends receive five tiers of four recessed windows',()=>{
  const ends=compact.filter(t=>t.name==='六街7栋'||t.name==='六街10栋');
  assert.equal(ends.length,2);
  const full=build(ends.map(t=>({...t,qingyi:{}})));
  const glazing=s=>s.boxes.filter(([m])=>m==='foyer');
  assert.deepEqual(glazing(site),glazing(full));
  assert.equal(glazing(site).length,40);
  for(const t of ends){
    const windows=glazing(site).filter(([,x,y,z])=>Math.abs(z-t.p[2][1])<10);
    assert.equal(windows.length,20);
    assert.equal(windows.filter(b=>b[6]===.435).length,10);
    assert.equal(windows.filter(b=>b[6]===.883).length,10);
    assert.equal(new Set(windows.map(([,x,y])=>y)).size,5);
    assert.ok(windows.every(([,x,y,z])=>y>=t.lo&&y<t.top&&x< -356&&!W.inside(t.p,x,z)));
  }
  assert.equal(glazing(build(ends.map(t=>({...t,floors:4})))).length,0);
});

test('the low enclosure and iron deck sit within the northern cut, clear of the bays and loop',()=>{
  const recess=site.walls.filter(([x])=>x< -350);
  assert.equal(recess.length,4);
  for(const [i,[x,z,X,Z]] of recess.entries()){
    if(i>0)assert.deepEqual(recess[i-1].slice(2),[x,z]);
    for(const [u,v] of [[x,z],[X,Z]]){
      assert.ok(u>=-356.5&&u< -355.1&&v>=-268.71&&v<=-265);
      assert.ok(W.roadGap(u,v)>8);
      assert.ok(W.inside(W.pts(data.estate[0]),u,v)&&W.inside(W.pts(data.zones[6][3]),u,v));
      for(const [U,V] of W.D.qiRim.cars)assert.ok(Math.hypot(U/10-u,V/10-v)>5.9);
    }
  }
  assert.ok(site.boxes.some(([m,x,y,z,w,h])=>m==='metal'&&w===1.555&&h===.057));
  const noDeck=build(compact.filter(t=>t.name!=='六街10栋'));
  assert.equal(noDeck.walls.length,62);
});

test('the path passes both sets of seats and enters all three openings while the water remains blocked',()=>{
  const walls=site.walls.filter(([x,z])=>radius(x,z)<25);
  const cars=site.items.filter(t=>t.k===4&&t.z> -300);
  const clearance=(r,a)=>{
    const x=-314.5+r*Math.cos(a),z=-242.45+r*Math.sin(a);
    return Math.min(...walls.map(([u,v,X,Z])=>seg(x,z,[u,v],[X,Z])[0]));
  };
  for(let i=0;i<360;i++)assert.ok(clearance(19.53,i*Math.PI/180)>1.1);
  for(const i of [3,43,71]){
    const a=i*Math.PI/48;
    for(let r=15.7;r<=19.53;r+=.1)assert.ok(clearance(r,a)>.56);
    assert.ok(clearance(15.04,a)<.05);
  }
  const tableEdges=walls.filter(([x,z])=>radius(x,z)>20);
  assert.equal(tableEdges.length,8);
  for(const [x,z] of tableEdges){
    assert.ok(radius(x,z)<23.3);
    assert.ok(cars.every(t=>Math.hypot(x-t.x,z-t.z)>3.2));
  }
});

test('all six walk starts connect to the worn track without opening the pool or seat enclosures',()=>{
  for(const [x,z] of [[-291,-238.2],[-315.9,-264],[-293.8,-238.3],[-299,-239],
    [-295.5,-235.74],[-293.83,-232.37]])assert.ok(qingyiFoot(x,z));
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180,at=r=>qingyiFoot(-314.5+r*Math.cos(a),-242.45+r*Math.sin(a));
    assert.ok(at(19.53)&&!at(15.04)&&!at(24.2));
    if(i===117||i===204)assert.ok(!at(22.04));
    if(i%15===0)assert.ok(!at(17));
  }
  for(const [x,z,X,Z] of site.walls)for(let i=0;i<=12;i++)
    assert.ok(!qingyiFoot(x+(X-x)*i/12,z+(Z-z)*i/12));
});

test('kettle studs face outwards and each cup has a narrow chevron border below the lattice',()=>{
  const {batches,plinths}=site,metal=batches.metal,p=vertices(metal),level=batches.yueWater.P[1];
  const studs=[0,0];
  for(let i=0;i<metal.ni;i+=3){
    const [a,b,c]=Array.from(metal.I.subarray(i,i+3),j=>p[j]);
    if(a[0]!==b[0]||b[0]!==c[0]||a[2]< -241.39||a[1]<level+2.94)continue;
    const facing=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    assert.ok(facing*(a[0]+314.5)>0);
    studs[Number(a[0]>-314.5)]++;
  }
  assert.deepEqual(studs,[8,8]);
  for(const [mat,x,,z] of plinths){
    if(mat!=='plain'||radius(x,z)<1)continue;
    const trim=p.filter(([X,Y,Z])=>Y>level+.265&&Y<level+.344&&Math.hypot(X-x,Z-z)<.36);
    assert.equal(trim.length,50);
  }
});

test('the sloping kettle foot meets the pale cap on the spout side and clears the loop',()=>{
  const level=site.batches.yueWater.P[1],cap=level+1.157;
  const metal=vertices(site.batches.metal);
  const base=metal.filter(([x,y,z])=>radius(x,z)<.8&&y<cap+.38);
  const low=base.filter(([,,z])=>z> -242.05);
  assert.ok(Math.abs(Math.min(...low.map(([,y])=>y))-cap)<.004);
  const loop=base.filter(([,y,z])=>z< -242.84&&y<cap+.16);
  assert.ok(loop.some(([,y])=>y<cap)&&loop.some(([,y])=>y>cap+.13));
  assert.ok(base.some(([,y,z])=>z< -242.84&&y>cap+.32));
});
