// C区. Each section is a pair of mirrored flats and the shared stair.
// U points east, V out towards the street, Y starts at the entrance.
import {terraceMosaic,offsetMosaic} from './abc-mosaic.js';
import {wallSeed} from './architecture.js';
import {entryHood,cquBay,photographedStreet,slotStair,stairLight} from './cqu-compact.js';
import {cquPoint} from './cqu-site.js';
import {plainFrom} from './cqu-gables.js';
import {brown,wearSheet,wearUV} from './facade-kit.js';
import {terraceColour,terraceHatch,terraceSurvey,tileRepair} from './cqu-roofs.js';

const white='#fafaf5',stone='#d3d1c7',shadow='#aca99f',silver='#a9acaa',steel='#414342';
// Open or behind dark glass in nearly every view, so the rooms stay dim.
const glass=[[.009,.013,.014],[.01,.012,.013],[.012,.016,.015],[.03,.042,.046]];
const one3=[1,1,1];
const lip=11.4,recess=10.86,shaft=1.04,fh=3.12,top=3*fh;
const uv=(w=1,h=1,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const one=uv(),room=uv(.247,.247,.0015,.0015);

function tools(env,s,wall){
  const {buf,lin,box}=env,angle=-Math.atan(s.slope);
  const point=(u,y,v)=>{
    const [x,z]=cquPoint(s,u,v);
    return [x,y+s.base,z];
  };
  const batches={},palette=new Map();
  const color=c=>{
    if(typeof c!=='string')return c;
    if(!palette.has(c))palette.set(c,lin(c));
    return palette.get(c);
  };
  const block=(u,y,v,w,h,d,c,m='plain')=>box(m,...point(u,y,v),w,h,d,color(c),angle);
  function panel(m,p,c,tex=one,id,shade){
    if(m==='bquTile'&&tex!==one)offsetMosaic(tex,s.seed);
    const P=p.map(a=>point(...a));
    if(s.side<0){
      P.reverse();tex=[tex[3],tex[2],tex[1],tex[0]];
      if(shade)shade=[shade[3],shade[2],shade[1],shade[0]];
    }
    const [a,b,,d]=P;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,l=Math.hypot(nx,ny,nz);
    const batch=batches[m]??=buf(m,s.x,s.z);
    batch.quad(...P,[nx/l,ny/l,nz/l],tex,color(c),id,shade);
  }
  const face=(x,v,X,V,y,Y,c,m=wall,t,id,shade)=>panel(m,
    [[x,y,v],[X,y,V],[X,Y,V],[x,Y,v]],c,t??uv(Math.hypot(X-x,V-v)/2.56,(Y-y)/2.56,x/2.56,y/2.56),id,shade);
  const front=(x,X,v,y,Y,c,m,t,id,shade)=>face(x,v,X,v,y,Y,c,m,t,id,shade);
  const flat=(x,X,v,V,y,c,m='plain')=>panel(m,
    [[x,y,v],[x,y,V],[X,y,V],[X,y,v]],c,uv((V-v)/3,(X-x)/3));
  function light(x,v,y,w,h,divisions,id,dir=1){
    // Bronze aluminium in most homes, a few since renewed in grey.
    const frame=id%5?brown:steel;
    const plane=(l,r,b,t,d,c,m,tex,k)=>front(x+dir*l,x+dir*r,v+dir*d,b,t,c,m,tex,k);
    const a=w/2,e=y+h;
    plane(-a,a,y,e,.009,frame,'metal');
    plane(.048-a,a-.048,y+.052,e-.052,.024,glass[id%4],'dquPane',room,id%65535);
    for(let i=1;i<divisions;i++){
      const u=w*i/divisions-a;
      plane(u-.022,u+.022,y,e,.042,frame,'metal');
    }
    if(h>1.45)plane(-a,a,e-.39,e-.35,.037,frame,'metal');
  }
  return {angle,wall,point,block,panel,face,front,flat,light};
}

function entry(k,s,c){
  const {front,face,block,flat,panel,light}=k;
  const e=11.33,top=s.floors*fh,h=s.pitched?top:10.28;
  const y=s.foundation-s.base;
  // Black lattice doors on nearly every street in May 2017. The bright
  // leaves were filmed on 十一街 and on some of the two storey homes.
  const dark=!s.pitched&&s.road!==261&&s.seed%11>0;
  const sheet=dark?'#1b1613':'#abb0ae',rod=dark?'#2e3132':silver,rim=dark?'#383c3d':white;
  front(-shaft,shaft,e,y,0,shadow,'pave');
  front(-shaft,shaft,e,2.44,h,c,k.wall,undefined,undefined,[.69,.71,.95,.94]);
  // The approach paving reaches the door itself.
  const hw=s.pitched?.77:.94;
  flat(-hw,hw,e,10.8,2.44,shadow);
  front(-hw,hw,10.8,0,2.44,sheet,'metal');
  for(const d of [-1,1]){
    const x=hw*d,X=d*shaft,mid=hw/2*d,leaf=hw/2-.043;
    front(Math.min(x,X),Math.max(x,X),e,0,2.44,c);
    face(x,d<0?e:10.8,x,d<0?10.8:e,0,2.44,stone);
    face(X,d<0?recess:e,X,d<0?e:recess,y,h,c);
    if(dark){
      // Two panels of slanting louvres in each leaf, a plain one between.
      for(const [b,t] of [[.14,.92],[1.4,2.2]])for(let i=0;i<7;i++){
        const h=b+(t-b-.3)*i/6.6,l=mid-leaf,r=mid+leaf,L=d<0?0:.27;
        panel('metal',[[l,h+L,10.826],[r,h+.27-L,10.826],[r,h+.315-L,10.826],[l,h+L+.045,10.826]],'#3d3229');
      }
      front(mid-leaf,mid+leaf,10.822,.96,1.36,'#262019','metal');
    }else front(mid-.327,mid+.327,10.817,.16,2.08,'#464847','foyer',one);
    if(!dark)for(let i=-3;i<=3;i++){
      const u=mid+i*.085;
      front(u-.009,u+.009,10.852,.16,2.08,rod,'metal');
    }
    // Inset grille and paired pull handles on the stainless
    // leaves in the entrance photograph. Keep the centre gap open.
    if(!dark)for(const u of [mid-.24,mid+.24])front(u-.014,u+.014,10.865,.32,1.87,rim,'metal');
    if(!dark)for(const h of [.32,1.85])front(mid-.253,mid+.253,10.867,h,h+.026,rim,'metal');
    block(d*.045,1.125,10.839,.03,.263,.074,'#e0e0db','metal');
    if(s.pitched){
      // The doors along lower 五街 have short paired red papers.
      if(s.seed%4)front(d*.902-.062,d*.902+.062,e+.026,.17,2.34,'#9c291c','plain');
      continue;
    }
    const l=d*.93-.075,r=l+.15;
    front(l,r,e+.072,2.87,h,white);
    for(const u of [l,r])face(u,e,u,e+.072,2.87,h,stone);
    flat(l,r,e,e+.072,h,stone);
  }
  if(!dark)front(-.71,.71,10.817,2.16,2.39,'#aab5b1','foyer',one);
  front(.06-hw,hw-.06,10.873,1.01,1.057,rod,'metal');
  front(.38,.664,10.85,2.305,2.375,steel,'metal');
  entryHood(s,panel);
  if(s.pitched){
    flat(-shaft,shaft,recess,e,top,stone);
    light(0,e,3.64,1.12,1.45,2,wallSeed(s.seed,1));
    block(0,5.12,e+.201,1.19,.102,.486,stone);
    if(s.seed%4)front(-.715,.715,10.874,2.235,2.39,'#9c291c','plain');
    return;
  }
  if(slotStair(s))stairLight(front,e);
  else{
    for(let j=0;j<2;j++)light(0,e,3.9+j*fh,.976,1.19,1,wallSeed(s.seed,1,j));
    front(-.475,.475,e+.009,8.365,9.019,'#292d2e','metal');
    for(let i=0;i<7;i++)front(-.475,.475,e+.024,8.39+i*.092,8.416+i*.092,steel,'metal');
  }
  front(shaft,-shaft,recess,top,h,stone);
  flat(-shaft,shaft,recess,e,h,c);
  if(s.n>=17){
    const low=h+.014,high=h+.464;
    const p=[[-1.14,low,11.62],[-.045,high,e],[.045,high,e],[1.14,low,11.62]];
    panel('tile',p,[1.33,.86,.67],[[0,0],[.41,.24],[.45,.24],[.86,0]]);
    panel('tile',[[-.045,high,recess],[-.045,high,e],[.045,high,e],[.045,high,recess]],white);
    block(0,low-.085,11.216,2.3,.09,.82,stone);
    for(const d of [-1,1]){
      const X=d*1.14,U=.045*d;
      panel('tile',[[X,low,11.62],[X,low,10.86],[U,high,10.86],[U,high,e]],white);
      panel(k.wall,[[X,low-.01,recess],[0,low-.01,recess],[0,high,recess],[X,low+.001,recess]],c);
    }
  }
}

// The arch is cut right through the loggia wall. Its front mosaic and
// shaded intrados meet the straight jambs at the spring line.
function arch(k,l,r,y,Y,c,seed){
  const {panel,wall}=k;
  const radius=(r-l)/2,mid=l+radius,rise=Math.min(1.36,radius*.88);
  function arc(i){
    const a=Math.PI*i/14;
    return [mid-radius*Math.cos(a),y+rise*Math.sin(a)];
  }
  const rain=i=>.49+.52*(wallSeed(seed,73,i)%33)/32;
  for(let i=0;i<14;i++){
    const [x,h]=arc(i),[X,H]=arc(i+1);
    const p=[[x,h,lip],[X,H,lip],[X,Y,lip],[x,Y,lip]];
    panel(wall,p,c,p.map(([u,b])=>[u/2.56,b/2.56]),undefined,[.96,.96,rain(i+1),rain(i)]);
    panel(wall,[[x,h,lip-.245],[X,H,lip-.245],[X,H,lip],[x,h,lip]],stone,
      uv(Math.hypot(X-x,H-h)/2.56,.07),undefined,[.29,.29,.83,.83]);
  }
}

// A half round slab faced with mosaic shelters each garden door from 九街 on,
// about a metre deep and dark with age on top. The slot rows north of there
// have only a straight drip edge. Stops: docs/cqu-verges.md.
function brow(k,l,r,seed,slot){
  const {face,panel}=k;
  face(l,lip,l,lip+.01,fh-.29,fh+.048,stone);
  face(r,lip+.01,r,lip,fh-.29,fh+.048,stone);
  const p=i=>[l+(r-l)*i/8,lip+(slot?.065:1.02*Math.sin(i*Math.PI/8)**.8)+.01];
  const age=(wallSeed(seed,6)%19)/18;
  const runoff=i=>.075+.34*age+wallSeed(seed,12,i)%40/100;
  for(let i=0;i<8;i++){
    const [u,v]=p(i),[U,V]=p(i+1);
    if(slot&&i)continue;
    if(slot)face(l,v,r,v,fh-.13,fh+.048,'#d3d1c8','dquTrim',uv(.9,.23,0,.01+.25*(seed%4)),
      undefined,[.31+.56*age,.31+.56*age,runoff(1),runoff(0)]);
    else face(u,v,U,V,fh-.4,fh+.048,'#b9b9b2',k.wall,undefined,
      undefined,[.9,.9,.3+.5*runoff(i+1),.3+.5*runoff(i)]);
    for(const y of [fh-(slot?.13:.4),fh+.048]){
      const q=slot?[[l,y,lip],[l,y,v],[r,y,v],[r,y,lip]]:[[u,y,lip],[u,y,v],[U,y,V],[U,y,lip]];
      panel('white',y<fh?q.reverse():q,y<fh?slot?shadow:'#b9b8b0':slot?stone:'#77766f');
    }
  }
}

// Washing on the inside of an open loggia, as in the photo of 十一街.
// Split the cloth at the centre fold. The top edge meets the wall-to-wall
// rod, and both ends are well behind the curve of the arch.
function washing(k,a,b,sill,seed){
  const t=sill+1.21,v=lip-.61;
  k.front(a,b,v,t-.027,t,steel,'metal');
  const count=Math.min(Math.floor((b-a)/.44),3+seed%4);
  const start=a+.23+((b-a)-count*.44)*(seed%23)/22;
  const dyes=['#e3e1d6','#7389a1','#3d474d','#ceada9','#476d73','#c7b299','#373e65','#993e3b'];
  for(let i=0;i<count;i++){
    const n=wallSeed(seed,4,i),u=start+.44*i,h=.56+.31*(n%19)/18;
    const cell=n%4,dye=dyes[(n>>3)%8],z=v+.044+.058*(n%7)/6;
    for(const j of [-1,1]){
      const l=u+Math.min(0,j)*.208,r=l+.208;
      const left=j<0?v-.038:z,right=j<0?z:v-.038;
      k.panel('cloth',[[l,t-h,left],[r,t-h,right],[r,t,v],[l,t,v]],dye,
        uv(.122,.887,cell*.25+(j<0?.003:.125),.063));
    }
  }
}

function loggia(k,s,l,r,c,id,rnd){
  const {light,flat,face,front}=k;
  const a=l+.175,b=r-.175,w=b-a,x=(a+b)/2;
  const south=s.n>=17,archFloor=slotStair(s)?-1:south||s.pitched?1:2,back=9.31;
  const top=s.floors*fh;
  const foot=s.foundation-s.base;
  front(l,r,lip,foot,0,shadow,'pave');
  let open=false;
  face(a,lip,a,back,0,top,c,k.wall,undefined,undefined,[.9,.26,.26,.9]);
  face(b,back,b,lip,0,top,c,k.wall,undefined,undefined,[.26,.9,.9,.26]);
  front(l,a,lip,0,top,c);
  front(b,r,lip,0,top,c);
  for(let j=0;j<s.floors;j++){
    const y=j*fh,arched=archFloor===j;
    const enclosed=!j||rnd()<(south||s.pitched ? .68 : .27);
    const v=enclosed?lip-.289:back;
    const sill=y+(j ? .905 : .036),head=y+fh-.175;
    if(enclosed)front(a,b,v,sill,head,'#4a3b31','metal');
    light(x,v,enclosed?sill:y+.025,w-.027,head-(enclosed?sill:y+.025),w>3.5?4:3,
      wallSeed(s.seed,id,j));
    // Glazing and the full-width sill close the balcony to the street.
    // Only open balconies expose the floor and inner parapet face.
    if(!enclosed){
      open=true;
      flat(a,b,back,lip,y,stone,'pave');
    }
    flat(a,b,lip,back,head,'#8c8b81');
    if(j){
      // Rain collects on the upstand, especially below the corners.
      const stain=wallSeed(s.seed,id,j)%37/100;
      front(a,b,lip,y,sill,c,k.wall,undefined,undefined,[.99,.98,.54+stain,.85-.47*stain]);
      if(!enclosed)front(b,a,lip-.293,y,sill,stone);
      flat(a,b,lip-.293,lip,sill,stone);
    }else{
      front(a,b,lip,0,sill,c);
      flat(a,b,v,lip,sill,stone);
      // Folding metal grille across some garden doors. The frame is
      // inside the curved projecting brow and clear of the glass.
      if(wallSeed(s.seed,id,11)%3===0){
        const count=Math.ceil(w/.135),z=lip-.105;
        for(let i=1;i<count;i++){
          const t=a+i*w/count;
          front(t-.011,t+.011,z,sill,head,silver,'metal');
        }
        for(const h of [sill,.98,1.89,head-.042])front(a,b,z+.012,h,h+.042,steel,'metal');
      }
    }
    if(arched){
      arch(k,a,b,head-1.47,y+fh,c,id+s.seed);
      if(enclosed)front(a,b,v+.051,y+1.885,y+1.951,steel,'metal');
    }
    else front(a,b,lip,head,y+fh,c);
    if(archFloor<0&&j){
      front(a,b,lip+.045,head,head+.07,shadow);
      front(a,b,lip+.04,head+.07,head+.156,white);
      flat(a,b,lip+.045,lip,head,shadow);
    }
    const rail=wallSeed(s.seed,id+21,j);
    if(j&&!enclosed&&rail%7<2)washing(k,a,b,sill,rail);
    if(south&&j===2&&!enclosed&&rail%3!==0){
      const v=lip-.094;
      front(a,b,v,sill+.212,sill+.24,silver,'metal');
      for(let i=0;i<6;i++){
        const l=a+.071+(w-.165)*i/5;
        front(l,l+.023,v,sill,sill+.212,steel,'metal');
      }
    }
    if(j&&!enclosed&&rnd()<.4){
      const pot=x+(rnd()-.5)*(w-.96);
      k.block(pot,sill-.03,lip-.153,.74,.199,.283,'#a0694b');
      for(let i=-1;i<=1;i++){
        const U=pot+i*.195,col=rnd()*4|0;
        front(U-.176,U+.176,lip-.162+i*.043,sill+.141,sill+.48+rnd()*.24,[1,1,1],
          'dquFoliage',uv(.243,.486,.25*col+.003,.506));
      }
    }
  }
  if(open)front(l,r,back,0,top,'#878681');
  if(!s.pitched)brow(k,a,b,id+s.seed,slotStair(s));
}

// Save whole uninterrupted panels wherever neighbouring homes meet.
// Only the exposed wedge above a lower roof and the staggered plinth
// need closing at a shared party wall.
function exterior(k,s,env,d,c,rnd){
  const {angle,point,light,face,flat,block}=k;
  const a=s.width/2,foot=s.foundation-s.base,top=s.floors*fh;
  const next=d<0?s.westBase:s.eastBase,free=d<0?s.first:s.last;
  const id=d+7,wide=a>5.53;
  const {u,U,l:X,r:R}=cquBay(s,d);
  loggia(k,s,X,R,c,id,rnd);
  const outer=(x,v,t,V,b=foot,Y=top,shade)=>{
    const p=d>0?[x,v,t,V]:[-t,V,-x,v];
    face(...p,b,Y,c,k.wall,undefined,undefined,shade);
  };
  for(const [x,t] of [[shaft,u],[U,a]]){
    outer(x,recess,t,recess);
    const gap=t-x;
    if(gap<.5)continue;
    const mid=(x+t)*d/2;
    if(!wide){
      block(mid,foot,recess+.037,.075,top-foot,.078,'#bdbfbb','metal');
      continue;
    }
    const m=rnd()>.49?1:-1;
    // Short ceramic ledges alternating with small bathroom windows.
    const w=Math.min(1.81,gap-.2);
    for(let j=0;j<s.floors;j++){
      const y=j*fh,seed=wallSeed(s.seed,id+6,j);
      const ac=j>0?rnd()<(photographedStreet(s)?.425:.34):
        photographedStreet(s)&&s.side<0&&seed%6===0;
      const H=y+(ac ? .73 : .88);
      light(mid,recess,H,w,ac?1.02:1.52,2,seed);
      const x=mid+m*(w-.95)*.44;
      block(x,y+(ac ? 1.907 : 2.48),recess+.22,.983,.092,.49,stone);
      if(ac&&env.fits&&wearSheet(env))k.front(x-.55,x+.55,recess+.011,y-1,y+.7,one3,'cquWear',wearUV(0,seed&1));
      if(ac&&env.fits)env.fits.push([3,...point(x,y+2.347,recess+.009),
        angle+(s.side<0?Math.PI:0),1,1,seed%3?[.76,.77,.71]:[.6,.61,.56]]);
    }
  }
  outer(u,recess,u,lip);
  outer(U,lip,U,recess);
  const side=a*d;
  if(free){
    outer(a,recess,a,0,foot,top,[.53,.53,1,1]);
    // Downpipe carried around the end, just behind the last slider.
    const edge=(u,w)=>d>0?[u,3.73+w,u,3.73-w]:[u,3.73-w,u,3.73+w];
    const rise=s.pitched?top:top+.52;
    block(side+.055*d,foot,9.9,.1,rise-foot,.099,'#b4b4a9','metal');
    for(let j=plainFrom(s,d);j<s.floors;j++){
      const y=j*fh;
      face(...edge(side+.01*d,.558),y+1.225,y+2.53,steel,'metal');
      face(...edge(side+.026*d,.52),y+1.24,y+2.49,
        glass[(id+j)%4],'dquPane',room,wallSeed(s.seed,id+8,j)%65535);
      face(...edge(side+.045*d,.018),y+1.24,y+2.49,steel,'metal');
      block(side+.041*d,y+1.153,3.73,.19,.088,1.18,stone);
    }
  }else{
    if(next<s.base)outer(a,recess,a,0,top+next-s.base,top);
    outer(a-.012,recess,a-.012,0,foot,0);
  }
  outer(a,0,0,0);
  const pipe=.518*a*d;
  block(pipe,foot,-.043,.097,top+(s.pitched ? 0 : .42)-foot,.091,'#c7c6bc','metal');
  for(let j=0;j<s.floors;j++){
    const seed=wallSeed(s.seed,id+10,j),y=j*fh;
    light(d*a*.258,0,y+.84,Math.min(2.13,a*.374),1.58,2,seed,-1);
    light(d*a*.739,0,y+1.39,Math.min(1.36,a*.317),.873,2,seed+1,-1);
  }
  if(!wide&&env.fits&&rnd()<.33){
    const x=d*a*.737;
    env.fits.push([3,...point(x,5.843,-.011),angle+(s.side>0?Math.PI:0),1,1,[.84,.84,.79]]);
  }
  // Behind the roof upstand, cover the thin front projections and
  // the loggia ceiling. On the narrower rows the edge steps in.
  flat(X,R,recess,lip,top,'#bbbab0',k.wall);
  if(!s.pitched){
    const coping=(x,v,t,V)=>{
      outer(x,v,t,V,top,top+.652,[1,1,.72,.72]);
      const du=Math.sign(V-v)*.165,dv=Math.sign(x-t)*.165;
      outer(t+du,V+dv,x+du,v+dv,top,top+.652,[.41,.41,.91,.91]);
      const p=[[x,v],[x+du,v+dv],[t+du,V+dv],[t,V]];
      if(d>0)p.reverse();
      k.panel('white',p.map(([u,z])=>[d*u,top+.652,z]),stone);
    };
    if(s.n<=8||s.n>=17){
      coping(shaft,recess,u,recess);
      coping(u,recess,u,lip);
      coping(u,lip,U,lip);
      coping(U,lip,U,recess);
      coping(U,recess,a,recess);
    }else{
      coping(shaft,recess,a,recess);
    }
    coping(a,0,0,0);
    if(free||next<s.base||d===1&&next===s.base)coping(a,recess,a,0);
  }
}

function pitched(k,s,rnd){
  const {front,block,panel,flat}=k,a=s.width/2,top=s.floors*fh;
  const ridge=5.68,high=top+1.624,repair=tileRepair(s);
  flat(-a,a,11.56,-.116,top-.095,stone);
  // At the shallow angle across the track, the pale firebreaks are
  // distinct from the weathered orange-brown tiles in the aerial.
  const clay=[.47+rnd()*.23,.54+rnd()*.15,.55+rnd()*.12];
  for(const d of [-1,1]){
    const v=d<0?-.116:11.56;
    const left=-a*d,right=a*d;
    const slope=(l,r,material,tint)=>{
      const u=(l-left)*d/2.43,U=(r-left)*d/2.43;
      panel(material,[[l,high,ridge],[l,top,v],[r,top,v],[r,high,ridge]],
        tint,[[u,2.39],[u,0],[U,0],[U,2.39]]);
    };
    if(repair){
      const [side,tint]=repair;
      for(const [l,r] of [[left,0],[0,right]]){
        const changed=(l+r)*side>0;
        slope(l,r,changed?'metal':'tile',changed?tint:clay);
      }
    }else slope(left,right,'tile',clay);
    front(left,right,v,top-.095,top,white);
    for(const x of [-a,a]){
      const end=d<0?0:recess;
      k.face(x,v,x,end,top-.095,top,stone);
    }
    for(const side of [-1,0,1]){
      const x=side*(a-.056);
      // Pale firebreaks separating the two slopes of each dwelling.
      const strip=(x,h)=>[x,top+h,v];
      const peak=(x,h)=>[x,high+h,ridge];
      const l=x-.056*d,r=x+.056*d;
      panel(k.wall,[peak(l,.11),strip(l,.11),strip(r,.11),peak(r,.11)],stone,uv(.05,2.41));
      front(l,r,v,top,top+.11,stone);
      for(const u of [l,r]){
        const outside=side&&Math.abs(u)>a-.01;
        const next=side<0?s.westBase:s.eastBase;
        if(outside&&next!=null&&next>=s.base)continue;
        const low=outside?top:top-.002;
        const base=outside?low:high-.002;
        panel(k.wall,[[u,low,v],[u,base,ridge],peak(u,.11),strip(u,.11)],white,uv(2.41,.48));
      }
    }
  }
  block(0,high-.065,ridge,s.width-.13,.153,.209,'#ae6549');
}

function terrace(k,s,rnd){
  const {block,panel}=k,a=s.width/2;
  // The slab in the aerial is dull grey with a dark line running
  // inside the pale upstand. Keep one continuous texture across it.
  const seed=wallSeed(s.seed,34);
  const color=terraceColour(s);
  // Four mitred margins share their inner corners with the centre.
  const slab=(x,v)=>[[-x,top,v],[-x,top,recess-v],[x,top,recess-v],[x,top,v]];
  const outer=slab(a,0),inner=slab(a-.64,.57);
  const pave=(p,shade)=>panel('lane',p,color,p.map(([x,,v])=>[v/4.8+(seed%29)/29,x/4.8]),undefined,shade);
  pave(inner);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    pave([outer[i],outer[j],inner[j],inner[i]],[.35,.35,1,1]);
  }
  // Square hatch above the stair, usually nearer the street on the
  // broadest rows. Each canopy covers just one side of a stair.
  const survey=terraceSurvey(s),z=terraceHatch(s);
  const curb=top+.18+.012*(seed%7),half=.46+.021*((seed>>6)%5);
  block(0,top,z,1.37,curb-top,1.24,seed%3?stone:'#b3afa0');
  // A recessed pane inside a turned-up rim. The taper gives the lid
  // a dark reveal even where the sun is almost directly overhead.
  const ring=(i,d,h)=>[(i>1?1:-1)*(half+d),curb+h,z+((i+1)%4<2?-1:1)*(half+d-.056)];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    panel('metal',[ring(i,.047,0),ring(j,.047,0),ring(j,.047,.07),ring(i,.047,.07)],shadow);
    panel('metal',[ring(i,.047,.07),ring(j,.047,.07),ring(j,0,.016),ring(i,0,.016)],silver,one,undefined,[1,1,.44,.44]);
  }
  const pane=['#585c5a','#464742','#566364','#75766d','#393d39'][(seed>>4)%5];
  panel('metal',[0,1,2,3].map(i=>ring(i,0,.016)),pane,one,undefined,[.51,.85,1,.68]);
  // Always consume the original per-section draws. A cloudy or
  // otherwise unresolved half keeps its existing extension.
  const generated=rnd()<=.49?{
    side:rnd()<.5?-1:1,opaque:rnd()<.61,
    tint:['#e9e6d9','#d3d1c7','#d7dfe1','#e3ddcd','#976654','#678594'][rnd()*6|0]
  }:null;
  for(const side of [-1,1]){
    const previous=generated?.side===side?generated:null;
    const mark=survey?.[side<0?'west':'east']??'?';
    if(mark==='.'||(mark==='?'&&!previous))continue;
    roofCover(k,s,side,mark==='?'?previous.tint:mark,previous?.opaque);
  }
}

function roofCover(k,s,side,tint,opaque){
  const {block,face,panel}=k,a=s.width/2;
  const x=(.56*a)*side,w=.77*a;
  const l=x-w*.5,r=x+w*.5,h=top+1.86;
  if(opaque){
    face(r,.8,l,.8,top,h,shadow);
    face(l,.8,l,9.91,top,h,stone);
    face(r,9.91,r,.8,top,h,stone);
    k.front(l,r,9.91,top,h,white);
    k.light(x,9.91,top+.81,w-.42,.856,3,wallSeed(s.seed,23));
  }else{
    for(const u of [l,r])for(const v of [.8,9.91])block(u,top,v,.062,h-top,.062,silver,'metal');
    // Recessed square-section frame under the opal sheet. Two intermediate
    // members are visible from the street through the end of the canopy.
    for(const v of [.8,3.84,6.88,9.91])k.front(l,r,v,h-.085,h,shadow,'metal');
    for(const u of [l,r])face(u,.8,u,9.91,h-.085,h,steel,'metal');
  }
  block(x,h,5.355,w+.173,.09,9.36,tint,'metal');
  const count=Math.ceil(w/.82);
  for(let i=1;i<count;i++){
    const t=l+i*w/count;
    panel('metal',[[t,h+.104,.72],[t,h+.104,10.01],[t+.036,h+.104,10.01],[t+.036,h+.104,.72]],'#858780');
  }
}

export function cquBlock(env,s){
  const k=tools(env,s,terraceMosaic(env)),rnd=env.rng(s.seed);
  const c=['#e2e4e4','#f1f2f1','#d2d5d5','#dcdfdf'][rnd()*4|0];
  entry(k,s,c);
  if(s.pitched&&env.fits&&s.seed%3)env.fits.push([3,...k.point(0,5.573,11.339),
    k.angle+(s.side<0?Math.PI:0),1,1,[.76,.77,.71]]);
  for(const d of [-1,1])exterior(k,s,env,d,c,rnd);
  if(s.pitched)pitched(k,s,rnd);
  else terrace(k,s,rnd);
}
