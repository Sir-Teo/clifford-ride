// Photo 2 supplies the planting and paving details. This stretch of
// 绿怡十七街 is an illustrative setting, not a geolocation of the photo.
import * as T from './lib/three.module.min.js';

const start=-69.45,offset=3.67;
const axis=x=>-555.3+(x+84)*.7/183.7;
const point=(d,u)=>[start+d,axis(start+d)+u];
export function hedgeLook(hash,ground){
  if(hash!=='#hedgewalk')return;
  const [X,Z]=point(0,offset),d=12,yaw=-Math.PI/2-.006,p=-.022;
  const x=X-Math.sin(yaw)*Math.cos(p)*d,z=Z-Math.cos(yaw)*Math.cos(p)*d;
  return {x,z,d,yaw,p,focus:ground(X,Z)+1.67-ground(x,z)-d*Math.sin(p),
    fov:63,minHorizontalFov:52};
}

export function hedgeBlocked({x,z,k}){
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

export function hedgeWalk(W){
  if(!matches(W.roads))return [];
  leaves(W);
  const random=W.rng(5992),items=[];
  const batch=m=>W.buf(m,start,-552);
  const stone=batch('lane'),loam=batch('plain'),plants=batch('white');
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
  for(let i=-4;i<79;i++){
    const d=i*.50;
    surface(loam,d,d+.5,2.53,5.68,.095,[.059,.067,.037]);
    surface(loam,d,d+.5,3.33,4.01,.146,[.076,.062,.052]);
    const t=.73+random()*.38;
    const stoneTone=[t,t*.88,t*.8];
    surface(stone,d+.006,d+.494,3.33,3.67,.15,stoneTone,[.56,1,1,.56]);
    surface(stone,d+.006,d+.494,3.67,4.01,.15,stoneTone,[1,.7,.7,1]);
    if(i%3===0)surface(stone,d-.99,d+.497,2.32,2.52,.16,[.94,.92,.87]);
  }
  for(let j=0;j<3;j++)
    surface(stone,8.77,9.62,4+j*.49,4.48+j*.49,.148,[.89,.85,.82]);
  // A clipped crown with a darker base. Offsets run across each bed.
  function run(a,b,u,width,h,across=false){
    const steps=Math.ceil((b-a)/.41);
    const row=(t)=>{
      const y=h+.028*(random()-.5);
      return [[0,.075],[0,y-.08],[.044,y],[width-.044,y],[width,y-.08],[width,.075]]
        .map(([s,v])=>across?pos(u+s,t,v):pos(t,u+s,v));
    };
    const wall=[.32,.47,.27],rim=[.78,.83,.67],top=[1.22,1.12,.95];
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
        hedge.quad(...q,across?[side,y,0]:[0,y,side],q.map(([x,y,z])=>[x*.81+y*.81,z*.81+y*.81]),
          [wall,rim,top,rim,wall][j]);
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
    const p=(t,v,h)=>[x+c*t-s*v,y+h,z+s*t+c*v];
    const base=plants.nv;
    // Two tapered sections on either side of the crest. Each blade is
    // narrower and darker at the base, where its neighbours overlap.
    const vertex=(t,v,r,n,l)=>{
      const y=Math.sqrt(1-n*n);
      plants.v(...p(t*len,v*span,r*rise),n*c,y,n*s,0,0,col[0]*l,col[1]*l,col[2]*l);
    };
    vertex(0,0,0,-.92,.34);
    vertex(.28,1,.76,-.60,.71);vertex(.28,-1,.76,-.60,.92);
    vertex(.61,.71,.96,.32,.90);vertex(.61,-.71,.96,.32,1);
    vertex(1,0,.53,.78,.78);
    plants.tri(base,base+1,base+2,base+1,base+3,base+2,
      base+2,base+3,base+4,base+3,base+5,base+4);
  }
  for(let i=0;i<6900;i++){
    const d=.84+39*random()**2;
    if(d>22&&d<26||d>8.67&&d<9.7)continue;
    const wide=i%4===0;
    const u=wide?3.03+.21*random():4.13+1.41*random();
    const value=.48+random()*.8;
    const col=wide?(random()<.4?[.22,.065,.04]:[.13,.185,.086]):[.181,.26,.14];
    blade(d,u,.095,.10+random()*.16,wide?.026:.0115,(wide?.28:.18)+.095*random(),
      random()*6.28,col.map(k=>k*value));
  }
  // New shoots form a broken edge above the clipped mass.
  for(let i=0;i<1250;i++){
    const d=1.15+20*random()**2;
    if(beds.some(([a,b])=>d>a&&d<b))
      blade(d,2.60+.39*random(),.757,.09,.018,.07+random()*.035,random()*6.28,
        random()<.4?[.51,.61,.12]:[.21,.34,.055]);
  }
  for(const d of [2.7,3.6,4.3,6.06,10.7,14,16.9]){
    for(let i=0;i<26;i++){
      const tone=.46+random()*.9;
      blade(d+random()*.44,4.68+random()*.37,.095,.25+random()*.35,.045,
        .38+random()*.29,random()*6.28,[.085*tone,.19*tone,.069*tone]);
    }
  }
  for(let i=0;i<192;i++){
    const d=1.5+24*random(),u=random()<.5?3.38+random()*.18:4-random()*.15;
    blade(d,u,.152,.053+random()*.066,.021,.021,random()*6.28,[.36,.205,.076]);
  }
  for(const [i,d] of [3.3,10.65,14.2,19.7,27.8,34.8,39].entries()){
    const [x,z]=point(d,5.08);
    items.push({x,z,k:0,s:.89+.07*(i%3),crown:1,azimuth:i*2.53,stretch:1.08,c:[.54,.65,.57]});
  }
  for(const [d,parkModel,c] of [[5.85,0,[.69,.71,.72]],[11.65,2,[.052,.062,.074]],
    [18.6,1,[.029,.032,.036]],[28,3,[.14,.15,.17]],[35.2,0,[.56,.59,.62]]]){
    const [x,z]=point(d,1.36);
    items.push({x,z,k:4,parkModel,c,s:(d<15?-1:1)*Math.PI/2-.004});
  }
  return items;
}

// The photo shows a striped marker at a break in the hedge and small
// white globes on dark brackets. Position the gate in the side passage.
export function walkFurniture({roads,ground,box,cyl,ball,solid}){
  if(!matches(roads))return;
  for(const [d,u] of [[10,2.69],[16.4,2.72]]){
    const [x,z]=point(d,u),y=ground(x,z)+.1;
    for(let j=0;j<7;j++)cyl('metal',x,y+j*.124,z,.034,.124,j%2?'#e8e1da':'#ad3530',9);
    cyl('metal',x,y,z,.068,.09,'#49443f',9);
  }
  const stone='#e6e1d6',bronze='#433e36',d=9.15,[x,z]=point(d,5.75),y=ground(x,z);
  for(const s of [-1,1]){
    const a=x+s*.98;
    box('plain',a,y-.23,z,.33,2.41,.36,stone);
    box('plain',a,y+2.17,z,.41,.08,.42,'#bbb6a7');
    box('metal',a,y+1.76,z-.236,.078,.064,.31,bronze);
    ball('white',a,y+1.92,z-.363,.122,'#f1ebd4',1.15);
    cyl('metal',a,y+2.04,z-.363,.138,.065,bronze,12,.072);
    cyl('metal',a,y+2.10,z-.363,.027,.062,bronze,8);
  }
  for(let i=-8;i<=8;i++)box('metal',x+i*.092,y+.05,z,.023,1.74,.041,bronze);
  for(const h of [.17,1.36,1.72])box('metal',x,y+h,z,1.6,.058,.05,bronze);
  solid(x,z,2.25,.36);
  // Timber slats on the street side of the short wall beside the gate.
  const [a,b]=point(5.1,5.77),h=ground(a,b);
  box('plain',a,h-.14,b,1.58,2.81,.15,stone);
  box('metal',a,h+.85,b-.091,.82,1.61,.053,'#664e40');
  for(let i=0;i<24;i++)box('white',a,h+.89+i*.065,b-.14,.75,.039,.075,'#bda99a',0,-.29);
  for(const s of [-1,1])box('plain',a+s*.415,h+.82,b-.144,.074,1.66,.12,stone);
}
