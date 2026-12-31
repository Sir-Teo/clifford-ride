// Painted concrete animals in the supplied park photograph. Units are metres.
// Local +x is across the path, +z points toward the viewer.
import * as T from './lib/three.module.min.js';

const TAU=Math.PI*2;
const V=(...p)=>new T.Vector3(...p);

// The pads, castings and collision rings share each placement. Distances
// are west and south of the court origin.
export const parkCentre=[114,-500];
export const tortoise={u:3.19,d:2.57,turn:-.60,ratio:1.21};
export const rabbit={u:-3.89,d:3.59,turn:.69,ratio:.93};

// Contact bands on the green bases. Measure on the local casting axes so
// that the damp shadow reaches around the feet as well as the cheeks.
export function castContact(model,u,d){
  const c=Math.cos(model.turn),s=Math.sin(model.turn);
  const x=(u*c+d*s)/model.ratio,z=(u*s-d*c)/model.ratio;
  const side=x<0?-1:1,reach=(a,b,w,l)=>Math.hypot((x-a)/w,(z-b)/l);
  let gap;
  if(model===tortoise){
    gap=Math.min((reach(0,0,1.48,1.54)-1)*1.5,(reach(0,1.51,.574,.617)-1)*.6);
    const rear=x>0?.16:0;
    for(const sign of [-1,1]){
      const foot=reach(side*1.32,.996*sign-rear,.469,.419);
      const toes=reach(side*1.37,1.33*sign-rear,.378,.205);
      gap=Math.min(gap,(foot-1)*.44,(toes-1)*.23);
    }
  }else{
    gap=Math.min((reach(0,-.29,.884,1.302)-1)*.92,(reach(0,.818,.66,.76)-1)*.68,
      (reach(side*.697,-.78,.336,.532)-1)*.39,
      (reach(side*.607,.657,.224,.445)-1)*.31);
  }
  return .095+.54*T.MathUtils.smoothstep(gap,-.04,.217)+.365*T.MathUtils.smoothstep(gap,.04,.61);
}

// Curved horizontal bands with a staggered hexagon pattern. Project the
// paint in plan, so the top closes without a pinched equirectangular seam.
export function shellPaint(size,random){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d');
  g.translate(size/2,size/2);g.scale(size/2,size/2);
  g.fillStyle='#773830';g.fillRect(-1,-1,2,2);
  for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
    const x=.454*(col+.5*(row&1)),z=.393*row+.15;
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
    draw(.244,'#13ad89');
    draw(.172,random()<.45?'#e98d59':'#db8054');
  }
  // The central stripe is worn back to pale cement in the photograph.
  // Break the edges of the scuff up into short marks and isolated chips.
  for(let i=0;i<2400;i++){
    const z=.34+random()*.59,x=.013*Math.sin(z*17)+.078*(random()+random()-1);
    if(Math.abs(x)<.008&&z<.708)continue;
    g.fillStyle=['#97877b82','#ddd7bb96','#584f4880','#78746c90'][i%4];
    g.fillRect(x,z,.003+.009*random(),.002+.018*random());
  }
  // Scuffed edges and small exposed flecks in the old finish.
  for(let i=0;i<16000;i++){
    const x=2*random()-1,z=2*random()-1;
    const rim=Math.hypot(x,z)>.94;
    g.fillStyle=rim?'#f7f1d590':i%3?'#f7f1d531':'#27261f42';
    g.fillRect(x,z,random()*(rim?.024:.009),.002+random()*.005);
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
    const wearKey=`park-animal-${X.toFixed(1)}-${Z.toFixed(1)}`;
    for(const m of [mat,mats.scutes]){
      m.shareKey=wearKey;
      m.customProgramCacheKey=()=>wearKey;
      m.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 castPoint;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\ncastPoint=position-vec3(${X.toFixed(3)},${Math.round(ground(X,Z))}.,${Z.toFixed(3)});`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 castPoint;
        float chips(vec2 p){
          vec2 i=floor(p),f=fract(p);
          vec4 a=fract(dot(i,vec2(.1031,.3177))+vec4(0.,.1031,.3177,.4208));
          a=fract((a+17.74)*a*72.9);
          f=f*f*(3.-2.*f);
          return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
        }`).replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=castPoint.xz+vec2(.54,.73)*castPoint.y;
        float dirt=chips(p*4.)*.5+chips(p*19.)*.3+chips(p*78.)*.2;
        float streak=chips(vec2((castPoint.x+.38*castPoint.z)*57.,castPoint.y*4.2));
        float flake=chips(p*142.)*.37+chips(p*31.)*.31+chips(p*7.)*.32;
        float run=chips(castPoint.xz*17.+vec2(3.2,4.)*castPoint.y);
        diffuseColor.rgb*=(.62+.76*dirt)*(.91+.18*streak);
        diffuseColor.rgb*=mix(vec3(1.), vec3(.58,.53,.46),smoothstep(.56,.87,.53*run+.47*dirt));
        // Wear cuts through the face paint as well as the shell texture.
        float exposed=smoothstep(.755,.866,flake)*smoothstep(.06,.19,diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.51,.45),.91*exposed);`);
      };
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
    const mesh=(geo,pos,scale,color,rz=0,finish='')=>{
      const shell=finish==='shell';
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
        // Rotate the scuffed meridian onto the seam between the two
        // forward orange panels, just to the right of the brow.
        const a=shell?.5+k*(.96377*px-.26673*pz):uv.getX(i);
        const v=shell?.5-k*(.96377*pz+.26673*px):uv.getY(i);
        // Damp concrete darkens at the local ground line, especially
        // where the neck and the four feet sit below the projecting shell.
        const h=(p.y-ground(p.x,p.z)-.13)/ratio;
        const wet=.165+.07*Math.cos(p.z*22+p.x*13)+.04*Math.sin(p.z*59-p.x*31);
        const dry=T.MathUtils.smoothstep(h,-.03,wet);
        const weather=.84+.084*Math.sin(p.x*16+p.z*11)+.105*random();
        const overhang=finish==='skirt'?1-.69*T.MathUtils.smoothstep(h,.38,.66):1;
        const shade=weather*(.21+.51*dry+.28*T.MathUtils.smoothstep(h,.01,.43))*overhang;
        const undercoat=g>.16&&!shell?.039*(1-dry):0;
        // Fading on the upper face and the exposed right cheek. The
        // darker band at ground level still follows the actual pad.
        const worn=finish==='brow'&&px>.2?1.03*px*px*dry:0;
        b.v(p.x,p.y,p.z,n.x,n.y,n.z,a,v,r*shade+undercoat+worn,
          g*shade+undercoat*.37+worn*.86,blue*shade+worn*.46);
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
    function casting(x,z,w,h,d,c,finish=''){
      // Near-vertical skirts ground the castings. Smooth the outline
      // into an arched top instead of clipping an ellipsoid at its waist.
      const shape=[[1,-.44],[1,.014],[1,.18],[.976,.4],[.87,.69],[.67,.86],[.38,.97],[0,1]];
      mesh(new T.LatheGeometry(shape.map(a=>new T.Vector2(...a)),22),[x,0,z],[w,h,d],c,0,finish);
    }
    draw({oval,mesh,stroke,casting});
  }
  place(tortoise,[[-1.44,-1.4],[1.44,-1.4],[1.56,1.03],[.66,1.5],[.52,2.06],[-.52,2.06],[-.66,1.5],[-1.56,1.03]],
    ({oval,mesh,stroke,casting})=>{
      const teal='#0da986',deep='#036955';
      for(const i of [-1,1])for(const j of [-1,1]){
        const rear=i>0?.16:0;
        casting(i*1.32,j*.996-rear,.469,.407,.419,teal);
        for(let k=-1;k<=1;k++)casting(i*(1.37+k*.224),j*1.33-rear,.151,.332,.195,'#379f89');
      }
      casting(0,0,1.482,.98,1.538,deep,'skirt');
      const dome=new T.SphereGeometry(1,64,30,0,TAU,0,Math.PI*.49);
      mesh(dome,[0,.71,0],[1.47,1.05,1.53],'#faf3ee',0,'shell');
      oval(0,.72,0,1.53,.095,1.61,'#643732');
      oval(0,.763,0,1.534,.069,1.614,teal);
      // The rounded brow overhangs a flared cheek. Bring both eyes and
      // the frown along with the upper casting, leaving the base seated.
      const neck=[[.573,-.24],[.573,.01],[.574,.096],[.578,.19],[.591,.48],[.636,.704],[.638,.741],[.565,.801],
        [.427,.861],[.367,.908],[.263,.974],[.153,1.006],[0,1.018]];
      const face=new T.LatheGeometry(neck.map(a=>new T.Vector2(...a)),48);
      mesh(face,[0,0,1.51],[1,1,1.07],teal,0,'brow');
      for(const s of [-1,1]){
        oval(.164*s,.802,2.087,.037,.037,.028,'#83ab93');
        oval(.164*s,.802,2.097,.024,.026,.025,'#172522');
      }
      // Follow the cheek rather than suspending a straight line across it.
      const frown=[];
      for(let i=-10;i<=10;i++){
        const t=i/10,x=.514*t,h=.666-.205*Math.abs(t)**1.34-.003*t;
        const j=neck.findIndex(([,y])=>y>h);
        const [a,u]=neck[j-1],[b,v]=neck[j],r=a+(b-a)*(h-u)/(v-u);
        frown.push([x,h,1.515+1.07*Math.sqrt(r*r-x*x)]);
      }
      stroke(frown,.011,'#19332b');
    });
  place(rabbit,[[-.85,-1.39],[.85,-1.39],[.94,.62],[.58,1.49],[-.58,1.49],[-.94,.62]],
    ({oval,stroke,casting})=>{
      const ivory='#e4ddcc',ochre='#de8a3f',sienna='#853c34';
      casting(0,-.29,.884,.782,1.302,ivory);
      oval(0,.16,.818,.674,.557,.79,ivory);
      oval(0,.36,-1.54,.26,.255,.26,'#efe9d8');
      for(const s of [-1,1]){
        casting(.697*s,-.78,.336,.464,.532,'#ccc2b1');
        casting(.729*s,-.78,.321,.429,.493,ivory);
        casting(.607*s,.657,.224,.352,.445,ivory);
        oval(.317*s,.922,.54,.151,.57,.135,ivory,-s*.271);
        oval(.331*s,.996,.606,.087,.331,.078,ochre,-s*.271);
        oval(.412*s,.474,1.25,.081,.072,.067,'#eddec6');
        oval(.412*s,.474,1.267,.058,.05,.058,sienna);
        oval(.18*s,.124,1.481,.283,.244,.147,ivory);
        stroke([[0,.211,1.616],[.049*s,.158,1.633],[.132*s,.124,1.63]],.014,sienna);
      }
      stroke([[0,.211,1.615],[0,.273,1.61],[0,.323,1.593]],.014,sienna);
      for(const k of [-1,1]){
        stroke([[0,.316,1.608],[.054*k,.349,1.59],[.111*k,.381,1.556]],.014,sienna);
        oval(.112*k,.383,1.553,.028,.026,.032,'#342421');
      }
    });
}
