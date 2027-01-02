// Broad southern roofs between 九街 and 一街. One roof spans the whole
// block. Each side has a pair of independently finished entrances.
import {wallSeed} from './architecture.js';
import {ninthPorch,onNinth} from './garden-ninth.js';
import {sixthVerandas} from './garden-sixth.js';
import {seventhCovers} from './garden-seventh-covers.js';
import {dquPlants} from './dqu-plants.js';

// Solar hot-water unit. The absorber tilts south on both sides of the
// ridge. The rack legs reach the roof individually, including on the
// north face where its angle opposes that of the collector.
export function gardenCollector({box,buf,lin},x,y,z,u,v,pitch,flat){
  const blue=lin('#50789a'),steel=lin('#aeb3af'),iron=lin('#515d65');
  const slope=.56,angle=Math.atan(slope),scale=Math.hypot(1,slope);
  const roof=t=>y-pitch*Math.max(Math.abs(t),Math.abs(u)-flat);
  const plane=t=>roof(v+.94)+.16+(v+.94-t)*slope;
  function bar(i,t,h,w,H,d,col=steel,tilt=0){
    box('metal',x+u+i,h,z+t,w,H,d,col,0,tilt);
  }
  for(const i of [-.801,.801]){
    for(const t of [v-.78,v+.78]){
      const floor=y-pitch*Math.max(Math.abs(t),Math.abs(u+i)-flat);
      bar(i,t,floor-.081,.073,plane(t)-floor+.073,.071,iron);
      bar(i,t,floor-.058,.176,.138,.195,steel);
    }
    bar(i,v,plane(v)-.092,.061,.093,1.96*scale,iron,angle);
  }
  bar(0,v,plane(v)-.037,2.14,.074,1.92*scale,blue,angle);
  for(const i of [-1.065,0,1.065])bar(i,v,plane(v)+.014,.053,.05,1.945*scale,steel,angle);
  for(const t of [v-.943,v+.943])bar(0,t,plane(t)-.044,2.183,.102,.059);
  // Stainless cylinder lying parallel to the ridge, with dark end caps.
  const shell=buf('metal',x,z),h=plane(v-.91)+.124,t=v-.874;
  const point=(i,c,s)=>[x+u+i,h+.17*c,z+t+.17*s];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,b=a+Math.PI/6,mid=(a+b)/2;
    const ring=(i,q)=>point(i,Math.cos(q),Math.sin(q));
    shell.quad(ring(-1.114,a),ring(1.114,a),ring(1.114,b),ring(-1.114,b),
      [0,Math.cos(mid),Math.sin(mid)],uv,steel);
    for(const side of [-1,1]){
      const d=side*1.114,start=shell.nv;
      for(const p of [point(d,0,0),ring(d,a),ring(d,b)])shell.v(...p,side,0,0,0,0,...iron);
      shell.tri(start,start+1,start+2);
    }
  }
}

// Light resurfacing on selected quarters. Work in horizontal courses
// measured inward from each eave and clip the last piece at the hip.
// A few exposed clay ends break up the worn, pinker repairs.
function patchFace({cap,lin,x,y,z,side,front,w,d,r,patch,end,compact}){
  const length=end?d:w,run=r/d;
  // Retain every overlapping course on mobile. The white repairs have
  // little variation along a row, unlike the exposed patches of clay.
  const stride=compact?(patch==='w'?6:2):1;
  const rows=Math.ceil(d/.35),columns=Math.ceil(length/(.374*stride));
  const uv=[[0,0],[1,0],[1,1],[0,1]],slope=Math.hypot(1,run);
  const normal=end?[side*run/slope,1/slope,0]:[0,1/slope,front*run/slope];
  const pt=(i,j,h)=>[x+side*(end?w-j:i),y+j*run+h,z+front*(end?i:d-j)];
  const fresh=patch==='w',clay=lin('#ad6355'),wash=lin(fresh?'#d5d1c7':'#d4b4a1');
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const a=col*length/columns,b=a+length/columns;
    const lo=row*d/rows,hi=Math.min(lo+d/rows,length-a);
    if(hi-lo<.002)continue;
    const u=col*stride,phase=Math.sin(u*10+row*3.11)+Math.cos(u*33.8-row*9.7);
    const stain=Math.sin(u*.216+row*.44)+Math.cos(u*.47-row*.164);
    const k=fresh?0:Math.min(.84,Math.max(0,.3*stain+.12*phase+.12));
    const colour=wash.map((v,i)=>(v*(1-k)+clay[i]*k)*(1+.036*phase));
    const height=.041+.0024*phase;
    const A=pt(a,lo,height),B=pt(Math.min(b,length-lo),lo,height);
    const C=pt(Math.min(b,length-hi),hi,.024),D=pt(a,hi,.024);
    const corner=length-b;
    if(corner>lo+1e-7&&corner<hi-1e-7){
      const E=pt(b,corner,height+(.024-height)*(corner-lo)/(hi-lo));
      cap.quad(A,B,E,D,normal,uv,colour);
      if(hi<length-a-1e-7){
        const start=cap.nv;
        for(const p of [D,E,C])cap.v(...p,...normal,0,0,...colour);
        cap.tri(start,start+1,start+2);
      }
    }else if(hi>=length-a-1e-7){
      const start=cap.nv;
      for(const p of [A,B,D])cap.v(...p,...normal,0,0,...colour);
      cap.tri(start,start+1,start+2);
    }else cap.quad(A,B,C,D,normal,uv,colour);
  }
}

export function broadHip(env,v,y,a,b,compact=false){
  const {x,z,rowPlan:plan}=v;
  if(v.row===19)seventhCovers(env,v,y,a,b);
  if(v.row===20)sixthVerandas(env,v,y,a,b,compact);
  const {buf,box,lin}=env;
  const roof=buf('tile',x,z),cap=buf('white',x,z);
  const w=a+.43,d=b+.43,r=plan.rise,l=w-d;
  const slant=Math.hypot(d,r),tile=lin('#925143');
  box('white',x,y-.23,z,2*w,.18,2*d,'#eeeae2');
  box('white',x,y-.05,z,2*w+.021,.05,2*d+.021,'#9e503d');
  for(const front of [-1,1])for(const side of [-1,1]){
    const index=(front>0?2:0)+(side>0?1:0);
    const colour=plan.panels[index];
    const A=[x+side*w,y,z+front*d],B=[x+side*l,y+r,z];
    // Split each hip at the party line so a repaired quarter can change
    // tile colour without breaking either the pitch or the ridge.
    roof.quad([x,y,z+front*d],A,B,[x,y+r,z],[0,d/slant,front*r/slant],
      [[0,0],[w,0],[l,slant],[0,slant]].map(([u,v])=>[u/2.27,v/2.27]),colour);
    const start=roof.nv;
    for(const [point,u,v] of [[A,d,0],[[x+side*w,y,z],0,0],[B,0,slant]])
      roof.v(...point,side*r/slant,d/slant,0,u/2.27,v/2.27,...colour);
    roof.tri(start,start+1,start+2);
    const patch=plan.treatment[index];
    if(patch==='w'||patch==='p')for(const end of [false,true])
      patchFace({cap,lin,x,y,z,side,front,w,d,r,patch,end,compact});
    for(const t of [-1,1]){
      const strip=([u,h,v])=>[u+side*t*.082,h-.082*r/d-.003,v-front*t*.082];
      const crown=([u,h,v])=>[u,h+.126,v];
      cap.quad(strip(A),strip(B),crown(B),crown(A),[.5*t*side,.707,-.5*t*front],
        [[0,0],[1,0],[1,1],[0,1]],tile);
    }
  }
  box('white',x,y+r-.041,z,2*l+.091,.15,.185,tile);
  if(compact){
    // At street distance the glazing, cylinder and shadow below the ridge
    // read as separate silhouettes. Omit the thin frame and rack legs.
    for(const [u,v] of plan.collectors){
      const h=y+r-r/d*Math.max(Math.abs(v+.94),Math.abs(u)-l)+.16;
      box('metal',x+u,h+.47,z+v,2.14,.09,2.2,'#455e83',0,Math.atan(.56));
      box('metal',x+u,h+1,z+v-.88,2.22,.29,.31,'#c7c8bf');
    }
    if(plan.light){
      box('white',x,y+r-.26,z,3.19,.39,1.38,'#dddaca');
      box('metal',x,y+r+.13,z,3.14,.22,1.34,'#46575c');
      box('white',x,y+r+.34,z,3.32,.07,1.48,'#9ba9a1');
    }
    return;
  }
  for(const [u,v] of plan.collectors)gardenCollector(env,x,y+r,z,u,v,r/d,l);
  if(!plan.light)return;
  // A short raised clerestory spans most of the horizontal ridge.
  const h=y+r+.274;
  box('white',x,y+r-.298,z,3.185,.396,1.372,'#e1dfd3');
  box('metal',x,y+r+.091,z,3.147,.192,1.332,'#444d4f');
  for(let i=-2;i<=2;i++)box('white',x+i*.779,y+r+.09,z,.071,.19,1.365,'#dedacf');
  box('metal',x,h,z,3.354,.066,1.491,'#726858');
  box('metal',x,h+.06,z,3.244,.047,1.403,'#678689');
  for(let i=-2;i<=2;i++)box('white',x+i*.79,h+.092,z,.05,.044,1.438,'#dbded6');
}

export function gardenBlock(env,v,lo,base){
  const {box,buf,rng,lin}=env,{x,z,depth,width,rowPlan,quarters}=v;
  const a=width/2-.12,b=depth/2-.12,fh=3.16,high=3*fh;
  const sill=lin('#dbdad1'),trim=lin('#f4f3ef'),stone=lin('#b4afa3');
  const pane=buf('dquPane',x,z),metalwork=buf('metal',x,z);
  const glassUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
  box('plain',x,lo,z,2*a,base-lo,2*b,stone);
  for(const g of quarters){
    const {front,partition:s,seed}=g,style=seed%7;
    const render=style<5?lin(rowPlan.finish):lin(style===5?'#e0dbcf':'#f1eee7');
    const frame=lin(['#303838','#40504d','#5c5446','#697473'][style%4]);
    const glass=[[.031,.066,.065],[.027,.094,.096],[.043,.064,.068]][seed%3];
    const P=(u,h,d)=>[g.x+s*u,base+h,z+front*d];
    const block=(u,h,d,w,H,D,c=render,m='plain')=>box(m,...P(u,h,d),w,H,D,c);
    const metal=(u,h,d,w,H,D,c=frame)=>block(u,h,d,w,H,D,c,'metal');
    let id=0;
    function ribbon(left,right,y,H,n,side=false){
      // Side ribbons continue around the corner above a solid spandrel.
      const len=right-left,mid=(left+right)/2;
      const pos=(i,h,t)=>side?[x+s*(a+t),base+h,z+front*i]:P(i,h,b+t);
      const piece=(i,h,t,w,height,d,c,m='metal')=>box(m,...pos(i,h,t),side?d:w,height,side?w:d,c);
      const p=(i,h)=>pos(i,h,-.075);
      const normal=side?[s,0,0]:[0,0,front];
      const rim=(u,h)=>pos(u,h,-.082);
      metalwork.quad(rim(left,y),rim(right,y),rim(right,y+H),rim(left,y+H),normal,glassUV,frame);
      piece(mid,y-.075,.008,len+.093,.082,.164,sill,'white');
      pane.quad(p(left+.042,y+.04),p(right-.042,y+.04),p(right-.042,y+H-.039),p(left+.042,y+H-.039),
        normal,glassUV,glass,wallSeed(seed,id++));
      for(let i=1;i<n;i++)piece(left+len*i/n,y,-.044,.042,H,.065,frame);
      piece(mid,y+H-.312,-.031,len,.038,.048,frame);
    }
    // Deep wall core backs the recessed frames. Short balcony returns
    // bookend the two levels of ribbon windows over each entry.
    block(-.14,0,(b-.18)/2,8.02,high,b-.18);
    for(let j=0;j<3;j++){
      const y=j*fh,bot=j===2?.72:.81,H=j===2?1.79:1.63;
      const split=j===2&&style%3!==0;
      const length=4.03+4.15;
      for(const [h,h1] of [[0,bot],[bot+H,fh]]){
        block(-.06,y+h,b-.092,length,h1-h,.184);
        block(3.938,y+h,(b-.184)/2,.184,h1-h,b-.184);
      }
      const fill=(l,r)=>block((l+r)/2,y+bot,b-.092,r-l,H,.184);
      fill(-4.15,-3.76);fill(3.71,4.03);
      if(split){
        ribbon(-3.76,3.71,y+bot,H,8);
      }else{
        ribbon(-3.76,-1.32,y+bot,H,3);
        ribbon(.85,3.71,y+bot,H,style%2?4:3);
        if(j){
          fill(-1.32,-.96);
          ribbon(-.96,.44,y+bot,H,2);
          fill(.44,.85);
        }else fill(-1.32,.85);
      }
      if(v.road&&s>0)block(3.938,y+bot,(b-.184)/2,.184,H,b-.184);
      else{
        for(const [l,r] of [[0,.51],[2.49,3.42],[5.98,b-.184]])
          block(3.938,y+bot,(l+r)/2,.184,H,r-l);
        ribbon(.51,2.49,y+bot,H,2,true);
        ribbon(3.42,5.98,y+bot,H,3,true);
      }
      if(j===0)continue;
      block(-.06,y-.103,b+.048,length,.103,.18,trim,'white');
      const veranda=v.row===20&&rowPlan.column===1&&s===1&&front===1;
      if((style+j)%3===0&&!veranda){
        const m=2.24;
        block(m,y+.046,b+.287,3.11,.148,.643,trim,'white');
        for(const h of [.25,.83])metal(m,y+h,b+.578,3.06,.054,.054);
        for(let i=0;i<=10;i++)metal(m+(i-5)*.299,y+.19,b+.578,.026,.64,.032);
        for(const t of [-1,1])metal(m+t*1.495,y+.83,b+.29,.046,.054,.58);
        dquPlants({s:m*s*front,y:y+.18,d:b+.31,w:2.61,point:(u,h,d)=>P(u*s*front,h,d),
          buf,x,z,dx:front,dz:0,rng,seed:wallSeed(seed,19,j)});
      }
    }
    // Bright fascia just below the eaves, a recessed shadow line and a
    // thin drip on the floor band continue around the outside corners.
    for(const [h,w,t,c] of [[high-.457,.081,.071,sill],[high-.336,.191,.208,trim]]){
      block(-.06,h,b+t/2,8.18+t,w,t,c,'white');
      block(4.03+t/2,h,(b+t)/2,t,w,b+t,c,'white');
    }
    for(const h of [fh,2*fh]){
      block(4.043,h-.103,b/2,.147,.103,b,trim,'white');
      block(-.06,h-.19,b+.027,8.18,.052,.101,sill,'white');
    }
    const u=-.26;
    metal(u,.004,b+.027,1.51,2.587,.061);
    metal(u,.025,b+.066,1.348,2.205,.038,style%3?'#533b2b':'#363430');
    metal(u,2.263,b+.072,1.35,.25,.031,'#577471');
    for(const t of [-1,1]){
      metal(u+t*.33,.19,b+.096,.531,1.853,.034,'#352c26');
      metal(u+t*.079,.87,b+.148,.04,.34,.105,'#bc955d');
    }
    if(onNinth(g))ninthPorch(env,g,base);
    else{
      for(const t of [-1,1]){
        block(u+t*.958,0,b+.18,.219,2.731,.36,stone,'white');
        block(u+t*.958,2.55,b+.185,.3,.181,.391,trim,'white');
      }
      block(u,2.73,b+.603,2.55,.147,1.209,trim,'white');
      metal(u,2.873,b+.602,2.61,.075,1.25,style%2?frame:'#994d35');
      if(style%2){
        for(let i=0;i<5;i++)metal(u,2.94,b+.184+i*.213,2.54,.074,.118,'#9b5947');
      }
      metal(u-.958,1.08,b+.406,.101,.212,.092);
    }
    block(-4.062,0,b+.044,.176,high,.093,trim,'white');
    metal(3.875,lo-base,b+.049,.078,high+base-lo,.079,sill);
  }
  broadHip(env,v,base+high+.097,a,b);
}
