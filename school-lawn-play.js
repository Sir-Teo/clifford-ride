import * as T from './lib/three.module.min.js';
import {mast,seat} from './academy-forecourt.js';

// The flag is attached all along the hoist. Most of the motion is at
// the trailing edge. Keep the bows of successive seams in phase.
export function clothPoint(u,v,t,out=[]){
  if(!u){out[0]=0;out[1]=-1.64*v;out[2]=-.07;return out}
  const wave=t*2.71-u*6.4+v*.67;
  const swing=.36+.38*Math.cos(.84*t);
  const breeze=.5-.5*Math.cos(t*1.4);
  const w=u*(1.73+.84*breeze-.27*Math.sin(3.11*u-t*.94));
  out[0]=-w*Math.sin(swing)+u*(.36*Math.cos(wave)+.132*Math.sin(wave*2.08))
    +Math.sin(u*22-v*3-t*2.27)*.061*u;
  out[1]=-1.64*v-u*(1.82-1.19*breeze)+.17*u*Math.sin(wave*1.9);
  out[2]=-.07-w*Math.cos(swing)+u*(.24*Math.cos(wave)-v*.41);
  return out;
}
function fabric(){
  const c=document.createElement('canvas');c.width=384;c.height=256;
  const g=c.getContext('2d');
  g.scale(c.width/30,c.height/20);
  g.fillStyle='#df1424';g.fillRect(0,0,30,20);
  g.fillStyle='#ffe13d';
  for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const a=r===3?-Math.PI/2:Math.atan2(5-y,5-x);
    g.beginPath();
    for(let i=0;i<5;i++){
      const b=a+i*4*Math.PI/5;g.lineTo(x+r*Math.cos(b),y+r*Math.sin(b));
    }
    g.fill();
  }
  g.fillStyle='#f2ddd0';g.fillRect(0,0,.49,20);
  g.fillStyle='#950c213d';g.fillRect(.49,0,.093,20);g.fillRect(29.58,0,.089,20);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

function flagMesh(S,ground){
  const geom=new T.PlaneGeometry(1,1,20,10),p=geom.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  const flag=new T.Mesh(geom,new T.MeshStandardMaterial({map:fabric(),side:T.DoubleSide,roughness:.79}));
  const {x,z,top}=mast;
  flag.position.set(x,ground(x,z)+top-.301,z);
  flag.scale.setScalar(.711);
  flag.updateMatrix();flag.matrixAutoUpdate=false;
  flag.name='Gate 1 · flag';flag.castShadow=flag.receiveShadow=true;
  S.add(flag);
  geom.boundingSphere=new T.Sphere(new T.Vector3(0,-1.58,-1.5),3.32);
  const pt=[];
  return t=>{
    for(let i=0;i<p.count;i++){
      clothPoint((i%21)/20,Math.floor(i/21)/10,t,pt);
      p.setXYZ(i,pt[0],pt[1],pt[2]);
    }
    p.needsUpdate=true;geom.computeVertexNormals();
  };
}

// The chipped white, navy and crimson ball on the north-west quarter
// at 01:49. The turf catches a rolling ball faster than the paved bays.
export const kickoff={x:303.15,z:-162.75};
const radius=.113;
export function ballStep(b,dt,walker,ground){
  const n=Math.ceil(dt*120);
  // A sidestep or a retreat should send the ball along the actual stride.
  const speed=Math.hypot(walker.dx,walker.dz);
  const s=speed?walker.dx/speed:Math.sin(walker.h),c=speed?walker.dz/speed:-Math.cos(walker.h);
  for(let i=0;i<n;i++){
    const t=dt/n;
    const dx=b.x-walker.x,dz=b.z-walker.z,d=Math.hypot(dx,dz);
    b.wait=Math.max(0,b.wait-t);
    if(!b.wait&&walker.v>.23&&d<.59&&s*dx+c*dz>0){
      const power=Math.min(9.6,2.71+walker.v*1.34);
      b.vx=power*(s*.69+.31*dx/d);b.vz=power*(c*.69+.31*dz/d);
      b.vy=power*.31;b.wait=.44;
    }
    const prev=ground(b.x,b.z);
    b.x+=b.vx*t;b.z+=b.vz*t;
    // Keep the ball in play on the four lawns and their joining paths.
    const x=b.x-307.65,z=b.z+152.45,r=Math.hypot(x,z);
    if(r>19.94){
      const v=(x*b.vx+z*b.vz)/r;
      if(v>0){b.vx-=1.67*v*x/r;b.vz-=1.67*v*z/r}
      b.x-=x*(r-19.94)/r;b.z-=z*(r-19.94)/r;
    }
    const ax=b.x-seat.x,az=b.z-seat.z;
    if(Math.abs(ax)<.18+radius&&Math.abs(az)<.18+radius&&b.y<ground(seat.x,seat.z)+.45+radius){
      if(Math.abs(ax)>Math.abs(az)){
        b.x=seat.x+Math.sign(ax)*(.18+radius);b.vx*=-.54;
      }else{
        b.z=seat.z+Math.sign(az)*(.18+radius);b.vz*=-.54;
      }
    }
    const base=ground(b.x,b.z);
    b.vy-=9.81*t;b.y+=b.vy*t;
    if(b.y<=base+radius){
      b.y=base+radius;
      const grass=base>prev+.002||r<3.19||Math.abs(x)>3.2&&Math.abs(z)>3.2&&r>7.4;
      b.vy=b.vy<-.71?-b.vy*(grass?.37:.55):0;
      const speed=Math.hypot(b.vx,b.vz);
      if(speed){
        const k=Math.max(0,1-t*(grass?2.31:1.17)/speed);
        b.vx*=k;b.vz*=k;
      }
    }
  }
}

function football(S){
  // Cut each icosahedral edge at one third. The resulting twelve dark
  // pentagons have five off-white, six-sided stitched panels between them.
  const ico=new T.IcosahedronGeometry(1,0),p=ico.attributes.position;
  const corners=new Map(),points=[],colours=[];
  function patch(vs,dark,i){
    const centre=vs.reduce((v,b)=>v.add(b),new T.Vector3()).normalize();
    const add=(a,b,c,hex)=>{
      for(const v of [a,b,c])points.push(...v.toArray());
      const m=new T.Color(hex);for(let j=0;j<3;j++)colours.push(m.r,m.g,m.b);
    };
    const ring=vs.map(v=>v.clone().lerp(centre,.038).normalize());
    for(let k=0;k<vs.length;k++){
      const l=(k+1)%vs.length;
      const a=ring[k],b=ring[l],c=vs[k],d=vs[l];
      add(a,b,centre,dark?'#1c1a2a':'#e8dabe');
      add(c,d,a,'#736659');add(a,b,d,'#736659');
      if(!dark&&(i+k)%3===0){
        const e=a.clone().lerp(centre,.52).normalize(),f=b.clone().lerp(centre,.44).normalize();
        add(a,b,e,'#b52840');add(e,f,b,'#27243c');
      }
    }
  }
  for(let i=0;i<p.count;i+=3){
    const vs=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,i+k)),hex=[];
    for(let k=0;k<3;k++){
      const a=vs[k],b=vs[(k+1)%3],v=a.clone().lerp(b,1/3).normalize();
      const key=a.toArray().join();
      if(!corners.has(key))corners.set(key,{a,r:[]});
      corners.get(key).r.push(v);
      hex.push(v,b.clone().lerp(a,1/3).normalize());
    }
    patch(hex,false,i/3);
  }
  for(const {a,r} of corners.values()){
    const u=r[0],v=a.clone().cross(u).normalize(),w=v.clone().cross(a);
    const angle=b=>Math.atan2(v.dot(b),w.dot(b));
    patch(r.sort((a,b)=>angle(a)-angle(b)),true);
  }
  ico.dispose();
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('normal',geo.attributes.position.clone());
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76}));
  mesh.name='Football · CA 2018';mesh.scale.setScalar(radius);
  mesh.receiveShadow=true;S.add(mesh);return mesh;
}

export function lawnPlay(S,ground,surf){
  const flag=flagMesh(S,ground),mesh=football(S),axis=new T.Vector3();
  const ball={};
  // The static street shadow map can be reused for many frames. Keep
  // a separate contact patch that follows the moving ball each tick.
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),gradient=g.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'rgba(23,17,8,.87)');
  gradient.addColorStop(.53,'rgba(23,17,8,.53)');
  gradient.addColorStop(1,'rgba(23,17,8,0)');
  g.fillStyle=gradient;g.fillRect(0,0,64,64);
  const shade=new T.Mesh(new T.PlaneGeometry(.393,.326),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
  shade.rotation.x=-Math.PI/2;S.add(shade);
  function place(){
    mesh.position.set(ball.x,ball.y,ball.z);
    const y=surf(ball.x,ball.z),gap=Math.max(0,ball.y-y-radius);
    shade.position.set(ball.x,y+.009,ball.z);
    shade.scale.setScalar(1+gap*.89);
    shade.material.opacity=.84/(1+gap*6);
  }
  function reset(){
    Object.assign(ball,kickoff,{vx:0,vy:0,vz:0,wait:0,y:surf(kickoff.x,kickoff.z)+radius});
    place();
    mesh.rotation.set(.24,-.33,.1);
  }
  reset();flag(0);
  const distance=(x,z)=>Math.hypot(ball.x-x,ball.z-z);
  function update(dt,body,t,calm,near){
    if(!near)return;
    if(!calm)flag(t);
    if(!body)return;
    if(!ball.wait&&!ball.vx&&!ball.vz&&!ball.vy&&distance(body.x,body.z)>1)return;
    const {x,z}=ball;
    ballStep(ball,dt,body,surf);
    axis.set(ball.z-z,0,x-ball.x);
    const dist=axis.length();
    if(dist>.000001)mesh.rotateOnWorldAxis(axis.normalize(),dist/radius);
    place();
  }
  return {reset,update,close:(x,z)=>distance(x,z)<3.5,
    framing:(x,z)=>Math.min(1,Math.max(0,(6.4-distance(x,z))/3.2))};
}
