import {laneWidth} from '../kornville-lane.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {grid} from '../road-surface.js';
import {clearCrests} from '../road-relief.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();

test('a road and its paint follow a diagonal crest with the same 9 mm separation',()=>{
  const field={x0:0,z0:0,step:12,grid:(x,z)=>3-Math.abs(12-x-z)};
  for(const paint of [0,.009]){
    const b=new W.Buf();
    for(const [x,z] of [[3,3],[9,9],[2,7]]){
      const k=b.v(x,1+paint,z,0,1,0,x-4,z+5,.5,.6,.7);
      b.C[4*k+3]=2720;
    }
    b.tri(0,1,2);
    clearCrests(b,0,field,paint);
    assert.ok(b.ni>3);
    let area=0;
    for(let j=0;j<b.ni;j+=3){
      const [p,q,r]=Array.from(b.I.subarray(j,j+3),i=>{
        const [x,y,z]=b.P.subarray(i*3,i*3+3);
        assert.equal(b.C[4*i+3],2720);
        assert.ok(Math.abs(b.U[2*i]-(x-4))<.00001);
        assert.ok(Math.abs(b.U[2*i+1]-(z+5))<.00001);
        return [x,y,z];
      });
      const [x,y,z]=p.map((v,i)=>(v+q[i]+r[i])/3);
      assert.ok(Math.abs(y-paint-Math.max(1,field.grid(x,z)+.035))<.00001);
      area+=((q[0]-p[0])*(r[2]-p[2])-(q[2]-p[2])*(r[0]-p[0]))*.5;
    }
    assert.ok(Math.abs(area-15)<.00001);
  }
});

test('the lake climb and reservoir roadway share game and map heights',()=>{
  const samples=[];
  for(const [i,a,b] of [[713,66,211],[713,248,442],[239,0,172]]){
    const road=W.roads[i],w=road.w/2;
    for(let d=a;d<b;d+=.2){
      const [x,z,u,v]=W.at(road,d);
      const height=o=>W.ground(x+v*o,z-u*o);
      assert.ok(Math.abs(height(w)-height(-w))<road.w*.06,i+' crossfall '+d);
      assert.ok(Math.abs(height(0)-W.ground(x+.1*u,z+.1*v))<.011,i+' grade '+d);
      if(i===239)assert.ok(Math.min(height(-w),height(w),height(0))>6.9);
      samples.push([x,z,height(0)]);
    }
  }
  try{
    restoreMap(structuredClone(map));
    for(const [x,z,y] of samples)assert.equal(W.ground(x,z),y);
  }finally{W.setData(data);W.prepRoads()}
});

// Keep the heavy run optional. The same scan can sample at 55 cm spacing
// across the whole estate without starting a browser or loading images.
const step=process.env.DENSE_ROADS? .55:1.3;
for(const compact of [true,false])test('continuous '+(compact?'compact':'full')+' paving across the prepared network',()=>{
  const ranges=[];
  let n=0;
  for(const r of W.roads){
    const rows=Math.ceil(r.len/step),cols=2*Math.ceil((r.w-.24)/(2*step))+1;
    ranges.push([n,rows,cols]);
    n+=rows*cols;
  }
  assert.equal(ranges.length,1115);
  const X=new Float64Array(n),Z=new Float64Array(n);
  for(const r of W.roads){
    let [j,rows,cols]=ranges[r.i];
    for(let a=0;a<rows;a++){
      const [x,z,u,v]=W.at(r,r.len*(a+.5)/rows);
      const width=r.widths?laneWidth(x):r.w;
      for(let b=0;b<cols;b++,j++){
        const o=(b/(cols-1)-.5)*(width-.24);
        X[j]=x+v*o;Z[j]=z-u*o;
      }
    }
  }
  for(const k of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  W.makeRoads([],compact);
  W.flush(scene);
  // Include even buried triangles. The ordinary 50 cm parking threshold
  // deliberately ignores much of the elevated roadway.
  const Y=parkingHeights(X,Z,scene,W.mats,()=>-100,500);
  const openings=new Set(),misses=[];
  let cut=0;
  for(const r of W.roads){
    const [j,rows,cols]=ranges[r.i];
    for(let i=j;i<j+rows*cols;i++){
      const x=X[i],z=Z[i];
      // The western climb and 海晴六街 use the visible subdivided mesh.
      // The original 12 m triangles are removed beneath those paths.
      const fine=(r.i===12||r.i===13)&&x< -1290&&z>40&&z<118||r.i===460&&W.terr.sixth;
      const floor=fine?W.ground(x,z):grid(x,z);
      if(Y[i]>floor+.001)continue;
      // The tunnel builder subtracts these precise polygons before
      // rendering the separated ramps and carriageways.
      if(W.tunnel.cuts.some(c=>c.x-.001<=x&&x<=c.X+.001&&c.z-.001<=z&&z<=c.Z+.001&&
        c.sides.every(side=>side([x,0,z])>=-.001))){
        openings.add(r.i);cut++;
      }else if(misses.length<10)misses.push([r.i,x,z,Y[i],floor]);
    }
  }
  assert.deepEqual(misses,[]);
  assert.deepEqual([...openings],[11,104,182,188,267,291,568]);
  console.log({compact,samples:n,cut});
});
