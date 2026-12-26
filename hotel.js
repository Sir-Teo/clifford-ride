import {wallSeed} from './architecture.js';

// Map data © OpenStreetMap contributors, ODbL. See docs/clifford-hotel.md.
const hotelRing='7226,-9815,7231,-9173,7430,-9174,7425,-9816';

export function isCliffordHotel(b){
  return b?.[0]===8 && b[1]===15 && b[2]===1 && b[3]==='祈福酒店' && b[4]?.join(',')===hotelRing;
}

// The photographed elevation has fourteen bays, nine balcony tiers and a
// taller glazed band below the lettering. Mirror that rhythm on the rear.
// All offsets are relative to the same exterior edges used for collision.
export function hotelFront(tower,{box,sign,buf,ground}){
  const {p,top,lo}=tower;
  const podium=lo+13.4,band=top-8,crown=top-3.15,step=(band-podium)/9;
  const trim='#fffcf4',stone='#ded4bf',paint='#006750';
  const windowUV=[[19,769],[237,769],[237,989],[19,989]].map(pair=>pair.map(v=>v/1024));
  const repeat=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
  const teal=[.47,1,.8],blue=[.54,.98,.94],black=[.025,.03,.032];
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length,angle=Math.atan2(-dz,dx),normal=[-dz,0,dx];
    const point=(s,y,d)=>[x+s*dx-dz*d,y,z+s*dz+dx*d];
    const block=(s,y,d,w,h,depth,c=trim)=>box('plain',...point(s,y,d),w,h,depth,c,angle);
    const pane=(mat,s,y,d,w,h,uv,tint,seed)=>{
      const a=s-w/2,b=s+w/2;
      buf(mat,x,z).quad(point(a,y,d),point(b,y,d),point(b,y+h,d),point(a,y+h,d),normal,uv,tint,seed);
    };
    // Each side has fewer than sixteen bays with sixteen slots per bay.
    // An odd stride permutes their IDs in the 16-bit vertex attribute.
    const mid=length/2,baseID=wallSeed(922,0);
    const seed=(q,f)=>(baseID+(i*256+q*16+f)*40503)&65535;
    // Two stepped cornices follow the white podium all the way around.
    block(mid,podium-.82,.35,length+1.6,.57,.9,stone);
    block(mid,podium-.25,.47,length+2.12,.25,1.18);
    block(mid,band-.2,.29,length+1.4,.22,.82);
    block(mid,top-.17,.22,length+1.04,.17,.6);
    if(length>50){
      const w=(length-1.6)/14,front=-dz>0;
      for(let q=0;q<=14;q++){
        const s=.8+q*w;
        block(s,podium,.58,.67,band-podium,1.25);
        if(q===14)break;
        const centre=s+w/2;
        for(let f=0;f<9;f++){
          const y=podium+step*f;
          // One cropped sliding door from the green tower atlas. Preserve the
          // interior shader and give every room an independent lighting seed.
          pane('hi',centre,y+.12,.042,w-1.18,step-.49,windowUV,teal,seed(q,f));
          pane('rail',centre,y+.16,1.12,w-.6,1.04,repeat((w-.6)/1.04,1),black);
        }
        block(centre,band+.16,.22,w-.58,crown-band-.28,.51,'#344a4e');
        pane('glass',centre,band+.21,.53,w-.67,crown-band-.39,repeat(.25,.5),blue,seed(q,10));
        if(q<2||q>11){
          block(centre,crown+.46,.06,w-.85,2,.15,'#263543');
          for(let j=0;j<5;j++)block(centre,crown+.64+j*.35,.15,w-.92,.063,.09,'#4a5861');
        }
        const [a,,b]=point(centre,0,.09);
        // The street drops more than two metres along the wall. Bring the
        // entrance down to the local pavement, keeping the lintels level.
        const base=ground(a,b)+.08;
        const entry=front && (q===6||q===7);
        pane('glass',centre,base,.08,w-.88,lo+9-base,repeat(.25,.75),teal,seed(q,11));
        if(!entry) pane('hi',centre,lo+9.55,.08,w-1.5,1.97,windowUV,teal,seed(q,12));
        else{
          block(centre,base+3.1,.13,w-.84,.14,.16,'#263f40');
          for(const side of [-1,1])block(centre+side*.17,base+.87,.18,.05,.86,.08,'#e6c582');
        }
      }
      for(let f=0;f<=9;f++){
        const y=podium+step*f;
        block(mid,y-.12,.6,length-.88,.29,1.36);
        block(mid,y-.14,1.27,length-.85,.09,.18,stone);
      }
      block(mid,crown-.18,.34,length,.2,.82);
      sign('C L I F F O R D   H O T E L',...point(mid,crown+1.45,.16),angle,42,2.95,{fg:paint,glow:1.25,fill:.95});
      if(front){
        const [a,,b]=point(mid,0,.1),y=ground(a,b)+4.3;
        block(mid,y,1.38,11,.38,2.88,stone);
        block(mid,y+.32,1.44,11.2,.18,3.04);
        sign(['祈福酒店','CLIFFORD HOTEL'],...point(mid,lo+10.62,.17),angle,8.3,2.76,{fg:paint,glow:1.5});
      }
    }else{
      // Paired punched windows and the narrow vertical strip beside the
      // sign. The photographed return is the one beside the entrance road.
      const east=s=>dx>0?s:length-s;
      for(let f=0;f<11;f++){
        const y=f<9?podium+f*step:band+(f-9)*(crown-band)/2;
        for(const q of [0,1])pane('hi',east(9.4+q*2.3),y+.58,.054,1.18,1.32,windowUV,teal,seed(q,f));
      }
      for(let f=0;f<4;f++)pane('hi',east(7),lo+f*3.1+.7,.05,3,1.88,windowUV,teal,seed(4,f));
      pane('glass',east(18.35),podium+.08,.09,1.02,crown-podium-.24,repeat(.0625,2.75),teal,seed(2,1));
      pane('glass',east(18.35),lo+.4,.09,1.02,11.1,repeat(.0625,1),teal,seed(2,2));
      block(east(14.65),podium,.36,4.9,top-podium-.17,.82);
      sign([...'祈福酒店'],...point(east(14.65),top-7.9,.83),angle,3.64,14.3,{fg:paint,glow:1.25,fill:.95});
    }
  }
}

// The approach crosses a generated verge between the paired doors and
// road 439. Leave lamps and other street equipment untouched.
export const hotelApproach=({x,z,k})=>
  (k===0||k===2||k===4) && x>742.6 && x<756 && Math.abs(z+949.5)<5.6;
