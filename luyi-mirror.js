// The convex traffic mirror at the east end of the shuttered houses.
// A small panorama of this junction is baked with tools/garden-reflections.cjs.
// Only the static scenery is baked. The sky remains part of the live probe.
import {MeshStandardMaterial,RepeatWrapping,Vector3} from './lib/three.module.min.js';

let corner;
export function setLuyiReflection(image){corner=image}

export function luyiMirror({ground,buf,box,lin,tx,mats,roomLight}){
  const x=108.6,z=96.5,y=ground(x,z),radius=.76;
  const orange='#ca4b2d',green='#32613a';
  const centre=new Vector3(x,y+2.38,z);
  const axis=new Vector3(.58,-.096,-.809).normalize();
  const right=new Vector3(-axis.z,0,axis.x).normalize();
  const up=right.clone().cross(axis);
  const map=corner?tx(corner):null;
  const mirror=new MeshStandardMaterial({color:0xe5e7e7,metalness:.95,roughness:.087});
  mats.luyiMirror=mirror;
  if(map){
    map.wrapS=RepeatWrapping;
    mirror.onBeforeCompile=shader=>{
      shader.uniforms.luyiView={value:map};
      shader.uniforms.luyiDay=roomLight;
      shader.fragmentShader='uniform sampler2D luyiView;\nuniform float luyiDay;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec2 st=vec2(atan(ray.z,ray.x)*.15915494+.5,asin(clamp(ray.y,-1.,1.))*.31830989+.5);
          vec4 street=texture2D(luyiView,st);
          outgoingLight=mix(outgoingLight,street.rgb*(.022+3.8*luyiDay),street.a*.97);
          #include <opaque_fragment>
        `);
    };
  }
  // A spherical segment rather than a flat disc so the view wraps
  // around the corner as the bike passes the sign.
  const glass=buf('luyiMirror',x,z),N=48,depth=.386;
  const radial=(r,a)=>right.clone().multiplyScalar(r*Math.cos(a)).addScaledVector(up,r*Math.sin(a));
  const point=(r,a,d)=>radial(r,a).addScaledVector(axis,d).add(centre).toArray();
  const start=glass.nv;
  for(let j=0;j<=6;j++){
    const r=depth*j/6,h=Math.sqrt(radius*radius-r*r);
    for(let i=0;i<N;i++){
      const a=i*2*Math.PI/N,n=radial(r,a).addScaledVector(axis,h).normalize();
      glass.v(...point(r,a,h-radius+.107),...n.toArray(),0,0,1,1,1);
      if(!j)continue;
      const k=start+j*N+i,l=start+j*N+(i+1)%N;
      glass.tri(k-N,l,k);
      if(j>1)glass.tri(k-N,l-N,l);
    }
  }
  const frame=buf('metal',x,z);
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(let i=0;i<N;i++){
    const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,mid=(a+b)*.5;
    function ring(r,s,d,e,color,end=e){
      const normal=radial(d-e,mid).addScaledVector(axis,s-r).normalize();
      frame.quad(point(r,a,d),point(r,b,d),point(s,b,end),point(s,a,e),normal.toArray(),uv,lin(color));
    }
    ring(.378,.403,.014,.012,orange);
    ring(.403,.403,.012,-.051,orange);
    ring(.403,.08,-.051,-.131,'#934535');
    if(i>=2&&i<=21){
      const hood=k=>.014+.137*Math.sin((k-2)*Math.PI/20);
      ring(.403,.405,0,hood(i),orange,hood(i+1));
    }
  }
  const X=x-axis.x*.178,Z=z-axis.z*.178;
  box('metal',X,y-.12,Z,.083,2.65,.083,green);
  for(const h of [2.26,2.43])box('metal',X,y+h,Z,.11,.034,.11,'#a9aaa4');
  box('metal',X,y+2.292,Z,.21,.142,.211,green);
}
