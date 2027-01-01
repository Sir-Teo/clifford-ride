import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeAccess,southLakeEntry} from '../lake-access.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const shades=[],solids=[],items=[],lenses=[],meshes={};
const buf=m=>meshes[m]??=new W.Buf();
const mats={lakePave:{},lakeStone:{},lakeDownlight:{}};
// The south shelters share these batches with the western lookout.
for(const name of ['lakePave','lakeStone'])buf(name).v(283,19,770,0,1,0,0,0,1,1,1);
let samples=0;
lakeAccess({ground:(x,z)=>{samples++;return W.ground(x,z)},lin:W.lin,items,mats,buf,V:(...v)=>new T.Vector3(...v),
  solid:(...v)=>solids.push(v),cyl(){},beam(){},at:(...p)=>p,put:(m,g,p)=>lenses.push([m,...p]),
  box:(m,x,y,z,w,h,d)=>{
    assert.ok(Math.min(w,h,d)>0&&Number.isFinite(x+y+z));
    if(m==='lakeDownlight')shades.push([x,y,z,w,h,d]);
    buf(m).v(x,y,z,0,1,0,0,0,1,1,1);
  }});
for(const [x,z,k,s] of data.items){
  if(x<3190||x>3400||z<8590||z>8680)continue;
  const t={x:x/10,z:z/10,k,s:s/100};
  southLakeEntry(t);
  if(k===4||k===3)items.push(t);
}
for(const {k,x,z} of items)solids.push(k===4?[x,z,2.4,5.2]:[x,z,.24,.24]);

test('both paths clear the piers, seats, lamps and cars, including the turn under the gable',()=>{
  function clear(x,z,half){
    for(const [X,Z,w,d] of solids)
      assert.ok(Math.abs(x-X)>w/2+half||Math.abs(z-Z)>d/2+half,[x,z,X,Z].join());
  }
  for(const [id,length] of [[718,65],[713,32]]){
    for(let d=0;d<=length;d+=.1){
      const [x,z]=W.at(W.roads[id],d);
      clear(x,z,1);
    }
  }
  for(let z=822.8;z>815;z-=.1)clear(329.9,z,1.28);
  for(let x=329.7;x<354;x+=.1)clear(x,835.55,1.28);
});

test('two nose-out parking positions leave the street and palm beds clear',()=>{
  const cars=items.filter(t=>t.k===4);
  assert.equal(cars.length,2);
  assert.ok(cars.some(t=>t.x<329)&&cars.some(t=>t.x>329));
  for(const {x,z,s} of cars){
    assert.equal(s,0);
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    assert.ok(W.roadGap(x,z)>2.6);
    for(const [u,v,k] of data.items){
      if(k>3||Math.abs(u/10-x)>5||Math.abs(v/10-z)>6)continue;
      const t={x:u/10,z:v/10,k};
      southLakeEntry(t);
      assert.ok(Math.abs(x-t.x)>1.4||Math.abs(z-t.z)>2.67);
    }
  }
});

test('the five-globe standard and two path lights illuminate only the new vertices',()=>{
  assert.equal(lenses.length,7);
  assert.ok(lenses.every(([m,x,y,z])=>m==='lakeDownlight'&&y>W.ground(x,z)+3));
  const g=meshes.lakePave;
  for(const batch of [g,meshes.lakeStone]){
    assert.equal(batch.C[3],65535);
    const light=batch.C.slice(4,batch.nv*4).filter((v,i)=>i%4===3);
    assert.ok(light.some(v=>v>1000)&&light.some(v=>v<350));
  }
  for(let i=1;i<g.nv;i++){
    const [x,y,z]=g.P.slice(i*3,i*3+3),h=y-W.ground(x,z);
    assert.ok(h>.11&&h<.16);
    if(z<827)assert.ok(h>.13);
  }
});

test('four west-facing pavilion shades stay on their piers above the crossing',()=>{
  assert.equal(shades.length,4);
  for(const [i,[x,y,z,w,h,d]] of shades.entries()){
    assert.ok(Math.abs(x+w/2-(336.95-2.18-.35))<.002);
    assert.ok(Math.abs(z-835.55-[-4.19,-1.93,1.93,4.19][i])<.001);
    assert.ok(Math.abs(z-835.55)-d/2>1.18);
    assert.ok(y-W.ground(x,z)-.114>2.1&&y+h<W.ground(x,z)+2.83);
  }
});

test('both grass grids, pavement returns and pavilion paths support wheels and feet on the same slope',async()=>{
  const {lakePaving,lakeFloor}=await import('../lake-walk.js');
  const grid=meshes.shanPaver;
  assert.equal(grid.ni,12);
  assert.ok(mats.shanPaver.map.isDataTexture);
  for(const start of [0,8])
    assert.deepEqual([...grid.U.slice(start,start+8)],[0,0,0,1,1,1,1,0]);
  const kerb=meshes.kerb;
  assert.equal(kerb.U[12],22);
  for(const mesh of [grid,meshes.pave,kerb,meshes.lakePave]){
    if(mesh!==meshes.lakePave)assert.equal(mesh.ni,12);
    for(let i=0;i<mesh.ni;i+=3){
      const [a,b,c]=Array.from(mesh.I.slice(i,i+3),j=>mesh.P.slice(3*j,3*j+3));
      for(let u=0;u<=20;u++)for(let v=0;v<=20-u;v++){
        const [x,y,z]=Array.from(a,(w,j)=>w+((b[j]-w)*u+(c[j]-w)*v)/20);
        assert.ok(lakePaving(x,z),[x,z].join());
        if(mesh!==kerb&&z>=865.46)continue; // covered by the stone lip
        assert.ok(Math.abs(lakeFloor(x,z,W.ground,0)-y)<.008,[x,y,z].join());
      }
    }
  }
  for(let i=0;i<420;i++){
    const [x,z]=W.at(W.roads[718],4.6+i*.099);
    assert.ok(lakePaving(x,z)&&lakeFloor(x,z,W.ground,0)-W.ground(x,z)>.11,[x,z].join());
  }
  for(const x of [323.9,327.6,330.9,335.1])assert.ok(!lakePaving(x,861));
  assert.ok(!lakePaving(325.73,866.2));
});

test('the flared feet, square shafts and capitals join on all twelve piers',()=>{
  const {I,P,N,ni}=meshes.lakeStone;
  // The fixture stores only a sample vertex for each box. These indexed
  // faces are the continuous profiles that replace six boxes per pier.
  assert.equal(ni/3,12*50);
  const point=i=>new T.Vector3().fromArray(P,I[i]*3);
  for(let i=0;i<ni;i+=3){
    const a=point(i),b=point(i+1),c=point(i+2);
    const normal=new T.Vector3().fromArray(N,I[i]*4);
    assert.ok(b.sub(a).cross(c.sub(a)).dot(normal)>0);
  }
  for(let i=0;i<ni;i+=150){
    for(const [j,w] of [.699,.699,.527,.436,.436,.663].entries()){
      const start=i+j*24;
      assert.ok(Math.abs(point(start).distanceTo(point(start+1))-w)<.0001);
      if(j)for(let k=start;k<start+24;k+=6){
        assert.deepEqual(point(k),point(k-24+5));
        assert.deepEqual(point(k+1),point(k-24+2));
      }
    }
  }
  assert.ok(samples<=287);
});
