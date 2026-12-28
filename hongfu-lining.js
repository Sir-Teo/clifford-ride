// Construction details from April 2017, mural and kerb from December 2022.
// All strips tile every eight metres. The light pool is centred on
// the fixture at +4 m in that bay, including through the bend.
import {liningOffset,liningPoint as p,bayWidth} from './hongfu-bays.js';
import {MeshBasicMaterial,MeshStandardMaterial,RepeatWrapping,DoubleSide} from './lib/three.module.min.js';

const atlasHeight=832;
export const wallBand=[378,6],roofBand=[566,390],toeBand=[638,581],
  ledgeBand=[703,650],slotBand=[761,713];

// Paint the lower part of the existing wall band before adding enamel
// reflections and tile joints. Curved green hills continue across the
// tile boundary. The thin branch strokes stay pale like the 2022 trees.
function hills(g){
  function hill(y,shift,col){
    g.beginPath();g.moveTo(0,383);
    for(let x=0;x<=512;x+=4){
      const a=x*Math.PI/256;
      g.lineTo(x,y+5*Math.sin(2*a+shift)+6*Math.cos(3*a-shift));
    }
    g.lineTo(512,383);g.fillStyle=col;g.fill();
  }
  hill(358,1,'#76a869');
  for(const [x,h,r,color] of [[48,61,14,'#4c815b'],[92,113,23,'#488455'],
    [139,146,25,'#518d61'],[180,76,21,'#3d754b'],[237,50,17,'#659459'],
    [404,81,24,'#56865c'],[445,47,15,'#518c64']]){
    const y=363;
    g.beginPath();g.moveTo(x,y-h);
    for(const j of [1,-1]){
      const d=x+r*j;
      g.bezierCurveTo(x+j*r*.51,y-h,d,y-h*.36,d,y-h*.22);
      g.bezierCurveTo(d,y-h*.041,x+j*r*.25,y-h*.056,x,y-h*.053);
      g.fillStyle=color;g.fill();g.beginPath();g.moveTo(x,y-h);
    }
    g.lineWidth=1.65;g.strokeStyle='#c6d5a2';
    g.moveTo(x,y);g.lineTo(x,y-h*.92);
    for(let i=1;i<h/17;i++){
      const t=i/(h/17),d=t**.65*r*.93;
      g.moveTo(x-d,y-h+i*17);g.lineTo(x,y-h+i*17+d*.96);g.lineTo(x+d,y-h+i*17+2);
    }
    g.stroke();
  }
  hill(367,-1,'#377253');
}

export function liningMaterials({mats,cv,tx,rng,night},route){
  const [c,g]=cv(512,atlasHeight),random=rng(934);
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function wash(y,h,colors){
    const grad=g.createLinearGradient(0,y,0,y+h);
    for(const [k,col] of colors)grad.addColorStop(k,col);
    rect(0,y,512,h,grad);
  }
  function pool(x,y,w,h,col){
    g.save();g.translate(x,y);g.scale(w,h);
    const grad=g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,col);grad.addColorStop(1,'rgba(235,240,255,0)');
    rect(-1,-1,2,2,grad);g.restore();
  }
  wash(0,384,[[0,'#444143'],[.09,'#919094'],[.36,'#adaaaa'],
    [.78,'#c3c0bc'],[.96,'#aeaca9'],[1,'#6f6a65']]);
  // Pale enamel catches the work lights. Soft vertical reflections,
  // faint joints and a low tide line replace the previous black band.
  hills(g);
  pool(256,109,244,256,'#fff4d2ab');
  for(let i=0;i<6;i++)pool(221+i*12,137,3+random()*9,106,'#fcfdff23');
  for(let x=0;x<512;x+=64){
    rect(x,0,64,384,'rgba(88,90,99,'+random()*.045+')');
    rect(x,0,1,384,'#373e4426');rect(x+1,0,1,384,'#fcffff28');
  }
  for(let i=0;i<1200;i++)rect(random()*512,378-random()**4*28,1,6,'#65544316');
  // Formwork strips and two rows of reflected light across the soffit.
  wash(384,192,[[0,'#272425'],[.22,'#4b4746'],[.53,'#464343'],[.88,'#494444'],[1,'#252224']]);
  for(const y of [420,540]){
    pool(256,y,99,46,'#e3e5f532');pool(256,y,31,40,'#e1eeff27');
  }
  for(let x=0;x<512;x+=128){
    rect(x,385,1,190,'#211f2273');rect(x+1,385,1,190,'#9c97923e');
    for(let y=398;y<566;y+=30)rect(x+5,y,2,1,'#19181a88');
  }
  // Concrete kick, removable paving covers with two lifting points.
  rect(0,576,512,68,'#2f3031');
  for(let i=-1;i<12;i++){
    const x=i*512/12;
    g.beginPath();g.moveTo(x,576);g.lineTo(x+21,576);
    g.lineTo(x+44,644);g.lineTo(x+23,644);g.fillStyle='#ecb32f';g.fill();
  }
  wash(576,68,[[0,'#cecbc43b'],[.43,'#c8ab5e18'],[.85,'#392f2825'],[1,'#1d1716af']]);
  wash(644,64,[[0,'#8d8a82'],[.14,'#bbb8ae'],[.94,'#cbc6ba'],[1,'#9f9c8e']]);
  for(let i=0;i<1400;i++){
    rect(random()*512,576+random()*64,1+random()*3,random()*6,'#55443215');
    rect(random()*512,642-random()**2*56,2,5+random()*9,'#332c1b19');
  }
  for(let x=0;x<512;x+=32){
    rect(x,644,1,64,'#635f55bf');rect(x+1,644,1,64,'#d2d1c6');
    for(const y of [659,690])rect(x+16,y,2,3,'#454338');
    if(x%128===0){
      rect(x,576,2,68,'#69645c');rect(x+2,576,1,68,'#ddd9c7');
      rect(x-3,577,7,56,'#43433735');
    }
  }
  // Five parallel rows of long slots seen beside the chevron panels.
  rect(0,708,512,60,'#a3a199');
  for(let i=0;i<48;i++)for(let j=0;j<5;j++){
    const x=512*i/48;
    rect(x,716+9*j,7,5,'#c7c5b9');rect(x,716+9*j,7,3,'#28272a');
  }
  for(let x=0;x<512;x+=64)rect(x,708,1,60,'#635f59');
  // Small stencil on the lower steel doors, sharing the lining material.
  rect(0,768,512,64,'#afa9a6');
  g.fillStyle='#803f36';g.font='bold 43px "PingFang SC",sans-serif';
  g.textBaseline='middle';g.textAlign='center';g.fillText('灭火器箱',113,800);
  const map=tx(c);map.wrapS=RepeatWrapping;
  const paint={vertexColors:true,side:DoubleSide};
  mats.boreWall=new MeshBasicMaterial({...paint,map});
  mats.boreLight=new MeshBasicMaterial(paint);
  // Share the slab and slot bands at the mouths, using the street lights.
  mats.rampKerb=new MeshStandardMaterial({...paint,map,roughness:.84});
  mats.boreFloor=new MeshBasicMaterial({...paint,map:mats.road.map});
  mats.rampBed=new MeshStandardMaterial({...paint,map:mats.road.map,roughness:.92,emissiveIntensity:0});
  // Bright adaptation at the mouth is visible in the downhill photograph.
  // Dim the bore only while the eye is outdoors and recover inside the
  // portal. Use the clock's night fraction from the non-emissive ramp.
  // The neighbouring motorway also uses boreLight. Give this interior
  // its own colour so the motorway never inherits the portal response.
  night.push([mats.rampBed,1]);
  mats.hongfuInterior=new MeshBasicMaterial(paint);
  const west=route.sample(route.entry),east=route.sample(route.exit);
  for(const m of [mats.boreWall,mats.boreFloor,mats.hongfuInterior]){
    m.onBeforeRender=(_renderer,_scene,camera)=>{
      const {x,z}=camera.position;
      const d=Math.min((x-west.x)*west.u+(z-west.z)*west.v,
        (east.x-x)*east.u+(east.z-z)*east.v);
      const t=Math.max(0,Math.min(1,(d+5)/16));
      const daylight=1-mats.rampBed.emissiveIntensity;
      m.color.setScalar(1-.935*daylight*(1-t*t*(3-2*t)));
    };
  }
}

export function liningStrip(buf,a,b,lightCentre,open){
  const B=buf(open?'rampKerb':'boreWall',a.x,a.z);
  const u=.5+(a.s-lightCentre)/8,v=.5+(b.s-lightCentre)/8;
  // Recesses are outside the two rows of lamps and receive less light.
  const A=1-bayWidth(a.s)*.134,C=1-bayWidth(b.s)*.134;
  return (l,y,r,h,n,[bot,top],col=[1,.936,.794])=>{
    // Mirror the west mural so both sides keep the lighting phase
    // without repeating identical tree silhouettes across the road.
    const dir=r<0?-1:1;
    B.quad(p(a,l,y),p(a,r,h),p(b,r,h),p(b,l,y),n,
      [[dir*u,1-bot/atlasHeight],[dir*u,1-top/atlasHeight],
       [dir*v,1-top/atlasHeight],[dir*v,1-bot/atlasHeight]],
      col,undefined,dir<0?[A,A,C,C]:undefined);
  };
}

// Distribute a small amount of ceiling light onto the tyre tracks.
// Longitudinal UVs agree across lane strips, even at the portal seams.
export function trackBed(buf,a,b,lightCentre,open){
  const B=buf(open?'rampBed':'boreFloor',a.x,a.z);
  const offsets=open?[-3.25,-2.28,0,2.28,3.25]:
    [-3.25,-2.69,-2.18,-1.94,-1.34,-.64,0,.64,1.34,1.94,2.18,2.69,3.25];
  const gain=open?[.32,.445,.48,.445,.32]:
    [.31,.53,.91,.83,1.1,.87,1.04,.89,1.09,.86,.97,.52,.32];
  const pool=s=>open?1:.88+.154*Math.cos((s-lightCentre)*Math.PI/4);
  const A=pool(a.s),C=pool(b.s);

  const uv=(q,o)=>[q.s*.157,.5+liningOffset(q,o)/6.5];
  for(let i=1;i<offsets.length;i++){
    const l=offsets[i-1],r=offsets[i];
    B.quad(p(a,l,0),p(a,r,0),p(b,r,0),p(b,l,0),[0,1,0],[uv(a,l),uv(a,r),uv(b,r),uv(b,l)],
      [1.035,1,.957],undefined,[A*gain[i-1],A*gain[i],C*gain[i],C*gain[i-1]]);
  }
}

export const doorLabelUV=[[4,828],[4,772],[222,772],[222,828]].map(([u,v])=>[u/512,1-v/atlasHeight]);
