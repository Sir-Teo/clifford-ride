import * as T from './lib/three.module.min.js';
import {Buf,at,buf,rng} from './world.js';
import {luyiStripe} from './luyi-crossings.js';
import {zhongyunRed} from './zhongyun-verge.js';
import {staticRange} from './static-range.js';
import {streetFinish} from './road-wear.js';

const width=.45,pitch=.95;

// Eight paint samples in one atlas. Combine small aggregate pits with larger
// chips, ragged edges and lengthwise scuffing along the direction of travel.
export function zebraMaterial(){
  const size=512,row=64,pixels=new Uint8Array(size*size*4),random=rng(3823);
  const field=(dx,dy)=>{
    const stride=1+size/dx,noise=Float32Array.from({length:stride*(1+size/dy)},random);
    return (x,y)=>{
      const a=x/dx,b=y/dy,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=i+j*stride;
      return ((1-u)*noise[k]+u*noise[k+1])*(1-v)+((1-u)*noise[k+stride]+u*noise[k+stride+1])*v;
    };
  };
  const grit=field(2,2),chips=field(8,8),track=field(64,4),patch=field(32,32);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=4*(y*size+x),p=patch(x,y),s=track(x,y);
    const edge=Math.min(x,size-1-x,y%row,row-1-y%row);
    const wear=.34*grit(x,y)+.25*chips(x,y)+.2*random()+.13*p+.08*s+.27/(1+edge*.45);
    // Keep even discarded texels in range for mip filtering at a distance.
    const value=Math.max(40,225-16*p-17*s+17*(random()-.5)-Math.max(0,wear-.58)*380);
    pixels[k]=value;pixels[k+1]=value-3;pixels[k+2]=value-11;
    pixels[k+3]=wear>.75?0:255;
  }
  const map=new T.DataTexture(pixels,size,size);
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  // Buf packs linear colour with 32768 units per channel.
  return new T.MeshStandardMaterial({map,color:new T.Color().setScalar(65535/32768),
    vertexColors:true,alphaTest:.48,roughness:.79,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
}

// Clip a polygon in crossing coordinates (along, across, elevation). Heights
// interpolate on each road triangle, including where the road changes grade.
function clip(poly,axis,bound,sign){
  const out=[];
  let a=poly.at(-1);
  for(const b of poly){
    if((a[axis]-bound)*(b[axis]-bound)<0){
      const t=(bound-a[axis])/(b[axis]-a[axis]);
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])]);
    }
    if(sign*(b[axis]-bound)>=0)out.push(b);
    a=b;
  }
  return out;
}

export function paintCrossing(batch,road,d,bed){
  const red=zhongyunRed(road,d);
  const localLength=luyiStripe(road,d),length=localLength||3.2;
  const yellow=localLength&&road.i===8;
  const [x,z,tx,tz]=at(road,d),half=road.w/2,radius=half+length/2;
  // world.ribbon stores each whole road in the batch of its first point.
  const material=streetFinish(road)[0];
  const {P,I,ni}=buf(material,...road.p[0]);
  const local=i=>[(P[i]-x)*tx+(P[i+2]-z)*tz,(P[i+2]-z)*tx-(P[i]-x)*tz,P[i+1]];
  const random=rng(road.i*701+Math.round(d*100)),age=.87+.13*random();
  // An odd stride uses all eight samples before repeating. Broad scuff
  // tracks run along the road around the likely paths of paired tyres.
  const start=Math.floor(random()*8),stride=1+2*Math.floor(random()*4);
  const lane=road.w/Math.round(road.w/3.4);
  const bars=[];
  for(let o=-half+.55;o<half-.3;o+=pitch){
    bars.push({o,row:(start+stride*bars.length)%8,flip:random()<.5?-1:1,tint:age*(.89+.11*random())});
  }
  for(let i=0;i<ni;i+=3){
    const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
    if(Math.max(P[a],P[b],P[c])<x-radius||Math.min(P[a],P[b],P[c])>x+radius||
       Math.max(P[a+2],P[b+2],P[c+2])<z-radius||Math.min(P[a+2],P[b+2],P[c+2])>z+radius)continue;
    // A flat ribbon cell is already one plane. Clip its outline once
    // when opposing edges agree in all three coordinates to within
    // 0.01 mm. Retain both triangles on bends and changes of grade.
    const cell=[local(a),local(b),local(c)];
    if(!red&&i+5<ni&&I[i+3]===I[i]&&I[i+4]===I[i+2]&&b+3===c&&I[i+5]===I[i]+1&&
        [0,1,2].every(j=>Math.abs(P[a+j]-P[b+j]+P[c+j]-P[a+3+j])<1e-5)){
      cell.push(local(a+3));
      i+=3;
    }
    const strip=clip(clip(cell,0,-length/2,1),0,length/2,-1);
    if(strip.length<3)continue;
    // The faded red ground beneath the two white zebras follows the
    // same clipped road faces. Reuse the existing worn concrete batch.
    if(bed){
      const p=clip(clip(strip,1,-half+.31,1),1,half-.31,-1);
      const base=bed.nv;
      for(const [u,v,y]of p){
        const X=x+tx*u-tz*v,Z=z+tz*u+tx*v;
        bed.v(X,y+.007,Z,0,1,0,.21*X,.21*Z,.835,.319,.314);
      }
      for(let j=2;j<p.length;j++)bed.tri(base,base+j-1,base+j);
    }
    const offsets=strip.map(p=>p[1]),lo=Math.min(...offsets),hi=Math.max(...offsets);
    for(const {o,row,flip,tint} of bars){
      if(lo>=o+width/2||hi<=o-width/2)continue;
      const poly=clip(clip(strip,1,o-width/2,1),1,o+width/2,-1);
      if(poly.length<3)continue;
      const k=batch.nv;
      for(const [u,v,y] of poly){
        const track=Math.abs((v+half)%lane-lane*.5)-.76;
        const light=tint*(1-.14*Math.exp(-track*track/.095));
        batch.v(x+tx*u-tz*v,y+.014,z+tz*u+tx*v,0,1,0,.5+flip*u/length,
          (row+.5+.98*(v-o)/width)/8,light,yellow?.69*light:light,yellow?.25*light:light);
      }
      for(let j=2;j<poly.length;j++)batch.tri(k,k+j-1,k+j);
    }
  }
}

export function zebraPaint(crossings){
  const batch=new Buf();
  for(const [road,ds] of crossings)for(const d of ds){
    const bed=zhongyunRed(road,d)?buf('lane',...road.p[0]):null;
    paintCrossing(batch,road,d,bed);
  }
  if(!batch.nv)return;
  const mesh=new T.Mesh(batch.geo(),zebraMaterial());
  mesh.receiveShadow=true;
  mesh.matrixAutoUpdate=false;
  staticRange(mesh);
  return mesh;
}
