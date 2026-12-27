// Painted concrete animals in the supplied park photograph. Units are metres.
// Local +x is across the path, +z points toward the viewer.
import * as T from './lib/three.module.min.js';

const TAU=Math.PI*2;
const V=(...p)=>new T.Vector3(...p);

// Curved horizontal bands with a staggered hexagon pattern. Project the
// paint in plan, so the top closes without a pinched equirectangular seam.
export function shellPaint(size,random){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d');
  g.translate(size/2,size/2);g.scale(size/2,size/2);
  g.fillStyle='#1b947d';g.fillRect(-1,-1,2,2);
  for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
    const x=.472*(col+.5*(row&1)),z=.409*row;
    const draw=(r,c)=>{
      g.beginPath();
      for(let i=0;i<6;i++){
        const a=(i+.5)*TAU/6;
        g.lineTo(x+Math.cos(a)*r,z+Math.sin(a)*r);
      }
      g.closePath();g.fillStyle=c;g.fill();
    };
    draw(.268,'#5f3736');draw(.247,'#159575');
    draw(.179,random()<.45?'#d98c5d':'#cb7b50');
  }
  // Scuffed edges and small exposed flecks in the old finish.
  for(let i=0;i<16000;i++){
    g.fillStyle=i%3?'#f7f1d531':'#27261f42';
    g.fillRect(2*random()-1,2*random()-1,random()*.009,.002+random()*.005);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function animals({buf,mats,ground,lin,rng,walls},X,Z){
  const random=rng(347);
  if(mats){
    const mat=mats.animalPaint=new T.MeshStandardMaterial({
      vertexColors:true,roughness:.69,map:mats.plain.map,normalMap:mats.plain.normalMap
    });
    mat.normalScale.set(.62,.62);
    mats.scutes=mat.clone();
    mats.scutes.map=shellPaint(512,random);
    mats.scutes.roughness=.59;
    // Surface wear should continue over UV seams and the separate castings.
    for(const m of [mat,mats.scutes])m.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 castPoint;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ncastPoint=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 castPoint;
        float chips(vec2 p){
          vec2 i=floor(p),f=fract(p);
          vec4 a=fract(dot(i,vec2(.1031,.3177))+vec4(0.,.1031,.3177,.4208));
          a=fract((a+17.74)*a*72.9);
          f=f*f*(3.-2.*f);
          return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
        }`).replace('#include <map_fragment>',`#include <map_fragment>
        vec2 p=castPoint.xz+vec2(.54,.73)*castPoint.y;
        float dirt=chips(p*4.)*.5+chips(p*19.)*.3+chips(p*78.)*.2;
        diffuseColor.rgb*=.68+.57*dirt;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.48,.42),
          .54*smoothstep(.63,.81,dirt));`);
    }
  }
  // Merge smooth meshes directly into two existing visibility cells.
  const up=V(0,1,0),p=V(),n=V();
  function place(u,d,turn,footprint,draw){
    const x=X+d,z=Z+u,y=ground(x,z)+.13;
    const rotation=new T.Quaternion().setFromAxisAngle(up,turn-Math.PI/2),origin=V(x,y,z);
    const world=v=>v.applyQuaternion(rotation).add(origin);
    const ring=footprint.map(([a,b])=>world(V(a,0,b)));
    ring.forEach((q,i)=>{
      const r=ring[(i+1)%ring.length];
      walls.push([q.x,q.z,r.x,r.z]);
    });
    const mesh=(geo,pos,scale,color,rz=0,shell=false)=>{
      const b=buf(shell?'scutes':'animalPaint',x,z),base=b.nv;
      const {position,normal,uv}=geo.attributes;
      const mat=new T.Matrix4().compose(world(V(...pos)),rotation.clone().multiply(
        new T.Quaternion().setFromAxisAngle(V(0,0,1),rz)),V(...scale));
      const norm=new T.Matrix3().getNormalMatrix(mat);
      const [r,g,blue]=lin(color);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(mat);
        n.fromBufferAttribute(normal,i).applyNormalMatrix(norm);
        // Fit the lower skirt to the sloping rubber pad.
        p.y+=(ground(p.x,p.z)-ground(x,z))*(1-T.MathUtils.smoothstep(p.y-y,.04,.62));
        const a=shell?.5+.5*position.getX(i):uv.getX(i);
        const v=shell?.5-.5*position.getZ(i):uv.getY(i);
        const weather=.89+.05*Math.sin(p.x*16+p.z*11)+.075*random();
        const shade=weather*(.51+.49*T.MathUtils.smoothstep(p.y-y,.01,.36));
        b.v(p.x,p.y,p.z,n.x,n.y,n.z,a,v,r*shade,g*shade,blue*shade);
      }
      const idx=geo.index.array;
      for(let i=0;i<idx.length;i+=3)b.tri(base+idx[i],base+idx[i+1],base+idx[i+2]);
    };
    function oval(x,y,z,w,h,d,c,rz=0){
      const slices=w+h+d>.7?28:14;
      mesh(new T.SphereGeometry(1,slices,slices/2),[x,y,z],[w,h,d],c,rz);
    }
    function stroke(points,r,c){
      const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
      mesh(new T.TubeGeometry(curve,16,r,7,false),[0,0,0],[1,1,1],c);
    }
    draw({oval,mesh,stroke});
  }
  place(2.17,0,-.34,[[-1.44,-1.4],[1.44,-1.4],[1.56,1.03],[.66,1.5],[.52,2.06],[-.52,2.06],[-.66,1.5],[-1.56,1.03]],
    ({oval,mesh,stroke})=>{
      const teal='#158f79',deep='#0d635c';
      for(const i of [-1,1])for(const j of [-1,1]){
        oval(i*1.27,.051,j*.94,.52,.35,.44,teal);
        for(let k=-1;k<=1;k++)oval(i*(1.32+k*.18),.017,j*1.21,.134,.155,.184,'#318b77');
      }
      oval(0,.29,0,1.45,.4,1.51,deep);
      const dome=new T.SphereGeometry(1,64,30,0,TAU,0,Math.PI*.49);
      mesh(dome,[0,.38,0],[1.53,1.25,1.56],'#ffffff',0,true);
      oval(0,.394,0,1.59,.115,1.61,teal);
      const neck=[[.57,-.24],[.57,.28],[.58,.47],[.56,.63],[.5,.76],[.34,.86],[.17,.91],[0,.923]];
      mesh(new T.LatheGeometry(neck.map(a=>new T.Vector2(...a)),36),[0,0,1.51],[1,1,1.07],teal);
      for(const s of [-1,1]){
        oval(.175*s,.695,2.058,.032,.031,.026,'#152827');
      }
      stroke([[-.51,.29,1.785],[-.32,.423,2.027],[0,.562,2.13],[.32,.423,2.027],[.51,.29,1.785]],.018,'#19332b');
    });
  place(-3.29,3.22,.74,[[-.85,-1.39],[.85,-1.39],[.94,.62],[.58,1.49],[-.58,1.49],[-.94,.62]],
    ({oval,stroke})=>{
      const ivory='#e9e0ca',ochre='#eda453',sienna='#823c33';
      oval(0,.07,-.29,.88,.7,1.3,ivory);
      oval(0,.16,.818,.674,.557,.79,ivory);
      oval(0,.36,-1.54,.26,.255,.26,'#efe9d8');
      for(const s of [-1,1]){
        oval(.697*s,.054,-.78,.333,.42,.53,ivory);
        oval(.587*s,.015,.58,.207,.276,.435,ivory);
        oval(.317*s,1.037,.54,.159,.65,.139,ivory,-s*.271);
        oval(.323*s,1.071,.617,.091,.481,.081,ochre,-s*.271);
        oval(.412*s,.475,1.246,.061,.054,.061,sienna);
        oval(.18*s,.124,1.481,.283,.244,.147,ivory);
        stroke([[0,.224,1.616],[.073*s,.153,1.633],[.188*s,.091,1.63]],.014,sienna);
      }
      stroke([[0,.224,1.615],[0,.32,1.61],[0,.37,1.57]],.014,sienna);
      oval(0,.379,1.546,.073,.046,.05,'#36221c');
    });
}
