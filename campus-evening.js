// Fittings and small movement for 晚自修, from the Gate 1 court to 小广场
// and the bus yard. Estate metres. One batch of lenses
// and one cluster of moths. No lights or textures.
// See docs/campus-evening.md for what is filmed and what is inferred.
import {BufferAttribute,BufferGeometry,Color,Mesh,MeshStandardMaterial,Sphere,Vector3} from './lib/three.module.min.js';
import {schoolLenses} from './school-lenses.js';
import {X,Z,gate,piers,mast,entryPalms,schoolGatehouses,galleryPair} from './academy-entrance-plan.js';
import {walkX,firstBay,pitch,bays,lampY} from './academy-arcade.js';
import {entranceX,entranceZ} from './international-axis.js';
import {beds} from './dorm-plan.js';
import {porchLevel,gymDoorZ} from './school-apron.js';

const TAU=Math.PI*2,down=[0,-1,0],warm=[1,.79,.5],soft=[1,.7,.38],cool=[.86,.95,1];
// Each entry may have a pool on the light map (reach, level), a visible
// lens (form, normal, radius or width) or both. A pool with free:true
// stands in the open and casts no column shadows.
export function eveningFittings(ground,trees=[],canopies=[]){
  const list=[];
  const disc=(x,y,z,radius,pool={},normal=down,tint=warm)=>list.push({form:'disc',x,y,z,radius,normal,tint,...pool});
  const strip=(x,y,z,half,normal,pool={},tint=soft,tall=.021)=>list.push({form:'strip',x,y,z,half,tall,normal,tint,...pool});

  // Gate 1. The film and the portico model already fix the row of round
  // fittings under the eave. Recess four more between the ceiling seams.
  const {x:gx,z:gz,k}=gate,foot=ground(gx,gz),high=h=>foot+k*(h+.39);
  for(const s of [-1,1])for(const u of s<0?[0,...piers]:piers)
    disc(gx-k*(u<13.5?1.811:2.294),high((u<13.5?5.08:5.05)-.119),gz+s*u,.05);
  for(const u of [-5.46,-1.91,1.91,5.46])
    disc(gx,high(4.431),gz+u,.125,{reach:5.4,level:.24});
  for(const z of [schoolGatehouses.north,schoolGatehouses.south]){
    const {x,width}=schoolGatehouses,y=ground(x,z)+4;
    for(const s of [-1,1])disc(x+s*(width/2+.4),y,z,.09,{reach:4.6,level:.44});
  }
  // Round lenses under both elementary porches and Administration.
  for(const [z,clear,rows] of [[-132.36,4.49,[1.7,5.12]],[-174.15,4.36,[-1.7,-6.6,-11.5]]])
    for(const d of rows)disc(X,ground(X,z)+.13+clear-.064,z+d,.108);
  for(const d of [1.4,5.6,9.55])disc(330.14+d,ground(330.14,-153.28)+.13+4.24-.064,-153.28,.108);
  for(const s of [-1,1])disc(X+1.17*s,ground(X,-174.15)+.13+4.363-.169,-174.61,.1,{reach:4.4,level:.36});

  // The long west arcade already has its domes. Cap them with a lens.
  for(let i=0;i<=bays;i++)disc(walkX,lampY-.076,firstBay+i*pitch+.145,.082);

  // A small recessed lens under alternate pergola crossbeams.
  const top=ground(X,Z)+3.63;
  for(const sx of [-1,1])for(const south of [false,true])for(let i=0;i<=6;i+=2){
    const [[x,z],[u,v]]=galleryPair(sx,i,south);
    disc((x+u)/2,top+.03,(z+v)/2,.062,{reach:5.1,level:.52},down,soft);
  }
  // Low strips in the coping face the four walks. Each lights only the
  // nearest courses, so the joints catch a grazing light.
  const kerb=3.27-.067;
  for(const s of [-1,1])for(const t of [9.3,12.5,15.7,18.9])for(const e of [-1,1]){
    strip(X+e*t,ground(X+e*t,Z+s*kerb)+.196,Z+s*kerb,.14,[0,0,-s],{reach:3.3,level:.42,lift:.5,free:true});
    strip(X+s*kerb,ground(X+s*kerb,Z+e*t)+.196,Z+e*t,.14,[-s,0,0],{reach:3.3,level:.42,lift:.5,free:true});
  }
  for(let i=0;i<4;i++)for(const d of [-.2,.2]){
    const a=Math.PI*(.25+.5*i)+d,c=Math.cos(a),s=Math.sin(a),r=7.51-.067;
    strip(X+c*r,ground(X+c*r,Z+s*r)+.196,Z+s*r,.12,[-c,0,-s],{reach:4.6,level:.4,lift:.5,free:true});
  }
  // Ground spots at the six entrance palms, the flag and the broad trees
  // behind the pergolas. `lift` centres the light within the crown.
  const spot=(x,z,pool)=>disc(x,ground(x,z)+.19,z,.085,{free:true,...pool},[0,1,0],soft);
  for(const [x,z] of entryPalms)spot(x+.58,z+.31,{reach:3.1,level:.5,lift:3.4});
  spot(mast.x+.9,mast.z+2.62,{reach:2.7,level:.4,lift:5});
  for(const {x,z,s} of trees)
    if(s>1.7&&x>322&&x<337&&z> -182&&z< -125)spot(x-.9,z+(z>Z?-.8:.8),{reach:6.4,level:.42,lift:6.5});
  for(const [x,z] of [[X-20.97,Z+19.93],[X-24.65,Z+16.008]])spot(x+.6,z-.4,{reach:3.4,level:.44,lift:5.5});

  // 国际楼. The paired three-strip fittings are in the 2018 film. Small
  // downlights continue below the long fascia, over the clipped pots.
  for(const {x,z,h} of canopies){
    if(Math.abs(z-entranceZ-1.19)>.01||Math.abs(Math.abs(x-entranceX)-2.72)>.01)continue;
    const y=ground(x,z)+h+.006;
    for(const d of [-.54,.54])for(const v of [-.15,0,.15])
      strip(x,y,z+d+v,.55,down,{},warm,.038);
    for(const s of x>entranceX?[1]:[-1])for(const u of [6.9,10.7,14.5])
      disc(entranceX+s*u,y+.02,entranceZ+1.72,.095,{reach:6.3,level:.6});
  }
  for(const s of [-1,1])for(const u of [3.1,8.1])
    strip(entranceX+s*u,ground(entranceX,entranceZ)+5.3,entranceZ+2.9,.01,down,{reach:3.6,level:.34,lift:.4,hide:true});
  // Bulkhead lamps between the classroom piers, above the bus walk.
  for(const z of [-268,-254,-241,-226,-212])
    disc(278.95,ground(277,z)+3.35,z,.13,{reach:20,level:.5,free:true},[-1,0,0]);
  // The two square panels already modelled in the 体艺综合楼 porch.
  for(const s of [-1,1])strip(263.986,porchLevel(ground)+2.712,gymDoorZ+s*5.26,.15,down,{reach:8.6,level:.62},warm,.39);
  // The lit hall spills through the open doors onto the steps between them.
  strip(262.6,porchLevel(ground)+2.4,gymDoorZ,.01,down,{reach:7,level:.45,free:true,hide:true});
  // Spots at the saplings on the pink path and the two trees of the oval.
  for(const x of [267.58,270.78,275.64])spot(x-.42,-12.5,{reach:4.6,level:.5,lift:1.9});
  for(const {tree:[x,z],s} of beds)spot(x-.9,z-s*.7,{reach:7.2,level:.44,lift:6});
  // Ceiling lamps under the first gallery of the kindergarten, flush with
  // the slab. The north and east walks join at the corner of the yard.
  const play=ground(353,-40)+.081+4.03;
  for(const [x,z] of [[346.57,-57.2],[353.7,-57.2],[361,-57.2],[366.6,-49.5],[366.6,-37.5],[355.2,-29.8],[346.4,-29.8],[339.9,-49.6],[339.9,-37.4]])
    disc(x,play,z,.13,{reach:8.4,level:.5});
  return list;
}

// Triangles for the visible lenses. A disc is an octagonal dome, a strip
// is a single quad lying in the kerb or the ceiling.
function lensGeometry(list){
  const P=[],N=[],C=[];
  // The last channel dims the glass when the lamp is off. Strips in the
  // stone are smoked, so they do not read as white dashes by day.
  const put=(p,n,c,glass=1)=>{P.push(...p);N.push(...n);C.push(...c,glass)};
  for(const f of list){
    if(f.hide||!f.form)continue;
    const n=f.normal,up=Math.abs(n[1])>.5;
    const u=up?[1,0,0]:[-n[2],0,n[0]];
    const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    const at=(a,b,d)=>[f.x+u[0]*a+v[0]*b+n[0]*d,f.y+u[1]*a+v[1]*b+n[1]*d,f.z+u[2]*a+v[2]*b+n[2]*d];
    if(f.form==='strip'){
      const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
      if(!up)for(const [a,b] of q)put(at(a*(f.half+.014),b*(f.tall+.011),.002),n,[.1,.1,.1]);
      for(const [a,b] of q)put(at(a*f.half,b*f.tall,.005),n,f.tint,up?1:.16);
      continue;
    }
    for(let i=0;i<8;i++){
      const a=TAU*i/8,b=TAU*(i+1)/8,r=f.radius;
      const edge=f.tint.map(t=>t*.55);
      put(at(0,0,.012),n,f.tint);
      put(at(r*Math.cos(a),r*Math.sin(a),.002),n,edge);
      put(at(r*Math.cos(b),r*Math.sin(b),.002),n,edge);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));
  g.setAttribute('normal',new BufferAttribute(new Int8Array(N.map(v=>Math.round(v*127))),3,true));
  g.setAttribute('color',new BufferAttribute(new Uint8Array(C.map(v=>Math.round(v*255))),4,true));
  g.computeBoundingSphere();
  return g;
}

export const mothLamp=ground=>new Vector3(gate.x,ground(gate.x,gate.z)+4.5,gate.z-1.9);
function mothGeometry(n=11){
  const P=[],S=[],W=[];
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const a=i*2.3999;
    for(const [u,v] of [[0,.5],[0,-.5],[1,.35],[1,-.2]].flatMap((p,j,q)=>j===0?[q[0],q[1],q[2],q[2],q[1],q[3]]:[])){
      P.push(s*u*.017,0,v*.018);S.push(a,.1+.42*((i*.618)%1),1.1+.9*((i*.37)%1));W.push(s*u);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));
  g.setAttribute('orbit',new BufferAttribute(new Float32Array(S),3));
  g.setAttribute('wing',new BufferAttribute(new Int8Array(W),1));
  g.setAttribute('normal',new BufferAttribute(new Int8Array(P.map((_,i)=>i%3===1?-127:0)),3,true));
  return g;
}

export function campusEvening(scene,W,fittings,clock,calm=false){
  const {ground,night}=W,group=[];
  const mesh=(name,geometry,material,centre,radius)=>{
    const m=new Mesh(geometry,material);
    m.name=name;m.matrixAutoUpdate=false;
    if(centre)geometry.boundingSphere=new Sphere(centre,radius);
    scene.add(m);group.push(m);
    return m;
  };
  const lens=new MeshStandardMaterial({vertexColors:true,roughness:.42,side:2,emissive:0xffffff,emissiveIntensity:0});
  lens.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader
      .replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb*vColor.a;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor.rgb*vColor.rgb;');
  };
  lens.customProgramCacheKey=()=>'school-lens';
  night.push([lens,4.6,.05]);
  mesh('School lenses',lensGeometry(fittings.concat(schoolLenses)),lens);

  const time={value:0};
  let moths;
  if(!calm){
    const at=mothLamp(ground);
    const wing=new MeshStandardMaterial({color:new Color(.72,.6,.42),side:2,roughness:1,emissive:0xffcf8a,emissiveIntensity:.42});
    wing.onBeforeCompile=s=>{
      s.uniforms.mothTime=time;s.uniforms.lamp={value:at};
      s.vertexShader='uniform float mothTime;uniform vec3 lamp;attribute vec3 orbit;attribute float wing;\n'+s.vertexShader
        .replace('#include <begin_vertex>',`
          float a=orbit.x+mothTime*orbit.z*(1.6+.4*sin(orbit.x*7.)),h=sin(mothTime*orbit.z*2.3+orbit.x*5.);
          float r=orbit.y*(1.+.45*sin(mothTime*1.7+orbit.x*3.));
          float flap=abs(wing)*.014*sin(mothTime*41.+orbit.x*11.);
          mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
          vec3 transformed=lamp+vec3(r*cos(a),-.17+.13*h-r*.35,r*sin(a))+vec3(turn*position.xz,flap).xzy;`);
    };
    wing.customProgramCacheKey=()=>'school-moths';
    moths=mesh('Moths',mothGeometry(),wing,at,1);
  }
  return function update(x,z,hour,weight,rain){
    const near=weight>0;
    for(const m of group)m.visible=near;
    if(!near)return;
    if(!calm)time.value=clock.value%3600;
    if(moths)moths.visible=hour===2&&rain<.2&&(x-gate.x)**2+(z-gate.z)**2<26**2;
  };
}
