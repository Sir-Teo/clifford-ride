// The tree beside the louvres in Photo 2 has a long unbranched lower
// trunk. Its lower limbs curve out above the verge and over the camera.
import * as T from './lib/three.module.min.js';

export const nearTree=[5.08,5.32];
const rings=[
  [-.18,0,.018,.263],[.14,0,.016,.232],[.38,-.024,0,.195],[.88,-.048,-.057,.166],
  [1.48,-.045,-.105,.163],[1.77,-.037,-.156,.163],[2.37,.063,-.311,.211],
  [2.65,.147,-.283,.209],[3.03,.18,-.137,.116],[3.46,.18,-.086,.066]
];

function crownMap(rng){
  const r=rng(64253),n=256,data=new Uint8Array(n*n*4);
  // Each quarter of the sheet carries a spray of glossy, drooping
  // leaves. Draw the midrib and secondary veins in the leaf's own frame.
  for(let i=0;i<data.length;i+=4)data.set([91,119,63,0],i);
  for(let tile=0;tile<4;tile++){
    const ox=tile%2*128,oy=(tile>>1)*128;
    for(let j=0;j<33;j++){
      const u=(r()-.5)*78,l=17+r()*28;
      const a=u*.018+(r()-.5)*1.3,s=Math.sin(a),c=Math.cos(a);
      const x=64+u*.68,y=73+40*r()-Math.abs(u)*.37;
      const w=4+r()*5,bend=10*r()-5,tone=(.48+.54*r())*(.58+j*.019);
      for(let h=1;h<127;h++)for(let k=1;k<127;k++){
        const t=((y-h)*c+(k-x)*s)/l;
        if(t<0||t>1)continue;
        const d=((k-x)*c-(y-h)*s-bend*t*t)/w;
        if(Math.abs(d)>Math.sin(Math.PI*t)**.72*(1.2-t*.4))continue;
        const veins=Math.sin(58*t-9*Math.abs(d));
        const light=tone*(.83+t*.21+.077*veins+.11*d+.37*Math.exp(-Math.abs(d)*19));
        data.set([Math.min(255,130*light),Math.min(255,157*light),105*light,255],4*((oy+h)*n+ox+k));
      }
    }
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.38,roughness:.79});
}

function barkMap(rng){
  const r=rng(14159),w=128,h=256,a=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const theta=(i+.9*Math.sin(j*.136+i*.38)+1.62*Math.sin(j*.053))*Math.PI/64;
    const grain=Math.sin(13*theta+.22*j)+.55*Math.sin(49*theta+.18*j)+Math.cos(5*theta+.035*j);
    const l=84+12*grain+r()*32;
    a.set([l,l*.87,l*.78,255],4*(j*w+i));
  }
  const map=new T.DataTexture(a,w,h);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.92});
}

export function walkTree({buf,mats,rng},pos){
  const [d,u]=nearTree,[x,y,z]=pos(d,u,0),r=rng(8501);
  if(!mats.walkLeaves)return;
  mats.walkBark=barkMap(rng);
  mats.walkCrown=crownMap(rng);
  const bark=buf('walkBark',x,z),leaves=buf('walkCrown',x,z);
  for(const [i,[h,a,b,radius]] of rings.entries()){
    for(let j=0;j<=16;j++){
      const t=j*Math.PI/8,rad=radius*(1+.075*Math.sin(5*t)+.04*Math.cos(7*t+h));
      const c=Math.cos(t),s=Math.sin(t),k=bark.nv,light=.91+.23*c+.12*Math.sin(5*t+i*.19)-.29*Math.max(0,Math.min(1,h-.82));
      bark.v(x+a+rad*c,y+h,z+b+rad*s,c,0,s,j/16,h*.56,.305*light,.268*light,.228*light);
      if(i&&j)bark.tri(k-18,k-17,k,k,k-1,k-18);
    }
  }
  function spray(d,u,h,w,H,tilt,light,flip){
    const [x,y,z]=pos(d,u,h),c=Math.cos(tilt),s=Math.sin(tilt);
    const l=.004+(r()<.5?.5:0),v=.004+(r()<.5?.5:0);
    const point=(a,b)=>[x+w*(a*s+.24*b*c),y+H*b,z+w*(a*c-.24*b*s)];
    leaves.quad(point(-.5,0),point(.5,0),point(.5,1),point(-.5,1),
      [-c*.92,.392,s*.92],[[l,v],[l+.492,v],[l+.492,v+.492],[l,v+.492]],
      [1.02*light,light,(flip?.91:1.19)*light],undefined,[1,.89,.64,.71]);
  }
  // Several individual sagging clusters retain the irregular clear sky
  // between the two sides of the lane. No branch descends to rider height.
  const clusters=[
    [4.91,5.34,1.999,.89,.62,108,.115],[4.91,4.75,2.38,.74,.64,73,.256],
    [4.61,4.42,3.01,.83,.77,59,.23],[4.16,3.4,4.04,.77,.77,53,.196],
    [6.33,3.82,3.46,.82,.89,49,.21],[8.76,3.4,3.37,1.21,1.34,144,.38],
    [13.8,4.82,2.73,1.81,1.64,42,.33],[17.62,4.65,2.75,1.45,1.83,35,.32],
    [14.9,-3.34,3.68,1.44,1.35,36,.39],[17.1,-3.09,5.33,1.52,1.07,39,.47],
    [4.52,5.01,3.06,.968,1.66,109,.108],[6.5,4.08,4.06,1.02,1.19,52,.163],
    [8.62,3.16,3.65,.86,1.42,77,.425]
  ];
  for(const [D,U,H,R,S,n,tone] of clusters){
    for(let j=0;j<n;j++){
      const rho=Math.sqrt(r()),phi=j*2.4,o=Math.cos(phi)*rho;
      const k=D>11?1.25:.748;
      spray(D+R*Math.sin(phi)*rho,U+R*o,H+S*(.77*r()+o*o*.43),
        k*(.448+.54*r()),k*(.55+.61*r()),(r()-.5)*2.45,tone*(.64+.9*r()),j%3===0);
    }
  }
}
