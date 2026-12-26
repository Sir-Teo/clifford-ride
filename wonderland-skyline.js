// Clifford School's photograph gives a particularly clear view of these
// four south faces. The dark balcony pairs sit between pale window stacks.
// Each screen is a lightweight addition over the existing roof datum.
import {wallSeed} from './architecture.js';

const rows=new Map([
  [938,[0,265.4,-634.3,283.2,-634.5]],
  [931,[0,316.1,-624.9,355.8,-625.3]],
  [930,[3,374.1,-636.8,413.7,-637.2]],
  [932,[1,413.8,-626.3,453.4,-626.6]]
]);

export function schoolFace(id,i,[x,z],[X,Z]){
  const edge=rows.get(id);
  return !!edge&&edge[0]===i&&x===edge[1]&&z===edge[2]&&X===edge[3]&&Z===edge[4];
}

export function wonderlandSkyline({buf,lin,rng},id,i,a,b,base,fh,floors,par){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const sx=(b[0]-a[0])/length,sz=(b[1]-a[1])/length;
  const N=[-sz,0,sx],east=[sx,0,sz],west=[-sx,0,-sz],up=[0,1,0],down=[0,-1,0];
  const P=(s,d,y)=>[a[0]+sx*s-sz*d,y,a[1]+sz*s+sx*d];
  const r=rng(id*173),top=base+fh*floors,roof=top+par,foot=base+fh;
  const batch=m=>buf(m,a[0],a[1]),q=batch('plain'),m=batch('metal'),guard=batch('foyer');
  const glass=batch('glass'),fabric=batch('cloth');
  const trim=lin('#dbdbd4'),grey=lin('#999fa2'),dark=lin('#424d55'),stone=lin('#c5c7c4');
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
  plane(q,0,length,top-.18,roof,.32,trim);
  const twin=length>30,split=id===931?4.46:2.78;
  const width=(length-(twin?split:0))/(twin?2:1);
  if(twin){
    const cols=id===931?1:2;
    const w=(split-.4)/cols;
    for(let k=0;k<cols;k++){
      const l=width+.19+k*w;
      for(let j=1;j<floors;j++){
        const y=base+j*fh;
        plane(glass,l+.11,l+w-.11,y+.54,y+2.56,.058,[.79,.87,.91],uv(.25,.25,.25,(j%4)*.25),wallSeed(id,i,20+k));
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
      const c=open?[.4,.48,.58]:[.82,.9,.93];
      plane(glass,l,h,foot,top,open?.048:.284,c,uv(open?.5:.44,(floors-1)/4,.25*(slot%3),.25*(id%4)),seed);
      for(let j=1;j<floors;j++){
        const y=base+fh*j;
        if(open){
          plane(q,l,h,y-.155,y+.098,proj,stone);
          cap(l,h,y-.155,.04,proj,grey,true);
          cap(l,h,y+.098,.04,proj,trim);
          plane(guard,l,h,y+.098,y+1.09,proj-.066,[.47,.58,.66],uv(4,1));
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
          if(r()<.26)plane(guard,l+.06,h-.06,y+band+.013,y+1.04,.308,[.65,.72,.78],uv(3,1));
        }
      }
      const mullions=open?2:4;
      for(let j=1;j<mullions;j++){
        const x=l+(h-l)*j/mullions;
        fin(x,open?.19:.092,foot,top,open?.069:.297,open?1.205:.419,open?grey:dark);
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
