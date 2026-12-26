// The long south faces, shorter returns and stair wells visible from
// Clifford School and 18街. Match edges rather than assuming that all
// approximately rectangular towers have the same windows.
import {wallSeed} from './architecture.js';

const rows={
  // Rectangular towers. 23座 partly adjoins 22座 on its west side.
  931:{0:['front',316.1,-624.9,355.8,-625.3],3:['end',315.9,-644.7,316.1,-624.9]},
  930:{3:['front',374.1,-636.8,413.7,-637.2],2:['end',374,-656.7,374.1,-636.8]},
  932:{1:['front',413.8,-626.3,453.4,-626.6],0:['join',413.6,-646.1,413.8,-626.3]},
  // Two L-shaped pairs along 学院路. The northern pair repeats the
  // footprints and orientation of the one nearest the field.
  938:{0:['front',265.4,-634.3,283.2,-634.5],2:['return',283.1,-640.9,295.9,-641],
       7:['wing',265.2,-654.9,265.4,-634.3]},
  939:{0:['wing',264.6,-702.8,264.9,-682.2],1:['return',264.9,-682.2,276.7,-682.3]},
  946:{0:['front',264.1,-754.1,282,-754.3],2:['return',282,-760.7,294.8,-760.8],
       7:['wing',263.8,-774.7,264.1,-754.1]},
  947:{0:['wing',263.3,-822.6,263.5,-802],1:['return',263.5,-802,275.5,-802.1]},
  // Two staggered white window stacks at the right edge of the photograph.
  941:{0:['service',497,-640.1,497.2,-624.3],10:['service',487.6,-658.5,487.8,-640]}
};

function profile(id,i,[x,z],[X,Z]){
  const e=rows[id]?.[i];
  return e&&x===e[1]&&z===e[2]&&X===e[3]&&Z===e[4]?e[0]:null;
}
export function schoolFace(id,i,a,b){
  return !!profile(id,i,a,b);
}

export function wonderlandSkyline({buf,lin,rng},id,i,a,b,base,fh,floors,par){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const sx=(b[0]-a[0])/length,sz=(b[1]-a[1])/length;
  const N=[-sz,0,sx],east=[sx,0,sz],west=[-sx,0,-sz],up=[0,1,0],down=[0,-1,0];
  const P=(s,d,y)=>[a[0]+sx*s-sz*d,y,a[1]+sz*s+sx*d];
  const r=rng(id*173),top=base+fh*floors,roof=top+par,foot=base+fh;
  const batch=m=>buf(m,a[0],a[1]),q=batch('plain'),m=batch('metal'),guard=batch('foyer');
  const glass=batch('glass'),fabric=batch('cloth');
  const trim=lin('#eceef0'),grey=lin('#999fa2'),dark=lin('#424d55'),stone=lin('#d4d7db');
  const uv=(u,v,x=0,y=0)=>[[x,y],[x+u,y],[x+u,y+v],[x,y+v]];
  function plane(B,l,h,y,Y,d,c,tex=uv((h-l)/3,(Y-y)/3),seed){
    B.quad(P(l,d,y),P(h,d,y),P(h,d,Y),P(l,d,Y),N,tex,c,seed);
  }
  // Both sides of the fins need outward winding for correct lighting.
  const flip=([a,b,c,d])=>[a,d,c,b];
  function cap(l,h,y,d,D,c,underside=false){
    const tex=uv((h-l)/3,(D-d)/3);
    if(underside)q.quad(P(l,d,y),P(h,d,y),P(h,D,y),P(l,D,y),down,tex,c);
    else q.quad(P(l,d,y),P(l,D,y),P(h,D,y),P(h,d,y),up,flip(tex),c);
  }
  function cheek(x,y,Y,d,D,left,c){
    const tex=uv((D-d)/3,(Y-y)/3);
    if(left)q.quad(P(x,d,y),P(x,D,y),P(x,D,Y),P(x,d,Y),west,tex,c);
    else q.quad(P(x,d,y),P(x,d,Y),P(x,D,Y),P(x,D,y),east,flip(tex),c);
  }
  function fin(x,w,y,Y,d,D,c){
    plane(q,x-w/2,x+w/2,y,Y,D,c);
    for(const s of [-1,1])cheek(x+s*w/2,y,Y,d,D,s<0,stone);
    cap(x-w/2,x+w/2,Y,d,D,c);
  }
  // Step up above each balcony pair. A ventilated screen with masonry
  // returns makes the silhouette read correctly from either side.
  function screen(l,h,height){
    const Y=roof+height,d=.376;
    plane(guard,l,h,roof-.07,Y,d,[.85,.94,1.04],uv(3,1));
    for(const x of [l+.08,h-.08]){
      fin(x,.16,roof,Y+.35,-3.8,d+.14,trim);
    }
    const count=Math.max(3,Math.round((h-l)/.89));
    for(let j=1;j<count;j++){
      const x=l+j*(h-l)/count;
      plane(m,x-.044,x+.044,roof,Y,d+.042,dark);
    }
    plane(m,l,h,Y-.15,Y+.046,d+.066,grey);
    cap(l,h,Y,-.07,d+.075,grey);
  }
  // Leave the entire first residential level to the existing lobby.
  plane(q,0,length,foot,roof,.002,stone);
  const kind=profile(id,i,a,b);
  const from=kind==='join'?9.42:0;
  plane(q,from,length,top-.18,roof,.56,trim);
  // Keep the glazing at least 16 cm ahead of its solid back wall.
  // A few cm flicker on the more distant blocks from the street.
  // The glass atlas has four panes per cell.
  // Retain glass seeds for lights, including the tall, narrow stair lights.
  const pane=[1.82,1.63,1.49],back=[.77,.85,.94];
  if(kind!=='front'){
    const pale=lin('#e2e3e5'),edge=lin('#f2f2f3'),lining=lin('#b3bac1');
    const stack=(x,w,j,h,H,d,slot,c=pane)=>{
      const step=w>3?.25:w>1.9?.125:.0625;
      const y=base+j*fh;
      plane(glass,x,x+w,y+h,y+H,d,c,uv(step,.18,.25*(slot%4),.25*(j%4)+.061),wallSeed(id,i,slot));
      plane(q,x-.095,x+w+.095,y+h-.18,y+h,d+.134,pale);
      cap(x-.095,x+w+.095,y+h,d,d+.134,edge);
    };
    if(kind==='end'||kind==='join'){
      // Blank blades frame one narrow stair stack. Keep the first
      // 9.4 m of 23座 solid against the return of 22座.
      const start=from+(length-from)*.37,w=kind==='join'?2.78:4.24;
      plane(q,from,length,foot,roof,.072,pale);
      for(const x of [start-.27,start+w+.27])
        fin(x,.54,foot,roof+.02,.078,.72,edge);
      plane(q,start,start+w,foot,top,.17,lining);
      for(let j=1;j<floors;j++){
        const y=base+j*fh;
        stack(start+.21,w-.42,j,.6,2.69,.34,0,back);
        plane(q,start,start+w,y-.12,y+.24,.59,pale);
        cap(start,start+w,y+.24,.17,.59,pale);
        plane(guard,start,start+w,y+.24,y+1.03,.57,[.76,.84,.88],uv(2,1));
        plane(m,start,start+w,y+1.03,y+1.14,.61,dark);
        if(kind!=='join')stack(start+w+.82,1.18,j,1.21,2.56,.29,1);
      }
      return;
    }
    if(kind==='return'){
      // The recessed face beside the screened projection has a single
      // open stack and a much wider, banded group of enclosed windows.
      const l=.36,h=length*.338;
      const right=length-.29;
      plane(q,h+.14,right,foot,top,.091,pale);
      plane(glass,l,h,foot,top,.236,back,uv(.25,(floors-1)/4,0,0),wallSeed(id,i,0));
      for(let j=1;j<floors;j++){
        const y=base+j*fh;
        plane(q,l,h,y-.15,y+.19,.974,stone);
        cap(l,h,y-.15,.106,.974,grey,true);
        cap(l,h,y+.19,.106,.974,pale);
        plane(guard,l,h,y+.19,y+1.19,.91,[.82,.88,.98],uv(2,1));
        plane(m,l,h,y+1.16,y+1.26,.94,dark);
        if(r()>.54){
          const x=l+.12+r()*(h-l-.82);
          plane(fabric,x,x+.63,y+1.04,y+2.36,.69,[1,.99,1],uv(.245,.245,(r()*4|0)/4,(r()*4|0)/4));
        }
        const w=(right-h-.65)/2;
        stack(h+.32,w,j,.68,2.44,.283,1);
        stack(h+.55+w,w,j,.68,2.44,.283,2);
      }
      fin(l-.15,.3,foot,roof+.045,.019,1.02,edge);
      fin(h+.14,.28,foot,roof+.045,.019,1.02,edge);
      screen(l,h,2.8);
      screen(h+.34,right,1.42);
      return;
    }
    // The west cheeks have grouped slit windows and vents, with more
    // exposed glass toward the rear. The short return of 24座 has two
    // broad rows instead, broken by narrow concrete uprights.
    const service=kind==='service',w=service?length*.257:3.47;
    const reverse=id===939||id===947;
    const X=(x,d)=>reverse?length-x-d:x;
    plane(q,0,length,foot,roof,.043,pale);
    fin(X(.16,0),.31,foot,roof+.028,.05,.36,edge);
    fin(X(length-.19,0),.34,foot,roof+.028,.05,.57,edge);
    const start=.47;
    for(let j=1;j<floors;j++){
      const y=base+j*fh;
      stack(X(start,w),w,j,.84,2.56,.29,0);
      stack(X(start+w+.41,w),w,j,.84,2.56,.29,1);
      const slit=service?1.93:1.61;
      stack(X(length-3.46,slit),slit,j,1.1,2.27,.28,2,back);
      if(!service){
        const x=X(9.2,2.2);
        plane(m,x,x+2.2,y+.67,y+2.14,.237,dark);
        for(let l=0;l<4;l++)plane(q,x,x+2.2,y+.78+l*.33,y+.9+l*.33,.385,lining);
        plane(q,x-.1,x+2.3,y+.48,y+.67,.389,pale);
      }
    }
    return;
  }
  // Pale and cool blinds cover some individual panes. Seed this
  // independently from the hanging clothes on the neighbouring balconies.
  const blinds=rng(id*1631+i);
  const closed=[lin('#61798a'),lin('#758b9d'),lin('#92a4af'),lin('#9ea9a4')];
  const twin=length>30,split=id===931?4.46:2.78;
  const width=(length-(twin?split:0))/(twin?2:1);
  if(twin){
    const cols=id===931?1:2;
    const w=(split-.4)/cols;
    for(let k=0;k<cols;k++){
      const l=width+.19+k*w;
      for(let j=1;j<floors;j++){
        const y=base+j*fh;
        plane(glass,l+.11,l+w-.11,y+.54,y+2.56,.226,pane,uv(.25,.25,.25,(j%4)*.25),wallSeed(id,i,20+k));
        plane(q,l+.03,l+w-.03,y+.37,y+.54,.235,trim);
      }
    }
  }
  for(const offset of twin?[0,length-width]:[0]){
    const inner=width*(id===931?.336:.382);
    const boundaries=[offset,offset+(width-inner)/2,offset+(width+inner)/2,offset+width];
    for(let k=0;k<3;k++){
      const l=boundaries[k]+.17,h=boundaries[k+1]-.17;
      const open=k===1,proj=open?1.18:.59;
      // Full-height back wall, using the same illuminated glass atlas
      // as other individually seeded windows in the town.
      const slot=(offset?3:0)+k,seed=wallSeed(id,i,slot);
      const c=open?back:pane;
      plane(glass,l,h,foot,top,open?.236:.284,c,uv(open?.5:.25,(floors-1)/4,.25*(slot%3),.25*(id%4)),seed);
      for(let j=1;j<floors;j++){
        const y=base+fh*j;
        if(open){
          plane(q,l,h,y-.155,y+.098,proj,stone);
          cap(l,h,y-.155,.04,proj,grey,true);
          cap(l,h,y+.098,.04,proj,trim);
          plane(guard,l,h,y+.098,y+1.09,proj-.066,[.68,.76,.84],uv(4,1));
          plane(m,l,h,y+1.07,y+1.14,proj-.024,dark);
          if(r()<.49){
            const n=1+Math.floor(r()*3),start=l+.45+r()*(h-l-2.63);
            for(let j=0;j<n;j++){
              const x=start+j*.58,d=.71+.09*r();
              plane(fabric,x,x+.49,y+1+r()*.38,y+2.29,d,[1,.98,.97],uv(.245,.245,(r()*4|0)/4,(r()*4|0)/4));
            }
          }
        }else{
          const band=(j+id)%7===2?.74:.56;
          plane(q,l,h,y-.14,y+band,proj,stone);
          plane(q,l,h,y+band-.102,y+band+.012,proj+.036,trim);
          cap(l,h,y+band,.268,proj+.029,trim);
          const rail=r()<.26;
          if(rail)plane(guard,l+.06,h-.06,y+band+.013,y+1.04,.447,[.83,.89,.95],uv(3,1));
          if(blinds()<.57){
            const n=blinds()<.56?2:1,w=(h-l)/4;
            const begin=Math.floor(blinds()*(5-n));
            const low=Math.max(rail?1.11:.9,band+.19)+blinds()**2*.61;
            const tone=closed[Math.floor(blinds()*closed.length)];
            for(let k=begin;k<begin+n;k++)
              plane(q,l+k*w+.07,l+(k+1)*w-.07,y+low,y+2.76,.428,tone);
          }
        }
      }
      const mullions=open?2:4;
      for(let j=1;j<mullions;j++){
        const x=l+(h-l)*j/mullions;
        fin(x,open?.19:.092,foot,top,open?.24:.297,open?1.205:.49,open?grey:dark);
      }
      screen(l,h,open?4.47:1.92);
    }
    for(const [j,x] of boundaries.entries()){
      const center=j===1||j===2;
      const u=j===0?x+.17:j===3?x-.17:x;
      fin(u,.34,foot,roof+.064,.009,center?1.29:.72,trim);
    }
  }
}
