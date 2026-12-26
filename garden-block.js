// Broad southern roofs between 九街 and 一街. One roof spans the whole
// block. Each side has a pair of independently finished entrances.
import {wallSeed} from './architecture.js';
import {dquPlants} from './dqu-plants.js';

function broadHip({buf,box,lin},{x,z,rowPlan:plan},y,a,b){
  const roof=buf('tile',x,z),cap=buf('white',x,z);
  const w=a+.43,d=b+.43,r=plan.rise,l=w-d;
  const slant=Math.hypot(d,r),tile=lin('#b45d43');
  box('white',x,y-.23,z,2*w,.18,2*d,'#eeeae2');
  box('white',x,y-.05,z,2*w+.021,.05,2*d+.021,'#ad5b45');
  for(const front of [-1,1])for(const side of [-1,1]){
    const colour=plan.panels[(front>0?2:0)+(side>0?1:0)];
    const A=[x+side*w,y,z+front*d],B=[x+side*l,y+r,z];
    // Split each hip at the party line so a repaired quarter can change
    // tile colour without breaking either the pitch or the ridge.
    roof.quad([x,y,z+front*d],A,B,[x,y+r,z],[0,d/slant,front*r/slant],
      [[0,0],[w,0],[l,slant],[0,slant]].map(([u,v])=>[u/2.27,v/2.27]),colour);
    const start=roof.nv;
    for(const [point,u,v] of [[A,d,0],[[x+side*w,y,z],0,0],[B,0,slant]])
      roof.v(...point,side*r/slant,d/slant,0,u/2.27,v/2.27,...colour);
    roof.tri(start,start+1,start+2);
    for(const t of [-1,1]){
      const strip=([u,h,v])=>[u+side*t*.082,h-.082*r/d-.003,v-front*t*.082];
      const crown=([u,h,v])=>[u,h+.126,v];
      cap.quad(strip(A),strip(B),crown(B),crown(A),[.5*t*side,.707,-.5*t*front],
        [[0,0],[1,0],[1,1],[0,1]],tile);
    }
  }
  box('white',x,y+r-.041,z,2*l+.091,.15,.185,tile);
  if(!plan.light)return;
  // Small ridge light with metal capping and a divided glazed top.
  const h=y+r+.276;
  box('white',x,y+r-.28,z,1.87,.55,1.31,'#e1dfd3');
  box('metal',x,h-.006,z,2.025,.066,1.457,'#726858');
  box('metal',x,h+.06,z,1.862,.047,1.32,'#678689');
  for(const i of [-1,0,1])box('white',x+i*.79,h+.092,z,.05,.044,1.38,'#dbded6');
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
      for(const [l,r] of [[0,.51],[2.49,3.42],[5.98,b-.184]])
        block(3.938,y+bot,(l+r)/2,.184,H,r-l);
      ribbon(.51,2.49,y+bot,H,2,true);
      ribbon(3.42,5.98,y+bot,H,3,true);
      if(j===0)continue;
      block(-.06,y-.103,b+.048,length,.103,.18,trim,'white');
      if((style+j)%3===0){
        const m=2.24;
        block(m,y+.046,b+.287,3.11,.148,.643,trim,'white');
        for(const h of [.25,.83])metal(m,y+h,b+.578,3.06,.054,.054);
        for(let i=0;i<=10;i++)metal(m+(i-5)*.299,y+.19,b+.578,.026,.64,.032);
        for(const t of [-1,1])metal(m+t*1.495,y+.83,b+.29,.046,.054,.58);
        dquPlants({s:m*s*front,y:y+.18,d:b+.31,w:2.61,point:(u,h,d)=>P(u*s*front,h,d),
          buf,x,z,dx:front,dz:0,rng,seed:wallSeed(seed,19,j)});
      }
    }
    const u=-.26;
    metal(u,.004,b+.027,1.51,2.587,.061);
    metal(u,.025,b+.066,1.348,2.205,.038,style%3?'#533b2b':'#363430');
    metal(u,2.263,b+.072,1.35,.25,.031,'#577471');
    for(const t of [-1,1]){
      metal(u+t*.33,.19,b+.096,.531,1.853,.034,'#352c26');
      metal(u+t*.079,.87,b+.148,.04,.34,.105,'#bc955d');
      block(u+t*.958,0,b+.18,.219,2.731,.36,stone,'white');
      block(u+t*.958,2.55,b+.185,.3,.181,.391,trim,'white');
    }
    block(u,2.73,b+.603,2.55,.147,1.209,trim,'white');
    metal(u,2.873,b+.602,2.61,.075,1.25,style%2?frame:'#994d35');
    if(style%2){
      for(let i=0;i<5;i++)metal(u,2.94,b+.184+i*.213,2.54,.074,.118,'#9b5947');
    }
    metal(u-.958,1.08,b+.406,.101,.212,.092);
    block(-4.062,0,b+.044,.176,high,.093,trim,'white');
    metal(3.875,lo-base,b+.049,.078,high+base-lo,.079,sill);
  }
  broadHip(env,v,base+high+.097,a,b);
}
