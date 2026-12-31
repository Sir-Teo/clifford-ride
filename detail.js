// Construction batches for close architectural trim. Keep whole boxes together
// and use conservative world bounds, so a long railing can't vanish at a tile edge.
import * as T from './lib/three.module.min.js';
import {trimRange} from './static-range.js';
import {dropUploadedArray,nextCapacity,resizeStorage} from './static-storage.js';

export function trimBox(w,h,d){
  // The largest face of the box fits in one square metre. Exclude long beams.
  return Math.max(w,h,d)<5 && Math.max(w*h,h*d,w*d)<1;
}

// Keep long supports in the skyline. Only slender bars and small fittings
// belong with the nearby frames, even when their cross section tapers.
export function trimRod(width,length){
  return width>0&&length>0&&width<.45&&length<3.2&&width*length<.38;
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

export function closeDetails(tight=false){
  const tiles=new Map(),visible=[];
  const unit=new T.BoxGeometry();
  unit.setAttribute('color',new T.BufferAttribute(new Float32Array(24*3).fill(1),3));
  function tile(name,x,z){
    const id=name+'|'+Math.floor(x/250)+'|'+Math.floor(z/250);
    let t=tiles.get(id);
    if(!t){
      t={name,count:0};
      tiles.set(id,t);
    }
    return t;
  }
  function batch(name,x,z,Buffer,useUV=true){
    const t=tile(name,x,z);
    return t.panels??=new Buffer(useUV);
  }
  const transform=new T.Matrix4(),angles=new T.Euler(),scale=new T.Vector3();
  function box(name,x,y,z,w,h,d,rgb,ry,rx,rz){
    const t=tile(name,x,z),i=t.count++;
    if(!t.matrices || i*16===t.matrices.length){
      const n=i?nextCapacity(i,i+1,tight):32;
      t.matrices=i?resizeStorage(t.matrices,n*16):new Float32Array(n*16);
      t.colors=i?resizeStorage(t.colors,n*3):new Float32Array(n*3);
    }
    transform.makeRotationFromEuler(angles.set(rx,ry,rz,'YXZ'))
      .scale(scale.set(w,h,d)).setPosition(x,y+h/2,z).toArray(t.matrices,i*16);
    t.colors.set(rgb,i*3);
  }
  function add(scene,m,bounds,work){
    trimRange(m,work);
    // Tiny <1 m^2 trim fixtures barely register in the street shadow map.
    m.castShadow=false;
    m.receiveShadow=true;
    m.matrixAutoUpdate=false;
    const {min,max}=bounds;
    visible.push({m,minX:min.x,minY:min.y,minZ:min.z,maxX:max.x,maxY:max.y,maxZ:max.z});
    scene.add(m);
  }
  function flush(scene,materials,prepare,pack,work=[]){
    for(const t of tiles.values()){
      const material=materials[t.name];
      if(t.panels){
        const geo=t.panels.geo(prepare(material));
        pack?.(geo,material);
        add(scene,new T.Mesh(geo,material),geo.boundingBox,work);
      }
      if(t.count){
        // Hand over the static transforms directly. Only the precomputed
        // bounds are used after drawing, including on a return visit.
        const mesh=new T.InstancedMesh(unit,material,0);
        mesh.count=t.count;
        mesh.instanceMatrix=new T.InstancedBufferAttribute(resizeStorage(t.matrices,t.count*16),16);
        mesh.instanceColor=new T.InstancedBufferAttribute(resizeStorage(t.colors,t.count*3),3);
        t.matrices=t.colors=null;
        mesh.computeBoundingBox();
        mesh.boundingSphere=mesh.boundingBox.getBoundingSphere(new T.Sphere());
        mesh.instanceMatrix.onUpload(dropUploadedArray);
        mesh.instanceColor.onUpload(dropUploadedArray);
        add(scene,mesh,mesh.boundingBox,work);
      }
    }
    tiles.clear();
  }
  let lastX=NaN,lastY=NaN,lastZ=NaN,lastLimit=-1;
  function update(camera,range){
    // A telephoto inspection view still resolves trim from farther away.
    const limit=range*Math.max(1,camera.projectionMatrix.elements[5]/1.7);
    const {x,y,z}=camera.position;
    if(limit===lastLimit&&(x-lastX)**2+(y-lastY)**2+(z-lastZ)**2<.0625)return;
    lastX=x;lastY=y;lastZ=z;lastLimit=limit;
    const limSq=limit*limit;
    for(let i=0;i<visible.length;i++){
      const v=visible[i];
      const dx=x<v.minX?v.minX-x:x>v.maxX?x-v.maxX:0;
      const dy=y<v.minY?v.minY-y:y>v.maxY?y-v.maxY:0;
      const dz=z<v.minZ?v.minZ-z:z>v.maxZ?z-v.maxZ:0;
      v.m.visible=dx*dx+dy*dy+dz*dz<limSq;
    }
  }
  return {batch,box,flush,update};
}
