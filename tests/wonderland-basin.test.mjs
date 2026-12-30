import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parkingHeights} from '../parking-pose.js';
import {basin,sculpture} from '../wonderland-basin.js';
import {poolVerge,silverGarden} from '../wonderland-island.js';
import {northPlaza} from '../wonderland-plaza.js';
import {wonderlandLook} from '../wonderland-ride.js';

W.setData(data);
W.prepRoads();
const [x,z,width,depth]=basin;
const boxes=[],obstacles=[],buffers={},night=[],mats={};
const api={ground:W.ground,box:(...a)=>boxes.push(a),solid:(...a)=>obstacles.push(a),
  buf:m=>buffers[m]??=new W.Buf(),night,mats};
sculpture(api);
const meshes=Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,b.geo()]));
const {chrome,poolImage,pondMirror}=meshes;
const level=pondMirror.boundingBox.max.y;
const position=(mesh,i)=>new T.Vector3().fromBufferAttribute(mesh.attributes.position,i);

test('level water and the rounded coping fit above the sloping site, away from traffic',()=>{
  const source=W.pts(data.water.find(q=>q[0]===2143&&q[1][0]===5814)[1]);
  assert.ok(W.inside(source,x,z));
  const local=(X,Z)=>[((X-x)-.83*(Z-z))/1.1162,((Z-z)+.14*(X-x))/1.1162];
  assert.equal(obstacles.length,28);
  for(const [X,Z,L,D,angle]of obstacles){
    assert.ok(W.roadGap(X,Z)>3);
    assert.ok(L>.5&&D>0&&Number.isFinite(angle));
  }
  assert.equal(level,pondMirror.boundingBox.min.y);
  for(let i=0;i<pondMirror.attributes.position.count;i++){
    const p=position(pondMirror,i);
    const [u,v]=local(p.x,p.z);
    assert.ok(Math.abs(u)<width/2 && Math.abs(v)<depth/2);
    assert.ok(W.inside(source,p.x,p.z));
    assert.ok(level-W.ground(p.x,p.z)>.16);
    assert.ok(W.roadGap(p.x,p.z)>2);
  }
  const lights=boxes.filter(([m])=>m==='poolLamp');
  for(const dir of [-1,1]){
    const row=lights.filter(([,,y,Z,,,,,,pitch])=>Math.sign(Z-z)===dir&&y>level&&pitch*dir>0);
    assert.equal(row.length,13);
  }
  assert.ok(night.some(([m,k])=>m===mats.poolLamp&&k>1));
  assert.ok(Object.values(meshes).reduce((n,g)=>n+g.index.count/3,boxes.length*12)<15000);
});

test('continuous rails meet over the footplates at every turn in the coping',()=>{
  const feet=boxes.filter(b=>b[7]==='#837d74');
  for(const colour of ['#f9efd6','#a6977d']){
    const rails=boxes.filter(b=>b[7]===colour);
    assert.equal(rails.length,obstacles.length);
    const end=([,a,,b,w,,,,angle],s)=>[a+s*w/2*Math.cos(angle),b-s*w/2*Math.sin(angle)];
    for(const [i,rail] of rails.entries()){
      const [a,b]=end(rail,1),[u,v]=end(rails[(i+1)%rails.length],-1);
      assert.ok(Math.hypot(a-u,b-v)<1e-6);
      assert.ok(feet.some(([,X,,Z])=>Math.hypot(X-a,Z-b)<1e-6));
    }
  }
  for(const [,X,y,Z,w,,d,,angle] of feet){
    assert.ok(Math.abs(y-level-.082)<1e-5);
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
      const p=X-x+a*Math.cos(angle)+b*Math.sin(angle),q=Z-z-a*Math.sin(angle)+b*Math.cos(angle);
      const u=(p-.83*q)/1.1162,v=(q+.14*p)/1.1162;
      const r=Math.hypot(Math.max(0,Math.abs(u)-14),Math.max(0,Math.abs(v)-7.5));
      assert.ok(r>4.14&&r<4.5);
    }
  }
});

test('uplight lenses sit centrally in the inclined housings on both banks',()=>{
  const housings=boxes.filter(b=>b[7]==='#302c2e'&&b[4]===.29);
  assert.equal(housings.length,26);
  for(const [,X,y,Z,,h,d,,,pitch] of housings){
    const [,,a,b,w,H,D,,,angle]=boxes.find(([m,u])=>m==='poolLamp'&&u===X);
    const dh=a+H/2-y-h/2,dz=b-Z;
    assert.equal(angle,pitch);
    assert.ok(Math.abs(dh*Math.cos(angle)+dz*Math.sin(angle))<1e-6);
    assert.ok(Math.abs(Math.hypot(dh,dz)-d/2)<D/2&&H<h&&w<.29);
  }
});

test('steel, rolled edges and reflected shell have consistent winding and no folded triangles',()=>{
  for(const mesh of [chrome,poolImage]){
    const indices=mesh.index.array;
    for(let i=0;i<indices.length;i+=3){
      const ids=indices.subarray(i,i+3);
      const triangle=new T.Triangle(...Array.from(ids,k=>position(mesh,k)));
      assert.ok(triangle.getArea()>1e-6);
      const face=triangle.getNormal(new T.Vector3());
      for(const id of ids){
        const n=new T.Vector3().fromBufferAttribute(mesh.attributes.normal,id);
        assert.ok(Math.abs(n.length()-1)<.01);
        assert.ok(n.dot(face)>.5);
      }
    }
  }
  assert.ok(chrome.boundingBox.min.y>level&&chrome.boundingBox.min.y<level+.12);
  const size=chrome.boundingBox.getSize(new T.Vector3());
  assert.ok(size.y>12&&size.y<12.4&&size.x>18.9&&size.x<19.3);
  // 2022 approach. The tail faces west, the beak east.
  const head=position(chrome,0),tail=position(chrome,55*25);
  assert.ok(head.x>x+9&&head.y>level+9);
  assert.ok(tail.x<x-8&&tail.y<level+1);
  for(let i=0;i<poolImage.attributes.position.count;i++){
    const real=position(chrome,i),mirror=position(poolImage,i);
    assert.equal(real.x,mirror.x);
    assert.equal(real.z,mirror.z);
    assert.ok(Math.abs(real.y+mirror.y-2*level)<1e-5);
  }
});

test('the north view frames the beak, curl and both feet from outside the pool',()=>{
  const pose=wonderlandLook('#silverpool');
  assert.equal(pose.x,x);assert.equal(pose.z,z);
  const c=new T.PerspectiveCamera(pose.fov,4/3,.1,9000),h=W.ground(x,z)+pose.focus;
  const d=pose.d*Math.cos(pose.p);
  c.position.set(x+Math.sin(pose.yaw)*d,h+pose.d*Math.sin(pose.p),z+Math.cos(pose.yaw)*d);
  c.lookAt(x,h,z);
  c.updateMatrixWorld();
  assert.ok(c.position.z<z-depth/2);
  for(let i=0;i<chrome.attributes.position.count;i++){
    const point=position(chrome,i).project(c);
    assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y))<.93&&point.z>0&&point.z<1);
  }
});

test('Clifford Suites keeps the paired panels, six transoms and planting above the plaza',()=>{
  const p=W.pts(data.buildings[5770][4]).reverse();
  const lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
  for(const compact of [false,true]){
    const plants=[],walls=[],panes=[];
    const mats={hedge:{map:null},glass:{map:compact?null:{}}};
    const buffers={};
    const g={scale(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}};
    northPlaza({p,lo,top:lo+101.8},{...api,mats,plants,night:[],RB:Array(6).fill('#fff'),
      cv:()=>[{},g],tx:()=>null,cyl(){},sign(){},box:(...q)=>walls.push(q),
      patch:()=>({material:new T.MeshStandardMaterial()}),
      buf:m=>m==='glass'?{quad:(...a)=>panes.push(a)}:buffers[m]??=new W.Buf()});
    for(let k=0;k<3;k++){
      const ribs=buffers['lily'+k],petals=buffers['petal'+k];
      // Three flowers per colour, each with sixteen light strips and 32 lip panels.
      assert.equal(ribs.nv,3*(16*34+32*4));
      assert.equal(ribs.ni,3*(16*16+32)*6);
      assert.equal(petals.nv,3*(8*9+24*16)*4);
      assert.equal(petals.ni,3*(8*9+24*16)*6);
      let v=0,i=0;
      for(let j=0;j<3;j++)for(let panel=0;panel<32;panel++){
        if(panel%2===0){
          for(let row=0;row<16;row++){
            const a=v+2*row;
            assert.deepEqual([...ribs.I.slice(i,i+6)],[a,a+1,a+3,a,a+3,a+2]);
            assert.ok(ribs.P[3*a+1]<ribs.P[3*(a+2)+1]);
            i+=6;
          }
          v+=34;
        }
        v+=4;i+=6;
      }
    }
    assert.equal(walls.filter(a=>a[7]==='#b77b6a').length,2);
    assert.equal(walls.filter(a=>a[7]==='#54b5c3').length,6);
    assert.ok(panes.every(a=>compact?a[6][0]<.1:a[6][0]>.7));
    assert.ok(plants.length>85);
    for(const [u,v,y] of plants){
      assert.ok(v< -920&&v> -1004);
      assert.ok(y>W.ground(u,v)&&y<W.ground(u,v)+2);
    }
  }
});

test('the floodlights, booth and signed right turn stay clear of the one-way route',()=>{
  const cells={},solids=[],panels=[],boxes=[];
  silverGarden({...W,buf:k=>cells[k]??=new W.Buf(),solid:(...w)=>solids.push(w),
    sign:(...p)=>panels.push(p),box:(...p)=>boxes.push(p),cyl(){},ball(){}});
  assert.equal(boxes.filter(([key])=>key==='poolLamp').length,24);
  assert.equal(panels.length,2);
  assert.equal(W.roads[191].one,1);
  assert.equal(W.roads[246].p.at(-1)[0],589.5);
  for(const [x,z,w,d,ry=0] of solids){
    const c=Math.cos(ry),s=Math.sin(ry);
    for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2])
      assert.ok(W.roadGap(x+u*c+v*s,z+v*c-u*s)>.03);
  }
  // The bank is below the water level anywhere within the rounded
  // rectangle. There used to be a strip of turf across the east corner.
  const bank=cells.hedge;
  for(let i=0;i<bank.nv;i++){
    const X=bank.P[3*i]-x,Z=bank.P[3*i+2]-z;
    const u=(X-.83*Z)/1.1162,v=(Z+.14*X)/1.1162;
    if(Math.abs(u)<=width/2&&Math.abs(v)<=depth/2)assert.ok(bank.P[3*i+1]<level);
  }
  for(const b of Object.values(cells)){
    assert.ok(b.P.every(Number.isFinite));
    for(let i=0;i<b.nv;i++)assert.ok(W.roadGap(b.P[3*i],b.P[3*i+2])>.03);
  }
});

test('the two rows of trees frame the silver bird without changing the seeded list',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const order=items.slice(),moved=[];
  poolVerge(items);
  assert.equal(items.length,order.length);
  items.forEach((t,i)=>{
    assert.equal(t,order[i]);
    if(t.k===0&&t.x!==data.items[i][0]/10){
      assert.ok(W.roadGap(t.x,t.z)>4);
      assert.ok(moved.every(([u,v])=>Math.hypot(u-t.x,v-t.z)>5));
      moved.push([t.x,t.z]);
    }
  });
  assert.equal(moved.length,13);
});

test('the concrete bend remains visible over the bank below the booth',()=>{
  const all=W.roads.slice(),r=all[191],X=[],Z=[];
  for(let d=146;d<164;d+=.125){
    const [x,z,dx,dz]=W.at(r,d);
    for(let offset=-3.64;offset<=3.64;offset+=.135){
      X.push(x-offset*dz);Z.push(z+offset*dx);
    }
  }
  try{
    for(const compact of [false,true]){
      W.roads.splice(0,W.roads.length,r);
      for(const key of ['road','lane','pave','plain','kerb','paint'])W.mats[key]=new T.MeshBasicMaterial();
      W.makeRoads([],compact);
      const scene=new T.Scene();
      W.flush(scene);
      const Y=parkingHeights(X,Z,scene,{lane:W.mats.lane,road:W.mats.road},W.ground);
      assert.ok(Y.every((y,i)=>y-W.ground(X[i],Z[i])>.01));
    }
  }finally{W.roads.splice(0,W.roads.length,...all)}
});
