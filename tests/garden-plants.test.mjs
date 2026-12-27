import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {Buf,lin,rng} from '../world.js';
import {gardenPlants,streetPlants,streetCrowns,lanePots,banyanPots} from '../garden-plants.js';

function beds(dx,dz,width){
  const buffers={},x=216,z=-534;
  const ground=(X,Z)=>3+(X-x)*.04-(Z-z)*.025;
  gardenPlants({x,z,dx,dz,width,depth:6.85,rng,ground,lin,
    mats:{gardenLeaf:true},buf:name=>buffers[name]??=new Buf()});
  return {buffers,ground,x,z};
}

test('the vegetation fits the garden and leaves the centre open in both orientations',()=>{
  for(const [dx,dz,w] of [[0,-1,9.4],[.8,.6,8.9]]){
    const {buffers,ground,x,z}=beds(dx,dz,w);
    let triangles=0,canopy=0,low=0;
    const rightBed=[0,0,0,0];
    for(const [name,b] of Object.entries(buffers)){
      triangles+=b.ni/3;
      for(let i=0;i<b.nv;i++){
        const X=b.P[i*3],Y=b.P[i*3+1],Z=b.P[i*3+2];
        const s=(X-x)*dx+(Z-z)*dz,d=(Z-z)*dx-(X-x)*dz;
        assert.ok(Math.abs(s)>=2&&Math.abs(s)<=w/2);
        assert.ok(d<=0&&d>=-6.85);
        const above=Y-ground(X,Z);
        assert.ok(above>-.10&&above<6.1);
        if(name==='gardenLeaf'){
          if(above>3)canopy++;
          if(above<.5)low++;
          if(s<0&&d> -2)rightBed[Math.floor(-d*2)]++;
        }
      }
      for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
    }
    assert.ok(canopy>10000&&low>5000);
    // Each half-metre of the right-hand planting strip has foliage.
    assert.ok(rightBed.every(n=>n>3000));
    assert.ok(triangles<=232778+100000,triangles+' triangles');
  }
});

test('terracotta planters are beside the gate on the right from the house',()=>{
  const {buffers:{white:b},x,z}=beds(0,-1,9.4);
  const pots=new Set();
  for(let i=0;i<b.nv;i++){
    // Both paints contain substantially more red than their surrounding wood.
    if(b.C[i*4]<4*b.C[i*4+1])continue;
    const s=z-b.P[i*3+2],d=b.P[i*3]-x;
    assert.ok(s< -2.59&&d> -1.25);
    pots.add(s> -3.4?'near':'far');
  }
  assert.equal(pots.size,2);
  // Reversed faces invert lighting on double-sided terracotta.
  for(let i=0;i<b.ni;i+=3){
    const v=b.I[i];
    if(b.C[v*4]<4*b.C[v*4+1])continue;
    const point=k=>new Vector3().fromArray(b.P,b.I[i+k]*3);
    const face=point(1).sub(point(0)).cross(point(2).sub(point(0)));
    assert.ok(face.dot(new Vector3().fromArray(b.N,v*4))>0);
  }
});

function verge(){
  const cells={};
  streetPlants({x:0,z:0,dx:1,dz:0,ground:()=>0,rng,lin,
    mats:{gardenLeaf:true,gardenSpray:true},buf:k=>cells[k]??=new Buf()});
  return cells;
}

test('the kerb tree has outward bark and foliage along the low forks',()=>{
  const b=verge().gardenSpray;
  // The bark uses the lower-right atlas cell. Check the winding on each
  // bend, since back faces flip their lighting on a two-sided material.
  const bark=i=>b.U[2*i]>.5&&b.U[2*i+1]<.5;
  let barkFaces=0;
  for(let i=0;i<b.ni;i+=3){
    const v=b.I[i];
    if(!bark(v))continue;
    const p=k=>new Vector3().fromArray(b.P,b.I[i+k]*3);
    const face=p(1).sub(p(0)).cross(p(2).sub(p(0))).normalize();
    const normal=new Vector3().fromArray(b.N,v*4).normalize();
    assert.ok(face.dot(normal)>.45);
    barkFaces++;
  }
  assert.ok(barkFaces>1000);
  // Count leaf vertices on the street side of the wall in half-metre
  // intervals from the first leafy laterals up into the crown.
  const tiers=[0,0,0];
  for(let i=0;i<b.nv;i++){
    const u=b.P[3*i],h=b.P[3*i+1],v=b.P[3*i+2];
    if(!bark(i)&&u>2&&u<6&&v>-.2&&h>=3&&h<4.5)tiers[Math.floor((h-3)*2)]++;
  }
  assert.ok(tiers.every(n=>n>250),String(tiers));
});

test('the clipped hedges, tree and palms leave the gate approach and plaque open',()=>{
  const cells=verge();
  let triangles=0,palms=0,tree=0;
  const hedges=[new Set(),new Set()];
  for(const b of Object.values(cells)){
    triangles+=b.ni/3;
    for(let i=0;i<b.nv;i++){
      const u=b.P[3*i],h=b.P[3*i+1],v=b.P[3*i+2];
      assert.ok(Number.isFinite(u+h+v));
      if(h<2.3)assert.ok(Math.abs(u)>2.1,'clear low branches from the opening');
      if(h>6&&u< -2&&v< -3)palms++;
      if(h>9&&u>2)tree++;
      if(v>.12&&h<1){
        if(Math.abs(u)<2.48)assert.ok(h<.86,'expose the address plate');
        if(h>.41)hedges[u>0?1:0].add(Math.floor(Math.abs(u)*2));
      }
    }
    for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
  }
  // No branch should connect a shrub in one bed across the gate to a
  // plant in the other. Vertex-only clearance checks miss this case.
  const {white:wood}=cells;
  for(let i=0;i<wood.ni;i+=3){
    const x=k=>wood.P[3*wood.I[i+k]];
    assert.ok(x(0)*x(1)>0&&x(0)*x(2)>0);
  }
  for(const bins of hedges)for(let i=4;i<10;i++)assert.ok(bins.has(i));
  assert.ok(palms>2000&&tree>1000);
  const leaf=cells.gardenLeaf;
  assert.equal(new Set(leaf.I.subarray(0,leaf.ni)).size,leaf.nv,'each palm tip joins the blade');
  assert.ok(triangles<68000);
});

test('street foliage keeps the lower forks clear of both traffic lanes in either profile',()=>{
  for(const compact of [false,true]){
    const cells={};
    streetCrowns({ground:()=>0,compact,rng,lin,mats:{gardenSpray:true},
      buf:k=>cells[k]??=new Buf()});
    const sprays=cells.gardenSpray;
    const sites=[[205.66,-525.88],[202.36,-516.02],[226.34,-530.8]];
    const counts=sites.map(()=>0);
    for(let i=0;i<sprays.nv;i++){
      const [x,h,z]=sprays.P.subarray(i*3,i*3+3);
      const j=sites.findIndex(([X,Z])=>Math.hypot(X-x,Z-z)<6.5);
      assert.ok(j>=0&&h>3.3&&h<13);
      counts[j]++;
    }
    assert.ok(counts.every(n=>n>4000));
    const triangles=Object.values(cells).reduce((n,b)=>n+b.ni/3,0);
    assert.ok(triangles<(compact?13000:25500));
  }
});

test('the three planters stay between the garden wall and the running lane',()=>{
  for(const compact of [false,true]){
    const walls=[],cells={};
    banyanPots({ground:()=>0,compact,rng,lin,walls,mats:{gardenSpray:true},
      buf:k=>cells[k]??=new Buf()});
    assert.equal(lanePots.length,3);
    assert.equal(walls.length,12);
    for(const [x,z,X,Z] of walls){
      assert.ok(z> -517.85&&Z> -517.85);
      assert.ok(z< -516.4&&Z< -516.4);
      assert.ok(Math.hypot(X-x,Z-z)>.35);
    }
    for(const b of Object.values(cells))for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(Number.isFinite(x+y+z)&&y>0&&y<1.9);
      assert.ok(z> -517.85&&lanePots.some(([X,Z])=>Math.hypot(x-X,z-Z)<.82));
    }
  }
});
