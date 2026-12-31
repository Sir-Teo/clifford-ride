// Photo 2 supplies the planting and paving details. This stretch of
// 绿怡十七街 is an illustrative setting, not a geolocation of the photo.
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';
import {oppositeGate,uphillFurniture} from './hedge-walk-furniture.js';
import {silverTrim} from './hedge-walk-car.js';
import {nearTree,walkTree} from './hedge-walk-tree.js';
import {hedgeSprays} from './hedge-walk-sprays.js';
import {courtBlocked} from './cuiyi-parking.js';
import {hasSeventeen} from './cuiyi-seventeen.js';
import * as T from './lib/three.module.min.js';

const start=-69.45,offset=3.592;
const axis=x=>-555.3+(x+84)*.7/183.7;
const point=(d,u)=>[start+d,axis(start+d)+u];
export function hedgeLook(hash,ground){
  if(hash!=='#hedgewalk')return;
  const [X,Z]=point(0,offset),d=12,yaw=-Math.PI/2+.027,p=-.071;
  const x=X-Math.sin(yaw)*Math.cos(p)*d,z=Z-Math.cos(yaw)*Math.cos(p)*d;
  return {x,z,d,yaw,p,focus:ground(X,Z)+1.67-ground(x,z)-d*Math.sin(p),
    fov:63,minHorizontalFov:52};
}

export function hedgeBlocked({x,z,k}){
  if(courtBlocked(x,z,k))return true;
  // Rebuild this row below with the lower canopies framing the gap
  // of pale sky over the parked cars. Keep all trees past the bend.
  if(k===0&&x>=start&&x<start+39&&Math.abs(z-axis(x)+3.16)<.23)return true;
  // Keep planting out of the arched entrance opposite the flags.
  if(k===2&&Math.abs(x+46.2)<2.38&&Math.abs(z+559)<.94)return true;
  return k<=2&&x>=start-2.2&&x<=start+40&&z>axis(x)+2.3&&z<axis(x)+6;
}

export function hedgeLift(x,z){
  const d=x-start;
  if(d< -2||d>39.5)return 0;
  const u=z-axis(x);
  if(u<2.32||u>5.68)return 0;
  if(u<=2.52)return .16;
  if(u>=3.33&&(u<=4.01||d>=8.77&&d<=9.62&&u<5.46))return .15;
  return .095;
}

function leaves({mats,rng}){
  if(!mats.hedge||mats.walkLeaves)return;
  const n=256,a=new Uint8Array(n*n*4),random=rng(59934);
  for(let i=0;i<a.length;i+=4)a.set([68,75,24,255],i);
  for(let i=0;i<6700;i++){
    const X=random()*n,Y=random()*n,angle=random()*Math.PI;
    const s=Math.sin(angle),c=Math.cos(angle),r=2+2.5*random();
    const light=.33+.62*random(),gold=195+51*random();
    for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
      const u=x*c+y*s,v=y*c-x*s;
      if(u*u+4*v*v>r*r)continue;
      const k=(((X+x+n)&255)+((Y+y+n)&255)*n)*4,t=light*(v<0?.8:1);
      a[k]=gold*t;a[k+1]=215*t;a[k+2]=56*t;
    }
  }
  // Share the silhouette along each curved strip. Fine veins bend from
  // the central rib towards the tip. Mipmaps soften them further up the hill.
  const width=64,height=128,pixels=new Uint8Array(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const t=y/(height-1),v=(x+.5)/width*2-1,r=Math.abs(v);
    const rib=Math.exp(-r*15),veins=Math.sin(54*t-13*r+1.2*Math.sin(13*t));
    const k=(y*width+x)*4;
    const l=152+70*t+rib*55+veins*9+12*v+17*random()+11*Math.sin(36*v);
    pixels[k]=Math.min(255,l+17*cut(r));
    pixels[k+1]=Math.min(255,l+11*cut(r));
    pixels[k+2]=Math.min(255,l-18*cut(r));
    pixels[k+3]=255;
  }
  function cut(r){return T.MathUtils.smoothstep(r,.8,1)}
  const leaf=mats.walkBlade=mats.white.clone();
  leaf.map=new T.DataTexture(pixels,width,height);
  leaf.map.colorSpace=T.SRGBColorSpace;leaf.map.generateMipmaps=true;
  leaf.map.minFilter=T.LinearMipmapLinearFilter;leaf.map.magFilter=T.LinearFilter;
  leaf.map.needsUpdate=true;leaf.roughness=.57;
  const m=mats.walkLeaves=mats.hedge.clone();
  m.map=new T.DataTexture(a,n,n);
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping;
  m.map.colorSpace=T.SRGBColorSpace;
  m.map.minFilter=T.LinearMipmapLinearFilter;m.map.magFilter=T.LinearFilter;
  m.map.generateMipmaps=true;m.map.needsUpdate=true;
}

// Fine grit, joints packed with soil and transverse scuffs from the
// garden edge. Use only on the footway's own concrete material.
function wornFlags(m){
  m.shareKey='hedge-flags';
  m.customProgramCacheKey=()=>'hedge-flags';
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 hedgeXZ;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nhedgeXZ=position.xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec2 hedgeXZ;
      float hwHash(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
        v+=dot(v,v.yzx+19.19);
        return fract((v.x+v.y)*v.z);
      }
      float hwNoise(vec2 p){
        vec2 b=floor(p),t=fract(p); t=t*t*(3.-2.*t);
        return mix(mix(hwHash(b),hwHash(b+vec2(1.,0.)),t.x),
          mix(hwHash(b+vec2(0.,1.)),hwHash(b+1.),t.x),t.y);
      }
    `).replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=hedgeXZ+vec2(69.45,551.58);
      p.y-=(p.x+14.55)*.7/183.7;
      float grit=hwNoise(p*237.);
      float wet=hwNoise(p*vec2(9.,17.))*.37+hwNoise(p*31.)*.26+hwNoise(p*4.)*.37;
      float g=1.-smoothstep(.005,.026,length(fwidth(p)));
      float scratch=hwNoise(p*vec2(390.,11.));
      float dark=1.-smoothstep(.002,.021,abs(fract(p.x*4.+.5)-.5)*.25+.009*grit);
      diffuseColor.rgb*=vec3(.94,.916,.84)*(.64+wet*.86+(.42*(grit-.5)+.39*(scratch-.5))*g)
        *(1.-.48*dark);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.076,.063,.032),smoothstep(.237,.379,abs(p.y)+.089*(wet-.5))*.43);
    `);
  };
}

const up=[0,1,0];
function matches(roads){
  return hasSeventeen(roads);
}

function bracketLights(ground){
  const [x,z]=point(9.15,5.75),y=ground(x,z);
  return [-1,1].map(s=>[x+s*.98,y+1.694,z-.458]);
}

export function hedgeWalk(W){
  if(!matches(W.roads))return [];
  leaves(W);
  const random=W.rng(5992),items=[];
  const batch=m=>W.buf(m,start,-552);
  const {mats,night}=W;
  if(mats.walkLeaves){
    // Use the aggregate maps without the lane shader. The lane uses the
    // spare vertex channel for road widths, these flags use it for light.
    mats.hedgeFlags=mats.lane.clone();
    wornFlags(mats.hedgeFlags);
    mats.hedgePost=mats.plain.clone();
    mats.hedgePost.onBeforeCompile=mats.plain.onBeforeCompile;
    mats.hedgePost.customProgramCacheKey=mats.plain.customProgramCacheKey;
    mats.hedgeGlobe=new T.MeshStandardMaterial({color:0xfff2d9,emissive:0xffdaa0,emissiveIntensity:0});
    night.push([mats.hedgeGlobe,1.83]);
    gardenReceiver(mats.hedgePost,night,.68);
  }
  const stone=batch(mats.hedgeFlags?'hedgeFlags':'lane'),loam=batch('plain'),plants=batch(W.mats.walkBlade?'walkBlade':'white');
  const hedge=batch(W.mats.walkLeaves?'walkLeaves':'hedge');
  const pos=(d,u,h)=>{
    const [x,z]=point(d,u);
    return [x,W.ground(x,z)+h,z];
  };
  function surface(buf,l,r,a,b,h,col,shade){
    const p=[pos(l,a,h),pos(l,b,h),pos(r,b,h),pos(r,a,h)];
    buf.quad(...p,up,p.map(([x,,z])=>[x*.56,z*.56]),col,undefined,shade);
  }
  // Recessed joints stay dark when looking down the slope, while
  // the light bevels on the worn flags pick up a narrow highlight.
  const paving=W.rng(6115);
  for(let d=-2;d<39;d+=1){
    surface(loam,d,d+1,2.53,5.68,.095,[.084,.057,.034]);
    surface(loam,d,d+1,3.33,4.01,.142,[.091,.072,.048]);
  }
  surface(loam,39,39.5,2.53,5.68,.095,[.084,.057,.034]);
  surface(loam,39,39.5,3.33,4.01,.142,[.091,.072,.048]);
  for(let i=-8;i<158;i++){
    const d=i*.25;
    const t=.57+random()*.38;
    const stoneTone=[t,t*.756,t*.591];
    const a=3.325+paving()*.014,b=4.016-paving()*.015;
    const end=d+.243+paving()*.005;
    const edge=[pos(d-.002,a,.142),pos(d-.002,b,.142),pos(d+.005,b,.15),pos(d+.005,a,.15)];
    stone.quad(...edge,[-.756,.655,0],edge.map(([x,,z])=>[x*.56,z*.56]),stoneTone);
    surface(stone,d+.005,end,a,3.67,.15,stoneTone,[.53,1.03,.916,.46]);
    surface(stone,d+.005,end,3.67,b,.15,stoneTone,[1.03,.66,.55,.916]);
    if(i%6===0)surface(stone,d-1.24,d+.247,2.32,2.52,.16,[.94,.92,.87]);
  }
  for(let j=0;j<3;j++)
    surface(stone,8.77,9.62,4+j*.49,4.48+j*.49,.148,[.89,.85,.82]);
  // A clipped crown with a darker base. Offsets run across each bed.
  function run(a,b,u,width,h,across=false){
    const steps=Math.ceil((b-a)/.41);
    const row=(t)=>{
      const y=h+.069*(random()-.5);
      return [[0,.075],[0,y-.08],[.044,y],[width-.044,y],[width,y-.08],[width,.075]]
        .map(([s,v])=>across?pos(u+s,t,v):pos(t,u+s,v));
    };
    const wall=[.262,.213,.096],rim=[.701,.668,.413],top=across?[.54,.61,.48]:[.84,.835,.541];
    const cap=(p,s)=>{
      for(let j=0;j<2;j++){
        const q=[p[j],p[j+1],p[4-j],p[5-j]];
        hedge.quad(...q,across?[0,0,s]:[s,0,0],q.map(([x,y,z])=>[(across?x:z)*.96,y*.96]),j?rim:wall);
      }
    };
    let prev=row(a);
    cap(prev,-1);
    for(let i=1;i<=steps;i++){
      const p=row(a+i*(b-a)/steps);
      for(let j=0;j<5;j++){
        const q=[prev[j],p[j],p[j+1],prev[j+1]],side=[-1,-.78,0,.78,1][j],y=[0,.63,1,.63,0][j];
        const uv=q.map(([x,h,z])=>{
          const [l,v]=across?[z,x]:[x,z];
          return [l*1.46,(v*y-side*h)*1.52];
        });
        hedge.quad(...q,across?[side,y,0]:[0,y,side],uv,[wall,rim,top,rim,wall][j]);
      }
      prev=p;
    }
    cap(prev,1);
    const outline=across?[[u,a],[u+width,a],[u+width,b],[u,b]]:[[a,u],[a,u+width],[b,u+width],[b,u]];
    outline.forEach(([d,v],i)=>W.walls.push([...point(d,v),...point(...outline[(i+1)%4])]));
  }
  const beds=[[-2,9.6],[10.4,16],[16.85,22.3],[25.7,30.4],[31.2,39.5]];
  for(const [a,b] of beds)run(a,b,2.54,.42,.742);
  for(const d of [6.3,8.2,11.9,16.4,21.4,26.2,29.8,33.1])run(4.258,5.61,d,.56,.697,true);
  // Tapered blades arc out of the soil. Wider leaves expose a wine-red
  // underside on the roadside, with finer grey-green sedges by the walls.
  function blade(d,u,h,len,span,rise,angle,col){
    const [x,y,z]=pos(d,u,h),c=Math.cos(angle),s=Math.sin(angle);
    const curl=Math.sin(angle*3.75+d*47.8),arch=.23+.38*Math.cos(d*13.1+angle*1.2);
    const spread=span*(1.18+.27*curl);
    const p=(t,v,h)=>[x+c*t-s*v,y+h,z+s*t+c*v];
    const base=plants.nv;
    // Two tapered sections on either side of the crest. Each blade is
    // narrower and darker at the base, where its neighbours overlap.
    const scale=.57+.29*Math.sin(angle*11.2)+.13*Math.cos(d*3.71);
    const vertex=(t,v,r,n,l)=>{
      const y=Math.sqrt(1-n*n),twist=v*.34*(1-.58*t);
      const q=1/Math.sqrt(1+twist*twist);
      const tone=l*(.69+scale*.63);
      plants.v(...p(t*len,(v+2*t*t*curl)*spread,r*rise+v*spread*curl*.62),
        (n*c-s*twist)*q,y*q,(n*s+c*twist)*q,.5+v*.5,t,col[0]*tone,col[1]*tone,col[2]*tone);
    };
    vertex(0,0,0,-.92,.29);
    vertex(.245,.94,.68,-.64,.81);vertex(.245,-.94,.68,-.64,1.02);
    vertex(.64,.76,.83+arch*.27,.25,1.11);vertex(.64,-.76,.83+arch*.27,.25,1.18);
    vertex(1,0,.42+arch,.72,.98);
    plants.tri(base,base+1,base+2,base+1,base+3,base+2,
      base+2,base+3,base+4,base+3,base+5,base+4);
  }
  for(let i=0;i<4580;i++){
    const d=.84+39*random()**2.51;
    if(d>22&&d<26||d>8.67&&d<9.7)continue;
    const wide=i%3===0;
    const u=wide?2.987+.3*random():4.037+1.42*random();
    const value=.48+random()*.8;
    const col=wide?(random()<.33?[.145,.048,.026]:[.122,.152,.061]):[.243,.323,.218];
    blade(d,u,.095,.104+random()*.165,wide?.017:.0046,(wide?.171:.127)+.082*random(),
      random()*6.28,col.map(k=>k*value));
  }
  // New shoots form a broken edge above the clipped mass.
  for(let i=0;i<993;i++){
    const d=1.15+20*random()**2;
    if(beds.some(([a,b])=>d>a&&d<b))
      blade(d,2.54+.42*random(),.703,.047+.022*Math.cos(i),.012,.041+random()*.041,random()*6.28,
        random()<.4?[.59,.65,.16]:[.31,.43,.066]);
  }
  for(const d of [2.84,3.28,4.67,5.4,6.14,10.7,14,16.9]){
    for(let i=0;i<26;i++){
      const tone=.46+random()*.9;
      blade(d+random()*.44,4.84+random()*.42,.095,.171+random()*.274,.038,
        .237+random()*.18,random()*6.28,(i%3?[.096,.163,.051]:[.343,.442,.157]).map(c=>c*tone));
    }
  }
  // Feather the short hedges on the house side, with the darkest
  // shoots growing out of their vertical faces.
  for(const d of [6.3,8.2,11.9,16.4,21.4]){
    for(let i=0;i<142;i++){
      const side=i%3===0;
      blade(d+(side?.012:.51*random()),4.25+1.36*random(),side?.31+.34*random():.651,
        .043+.044*random(),.015,.043+random()*.038,side?2+random()*2:random()*6.28,
        side?[.14,.21,.05]:[.27,.4,.09]);
    }
  }
  for(let i=0;i<102;i++){
    const d=1.5+24*random(),u=random()<.5?3.38+random()*.18:4-random()*.15;
    blade(d,u,.152,.053+random()*.066,.021,.021,random()*6.28,[.36,.205,.076]);
  }
  // Groups of short side shoots break up the bright edge above the
  // wine-coloured foliage in the foreground of the photograph.
  for(let i=0;i<145;i++){
    const d=1.08+7.48*random()**1.7,h=.26+.399*random();
    const col=h>.59?[.31,.386,.08]:[.15,.21,.05];
    for(let j=0;j<4;j++){
      blade(d+random()*.057,2.94,h,.042+.055*random(),.013,
        .028+random()*.047,.35+random()*2.4,col);
    }
  }
  for(const [i,d] of [nearTree[0],11.41,14.9,18.44,20.17,29.42,35.88].entries()){
    const [x,z]=point(d+(i===0?.098:0),i===0?nearTree[1]-.291:5.09);
    items.push({x,z,k:0,s:i===0?.737:.772+.047*(i%3),crown:i%2?0:1,azimuth:2.17+i*2.53,
      lift:i===0?2.75:.055,stretch:i===0?.941:.927+.053*(i%3),c:[.4,.442,.378]});
  }
  for(const [d,s,stretch,crown] of [[6,.61,.89,1],[13.95,.821,1.08,1],
    [28.2,.53,.851,1],[34.4,.72,.94,0],[38,.61,.96,1]]){
    const [x,z]=point(d,d===38?-4.62:-4.25);
    items.push({x,z,k:0,s,stretch,crown,azimuth:d*1.96,c:[.61,.64,.58]});
  }
  // Photo 2 shows a swept headlamp and low silver roof in front of
  // a dark car. The next pair show their rear windows up the hill.
  for(const [d,parkModel,c] of [[4.97,2,[.232,.222,.211]],[10.1,7,[.028,.026,.031]],
    [15.49,5,[.029,.032,.036]],[28.37,2,[.065,.062,.064]],[34.03,0,[.56,.59,.62]]]){
    const [x,z]=point(d,1.36);
    items.push({x,z,k:4,parkModel,c,s:(d<15?-1:1)*Math.PI/2-.004});
  }
  silverTrim(W,items.find(t=>t.k===4));
  hedgeSprays(W,pos);
  walkTree(W,pos);
  if(mats.hedgeFlags){
    const lights=bracketLights(W.ground);
    for(const [b,m] of [[stone,mats.hedgeFlags],[hedge,mats.walkLeaves],[plants,mats.walkBlade]]){
      bakeGardenLight(b,lights);
      gardenReceiver(m,night,.76);
    }
  }
  return items;
}

// The photo shows a striped marker at a break in the hedge and small
// white globes on dark brackets. Position the gate in the side passage.
export function walkFurniture({roads,ground,box,cyl,ball,solid,mats,buf}){
  if(!matches(roads))return;
  for(const [d,u] of [[10,2.563],[16.4,3.21]]){
    const [x,z]=point(d,u),y=ground(x,z)+.1;
    for(let j=0;j<7;j++)cyl('metal',x,y+j*.126,z,.047,.126,j%2?'#e8e1da':d===10?'#2b2927':'#ad3530',9);
    cyl('metal',x,y,z,.068,.09,'#49443f',9);
  }
  const stone='#e6e1d6',bronze='#433e36',d=9.15,[x,z]=point(d,5.75),y=ground(x,z);
  const lights=bracketLights(ground),post=mats?.hedgePost?'hedgePost':'plain';
  for(const [a,h,b] of lights){
    box(post,a,y-.23,z,.33,2.41,.36,stone);
    box(post,a,y+2.17,z,.41,.08,.42,'#bbb6a7');
    box(post,a,y-.25,z,.37,.7,.41,'#b4ab9c');
    box(post,a,y+2.11,z,.37,.057,.39,'#968d80');
    box('metal',a,y+1.459,z-.19,.107,.21,.048,bronze);
    box('metal',a,y+1.534,z-.285,.078,.064,.4,bronze);
    ball(mats?.hedgeGlobe?'hedgeGlobe':'white',a,h,b,.096,'#f1ebd4',1.15);
    cyl('metal',a,y+1.789,z-.458,.109,.045,bronze,12,.072);
    cyl('metal',a,y+1.831,z-.458,.027,.062,bronze,8);
  }
  if(mats?.hedgePost)bakeGardenLight(buf(post,x,z),lights);
  for(let i=-8;i<=8;i++)box('metal',x+i*.092,y+.05,z,.023,1.74,.041,bronze);
  for(const h of [.17,1.36,1.72])box('metal',x,y+h,z,1.6,.058,.05,bronze);
  solid(x,z,2.25,.36);
  oppositeGate({box,ground,solid},point);
  uphillFurniture({ground,cyl,buf,box,mats},point);
  // Timber slats on the street side of the short wall beside the gate.
  const [a,b]=point(4.82,5.79),h=ground(a,b);
  box('plain',a,h-.14,b,1.58,2.81,.15,stone);
  box('plain',a,h+2.65,b,1.64,.093,.23,'#c8bbaa');
  box('plain',a,h-.14,b,1.61,.54,.19,'#bdaea1');
  solid(a,b,1.58,.15);
  box('metal',a,h+.85,b-.091,.82,1.61,.053,'#513c31');
  for(const top of [.8,1.64,2.47])box('plain',a,h+top,b-.157,.91,.066,.15,stone);
  for(let i=0;i<24;i++)box('white',a,h+.89+i*.065,b-.14,.75,.027,.069,'#a78670',0,-.42);
  for(const s of [-1,1])box('plain',a+s*.415,h+.82,b-.144,.074,1.66,.12,stone);
}
