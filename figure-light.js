// The light that figures share with what stands beside them. Rooms of the
// school carry their light in a volume of their own, and pavements take the
// street lamps from a map. People are lit by the estate's sun and sky, so
// without this they turn black in a bright room at night.
import {Color,Matrix4,Vector3,Vector4} from './lib/three.module.min.js';

// Filled by the rooms as they are built, and by the street lamps.
export const litRooms=new Set();
const faces=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export const figureLight={
  roomCube:{value:faces.map(()=>new Color(0,0,0))},
  // How far the room replaces the estate's light, for the player and for
  // others standing within roomBox (west, north, east, south).
  roomMix:{value:0},roomBox:{value:new Vector4(1,1,0,0)},
  streetField:{value:null},streetStrip:{value:null},streetStrength:{value:0},
  streetTransform:{value:new Vector4(0,0,1,1)},stripBox:{value:new Vector4(0,0,1,1)}
};
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x))*x*(3-2*x);

// A coarse copy of a room's light, kept in memory after the full volume has
// moved to the graphics card. Three bytes a cell: lamps and windows, the
// share of the windows, and sunlight.
export function roomProbe({nx,ny,nz,size,low,glow,ray,wash,rig,sun,normal,centre,bounds,tones,roofed}){
  const k=Math.max(1,Math.round(.34/size)),cx=Math.ceil(nx/k),cy=Math.ceil(ny/k),cz=Math.ceil(nz/k);
  const data=new Uint8Array(cx*cy*cz*3);
  for(let c=0,o=0;c<cz;c++)for(let b=0;b<cy;b++)for(let a=0;a<cx;a++,o+=3){
    let g=0,s=0,n=0;
    for(let z=c*k;z<Math.min(nz,c*k+k);z++)for(let y=b*k;y<Math.min(ny,b*k+k);y++)for(let x=a*k;x<Math.min(nx,a*k+k);x++){
      const i=x+nx*(y+ny*z);g+=Math.min(1,glow[i]);s+=ray[i];n++;
    }
    const at=(i,m,w)=>Math.min(w-1,Math.floor((i*k+k/2)/m*w));
    data[o]=255*g/n;data[o+2]=255*clamp(s/n);
    data[o+1]=255*clamp(wash.v[at(a,nx,wash.nx)+wash.nx*(at(b,ny,wash.ny)+wash.ny*at(c,nz,wash.nz))]);
  }
  const step=k*size;
  function read(x,y,z,out){
    const u=Math.min(cx-1.001,Math.max(0,(x-low.x)/step-.5)),v=Math.min(cy-1.001,Math.max(0,(y-low.y)/step-.5)),w=Math.min(cz-1.001,Math.max(0,(z-low.z)/step-.5));
    const i=Math.floor(u),j=Math.floor(v),l=Math.floor(w),f=u-i,g=v-j,h=w-l;
    out[0]=out[1]=out[2]=0;
    for(let q=0;q<8;q++){
      const a=q&1,b=q>>1&1,c=q>>2,t=(a?f:1-f)*(b?g:1-g)*(c?h:1-h);
      if(!t)continue;
      const o=3*(i+a+cx*(j+b+cy*(l+c)));
      for(let e=0;e<3;e++)out[e]+=t*data[o+e]/255;
    }
    return out;
  }
  const s=[0,0,0],lamp=[0,0,0];
  // What a surface facing n would receive at p. The same sums as bounceLight
  // in school-light.js, without the grain and the shade of near furniture.
  function light(p,n,out){
    read(p.x+n[0]*.45,p.y+n[1]*.45,p.z+n[2]*.45,s);
    const open=tones.roomWindow.value,wash=Math.min(s[0],s[1]),lit=s[0]-wash*(1-open);
    const shade=tones.shadeTone.value,level=tones.roomLevel.value,tube=tones.lampTone.value,sky=tones.skyTone.value,day=tones.sunTone.value;
    const day1=.3+.7*open;let reach=1;
    if(roofed&&normal.lengthSq()>.5){
      const d=(centre.x-p.x)*normal.x+(centre.y-p.y)*normal.y+(centre.z-p.z)*normal.z;
      reach=1+(.66+.62*Math.exp(-Math.max(0,d)/3.9)-1)*day1;
    }
    let pool=0;
    if(tube.r>0){
      const y=rig.x+rig.y*Math.max(0,Math.ceil((p.y-rig.x)/rig.y)),drop=Math.max(0,y-p.y),under=ease(drop/.8)/(1+.16*drop*drop);
      read(p.x+n[0]*.7,y,p.z+n[2]*.7,lamp);
      pool=(rig.z*(1-under)+lamp[0]*under)*(.64+.36*n[1]);
    }
    const direct=s[2]*(.26+.74*Math.max(0,n[0]*sun.x+n[1]*sun.y+n[2]*sun.z));
    const turn=roofed?.94+.06*n[1]+.07*open*(n[0]*normal.x+n[2]*normal.z):1;
    for(const [c,k] of [['r',1.3],['g',1.255],['b',1.205]]){
      const base=roofed?(shade[c]*(1-lit)+k*lit)*reach+sky[c]*wash*(1-open)*.34+day[c]*direct:0;
      out[c]=(base+tube[c]*pool)*(roofed?level[c]:1)*turn;
    }
    return out;
  }
  return {light,bounds,roofed,mesh:null};
}

// Follow one person through the rooms. `indoors` is how far they are behind
// the door, 0 to 1. The light settles over a fifth of a second, so a doorway
// or a change of the hour does not flash.
export function roomFollower(scene){
  const inverse=new Matrix4(),p=new Vector3(),n=new Vector3(),c=new Color(),sum=faces.map(()=>new Color()),axis=[0,0,0];
  const U=figureLight,settled=faces.map(()=>new Color());let known=false,within=0,roof=0;
  const home=o=>{while(o.parent)o=o.parent;return o===scene};
  return (at,y,indoors,dt,still=false)=>{
    let total=0,roofed=0,best=0,box=null;
    for(const s of sum)s.setRGB(0,0,0);
    if(indoors>0)for(const r of litRooms){
      if(!r.mesh||!home(r.mesh))continue;
      r.mesh.updateWorldMatrix(true,false);
      p.set(at.x,y+1.1,at.z).applyMatrix4(inverse.copy(r.mesh.matrixWorld).invert());
      const b=r.bounds,deep=Math.min(p.x-b.min.x,b.max.x-p.x,p.z-b.min.z,b.max.z-p.z,p.y-b.min.y+.3,b.max.y-p.y+.3);
      if(deep<=0)continue;
      const w=.02+ease(deep/.7);
      faces.forEach((f,i)=>{
        n.set(...f).transformDirection(inverse);axis[0]=n.x;axis[1]=n.y;axis[2]=n.z;
        r.light(p,axis,c);sum[i].r+=w*c.r;sum[i].g+=w*c.g;sum[i].b+=w*c.b;
      });
      total+=w;if(r.roofed)roofed+=w;
      if(r.roofed&&w>best){best=w;box=r}
    }
    const k=still||!known?1:1-Math.exp(-dt*9),share=total?roofed/total:0;
    if(total){
      // Coming in from the street the colour is right at once and only its
      // share grows. From room to room the colour itself settles.
      const q=within<.02?1:k;
      sum.forEach((s,i)=>settled[i].lerp(s.multiplyScalar(1/total),q));
      roof+=(share-roof)*q;known=true;
    }
    const want=known?indoors:0;
    within+=(want-within)*k;
    if(Math.abs(want-within)<.002)within=want;
    U.roomMix.value=roof*within;
    settled.forEach((c,i)=>U.roomCube.value[i].copy(c).multiplyScalar(within));
    if(box){
      let [a,b,d,e]=[1e9,1e9,-1e9,-1e9];
      for(const x of [box.bounds.min.x,box.bounds.max.x])for(const z of [box.bounds.min.z,box.bounds.max.z]){
        p.set(x,0,z).applyMatrix4(box.mesh.matrixWorld);a=Math.min(a,p.x);b=Math.min(b,p.z);d=Math.max(d,p.x);e=Math.max(e,p.z);
      }
      U.roomBox.value.set(a,b,d,e);
    }else U.roomBox.value.set(1,1,0,0);
  };
}

const uniforms='uniform vec3 roomCube[6];uniform float roomMix;varying vec2 vPlace;\n';
const head=`uniform sampler2D streetField,streetStrip;uniform vec4 streetTransform,stripBox,roomBox;uniform float streetStrength;varying vec2 vPlace;
void place(vec2 p,bool mine){
  vPlace=vec2(0.);
  // Others count as indoors while they stand in the player's room.
  vPlace.y=mine?1.:step(roomBox.x,p.x)*step(p.x,roomBox.z)*step(roomBox.y,p.y)*step(p.y,roomBox.w);
  if(streetStrength<=0.)return;
  float pool=textureLod(streetField,(p-streetTransform.xy)*streetTransform.zw,0.).r;
  vec2 at=(p-stripBox.xy)/stripBox.zw,rim=min(at,1.-at)*stripBox.zw;
  float inside=clamp(min(rim.x,rim.y),0.,1.);
  if(inside>0.)pool=mix(pool,.035+textureLod(streetStrip,at,0.).r*2.3,inside);
  vPlace.x=pool*streetStrength;
}
`;
// Six colours for six directions, blended by the square of the normal.
const cube='vec3 roomLit(vec3 n){vec3 s=n*n;return s.x*roomCube[n.x>0.?0:1]+s.y*roomCube[n.y>0.?2:3]+s.z*roomCube[n.z>0.?4:5];}\n';
const shade=`
{ vec3 wn=inverseTransformDirection(normal,viewMatrix);float in_=roomMix*vPlace.y;
  // A lamp over the pavement reaches a standing person from above, and its
  // light comes back from the slabs.
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*RECIPROCAL_PI*vec3(1.,.60,.29)*vPlace.x*(.55+.35*wn.y);
  reflectedLight.directDiffuse*=1.-in_;reflectedLight.directSpecular*=1.-in_;
  reflectedLight.indirectDiffuse*=1.-in_;reflectedLight.indirectSpecular*=1.-in_;
  if(vPlace.y>.5){
    vec3 wr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*roomLit(wn);
    reflectedLight.indirectSpecular+=roomLit(wr)*(.012+.1*square_(1.-roughnessFactor));
  }
}`;
const knee=`{ float in_=roomMix*vPlace.y,peak=max(outgoingLight.x,max(outgoingLight.y,outgoingLight.z));
  if(peak>.42)outgoingLight*=mix(1.,(.42+.5*(1.-exp(-(peak-.42)/.5)))/peak,in_); }
#include <opaque_fragment>`;
// Add this light to a figure's material. `where` is the ground point below
// them in the vertex shader, `mine` marks the person being played.
export function lightFigure(s,where,mine){
  Object.assign(s.uniforms,figureLight);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+head)
    .replace('#include <project_vertex>',`#include <project_vertex>\nplace(${where},${mine});`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+uniforms+'float square_(float x){return x*x;}\n'+cube)
    .replace('#include <aomap_fragment>',shade+'\n#include <aomap_fragment>')
    .replace('#include <opaque_fragment>',knee);
}
// For plain parts of the player: the satchel and the stand-in figure.
export function litWithPlayer(m){
  m.onBeforeCompile=s=>lightFigure(s,'(modelMatrix*vec4(0.,0.,0.,1.)).xz',true);
  m.customProgramCacheKey=()=>'player-part';
  return m;
}
