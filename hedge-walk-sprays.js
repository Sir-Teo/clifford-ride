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
    for(let i=0;i<73;i++){
      const x=col+46+random()*36,v=(random()-.5)*102,r=1.13+random()*.87;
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
          4.3*Math.sin(v*Math.PI)**.72,l*(.65+.35*v));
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
    const d=1.63+6.96*random()**1.48,u=4.04+1.45*random()**1.18;
    const l=.58+.88*random();
    tuft(d,u,.076,.35+random()*.21,.18+random()*.175,0,[l*.59,l*.698,l*.401]);
  }
  for(let i=0;i<272;i++){
    const d=1.1+5.2*random()**2,l=.49+.71*random();
    tuft(d,2.58+.448*random(),.72,.17+.064*random(),.132,1,[l*.57,l*.62,l*.147]);
  }
  // The near fork disappears into a hanging mass of much darker leaves
  // above the shutter. Keep the lowest branch clear of the walkway.
  for(let i=0;i<245;i++){
    const d=3.82+2.39*random(),u=4.28+1.55*random(),l=.43+.91*random();
    tuft(d,u,2.15+.98*random()+.12*Math.abs(5-d),.61+.44*random(),
      .72+.58*random(),1,[l*.141,l*.234,l*.106]);
  }
}
