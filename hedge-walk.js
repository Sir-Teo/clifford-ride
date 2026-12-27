// Photo 2 supplies the planting and paving details. This stretch of
// 绿怡十七街 is an illustrative setting, not a geolocation of the photo.
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';
import {oppositeGate,uphillFurniture} from './hedge-walk-furniture.js';
import {hedgeSprays} from './hedge-walk-sprays.js';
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
    const light=.43+.57*random(),gold=185+52*random();
    for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
      const u=x*c+y*s,v=y*c-x*s;
      if(u*u+4*v*v>r*r)continue;
      const k=(((X+x+n)&255)+((Y+y+n)&255)*n)*4,t=light*(v<0?.8:1);
      a[k]=gold*t;a[k+1]=227*t;a[k+2]=76*t;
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

const up=[0,1,0];
function matches(roads){
  const r=roads[599];
  return r?.n==='绿怡十七街'&&r.w===4.6&&r.p.join()==='-84,-555.3,99.7,-554.6';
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
    mats.hedgePost=mats.plain.clone();
    mats.hedgePost.onBeforeCompile=mats.plain.onBeforeCompile;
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
  // Separated stone flags, a recessed mortar bed and two soil strips.
  for(let i=-8;i<158;i++){
    const d=i*.25;
    surface(loam,d,d+.25,2.53,5.68,.095,[.059,.067,.037]);
    surface(loam,d,d+.25,3.33,4.01,.146,[.076,.062,.052]);
    const t=.49+random()*.4;
    const stoneTone=[t,t*.737,t*.573];
    surface(stone,d+.003,d+.247,3.33,3.67,.15,stoneTone,[.56,1,1,.56]);
    surface(stone,d+.003,d+.247,3.67,4.01,.15,stoneTone,[1,.7,.7,1]);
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
    const wall=[.22,.29,.168],rim=[.51,.55,.42],top=across?[.54,.61,.52]:[.92,.88,.76];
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
          return [l*.88,(v*y+side*h)*.89];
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
  for(const [a,b] of beds)run(a,b,2.56,.46,.78);
  for(const d of [6.3,8.2,11.9,16.4,21.4,26.2,29.8,33.1])run(4.13,5.61,d,.51,.8,true);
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
  for(let i=0;i<4900;i++){
    const d=.84+39*random()**2.51;
    if(d>22&&d<26||d>8.67&&d<9.7)continue;
    const wide=i%3===0;
    const u=wide?3.025+.326*random():4.037+1.42*random();
    const value=.48+random()*.8;
    const col=wide?(random()<.28?[.107,.041,.03]:[.114,.175,.077]):[.32,.405,.247];
    blade(d,u,.095,.122+random()*.195,wide?.026:.0061,(wide?.27:.166)+.095*random(),
      random()*6.28,col.map(k=>k*value));
  }
  // New shoots form a broken edge above the clipped mass.
  for(let i=0;i<1250;i++){
    const d=1.15+20*random()**2;
    if(beds.some(([a,b])=>d>a&&d<b))
      blade(d,2.56+.46*random(),.744,.044+.028*Math.cos(i),.014,.057+random()*.048,random()*6.28,
        random()<.4?[.59,.65,.16]:[.31,.43,.066]);
  }
  for(const d of [2.7,3.6,4.3,6.06,10.7,14,16.9]){
    for(let i=0;i<26;i++){
      const tone=.46+random()*.9;
      blade(d+random()*.44,4.72+random()*.37,.095,.25+random()*.35,.045,
        .38+random()*.29,random()*6.28,(i%4?[.085,.19,.069]:[.287,.366,.114]).map(c=>c*tone));
    }
  }
  // Feather the short hedges on the house side, with the darkest
  // shoots growing out of their vertical faces.
  for(const d of [6.3,8.2,11.9,16.4,21.4]){
    for(let i=0;i<142;i++){
      const side=i%3===0;
      blade(d+(side?.012:.51*random()),4.13+1.48*random(),side?.38+.37*random():.767,
        .052+.061*random(),.023,.054+random()*.056,side?2+random()*2:random()*6.28,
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
    const d=1.08+7.48*random()**1.7,h=.32+.388*random();
    const col=h>.59?[.31,.386,.08]:[.15,.21,.05];
    for(let j=0;j<4;j++){
      blade(d+random()*.057,3.004,h,.05+.065*random(),.013,
        .028+random()*.047,.35+random()*2.4,col);
    }
  }
  for(const [i,d] of [3.78,10.65,14.2,19.7,27.8,34.8,39].entries()){
    const [x,z]=point(d,i===0?4.865:5.09);
    items.push({x,z,k:0,s:i===0?.767:.714+.054*(i%3),crown:i%2?0:1,azimuth:2.17+i*2.53,
      stretch:i===0?1.13:.88+.075*(i%3),c:[.43,.48,.48]});
  }
  for(const [d,s,stretch,crown] of [[6,.61,.89,1],[14.27,.863,1.12,1],
    [28.2,.66,.94,1],[34.4,.72,.94,0],[38,.61,.96,1]]){
    const [x,z]=point(d,-3.21);
    items.push({x,z,k:0,s,stretch,crown,azimuth:d*1.96,c:[.61,.64,.58]});
  }
  // Photo 2 shows a swept headlamp and low silver roof in front of
  // a dark car. The next pair show their rear windows up the hill.
  for(const [d,parkModel,c] of [[5.18,2,[.206,.208,.213]],[10.44,7,[.043,.039,.041]],
    [18.6,5,[.029,.032,.036]],[28,2,[.065,.062,.064]],[35.2,0,[.56,.59,.62]]]){
    const [x,z]=point(d,1.36);
    items.push({x,z,k:4,parkModel,c,s:(d<15?-1:1)*Math.PI/2-.004});
  }
  hedgeSprays(W,pos);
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
  for(const [d,u] of [[10,2.78],[16.4,3.1]]){
    const [x,z]=point(d,u),y=ground(x,z)+.1;
    for(let j=0;j<7;j++)cyl('metal',x,y+j*.16,z,.047,.16,j%2?'#e8e1da':d===10?'#2b2927':'#ad3530',9);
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
