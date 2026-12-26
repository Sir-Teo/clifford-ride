import {wallSeed} from './architecture.js';

// See docs/tower-elevations.md. Limit district details to the identified
// residential towers. In particular the extra unnumbered shell near 天湖居
// has a different footprint from either of the repeated dwelling plans.
export function lakesideProfile([style,levels,estate,name],zone){
  if(style!==2||!estate||!/^([1-35-9]|1[0-35-6])座$/.test(name))return null;
  if(zone==='祈福新邨天湖居'&&levels===17)return 'tianhu';
  if(zone==='祈福新邨倚湖湾'&&levels===30)return 'yihu';
  return null;
}

// Screen coordinates as seen from the lake. The longest wall faces away
// from it, even at 16座 where the front turns back towards the south.
export function yihuPlan(p){
  const edges=p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-z);
    return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
  });
  const back=edges.reduce((a,b)=>a.l>b.l?a:b);
  const {x,z,dx,dz,l}=back;
  for(const e of edges){
    e.u=l/2-(e.x-x)*dx-(e.z-z)*dz;
    e.v=(e.x-x)*dz-(e.z-z)*dx;
    const along=e.dx*dx+e.dz*dz;
    // The short returns in the two rear slots also point to the lake.
    // Stop at the outer corners instead of hanging a trellis over them.
    e.front=e.v>14&&along<-.52;
    e.end=Math.abs(along)<.45&&Math.abs(e.u)>10.8&&e.l>3.8;
  }
  const front=edges.filter(e=>e.front).sort((a,b)=>a.u-b.u);
  const last=edges[(edges.indexOf(front.at(-1))+1)%edges.length];
  const P=([u,v],y)=>[x+dx*(l/2-u)+dz*v,y,z+dz*(l/2-u)-dx*v];
  return {edges,front:[...front,last],P,dx,dz,wide:l>25};
}

// Above the stone plinth each wing has a pair of bowed balconies, smaller
// windows and two projecting bays. Interpolate along the individual map
// outline, rather than extruding a standard width in front of each block.
export function yihuElevation({front,P,dx,dz,wide},{Q,B,bay,glass,hi,fh,top,bi,tint,lin}){
  const up=[0,1,0],down=[0,-1,0],out=[dz,0,-dx];
  const ivory=lin('#fbfaf5'),shade=lin('#c9c7c1'),soffit=lin('#bebbb4');
  const glassTint=lin('#c4c5cb'),base=hi+fh;
  const at=u=>{
    const j=front.findIndex(e=>e.u>=u);
    if(j<=0){
      const {u:x,v}=j===0?front[0]:front.at(-1);
      return [x,v];
    }
    const a=front[j-1],b=front[j];
    return [u,a.v+(u-a.u)*(b.v-a.v)/(b.u-a.u)];
  };
  const uv=(w,h,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const plane=(a,b,y,Y,color,m=Q,t,seed)=>{
    const s=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(s,v);
    const n=[(dz*s+dx*v)/l,0,(dz*v-dx*s)/l];
    m.quad(P(a,y),P(b,y),P(b,Y),P(a,Y),n,t||uv(l/3,(Y-y)/3),color,seed);
  };
  const lift=([u,v],d)=>[u,v+d];
  const slab=(a,b,c,d,y,h)=>{
    // The outline changes direction between some of the window bays.
    // Seat the cornice and sill inside the mapped parapet and plinth.
    if(y===top||y===base){
      a=lift(a,-.8);
      b=lift(b,-.8);
    }
    plane(d,c,y-h,y,ivory);
    Q.quad(P(a,y),P(b,y),P(c,y),P(d,y),up,uv(1,.35),shade);
    Q.quad(P(a,y-h),P(b,y-h),P(c,y-h),P(d,y-h),down,uv(1,.35),soffit);
  };
  const floors=[3,7,11,15,19,23,28],bands=[1,...floors,30];
  const half=wide?2.65:2.43;
  const left=at(-half),right=at(half),recess=23.88;
  const a=[-half,recess],b=[half,recess],head=top-2*fh;
  plane(a,b,base,head,shade);
  plane(left,a,base,head,soffit);
  plane(b,right,base,head,soffit);
  // Set the bridges behind the two window stacks. Their uppermost span
  // carries the gold diamond on a solid double-height panel.
  const edge=wide?27.58:27.19,c=[half,edge],d=[-half,edge];
  const lip=([u])=>[u,28];
  slab(a,b,lip(c),lip(d),base,.36);
  slab(a,b,lip(c),lip(d),top,.48);
  for(const f of floors){
    const y=hi+f*fh;
    slab(a,b,c,d,y,.32);
    plane(left,d,y-.32,y,ivory);
    plane(c,right,y-.32,y,ivory);
    if(f===28)continue;
    slab(lift(d,-.1),lift(c,-.1),c,d,y+1.04,.075);
    for(let i=0;i<21;i++){
      const u=half*((i+.5)/10.5-1);
      plane([u-.031,edge-.03],[u+.031,edge-.03],y,y+.965,ivory);
    }
  }
  plane(d,c,head,top,ivory);
  plane(left,d,head,top,ivory);
  plane(c,right,head,top,ivory);
  const emblem=(w,h,v,color)=>{
    const y=head+fh;
    Q.quad(P([0,v],y-h),P([w,v],y),P([0,v],y+h),P([-w,v],y),out,uv(1,1),lin(color));
  };
  emblem(1.84,2.24,edge+.035,'#946d3b');
  emblem(1.66,2.02,edge+.075,'#d7ac65');
  emblem(1.24,1.54,edge+.11,'#af8753');
  emblem(.67,.91,edge+.15,'#f6e2ba');
  for(const s of [-1,1]){
    const end=s<0?-front[0].u:front.at(-1).u;
    const start=wide?8.73:8.08,finish=wide?16.15:14.98;
    const intervals=[[half,5.35,'bay'],[5.35,start,'window'],[start,finish,'balcony'],
      [finish,end-3.04,'windows'],[end-3.04,end,'bay']];
    for(const [i,[u,v,type]] of intervals.entries()){
      const l=s<0?-v:u,r=s<0?-u:v;
      const x=at(l),z=at(r),width=r-l;
      const seed=wallSeed(bi,s+2,i),row=seed%4;
      const window=(a,b,m,col,color,n=1,slot=0)=>
        plane(a,b,base,top,color,m,uv(n/4,29/4,col/4,row/4),slot?wallSeed(bi,s+2,i+slot):seed);
      if(type==='balcony'){
        const mid=at((l+r)/2);
        window(x,mid,B,0,glassTint);
        window(mid,z,B,0,glassTint,1,5);
        const points=[x,lift(x,.82),lift(at(l+width*.19),1.43),
          lift(mid,1.66),lift(at(r-width*.19),1.43),lift(z,.82),z];
        for(let j=1;j<points.length;j++){
          const A=points[j-1],C=points[j],u=A[0],v=C[0];
          const side=u===v;
          for(let f=1;f<=30;f++){
            const y=hi+f*fh,h=f===30?.48:bands.includes(f)?.32:.235;
            if(!side)slab(at(u),at(v),C,A,y,h);
            else if(!bands.includes(f))plane(A,C,y-h,y,ivory);
            if(f<30)plane(A,C,y,y+1.04,glassTint,glass,uv(side?1:2,1));
          }
        }
        const L=at(mid[0]-.083),R=at(mid[0]+.083),A=lift(L,1.69),C=lift(R,1.69);
        plane(L,A,base,top,shade);
        plane(A,C,base,top,ivory);
        plane(C,R,base,top,shade);
      }else{
        if(type==='bay'){
          const A=lift(at(l+.48),.56),C=lift(at(r-.48),.56);
          window(x,A,bay,0,tint);
          window(A,C,bay,1,tint);
          window(C,z,bay,2,tint);
          for(let f=2;f<30;f++)if(!bands.includes(f)){
            const y=hi+f*fh;
            // This edge sits in front of the glass between the returns.
            slab(A,C,lift(C,.095),lift(A,.095),y,.17);
          }
        }else window(x,z,B,type==='window'?2:1,tint,type==='windows'?2:1);
        for(const f of bands){
          const h=hi+f*fh;
          slab(x,z,lift(z,.82),lift(x,.82),h,f===30?.48:.32);
          if(i===4){
            if(s<0)plane(x,lift(x,.82),h-(f===30?.48:.32),h,ivory);
            else plane(lift(z,.82),z,h-(f===30?.48:.32),h,ivory);
          }
        }
      }
    }
  }
}

// The pierced edge is carried by short piers above the existing parapet.
export function lakeCanopy({p,top},box){
  const {edges,wide}=yihuPlan(p);
  // Join the outer fascia on the bisector at each change of direction.
  const extend=(a,b)=>b.front?1.9*(a.dx*b.dz-a.dz*b.dx)/(1+a.dx*b.dx+a.dz*b.dz):0;
  const cream='#f3eee1';
  for(const [i,e] of edges.entries()){
    if(!e.front)continue;
    const {x,z,l,dx,dz}=e;
    const left=extend(e,edges[(i+edges.length-1)%edges.length]);
    const right=-extend(e,edges[(i+1)%edges.length]);
    const a=Math.atan2(-dz,dx);
    const beam=(s,d,h,w,b,t)=>box('plain',x+s*dx-d*dz,top+h,z+s*dz+d*dx,w,b,t,cream,a);
    const spacing=Math.min(.64,l*.16);
    for(const sign of [-1,1])beam(l/2+sign*spacing,-.16,-.04,.33,2.74,.54);
    for(const h of [.71,1.58])beam(l/2,-.16,h,2*spacing+.38,.14,.57);
    beam(l/2,0,2.44,l+.36,.45,.68);
    beam((l+right-left)/2,1.9,2.46,l+left+right+.2,.4,.35);
    const n=Math.ceil(l/(wide?1.26:1.04));
    for(let j=0;j<n;j++)beam((j+.5)*l/n,.95,2.52,.22,.3,1.9);
  }
}

// Brushed rails and tinted panes. The top two floors at 天湖居 have a
// continuous two-storey screen with a deeper spandrel at the mid-floor.
export function glassPanel(g,crown){
  const gradient=g.createLinearGradient(0,0,37,256);
  for(const [stop,c] of [[0,'#9abcc0'],[.52,'#507779'],[.6,'#405c5c'],[1,'#789b90']])
    gradient.addColorStop(stop,c);
  g.fillStyle=gradient;g.fillRect(0,0,256,256);
  g.fillStyle='rgba(239,251,251,.17)';
  g.beginPath();g.moveTo(61,0);g.lineTo(135,0);g.lineTo(51,256);g.lineTo(-23,256);g.fill();
  g.fillStyle='#263433';
  for(let x=0;x<=256;x+=crown?128:256)g.fillRect(x-4,0,8,256);
  g.fillRect(0,0,256,11);g.fillRect(0,249,256,7);
  if(crown)g.fillRect(0,120,256,15);
  g.fillStyle='#cdd7c9';g.fillRect(0,0,256,3);g.fillRect(3,0,2,256);
}
