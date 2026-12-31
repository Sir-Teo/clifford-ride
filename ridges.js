// The playable map ends a few kilometres before the hills south-west of
// 学院路. Use the same projected coordinates for this distant relief so
// ridges move past one another as the eye moves across the map.
import * as T from './lib/three.module.min.js';
import {staticRange} from './static-range.js';
import {dropUploadedArray} from './static-storage.js';
import {ridgeRows,ridgeStep} from './data/ridges.js';
import {coverCodes,coverBase64} from './data/landcover.js';

export function ridgeGeometry(){
  // Keep a skirt one sample wide around each patch. Fill all four
  // incident cells, even where a row starts later than its neighbour.
  const elevations=new Map(), cells=new Set(), vertices=new Map();
  const positions=[],indices=[],stride=1024;
  for(const [j,i,...samples] of ridgeRows){
    let key=(j+512)*stride+i+512;
    for(const h of samples){
      elevations.set(key,h);
      cells.add(key);cells.add(key-1);cells.add(key-stride);cells.add(key-stride-1);
      key++;
    }
  }
  function vertex(k){
    if(vertices.has(k))return vertices.get(k);
    const i=positions.length/3;
    positions.push((k%stride-512)*ridgeStep,elevations.get(k)??9,
      (Math.floor(k/stride)-512)*ridgeStep);
    vertices.set(k,i);
    return i;
  }
  for(const key of cells){
    const a=vertex(key),b=vertex(key+1),c=vertex(key+stride),d=vertex(key+stride+1);
    // Split along the more nearly level diagonal to preserve the ridgeline.
    if(Math.abs(positions[3*a+1]-positions[3*d+1])<Math.abs(positions[3*b+1]-positions[3*c+1]))
      indices.push(a,c,d,a,d,b);
    else indices.push(a,c,b,b,c,d);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

// ESA WorldCover 2021 at 40 m per cell. These are colour multipliers
// for the valley in humid air, not photographs or local building heights.
export function landCoverTexture(){
  const colours={
    0:[100,109,115], 10:[38,58,51], 20:[61,76,58], 30:[86,94,66],
    40:[93,94,75], 50:[143,130,125], 60:[125,117,101], 70:[199,203,211],
    80:[64,94,114], 90:[62,81,72], 95:[43,69,67], 100:[81,93,73]
  };
  const palette=coverCodes.map(code=>[...colours[code],255]);
  const bytes=atob(coverBase64),data=new Uint8Array(512*512*4);
  for(let i=0;i<bytes.length;i++){
    const b=bytes.charCodeAt(i);
    data.set(palette[b>>4],8*i);
    data.set(palette[b&15],8*i+4);
  }
  const texture=new T.DataTexture(data,512,512);
  texture.generateMipmaps=true;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.anisotropy=8;
  texture.needsUpdate=true;
  return texture;
}

// Project each ray onto the plain at 8 m in the same X/Z coordinates
// as the playable map. The far sky, ground and ridge skirts all see
// the same swatch of land at a given angle, including at the far clip.
export const lowlandHaze=`
  uniform sampler2D land;
  vec3 lowlandHaze(vec3 base,vec3 ray,float height,float rain){
    if(ray.y>.04||ray.y<-.25||height<12.||height>=380.)return base;
    float down=-ray.y/max(12.,height-8.);
    float wave=sin(dot(ray.xz,vec2(19.,31.)))+.52*sin(dot(ray.xz,vec2(48.,-37.)));
    float weight=smoothstep(-.000070+.000040*wave,.000157,down)
        *(1.-smoothstep(.000295,.000453,down));
    weight*=smoothstep(12.,42.,height)*(1.-smoothstep(140.,380.,height));
    vec2 metres=cameraPosition.xz+ray.xz/max(down,.00009);
    vec2 uv=.5+metres/20480.;
    float mask=1.-smoothstep(9400.,10240.,max(abs(metres.x),abs(metres.y)));
    vec3 cover=texture2D(land,uv).rgb;
    // A grazing ray crosses kilometres of haze before it reaches the
    // valley. Keep distant lowland colour near the air colour and let
    // forest and water darken separately as the distance falls.
    float nearPlain=smoothstep(.000095,.000295,down);
    vec3 mist=mix(vec3(.50,.54,.59),cover,mask*nearPlain*.78);
    return mix(base,base*mist,weight*(1.-rain));
  }`;

// The base plane is exposed beyond the DEM. Ordinary scene fog flattens
// it to the sky colour and cuts a bright line through the foot of each
// ridge. Evaluate the same ray as the sky and slopes on that last surface.
export function lowlandPlane(scene,sky){
  const mesh=new T.Mesh(new T.PlaneGeometry(40000,40000).rotateX(-Math.PI/2),
    new T.ShaderMaterial({
      uniforms:{land:sky.land,haze:{value:scene.fog.color},rain:sky.rain},
      vertexShader:`
        varying vec3 ray;
        void main(){
          vec4 at=modelMatrix*vec4(position,1.);
          ray=at.xyz-cameraPosition;
          gl_Position=projectionMatrix*viewMatrix*at;
        }`,
      fragmentShader:`
        varying vec3 ray;
        uniform vec3 haze;
        uniform float rain;
        ${lowlandHaze}
        void main(){
          gl_FragColor=vec4(lowlandHaze(haze,normalize(ray),cameraPosition.y,rain),1.);
        }`
    }));
  mesh.name='Outer plain';
  mesh.position.y=-3.5;
  mesh.updateMatrix();
  mesh.matrixAutoUpdate=false;
  scene.add(mesh);
  return mesh;
}

export function distantRidges(scene,sky){
  // Normal scene fog conceals the limits of the street grid. These slopes
  // need a separate falloff to show the 7 km skyline in clear weather.
  const material=new T.ShaderMaterial({
    uniforms:{land:sky.land,haze:{value:scene.fog.color},lightDir:sky.sd,rain:sky.rain,night:sky.star},
    vertexShader:`
      varying vec3 at;
      varying vec3 slope;
      void main(){
        at=position;
        slope=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 at;
      varying vec3 slope;
      uniform vec3 haze, lightDir;
      uniform float rain, night;
      ${lowlandHaze}
      void main(){
        vec3 eye=at-cameraPosition;
        float km=length(eye.xz)*.001;
        // Mist in valleys and at the map edge. Fade before the far
        // clipping plane, and into the existing fog on the high overview.
        // At street level keep the haze continuous along a sightline.
        // A low, close saddle can mask the foot of a much higher hill.
        // Sample both at the same reference distance above the skirt.
        float rise=at.y-9.;
        float valley=mix(rise*1.96/max(.22,km),rise,smoothstep(11.,42.,cameraPosition.y));
        float visibility=smoothstep(0.,43.,valley)*smoothstep(.12,.52,km)
            *(1.-smoothstep(7.95,8.92,km))*(1.-smoothstep(140.,380.,cameraPosition.y));
        float sun=max(0.,dot(normalize(slope),lightDir));
        vec3 forest=vec3(.027,.046,.042)+vec3(.04,.055,.034)*sun;
        vec3 blue=vec3(.050,.081,.113)+vec3(.031,.038,.042)*sun;
        vec3 side=mix(forest,blue,smoothstep(1.8,7.,km));
        // Where a ridge is not forested the 40 m cover sample
        // brightens its developed sides and open patches.
        vec3 surface=texture2D(land,.5+at.xz/20480.).rgb;
        side*=.68+1.04*surface;
        side*=1.-.96*night;
        float transmission=exp(-km*(.041+.39*rain+.076*night));
        vec3 air=lowlandHaze(haze,normalize(eye),cameraPosition.y,rain);
        gl_FragColor=vec4(mix(air,side,transmission*visibility),1.);
      }`
  });
  const mesh=new T.Mesh(ridgeGeometry(),material);
  mesh.name='Distant hills';
  mesh.renderOrder=999;
  mesh.geometry.computeBoundingBox();
  mesh.geometry.computeBoundingSphere();
  mesh.matrixAutoUpdate=false;
  staticRange(mesh);
  for(const a of Object.values(mesh.geometry.attributes))a.onUpload(dropUploadedArray);
  if(mesh.geometry.index)mesh.geometry.index.onUpload(dropUploadedArray);
  scene.add(mesh);
  return mesh;
}
