import {AdditiveBlending,MeshStandardMaterial,ShaderMaterial} from './lib/three.module.min.js';

// The crossbar follows its fence. Side banks face both playing areas
// when they share a perimeter. Pitch is measured from straight down.
export const courtBanks=[
  [671,-421,1,0],[671,-399,1,0],[703,-421,-1,0,true],[703,-400,-1,0,true],
  [735.6,-421,-1,0],[735.6,-400,-1,0,true],[751.7,-414,-1,0],[751.7,-398,-1,0],
  [719,-427,0,1],[719,-391.4,0,-1],[687,-391.4,0,-1]
];

function scatter(){
  // Each quad collapses to its own lamp centre in the shadow pass.
  // Expand it in camera space for a soft halo only on its lit side.
  const glow=new ShaderMaterial({
    transparent:true,blending:AdditiveBlending,depthWrite:false,
    uniforms:{strength:{value:0}},
    vertexShader:`
      varying vec2 spot;
      varying float facing;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        facing=smoothstep(-.2,.58,dot(normalMatrix*normal,normalize(-p.xyz)));
        spot=uv*2.-1.;
        p.xy+=1.65*spot;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 spot;
      varying float facing;
      uniform float strength;
      void main(){
        float t=dot(spot,spot);
        float a=.34*exp(-36.*t)+.14*exp(-6.*t);
        gl_FragColor=vec4(1.,.94,.84,a*strength*facing);
      }`
  });
  Object.defineProperty(glow,'emissiveIntensity',{
    get(){return this.uniforms.strength.value},
    set(v){this.uniforms.strength.value=v}
  });
  return glow;
}

export function lightBanks({box,ground,mats,night,buf}){
  const lamp=mats.cultureFlood=new MeshStandardMaterial({color:0xf6f6ea,
    emissive:0xfff8ef,emissiveIntensity:0,roughness:.4});
  const halo=mats.cultureScatter=scatter();
  night?.push([lamp,4.1],[halo,1]);
  for(const [x,z,dx,dz,shared] of courtBanks){
    const y=ground(x,z)+.104,yaw=Math.atan2(-dx,-dz);
    box('metal',x,y,z,.162,8.24,.162,'#305346');
    box('metal',x,y+7.89,z,2.33,.117,.12,'#4b5b59',yaw);
    box('metal',x,y+.11,z,.317,1.48,.311,'#314f51');
    for(const side of shared?[1,-1]:[1]){
      const angle=yaw+(side<0?Math.PI:0);
      for(let j=-1;j<=1;j++){
        const pitch=.84-Math.abs(j)*.12,pan=angle-j*.37;
        const X=x-j*dz*.75+dx*side*.28,Z=z+j*dx*.75+dz*side*.28;
        box('metal',X,y+7.955,Z,.55,.128,.465,'#354244',pan,pitch);
        box('metal',X,y+7.915,Z,.083,.09,.64,'#889184',angle);
        const u=X-.098*Math.sin(pan),v=Z-.098*Math.cos(pan);
        box('cultureFlood',u,y+7.887,v,.5,.032,.397,'#fff8df',pan,pitch);
        const p=[u,y+7.81,v],n=[-Math.sin(pitch)*Math.sin(pan),-Math.cos(pitch),-Math.sin(pitch)*Math.cos(pan)];
        buf('cultureScatter',u,v).quad(p,p,p,p,n,[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
      }
    }
  }
}
