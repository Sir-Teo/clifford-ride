// Outside film comparisons the five parked buses are part of the yard.
// The far view needs little more than the five roofs over the lane paint.
import {BoxGeometry,Color,InstancedMesh,Matrix4,MeshLambertMaterial} from './lib/three.module.min.js';
import {schoolBusYard,graduationBus,busBays} from './school-buses.js';
import {upperWestY} from './academy-site.js';

function distant(){
  const m=new InstancedMesh(new BoxGeometry(),new MeshLambertMaterial(),5*busBays.length);
  const pose=new Matrix4(),paint=new Color();
  let i=0;
  for(const [x,z] of busBays){
    const part=(y,v,w,h,d,c)=>{
      m.setMatrixAt(i,pose.makeScale(w,h,d).setPosition(x,upperWestY+y,z+v));
      m.setColorAt(i++,paint.setHex(c));
    };
    part(.89,0,2.43,1.16,11.06,0xffbd32);
    part(2.03,.67,2.42,1.25,9.71,0x263c48);
    part(2.85,.67,2.43,.47,9.74,0xffc63d);
    part(3.157,.71,1.78,.155,3.45,0xffd65d);
    part(.21,0,2.04,.42,8.08,0x272722);
  }
  m.name='School bus roofs';
  return m;
}

export function yardFleet(scene){
  const fleet=schoolBusYard(scene),coach=graduationBus(scene);
  let last=0,roofs;
  return (eye,photo,graduation)=>{
    const r=(eye.x-268)**2+(eye.z+242)**2+(eye.y-upperWestY)**2;
    // The plaza film records one coach at the north end. Preserve that
    // arrangement when returning to the air over the same walk.
    const mode=photo==='#plaza2019'||!photo&&graduation?1:
      photo==='#buses2022'?2:photo?0:r<(last===2?174:151)**2?2:r<1600**2?3:0;
    if(last===mode)return;
    last=mode;
    coach.show(mode===1);
    fleet.show(mode===2);
    if(mode===3&&!roofs)scene.add(roofs=distant());
    if(roofs)roofs.visible=mode===3;
  };
}
