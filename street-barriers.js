// Portable barriers of the estate's streets: white hooped railings,
// welded bar rails, black and yellow rubber blocks with or without a linking bar, cones and
// sign frames. Every street passes compact polylines. All parts share the
// 'plain' and 'hoop' batches, so a longer row costs no further draw call.
import * as T from './lib/three.module.min.js';
import {walkLine} from './street-edge.js';

const yellow=[.72,.42,.05],black=[.028,.028,.03],white=[.76,.76,.73],rubber=[.05,.04,.036];
const red=[.52,.05,.035],blue=[.03,.12,.33],navy=[.03,.045,.1],up=[0,1,0];
const corner=[[-1,-1],[-1,1],[1,1],[1,-1]],unit=[[0,0],[0,1],[1,1],[1,0]];

// Ten wide hoops in a 2.9 m panel of thin tube. The tile holds one hoop and
// the short link plate to its neighbour. Posts and feet are solid.
const panel=2.9,hoops=10;
function hoopMaterial(mats,cv,tx){
  if(mats.hoop)return;
  const [c,g]=cv(64,256);
  g.clearRect(0,0,64,256);
  g.strokeStyle=g.fillStyle='#fff';
  g.lineWidth=4.5;
  g.beginPath();g.moveTo(10,256);g.lineTo(10,26);g.ellipse(32,26,22,23,0,Math.PI,0);g.lineTo(54,256);g.stroke();
  g.fillRect(0,58,10,10);g.fillRect(54,58,10,10);
  g.fillRect(0,240,64,12);
  const map=tx(c);
  map.wrapS=T.RepeatWrapping;map.anisotropy=8;
  mats.hoop=new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.3,alphaToCoverage:true,
    side:T.DoubleSide,roughness:.5});
}

export function streetBarriers(env,rows){
  const {ground,buf,walls,mats,cv,tx}=env;
  hoopMaterial(mats,cv,tx);
  const level=(x,z,base)=>ground(x,z)+base;
  // A tapered box from ring to ring: [half width, half depth, height, tint].
  function stack(x,z,tx,tz,y,rings,cap){
    const B=buf('plain',x,z);
    const at=([w,d,h],[u,v])=>[x+tx*u*w-tz*v*d,y+h,z+tz*u*w+tx*v*d];
    for(let i=1;i<rings.length;i++){
      const p=rings[i-1],q=rings[i];
      for(let k=0;k<4;k++){
        const a=corner[k],b=corner[(k+1)%4],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
        B.quad(at(p,b),at(q,b),at(q,a),at(p,a),[tx*m[0]-tz*m[1],.1,tz*m[0]+tx*m[1]],unit,q[3]);
      }
    }
    const t=rings.at(-1);
    B.quad(...corner.map(c=>at(t,c)),up,unit,cap??t[3]);
  }
  function block(x,z,tx,tz,base){
    const y=level(x,z,base);
    // Rubber: a straight stack of four bands on a barely wider base.
    stack(x,z,tx,tz,y,[[.175,.175,-.03,black],[.172,.172,.13,black],[.15,.15,.27,yellow],
      [.148,.148,.4,black],[.145,.145,.54,yellow],[.12,.12,.56,yellow]]);
  }
  // Steel tube in black and yellow bands on a square rubber foot.
  function post(x,z,base){
    const y=level(x,z,base);
    stack(x,z,1,0,y,[[.17,.17,-.03,black],[.17,.17,.07,yellow],[.13,.13,.14,black]]);
    for(let i=0;i<5;i++)stack(x,z,1,0,y+.12+i*.18,[[.035,.035,0,i%2?black:yellow],[.035,.035,.18,i%2?black:yellow]]);
  }
  function link([x,z],[X,Z],base,height,kind,slack=1,chain){
    const n=kind==='tape'?44:7,y=level(x,z,base)+height,Y=level(X,Z,base)+height;
    const L=Math.hypot(X-x,Z-z),sag=(kind==='tape'?.13:.1)*Math.min(1,L/6)*slack;
    const w=chain?.012:kind==='tape'?.014:.03,B=buf('plain',x,z),nx=-(Z-z)/L,nz=(X-x)/L;
    const p=(t,s,h)=>[x+(X-x)*t+nx*s,y+(Y-y)*t-4*sag*t*(1-t)+h,z+(Z-z)*t+nz*s];
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n,c=kind==='tape'?(i%2?white:red):(i%2?black:yellow);
      B.quad(p(a,0,-w),p(a,0,w),p(b,0,w),p(b,0,-w),[nx,0,nz],unit,c);
      if(kind!=='tape')B.quad(p(a,-w,0),p(b,-w,0),p(b,w,0),p(a,w,0),up,unit,c);
    }
  }
  const frames={
    // White cone with dark blue collars. A round direction plate if set.
    cone([x,z],yaw,base,plate){
      const y=level(x,z,base),tx=Math.cos(yaw),tz=-Math.sin(yaw);
      stack(x,z,tx,tz,y,[[.2,.2,-.02,black],[.2,.2,.045,black],[.15,.15,.05,white],[.128,.128,.17,white],[.118,.118,.27,navy],
        [.1,.1,.36,white],[.088,.088,.45,navy],[.07,.07,.54,white],[.058,.058,.63,navy],[.04,.04,.74,navy]]);
      if(plate){
        stack(x,z,tx,tz,y,[[.018,.018,.7,white],[.018,.018,1.02,white]]);
        const B=buf('plain',x,z);
        for(const s of [1,-1]){
          const n=[-tz*s,0,tx*s],q=corner.map(([u,v])=>[x+tx*u*.2-tz*.025*s,y+1.2+v*.2,z+tz*u*.2+tx*.025*s]);
          B.quad(...(s>0?q:q.reverse()),n,unit,plate==='red'?red:blue);
        }
      }
    },
    // White tube frame with a board, standing on two turned feet.
    frame([x,z],yaw,base,{width=.75,height=1.1,board=white,legs=black}={}){
      const y=level(x,z,base),tx=Math.cos(yaw),tz=-Math.sin(yaw);
      for(const s of [-1,1]){
        const X=x+tx*s*width/2,Z=z+tz*s*width/2;
        stack(X,Z,tx,tz,y,[[.03,.26,-.02,legs],[.03,.26,.07,legs]]);
        stack(X,Z,tx,tz,y,[[.022,.022,.05,white],[.022,.022,height,white]]);
      }
      for(const h of [.3,height-.03])stack(x,z,tx,tz,y+h,[[width/2,.02,0,white],[width/2,.02,.045,white]]);
      if(board)stack(x,z,tx,tz,y+.38,[[width/2-.04,.012,0,board],[width/2-.04,.012,height-.46,board]]);
      walls.push([x-tx*width/2,z-tz*width/2,x+tx*width/2,z+tz*width/2]);
    }
  };
  for(const {type,line,pitch=3.4,base=.165,link:kind,height=.36,skip,yaw=0,at:places,...o} of rows){
    if(type==='bars'){
      // Older welded rail: plain uprights, with a tall hoop on every
      // other pair and short legs.
      for(let j=1;j<line.length;j++){
        const [a,b]=line[j-1],[c,d]=line[j],L=Math.hypot(c-a,d-b),n=Math.round(L/.3),tx=(c-a)/L,tz=(d-b)/L;
        walls.push([a,b,c,d]);
        for(let i=0;i<=n;i++){
          const x=a+(c-a)*i/n,z=b+(d-b)*i/n,y=level(x,z,base),tall=i%4<2;
          stack(x,z,tx,tz,y,[[.019,.019,i%4?.16:0,white],[.019,.019,tall?1.06:.9,white]]);
          if(i===n)continue;
          const X=x+(c-a)/n/2,Z=z+(d-b)/n/2,w=L/n/2;
          for(const h of [.16,.88])stack(X,Z,tx,tz,y+h,[[w,.02,0,white],[w,.02,.04,white]]);
          if(i%4===0)stack(X,Z,tx,tz,y+1.03,[[w+.02,.02,0,white],[w-.04,.02,.07,white]]);
        }
      }
    }else if(type==='rail'){
      for(let j=1;j<line.length;j++){
        const [a,b]=line[j-1],[c,d]=line[j],L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/panel));
        const tx=(c-a)/L,tz=(d-b)/L;
        walls.push([a,b,c,d]);
        for(let i=0;i<=n;i++){
          const x=a+(c-a)*i/n,z=b+(d-b)*i/n,y=level(x,z,base);
          if(i||j===1){
            stack(x,z,tx,tz,y,[[.15,.25,-.03,rubber],[.15,.25,.03,rubber],[.1,.1,.17,rubber]]);
            stack(x,z,tx,tz,y,[[.07,.03,.08,white],[.07,.03,.95,white]]);
          }
          if(i===n)continue;
          const X=a+(c-a)*(i+1)/n,Z=b+(d-b)*(i+1)/n,Y=level(X,Z,base);
          buf('hoop',x,z).quad([x,y+.08,z],[x,y+1.12,z],[X,Y+1.12,Z],[X,Y+.08,Z],[-tz,0,tx],
            [[0,0],[0,1],[hoops,1],[hoops,0]],white);
        }
      }
    }else if(type==='blocks'||type==='post'){
      let prev,k=0;
      for(const p of places?places.map(([x,z,n])=>({x,z,n,tx:1,tz:0})):walkLine(line,pitch)){
        const q=[p.x,p.z];
        if(!skip?.includes(k)){
          // A third number sets that many blocks side by side.
          if(type==='post')post(...q,base);
          else for(let i=0;i<(p.n??1);i++)block(p.x-i*.33,p.z,p.tx,p.tz,base);
          walls.push([q[0]-.16,q[1],q[0]+.16,q[1]],[q[0],q[1]-.16,q[0],q[1]+.16]);
          if(prev&&kind){
            link(prev,q,base,type==='post'?.84:height,kind,type==='post'?2.2:1,type==='post');
            if(type!=='post')walls.push([...prev,...q]);
          }
          prev=q;
        }else prev=null;
        k++;
      }
    }else for(const [x,z,turn=yaw,option] of places){
      frames[type]([x,z],turn,base,option??(type==='frame'?o:o.plate));
      if(type==='cone')walls.push([x-.15,z,x+.15,z]);
    }
  }
}
