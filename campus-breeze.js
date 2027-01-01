// Windfall under the broadleaf trees. One moving batch reuses the actual
// bent leaf geometry, light response and material from the ground litter.
import {Color,Euler,InstancedMesh,Matrix4,Quaternion,Vector3} from './lib/three.module.min.js';
import {schoolWeight} from './campus-light.js';

export function drop(t,seed,rain){
  // The time offset is stable as a tree comes back into view. A leaf can
  // only change course while invisible, between the previous fall and this.
  const elapsed=t*.078+seed,cycle=Math.floor(elapsed);
  const u=(elapsed-cycle)*1.92;
  if(u>=1)return;
  const phase=seed*265+cycle*8,angle=2.2+Math.sin(phase)*1.7;
  const flutter=Math.sin(phase+u*17);
  return {
    x:Math.cos(angle)*1.8+u*(2.1+1.2*rain)+.43*flutter,
    z:Math.sin(angle)*1.65+.46*Math.cos(phase+u*11)-u*.78,
    h:(1-u)*(1+.022*flutter),
    spin:phase+u*6,
    roll:flutter*1.32,
    size:Math.min(1,u*11,(1-u)*13)
  };
}

export function fallingLeaves(scene,model,trees,ground){
  const crowns=[];
  for(const {x,z,s} of trees){
    if(s<.52||schoolWeight(x,z)<.6)continue;
    const seed=Math.sin(x*5+z*13)*4781.59;
    crowns.push({x,z,y:ground(x,z),h:Math.min(9,5.32*s),seed:seed-Math.floor(seed)});
  }
  const batch=new InstancedMesh(model.leaf,model.lm,36);
  batch.name='Windfall';
  batch.frustumCulled=false;
  batch.matrixAutoUpdate=false;
  batch.receiveShadow=true;
  batch.visible=false;
  scene.add(batch);
  const colours=['#d6b651','#b46732','#b4b947','#84a443'].map(s=>new Color(s));
  const p=new Vector3(),q=new Quaternion(),e=new Euler(),size=new Vector3(),matrix=new Matrix4();
  let nearby=[],lastX=Infinity,lastZ=Infinity;
  return function update(x,z,t,rain,weight){
    batch.visible=false;
    if(!weight)return;
    if((lastX-x)**2+(lastZ-z)**2>36){
      nearby=crowns.filter(c=>(c.x-x)**2+(c.z-z)**2<32**2);
      lastX=x;lastZ=z;
    }
    let n=0;
    for(const c of nearby){
      const fall=drop(t,c.seed,rain);
      if(!fall)continue;
      const distance=Math.hypot(c.x-x,c.z-z);
      if(distance>25)continue;
      p.set(c.x+fall.x,c.y+.07+c.h*fall.h,c.z+fall.z);
      q.setFromEuler(e.set(fall.roll,fall.spin,Math.sin(fall.spin)*.72));
      size.setScalar((1.3+.65*c.seed)*fall.size*weight*Math.min(1,(25-distance)/6));
      batch.setMatrixAt(n,matrix.compose(p,q,size));
      batch.setColorAt(n,colours[Math.floor(c.seed*4)]);
      if(++n===36)break;
    }
    if(!n)return;
    batch.count=n;
    batch.instanceMatrix.clearUpdateRanges();
    batch.instanceMatrix.addUpdateRange(0,n*16);
    batch.instanceMatrix.needsUpdate=true;
    batch.instanceColor.clearUpdateRanges();
    batch.instanceColor.addUpdateRange(0,n*3);
    batch.instanceColor.needsUpdate=true;
    batch.visible=true;
  };
}
