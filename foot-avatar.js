// The optional pedestrian pack already has an adult in a red Henley.
// Its 22 joint transforms go straight from bind space to model space.
// The player owns a single skeleton so Three's depth pass sees the same
// pose as the camera. See models/ROCKETBOX-LICENSE.txt.
import * as T from './lib/three.module.min.js';
import {fetchAsset,loadImage} from './loading.js';
import {packedModels,loadModel} from './model-pack.js';
import {merge} from './models.js';
import {walkProfile,walkFrame} from './walk.js';

const count=22,scale=.94,tau=2*Math.PI;
const actor='male_adult_06',clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>x*x*(3-2*x);

async function loadAdult(compact){
  const [{h,b:bytes,size},photo,normal]=await Promise.all([
    compact&&packedModels?loadModel('walker'):Promise.all([
      fetchAsset('./models/people-index.json',r=>r.json()),
      fetchAsset('./models/people-base.bin',r=>r.arrayBuffer())
    ]).then(([h,b])=>({h,b,size:b.byteLength})),
    loadImage('./models/'+actor+'.webp'),loadImage('./models/'+actor+'_n.jpg')
  ]);
  const w=h.who.find(p=>p.name===actor);
  if(!w||w.part!==0||h.bones!==count||size!==h.sizes[0])throw Error('Missing walker');
  const g=w.geo,mesh=new T.BufferGeometry(),p=new Float32Array(3*g.n);
  const q=new Uint16Array(bytes,...g.p);
  for(let i=0;i<g.n;i++)for(let k=0;k<3;k++)p[i*3+k]=g.mn[k]+q[i*4+k]*g.s[k]/65535;
  mesh.setAttribute('position',new T.BufferAttribute(p,3));
  mesh.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,...g.nn),4,true));
  mesh.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bytes,...g.u),2,true));
  mesh.setIndex(new T.BufferAttribute(new Uint16Array(bytes,...g.lod[0]),1));
  mesh.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(bytes,...w.j),4));
  mesh.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(bytes,...w.w),4,true));
  const map=new T.Texture(photo),normalMap=new T.Texture(normal);
  map.colorSpace=T.SRGBColorSpace;
  for(const t of [map,normalMap]){t.flipY=false;t.anisotropy=4;t.needsUpdate=true}
  const mat=new T.MeshStandardMaterial({map,normalMap,roughness:.78,alphaTest:.42,side:T.DoubleSide});
  const pose=Float32Array.from(new Uint16Array(bytes,...w.anim),T.DataUtils.fromHalfFloat);
  const {walk,idle}=h.clips,gait=walkProfile(w.step,walk[1]);
  if(!gait)throw Error('Unknown walking cycle');
  return {mesh,mat,pose,walk,idle,seconds:h.dur.idle,gait};
}

// One draw for the canvas sling. The piping follows the curved outer
// pocket. Both sections of the strap meet over the left shoulder.
function satchel(){
  const list=[],navy='#172b34',teal='#236061',zip='#101c22',trim='#829591',orange='#fe8829';
  function panel(x,y,z,w,h,d,c,r=0){
    const m=new T.Matrix4().makeRotationZ(r).setPosition(x,y,z);
    list.push([new T.BoxGeometry(w,h,d),m,c]);
  }
  function cord(points,r,c){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    list.push([new T.TubeGeometry(curve,24,r,7),null,c]);
  }
  const strap=[[-.118,1.27,-.171],[-.14,1.46,-.114],[-.13,1.531,-.014],
    [-.116,1.484,.093],[-.075,1.376,.144],[.036,1.239,.16],[.153,1.125,.096],
    [.185,1.102,-.022],[.127,1.098,-.151]];
  for(const dx of [-.013,0,.013])cord(strap.map(([x,y,z])=>[x+dx,y,z]),.011,navy);
  cord(strap.map(([x,y,z])=>[x+.019,y,z+.006]),.003,trim);
  panel(-.058,1.352,.157,.074,.045,.017,zip,.665);
  panel(-.058,1.352,.166,.048,.014,.006,trim,.665);
  // Horizontal ribs with shrinking corners give the main pouch a soft edge.
  for(let i=-6;i<=6;i++){
    const t=Math.max(0,Math.abs(i)-4);
    panel(.004,1.185+i*.021,-.154,.287-.012*t*t,.024,.109-.01*t*t,navy);
  }
  panel(.004,1.15,-.212,.252,.147,.035,teal);
  panel(.004,1.216,-.233,.256,.012,.011,zip);
  cord([[-.126,1.217,-.232],[-.126,1.097,-.23],[-.108,1.077,-.23],[.11,1.077,-.23],
    [.13,1.097,-.23],[.13,1.217,-.232]],.003,trim);
  panel(-.081,1.215,-.24,.022,.013,.007,trim);
  panel(-.086,1.193,-.243,.012,.041,.008,orange,-.24);
  panel(.073,1.126,-.231,.059,.033,.005,navy);
  for(let i=0;i<3;i++)panel(.059+i*.014,1.126,-.235,.009,.017,.003,i===2?orange:'#dee8cd',.36);
  panel(.006,1.289,-.206,.235,.009,.009,zip);
  panel(.086,1.28,-.212,.016,.031,.01,orange,.16);
  return new T.Mesh(merge(list,true),new T.MeshStandardMaterial({vertexColors:true,roughness:.84}));
}

// A small articulated stand-in is immediately playable offline. Its bind
// pose and shirt colour match the packed model, as do its joint numbers.
function proxy(){
  const list=[],joints=[],shirt='#c73634',dark='#17232a',skin='#be8662';
  const ball=new T.SphereGeometry(1,10,8);
  function part(j,c,x,y,z,a,b,d,r=0){
    const m=new T.Matrix4().makeRotationZ(r).scale(new T.Vector3(a,b,d)).setPosition(x,y,z);
    list.push([ball,m,c]);joints.push(j);
  }
  part(0,dark,0,.87,0,.184,.141,.139);
  part(2,shirt,0,1.18,0,.204,.386,.156);
  part(4,skin,0,1.56,0,.074,.12,.08);
  part(5,skin,0,1.669,.019,.101,.134,.111);
  part(5,'#1e191a',0,1.744,-.009,.111,.091,.128);
  part(5,skin,0,1.658,.126,.018,.028,.018);
  part(5,'#57322f',0,1.62,.119,.027,.004,.004);
  for(const s of [-1,1]){
    const a=s>0?7:11,l=s>0?14:18;
    part(5,dark,.04*s,1.683,.12,.012,.007,.006);
    part(5,skin,.097*s,1.666,.01,.018,.031,.017);
    part(a,shirt,.26*s,1.349,-.022,.092,.16,.108,.82*s);
    part(a,skin,.354*s,1.269,-.021,.061,.134,.06,.82*s);
    part(a+1,skin,.493*s,1.134,.016,.052,.158,.063,.79*s);
    part(a+1,skin,.562*s,1.055,.059,.045,.071,.046,.68*s);
    part(a+2,skin,.606*s,.995,.085,.048,.102,.052,.68*s);
    part(l,dark,.102*s,.691,.024,.096,.276,.106);
    part(l+1,dark,.108*s,.3,.023,.073,.255,.076);
    part(l+2,'#f4ecd4',.117*s,.034,.048,.071,.033,.158);
    part(l+2,'#273745',.117*s,.081,.038,.071,.066,.148);
  }
  const g=merge(list,true),n=g.attributes.position.count;
  const ids=new Uint8Array(n*4),weights=new Uint8Array(n*4);
  for(let i=0;i<n;i++){ids[i*4]=joints[Math.floor(i/ball.attributes.position.count)];weights[i*4]=255}
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true));
  return new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true}));
}

// Phase, fore/aft travel in fractions of one stride, sole lift and toe
// roll. During stance the ground contact retreats at exactly road speed.
// Keep the slope continuous through the airborne recovery and cycle seam.
const swing=[
  [0,0,0,0],[.08,-.08,0,.08],[.15,-.15,.005,.6],[.24,-.185,.178,1.16],
  [.32,-.196,.31,1.4],[.41,-.161,.34,1.36],[.52,-.072,.24,1.06],
  [.61,.027,.151,.65],[.71,.114,.095,.28],[.78,.143,.084,-.05],
  [.84,.138,.038,-.16],[.89,.11,0,-.095],[1,0,0,0]
];
// Harmonic tangents avoid overshooting the heel lift at its extrema.
const slopes=swing.map((q,j)=>q.map((_,k)=>{
  if(k===1&&(q[0]<=.15||q[0]>=.89))return -1;
  if(!k||j===0||j===swing.length-1)return 0;
  const p=swing[j-1],r=swing[j+1];
  const t=(q[k]-p[k])/(q[0]-p[0]),u=(r[k]-q[k])/(r[0]-q[0]);
  return t*u<=0?0:2*t*u/(t+u);
}));
function sample(i,k,f){
  const a=swing[i-1],b=swing[i],dt=b[0]-a[0];
  return a[k]+smooth(f)*(b[k]-a[k])+dt*f*(1-f)*((1-f)*slopes[i-1][k]-f*slopes[i][k]);
}
function motion(bones,bag){
  const P=Array.from({length:count},()=>new T.Matrix4());
  const e=new T.Euler(),tmp=new T.Vector3(),joint=new T.Vector3(),spin=new T.Matrix4();
  function pivot(i,x,y,z,X,Y,Z,rx,ry=0,rz=0){
    const m=P[i].makeRotationFromEuler(e.set(rx,ry,rz,'XYZ'));
    tmp.set(-x,-y,-z).applyMatrix4(m);
    m.setPosition(tmp.x+X,tmp.y+Y,tmp.z+Z);
  }
  function active(phase,t,moving,running,stride){
    const wave=Math.sin(tau*phase),bounce=Math.cos(2*tau*phase);
    const lean=moving*(.055+.185*running+.016*running*bounce),turn=.13*wave*moving;
    const dx=.019*Math.cos(tau*phase)*moving;
    const dy=-moving*(.028+.038*running+.051*running*bounce);
    const breath=.006*Math.sin(3*t)*(1-moving);
    pivot(0,0,.902,0,dx,.902+dy,0,0,-turn*.56);
    for(let j=1;j<=4;j++)pivot(j,0,.903,0,dx,.903+dy+breath,0,lean,turn);
    joint.set(0,1.57,0).applyMatrix4(P[4]);
    pivot(5,0,1.57,0,joint.x,joint.y,joint.z,lean*.44,turn*.4+.055*Math.sin(t*1.7));
    for(const s of [1,-1]){
      const a=s===1?7:11,l=s===1?14:18;
      P[a-1].copy(P[3]);
      joint.set(.21*s,1.398,-.021).applyMatrix4(P[3]);
      const upper=.07+moving*(.11+.245*running)-s*wave*moving*(.32+.32*running);
      pivot(a,.21*s,1.398,-.021,joint.x,joint.y,joint.z,upper,0,-s*.73);
      joint.set(.413*s,1.216,-.026).applyMatrix4(P[a]);
      pivot(a+1,.413*s,1.216,-.026,joint.x,joint.y,joint.z,upper-.04-moving*running*1.04,0,-s*.72);
      P[a+2].copy(P[a+1]);
      const u=(phase+(s===1?0:.5))%1;
      let i=1;
      while(swing[i][0]<u)i++;
      const A=swing[i-1],B=swing[i],f=(u-A[0])/(B[0]-A[0]);
      const tilt=sample(i,3,f)*moving*(.4+.6*running);
      // Roll around the planted toe or heel instead of the ankle. Fade
      // the pivot correction as the heel rises clear of the surface.
      const lift=sample(i,2,f),edge=tilt>0?.205:-.077;
      const z=sample(i,1,f)*stride/scale+
        (.102*Math.sin(tilt)+edge*(1-Math.cos(tilt)))*(1-smooth(clamp((lift-.012)/.1)));
      const height=.103+lift*moving*(.25+.75*running)+edge*Math.sin(tilt)-.102*(1-Math.cos(tilt));
      // Equal-length thigh and shin. Solve from the ankle target rather
      // than accelerating a short walking animation at sprint speeds.
      const y=.902+dy-height,bend=Math.acos(clamp(Math.hypot(y,z)/.8));
      const angle=Math.atan2(-z,y),thigh=angle-bend;
      pivot(l,.103*s,.902,0,.103*s+dx,.902+dy,0,thigh+.103);
      pivot(l+1,.108*s,.495,.044,.108*s+dx,.902+dy-.4*Math.cos(thigh),
        -.4*Math.sin(thigh),angle+bend-.11);
      pivot(l+2,.108*s,.103,0,.108*s+dx,height,z,tilt);
      P[l+3].copy(P[l+2]);
    }
  }
  return (model,phase,t,moving,running,walk,run)=>{
    if(!model||running>0)active(phase,t,moving,running,model?run:walk+(run-walk)*running);
    if(model&&running<1){
      const {pose,gait,idle,seconds}=model;
      const [a,b,v,sole]=walkFrame(gait,phase,model.walk[0]);
      const u=(t/seconds%1)*idle[1],c=idle[0]+Math.floor(u),f=u%1;
      const stride=count*12;
      for(let j=0;j<count;j++){
        const m=P[j].elements;
        for(let k=0;k<12;k++){
          const index=j*12+k,h=(k%4)*4+(k>>2);
          const rest=pose[c*stride+index]*(1-f)+pose[(c+1)*stride+index]*f;
          const step=pose[a*stride+index]*(1-v)+pose[b*stride+index]*v-(k===7?sole:0);
          m[h]=running*m[h]+(1-running)*(rest+(step-rest)*moving);
        }
      }
      // Extend the measured contact track for a brisk walk. Return the
      // foot during swing only, sharing the reach with the knee and hip.
      const extra=(walk/scale-gait.stride*moving)*(1-running);
      for(const j of [14,18]){
        const u=(phase+(j===14?0:.5))%1;
        const reach=extra*(smooth(clamp((u-.32)/.4))-u);
        P[j].elements[14]+=reach*.24;
        P[j+1].elements[14]+=reach*.68;
        P[j+2].elements[14]+=reach;
        P[j+3].elements[14]+=reach;
      }
      const pitch=.06*extra;
      spin.makeRotationX(pitch).setPosition(0,.9*(1-Math.cos(pitch)),-.9*Math.sin(pitch));
      for(let j=1;j<14;j++)P[j].premultiply(spin);
    }
    for(let j=0;j<count;j++){
      bones[j].matrix.copy(P[j]);bones[j].matrixWorldNeedsUpdate=true;
    }
    // A little independent movement of the lower pouch on each step.
    const wobble=.025*moving*Math.sin(phase*tau-.7);
    bag.matrix.copy(P[2]).multiply(spin.makeRotationZ(wobble).setPosition(wobble*1.4,0,0));
    bag.matrixWorldNeedsUpdate=true;
  };
}

function shadow(){
  const n=48,p=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const x=2*((i%n+.5)/n)-1,z=2*((Math.floor(i/n)+.5)/n)-1;
    p[4*i+3]=Math.round(255*Math.max(0,1-x*x-z*z)**2);
  }
  const tex=new T.DataTexture(p,n,n);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-2,polygonOffsetUnits:-1});
  const mesh=new T.Mesh(new T.PlaneGeometry(.85,1.09).rotateX(-Math.PI/2),mat);
  mesh.position.y=.016;
  return mesh;
}

export function createWalker(W,ready=()=>true,compact=false){
  const root=new T.Group(),rig=new T.Group(),body=proxy(),bag=satchel(),shade=shadow();
  root.name="Walker";
  const bones=Array.from({length:count},()=>new T.Bone());
  const skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  const pose=motion(bones,bag);
  for(const b of bones)b.matrixAutoUpdate=false;
  bag.matrixAutoUpdate=false;
  body.bind(skeleton,new T.Matrix4());
  body.frustumCulled=false;bag.frustumCulled=false;
  body.receiveShadow=bag.receiveShadow=true;
  rig.scale.setScalar(scale);
  rig.add(...bones,body,bag);
  root.add(rig,shade);
  let model=null,started=false,closed=false,t=0,phase=0,moving=0,running=0,brisk=0,stepLength=.57;
  function free(g,m){g.dispose();m.map?.dispose();m.normalMap?.dispose();m.dispose()}
  function update(x,y,z,heading,distance,dt,opacity=1){
    if(closed)return;
    root.position.set(x,y,z);
    root.rotation.y=Math.PI-heading;
    opacity=clamp(opacity);
    rig.visible=shade.visible=opacity>.005;
    const speed=dt>0?Math.abs(distance)/dt:0;
    t+=dt;
    const blend=1-Math.exp(-dt*15);
    moving+=(clamp(speed/.68)-moving)*blend;
    brisk+=(smooth(clamp((speed-1)/1.2))-brisk)*blend;
    running+=(smooth(clamp((speed-2.2)/1.45))-running)*(1-Math.exp(-dt*11));
    if(running<.001)running=0;
    if(running>.999)running=1;
    const base=(model?.gait.stride??1.221)*scale;
    const walk=(base+(1.52-base)*brisk)*moving;
    const run=2.52+.48*clamp((speed-3.4)/2);
    stepLength=Math.max(.12,(walk+(run-walk)*running)/2);
    phase=(phase+Math.abs(distance)/(stepLength*2))%1;
    if(!rig.visible)return;
    if(!started&&ready()&&typeof Image!=='undefined'){
      started=true;
      loadAdult(compact).then(next=>{
        if(closed){free(next.mesh,next.mat);return}
        free(body.geometry,body.material);
        model=next;body.geometry=next.mesh;body.material=next.mat;
      }).catch(e=>console.warn('Using the built-in walker',e));
    }
    pose(model,phase,t,moving,running,walk,run);
    for(const m of [body,bag]){
      const fade=opacity<.998;
      if(fade!==m.material.transparent){
        m.material.transparent=fade;
        // Cull the far side of the face during the camera push-in.
        if(model&&m===body)m.material.side=fade?T.FrontSide:T.DoubleSide;
        m.material.needsUpdate=true;
      }
      m.material.opacity=opacity;m.castShadow=opacity>.5;
    }
    if(model)body.material.alphaTest=.42*opacity;
    shade.material.opacity=.47*opacity*(1-running*.23);
    if(W?.ground){
      const dx=(W.ground(x+.3,z)-W.ground(x-.3,z))/.6;
      const dz=(W.ground(x,z+.3)-W.ground(x,z-.3))/.6,a=root.rotation.y;
      shade.rotation.z=Math.atan(dx*Math.cos(a)-dz*Math.sin(a));
      shade.rotation.x=-Math.atan(dx*Math.sin(a)+dz*Math.cos(a));
    }
  }
  pose(null,0,0,0,0,0,0);
  function dispose(){
    if(closed)return;
    closed=true;root.removeFromParent();
    for(const m of [body,bag,shade])free(m.geometry,m.material);
    skeleton.dispose();model=null;
  }
  return {root,update,dispose,get stepLength(){return stepLength}};
}
