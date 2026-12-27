// Painted concrete animals in the supplied park photograph. Units are metres.
// Local +x is across the path, +z points toward the viewer.
import * as T from './lib/three.module.min.js';

const TAU=Math.PI*2;
const V=(...p)=>new T.Vector3(...p);

// The pads, castings and collision rings share each placement. Distances
// are west and south of the court origin in park-walk.js.
export const tortoise={u:3.23,d:2.57,turn:-.60,ratio:1.21};
export const rabbit={u:-3.89,d:3.59,turn:.69,ratio:.93};

// Curved horizontal bands with a staggered hexagon pattern. Project the
// paint in plan, so the top closes without a pinched equirectangular seam.
export function shellPaint(size,random){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d');
  g.translate(size/2,size/2);g.scale(size/2,size/2);
  g.fillStyle='#653c38';g.fillRect(-1,-1,2,2);
  for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
    const x=.454*(col+.5*(row&1)),z=.393*row;
    // Offset a second pass of the brush slightly inside each scute.
    const skew=Array.from({length:6},()=>.966+.062*random());
    const draw=(r,c)=>{
      g.beginPath();
      for(let i=0;i<6;i++){
        const a=(i+.5)*TAU/6;
        const b=a+TAU/6;
        for(let j=0;j<9;j++){
          const t=j/9,w=r+.004*(random()-.5);
          const f=fn=>w*((1-t)*fn(a)*skew[i]+t*fn(b)*skew[(i+1)%6]);
          g.lineTo(x+f(Math.cos),z+f(Math.sin));
        }
      }
      g.closePath();g.fillStyle=c;g.fill();
    };
    draw(.247,'#18a484');
    draw(.183,random()<.45?'#de895a':'#d57f50');
  }
  // The central stripe is worn back to pale cement in the photograph.
  // Break the edges of the scuff up into short marks and isolated chips.
  for(let i=0;i<2700;i++){
    const z=.19+random()*.75,x=.11+.042*Math.sin(z*11)+.18*(random()+random()-1);
    g.fillStyle=i%3?'#aba18e76':'#584f4888';
    g.fillRect(x,z,.001+.018*random(),.001+.012*random());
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
        float streak=chips(vec2((castPoint.x+.38*castPoint.z)*57.,castPoint.y*4.2));
        float flake=chips(p*142.)*.37+chips(p*31.)*.31+chips(p*7.)*.32;
        diffuseColor.rgb*=(.52+.83*dirt)*(.78+.36*streak);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.435,.35),
          .72*smoothstep(.77,.88,flake));

        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.48,.42),
          .54*smoothstep(.63,.81,dirt));`);
    }
  }
  // Merge smooth meshes directly into two existing visibility cells.
  const up=V(0,1,0),p=V(),n=V();
  function place({u,d,turn,ratio},footprint,draw){
    const x=X-u,z=Z+d,y=ground(x,z)+.13;
    const rotation=new T.Quaternion().setFromAxisAngle(up,turn-Math.PI),origin=V(x,y,z);
    // Fitted to the ear and eye spans. Scale the collision outline,
    // moulded parts and face details together about the grounded centre.
    const world=v=>v.multiplyScalar(ratio).applyQuaternion(rotation).add(origin);
    const ring=footprint.map(([a,b])=>world(V(a,0,b)));
    ring.forEach((q,i)=>{
      const r=ring[(i+1)%ring.length];
      walls.push([q.x,q.z,r.x,r.z]);
    });
    const mesh=(geo,pos,scale,color,rz=0,shell=false)=>{
      const b=buf(shell?'scutes':'animalPaint',x,z),base=b.nv;
      const {position,normal,uv}=geo.attributes;
      const mat=new T.Matrix4().compose(world(V(...pos)),rotation.clone().multiply(
        new T.Quaternion().setFromAxisAngle(V(0,0,1),rz)),V(...scale).multiplyScalar(ratio));
      const norm=new T.Matrix3().getNormalMatrix(mat);
      const [r,g,blue]=lin(color);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(mat);
        n.fromBufferAttribute(normal,i).applyNormalMatrix(norm);
        // Fit the lower skirt to the sloping rubber pad.
        p.y+=(ground(p.x,p.z)-ground(x,z))*(1-T.MathUtils.smoothstep(p.y-y,.04,.62));
        // Blend a polar projection with the plan projection so that the
        // lowest painted panels no longer stretch down the entire skirt.
        const px=position.getX(i),pz=position.getZ(i),radius=Math.hypot(px,pz);
        const k=shell&&radius>0?.19+.31*Math.atan2(radius,position.getY(i))/(radius*Math.PI*.49):.5;
        const a=shell?.5+k*px:uv.getX(i);
        const v=shell?.5-k*pz:uv.getY(i);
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
    function casting(x,z,w,h,d,c){
      // Near-vertical skirts ground the castings. Smooth the outline
      // into an arched top instead of clipping an ellipsoid at its waist.
      const shape=[[1,-.44],[1,.08],[.976,.4],[.87,.69],[.67,.86],[.38,.97],[0,1]];
      mesh(new T.LatheGeometry(shape.map(a=>new T.Vector2(...a)),22),[x,0,z],[w,h,d],c);
    }
    draw({oval,mesh,stroke,casting});
  }
  place(tortoise,[[-1.44,-1.4],[1.44,-1.4],[1.56,1.03],[.66,1.5],[.52,2.06],[-.52,2.06],[-.66,1.5],[-1.56,1.03]],
    ({oval,mesh,stroke,casting})=>{
      const teal='#18a88b',deep='#0a7664';
      for(const i of [-1,1])for(const j of [-1,1]){
        casting(i*1.32,j*.996,.506,.433,.462,teal);
        for(let k=-1;k<=1;k++)casting(i*(1.32+k*.18),j*1.24,.153,.25,.195,'#349981');
      }
      casting(0,0,1.482,.687,1.538,deep);
      const dome=new T.SphereGeometry(1,64,30,0,TAU,0,Math.PI*.49);
      mesh(dome,[0,.38,0],[1.51,1.38,1.53],'#ffffff',0,true);
      oval(0,.393,0,1.59,.105,1.61,'#70413b');
      oval(0,.431,0,1.594,.088,1.614,teal);
      const neck=[[.578,-.24],[.584,.28],[.593,.57],[.612,.664],[.567,.731],[.426,.795],
        [.361,.846],[.282,.923],[.162,.969],[0,.988]];
      mesh(new T.LatheGeometry(neck.map(a=>new T.Vector2(...a)),48),[0,0,1.51],[1,1,1.07],teal);
      for(const s of [-1,1]){
        oval(.154*s,.732,2.087,.038,.039,.028,'#87a990');
        oval(.154*s,.732,2.096,.026,.03,.027,'#152827');
      }
      // Follow the cheek rather than suspending a straight line across it.
      const frown=[];
      for(let i=-10;i<=10;i++){
        const t=i/10,x=.492*t,h=.589-.208*Math.abs(t)**1.4-.009*t;
        const j=neck.findIndex(([,y])=>y>h);
        const [a,u]=neck[j-1],[b,v]=neck[j],r=a+(b-a)*(h-u)/(v-u);
        frown.push([x,h,1.515+1.07*Math.sqrt(r*r-x*x)]);
      }
      stroke(frown,.013,'#19332b');
    });
  place(rabbit,[[-.85,-1.39],[.85,-1.39],[.94,.62],[.58,1.49],[-.58,1.49],[-.94,.62]],
    ({oval,stroke,casting})=>{
      const ivory='#eee7d9',ochre='#e4893a',sienna='#853c34';
      casting(0,-.29,.884,.782,1.302,ivory);
      oval(0,.16,.818,.674,.557,.79,ivory);
      oval(0,.36,-1.54,.26,.255,.26,'#efe9d8');
      for(const s of [-1,1]){
        casting(.697*s,-.78,.336,.464,.532,'#ccc2b1');
        casting(.729*s,-.78,.321,.429,.493,ivory);
        casting(.607*s,.657,.224,.352,.445,ivory);
        oval(.317*s,.922,.54,.151,.57,.135,ivory,-s*.271);
        oval(.326*s,.978,.617,.093,.386,.083,ochre,-s*.271);
        oval(.412*s,.474,1.25,.081,.072,.067,'#eddec6');
        oval(.412*s,.474,1.267,.058,.05,.058,sienna);
        oval(.18*s,.124,1.481,.283,.244,.147,ivory);
        stroke([[0,.224,1.616],[.073*s,.153,1.633],[.188*s,.091,1.63]],.014,sienna);
      }
      stroke([[0,.224,1.615],[0,.32,1.61],[0,.37,1.57]],.014,sienna);
      for(const k of [-1,1]){
        stroke([[0,.327,1.619],[.069*k,.369,1.59],[.135*k,.39,1.54]],.014,sienna);
        oval(.13*k,.393,1.54,.028,.026,.032,'#342421');
      }
    });
}
