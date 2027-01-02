// Kerbs, footways, hedges, fences and walls along a surveyed line, for any
// street. A line is a compact polyline [[x,z],...] on the face of the kerb
// or fence. `out` is the side away from the carriageway: 1 is to the right
// of the direction of travel, -1 to the left. Everything joins batches the
// streets already use.
import {clippedHedge} from './street-hedge.js';

export const paints={yellow:[.62,.37,.055],black:[.032,.032,.034],stone:[.58,.56,.52],
  plain:[.44,.43,.40],brown:[.31,.235,.175],white:[.72,.71,.67],
  worn:[.5,.33,.08],rose:[.5,.37,.29],grey:[.27,.27,.27],old:[.25,.24,.2]};

export function walkLine(line,step){
  const out=[];
  let s=0;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/step));
    for(let k=i>1?1:0;k<=n;k++){
      const t=k/n;
      out.push({x:a+(c-a)*t,z:b+(d-b)*t,tx:(c-a)/L,tz:(d-b)/L,s:s+L*t,bend:k===n&&i<line.length-1});
    }
    s+=L;
  }
  // Mitre the bends with the mean of the two directions.
  for(let i=1;i<out.length-1;i++)if(out[i].bend){
    const p=out[i],q=out[i+1],l=Math.hypot(p.tx+q.tx,p.tz+q.tz)||1;
    p.tx=(p.tx+q.tx)/l;p.tz=(p.tz+q.tz)/l;
  }
  return out;
}

// kerb: 'band' alternates yellow and black stones, 'worn' keeps a few
// yellow ones between bare stone, otherwise a paint.
// walk: [[width,material,tint,rise],...] outward from the kerb stone.
export function streetEdge({ground,buf},{line,out=1,kerb='plain',rise=.12,base=.165,stone=.17,
  walk=[],walls,solid=false,skirt=.3}){
  const rows=walkLine(line,kerb==='band'||kerb==='worn'?1.2:1.5);
  const point=(p,o,y)=>{
    const x=p.x-p.tz*o*out,z=p.z+p.tx*o*out;
    return [x,ground(x,z)+y,z];
  };
  const face=(b,a,c,d,e,n,uv,tint,code)=>out>0?b.quad(a,c,d,e,n,uv,tint,code):
    b.quad(e,d,c,a,n,[uv[3],uv[2],uv[1],uv[0]],tint,code);
  for(let i=1;i<rows.length;i++){
    const p=rows[i-1],q=rows[i],k=buf('kerb',p.x,p.z);
    const tint=kerb==='band'?paints[i%2?'yellow':'black']:kerb==='worn'?(i%7===1||i%7===4?paints.worn:paints.stone):paints[kerb];
    const face0=[p.tz*out,0,-p.tx*out],top=base+rise;
    const uv=(a,b)=>[[p.s,a],[p.s,b],[q.s,b],[q.s,a]];
    face(k,point(p,0,base-.05),point(p,.012,top),point(q,.012,top),point(q,0,base-.05),face0,uv(0,.15),tint);
    face(k,point(p,.012,top),point(p,stone,top),point(q,stone,top),point(q,.012,top),[0,1,0],uv(.15,.33),tint);
    let o=stone,h=top;
    for(const [w,material,colour,up] of walk){
      const level=up===undefined?top-.01:base+up,b=buf(material,p.x,p.z);
      if(Math.abs(level-h)>.03)face(k,point(p,o,h),point(p,o,level),point(q,o,level),point(q,o,h),
        face0,uv(0,Math.abs(level-h)),paints.plain);
      const f=material==='pave'?.45:.21;
      const P=[point(p,o,level),point(p,o+w,level),point(q,o+w,level),point(q,o,level)];
      face(b,...P,[0,1,0],P.map(([x,,z])=>[x*f,z*f]),colour);
      o+=w;h=level;
    }
    if(skirt)face(k,point(p,o,h),point(p,o+.02,-skirt),point(q,o+.02,-skirt),point(q,o,h),
      [-face0[0],0,-face0[2]],uv(0,.2),paints.plain);
    if(solid)walls.push([p.x,p.z,q.x,q.z]);
  }
}

// Vertex colours cannot pass white, so yellow leaves need a tinted copy.
export function goldHedge({mats}){
  if(mats.hedge?.clone&&!mats.hedgeGold){
    mats.hedgeGold=mats.hedge.clone();
    mats.hedgeGold.color.setRGB(5,2.15,.55);
  }
  return mats.hedgeGold?'hedgeGold':'hedge';
}

// Clipped hedge along x between stations a and b on the line z(x).
// gold: the yellow privet of the planters, on its own sunlit material.
export function streetHedge(env,{a,b,z,width=.8,height=.9,colour=[.62,.72,.34],bottom=-.14,gold}){
  clippedHedge(env,typeof z==='function'?z:()=>z,a,b,width,height,gold?[1,1,1]:colour,bottom,true,gold?goldHedge(env):'hedge',true);
}

// Ironwork between piers on a low wall. pitch is the pier spacing. The
// uprights share the estate's railing material.
export function ironFence({ground,buf,box,walls},{line,base=.55,wall='#dcd8cd',iron=1.5,
  tint=[.03,.035,.032],pitch=8,pier=[.42,.42,2.3],stone='#dedacf',cap=true,emblem,courses,slot,wire}){
  for(const [j,e] of line.entries())if(j){
    const [a,b]=line[j-1],[c,d]=e,L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/pitch));
    const yaw=Math.atan2(b-d,c-a),nx=-(d-b)/L,nz=(c-a)/L;
    walls.push([a,b,c,d]);
    for(let i=0;i<=n;i++){
      const t=i/n,x=a+(c-a)*t,z=b+(d-b)*t,y=ground(x,z);
      if(pier&&(i||j===1)){
        box('plain',x,y-.2,z,pier[0],pier[2]+.2,pier[1],stone,yaw);
        // Stone blocks with a dark slit down the face.
        if(slot){
          for(const s of [-1,1])box('plain',x+nx*s*pier[1]/2,y+pier[2]-1.75,z+nz*s*pier[1]/2,.14,1.45,.03,'#4a4238',yaw);
          for(let h=.5;h<pier[2]-.1;h+=.45)box('plain',x,y+h,z,pier[0]+.01,.02,pier[1]+.01,'#a3998a',yaw);
        }
        if(courses){
          // Small square tiles: joints every few courses, and a cap that
          // flares out in two steps.
          for(let h=.4;h<pier[2]-.1;h+=.36)box('plain',x,y+h,z,pier[0]+.012,.022,pier[1]+.012,courses,yaw);
          for(const [h,o,t] of [[0,.1,.1],[.1,.22,.17]])box('plain',x,y+pier[2]+h,z,pier[0]+o,t,pier[1]+o,stone,yaw);
        }else if(cap){
          box('plain',x,y+pier[2],z,pier[0]+.12,.09,pier[1]+.12,stone,yaw);
          box('plain',x,y+pier[2]+.09,z,pier[0]-.1,.12,pier[1]-.1,stone,yaw);
        }
      }
      if(i===n)continue;
      const m=Math.ceil(L/n/4);
      for(let k=0;k<m;k++){
        const u=(i+k/m)/n,v=(i+(k+1)/m)/n;
        const X=a+(c-a)*u,Z=b+(d-b)*u,U=a+(c-a)*v,V=b+(d-b)*v,g=ground(X,Z),h=ground(U,V);
        const mx=(X+U)/2,mz=(Z+V)/2,l=L/n/m;
        if(base)box('plain',mx,Math.min(g,h)-.2,mz,l,base+.2+Math.abs(g-h),.2,wall,yaw);
        buf('rail',X,Z).quad([X,g+base,Z],[X,g+base+iron,Z],[U,h+base+iron,V],[U,h+base,V],
          [nx,0,nz],[[0,0],[0,1],[l/1.1,1],[l/1.1,0]],tint);
        if(wire)for(const r of [.14,.3,.46])for(const s of [1,-1]){
          const q=[[X,g+base+iron+r,Z],[U,h+base+iron+r,V],[U,h+base+iron+r+.022,V],[X,g+base+iron+r+.022,Z]];
          buf('plain',X,Z).quad(...(s>0?q:q.reverse()),[nx*s,0,nz*s],[[0,0],[1,0],[1,1],[0,1]],[.16,.16,.15]);
        }
        if(emblem&&k===(m>>1)){
          const x=(a+(c-a)*(i+.5)/n),z=(b+(d-b)*(i+.5)/n),y=ground(x,z)+base+iron*.52;
          // An open lozenge with a small crown, and two links either side.
          const B=buf('plain',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
          const frame=(at,rise,r,w)=>{
            for(const s of [.045,-.045])for(const [p,q] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
              const P=([e,f])=>[x+(c-a)/L*(at+e)+nx*s,y+rise+f,z+(d-b)/L*(at+e)+nz*s];
              const v=[[p*r,0],[0,q*r],[0,q*(r-w)],[p*(r-w),0]].map(P);
              B.quad(...(p*q*s>0?v:v.reverse()),[nx*Math.sign(s),0,nz*Math.sign(s)],uv,[.62,.43,.13]);
            }
          };
          frame(0,0,.36,.065);frame(0,-.04,.17,.05);
          for(const s of [-1,1]){frame(s*L/n*.27,.1,.09,.035);frame(s*L/n*.27,-.08,.09,.035)}
        }
      }
    }
  }
}
