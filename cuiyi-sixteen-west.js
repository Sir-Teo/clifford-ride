// The eight pairs on the western rise of 绿怡十六街. The widths of the
// entrance fronts alternate. See docs/cuiyi-sixteen-west.md.
// Map data © OpenStreetMap contributors, ODbL.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {sixteenCrown} from './cuiyi-crowns.js';
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';

const fronts=[
  [49,19,-107.3,-503.6,-94.6,-503.8],
  [55,9,-95,-488.4,-107.6,-488.6],
  [871,19,-67.3,-487.5,-79.9,-487.7],
  [48,19,-84.8,-503.4,-61.6,-503.4],
  [47,19,-56.6,-503.7,-33.5,-503.7],
  [54,9,-33.8,-488.5,-56.9,-488.5],
  [46,19,-28.3,-503.8,-5.1,-503.8],
  [53,9,-5.5,-488.4,-28.6,-488.4]
];
export function sixteenFront(p,site,door){
  if(!door||site?.roadIndex!==598||p?.length!==20)return;
  for(const [owner,i,x,z,X,Z] of fronts){
    if(door.edge!==i||p[i][0]!==x||p[i][1]!==z||p[(i+1)%20][0]!==X||p[(i+1)%20][1]!==Z)continue;
    const wide=Math.abs(X-x)>20;
    if(door.bay!==(wide?3:1))return;
    return {owner,i,wide};
  }
}

// The three pairs to the east also have entrances on a garden path.
// Only the photographed street side gets this cover.
export function sixteenHood(p,site,door){
  if(!door||site?.roadIndex!==598)return false;
  if(p?.length===20)return !!sixteenFront(p,site,door);
  return p?.length===16&&door.bay===1&&[7,15].includes(door.edge)&&
    !!sixteenCrown(p[door.edge],p[(door.edge+1)%16]);
}

const umber=[.068,.052,.043],frame=[.117,.095,.084],dark=[.038,.045,.039];
const chalk=[.802,.778,.726],stone=[.587,.54,.456],shadow=[.364,.341,.29];
const pane=[[.088,.145,.139],[.148,.21,.189],[.125,.163,.15],[.189,.208,.197]];
const uv=[[0,0],[1,0],[1,1],[0,1]],glassUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const up=[0,1,0],down=[0,-1,0];

// Wide pairs have two windows and a condenser recess on each side of
// their stair. On the other three the outer windows sit one metre back
// from the main elevation. The two plans share their divided lights.
export function sixteenWindows({edge,courtWing},{P,L,hi,floor,top,Q,n,dx,dz,course,panel,buf,cx,cz,bi,fits,env}){
  const M=buf('metal',cx,cz),yaw=Math.atan2(-dz,dx);
  const band=(u,w,y,h,d,c)=>course(u-w/2,u+w/2,y,y+h,d,c,true);
  const bar=(u,w,y,h,d,c)=>panel(M,u-w/2,u+w/2,y,y+h,d,c);
  const wide=courtWing===0;
  for(const s of wide?[-1,1]:[courtWing]){
    const end=s<0?0:L,U=u=>end-s*u;
    const x=U(wide?1.753:1.694),w=wide?2.372:2.051;
    const y=hi+5.49;
    if(wide){
      // A narrow raised surround with a small stucco ring just above
      // the second-storey sill line. The third-storey band continues
      // across the outer two piers.
      for(const p of [.176,3.28])band(U(p),.327,hi,top-hi+.4,.393,chalk);
      band(x,3.55,y+.274,.133,.485,stone);
      band(x,3.586,y+.407,.105,.533,chalk);
      band(x,2.842,y-.381,.669,.35,chalk);
      for(const sign of [-1,1])band(x+sign*.756,.948,y-.159,.046,.403,stone);
      const arc=(j,r,d)=>P(x+r*Math.cos(j*Math.PI/8),y+r*Math.sin(j*Math.PI/8),d);
      for(let j=0;j<16;j++){
        Q.quad(arc(j,.243,.422),arc(j,.306,.422),arc(j+1,.306,.422),arc(j+1,.243,.422),n,uv,j<8?chalk:stone);
        Q.quad(arc(j,.306,.422),arc(j,.319,.345),arc(j+1,.319,.345),arc(j+1,.306,.422),n,uv,shadow);
      }
    }
    for(let f=0;f<5;f++){
      const base=hi+floor*f;
      const light=(u,width,outer)=>{
        const id=wallSeed(bi,edge,f*64+(s<0?0:2)+(outer?0:1));
        const l=u-width/2,r=u+width/2,d=outer&&wide?.306:.078;
        const sill=base+(!f&&outer?.022:outer?.556:.686);
        const patio=bi===49&&s===1&&f===0;
        const head=base+(wide?(outer?(f===1?1.956:2.477):2.23):patio?2.05:2.129);
        band(u,width,sill,head-sill,d,umber);
        band(u,width+.103,sill-.09,.09,d+.075,stone);
        band(u,width+.146,head,.091,d+.117,chalk);
        buf(apartmentGlass(env,id),cx,cz).quad(P(l+.048,sill+.046,d+.012),P(r-.048,sill+.046,d+.012),
          P(r-.048,head-.048,d+.012),P(l+.048,head-.048,d+.012),n,glassUV,pane[id%4],id,[.65,.82,1,.92]);
        if(!outer){
          bar(u,.048,sill,head-sill,d+.024,frame);
          return;
        }
        for(const t of [-1,1]){
          const m=u+t*.225*width,leaf=.275*width;
          bar(m,.051,sill,head-sill,d+.026,frame);
          if(!f)continue;
          bar(m+t*leaf/2,leaf,sill+.427,.048,d+.028,frame);
        }
      };
      light(x,w,true);
      if(wide)light(U(5.606),1.407,false);
      // One stack is over the panes. The wide fronts have slots to the
      // side of the central lights, some occupied by outside fan units.
      const u=wide?U(4.071):x,h=base+(wide?1.372:2.283);
      band(u,1.066,h-.086,.086,.511,stone);
      band(u,1.096,h+.717,.076,.524,chalk);
      bar(u,.903,h,.707,.042,dark);
      const shaded=bi===53&&s===-1&&f<2||bi===46&&s===1&&f===1;
      if(wide&&!shaded||bi===49&&s===1&&f===1||bi===42&&f<2){
        fits.push([3,...P(u,h+.35,.029),yaw,1,1,f===0?[.764,.728,.669]:[.855,.844,.801]]);
      }else{
        for(let i=0;i<5;i++)bar(u,.859,h+.107+i*.114,.043,.071,frame);
      }
    }
  }
}

// Tile grid on a slightly bowed cap. Keep the pilaster, lamp and number
// locations fixed. The lip is wider than the header on both sides.
export function sixteenCap({buf,x,z,pt,block,n,dx,dz}){
  const Q=buf('plain',x,z),clay=buf('tile',x,z);
  const glaze=[[.581,.25,.166],[.508,.18,.117],[.572,.225,.143],[.518,.207,.133]];
  const courses=[[2.913,1.614,1.587,stone],[3.027,1.628,1.624,chalk],
    [3.111,1.623,1.589,shadow],[3.244,1.662,1.653,stone],[3.349,1.666,1.679,chalk]];
  const lip=(t,h,w,d)=>pt(w*t,h,d-.085*t*t);
  for(let i=1;i<courses.length;i++){
    const a=courses[i-1],b=courses[i];
    for(let j=-4;j<4;j++){
      const l=j/4,r=l+.25;
      Q.quad(lip(l,...a),lip(r,...a),lip(r,...b),lip(l,...b),n,uv,b[3]);
      if(i===1)Q.quad(pt(a[1]*l,a[0],.05),pt(a[1]*r,a[0],.05),lip(r,...a),lip(l,...a),down,uv,shadow);
    }
    for(const s of [-1,1]){
      const N=[dx*s,0,dz*s];
      Q.quad(pt(s*a[1],a[0],.05),lip(s,...a),lip(s,...b),pt(s*b[1],b[0],.05),N,uv,b[3]);
    }
  }
  const R=(t,h,r=0)=>lip(t,3.349+.748*h+r,1.666-.713*h,1.679-.529*h+r);
  const roof=[n[0]*.816,.578,n[2]*.816];
  for(let j=0;j<12;j++){
    const l=j/6-1,r=l+1/6;
    clay.quad(R(l,0),R(r,0),R(r,1),R(l,1),roof,uv,[.43,.386,.328]);
    for(let k=0;k<5;k++){
      const a=k*.2,b=a+.189;
      Q.quad(R(l,a,.011),R(r-.006,a,.011),R(r-.006,b,.011),R(l,b,.011),
        roof,uv,glaze[(j*7+k*3+(j%3))%4]);
    }
  }
  for(const s of [-1,1]){
    const N=[s*dx*.724,.69,s*dz*.724];
    for(let k=0;k<5;k++){
      const a=k*.2,b=a+.2;
      Q.quad(pt(s*(1.666-.713*a),3.349+.748*a,.05),R(s,a),R(s,b),
        pt(s*(1.666-.713*b),3.349+.748*b,.05),N,uv,glaze[k%4]);
    }
  }
  block(0,4.089,.555,1.939,.104,1.222,'#b3a996');
  block(0,4.192,.551,2.026,.062,1.278,'#e2ddce');
}

// In the southwest pair the fine grille reaches the soffit on the
// left balcony, in front of the ordinary diamond balustrade.
export function sixteenRack({M,C,P,pt,y,left,right,n,bi,first,f,floor,rack}){
  if(f===5)return;
  const screened=bi===55&&first&&f<=2||rack==='D';
  if(screened){
    for(let k=0;k<5;k++){
      const bar=(u,Y)=>pt(k+u,Y,.033);
      for(let i=0;i<8;i++){
        const a=i/8,b=a+.022;
        M.quad(bar(a,y+.082),bar(b,y+.082),bar(b,y+floor-.17),bar(a,y+floor-.17),n,uv,frame);
      }
      const h=y+1.95;
      M.quad(bar(0,h),bar(1,h),bar(1,h+.041),bar(0,h+.041),n,uv,frame);
    }
  }
  const layout=bi===55?['3210431','2150301']:bi===49?['112','301522']:bi===54?['2410330','']:bi===46?['3021','41']:bi===53?['344512','1']:['',''];
  const line=rack??layout[first?0:1];
  if(rack==='D'||!line||f!==1)return;
  const shades=[[.445,.109,.118],[.821,.804,.756],[.227,.165,.361],[.088,.142,.28],[.176,.41,.187],[.552,.181,.328]];
  const l=left+.405,r=right-.405,h=y+2.37;
  M.quad(P(l,h,.712),P(r,h,.712),P(r,h+.024,.712),P(l,h+.024,.712),n,uv,frame);
  for(const a of [l,r])M.quad(P(a-.012,h,.712),P(a+.012,h,.712),
    P(a+.012,y+floor-.173,.712),P(a-.012,y+floor-.173,.712),n,uv,frame);
  for(let i=0;i<line.length;i++){
    const u=l+(r-l)*(i+.5)/line.length,w=.212+.047*(i%3),v=h-.691-.144*(i%4);
    const d=.704-.047*(i%3),t=i%4/4;
    C.quad(P(u-w,v,d),P(u+w,v+.035,d),P(u+w,h,d),P(u-w,h,d),n,
      [[t+.004,0],[t+.246,0],[t+.246,1],[t+.004,1]],shades[line[i]]);
  }
}

export function sheetGlass(mats){
  if(mats)mats.sixteenSheet??=new MeshStandardMaterial({vertexColors:true,transparent:true,
    opacity:.34,roughness:.24,metalness:.12,depthWrite:false,side:DoubleSide});
}

// The short wing beyond 25 has a translucent patio roof on silver
// posts. The back edge returns to the window, behind the street piers.
export function sixteenShade({buf,box,mats,ground},lo,z){
  const a=-95.49,b=-91.25,y=lo+2.19,front=z-.624,metal='#a5a49a';
  sheetGlass(mats);
  const Q=buf('sixteenSheet',a,z),tint=[.432,.516,.49];
  box('metal',(a+b)/2,y-.052,front,b-a,.066,.051,metal);
  for(const x of [a,b]){
    const h=ground(x,front)-.023;
    box('metal',x,h,front,.049,y-h,.049,metal);
  }
  for(const [l,r,v,count] of [[a,-94.6,-503.76,1],[-94.6,b,-504.9,4]]){
    const width=(r-l)/count;
    for(let i=0;i<=count;i++){
      const x=l+width*i;
      if(l!==a||i!==count)box('metal',x,y-.046,(front+v)/2,.044,.039,front-v,metal);
      if(i===count)continue;
      Q.quad([x,y,v],[x,y,front],[x+width,y,front],[x+width,y,v],up,uv,tint);
    }
  }
}
