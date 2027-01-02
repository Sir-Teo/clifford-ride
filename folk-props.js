// What people carry: umbrella, telephone, shopping bag, newspaper, a
// pushchair that rolls ahead and a small dog on a lead. Each kind is one instanced mesh per build.
import * as T from './lib/three.module.min.js';
import {merge} from './models.js';
import {fetchAsset,loadImage} from './loading.js';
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
// 买菜车: a cloth shopping bag on two wheels, pulled along behind.
function trolley(){
  const g=[],metal='#8f959a',R=new T.Matrix4().makeRotationX(-.42);
  for(const x of [-.15,.15]){
    g.push([new T.CylinderGeometry(.07,.07,.026,14).rotateZ(Math.PI/2).translate(x*1.18,.07,0),null,'#1f2022'],[new T.CylinderGeometry(.03,.03,.03,8).rotateZ(Math.PI/2).translate(x*1.18,.07,0),null,metal]);
    g.push([new T.CylinderGeometry(.008,.008,.95,6).translate(x*.8,.5,0),R,metal]);
  }
  const sack=new T.BoxGeometry(.3,.5,.2,4,6,3),p=sack.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),b=1+.1*Math.cos(y*5)+.03*Math.sin(y*23+p.getX(i)*17);p.setXYZ(i,p.getX(i)*b,y,p.getZ(i)*b)}
  sack.computeVertexNormals();
  g.push([sack.translate(0,.37,.115),R,'#ffffff'],[box(.31,.07,.21).translate(0,.635,.117),R,'#ffffff'],[box(.2,.17,.012).translate(0,.3,.222),R,'#2b2f35'],[new T.CylinderGeometry(.013,.013,.25,8).rotateZ(Math.PI/2).translate(0,.965,0),R,'#26282c']);
  return merge(g).rotateY(Math.PI).translate(-.27,0,-.5);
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

// A beagle from Microsoft Rocketbox. It trots on the walker's own phase:
// diagonal legs together, each swinging about its shoulder or hip.
const trot=`attribute vec4 leg;attribute vec2 iPace;uniform float folkTime;
void trot(inout vec3 p){
  if(leg.z>1.5){p.x+=leg.w*(p.y-leg.x+.1)*.35*sin(folkTime*(8.+iPace.y*3.)+iPace.x);return;}
  float u=(iPace.x*2.+leg.z)*6.2832,s=sin(u)*iPace.y,lift=max(0.,cos(u))*iPace.y,a=s*.5*leg.w,d=clamp((leg.x-p.y)/.3,0.,1.)*leg.w;
  vec2 q=vec2(p.y-leg.x,p.z-leg.y);float c=cos(a),n=sin(a);
  if(leg.w>.01)p.yz=vec2(leg.x+q.x*c+q.y*n,leg.y+q.y*c-q.x*n)+vec2(lift*.035*d+(1.-c)*.3*d,-lift*.03*d*d);
  p.y+=.008*iPace.y*sin(u*2.)*(1.-leg.w);
}
`;
async function dog(time){
  const [b,image]=await Promise.all([fetchAsset('./models/folk/dog.bin',async r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),loadImage('./models/folk/dog.webp')]);
  const [n,count]=new Uint32Array(b,0,2),q=new Int16Array(b,8,n*12),L=8;
  // The lead hangs from the walker's right hand to the collar.
  const from=[0,.4,.165],to=[.2,.93,-.27];
  const P=[],N=[],U=[],G=[],I=Array.from(new Uint16Array(b,8+n*24,count));
  for(let i=0;i<n;i++){const v=k=>q[i*12+k]/8000;P.push(v(0),v(1),v(2));N.push(v(3),v(4),v(5));U.push(v(6),v(7));G.push(v(8),v(9),v(10),v(11))}
  for(let i=0;i<=L;i++){const t=i/L,s=.1*Math.sin(Math.PI*t);for(const e of [-.005,.005]){P.push(from[0]+(to[0]-from[0])*t+e,from[1]+(to[1]-from[1])*t-s,from[2]+(to[2]-from[2])*t);N.push(0,1,0);U.push(.02,.02);G.push(0,0,0,0)}
    if(i){const k=n+i*2;I.push(k-2,k-1,k,k-1,k+1,k)}}
  const g=new T.BufferGeometry();
  for(const [k,a,c] of [['position',P,3],['normal',N,3],['uv',U,2],['leg',G,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,c));
  g.setIndex(I);g.translate(-.42,0,.55);
  const a=g.attributes.leg;for(let i=0;i<n;i++)a.setY(i,a.getY(i)+.55);
  const map=new T.Texture(image);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
  const m=new T.MeshStandardMaterial({map,roughness:.85,side:T.DoubleSide}),d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  for(const x of [m,d]){x.onBeforeCompile=s=>{s.uniforms.folkTime=time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+trot).replace('#include <begin_vertex>','vec3 transformed=vec3(position);trot(transformed);')};x.customProgramCacheKey=()=>'folk-dog'}
  return {g,m,d};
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
// These stand on their own wheels and only follow the person.
const standing={pram,trolley};
export function makeProps(o){
  const {S,bones,propPaint,shadowPaint,cap,time}=o,made=new Map(),colour=new T.Color();
  const mats=[null,null];
  function mesh(kind,f){
    const key=kind+(f?1:0);
    let m=made.get(key);
    if(m)return m;
    let g,material;
    if(standing[kind]){
      g=standing[kind]();material=mats[2]??=Object.assign(new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),{
        onBeforeCompile:s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=color; if(color.r>.99)vColor*=instanceColor;')},customProgramCacheKey:()=>'folk-pram'});
    }else{
      const [build,clip,place]=kinds[kind];
      g=build();g.applyMatrix4(grip(o,f,clip,place));
      const n=g.attributes.position.count,j=new Uint8Array(n*4),w=new Uint8Array(n*4);
      for(let i=0;i<n;i++){j[i*4]=HAND;w[i*4]=255}
      g.setAttribute('sj',new T.BufferAttribute(j,4));g.setAttribute('sw',new T.BufferAttribute(w,4,true));
      const iF=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);iF.setUsage(T.DynamicDrawUsage);g.setAttribute('iF',iF);
      g.setAttribute('iM',new T.InstancedBufferAttribute(new Float32Array(cap*4),4));
      material=mats[+f]??=propPaint(bones,f);
    }
    m=new T.InstancedMesh(g,material,cap);
    m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
    made.set(key,place(m,standing[kind]?undefined:shadowPaint[+f],'Carried '+kind));
    return m;
  }
  function place(m,depth,name){
    m.name=name;m.customDepthMaterial=depth;
    m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.count=0;
    S.add(m);
    return m;
  }
  return {
    meshes:made,
    // The dog is fetched the first time somebody walks one.
    lead(matrix,pace,moving){
      const m=made.get('dog');
      if(!m){
        made.set('dog','coming');
        dog(time).then(({g,m:paint,d})=>{
          const a=new T.InstancedBufferAttribute(new Float32Array(cap*2),2);a.setUsage(T.DynamicDrawUsage);g.setAttribute('iPace',a);
          made.set('dog',place(new T.InstancedMesh(g,paint,cap),d,'Dog on a lead'));
        }).catch(error=>console.warn('No dog',error));
      }
      if(!m?.isMesh||m.count>=cap)return;
      const n=m.count++;
      m.instanceMatrix.array.set(matrix,16*n);
      m.geometry.attributes.iPace.setXY(n,pace%1,moving);
    },
    begin(show=true){for(const m of made.values())if(m.isMesh){m.count=0;m.visible=show}},
    add(kind,f,matrix,frame,tint){
      const m=mesh(kind,standing[kind]?false:f),n=m.count;
      if(n>=cap)return;
      m.instanceMatrix.array.set(matrix,16*n);
      m.geometry.attributes.iF?.setXYZW(n,frame[0],frame[1],frame[2],0);
      m.setColorAt(n,colour.fromArray(tint));
      m.count=n+1;
    },
    end(upload){for(const m of made.values())if(m.count){
      upload(m.instanceMatrix,m.count);
      if(m.instanceColor)upload(m.instanceColor,m.count);
      const a=m.geometry.attributes.iF??m.geometry.attributes.iPace;
      if(a)upload(a,m.count);
    }}
  };
}
