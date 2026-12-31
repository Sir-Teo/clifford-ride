import * as T from './lib/three.module.min.js';

// The Kfang street view shows two rings of red inside a broad buff disc.
// Radial joints stop at the scored grey paving between the discs. A long
// expansion joint runs through their centres, under the existing manholes.
function paving(rng,lane){
  const size=512,half=size/2,course=31,random=rng(8154);
  const rgba=new Uint8Array(size*size*4);
  const grey=[136,133,125],buff=[195,178,135],brick=[151,85,66];
  const cuts=[1,10,13,16,20,24,28,32];
  const tones=cuts.map(n=>Array.from({length:n},()=>.92+random()*.16));

  // Periodic aggregate and larger patches where the coloured finish
  // has worn through to the concrete, especially in the wheel tracks.
  function noise(step){
    const n=size/step,grid=Float32Array.from({length:n*n},random);
    return (x,y)=>{
      const i=x/step|0,j=y/step|0,u=x/step-i,v=y/step-j;
      const a=j*n,b=(j+1)%n*n,k=(i+1)%n;
      return (grid[a+i]*(1-u)+grid[a+k]*u)*(1-v)+(grid[b+i]*(1-u)+grid[b+k]*u)*v;
    };
  }
  const mottling=noise(32),chips=noise(4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i+.5-half,y=j+.5-half,r=Math.sqrt(x*x+y*y),ring=r/course|0;
    const grain=random(),patch=mottling(i,j),chip=chips(i,j);
    let col=grey,tone=1,joint=Math.abs(x)-.57;
    if(ring<cuts.length){
      col=ring===1||ring===5?brick:buff;
      const angle=(Math.atan2(y,x)/(2*Math.PI)+.5)*cuts[ring];
      const part=angle|0;
      tone=tones[ring][part];
      const radial=ring?r*(2*Math.PI/cuts[ring])*(.5-Math.abs(angle-part-.5)):Infinity;
      joint=Math.min(joint,radial,(ring?r-ring*course:Infinity),(ring+1)*course-r);
    }else{
      const u=(x+y)/32,v=(x-y)/32;
      joint=Math.min(joint,Math.abs(u-Math.round(u))*22,Math.abs(v-Math.round(v))*22);
      tone=.95+.07*patch;
    }
    const track=Math.max(0,1-Math.abs(Math.abs(x)-83)/38);
    const wear=Math.max(0,Math.min(1,(.51*patch+.33*chip+.16*grain+.13*track-.61)*5));
    const grit=(grain-.5)*30+(chip-.5)*14+(patch-.5)*20;
    const edge=Math.min(1,.5+joint*.44);
    const p=4*(j*size+i);
    for(let c=0;c<3;c++){
      const paint=col[c]*tone*(1-wear)+grey[c]*wear;
      rgba[p+c]=Math.min(255,(paint+grit)*edge);
    }
    rgba[p+3]=255;
  }
  const map=new T.DataTexture(rgba,size,size);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;
  const mat=new T.MeshStandardMaterial({map,normalMap:lane?.normalMap??null,roughness:.92,
    polygonOffset:true,polygonOffsetFactor:-.35,polygonOffsetUnits:-1});
  // Share the lane's world-space weathering to vary successive circles.
  if(lane){
    mat.onBeforeCompile=lane.onBeforeCompile;
    mat.customProgramCacheKey=lane.customProgramCacheKey;
  }
  if(lane?.map){
    // The Kfang photograph has a continuous irregular strip of
    // worn concrete across successive red and ochre courses. Sample
    // the estate aggregate in world space so wear does not tile with
    // the motif and never breaks the scored joints beneath the paint.
    const prepare=lane.onBeforeCompile;
    const baseKey=Object.hasOwn(lane,'customProgramCacheKey')?lane.customProgramCacheKey():'stock';
    mat.onBeforeCompile=shader=>{
      prepare(shader);
      shader.uniforms.driveStone={value:lane.map};
      shader.fragmentShader='uniform sampler2D driveStone;\n'+shader.fragmentShader.replace(
        '#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        {
          vec2 p=vP.xz;
          float crossDist=abs(p.x-164.2-.000768*(p.y-349.1));
          float groove=abs(crossDist-.86-.19*(wn(vec2(.28*p.y,13.))-.5));
          float tyre=1.-smoothstep(.04,.39,groove);
          float coarse=texture2D(driveStone,p*.34).g;
          float fines=texture2D(driveStone,p.yx*1.75).g;
          float chip=.39*wn(p*1.42)+.24*wn(p*7.7)+.18*wn(p*.146)+
                     .26*(coarse+fines)+.21*tyre;
          float scuffed=smoothstep(.59,.735,chip)*.79;
          vec3 concrete=vec3(1.01,.973,.89)*clamp(.62*coarse+.38*fines,.1,.43);
          float seam=smoothstep(.006,.024,crossDist);
          diffuseColor.rgb=mix(diffuseColor.rgb,concrete,scuffed*seam);
          diffuseColor.rgb*=.77+.47*clamp(fines,.06,.69)-.07*tyre
             -.26*smoothstep(2.3,2.8,crossDist);
          roughnessFactor=clamp(roughnessFactor-.16*tyre+.035*chip,.59,1.);
        }`);
    };
    mat.customProgramCacheKey=()=>baseKey+'-hupan-drive';
  }
  return mat;
}

const start=9,endOf=road=>Math.floor((road.L[1]-4)/3)*3;
export const onHupanPaving=(road,d)=>road.n==='豪景西路'&&d>=start&&d<=endOf(road);

export function hupanRoad({buf,mats,rng,roads}){
  const road=roads.find(r=>r.n==='豪景西路');
  if(!road)return;
  // Keep clear of 环湖南路 and the turn towards 学院路. The road ribbon
  // is sampled every three metres. End at complete rows of vertices.
  const [[X,Z],[x1,z1]]=road.p,len=road.L[1],tx=(x1-X)/len,tz=(z1-Z)/len;
  const end=endOf(road);
  if(end-start<road.w)return;
  const repeats=Math.round((end-start)/road.w);
  // Move complete lane triangles to the patterned surface, preserving
  // their exact grade and the shared endpoints at the two junctions.
  const lane=buf('lane',X,Z),{P,I,nv,ni}=lane;
  const ids=new Int32Array(nv).fill(-1);
  let batch;
  for(let i=0;i<nv;i++){
    const x=P[3*i]-X,z=P[3*i+2]-Z;
    const d=x*tx+z*tz,u=z*tx-x*tz;
    if(d>=start-.001&&d<=end+.001&&Math.abs(u)<=road.w/2+.001)ids[i]=-2;
  }
  // Parking pads also use the lane buffer. Discard isolated corners
  // of those pads by copying only vertices of complete triangles.
  function copy(i){
    if(ids[i]>=0)return ids[i];
    const x=P[3*i]-X,z=P[3*i+2]-Z;
    const d=x*tx+z*tz,u=z*tx-x*tz;
    return ids[i]=batch.v(P[3*i],P[3*i+1],P[3*i+2],0,1,0,
      .5+u/road.w,(d-start)*repeats/(end-start),1,1,1);
  }
  // Leave shared vertices in place. Compact runs of retained indices
  // without changing the order of neighbouring streets or parked bays.
  let from=0,to=0;
  for(let i=0;i<ni;i+=3){
    const a=I[i],b=I[i+1],c=I[i+2];
    if(ids[a]===-1||ids[b]===-1||ids[c]===-1)continue;
    batch??=buf('hupanRoad',X,Z);
    batch.tri(copy(a),copy(b),copy(c));
    if(i>from){
      if(to!==from)I.copyWithin(to,from,i);
      to+=i-from;
    }
    from=i+3;
  }
  if(batch){
    I.copyWithin(to,from,ni);
    lane.ni=to+ni-from;
    mats.hupanRoad=paving(rng,mats.lane);
  }
}
