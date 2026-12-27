// The two GHSL height fields describe averages in hundred-metre cells.
// Use the ratio of gross to net height to estimate the built fraction. The boxes
// are distant silhouettes and do not enter the street or building index.
import * as T from './lib/three.module.min.js';
import {lowlandHaze} from './ridges.js';
import {outerHeights} from './data/outer-heights.js';

export function outerCells(){
  const pairs=atob(outerHeights),cells=[];
  for(let i=0;i<40000;i++){
    const x=(i%200)*100-9950,z=Math.floor(i/200)*100-9950;
    if(Math.abs(x)<2400&&z>=-1950&&z<=1950)continue;
    if(x*x+z*z>9800*9800)continue;
    const gross=pairs.charCodeAt(i*2)*.25,h=pairs.charCodeAt(i*2+1)*.5;
    if(h<2||gross===0)continue;
    cells.push(x,z,h,Math.min(1,gross/h));
  }
  return new Float32Array(cells);
}

export function outerDistricts(scene,sky){
  const cells=outerCells(),unit=new T.BoxGeometry(1,1,1);
  // Tile the silhouettes so a street view only submits the visible side
  // of the valley. The shader displaces a shared cube into each 100 m cell.
  const regions=new Map(),corner=new T.Vector3();
  for(let i=0;i<cells.length;i+=4){
    const x=cells[i],z=cells[i+1],h=cells[i+2];
    const key=Math.floor(x/2500)*16+Math.floor(z/2500);
    if(!regions.has(key))regions.set(key,{data:[],bounds:new T.Box3()});
    const {data,bounds}=regions.get(key);
    data.push(x,z,h,cells[i+3]);
    bounds.expandByPoint(corner.set(x-50,-3.6,z-50));
    bounds.expandByPoint(corner.set(x+50,h+7,z+50));
  }
  // There is never a view from beneath the ground.
  const indices=Array.from(unit.index.array);
  indices.splice(18,6);
  unit.setIndex(indices);
  const material=new T.ShaderMaterial({
    uniforms:{land:sky.land,haze:{value:scene.fog.color},lightDir:sky.sd,rain:sky.rain,night:sky.star},
    vertexShader:`
      attribute vec4 cell;
      varying vec3 wall;
      varying vec3 at;
      uniform vec3 lightDir;
      void main(){
        // Use the same footprint area for wide and narrow cells. Keep
        // every side inside its own square even when coverage is high.
        vec2 seed=fract(cell.xy*vec2(.00073,.00039)+cell.yx*vec2(.00017,-.00053));
        vec2 extent;
        extent.x=clamp(mix(.76,1.32,seed.x)*sqrt(cell.w),cell.w,1.);
        extent.y=cell.w/extent.x;
        vec2 footprint=cell.xy+100.*(position.xz*extent+(seed-.5)*(.9-.9*extent));
        // Sink fully fogged geometry under the plane before culling
        // so it cannot cut through the skyline as the camera descends.
        float edge=smoothstep(22.,31.,cameraPosition.y)
            *smoothstep(850.,1750.,length(cell.xy-cameraPosition.xz));
        at=vec3(footprint.x,mix(-3.6,cell.z+7.,(position.y+.5)*edge),footprint.y);
        vec3 concrete=mix(vec3(.225,.189,.157),vec3(.145,.165,.192),seed.y);
        float sun=max(0.,dot(normal,lightDir));
        wall=concrete*(.43+sun*.84+.3*normal.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
      }`,
    fragmentShader:`
      varying vec3 wall;
      varying vec3 at;
      uniform vec3 haze;
      uniform float rain,night;
      ${lowlandHaze}
      void main(){
        float km=length(at.xz-cameraPosition.xz)*.001;
        float vis=smoothstep(.65,1.9,km)*(1.-smoothstep(7.25,8.9,km));
        vis*=smoothstep(22.,46.,cameraPosition.y)*(1.-smoothstep(140.,380.,cameraPosition.y));
        vis*=exp(-km*(.061+.5*rain+.14*night));
        // A few broad bands of windows remain visible on the nearest
        // blocks. Attenuate them before a floor is two pixels high.
        float floors=at.y/3.6;
        float shade=.14*cos(6.283185*floors)*(1.-smoothstep(.25,.5,fwidth(floors)));
        vec3 colour=mix(haze,wall*(1.-.95*night)*(1.+shade),vis);
        vec3 air=lowlandHaze(haze,normalize(at-cameraPosition),cameraPosition.y,rain);
        gl_FragColor=vec4(mix(air,colour,smoothstep(-2.,10.,at.y)),1.);
      }`
  });
  const group=new T.Group();
  for(const {data,bounds} of regions.values()){
    const geometry=new T.InstancedBufferGeometry();
    geometry.setAttribute('position',unit.attributes.position);
    geometry.setAttribute('normal',unit.attributes.normal);
    geometry.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(data),4));
    geometry.setIndex(unit.index);
    geometry.instanceCount=data.length/4;
    // Include rounding at the exact corners of the shader-displaced cube.
    geometry.boundingBox=bounds.expandByScalar(.01);
    geometry.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
    const mesh=new T.Mesh(geometry,material);
    mesh.name='Beyond the street map';
    mesh.matrixAutoUpdate=false;
    group.add(mesh);
  }
  scene.add(group);
  return group;
}
