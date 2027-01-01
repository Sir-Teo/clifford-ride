// What people carry: umbrella, telephone, shopping bag, newspaper, and a
// pushchair that rolls ahead. Each kind is one instanced mesh per build.
import * as T from './lib/three.module.min.js';
import {merge} from './models.js';
const HAND=13,half=x=>T.DataUtils.fromHalfFloat(x);
const box=(x,y,z)=>new T.BoxGeometry(x,y,z);

function umbrella(){
  const g=[],canopy=new T.SphereGeometry(.56,8,5,0,Math.PI*2,0,.86);
  canopy.scale(1,.78,1);canopy.computeVertexNormals();canopy.translate(0,.31,0);
  g.push([canopy,null,'#ffffff']);
  g.push([new T.CylinderGeometry(.005,.005,.82,6).translate(0,.34,0),null,'#8d9196']);
  g.push([new T.CylinderGeometry(.013,.015,.12,8).translate(0,-.04,0),null,'#25211f']);
  g.push([new T.CylinderGeometry(.002,.006,.06,6).translate(0,.775,0),null,'#25211f']);
  for(let i=0;i<8;i++)g.push([box(.44,.004,.004).rotateZ(-.42).translate(.21,.655,0).rotateY(i*Math.PI/4),null,'#8d9196']);
  return merge(g);
}
const phone=()=>merge([[box(.073,.152,.008),null,'#17181b'],[box(.067,.142,.001).translate(0,0,.0046),null,'#5f7f9d']]);
function bag(){
  const sack=new T.CylinderGeometry(.075,.13,.3,10,4),p=sack.attributes.position;
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i);p.setXYZ(i,p.getX(i)*(1+.07*Math.sin(a*5+y*9)),y,p.getZ(i)*.62*(1+.09*Math.cos(a*3+y*13)))}
  sack.computeVertexNormals();sack.translate(0,-.3,0);
  return merge([[sack,null,'#ffffff'],[box(.012,.17,.05).rotateZ(.25).translate(-.03,-.08,0),null,'#ffffff'],[box(.012,.17,.05).rotateZ(-.25).translate(.03,-.08,0),null,'#ffffff']]);
}
const paper=()=>merge([[box(.27,.38,.002).rotateY(.12).translate(-.135,0,0),null,'#d6d3c9'],[box(.27,.38,.002).rotateY(-.12).translate(.135,0,0),null,'#d6d3c9'],
  ...[0,1,2,3,4,5].flatMap(i=>[-.135,.135].map(x=>[box(.21,.028,.0012).rotateY(x<0?.12:-.12).translate(x,.13-i*.052,-.0022),null,'#8b8a86']))]);
function pram(){
  const g=[],grey='#35383d',metal='#9aa0a5',wheel=(x,z)=>{g.push([new T.CylinderGeometry(.085,.085,.028,14).rotateZ(Math.PI/2).translate(x,.085,z),null,'#1f2022']);g.push([new T.CylinderGeometry(.045,.045,.031,10).rotateZ(Math.PI/2).translate(x,.085,z),null,metal])};
  for(const x of [-.23,.23]){
    wheel(x,-.2);wheel(x,.33);
    const bar=(y0,z0,y1,z1)=>{const d=Math.hypot(y1-y0,z1-z0);g.push([new T.CylinderGeometry(.011,.011,d,6).rotateX(Math.atan2(z1-z0,y1-y0)).translate(x,(y0+y1)/2,(z0+z1)/2),null,metal])};
    bar(.1,.33,.98,-.34);bar(.1,-.2,.56,.06);
  }
  g.push([new T.CylinderGeometry(.014,.014,.48,8).rotateZ(Math.PI/2).translate(0,.98,-.34),null,grey]);
  g.push([box(.4,.05,.3).rotateX(-.12).translate(0,.44,.1),null,'#ffffff'],[box(.4,.46,.045).rotateX(-.5).translate(0,.64,-.12),null,'#ffffff'],[box(.38,.16,.26).translate(0,.2,.06),null,grey]);
  const hood=new T.CylinderGeometry(.25,.25,.42,12,1,true,0,1.9).rotateZ(Math.PI/2).rotateX(-1.1).translate(0,.72,-.02);
  g.push([hood,null,'#ffffff'],[box(.38,.22,.03).rotateX(.5).translate(0,.33,.3),null,'#ffffff']);
  // The handle stands where the hands of the walking clip are.
  return merge(g).translate(0,0,.8);
}

// Where the right hand is in the middle of a clip, and where its prop sits.
function grip({head,motion,width},f,clip,build){
  const set=head.sets[f?'f':'m'],[start,n]=set.clips[clip],row=start+(n>>1),J=set.joints;
  const pose=b=>{const o=(row*width*2+(f?width:0)+b*3)*4,d=motion.data,e=i=>half(d[o+i]);return new T.Matrix4().set(e(0),e(1),e(2),e(3),e(4),e(5),e(6),e(7),e(8),e(9),e(10),e(11),0,0,0,1)};
  const at=b=>new T.Vector3(...J[b]).applyMatrix4(pose(b)),along=(a,b)=>new T.Vector3(...J[b]).sub(new T.Vector3(...J[a])).normalize().transformDirection(pose(b));
  const world=build({hand:at(HAND),left:at(9),reach:along(12,HAND),other:along(8,9),face:at(5).add(new T.Vector3(0,.09,.08))});
  return pose(HAND).invert().multiply(world);
}
const facing=(at,to,up)=>{const m=new T.Matrix4().lookAt(to,at,up);return m.setPosition(at)};
const kinds={
  umbrella:[umbrella,'umbrella',({hand,reach})=>new T.Matrix4().makeRotationFromEuler(new T.Euler(-.12,.2,-.07)).setPosition(hand.addScaledVector(reach,.085))],
  phone:[phone,'phone',({hand,reach,face})=>{const p=hand.addScaledVector(reach,.1);return facing(p.add(face.clone().sub(p).normalize().multiplyScalar(.022)),face,reach.lengthSq()?new T.Vector3(0,1,.2):null)}],
  bag:[bag,'bag',({hand,reach})=>new T.Matrix4().setPosition(hand.addScaledVector(reach,.09))],
  paper:[paper,'read',({hand,left,reach,other,face})=>{const p=hand.addScaledVector(reach,.1).lerp(left.addScaledVector(other,.1),.5);return facing(p.add(new T.Vector3(0,.06,.02)),face,new T.Vector3(0,1,0))}]
};
export function makeProps(o){
  const {S,bones,propPaint,shadowPaint,cap}=o,made=new Map(),colour=new T.Color();
  const mats=[null,null];
  function mesh(kind,f){
    const key=kind+(f?1:0);
    let m=made.get(key);
    if(m)return m;
    let g,material;
    if(kind==='pram'){
      g=pram();material=mats[2]??=Object.assign(new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),{
        onBeforeCompile:s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=color; if(color.r>.99)vColor*=instanceColor;')},customProgramCacheKey:()=>'folk-pram'});
    }else{
      const [build,clip,place]=kinds[kind];
      g=build();g.applyMatrix4(grip(o,f,clip,place));
      const n=g.attributes.position.count,j=new Uint8Array(n*4),w=new Uint8Array(n*4);
      for(let i=0;i<n;i++){j[i*4]=HAND;w[i*4]=255}
      g.setAttribute('sj',new T.BufferAttribute(j,4));g.setAttribute('sw',new T.BufferAttribute(w,4,true));
      const iF=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);iF.setUsage(T.DynamicDrawUsage);g.setAttribute('iF',iF);
      material=mats[+f]??=propPaint(bones,f);
    }
    m=new T.InstancedMesh(g,material,cap);
    m.name='Carried '+kind;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
    if(kind!=='pram')m.customDepthMaterial=shadowPaint[+f];
    m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.count=0;
    S.add(m);made.set(key,m);
    return m;
  }
  return {
    meshes:made,
    begin(show=true){for(const m of made.values()){m.count=0;m.visible=show}},
    add(kind,f,matrix,frame,tint){
      const m=mesh(kind,kind==='pram'?false:f),n=m.count;
      if(n>=cap)return;
      m.instanceMatrix.array.set(matrix,16*n);
      m.geometry.attributes.iF?.setXYZW(n,frame[0],frame[1],frame[2],0);
      m.setColorAt(n,colour.fromArray(tint));
      m.count=n+1;
    },
    end(upload){for(const m of made.values())if(m.count){upload(m.instanceMatrix,m.count);upload(m.instanceColor,m.count);if(m.geometry.attributes.iF)upload(m.geometry.attributes.iF,m.count)}}
  };
}
