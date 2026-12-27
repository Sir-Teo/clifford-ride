// Construction batches for close architectural trim. Keep whole boxes together
// and use conservative world bounds, so a long railing can't vanish at a tile edge.
import * as T from './lib/three.module.min.js';

export function trimBox(w,h,d){
  // The largest face of the box fits in one square metre. Exclude long beams.
  return Math.max(w,h,d)<5 && Math.max(w*h,h*d,w*d)<1;
}

function lengthSq(a,b){
  return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
}
export function trimPanel(a,b,c,d){
  // Test opposite edges too, to keep flared walls and nonrectangular roofs.
  const w=Math.max(lengthSq(a,b),lengthSq(c,d));
  const h=Math.max(lengthSq(b,c),lengthSq(d,a));
  return Math.max(w,h)<16 && w*h<.25;
}

export function closeDetails(){
  const tiles=new Map(),visible=[];
  const unit=new T.BoxGeometry();
  unit.setAttribute('color',new T.BufferAttribute(new Float32Array(24*3).fill(1),3));
  function tile(name,x,z){
    const id=name+'|'+Math.floor(x/125)+'|'+Math.floor(z/125);
    let t=tiles.get(id);
    if(!t){
      t={name,count:0};
      tiles.set(id,t);
    }
    return t;
  }
  function batch(name,x,z,Buffer){
    const t=tile(name,x,z);
    return t.panels??=new Buffer();
  }
  const transform=new T.Matrix4(),angles=new T.Euler(),scale=new T.Vector3();
  function box(name,x,y,z,w,h,d,rgb,ry,rx,rz){
    const t=tile(name,x,z),i=t.count++;
    if(!t.matrices || i*16===t.matrices.length){
      const matrices=new Float32Array(Math.max(32,i*2)*16);
      const colors=new Float32Array(Math.max(32,i*2)*3);
      if(i){matrices.set(t.matrices);colors.set(t.colors)}
      t.matrices=matrices;
      t.colors=colors;
    }
    transform.makeRotationFromEuler(angles.set(rx,ry,rz,'YXZ'))
      .scale(scale.set(w,h,d)).setPosition(x,y+h/2,z).toArray(t.matrices,i*16);
    t.colors.set(rgb,i*3);
  }
  function add(scene,m,bounds){
    m.castShadow=m.receiveShadow=true;
    m.matrixAutoUpdate=false;
    visible.push({m,bounds});
    scene.add(m);
  }
  function flush(scene,materials,prepare){
    for(const t of tiles.values()){
      const material=materials[t.name];
      if(t.panels){
        prepare(material);
        const geo=t.panels.geo();
        add(scene,new T.Mesh(geo,material),geo.boundingBox);
      }
      if(t.count){
        const mesh=new T.InstancedMesh(unit,material,t.count);
        mesh.instanceMatrix.array.set(t.matrices.subarray(0,t.count*16));
        mesh.instanceColor=new T.InstancedBufferAttribute(t.colors.slice(0,t.count*3),3);
        mesh.computeBoundingBox();
        mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new T.Sphere());
        add(scene,mesh,mesh.boundingBox);
      }
    }
    tiles.clear();
  }
  function update(camera,range){
    // A telephoto inspection view still resolves trim from farther away.
    const limit=range*Math.max(1,camera.projectionMatrix.elements[5]/1.7);
    for(const {m,bounds} of visible)m.visible=bounds.distanceToPoint(camera.position)<limit;
  }
  return {batch,box,flush,update};
}
