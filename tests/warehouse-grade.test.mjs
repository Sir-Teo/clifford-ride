import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {warehouseGrade} from '../warehouse-grade.js';

// Turn off only the factory adjustment to compare every affected vertex.
const sample=(1900-592)/12*392+(2350+1226)/12;
W.setData({...data,terrain:{...data.terrain,h:data.terrain.h.with(sample,487)}});
const before=W.terr.H;
before[sample]=488/20;
W.setData(data);
W.prepRoads();
const {H:after,nx,step}=W.terr;
const street=W.roads[1064],[x,z,u,v]=W.at(street,0);
const yard=(s,d)=>[x+s*u-d*v,z+s*v+d*u];
const level=(s,d)=>W.ground(...yard(s,d));

test('the yard adjustment rejects a different survey and keeps the neighbouring roads unchanged',()=>{
  const H=before.slice();
  warehouseGrade({...W.D,roads:[]},{...W.terr,H},W.box);
  warehouseGrade(W.D,{...W.terr,H,step:6},W.box);
  assert.deepEqual(H,before);
  let count=0;
  for(let i=0;i<after.length;i++)if(before[i]!==after[i]){
    const X=W.box[0]+i%nx*step,Z=W.box[2]+Math.floor(i/nx)*step;
    assert.ok(X>=990&&X<=1390&&Z>=-710&&Z<=-395);
    assert.ok(after[i]-before[i]>=-16.101&&after[i]-before[i]<=.451);
    count++;
  }
  assert.ok(count>450&&count<530);
  // The slope behind the loading halls may steepen. Retain the steeper
  // pre-existing bank by 耀福街 without increasing its gradient.
  for(let i=0;i<after.length-nx-1;i++){
    if(i%nx===nx-1)continue;
    for(const [a,b,c] of [[i,i+1,i+nx],[i+nx+1,i+nx,i+1]]){
      if(before[a]===after[a]&&before[b]===after[b]&&before[c]===after[c])continue;
      const slope=h=>Math.hypot(h[b]-h[a],h[c]-h[a])/step;
      assert.ok(slope(after)<=Math.max(.53,slope(before)));
    }
  }
  const samples=[];
  for(const r of W.roads)if(r!==street)for(let d=0;d<r.len;d++){
    const [X,Z,a,b]=W.at(r,d);
    if(X<950||X>1430||Z< -755||Z> -350)continue;
    for(const t of [-r.w/2-2,0,r.w/2+2]){
      const m=X+b*t,n=Z-a*t;
      samples.push([m,n,W.ground(m,n)]);
    }
  }
  for(const i of [5354,5355])for(const [X,Z] of W.pts(data.buildings[i][4]))samples.push([X,Z,W.ground(X,Z)]);
  try{
    W.terr.H=before;
    for(const [X,Z,y] of samples)assert.equal(W.ground(X,Z),y);
  }finally{W.terr.H=after}
});

test('1064 keeps a gentle grade through the gate and turns into the courtyard without a step',()=>{
  for(let d=0;d<street.len;d+=.1){
    const [X,Z,a,b]=W.at(street,d);
    const h=(s,t)=>W.ground(X+a*s-b*t,Z+b*s+a*t);
    const half=street.w/2;
    assert.ok(Math.abs(h(0,-half)-h(0,half))/street.w<.051);
    for(const t of [-half,0,half])assert.ok(Math.abs(h(.05,t)-h(-.05,t))<.0074);
  }
  for(let s=69.9;s<=76.6;s+=.2)for(let t=0;t<=102;t+=.5){
    assert.ok(Math.abs(level(s+.1,t)-level(s-.1,t))<.005);
    assert.ok(Math.abs(level(s,t+.1)-level(s,t-.1))<.001);
  }
  for(let s=14.5;s<=16;s+=.1)for(let t=-4;t<=4;t++)assert.ok(Math.abs(level(s,t)-17.05)<.04);
  const offices=roofs.filter(t=>/^中创汇 · [12]栋$/.test(t.name));
  assert.equal(offices.length,2);
  assert.ok(Math.abs(offices[0].top-offices[1].top)<.7);
  for(const {p,top} of offices)for(const q of p.slice(0,2)){
    const clearance=top-7.37-W.ground(...q)-.112;
    assert.ok(clearance>4&&clearance<5);
  }
});

// Ground is linear on each terrain triangle. Its extrema in a footprint
// occur at corners, interior grid nodes or crossings with a grid edge.
function peak(p){
  let height=-Infinity;
  const probe=(x,z)=>height=Math.max(height,W.ground(x,z));
  const [x0,,z0]=W.box;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
    probe(x,z);
    for(const [a,b] of [[1,0],[0,1],[1,1]]){
      const s=((x-x0)*a+(z-z0)*b)/step,t=((X-x0)*a+(Z-z0)*b)/step;
      for(let n=Math.floor(Math.min(s,t))+1;n<Math.max(s,t);n++){
        const k=(n-s)/(t-s);
        probe(x+(X-x)*k,z+(Z-z)*k);
      }
    }
  }
  for(let x=1106;x<=1334;x+=step)for(let z=-616;z<=-460;z+=step)
    if(W.inside(p,x,z))probe(x,z);
  return height;
}

test('the loading doors share an apron and the hillside stays below both eaves',()=>{
  for(const [id,left,right,fall,limit] of [[5363,3,0,.92,.04],[5364,3,2,.65,.48]]){
    const p=W.pts(data.buildings[id][4]),[x,z]=p[left],[X,Z]=p[right];
    const w=Math.hypot(X-x,Z-z),a=(X-x)/w,b=(Z-z)/w;
    for(let s=0;s<w;s+=.2)for(let d=0;d<=10;d+=.5){
      // Into the yard from the north face of 5363 and west face of 5364.
      const t=id===5363?d:-d;
      const slope=id===5364?.004:0;
      assert.ok(Math.abs(W.ground(x+a*s+b*t,z+b*s-a*t)-17.05)<limit+slope*d);
    }
    const {top}=roofs.find(t=>t.p?.length===4&&t.p.every(([x,z],i)=>x===p[3-i][0]&&z===p[3-i][1]));
    const margin=p.map(([x,z],i)=>{
      for(const k of [1,3]){
        const [X,Z]=p[(i+k)%4],[a,b]=p[i],d=Math.hypot(a-X,b-Z);
        x+=(a-X)/d;z+=(b-Z)/d;
      }
      return [x,z];
    });
    assert.ok(top-fall-.25-peak(margin)>2);
    try{
      W.terr.H=before;
      assert.ok(peak(p)>top+1);
    }finally{W.terr.H=after}
  }
});

test('the map reproduces the road, parking and gate heights',()=>{
  const points=[];
  for(let s=-80;s<=154;s+=2)for(let d=-54;d<=110;d+=3)
    points.push([...yard(s,d),level(s,d)]);
  restoreMap(structuredClone(baked));
  for(const [x,z,y] of points)assert.equal(W.ground(x,z),y);
});
