// The long south faces, shorter returns and stair wells visible from
// Clifford School and 18街. Match edges rather than assuming that all
// approximately rectangular towers have the same windows.
import {wallSeed} from './architecture.js';
import {balconyFloors,separatorWidth} from './wonderland-balconies.js';

const rows={
  // Above the central rooflights, 13 and 14 share the stepped western
  // return and paired screen rhythm of 22 and 23. See estate-east-gaps.
  928:{3:['front',371.7,-754.9,411.2,-755.2],2:['end',371.5,-774.7,371.7,-754.9]},
  929:{1:['front',411.3,-744.3,450.9,-744.7],0:['join',411.1,-764.2,411.3,-744.3]},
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
  // Above the southern street the paired balcony stacks are flanked
  // by dark spandrels. The small windows face inward toward the notch.
  940:{10:['front',528,-624.6,551.7,-624.8]},
  941:{0:['service',497,-640.1,497.2,-624.3],1:['front',497.2,-624.3,520.9,-624.5],
       10:['service',487.6,-658.5,487.8,-640]}
};

function profile(id,i,[x,z],[X,Z]){
  const e=rows[id]?.[i];
  return e&&x===e[1]&&z===e[2]&&X===e[3]&&Z===e[4]?e[0]:null;
}
export function schoolFace(id,i,a,b){
  return !!profile(id,i,a,b);
}

// Compact export rings have no source ID. Match every detailed edge
// before applying the same silhouette to the small building batches.
export function schoolPlan(p){
  for(const [id,faces] of Object.entries(rows)){
    if(Object.keys(faces).every(i=>p[i]&&profile(id,i,p[i],p[(+i+1)%p.length])))
      return {id:+id,faces};
  }
}

export function frontLayout(id,length){
  // Opposite hands at the 24座 / 25座 recess, with a narrow light
  // in the last pale pier. Leave the lobby beneath the first slab.
  if(id===940||id===941){
    const width=length-2.42;
    return {width,inner:8.24,offsets:[id===940?2.42:0],light:id===940?0:width};
  }
  const twin=length>30,split=id===931?4.46:2.78;
  const width=(length-(twin?split:0))/(twin?2:1);
  return {twin,split,width,inner:width*(id===931?.447:.468),offsets:twin?[0,length-width]:[0]};
}

export function wonderlandSkyline({buf,lin,rng},id,i,a,b,base,fh,floors,par){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const sx=(b[0]-a[0])/length,sz=(b[1]-a[1])/length;
  const N=[-sz,0,sx],east=[sx,0,sz],west=[-sx,0,-sz],up=[0,1,0],down=[0,-1,0];
  const P=(s,d,y)=>[a[0]+sx*s-sz*d,y,a[1]+sz*s+sx*d];
  const top=base+fh*floors,roof=top+par,foot=base+fh;
  const batch=m=>buf(m,a[0],a[1]),q=batch('plain'),m=batch('metal'),guard=batch('foyer');
  const glass=batch('glass'),fabric=batch('cloth'),rail=batch('rail');
  const trim=lin('#e9e6db'),grey=lin('#908f8c'),dark=lin('#464745'),stone=lin('#cecabe');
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
  function cheek(x,y,Y,d,D,left,c,B=q){
    const tex=uv((D-d)/3,(Y-y)/3);
    if(left)B.quad(P(x,d,y),P(x,D,y),P(x,D,Y),P(x,d,Y),west,tex,c);
    else B.quad(P(x,d,y),P(x,d,Y),P(x,D,Y),P(x,D,y),east,flip(tex),c);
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
    plane(guard,l,h,roof-.07,Y,d,[.71,.58,.54],uv(3,1));
    for(const x of [l+.08,h-.08]){
      fin(x,.16,roof,Y+.35,-3.8,d+.14,trim);
    }
    const count=Math.max(3,Math.round((h-l)/.89));
    for(let j=1;j<count;j++){
      const x=l+j*(h-l)/count;
      plane(m,x-.044,x+.044,roof,Y,d+.102,dark);
    }
    if(height>2)plane(m,l,h,Y-height*.51,Y-height*.51+.10,d+.18,dark);
    plane(m,l,h,Y-.15,Y+.046,d+.19,grey);
    cap(l,h,Y,-.07,d+.19,grey);
  }
  const balcony=(l,h,projection,count,slot)=>balconyFloors(
    {plane,cap,cheek,uv,q,m,guard,rail,fabric,lin,rng},
    {l,h,projection,count,base,fh,floors,seed:id*16384+i*1024+slot*128});
  // Leave the entire first residential level to the existing lobby.
  plane(q,0,length,foot,roof,.002,stone);
  const kind=profile(id,i,a,b);
  const from=kind==='join'?9.42:0;
  plane(q,from,length,top-.18,roof,.56,trim);
  // Keep the glazing at least 16 cm ahead of its solid back wall.
  // A few cm flicker on the more distant blocks from the street.
  // The glass atlas has four panes per cell.
  // Retain glass seeds for lights, including the tall, narrow stair lights.
  const pane=[1.82,1.32,1.06],back=[.87,.62,.49];
  // Pale and cool blinds cover some individual panes. Seed this
  // independently from the hanging clothes on the neighbouring balconies.
  const blinds=rng(id*1631+i);
  const closed=['#716f69','#979792','#ded6bc','#a2aaa5','#a3917b'].map(lin);
  if(kind!=='front'){
    const pale=lin('#e2e3e5'),edge=lin('#f2f2f3'),lining=lin('#b3bac1');
    const stack=(x,w,j,h,H,d,slot,c=pane)=>{
      const step=w>3?.25:w>1.9?.125:.0625;
      const y=base+j*fh;
      plane(glass,x,x+w,y+h,y+H,d,c,uv(step,.18,.25*(slot%4),.25*(j%4)+.061),wallSeed(id,i,slot));
      if(w>3&&blinds()<.43){
        const k=Math.floor(blinds()*4),left=x+w*k/4+.04;
        plane(q,left,left+w/4-.08,y+h+.12+blinds()*.64,y+H-.06,d+.17,
          closed[Math.floor(blinds()*closed.length)]);
      }
      plane(q,x-.095,x+w+.095,y+h-.18,y+h,d+.134,pale);
      cap(x-.095,x+w+.095,y+h,d,d+.134,edge);
    };
    if(kind==='end'||kind==='join'){
      // Blank blades frame one narrow stair stack. Keep the first
      // 9.4 m solid at both the 13–14 and 22–23 junctions.
      const start=from+(length-from)*.37,w=kind==='join'?2.78:4.24;
      plane(q,from,length,foot,roof,.072,pale);
      for(const x of [start-.27,start+w+.27])
        fin(x,.54,foot,roof+.02,.078,1.12,edge);
      plane(q,start,start+w,foot,top,.17,lining);
      // Return the plaster around the narrow light beside the stair.
      // This also screens the sub-pixel opening at grazing angles.
      if(kind!=='join')for(const x of [start+w+.73,start+w+2.09])
        fin(x,.18,foot,top,.078,.56,pale);
      for(let j=1;j<floors;j++){
        const y=base+j*fh;
        stack(start+.21,w-.42,j,.6,2.69,.34,0,back);
        plane(q,start,start+w,y-.12,y+.24,.59,pale);
        cap(start,start+w,y+.24,.17,.59,pale);
        plane(guard,start,start+w,y+.24,y+.59,.57,[.73,.61,.53],uv(2,1));
        plane(rail,start,start+w,y+.59,y+1.03,.57,dark,uv(2,1));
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
      balcony(l,h,.974,1,0);
      for(let j=1;j<floors;j++){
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
    const start=.47,vent=lin('#64666b');
    // Small projecting bays face the lane on the two stepped west
    // returns of 24座. The dark head, sills and jambs wrap as one frame.
    if(service){
      for(const x of [start-.10,start+w+.205,start+2*w+.51])
        fin(x,.17,foot,top,.09,.62,lining);
    }
    for(let j=1;j<floors;j++){
      const y=base+j*fh;
      stack(X(start,w),w,j,.84,2.56,.29,0);
      stack(X(start+w+.41,w),w,j,.84,2.56,.29,1);
      const slit=service?1.93:1.61;
      stack(X(length-3.46,slit),slit,j,1.1,2.27,.28,2,back);
      if(service){
        plane(m,start-.1,start+2*w+.51,y+.35,y+.66,.55,dark);
        cap(start-.1,start+2*w+.51,y+.35,.046,.55,grey,true);
        plane(q,start-.1,start+2*w+.51,y+2.56,y+2.77,.55,edge);
        cap(start-.1,start+2*w+.51,y+2.56,.046,.55,grey,true);
      }else{
        const x=X(9.2,2.2);
        plane(m,x,x+2.2,y+.67,y+2.14,.237,vent);
        for(let l=0;l<3;l++)plane(q,x,x+2.2,y+.83+l*.46,y+.98+l*.46,.422,grey);
        plane(q,x-.1,x+2.3,y+.48,y+.67,.389,pale);
      }
    }
    return;
  }
  const {twin,split,width,inner,offsets,light}=frontLayout(id,length);
  const fascia=light==null?stone:lin('#585556');
  if(light!=null){
    const l=light+.36;
    for(let j=1;j<floors;j++){
      const y=base+fh*j;
      plane(glass,l,l+1.7,y+1.04,y+2.64,.236,back,uv(.125,.13,0,j%4*.25+.06),wallSeed(id,i,8));
      plane(m,l-.05,l+1.75,y+.94,y+1.04,.28,dark);
    }
  }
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
  for(const offset of offsets){
    const boundaries=[offset,offset+(width-inner)/2,offset+(width+inner)/2,offset+width];
    for(let k=0;k<3;k++){
      const l=boundaries[k]+.17,h=boundaries[k+1]-.17;
      const open=k===1,proj=open?1.18:.59;
      // Full-height back wall, using the same illuminated glass atlas
      // as other individually seeded windows in the town.
      const slot=(offset?3:0)+k,seed=wallSeed(id,i,slot);
      const c=open?back:pane;
      plane(glass,l,h,foot,top,open?.236:.284,c,uv(open?.5:.25,(floors-1)/4,.25*(slot%3),.25*(id%4)),seed);
      if(open){
        balcony(l,h,proj,2,slot);
        fin((l+h)/2,separatorWidth,foot,top,.24,.72,stone);
      }else{
        for(let j=1;j<floors;j++){
          const y=base+fh*j,band=.68;
          plane(q,l,h,y-.19,y+band,proj,fascia);
          cap(l,h,y+band,.268,proj,trim);
          cap(l,h,y-.19,.268,proj,grey,true);
          plane(m,l,h,y+band,y+band+.13,.47,dark);
          // Deep silver transoms catch the low sun. Blinds stop at
          // different heights behind the frame, never on the mullions.
          const w=(h-l)/4;
          plane(m,l,h,y+2.29,y+2.39,.482,grey);
          const n=Math.floor(blinds()*5);
          if(n){
            const first=blinds()<.5?0:4-n;
            const tone=closed[Math.floor(blinds()*closed.length)];
            const low=.92+blinds()**2*1.12;
            plane(q,l+first*w+.065,l+(first+n)*w-.065,y+low,y+2.9,.409,tone);
          }
        }
        for(let j=1;j<4;j++){
          fin(l+(h-l)*j/4,.092,foot,top,.297,.49,dark);
        }
      }
      screen(l,h,open?4.47:1.92);
    }
    for(const [j,x] of boundaries.entries()){
      const center=j===1||j===2;
      const u=j===0?x+.17:j===3?x-.17:x;
      fin(u,.34,foot,roof+.064,.009,center?1.29:.72,trim);
      if(center)plane(m,u-.065,u+.065,foot,roof+.06,1.307,dark);
    }
  }
}
