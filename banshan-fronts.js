// 祈福·半山臻品. See docs/banshan-evidence.md for the school-side view,
// apartment plans and limits of the hillside interpretation.
// Footprints © OpenStreetMap contributors, ODbL.
import {wallSeed} from './architecture.js';

const plans=[[3,1173318042],[1,710791277],[2,489793478]];
export function banshanProfile(index,b,zone){
  const key=plans[index-1138];
  if(!key||zone!=='祈福·半山臻品'||b?.[0]!==2||b[1]!==32||b[2]!==1||
     b[3]!==key[0]+'栋'||b[4]?.reduce((h,x)=>Math.imul(h,31)+x|0,0)!==key[1])return null;
  // All three have the same twelve edges, rotated with the contour.
  return Array.from({length:12},(_,edge)=>{
    const school=edge===9,forest=edge===3,side=[2,4,8,10].includes(edge);
    // Keep projected cells clear of world.js's automatic bay reservations.
    return {banshan:true,index,edge,school,forest,side,nb:school?7:forest?6:side?3:1,
      u0:school?3:forest?2:0,stacks:school?[2,4]:forest?[2,3]:side?[1]:[]};
  });
}

const pitch=3.1,levels=32,roof=pitch*levels;
const chalk='#f7f7f2',white='#efeee8',shade='#a3a4a1',bronze='#4e4b47',steel='#393d40';
const panes=['#455860','#55676f','#414e57','#627178','#435554'];
const uv=[[0,0],[1,0],[1,1],[0,1]],room=uv.map(([a,b])=>[.002+.246*a,.002+.246*b]);

// Distances measured from the clockwise wall start, then above the
// high-side landing. Positive projection points out from the footprint.
function skin({buf,lin,fits},p,i,hi){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L,front=[-dz,0,dx],right=[dx,0,dz];
  const colours=new Map();
  const P=(u,h,d)=>[x+dx*u-dz*d,hi+h,z+dz*u+dx*d];
  function rect(a,b,c,d,n,col,m='plain',t=uv,id){
    if(!colours.has(col))colours.set(col,lin(col));
    buf(m,x,z).quad(a,b,c,d,n,t,colours.get(col),id);
  }
  const panel=(a,b,y,Y,d,...args)=>rect(P(a,y,d),P(b,y,d),P(b,Y,d),P(a,Y,d),front,...args);
  function side(u,y,Y,d,D,s,...args){
    rect(P(u,y,d),P(u,y,D),P(u,Y,D),P(u,Y,d),right.map(v=>s*v),...args);
  }
  const slab=(a,b,y,d,D,n,c)=>rect(P(a,y,d),P(a,y,D),P(b,y,D),P(b,y,d),[0,n,0],c);
  function box(a,b,y,Y,d,D,c){
    panel(a,b,y,Y,D,c);
    if(d!==0)rect(P(b,y,d),P(a,y,d),P(a,Y,d),P(b,Y,d),front.map(v=>-v),c);
    side(a,y,Y,d,D,-1,c);side(b,y,Y,d,D,1,c);
    slab(a,b,y,d,D,-1,c);slab(a,b,Y,d,D,1,c);
  }
  function ac(u,h){
    fits?.push([3,...P(u,h,.012),Math.atan2(-dz,dx),1,1,[.88,.88,.84]]);
  }
  return {L,panel,slab,side,box,ac};
}

function pane({panel},a,b,y,Y,d,id,n=3){
  panel(a,b,y,Y,d,steel,'metal');
  panel(a+.06,b-.06,y+.055,Y-.065,d+.014,panes[id%5],'dquPane',room,id);
  for(let j=1;j<n;j++){
    const t=a+(b-a)*j/n;
    panel(t-.03,t+.03,y,Y,d+.03,bronze,'metal');
  }
  panel(a,b,Y-.42,Y-.368,d+.034,steel,'metal');
}

// One enclosed corner turns the room atlas onto the end pane. The opposite
// jamb is solid. Wall and return lights share the apartment's seed.
function bedroom(e,s,q,a,b,outer){
  const {panel,side,box}=e;
  const dir=q<s.nb/2?-1:1,d=outer?.58:.026;
  const l=a+.24,r=b-.24;
  for(let f=1;f<levels;f++){
    const id=wallSeed(s.index,s.edge,16*f+q),y=f*pitch;
    pane(e,l,r,y+.43,y+2.74,d,id);
    panel(l,r,y+.44,y+1.02,d+.071,steel,'rail',[[0,0],[2,0],[2,1],[0,1]]);
    if(outer){
      const u=dir<0?l:r,v=dir<0?r:l;
      side(u,y+.43,y+2.74,0,d,dir,panes[id%5],'dquPane',room,id);
      side(u+dir*.01,y+2.32,y+2.372,0,d,dir,steel);
      side(v,y+.43,y+2.74,0,d,-dir,shade);
      box(l-.07,r+.07,y+.22,y+.43,0,d+.1,chalk);
      box(l-.07,r+.07,y+2.74,y+2.9,0,d+.08,white);
    }
  }
}

function balcony(e,s,q,a,b,start){
  const {box,panel,slab}=e,l=a+.32,r=b-.32;
  const D=s.side?.9:1.43;
  box(a+.19,l,start*pitch-.18,roof+.19,0,D,white);
  box(r,b-.19,start*pitch-.18,roof+.19,0,D,white);
  for(let f=start;f<=levels;f++){
    const y=f*pitch,id=wallSeed(s.index,s.edge,f*16+q);
    slab(l,r,y-.18,0,D,-1,'#c8c6bf');slab(l,r,y+.12,0,D,1,white);
    panel(l,r,y-.18,y+.12,D,chalk);
    if(f===levels)break;
    pane(e,l+.04,r-.04,y+.13,y+2.83,.032,id,s.side?2:3);
    panel(l,r,y+.12,y+1.19,D-.06,steel,'rail',[[0,0],[s.side?2:3,0],[s.side?2:3,1],[0,1]]);
    panel(l,r,y+1.15,y+1.205,D-.04,bronze,'metal');
    if(!s.side){
      panel(l,r,y+.225,y+.265,D-.044,steel,'metal');
      const m=(l+r)/2;
      panel(m-.027,m+.027,y+.12,y+1.18,D-.03,bronze,'metal');
    }
  }
}

function screen({box},a,b,h,deep){
  for(const v of [-.38,-deep]){
    for(const u of [a+.12,b-.12])box(u-.12,u+.12,roof+.05,h,v-.12,v+.12,white);
    box(a-.05,b+.05,h,h+.19,v-.15,v+.15,chalk);
  }
  const n=Math.ceil((b-a)/.86);
  for(let i=0;i<=n;i++){
    const u=a+.06+(b-a-.12)*i/n;
    box(u-.07,u+.07,h+.19,h+.37,-deep-.24,-.08,white);
  }
}

// The view beside 毓贤学校 shows a largely blind service spine with a
// charcoal slot and a wider fluted grille between the two balcony lines.
function spine(e,w){
  const {panel,box,L}=e,c=L/2;
  box(c-w*.55,c+w*.55,pitch,roof+1.43,0,.22,chalk);
  panel(c-w*.415,c-w*.31,pitch+.12,roof-.08,.235,steel,'metal');
  panel(c-w*.14,c+w*.32,pitch+.12,roof-.08,.235,'#414449');
  for(let i=0;i<8;i++){
    const x=c+w*(-.14+i*.46/7);
    box(x-.031,x+.031,pitch+.12,roof-.08,.235,.39,'#928d82');
  }
  box(c-2.88,c+2.88,roof+.05,roof+3.87,-5.63,-.56,white);
  panel(c-2.29,c+2.29,roof+1.45,roof+3.69,-.53,steel);
  for(let j=0;j<12;j++){
    const x=c-2.18+j*.397;
    panel(x-.045,x+.045,roof+1.45,roof+3.69,-.505,shade);
  }
  screen(e,c-3.12,c+3.12,roof+4.32,5.8);
  for(const u of [.16,L-w+.16])screen(e,u,u+w-.32,roof+3.72,2.36);
}
function gable(e,s,k){
  const {L,box,panel,ac}=e;
  const flip=s.edge===2||s.edge===8;
  const m=L*(flip?1:5)/6,r=L-m;
  const first=k?2:1;
  box(r-.74,r-.67,pitch,roof,0,.08,'#c3c3b8');
  for(let f=1;f<levels;f++){
    const y=f*pitch,id=wallSeed(s.index,s.edge,f*16);
    panel(m-1.06,m+1.06,y+1.56,y+2.39,.03,panes[id%5],'dquPane',room,id);
    panel(m-.036,m+.036,y+1.56,y+2.39,.05,steel);
    box(m-1.17,m+1.17,y+1.43,y+1.56,0,.23,chalk);
    panel(r-.64,r+.64,y+.29,y+2.79,.026,'#656868');
    if(f<first)continue;
    box(r-.67,r+.67,y+.11,y+.22,0,.54,white);
    if(f<=6&&id%4)ac(r,y+.57);
    for(let j=0;j<4;j++)panel(r-.65,r+.65,y+.32+j*.193,y+.415+j*.193,.49,'#9c9a93','metal');
  }
}

export function banshanEnd(env,s,{p,hi,k,stacks}){
  const {edge,nb,school,forest,side}=s;
  const e=skin(env,p,edge,hi),{L,panel,box}=e,w=L/nb;
  if(!k){
    panel(0,L,0,pitch,0,'#b9ad98');
    const n=Math.max(1,Math.round(L/3.4));
    for(let j=0;j<n;j++){
      const a=L*j/n,b=L*(j+1)/n;
      panel(a+.29,b-.29,.13,pitch-.27,.018,'#354448','lobbyGlass');
      box(a+.11,a+.27,0,pitch,0,.11,'#e2dccf');
      panel((a+b)/2-.034,(a+b)/2+.034,.13,pitch-.27,.037,bronze);
    }
  }
  panel(0,L,pitch,roof,0,white);
  if(side)gable(e,s,k);
  if(school||forest||side){
    for(let q=0;q<nb;q++){
      const a=q*w,b=(q+1)*w;
      if(s.stacks.includes(q)){
        const first=Math.max(k?2:1,stacks.balcony(edge,nb,q,false));
        for(let f=1;f<Math.min(first,levels);f++)
          pane(e,a+.28,b-.28,f*pitch+.56,(f+1)*pitch-.35,.03,wallSeed(s.index,edge,f*16+q));
        if(first<levels)balcony(e,s,q,a,b,first);
      }else if(!side&&!(school&&q===3)){
        bedroom(e,s,q,a,b,q===0||q===nb-1);
        box(a+.04,a+.18,pitch,roof+.56,0,.14,chalk);
      }
    }
    if(school)spine(e,w);
    if(forest)for(const u of [.16,L-w+.16])screen(e,u,u+w-.32,roof+3.14,2.65);
  }else if(L>5){
    for(let f=1;f<levels;f++){
      const y=f*pitch;
      pane(e,.42,L/2-.22,y+.67,y+2.48,.024,wallSeed(s.index,edge,f*16),2);
      pane(e,L/2+.22,L-.42,y+.67,y+2.48,.024,wallSeed(s.index,edge,f*16+1),2);
    }
  }
}

// Mobile uses a repeating sheet on each window/balcony stack. Model the
// service shaft, open roof frames and end walls once for all 32 storeys.
export function compactBanshan(t,B,R,lin){
  if(t.st!==2||t.floors!==levels||Math.abs(t.top-t.lo-roof-1.4)>.001)return;
  const index=1138+plans.findIndex(([n])=>t.name===n+'栋');
  if(index<1138)return;
  const ring=t.p.flat().map(v=>Math.round(v*10));
  if(t.p.some(([x,z],j)=>x!==ring[j*2]/10||z!==ring[j*2+1]/10))return;
  const ends=banshanProfile(index,[2,levels,1,t.name,ring],'祈福·半山臻品');
  if(!ends)return;
  const env={buf:m=>m==='pane'?B:R,lin:c=>c==='glass'?[1.4,1.42,1.46]:lin(c)};
  return function edge(i,bottom){
    const {school,forest,side,nb,stacks}=ends[i];
    const {L,panel,slab,box,side:returnFace}=skin(env,t.p,i,t.lo),w=L/nb;
    const door=t.lobby?.edge===i;
    // A continuous masonry wall also screens the landscape behind it.
    panel(0,L,bottom-t.lo,roof+1.4,0,white);
    if(door||L>5)panel(0,L,bottom-t.lo,pitch,.012,door?'#cdc4b4':'#adb1af');
    if(!door&&L>5)panel(.3,L-.3,.16,pitch-.27,.026,panes[i%5]);
    if(!school&&!forest&&!side&&L<=5)return true;
    for(let j=0;j<nb;j++){
      const a=j*w,b=a+w,balcony=stacks.includes(j);
      if(school&&j===3){
        panel(a+.09*w,a+.19*w,pitch,roof,.04,steel);
        panel(a+.36*w,a+.82*w,pitch,roof,.04,'#565959');
        for(let k=0;k<3;k++)panel(a+(.39+.16*k)*w,a+(.42+.16*k)*w,pitch,roof,.06,shade);
        box(a-1,b+1,roof+1.4,roof+3.87,-5.63,-.56,white);
        panel(a-.5,b+.5,roof+1.45,roof+3.69,-.53,steel);
      }else{
        const u=balcony?1:0,id=(wallSeed(index,i,j)&65520)+(balcony?11:13);
        panel(a,b,pitch,roof,.028,'glass','pane',[[u,1],[u+1,1],[u+1,32],[u,32]],id);
        // A thin double-sided return plus a cap reads as a projecting fin.
        if(balcony)for(const u of [a+.255,b-.255]){
          const d=side?.9:1.43;
          panel(u-.065,u+.065,pitch,roof,d,white);
          returnFace(u,pitch,roof,0,d,u-a<w/2?-1:1,white);
        }
      }
      if((school||forest)&&(j===0||j===nb-1||school&&j===3)){
        const h=roof+(j===3?4.32:school?3.72:3.14),depth=j===3?5.8:2.36;
        for(const u of [a+.16,b-.4])panel(u,u+.24,roof+1.4,h,-.38,white);
        panel(a,b,h,h+.27,-.38,white);
        slab(a,b,h+.27,-depth,-.38,1,chalk);
      }
    }
    return true;
  };
}
