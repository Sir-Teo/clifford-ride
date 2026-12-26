// C区. Each section is a pair of mirrored flats and the shared stair.
// U points east, V out towards the street, Y starts at the entrance.
import {terraceMosaic,offsetMosaic} from './abc-mosaic.js';
import {wallSeed} from './architecture.js';
import {cquPoint} from './cqu-site.js';
import {terraceSurvey,tileRepair} from './cqu-roofs.js';

const white='#fafaf5',stone='#d3d1c7',shadow='#aca99f',silver='#a9acaa',steel='#414342';
const glass=[[.035,.055,.061],[.034,.043,.047],[.048,.068,.064],[.042,.055,.062]];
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
  function panel(m,p,c,tex=one,id){
    if(m==='bquTile'&&tex!==one)offsetMosaic(tex,s.seed);
    const P=p.map(a=>point(...a));
    if(s.side<0){P.reverse();tex=[tex[3],tex[2],tex[1],tex[0]]}
    const [a,b,,d]=P;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,l=Math.hypot(nx,ny,nz);
    const batch=batches[m]??=buf(m,s.x,s.z);
    batch.quad(...P,[nx/l,ny/l,nz/l],tex,color(c),id);
  }
  const face=(x,v,X,V,y,Y,c,m=wall,t,id)=>panel(m,
    [[x,y,v],[X,y,V],[X,Y,V],[x,Y,v]],c,t??uv(Math.hypot(X-x,V-v)/2.56,(Y-y)/2.56,x/2.56,y/2.56),id);
  const front=(x,X,v,y,Y,c,m,t,id)=>face(x,v,X,v,y,Y,c,m,t,id);
  const flat=(x,X,v,V,y,c,m='plain')=>panel(m,
    [[x,y,v],[x,y,V],[X,y,V],[X,y,v]],c,uv((V-v)/3,(X-x)/3));
  function light(x,v,y,w,h,divisions,id,dir=1){
    const frame=id%2?steel:'#49443e';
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
  const e=11.33,h=s.pitched?top:10.28;
  const y=s.foundation-s.base;
  front(-shaft,shaft,e,y,0,shadow,'pave');
  front(-shaft,shaft,e,2.44,h,c);
  // The approach paving reaches the door itself.
  flat(-.77,.77,e,10.8,2.44,shadow);
  front(-.77,.77,10.8,0,2.44,'#555b58','metal');
  for(const d of [-1,1]){
    const x=.77*d,X=d*shaft,mid=.383*d;
    front(Math.min(x,X),Math.max(x,X),e,0,2.44,c);
    face(x,d<0?e:10.8,x,d<0?10.8:e,0,2.44,stone);
    face(X,d<0?recess:e,X,d<0?e:recess,y,h,c);
    front(mid-.327,mid+.327,10.817,.19,2.08,'#657572','foyer',one);
    for(let i=-3;i<=3;i++){
      const u=mid+i*.085;
      front(u-.009,u+.009,10.852,.19,2.08,silver,'metal');
    }
    block(d*.094,.87,10.899,.029,.48,.085,'#ccb387','metal');
    block(d*.93,2.87,e+.015,.15,h-2.87,.114,white);
  }
  front(-.71,.71,10.817,2.16,2.39,'#aab5b1','foyer',one);
  front(-.71,.71,10.854,.91,.966,silver,'metal');
  // Little pitched canopy over the steel grille.
  panel('tile',[[-1.21,2.91,e],[-1.21,2.5,11.74],[1.21,2.5,11.74],[1.21,2.91,e]],
    [1.27,.92,.78],[[0,.24],[0,0],[.86,0],[.86,.24]]);
  block(0,2.416,11.315,2.46,.086,.862,stone);
  front(1.21,-1.21,e-.004,2.5,2.91,stone);
  for(const d of [-1,1]){
    const x=1.21*d;
    panel(k.wall,[[x,2.5,11.74],[x,2.5,e],[x,2.91,e],[x,2.515,11.74]],c);
  }
  for(let j=0;j<2;j++)light(0,e,3.035+j*fh,.976,1.19,1,wallSeed(s.seed,1,j));
  front(-.475,.475,e+.009,8.365,9.019,'#292d2e','metal');
  for(let i=0;i<7;i++)front(-.475,.475,e+.024,8.39+i*.092,8.416+i*.092,steel,'metal');
  if(s.pitched){
    flat(-shaft,shaft,recess,e,top,stone);
    return;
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
function arch(k,l,r,y,Y,c){
  const {panel,wall}=k;
  const radius=(r-l)/2,mid=l+radius,rise=Math.min(1.36,radius*.88);
  function arc(i){
    const a=Math.PI*i/14;
    return [mid-radius*Math.cos(a),y+rise*Math.sin(a)];
  }
  for(let i=0;i<14;i++){
    const [x,h]=arc(i),[X,H]=arc(i+1);
    const p=[[x,h,lip],[X,H,lip],[X,Y,lip],[x,Y,lip]];
    panel(wall,p,c,p.map(([u,b])=>[u/2.56,b/2.56]));
    panel(wall,[[x,h,lip-.245],[X,H,lip-.245],[X,H,lip],[x,h,lip]],stone,
      uv(Math.hypot(X-x,H-h)/2.56,.07));
  }
}

// Projecting, rounded concrete drip edge over the garden sliders.
function brow(k,l,r,seed){
  const {face,panel}=k;
  face(l,lip,l,lip+.01,fh-.29,fh+.048,stone);
  face(r,lip+.01,r,lip,fh-.29,fh+.048,stone);
  const p=i=>[l+(r-l)*i/8,lip+.337*Math.sin(i*Math.PI/8)+.01];
  for(let i=0;i<8;i++){
    const [u,v]=p(i),[U,V]=p(i+1);
    face(u,v,U,V,fh-.29,fh+.048,'#e4e2da','dquTrim',uv(.102,.23,i*.102,.01+.25*(seed%4)));
    for(const y of [fh-.29,fh+.048]){
      const q=[[u,y,lip],[u,y,v],[U,y,V],[U,y,lip]];
      panel('white',y<fh?q.reverse():q,y<fh?shadow:stone);
    }
  }
}

function loggia(k,s,l,r,c,id,rnd){
  const {light,flat,face,front}=k;
  const a=l+.175,b=r-.175,w=b-a,x=(a+b)/2;
  const south=s.n>=17,archFloor=south?1:2,back=9.31;
  const foot=s.foundation-s.base;
  front(l,r,lip,foot,0,shadow,'pave');
  front(l,r,back,0,top,'#dfdfd8');
  face(a,lip,a,back,0,top,c);
  face(b,back,b,lip,0,top,c);
  front(l,a,lip,0,top,c);
  front(b,r,lip,0,top,c);
  for(let j=0;j<3;j++){
    const y=j*fh,arched=archFloor===j;
    const enclosed=!j||rnd()<(south ? .68 : .27);
    const v=enclosed?lip-.289:back;
    const sill=y+(j ? .905 : .036),head=y+fh-.175;
    if(enclosed)front(a,b,v,sill,head,'#59615e','metal');
    light(x,v,enclosed?sill:y+.025,w-.027,head-(enclosed?sill:y+.025),w>3.5?4:3,
      wallSeed(s.seed,id,j));
    flat(a,b,back,lip,y,stone,'pave');
    flat(a,b,lip,back,head,shadow);
    if(j){
      front(a,b,lip,y,sill,c);
      front(b,a,lip-.293,y,sill,stone);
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
      arch(k,a,b,head-1.47,y+fh,c);
      if(enclosed)front(a,b,v+.051,y+1.885,y+1.951,steel,'metal');
    }
    else front(a,b,lip,head,y+fh,c);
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
  brow(k,a,b,id+s.seed);
}

// Save whole uninterrupted panels wherever neighbouring homes meet.
// Only the exposed wedge above a lower roof and the staggered plinth
// need closing at a shared party wall.
function exterior(k,s,env,d,c,rnd){
  const {angle,point,light,front,face,flat,block}=k;
  const a=s.width/2,foot=s.foundation-s.base;
  const next=d<0?s.westBase:s.eastBase,free=d<0?s.first:s.last;
  const id=d+7,wide=a>5.53;
  const span=Math.min(4.19,(a-shaft)*(wide ? .657 : .812));
  const atStair=s.n>=17;
  const u=atStair?shaft+.11:a-span-.18,U=u+span;
  const X=d<0?-U:u,R=d<0?-u:U;
  loggia(k,s,X,R,c,id,rnd);
  const outer=(x,v,t,V,b=foot,Y=top)=>{
    const p=d>0?[x,v,t,V]:[-t,V,-x,v];
    face(...p,b,Y,c);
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
    for(let j=0;j<3;j++){
      const y=j*fh,seed=wallSeed(s.seed,id+6,j);
      const ac=j>0&&rnd()<.34;
      const H=y+(ac ? .73 : .88);
      light(mid,recess,H,w,ac?1.02:1.52,2,seed);
      const x=mid+m*(w-.95)*.44;
      block(x,y+(ac ? 1.907 : 2.48),recess+.22,.983,.092,.49,stone);
      if(ac&&env.fits)env.fits.push([3,...point(x,y+2.347,recess+.009),
        angle+(s.side<0?Math.PI:0),1,1,[.9,.91,.86]]);
    }
  }
  outer(u,recess,u,lip);
  outer(U,lip,U,recess);
  const side=a*d;
  if(free){
    outer(a,recess,a,0);
    for(let j=0;j<3;j++){
      const y=j*fh;
      face(side+.012*d,d>0?4.25:3.21,side+.012*d,d>0?3.21:4.25,y+1.24,y+2.49,
        glass[(id+j)%4],'dquPane',room,wallSeed(s.seed,id+8,j)%65535);
      block(side+.041*d,y+1.153,3.73,.19,.088,1.18,stone);
    }
  }else{
    if(next<s.base)outer(a,recess,a,0,top+next-s.base,top);
    outer(a-.012,recess,a-.012,0,foot,0);
  }
  outer(a,0,0,0);
  const pipe=.518*a*d;
  block(pipe,foot,-.043,.097,top+(s.pitched ? 0 : .42)-foot,.091,'#c7c6bc','metal');
  for(let j=0;j<3;j++){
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
  flat(X,R,recess,lip,top,stone,'pave');
  if(!s.pitched){
    const coping=(x,v,t,V)=>{
      outer(x,v,t,V,top,top+.652);
      const du=Math.sign(V-v)*.123,dv=Math.sign(x-t)*.123;
      outer(t+du,V+dv,x+du,v+dv,top,top+.652);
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
  const {front,block,panel,flat}=k,a=s.width/2;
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
  const {block,flat}=k,a=s.width/2;
  const color=['#77756c','#867f71','#757675','#716e67'][s.seed%4];
  flat(-a,a,0,recess,top,color,'pave');
  // Square hatch above the stair, usually nearer the street on the
  // broadest rows. Each canopy covers just one side of a stair.
  const survey=terraceSurvey(s),z=survey?.hatch??(s.n>=9&&s.n<=11?8.42:5.36);
  block(0,top,z,1.37,.21,1.24,stone);
  block(0,top+.21,z,1.147,.048,1.03,'#424341','metal');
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
  }
  block(x,h,5.355,w+.173,.09,9.36,tint,'metal');
  for(let i=1;i<w/.76;i++){
    const t=l+i*.76;
    panel('metal',[[t,h+.103,.72],[t,h+.103,10.01],[t+.027,h+.103,10.01],[t+.027,h+.103,.72]],silver);
  }
}

export function cquBlock(env,s){
  const k=tools(env,s,terraceMosaic(env)),rnd=env.rng(s.seed);
  const c=['#dbd8cf','#edece4','#c3c3ba','#d1cfc8'][rnd()*4|0];
  entry(k,s,c);
  for(const d of [-1,1])exterior(k,s,env,d,c,rnd);
  if(s.pitched)pitched(k,s,rnd);
  else terrace(k,s,rnd);
}
