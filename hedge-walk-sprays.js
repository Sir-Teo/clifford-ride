import * as T from './lib/three.module.min.js';

// Two rows of narrow grass and oval leaves on one local cutout atlas.
// The pale centre of each blade turns towards its tip. Curved edges and
// clumps with different amounts of droop help break up the dark soil.
function sprays(random){
  const w=256,data=new Uint8Array(w*w*4);
  function dot(x,y,r,l){
    const a=Math.floor(x-r),b=Math.floor(y-r);
    for(let j=b;j<=y+r;j++)for(let i=a;i<=x+r;i++){
      if(i<0||i>=w||j<0||j>=w||(x-i)**2+(y-j)**2>r*r)continue;
      const k=4*(j*w+i),t=Math.min(255,l*(i<x?.85:1));
      data[k]=t;data[k+1]=t;data[k+2]=t;data[k+3]=255;
    }
  }
  for(const col of [0,128]){
    for(let i=0;i<108;i++){
      const x=col+46+random()*36,v=(random()-.5)*102,r=.71+random()*.54;
      const l=193+62*random(),height=49+69*random(),bend=random()*.72;
      for(let j=0;j<138;j++){
        const t=j/138;
        dot(x+v*t*(.4+.6*t),1+height*Math.sin(t*(1.26+bend*1.81)),
          r*(1-.95*t**5),l*(.67+.33*t));
      }
    }
    for(let i=0;i<44;i++){
      const t=random(),x=col+64+Math.sin(i*2.4)*30*(1-t*.48),y=137+78*t,
        a=Math.PI*.5+Math.cos(i*2.4)*1.72,h=13+22*random(),l=173+82*random();
      for(let j=0;j<42;j++){
        const v=j/42;
        dot(x+v*h*Math.cos(a),y+v*h*Math.sin(a)-6*v*v,
          2.8*Math.sin(v*Math.PI)**.72,l*(.65+.35*v));
      }
    }
  }
  // Bilinear filtering samples the transparent edges as well. Fill
  // their RGB channels to keep thin tips from acquiring a black outline.
  for(let i=0;i<data.length;i+=4)if(!data[i+3])data[i]=data[i+1]=data[i+2]=186;
  const map=new T.DataTexture(data,w,w);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.needsUpdate=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.34,roughness:.76});
}

export function hedgeSprays({mats,rng,buf},pos){
  if(!mats.walkLeaves)return;
  const random=rng(24579);
  mats.walkSedge=sprays(random);
  const group=buf('walkSedge',-69,-552);
  function tuft(d,u,h,w,H,k,color){
    const [x,y,z]=pos(d,u,h),a=random()*Math.PI,c=Math.cos(a),s=Math.sin(a);
    const l=random()<.5?.004:.504,b=k?.504:.005;
    const p=(v,t)=>[x+w*(v*c+t*s*.18),y+H*t,z+w*(v*s-t*c*.18)];
    group.quad(p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),[s*.64,.768,-c*.64],
      [[l,b],[l+.491,b],[l+.491,b+.49],[l,b+.49]],color,undefined,[.66,.66,1,1]);
  }
  for(let i=0;i<820;i++){
    const d=1.63+6.96*random()**1.48,u=4.067+1.41*random()**1.18;
    const l=.58+.88*random();
    tuft(d,u,.076,.326+random()*.19,.125+random()*.118,0,[l*.397,l*.504,l*.349]);
  }
  for(let i=0;i<272;i++){
    const d=1.1+5.2*random()**2,l=.49+.71*random();
    tuft(d,2.54+.395*random(),.687,.13+.042*random(),.089,1,[l*.64,l*.69,l*.143]);
  }
  // Pale cream edges on the rosettes around the tree collar.
  for(let i=0;i<170;i++){
    const d=3.03+2.26*random(),u=4.78+.66*random(),l=.64+1.2*random();
    tuft(d,u,.143,.333+.251*random(),.26+.225*random(),1,[l*.36,l*.45,l*.124]);
  }
}
