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

test('2019 and 2022 share three texture-free batches under 1,000 triangles per bus',()=>{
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
  assert.ok(triangles<1000);
});
