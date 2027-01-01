import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {southClearing,sandCourt,southShore} from '../lake-south.js';
import {ringWalk} from '../lake-ring-walk.js';
import {rideStart} from '../ride-starts.js';
import {photoNames,gardenNames,northViews,lakeViews,landmarkLook} from '../photo-views.js';

W.setData(data);
function draw(compact,details){
  const rim=new W.Buf(),net=new W.Buf(false),lamps=[];
  const site={compact,details,Buf:W.Buf,rim,net,lamps,buf:(m,x,z)=>{
    if(m==='white'&&x===355.8)return net;
    if(m==='plain')return rim;
    const mesh=new W.Buf();
    lamps.push({m,x,z,mesh});
    return mesh;
  },lin:W.lin,ground:W.ground,rng:W.rng,items:[],walls:[],posts:[],beams:[],
    V:(...v)=>new Vector3(...v),cyl(){},
    solid(x,z){site.posts.push([x,z])},
    beam(m,a,b,w,h){
      assert.ok(w>0&&h>0&&a.distanceTo(b)>0);
      site.beams.push({m,a,b});
    }};
  southShore(site,()=>{});
  return site;
}

test('the level ring has seven diagonal strips, an unbroken rim and an outer hedge',()=>{
  const {walls,items,beams,posts,rim:{P,nv}}=draw(true);
  assert.equal(walls.length,49);
  for(let i=0;i<48;i++){
    const [x,z,X,Z]=walls[i];
    assert.ok(Math.hypot(X-walls[(i+1)%48][0],Z-walls[(i+1)%48][1])<1e-8);
    assert.ok(Math.abs(Math.hypot(x-261.28,z-837.42)-8.74)<.001);
    assert.ok(southClearing(x,z,.01));
    assert.ok(!sandCourt(x,z));
  }
  const bands=new Set();
  const top=W.ground(261.28,837.42)+.75;
  let rim=0;
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    if(Math.abs(Math.hypot(x-261.28,z-837.42)-8.91)<.001){
      assert.ok(Math.abs(y-top-.04)<.00001);
      assert.ok(top>W.ground(x,z));
      rim++;
    }
  }
  assert.equal(rim,48*4);
  for(const {a,b} of beams.slice(0,7)){
    for(const {x,y,z} of [a,b]){
      assert.ok(Math.hypot(x-261.28,z-837.42)<8.74);
      assert.ok(y>top);
      const lane=(x-261.28+z-837.42)*Math.SQRT1_2/1.86;
      assert.ok(Math.abs(lane-Math.round(lane))<.001);
      bands.add(Math.round(lane));
    }
  }
  assert.equal(bands.size,7);
  assert.ok(items.length>60);
  for(const {x,z} of items){
    assert.ok(Math.hypot(x-261.28,z-837.42)>9);
    assert.ok(!ringWalk(x,z,.65));
  }
  assert.equal(posts.length,5);
  for(const [x,z] of posts.slice(0,3))assert.ok(!ringWalk(x,z,.65));
  assert.deepEqual(items,draw(false).items);
});

test('the sand-court ride meets a sagging net between two padded posts',()=>{
  const {walls,posts,beams}=draw(false);
  const {x,z,h}=rideStart('#southcourt');
  const [a,b,c,d]=walls.at(-1);
  assert.deepEqual(posts.slice(3),[[a,b],[c,d]]);
  assert.equal(a,c);
  assert.equal(d-b,10);
  assert.ok(Math.abs(z-(b+d)/2)<.001&&h===Math.PI/2&&a-x>25);
  const tape=beams.filter(l=>l.m==='white');
  assert.equal(tape.length,24);
  assert.ok(Math.abs(tape[0].a.y-tape[12].a.y-.103)<1e-5);
  for(const {a,b} of tape){
    for(const p of [a,b]){
      assert.ok(sandCourt(p.x,p.z));
      const h=p.y-W.ground(p.x,p.z);
      assert.ok(h>1.3&&h<2.8);
    }
  }
});

test('the mesh ends at its bindings and the straps follow both court lines',()=>{
  const {net:B}=draw(true);
  const {P,I,ni,nv}=B;
  assert.equal(ni/3,414);
  assert.equal(nv,630);
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.slice(i,i+3),k=>new Vector3().fromArray(P,3*k));
    assert.ok(b.sub(a).cross(c.sub(a)).x>0);
  }
  const straps=new Set(),ends=new Set();
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3),d=Math.abs(z-835.55);
    if(B.C[4*i]>10000){
      assert.ok(Math.abs(Math.abs(d-4)-.025)<.0001);
      straps.add([x,z].join());
    }
    if(d>4.81)ends.add(z);
    assert.ok(d<4.813&&Math.abs(x-355.8)<.0031&&y>W.ground(x,z)+1.3);
  }
  assert.equal(straps.size,8);
  assert.equal(ends.size,2);
  const full=draw(false).net;
  assert.deepEqual(P,full.P);
  assert.deepEqual(I,full.I);
});

test('all model views have distinct links, an eye above the shore or water and an accessible start',()=>{
  const names=new Set();
  for(const [id,[en,zh,hash]] of Object.entries(lakeViews)){
    assert.ok(!photoNames[id]&&!gardenNames[id]&&!northViews[id]&&!rideStart(id));
    for(const label of [en,zh]){
      assert.ok(label&&!names.has(label));
      names.add(label);
    }
    const start=rideStart(hash);
    assert.ok(start&&!W.inWater(start.x,start.z));
    const {x,z,p,yaw,d,focus,fov}=landmarkLook(id,W.ground);
    const X=x+Math.sin(yaw)*d*Math.cos(p),Z=z+Math.cos(yaw)*d*Math.cos(p);
    const y=W.ground(x,z)+focus+Math.sin(p)*d;
    assert.ok(y>W.ground(X,Z)+1.1&&(!W.inWater(X,Z)||y>19.41),id);
    assert.ok(fov>=35&&fov<=70);
  }
});

test('the round garden has a continuous top, lip and fascia down to the buried edge',()=>{
  for(const compact of [true,false]){
    const {P,I,N,ni}=draw(compact).rim,edges=new Map();
    assert.equal(ni/3,624);
    for(let i=0;i<ni;i+=3){
      const points=Array.from(I.subarray(i,i+3),j=>new Vector3().fromArray(P,j*3));
      const [a,b,c]=points;
      const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      assert.ok(normal.dot(new Vector3().fromArray(N,I[i]*4))>126);
      for(let j=0;j<3;j++){
        const p=points[j],q=points[(j+1)%3],x=p.toArray().join(),y=q.toArray().join();
        if(!edges.delete(y+'/'+x))edges.set(x+'/'+y,p);
      }
    }
    assert.equal(edges.size,48);
    for(const {x,y,z} of edges.values())assert.ok(y<W.ground(x,z));
  }
});

test('the three garden lamps have round globes seated on the shafts without hidden caps',()=>{
  const {lamps,posts}=draw(true);
  assert.equal(lamps.length,6);
  for(let i=0;i<3;i++){
    const {mesh:shaft,x,z}=lamps[i*2],globe=lamps[i*2+1].mesh;
    assert.deepEqual([x,z],posts[i]);
    assert.equal(shaft.nv+globe.nv,81);
    assert.equal((shaft.ni+globe.ni)/3,136);
    assert.deepEqual(shaft.P.slice(96,120),globe.P.slice(0,24));
    const centre=new Vector3(x,W.ground(x,z)+2.496,z);
    for(let j=0;j<globe.nv;j++){
      const p=new Vector3().fromArray(globe.P,3*j);
      assert.ok(Math.abs(p.distanceTo(centre)-.17)<.002);
    }
    for(const {P,I,N,ni} of [shaft,globe])for(let j=0;j<ni;j+=3){
      const [a,b,c]=Array.from(I.slice(j,j+3),k=>new Vector3().fromArray(P,k*3));
      assert.ok(b.sub(a).cross(c.sub(a)).dot(new Vector3().fromArray(N,I[j]*4))>0);
    }
  }
});

test('the garden lamps and court mesh use the existing distance batches',()=>{
  const fittings=[];
  const {lamps}=draw(true,{batch(m,x,z,Buf,uv){
    assert.equal(uv,false);
    fittings.push([x,z,m]);
    return new Buf(uv);
  }});
  assert.equal(lamps.length,0);
  assert.deepEqual(fittings.pop(),[355.8,835.55,'white']);
  assert.deepEqual(fittings,[[246.6,821.45],[256.3,818.73],[271,817.42]]
    .flatMap(([x,z])=>[[x,z,'metal'],[x,z,'white']]));
});
