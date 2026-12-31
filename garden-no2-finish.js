import {trafficSymbols} from './garden-traffic.js';
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

// Static garden panorama captured from the sliding windows. It contains
// no sky, so the live sky and the interior shader remain visible.
let courtImage;
export function setGardenReflection(image){courtImage=image}

// Upload the finished enamel directly. The much smaller paper strip
// still gets composited under the weathering on the ceramic sheet.
let plates,papers;
export function setGardenPlates(image){plates=image}
export function setGardenPapers(image){papers=image}

export function gardenPlateImage(cv){
  if(plates)return plates;
  const [canvas,g]=cv(1024,1024);
  paintPlates(g);
  trafficSymbols(g);
  return canvas;
}

// Also used by tools/garden-lettering.cjs and when the image is missing.
export function paintPlates(g){
  g.fillStyle='#1769a1';g.fillRect(0,0,1024,224);
  g.strokeStyle='#f3f4ed';g.lineWidth=7;g.strokeRect(6,6,1012,212);
  g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 112px "Noto Sans CJK SC","Noto Sans SC",sans-serif';g.fillText('绿怡花园十八街',512,79);
  g.font='500 46px sans-serif';g.fillText('LÜYIHUAYUAN 18 JIE',512,177);
  g.fillStyle='#bd1933';g.beginPath();g.arc(138,371,134,0,7);g.fill();
  g.fillStyle='#fff';g.fillRect(20,342,236,58);
  // Fired blue number plate and the small enamel plaque over the bell.
  // Store them at their display aspect ratios in the unused middle row.
  g.fillStyle='#133c82';g.fillRect(288,240,316,272);
  g.strokeStyle='#e4ebde';g.lineWidth=5;g.strokeRect(296,248,300,256);
  g.fillStyle='#fffde6';g.font='bold 38px "Noto Sans CJK SC","Noto Sans SC",sans-serif';
  g.fillText('绿怡花园十八街',446,291);
  g.font='bold 167px sans-serif';g.fillText('2',445,418);
  g.fillStyle='#dddccf';g.fillRect(532,438,47,47);
  // A non-scannable stipple suggests the printed corner without an ID.
  g.fillStyle='#596b88';
  for(let i=0;i<9;i++)for(let j=0;j<9;j++)if((i*7+j*23+i*j)%11<5)
    g.fillRect(537+4*i,443+4*j,4,4);
  g.fillStyle='#422e22';g.fillRect(620,250,400,124);
  g.fillStyle='#ffe3ad';g.font='600 87px "Noto Sans CJK SC","Noto Sans SC",sans-serif';
  g.fillText('18街2号',820,305);
}

export function paintPapers(g){
  if(papers)return g.drawImage(papers,0,520);
  // The left line is legible in the photograph. The right and lintel
  // use a matching traditional spring greeting where foliage hides them.
  const gold='#ffe39e';
  g.textAlign='center';
  g.textBaseline='middle';
  const text=(s,x,y,size)=>{
    g.font='700 '+size+'px "STKaiti","KaiTi","Noto Serif CJK SC","Noto Sans SC",serif';
    g.fillStyle=gold;
    g.fillText(s,x,y);
  };
  for(const [x,y,w,h,c] of [[0,520,68,504,'#e54855'],[78,520,68,504,'#dc4048'],
      [160,520,286,88,'#bb3429'],[472,536,208,208,'#a41d1b']]){
    g.fillStyle=c;
    g.fillRect(x,y,w,h);
    g.lineWidth=2;
    g.strokeStyle='#f6b963';
    g.strokeRect(x+5,y+5,w-10,h-10);
  }
  for(const [i,line] of ['萬事順心如意來','一帆風順吉星照'].entries())
    [...line].forEach((c,j)=>text(c,34+i*78,562+j*70,54));
  text('吉星高照',303,568,60);
  // Keep 福 upright when the red paper is hung point up.
  if(g.save){
    g.save();
    g.translate(576,640);
    g.rotate(Math.PI/4);
    text('福',0,6,139);
    g.restore();
  }
}

// The square porcelain facing, rain-blackened coping and papers share one
// small sheet. One course is 8 pixels / 28 mm. The upper rows are the most
// exposed; sample progressively lower for sheltered slabs and porch walls.
function finish({mats,cv,tx,rng}){
  if(!mats||!cv||!tx||mats.no2Ceramic)return;
  const [canvas,g]=cv(1024,1024),r=rng(1802);
  g.fillStyle='#bdbbb3';
  g.fillRect(0,0,1024,512);
  for(let i=0;i<128;i++){
    const soak=1+.51*Math.sin(i*.19)+.46*Math.sin(i*.061+2.8)+.22*Math.sin(i*1.32);
    // Dark runs follow joints across several courses at a time. A few
    // separate clusters persist below the upper splash line.
    const run=(.5+.5*Math.sin(i*.371+Math.sin(i*.791)))**3;
    const drip=(r()<.13?r()*.5:0)+run*(.19+.36*r());
    for(let j=0;j<64;j++){
      // Water pools on the exposed parapet and runs down in bands.
      // Keep stains continuous across adjacent tiles at the same height.
      const lip=Math.exp(-Math.abs(j-2)*.31);
      const wet=(.32+soak)*(.6*lip+1.02*Math.exp(-j/8.25))+drip*Math.exp(-j/32);
      const colony=run*Math.exp(-Math.abs(j-11-4*Math.sin(i*.2))*.16);
      const pit=r()<.16*wet+.34*colony+.002?r()*120+19:0;
      const v=Math.round(Math.max(62,248-r()*9-wet*(58+r()*38)-pit-colony*50));
      g.fillStyle='rgb('+v+','+v+','+(v-3)+')';
      g.fillRect(i*8,j*8,7.55,7.55);
      if(wet>.14){
        g.fillStyle='rgba(54,51,46,.21)';
        g.fillRect(i*8+2*r(),j*8+1,6*r(),5*r());
      }
    }
  }
  for(let i=0;i<205;i++){
    const X=r()*1024,Y=r()*128;
    g.fillStyle='rgba(57,48,39,.14)';
    g.fillRect(X,Y,.6+r()*2,9+93*r()**2);
  }
  paintPapers(g);
  for(let i=0;i<2400;i++){
    g.fillStyle=r()<.6?'rgba(66,35,26,.2)':'rgba(237,199,175,.27)';
    g.fillRect(r()*686,520+r()*504,1+r()*4,1+r()*6);
  }
  // Sun-bleached red slips on the jambs. The sheltered diamond keeps
  // its deeper red while the upper plaque shows flakes and rain spots.
  for(const X of [0,78]){
    g.fillStyle='rgba(241,56,96,.39)';g.fillRect(X,520,68,504);
    for(let j=0;j<72;j++){
      g.fillStyle=r()<.5?'rgba(167,52,65,.27)':'rgba(247,166,157,.27)';
      g.fillRect(X+r()*64,520+r()*504,1+r()*2,6+r()*33);
    }
  }
  for(let j=0;j<640;j++){
    g.fillStyle=r()<.51?'rgba(86,63,56,.54)':'rgba(197,166,153,.44)';
    g.fillRect(160+r()*282,520+r()*84,1+r()*5,1+r()*7);
  }
  // The unused strip beside the papers holds 53 × 85 fine courses.
  // At six texels per tile the entire pier fits without a UV seam.
  // Rain catches under the lip, leaving a few longer mineral stains.
  g.fillStyle='#60696a';g.fillRect(704,512,320,512);
  for(let i=0;i<53;i++){
    const streak=r()<.36?r()*.8:0;
    // Runoff follows a few joints under the cap, tinting the grout
    // and lifting chips out of the neighbouring glaze. The corners in
    // the landscape photo meet around columns 16 (right) and 36 (left).
    const deposit=Math.exp(-Math.abs(i-16)*.37)+.76*Math.exp(-Math.abs(i-36)*.51);
    for(let j=0;j<85;j++){
      const mineral=deposit*Math.exp(-Math.abs(j-14)*.08);
      const speck=(.5+.5*Math.sin(i*5.1+.76*j)*Math.cos(i*1.2-j*.48))**4;
      const edge=Math.exp(-Math.abs(j-4)*.53);
      const wet=(.38+.34*Math.sin(i*.64)+r()*.63)*edge+
        streak*Math.exp(-j/23)*(.45+1.1*r())+mineral*(.42+.94*r())+.44*speck;
      const chip=r()<.21*wet+.015+.28*mineral?r()*108:0;
      const v=Math.round(Math.max(76,251-r()*12-89*wet-chip));
      const X=704+i*6,Y=512+j*6;
      g.fillStyle='rgb('+v+','+(v+2)+','+(v-2)+')';
      g.fillRect(X,Y,4.83+.52*r(),4.87+.38*r());
      if(wet>.25){
        g.fillStyle='rgba(42,45,38,.35)';
        g.fillRect(X+r()*2,Y+r()*2,1+r()*2.3,1+r()*2.3);
        g.fillStyle='rgba(46,50,41,.36)';
        g.fillRect(X+4.3,Y,.6+r(),1+r()*5);
      }
      if(mineral>.035){
        g.fillStyle='rgba(53,46,40,'+Math.min(.72,mineral*r()*1.9)+')';
        g.fillRect(X+3.9,Y,1.5+r(),2+7*r());
        const oxide=Math.exp(-Math.abs(i-18)*.64-Math.abs(j-10)*.41);
        g.fillStyle='rgba(166,99,44,'+Math.min(.55,oxide*r()*3.2)+')';
        g.fillRect(X+r(),Y+r(),4+r(),3+3*r());
      }
    }
  }
  mats.no2Acrylic=new MeshStandardMaterial({vertexColors:true,transparent:true,
    opacity:.39,roughness:.37,depthWrite:false,side:DoubleSide,forceSinglePass:true});
  const map=tx(canvas);
  mats.no2Ceramic=new MeshStandardMaterial({map,vertexColors:true,
    roughness:.72,side:DoubleSide});
  // Keep the reflection in the garden's coordinate frame, independent
  // of the eye. Its bearing shifts across the window as the rider passes.
  const layer=new MeshStandardMaterial({map:courtImage?tx(courtImage):null,
    transparent:true,opacity:courtImage ? .86 : 0,roughness:.35,depthWrite:false});
  if(courtImage)layer.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(vNormal)),viewMatrix);
      vec2 st=vec2(atan(ray.z,ray.x)*.15915494+.5,asin(clamp(ray.y,-1.,1.))*.31830989+.5);
      // Filter the branches by the ray footprint. Longitude jumps at
      // the panorama seam and gives a false broad blur while riding.
      float cone=206.*max(length(dFdx(ray)),length(dFdy(ray)));
      vec4 garden=textureLod(map,st,clamp(log2(max(cone,1.)),0.,5.));
      // The two sliders meet at a metal mullion. In the courtyard
      // photograph the left leaf mirrors foliage more clearly.
      // Reduce the near-white sky streaks on the left sliding pane.
      // Its grey-green glass holds highlights low under the slab.
      vec3 image=garden.rgb*vec3(.93,1.27,.73)+vec3(.017,.03,.016);
      image/=1.+image*.92;
      if(vMapUv.x>.125)image=mix(image,vec3(.186,.16,.144),.83);
      diffuseColor*=vec4(image,garden.a);
    `);
  };
  if(courtImage)layer.customProgramCacheKey=()=>'no2-canopy';
  mats.no2Canopy=layer;
}

export function no2Finish(env){
  finish(env);
  const {P,N,buf,x,z,lin}=env;
  const faces=buf('no2Ceramic',x,z);
  const white=lin('#fffefa');
  const uv=(a,b,w,h)=>[[a,b+h],[a+w,b+h],[a+w,b],[a,b]].map(([u,v])=>[u/1024,1-v/1024]);
  function tile(u,y,v,w,h,d,row=18,c=white,mosaic=false){
    const L=u-w/2,R=u+w/2,A=v-d/2,B=v+d/2;
    const edges=[[L,B],[R,B],[R,A],[L,A]],normals=[N(0,0,1),N(1,0,0),N(0,0,-1),N(-1,0,0)];
    // Fourteen squares span a foreground post. Finish on whole joints
    // around its corners and reserve a gutter at each end of the strip.
    const U=span=>mosaic?6*Math.round(span/.014875):Math.min(1016,span*282);
    for(let i=0;i<4;i++){
      const [s,t]=edges[i],[S,T]=edges[(i+1)%4],span=U(i%2?d:w);
      const offset=Math.abs(s*127+t*311);
      const texture=mosaic
        ?uv(710+6*Math.floor(offset%(51-span/6)),512+row*6,span,U(h))
        :uv(4+Math.floor(offset%Math.max(1,1016-span)),row*8,span,Math.min(h*282,504-row*8));
      faces.quad(P(s,y,t),P(S,y,T),P(S,y+h,T),P(s,y+h,t),normals[i],texture,c,
        undefined,[.84,.84,.95,.95]);
    }
    for(const j of [0,1]){
      faces.quad(...edges.map(([s,t])=>P(s,y+j*h,t)),N(0,j*2-1,0),
        mosaic?uv(710,650,U(w),U(d)):uv(2,176,U(w),Math.min(U(d),320)),
        c,undefined,j?undefined:y>9?[.92,.92,.92,.92]:[.45,.45,.45,.45]);
    }
  }
  function paper(u,y,v,w,h,a,b,W,H,angle=0){
    const side=Math.cos(angle),up=Math.sin(angle);
    const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      P(u+(i*w*side-j*h*up)/2,y+(j*h*side+i*w*up)/2,v));
    faces.quad(...pts,N(0,0,1),uv(a+1,b+1,W-2,H-2),angle?lin('#8f7c78'):lin('#f7c0cd'));
  }
  return {tile,paper};
}
