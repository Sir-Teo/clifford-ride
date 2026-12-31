// A shallow ornamental pool has individual tan cobbles close to the edge
// and a reflected seven-storey frontage at a grazing angle. All effects
// follow the ride clock, including reduced motion.
import {DoubleSide,MeshStandardMaterial,Vector2} from './lib/three.module.min.js';
import {waterTime} from './club-water.js';

export function yueSurfaces({mats,night,waterMat},island){
  const water={normalMap:waterMat?.normalMap??null,normalScale:new Vector2(.103,.103),
    roughness:.166,metalness:.17,vertexColors:true,side:DoubleSide};
  const pond=mats.yueShallows=new MeshStandardMaterial(water);
  pond.onBeforeCompile=s=>{
    s.uniforms.pondSeconds=waterTime;
    s.vertexShader='varying vec3 pondAt;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npondAt=position;');
    s.fragmentShader=`
      varying vec3 pondAt;
      uniform float pondSeconds;
      vec2 gravel(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1183,.1379,.1031));
        q+=dot(q,q.zyx+25.81);
        return fract((q.xx+q.yz)*q.zy);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 st=pondAt.xz+vec2(926.,-674.);
      float wave=.023*sin(st.x*7.+st.y*4.+pondSeconds*.87)+
                 .036*sin(st.y*5.3-st.x*1.87+pondSeconds*1.23);
      vec2 p=st*vec2(11.,14.)+vec2(1.,-.4)*wave;
      float clarity=1.-smoothstep(.62,1.62,length(fwidth(p)));
      vec2 d=vec2(1.6),cobble=vec2(.5);
      if(clarity>.001){
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          vec2 cell=floor(p)+vec2(float(i),float(j));
          vec2 seed=gravel(cell);
          vec2 delta=p-(cell+.12+.76*seed);
          if(dot(delta,delta)<dot(d,d)){d=delta;cobble=seed;}
        }
      }
      float r=length(d);
      vec3 colour=mix(vec3(.53,.44,.21),vec3(1.46,1.32,.95),cobble.x);
      colour*=mix(.51,1.26,1.-smoothstep(.02,.56,r))*(1.+.38*d.y);
      diffuseColor.rgb*=mix(vec3(.88,.82,.69),colour,clarity);
      // Intersect the reflected eye ray with the principal apartment
      // face 19 m north of the pond. No extra reflection render pass.
      vec3 eye=normalize(cameraPosition-pondAt);
      float reach=(st.y+19.)/max(eye.z,.01);
      float h=pondAt.y+reach*(eye.y+wave*.41)-35.;
      float x=st.x-reach*(eye.x+wave*.72)-1.61;
      float frame=1.-smoothstep(13.,14.6,abs(x));
      frame*=1.-smoothstep(19.,21.,h);
      vec2 pane=fract(vec2(x/3.42,h/2.96));
      float opening=smoothstep(.095,.16,pane.x)*(1.-smoothstep(.76,.84,pane.x))*
        smoothstep(.16,.22,pane.y)*(1.-smoothstep(.69,.76,pane.y));
      float face=.34-.251*opening-.13*step(.91,pane.y);
      vec3 image=mix(vec3(.051,.077,.026),vec3(face,face*1.03,face*.97),frame);
      float glaze=(1.-smoothstep(.08,.48,eye.y))*.49;
      diffuseColor.rgb=mix(diffuseColor.rgb,image,glaze);
    `);
  };
  pond.customProgramCacheKey=()=>'yue-water-shallows';

  // The individual parabolic streams feed a ring of spreading wavelets.
  const pool=mats.yueBasin=new MeshStandardMaterial({...water,roughness:.133,
    emissive:0x3c9f9d,emissiveIntensity:0});
  const jet=mats.yueJet=new MeshStandardMaterial({roughness:.18,vertexColors:true,
    emissive:0x8bd8e2,emissiveIntensity:0});
  night.push([pool,.28],[jet,.53]);
  pool.onBeforeCompile=s=>{
    s.uniforms.jetSeconds=waterTime;
    s.uniforms.pondOrigin={value:new Vector2(island.x,island.z)};
    s.vertexShader='varying vec2 jetAt;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\njetAt=position.xz;');
    s.fragmentShader='varying vec2 jetAt; uniform float jetSeconds; uniform vec2 pondOrigin;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=jetAt-pondOrigin;
        float angle=atan(p.y,p.x);
        float a=fract(angle*1.909859+.5)-.5;
        float d=length(vec2(a*1.426,length(p)-2.755));
        float sprayFade=1.-smoothstep(.017,.15,length(fwidth(p)));
        float wave=cos(d*48.-jetSeconds*7.3);
        float mist=max(0.,1.-d*4.4);
        diffuseColor.rgb*=.89+.18*wave*sprayFade*max(0.,1.-d);
        diffuseColor.rgb+=mist*(.23+.11*wave);
        diffuseColor.rgb*=1.-smoothstep(3.04,3.53,length(p))*.51;
      `);
  };
  pool.customProgramCacheKey=()=>'yue-water-basin';
  jet.onBeforeCompile=s=>{
    s.uniforms.jetSeconds=waterTime;
    s.vertexShader='varying float vJet;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvJet=uv.x;');
    s.fragmentShader='varying float vJet; uniform float jetSeconds;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float splash=sin(vJet*78.-jetSeconds*21.)*cos(vJet*114.-jetSeconds*29.);
        diffuseColor.rgb*=.72+.41*splash;
        if(vJet>1.37 && splash<-.50)discard;
      `);
  };
  jet.customProgramCacheKey=()=>'yue-water-jet';
}
