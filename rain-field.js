import * as T from './lib/three.module.min.js';
import {rng} from './world.js';

// World-space rain in a repeating 22 m box. Only its inner sphere is
// visible, so crossing a box boundary never teleports a visible drop.
const span=22,period=128;
export function rainField(scene,touch){
  const count=touch?2600:6200,random=rng(9107);
  const seed=new Float32Array(count*4);
  for(let i=0;i<seed.length;i++)seed[i]=random();
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    -.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0
  ],3));
  geometry.setIndex([0,1,2,0,2,3]);
  geometry.setAttribute('drop',new T.InstancedBufferAttribute(seed,4));
  geometry.instanceCount=count;
  const uniforms={
    offset:{value:new T.Vector3()},wind:{value:new T.Vector2()},
    phase:{value:0},altitude:{value:0},amount:{value:0},night:{value:0},pixel:{value:0}
  };
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      attribute vec4 drop;
      uniform vec3 offset;
      uniform vec2 wind;
      uniform float phase,altitude,amount,pixel;
      varying vec2 local;
      varying float opacity,above;
      void main(){
        // Integer falls per cycle give each size a constant speed through
        // the clock wrap. Large drops fall faster and catch more light.
        float falls=32.+floor(drop.w*17.);
        vec3 shift=vec3(0.,-fract(phase*falls),0.);
        vec3 delta=(fract(drop.xyz+offset+shift)-.5)*${span.toFixed(1)};
        mat3 view=mat3(viewMatrix);
        vec3 eye=view*delta;
        float depth=-eye.z;
        float fade=smoothstep(.85,2.6,depth)*(1.-smoothstep(6.,10.8,length(delta)));
        if(fade<=0.||delta.y+altitude<-.2){
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        vec3 velocity=vec3(wind.x,-falls*${span/period},wind.y);
        vec3 direction=view*velocity;
        vec3 side=cross(eye,direction);
        side*=inversesqrt(max(dot(side,side),.000001));
        float exposure=min(.012+.013*drop.w,.0042*depth);
        float width=(1.5+.7*drop.w)*pixel*depth;
        float t=position.y*exposure;
        eye+=direction*t+side*position.x*width;
        above=altitude+dot(view[1],eye);
        local=position.xy*2.;
        opacity=fade*amount*(.17+.25*drop.w);
        gl_Position=projectionMatrix*vec4(eye,1.);
      }
    `,
    fragmentShader:`
      uniform float night;
      varying vec2 local;
      varying float opacity,above;
      void main(){
        float edge=1.-abs(local.x);
        float tail=1.-smoothstep(.2,1.,abs(local.y));
        float alpha=opacity*edge*tail*smoothstep(0.,.07,above);
        gl_FragColor=vec4(mix(vec3(.53,.64,.73),vec3(.085,.125,.175),night),alpha);
        #include <colorspace_fragment>
      }
    `
  });
  const mesh=new T.Mesh(geometry,material),size=new T.Vector2();
  mesh.name='Rain';
  mesh.frustumCulled=false;
  mesh.visible=false;
  mesh.renderOrder=10;
  mesh.onBeforeRender=(renderer,_,camera)=>{
    uniforms.pixel.value=2/(renderer.getDrawingBufferSize(size).y*camera.projectionMatrix.elements[5]);
  };
  scene.add(mesh);

  let elapsed=0;
  function update(dt,camera,groundY,intensity,night){
    mesh.visible=intensity>0;
    if(!mesh.visible)return;
    elapsed=(elapsed+dt)%period;
    const phase=elapsed/period,w=2*Math.PI*phase;
    // Integrate the crosswind analytically. Its derivative controls the
    // direction of the streak so a gust never shifts the whole field.
    const dx=span*9*phase+.96*Math.sin(w*9)+.22*Math.sin(w*21);
    const dz=-span*4*phase+.75*Math.sin(w*13);
    const rate=2*Math.PI/period;
    uniforms.wind.value.set(span*9/period+rate*(8.64*Math.cos(w*9)+4.62*Math.cos(w*21)),
      -span*4/period+rate*9.75*Math.cos(w*13));
    const {x,y,z}=camera.position;
    uniforms.offset.value.set(.5+((dx-x)%span)/span,.5-(y%span)/span,.5+((dz-z)%span)/span);
    uniforms.phase.value=phase;
    uniforms.altitude.value=y-groundY;
    uniforms.amount.value=intensity;
    uniforms.night.value=night;
  }
  return {update};
}
