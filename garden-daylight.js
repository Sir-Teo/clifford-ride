import * as T from './lib/three.module.min.js';

// Estimate the daylight independently for the street and each landing.
// Azimuths are clockwise from north. The patch behind the spare tyre,
// the edges of the balcony slabs and the school fence constrain the sun.
export const gardenDaylight={
  '#no2':{az:115,el:19,sun:'#ffdf97',direct:8.1,ambient:2.46,exposure:1.08,saturation:.83,lift:[.025,.027,.034]},
  '#garden':{az:222,el:17,sun:'#ffc359',direct:9.1,ambient:2.06,exposure:.963,saturation:.87,lift:[.008,.008,.009]},
  '#pan18':{az:140.5,el:30.8,sun:'#ffce74',direct:10.8,ambient:2.33,exposure:1.02,saturation:.87,lift:[.016,.014,.013]},
  '#portico':{az:106,el:25,sun:'#ffd48e',direct:7.4,ambient:1.54,exposure:.95,saturation:.84,lift:[.01,.008,.013]},
  '#terrace':{az:141,el:28,sun:'#ffce7b',direct:10,ambient:3.4,exposure:1.17,saturation:.83,lift:[.027,.035,.031]}
};

// Low sun projects the photographer onto the concrete at the end of the
// pan. One stationary caster at the last footfall lets the same light
// cast over the kerb and the bodywork. No screen-space silhouette.
export function phoneShadow(ground){
  const parts=[
    [0,1.18,0,.236,.445,.15], [0,1.4,0,.264,.131,.16],
    [0,1.54,0,.085,.146,.086], [0,1.66,-.04,.101,.148,.117],
    [.047,1.74,-.33,.048,.102,.018]
  ];
  for(const side of [-1,1]){
    parts.push([.11*side,.55,0,.1,.56,.117],
      [.219*side,1.32,-.06,.071,.212,.089,.5],
      [.15*side,1.45,-.236,.068,.229,.064,-.64,side*.35],
      [.09*side,1.61,-.317,.061,.085,.062]);
  }
  const caster=new T.InstancedMesh(new T.SphereGeometry(1,10,8),
    new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),parts.length);
  const part=new T.Object3D();
  for(const [i,[x,y,z,w,h,d,pitch=0,tilt=0]] of parts.entries()){
    part.position.set(x,y,z);
    part.rotation.set(pitch,0,tilt);
    part.scale.set(w,h,d);
    part.updateMatrix();
    caster.setMatrixAt(i,part.matrix);
  }
  caster.position.set(218.16,ground(218.16,-519.08)+.117,-519.08);
  caster.rotation.y=.58;
  caster.name='18th Street photographer';
  caster.castShadow=true;
  return caster;
}
