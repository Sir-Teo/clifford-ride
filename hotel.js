import {wallSeed} from './architecture.js';

// Map data © OpenStreetMap contributors, ODbL. See docs/clifford-hotel.md.
const hotelRing='7226,-9815,7231,-9173,7430,-9174,7425,-9816';

export function isCliffordHotel(b){
  return b?.[0]===8 && b[1]===15 && b[2]===1 && b[3]==='祈福酒店' && b[4]?.join(',')===hotelRing;
}

// The photographed elevation has fourteen bays, nine balcony tiers and a
// taller glazed band below the lettering. Mirror that rhythm on the rear.
// All offsets are relative to the same exterior edges used for collision.
export function hotelFront(tower,{box,sign,buf,ground,patch,mats}){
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
        for(const q of [0,1])pane('hi',east(9.4+q*2.3),y+.58,dx>0?.096:.054,1.18,1.32,windowUV,teal,seed(q,f));
      }
      if(dx>0){
        // South return facing the office lane, visible in the January
        // 2021 Baidu panorama at the west end of the service court.
        // Two distinct glazed strips at the podium, a shallow double
        // canopy over a side entrance and no high vertical name here.
        // Keep the compact shell's generic apartment print behind
        // the broad areas of plain render between the small openings.
        block(mid,lo-.84,.025,length,top-lo+.61,.09,'#f5f1e7');
        const door=10.64,ink='#384441';
        const [X,,Z]=point(door,0,.12),sill=ground(X,Z)+.098;
        const frame=(s,y,w,h)=>block(s,y,.093,w,h,.139,ink);
        const strip=(s,y,w,h,q)=>{
          frame(s,y,w,h);
          pane('glass',s,y+.066,.182,w-.113,h-.132,repeat(.125,h*.085),[.63,1.04,.83],seed(q,1));
        };
        strip(4.66,lo+2.18,1.32,7.23,3);
        strip(4.66,lo+10.43,1.32,1.46,4);
        strip(4.66,podium+.06,1.21,crown-podium-.32,5);
        strip(4.66,crown+.28,1.18,1.79,6);
        for(let f=0;f<9;f++)block(4.66,podium+step*f,.192,1.2,.125,.062,ink);
        block(4.66,band,.194,1.26,.133,.075,ink);
        for(let f=0;f<2;f++){
          const y=lo+4.47+f*5.33;
          strip(door,y,4.11,f===0?4.69:1.86,7+f);
          for(const j of [-1,0,1])block(door+j,y,.192,.052,f===0?4.69:1.86,.065,ink);
        }
        for(const j of [1,2])block(door,lo+4.47+1.56*j,.19,4.11,.068,.084,ink);
        for(let f=0;f<3;f++)
          block(mid,lo+2.2+3.51*f,.075,length,.033,.018,'#bcb4a3');
        block(mid,band-.45,.31,length+.42,.29,.72,stone);
        // The two door leaves sit behind an open stone eyebrow.
        frame(door,sill,4.46,3.48);
        for(const j of [-1,1]){
          pane(mats?.clinicHall?'clinicHall':'lobbyGlass',door+j*1.05,sill+.045,.184,2.04,3.24,repeat(.5,.96),teal,seed(9,j+2));
          block(door+j*.143,sill+.83,.264,.057,1.12,.072,'#b49b6d');
          block(door+j*2.36,sill,.28,.35,3.67,.48,stone);
        }
        block(door,sill+2.56,.196,4.32,.134,.075,ink);
        for(const [h,d,width,t,c] of [[3.42,1.18,5.7,.24,stone],[3.66,1.28,5.97,.11,trim],
            [3.77,.32,5.58,.23,'#847964'],[4,1.27,6.02,.177,trim]])
          block(door,sill+h,d,width,t,2*d,c);
        for(const j of [-1,0,1]){
          block(door+j*2.49,sill+3.75,1.38,.12,.265,2.15,'#b4a88d');
        }
        // Wall-mounted equipment on the left jamb, just below the fascia.
        for(const j of [-1,1]){
          block(door-3.23+j*.123,sill+.36,.172,.05,3.14,.075,'#baab94');
          block(door-3.15,sill+1.47+j*.29,.32,.74,.47,.34,'#bfb49f');
          for(let i=0;i<4;i++)
            block(door-3.22,sill+1.55+j*.29+i*.085,.503,.44,.038,.018,'#766c5b');
        }
        block(door,sill+.04,.27,4.36,.06,.53,'#89847a');
        if(mats?.yardLamp||mats?.clinicLight)for(const j of [-1,0,1])
          box(mats.yardLamp?'yardLamp':'clinicLight',...point(door+j*1.55,sill+3.394,1.47),.73,.036,.22,'#fce4b9',angle);
        const court=patch?.(723.16,-917.29,742.91,-910.41,18,(g,w,d)=>{
          g.fillStyle='#aaa399';g.fillRect(0,0,w,d);
          for(let j=0;j<8;j++)for(let k=0;k<20;k++){
            g.fillStyle=['#c8c2b5','#bdb7ae','#c5bfb4','#c1baaf'][(k*7+j*5+k*j)%4];
            g.fillRect(k*w/20,j*d/8,w/20-.035,d/8-.035);
          }
          g.fillStyle='#62574241';g.fillRect(7.58,0,6.02,2.57);
          g.fillStyle='#6a706a';
          for(const x of [5.8,15.65])for(let i=0;i<18;i++)g.fillRect(x,2+i*.079,.46,.055);
        },.093,.85);
        // The sidewalk follows the oblique road. Fan the outer rows of
        // paving towards that edge, retaining the flat doorway threshold.
        const a=court?.geometry?.attributes.position;
        if(a){
          for(let k=0;k<a.count;k++){
            const X=a.getX(k),t=(a.getZ(k)+917.29)/6.88;
            const Z=a.getZ(k)+.173*(X-723.16)*t;
            a.setXYZ(k,X,ground(X,Z)+.093,Z);
          }
          court.geometry.computeVertexNormals();
        }
        continue;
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
  (k===0||k===2||k===4) && x>742.6 && x<756 && Math.abs(z+949.5)<5.6 ||
  (k===0||k===2) && x>723.15 && x<742.92 && z> -917.3 && z< -908.5;
