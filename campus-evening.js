// Fittings and small movement for 晚自修, from the Gate 1 court to 小广场
// and the bus yard. Estate metres. One batch of lenses, one flag, one
// cluster of moths and one batch of damp tiles. No lights or textures.
// See docs/campus-evening.md for what is filmed and what is inferred.
import {BufferAttribute,BufferGeometry,Color,Mesh,MeshStandardMaterial,Sphere,Vector3} from './lib/three.module.min.js';
import {schoolLenses} from './school-lenses.js';
import {X,Z,piers,mast,entryPalms,schoolGatehouses,galleryPair} from './academy-entrance-plan.js';
import {walkX,firstBay,pitch,bays,lampY} from './academy-arcade.js';
import {entranceX,entranceZ} from './international-axis.js';

const TAU=Math.PI*2,down=[0,-1,0],warm=[1,.79,.5],soft=[1,.7,.38],cool=[.86,.95,1];
export const potRows=[[4.04,2.067-.247],[6.85,2.067],[9.71,2.067],[12.58,2.067],[15.46,2.067]];
// Each entry may have a pool on the light map (reach, level), a visible
// lens (form, normal, radius or width) or both. A pool with free:true
// stands in the open and casts no column shadows.
export function eveningFittings(ground,trees=[],canopies=[]){
  const list=[];
  const disc=(x,y,z,radius,pool={},normal=down,tint=warm)=>list.push({form:'disc',x,y,z,radius,normal,tint,...pool});
  const strip=(x,y,z,half,normal,pool={},tint=soft,tall=.021)=>list.push({form:'strip',x,y,z,half,tall,normal,tint,...pool});

  // Gate 1. The film and the portico model already fix the row of round
  // fittings under the eave. Recess four more between the ceiling seams.
  const gz=-154.45,gate=ground(251.5,gz)+.39;
  for(const s of [-1,1])for(const u of s<0?[0,...piers]:piers)
    disc(251.5-(u<16?1.811:1.874),gate+(u<16?5.08:5.05)-.119,gz+s*u,.05);
  for(const u of [-6.11,-2.14,2.14,6.11])
    disc(251.5,gate+4.431,gz+u,.125,{reach:6.2,level:.5});
  for(const z of [schoolGatehouses.north,schoolGatehouses.south]){
    const {x,width}=schoolGatehouses,y=ground(x,z)+3.226;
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
  return list;
}

// Triangles for the visible lenses. A disc is an octagonal dome, a strip
// is a single quad lying in the kerb or the ceiling.
function lensGeometry(list){
  const P=[],N=[],C=[];
  const put=(p,n,c)=>{P.push(...p);N.push(...n);C.push(...c)};
  for(const f of list){
    if(f.hide||!f.form)continue;
    const n=f.normal,up=Math.abs(n[1])>.5;
    const u=up?[1,0,0]:[-n[2],0,n[0]];
    const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    const at=(a,b,d)=>[f.x+u[0]*a+v[0]*b+n[0]*d,f.y+u[1]*a+v[1]*b+n[1]*d,f.z+u[2]*a+v[2]*b+n[2]*d];
    if(f.form==='strip'){
      const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
      for(const [a,b] of q)put(at(a*f.half,b*f.tall,.004),n,f.tint);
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
  g.setAttribute('color',new BufferAttribute(new Uint8Array(C.map(v=>Math.round(v*255))),3,true));
  g.computeBoundingSphere();
  return g;
}

// 5 × 3 cloth with the star layout of the national flag. Both sides are
// drawn from one sheet, offset a few millimetres for the stars.
export function flagGeometry(){
  const P=[],C=[];
  const red=[.47,.004,.007],gold=[.95,.6,.03];
  const put=(u,v,d,c)=>{P.push(u,v,d);C.push(...c)};
  for(let i=0;i<18;i++)for(let j=0;j<3;j++){
    const a=i/12,b=(i+1)/12,c=-j/3,d=-(j+1)/3;
    for(const [u,v] of [[a,c],[a,d],[b,d],[a,c],[b,d],[b,c]])put(u,v,0,red);
  }
  for(const s of [-1,1])for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const a=r===3?-Math.PI/2:Math.atan2(5-y,5-x);
    const p=i=>{const t=a+i*Math.PI/5,k=i%2?r*.382:r;return [(x+k*Math.cos(t))/20,-(y+k*Math.sin(t))/20]};
    for(let i=0;i<10;i++){
      put(x/20,-y/20,.006*s,gold);put(...p(i),.006*s,gold);put(...p(i+1),.006*s,gold);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));
  g.setAttribute('color',new BufferAttribute(new Float32Array(C),3));
  g.setAttribute('normal',new BufferAttribute(new Float32Array(P.map((_,i)=>i%3===2?1:0)),3));
  return g;
}

// Water left by the evening round with the hose, darker tiles that shine
// at a low angle. Each patch runs a little way down the drainage fall.
function dampGeometry(ground){
  const P=[],C=[],ids=[];
  const patch=(x,z,r,s,seed)=>{
    const first=P.length/3,n=14,rings=[.42,.78,1];
    const put=(a,k)=>{
      const wob=1+.17*Math.sin(a*2+seed)+.13*Math.sin(a*3-seed*2)+.07*Math.sin(a*7+seed*5);
      const u=x+Math.cos(a)*r*k*wob,v=z+Math.sin(a)*r*s*k*wob+(s-1)*r*.8;
      P.push(u,ground(u,v)+.068,v);
      C.push(.035,.036,.04,k===1?0:k>.7?.46:.6);
    };
    put(0,0);
    for(const k of rings)for(let i=0;i<n;i++)put(TAU*i/n,k);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;ids.push(first,first+1+j,first+1+i);
      for(let k=0;k<2;k++){
        const a=first+1+k*n+i,b=first+1+k*n+j;
        ids.push(a,b,b+n,a,b+n,a+n);
      }
    }
  };
  for(const s of [-1,1])for(const [i,[u,d]] of potRows.entries()){
    if(i===0||(i+s)%3===0)continue;
    patch(entranceX+s*u,entranceZ+d+.5,(.58+.13*(i%2)),1.3,i*3.1+s);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));
  g.setAttribute('normal',new BufferAttribute(new Int8Array(P.map((_,i)=>i%3===1?127:0)),3,true));
  g.setAttribute('color',new BufferAttribute(new Float32Array(C),4));
  g.setIndex(ids);
  return g;
}

export const mothLamp=ground=>new Vector3(251.5,ground(251.5,-154.45)+4.66,-156.59);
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
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor*vColor;');
  };
  lens.customProgramCacheKey=()=>'school-lens';
  night.push([lens,4.6,.05]);
  mesh('School lenses',lensGeometry(fittings.concat(schoolLenses)),lens);

  const time={value:0};
  const cloth=new MeshStandardMaterial({vertexColors:true,roughness:.72,side:2});
  const top=new Vector3(mast.x+.07,ground(mast.x,mast.z)+.304+mast.top-.62,mast.z);
  cloth.onBeforeCompile=s=>{
    s.uniforms.flagTime=time;s.uniforms.flagTop={value:top};
    s.vertexShader='uniform float flagTime;uniform vec3 flagTop;\n'+s.vertexShader
      .replace('#include <beginnormal_vertex>',`
        float q=position.x/1.5,w=position.x*5.1-flagTime*3.4-position.y*.7;
        float slope=.095*5.1*cos(w)*min(1.,q*2.)+.3;
        vec3 objectNormal=normalize(vec3(-slope,0.,1.)).xyz;
        objectNormal=vec3(objectNormal.z*.35+objectNormal.x*.94,0.,objectNormal.z*.94-objectNormal.x*.35);`)
      .replace('#include <begin_vertex>',`
        float r=.095*sin(w)*min(1.,q*2.)+.03*sin(w*1.9+1.)*q+position.z;
        float droop=.33*q*q+.05*q*sin(flagTime*.9);
        vec3 transformed=flagTop+vec3(position.x*.91+r*.35,position.y-droop,-position.x*.32+r*.94);`);
  };
  cloth.customProgramCacheKey=()=>'school-flag';
  const flag=mesh('School flag',flagGeometry(),cloth,new Vector3(mast.x+.7,top.y-.6,mast.z),1.7);

  const damp=new MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2,roughness:.14,metalness:0,
    envMapIntensity:.32,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const wet=mesh('Damp tiles',dampGeometry(ground),damp);
  wet.receiveShadow=true;
  wet.renderOrder=3;

  let moths;
  if(!calm){
    const at=mothLamp(ground);
    const wing=new MeshStandardMaterial({color:new Color(.72,.6,.42),side:2,roughness:1,emissive:0xffcf8a,emissiveIntensity:.42});
    wing.onBeforeCompile=s=>{
      s.uniforms.flagTime=time;s.uniforms.lamp={value:at};
      s.vertexShader='uniform float flagTime;uniform vec3 lamp;attribute vec3 orbit;attribute float wing;\n'+s.vertexShader
        .replace('#include <begin_vertex>',`
          float a=orbit.x+flagTime*orbit.z*(1.6+.4*sin(orbit.x*7.)),h=sin(flagTime*orbit.z*2.3+orbit.x*5.);
          float r=orbit.y*(1.+.45*sin(flagTime*1.7+orbit.x*3.));
          float flap=abs(wing)*.014*sin(flagTime*41.+orbit.x*11.);
          mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
          vec3 transformed=lamp+vec3(r*cos(a),-.17+.13*h-r*.35,r*sin(a))+vec3(turn*position.xz,flap).xzy;`);
    };
    wing.customProgramCacheKey=()=>'school-moths';
    moths=mesh('Moths',mothGeometry(),wing,at,1);
  }
  // The flag comes down before evening study. Its halyards stay up.
  return function update(x,z,hour,weight,rain){
    const near=weight>0;
    for(const m of group)m.visible=near;
    if(!near)return;
    if(!calm)time.value=clock.value%3600;
    flag.visible=hour<2&&rain<.5;
    if(moths)moths.visible=hour===2&&rain<.2&&(x-251.5)**2+(z+154.45)**2<26**2;
    wet.visible=(x-entranceX)**2+(z-entranceZ)**2<70**2;
  };
}
