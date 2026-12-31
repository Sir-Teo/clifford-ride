import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Vector3,Matrix4} from '../lib/three.module.min.js';
import {schoolBusYard,graduationBus,busBays} from '../school-buses.js';

function loadBus(make){
  const scene=new Scene();
  make(scene).show(true);
  return scene.children[0].children;
}

test('the projecting bonnet clears the windscreen and only the high mirrors overhang the parking footprint',()=>{
  const [shell,tyres]=loadBus(schoolBusYard);
  const p=shell.geometry.attributes.position;
  let nose=0,screen=0,top=0,mirrors=0;
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
    assert.ok(Math.abs(z)<=5.6);
    if(x>1.24){
      assert.ok(y>2.18&&z< -4&&z> -4.3);
      mirrors++;
    }
    if(y<1.4)nose=Math.min(nose,z);
    if(y>1.4&&x<1)screen=Math.min(screen,z);
    top=Math.max(top,y);
  }
  assert.ok(mirrors>0&&screen-nose>1.25&&screen-nose<1.55);
  assert.ok(top>3.25&&top<3.35);
  const m=new Matrix4();
  for(let i=0;i<tyres.count;i++){
    tyres.getMatrixAt(i,m);
    const [x,z]=busBays[Math.floor(i/4)];
    const bounds=tyres.geometry.boundingBox.clone().applyMatrix4(m);
    assert.ok(bounds.min.x>=x-1.24&&bounds.max.x<=x+1.24);
    assert.ok(Math.abs(bounds.min.y)<.001);
    const dz=bounds.getCenter(new Vector3()).z-z;
    assert.ok((dz< -4.3&&dz> -4.8)||(dz>2.8&&dz<3.4));
  }
});

test('the equipment cover sits above a recessed seam and all four arches meet the tyres',()=>{
  const [shell]=loadBus(schoolBusYard);
  const p=shell.geometry.attributes.position;
  for(const side of [-1,1]){
    const seam=new Map(),arches=[new Set(),new Set()];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)*side,y=p.getY(i),z=p.getZ(i);
      if(x<0)continue;
      if(y>3.12&&x>.8&&x<.95)seam.set(y.toFixed(3),Math.max(x,seam.get(y.toFixed(3))||0));
      if(Math.abs(x-1.225)>.001)continue;
      for(const [j,axle] of [-4.52,3.05].entries()){
        const r=Math.hypot(y-.5,z-axle);
        if(r<.5){
          assert.ok(r<=.5*Math.cos(Math.PI/12));
          arches[j].add(z);
        }
      }
    }
    assert.ok(seam.get('3.124')<seam.get('3.170')&&seam.get('3.290')<seam.get('3.170'));
    for(const arc of arches)assert.equal(arc.size,9);
  }
});

test('the side transoms and sliding vents expose the recessed frame on both sides',()=>{
  const [shell]=loadBus(schoolBusYard);
  const p=shell.geometry.attributes.position;
  for(const s of [-1,1]){
    const depth=(y,z)=>{
      let outer=0;
      for(let i=0;i<p.count;i+=4){
        const x=s*p.getX(i);
        if(x>outer&&p.getY(i)<y&&p.getY(i+2)>y&&p.getZ(i)<z&&p.getZ(i+2)>z)outer=x;
      }
      return outer;
    };
    // The second bay has a sliding vent, the third has one fixed pane.
    const frame=depth(2.41,-2.17),glass=depth(2.2,-2.17);
    assert.ok(frame>1.21&&frame<glass);
    assert.equal(depth(2.5,-2.17),frame);
    for(const z of [-2.22,-2.12,-1.006])assert.equal(depth(2.5,z),glass);
  }
});

test('2019 and 2022 share three texture-free batches within 900 triangles per bus',()=>{
  const yard=loadBus(schoolBusYard),single=loadBus(graduationBus);
  assert.deepEqual(yard.map(m=>m.count),[5,20,5]);
  assert.deepEqual(single.map(m=>m.count),[1,4,1]);
  let triangles=0;
  for(const [i,m] of single.entries()){
    assert.equal(m.geometry,yard[i].geometry);
    assert.equal(m.material,yard[i].material);
    assert.equal(m.material.map,null);
    const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,idx=g.index.array;
    triangles+=m.count*idx.length/3;
    const point=i=>new Vector3().fromBufferAttribute(p,i);
    for(let j=0;j<idx.length;j+=3){
      const a=point(idx[j]),b=point(idx[j+1]),c=point(idx[j+2]);
      const normal=new Vector3().fromBufferAttribute(n,idx[j]);
      assert.ok(b.sub(a).cross(c.sub(a)).dot(normal)>1e-7,'outward, non-degenerate face');
    }
  }
  assert.ok(triangles<=900);
});
