// 月明轩. A pair of flats wraps around each shared staircase. Two
// further stacks of rooms project at the ends of the seven-storey block.
import {fitYue,yuePoint,yueApproach} from './yue-site.js';
import {hupanEnv} from './hupan-kit.js';
import {yueCrescents} from './yue-crescent.js';
import {yueWings} from './yue-wings.js';
import {makeYuePark} from './yue-park.js';

const ivory='#eeeae1',stone='#b6ac98',frame='#465957',trim='#e0ded3',iron='#596863';
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];

function shell({block,quad,rng},s){
  const {width,depth,bow,well,cut,foundation,seed}=s;
  const a=width/2,b=depth/2,top=2.96*(s.levels??7),c=a-cut;
  const rand=rng(seed),plaster=['#f5f3ec','#f2f1ea','#fbfaf4','#f5f3e9'][Math.floor(rand()*4)];
  const wall=(u,v,U,V)=>{
    const w=Math.hypot(u-U,v-V);
    function strip(lo,hi,colour,mat='plain'){
      quad(mat,[[u,lo,v],[U,lo,V],[U,hi,V],[u,hi,v]],colour,uv(w/3,(hi-lo)/3));
    }
    strip(foundation,.16,'#bdb3a3','pave');
    strip(.16,top,plaster);
    strip(top,top+.28,ivory);
  };
  const concrete=['#a09c92','#a7a59c','#918e82'][seed%3];
  const cap=(pts,y=top)=>quad('plain',pts.map(([u,v])=>[u,y,v]),concrete,pts.map(([u,v])=>[u/3,v/3]));
  cap([[-c,-well],[-c,well],[c,well],[c,-well]]);
  for(const sign of [-1,1]){
    const p=(x,z)=>[sign*x,sign*z];
    const end=[[-a,b],[a,b],[a,well],[c,well],[c,-well],[a,-well],[a,-b]];
    for(let j=1;j<end.length;j++)wall(...p(...end[j-1]),...p(...end[j]));
    cap([p(-a,well),p(-a,b),p(a,b),p(a,well)]);
    const H=sign>0?s.reachFront:s.reachBack;
    const edge=u=>b+H-1.39*(u/bow)**2;
    for(let j=0;j<12;j++){
      const u=bow*(j/6-1),U=bow*((j+1)/6-1);
      cap([p(u,b),p(u,edge(u)),p(U,edge(U)),p(U,b)]);
    }
    for(const side of [-1,1]){
      // Keep a gap between each slatted shade and the rear parapet.
      const w=a-bow,x=(a+bow)*side*.5;
      if(!s.levels)block(x,top+.26,sign*b,w+.05,.085,.21,trim);
      block(side*(a-.09),top,sign*(b+well)/2,.2,.33,b-well,ivory);
      block(side*(a-.09),top+.32,sign*(b+well)/2,.26,.08,b-well+.11,trim);
    }
  }
  if(s.levels===6)return;
  // Short rooftop stair enclosure, vents and two narrow ducts behind
  // the raised glazing. Keep equipment below the crescent shade.
  block(0,top,-.31,4.48,.78,2.69,'#ded8ca');
  block(0,top+.78,-.31,4.73,.12,2.94,'#c5beaf');
  for(const side of [-1,1]){
    block(0,top+.16,-.31+side*1.349,2.9,.48,.054,frame,'metal');
    for(let i=0;i<4;i++)block(0,top+.21+.1*i,-.31+side*1.39,2.9,.036,.073,trim);
    block(side*3.66,top,.03,2.84,.15,.37,'#b4b3a8','metal');
  }
}

export function porch({block,quad,windowBay},s,h){
  const {entry:t,depth,sill}=s,b=depth/2;
  const put=(x,y,z,w,H,d,c,m)=>block(t*x,y+h,t*z,w,H,d,c,m);
  const panel=(x,y,z,w,H,c,m='metal')=>{
    const p=(u,Y)=>[u*t,h+Y,z*t],l=x-w/2,r=x+w/2;
    quad(m,[p(l,y),p(r,y),p(r,y+H),p(l,y+H)],c);
  };
  // A deep open passage under the stair landings, with a glazed door
  // at the back. The entry is lower than the garden flat on steep plots.
  put(0,0,b+.075,2.82,2.54,.154,frame,'metal');
  for(const i of [-1,1]){
    panel(i*.51,.085,b+.17,.94,2.17,'#7a887f');
    panel(i*.51,.30,b+.18,.83,1.86,'#bed0c8','foyer');
    panel(i*1.212,.24,b+.17,.265,1.92,'#bbc5b9','foyer');
    put(i*.119,.82,b+.226,.034,.66,.06,'#cca96b','metal');
    put(i*1.409,0,sill-.235,.112,2.56,.29,stone);
    for(let k=0;k<4;k++)put(i*1.409,.3+k*.54,sill-.235,.126,.022,.302,trim);
  }
  panel(0,2.31,b+.172,2.64,.145,'#b9cec1','foyer');
  put(0,2.5,(sill+b)/2,2.943,.129,sill-b,ivory);
  put(0,2.464,(sill+b)/2,.62,.042,.34,'#fff2ca','white');
  put(0,2.6,sill-.1,3.15,.118,.5,trim);
  put(1.421,1.21,sill-.066,.168,.334,.072,frame,'metal');
  put(1.421,1.4,sill-.019,.104,.088,.03,'#7ba0aa','white');
  if(h< -1.93)windowBay(0,h+2.87,b,1.83,Math.min(1.55,-h-.64),3,trim,t);
}

export function yueWalk(local,s){
  const {block,quad,ground}=local,{depth,entry:t,sill,foundation}=s;
  const b=depth/2;
  const {width,grade,edge,flights,y0,end,h:finish}=yueApproach(s,ground,local.walls);
  porch(local,s,y0);
  block(0,foundation,t*(b+sill)/2,2.947,y0-foundation,sill-b,'#c3b7a5','pave');
  const surface=(u,y,v)=>[u*t,y,v*t];
  // Continue the stone facing along the flared join, including the
  // short return to the road. A fixed depth can leave daylight below
  // the downhill edge where the terrain drops away from the landing.
  const foot=([u,y,v])=>[u,Math.min(y,ground(...yuePoint(s,u,v))-s.base)-.32,v];
  const facing=(A,B)=>quad('plain',[foot(A),foot(B),B,A],stone);
  const strip=(l,r,v,V,y,Y,colour)=>{
    const p=[surface(l,y,v),surface(l,Y,V),surface(r,Y,V),surface(r,y,v)];
    quad('pave',p,colour,p.map(([x,,z])=>[x/1.5,z/1.5]));
  };
  for(const {v,V,h,Y,run,dy,steps} of flights){
    if(steps){
      for(let i=0;i<steps;i++){
        const z=v+run*(i+.5)/steps;
        const y=h+dy*(i+(dy>0?1:0))/steps;
        const bottom=Math.min(grade(-width,z),grade(width,z),y)-.37;
        block(0,bottom,t*z,2*width,y-bottom,run/steps+.003,stone,'pave');
        block(0,y-.032,t*(z-Math.sign(dy)*run/(steps*2)),2*width+.03,.035,.045,ivory);
      }
    }else{
      strip(-width,width,v,V,h,Y,'#c8b697');
      strip(-1.06,1.06,v,V,h+.007,Y+.007,'#a5a89b');
    }
    for(const side of [-1,1]){
      const x=width*side,A=surface(x,h,v),B=surface(x,Y,V);
      const raise=([u,y,z],d)=>[u,y+d,z];
      if(!steps)facing(A,B);
      if(steps){
        const u=t*x;
        for(const [z,y] of [[v,h],[V,Y]])block(u,y-.115,t*z,.056,.986,.056,iron,'metal');
        quad('metal',[raise(A,.82),raise(B,.82),raise(B,.88),raise(A,.88)],iron);
      }
    }
  }
  const bands=[-width,-1.06,0,1.06,width];
  const join=u=>surface(u,grade(u,edge(u)),edge(u));
  for(let j=0;j<4;j++){
    const l=bands[j],r=bands[j+1];
    const p=[surface(l,finish,end),join(l),join(r),surface(r,finish,end)];
    if(j===0)facing(p[0],p[1]);
    if(j===3)facing(p[2],p[3]);
    facing(p[1],p[2]);
    quad('pave',p,j===0||j===3?'#c8b697':'#a5a89b',p.map(([x,,z])=>[x/1.5,z/1.5]));
  }
}

export function gardenSpans(s,visit){
  // Break the short railings at the changes in level, keeping both
  // sides of the central stair and all of its landings clear.
  for(const sign of [-1,1])for(const side of [-1,1]){
    const v=sign*(s.depth/2+2.12),a=s.bow+.05,w=s.width/2-.06-a;
    const n=Math.ceil(w/2.15);
    for(let i=0;i<n;i++){
      const l=side*(a+w*i/n),r=side*(a+w*(i+1)/n);
      visit(l,r,v,w/n,i===n-1,yuePoint(s,l,v),yuePoint(s,r,v));
    }
  }
}

function gardens({ground,block,quad,walls},s){
  gardenSpans(s,(l,r,v,w,last,A,B)=>{
    const lo=ground(...A)-s.base,hi=ground(...B)-s.base,m=(l+r)/2;
    const y=Math.max(lo,hi)+.21,b=Math.min(lo,hi)-.18;
    block(m,b,v,w,y-b,.21,stone,'pave');
    block(m,y-.04,v,w,.075,.241,ivory);
    quad('walkupIron',[[l,y,v],[r,y,v],[r,y+.86,v],[l,y+.86,v]],iron,uv(w,1));
    block(m,y+.85,v,w,.046,.072,iron,'metal');
    block(l,y,v,.076,.92,.076,iron,'metal');
    if(last)block(r,y,v,.076,.92,.076,iron,'metal');
    walls.push([...A,...B]);
  });
}

// Both estates share a recessed stair, paired loggias and bowed end
// windows. Their floor counts, roof profiles and stairs differ.
export function bowedBlock(env,s,drawGardens=gardens){
  const {p}=s,local=hupanEnv(env,s);
  p.forEach((a,i)=>env.walls.push([...a,...p[(i+1)%p.length]]));
  shell(local,s);
  yueWalk(local,s);
  drawGardens(local,s);
  yueCrescents(local,s);
  yueWings(local,s);
  return local;
}

export function makeYue(env,records){
  const sites=records.map(s=>fitYue(s,env.ground));
  for(const s of sites){
    const {p,base}=s;
    env.tops.push({yue:s,p,st:1,name:'',floors:7,lo:base,top:base+21.7});
    bowedBlock(env,s);
  }
  return makeYuePark(env,sites);
}
