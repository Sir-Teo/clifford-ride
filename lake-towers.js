import {wallSeed} from './architecture.js';
import {yihuOneWall} from './yihu-one-plan.js';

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
  front.push(last);
  const at=u=>{
    const j=front.findIndex(e=>e.u>=u);
    if(j<=0){
      const {u:x,v}=j===0?front[0]:front.at(-1);
      return [x,v];
    }
    const a=front[j-1],b=front[j];
    return [u,a.v+(u-a.u)*(b.v-a.v)/(b.u-a.u)];
  };
  return {edges,front,P,at,dx,dz,wide:l>25};
}

// Use the existing 16-cell compact tower material. Layout 11 can wrap a
// single bay around its two returns or put two railings side by side.
// The rear slot and all entrances keep the ordinary building treatment.
export function compactYihu(t,B,R,lin,D,ground){
  if(t.st!==2||t.floors!==30||Math.abs(t.top-t.lo-94.4)>.001||!D?.buildings)return;
  const bi=D.buildings.slice(1124,1138).findIndex(b=>b[3]===t.name&&b[1]===30&&
    b[4].length===2*t.p.length&&t.p.every(([x,z],k)=>b[4][2*k]/10===x&&b[4][2*k+1]/10===z));
  if(bi<0)return;
  const {front,edges,at,P,dx,dz,wide}=yihuPlan(t.p);
  const solid=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];
  const shade=lin('#a8adad'),reveal=lin('#92989b');
  const pale=lin('#e3dedd'),screen=lin('#cfcdcd');
  const chalk=lin('#eeece5'),out=[dz,0,-dx],up=[0,1,0];
  const sill=Math.min(t.lo,...front.map(e=>ground(e.x,e.z)))-.22;
  let drawn=false;
  function wall(a,b,bottom,color,layout,seed,u=0,v=1){
    const X=b[0]-a[0],Z=b[1]-a[1],L=Math.hypot(X,Z);
    const normal=[(dz*X+dx*Z)/L,0,(dz*Z-dx*X)/L];
    // End the 30th storey at the slab. The last 1.4 m is the unlit
    // cornice cell of the compact atlas, including around the bays.
    const lo=1+(bottom-t.lo)/3.1,hi=1+(t.top-t.lo)/3.1;
    const uv=layout?[[u,lo],[v,lo],[v,hi],[u,hi]]:solid;
    const m=layout?B:R,id=layout?(seed&65520)+layout:undefined;
    m.quad(P(a,bottom),P(b,bottom),P(b,t.top),P(a,t.top),normal,uv,color,id,[.69,.69,1,1]);
  }
  return function edge(i,bottom){
    if((bi>=11?D.yihuEast:bi>=8?D.yihuRise:bi>=5?D.yihuNorth:bi===0?D.yihuOne:bi===2||bi===4?D.yihuDrive?.pair:D.yihuDrive)&&yihuOneWall(i,bi+1124))return true;
    const e=edges[i];
    if(e.end){
      const b=edges[(i+1)%edges.length];
      wall([e.u,e.v],[b.u,b.v],bottom,shade);
      return true;
    }
    if(!e.front)return false;
    if(drawn)return true;
    drawn=true;
    const half=wide?2.65:2.43;
    // All wings fan out over one continuous plinth. Take the lowest
    // ground point so the downhill outer wall cannot hang in mid-air.
    bottom=Math.min(bottom,sill);
    // The street-level sashes follow the mapped ring. Start the compact
    // projections on the first slab and close the ledge from beneath.
    const plinth=t.lo+3.1;
    if(D.shore)bottom=plinth;
    wall(at(-half),at(half),bottom,reveal);
    for(const s of [-1,1]){
      const max=s<0?-front[0].u:front.at(-1).u;
      const points=wing(half,max,wide);
      for(const [j,[a,b,type]] of points.entries()){
        const l=s<0?-b:a,r=s<0?-a:b,w=r-l;
        const seed=wallSeed(1124+bi,s+2,j);
        const corner=(u,d=0)=>[u,at(u)[1]+d];
        // Seal the projection back into the roof, including at bends in
        // the surveyed outline, and carry the deep bridge bands across it.
        const cap=(A,C)=>{
          const back=([u])=>P(corner(u,-.88),t.top-.06);
          R.quad(back(A),back(C),P(C,t.top),P(A,t.top),up,solid,shade);
        };
        const ledge=(a,b,A,C)=>{
          const back=u=>P(corner(u,-.41),plinth);
          R.quad(back(a),back(b),P(C,plinth),P(A,plinth),[0,-1,0],solid,shade);
        };
        if(type==='bay'){
          const A=corner(l+.68,.77),C=corner(r-.68,.77);
          wall(at(l),A,bottom,pale,11,seed,0,.232);
          wall(A,C,bottom,pale,11,seed,.232,.768);
          wall(C,at(r),bottom,pale,11,seed,.768,1);
          cap(at(l),A);cap(A,C);cap(C,at(r));
          if(D.shore)ledge(l,r,A,C);
        }else if(type==='balcony'){
          const mid=corner((l+r)/2,1.62);
          const A=corner(l+.14*w,1.24),C=corner(r-.14*w,1.24);
          wall(at(l),A,bottom,screen,11,seed,1,1.26);
          wall(A,mid,bottom,pale,11,seed,1.26,2);
          wall(mid,C,bottom,pale,11,seed,2,2.74);
          wall(C,at(r),bottom,screen,11,seed,2.74,3);
          cap(at(l),A);cap(A,mid);cap(mid,C);cap(C,at(r));
          if(D.shore){
            ledge(l,mid[0],A,mid);ledge(mid[0],r,mid,C);
          }
          for(const f of [7,15,23]){
            const y=t.lo+f*3.1,tip=[mid[0],mid[1]+.15];
            const left=[A[0],A[1]+.15],right=[C[0],C[1]+.15];
            const pt=(a,h)=>P(a,y+h);
            R.quad(pt(left,-.33),pt(tip,-.33),pt(tip,0),pt(left,0),out,solid,chalk);
            R.quad(pt(tip,-.33),pt(right,-.33),pt(right,0),pt(tip,0),out,solid,chalk);
          }
        }else wall(at(l),at(r),bottom,screen,13,seed,0,type==='windows'?2:1);
      }
    }
    return true;
  };
}

function wing(half,end,wide){
  const start=wide?8.73:8.08,finish=wide?16.15:14.98;
  return [[half,5.35,'bay'],[5.35,start,'window'],[start,finish,'balcony'],
    [finish,end-3.04,'windows'],[end-3.04,end,'bay']];
}

// Above the stone plinth each wing has a pair of bowed balconies, smaller
// windows and two projecting bays. Interpolate along the individual map
// outline, rather than extruding a standard width in front of each block.
export function yihuElevation({front,P,at,dx,dz,wide},{Q,B,bay,glass,rail,hi,fh,top,bi,tint,lin}){
  const up=[0,1,0],down=[0,-1,0],out=[dz,0,-dx];
  const ivory=lin('#d2d0c9'),shade=lin('#b0b2ad'),soffit=lin('#999994');
  const glassTint=lin('#cabcb5'),iron=lin('#969798'),base=hi+fh;
  // The towers share the same off-white finish. The shaded window
  // surrounds on the lake side sit back from the pale slab edges.
  const render=tint.map((c,k)=>c*[.46,.437,.449][k]);
  const curved=tint.map((c,k)=>c*[.649,.59,.62][k]);
  const uv=(w,h,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const plane=(a,b,y,Y,color,m=Q,t,seed,light)=>{
    const s=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(s,v);
    const n=[(dz*s+dx*v)/l,0,(dz*v-dx*s)/l];
    m.quad(P(a,y),P(b,y),P(b,Y),P(a,Y),n,t||uv(l/3,(Y-y)/3),color,seed,light);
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
  // The exposed piers and the shaded returns flank a deep central well.
  // Bake the change in skylight into the wall tints so it survives outside
  // the dynamic shadow range, especially in the view across the lake.
  const well=lin('#8a8f90'),reveal=lin('#a5a8a7'),rim=lin('#c8c8c5');
  const gap=half-.39,head=top-2*fh,edge=wide?27.58:27.19;
  const a=[-gap,recess],b=[gap,recess],c=[half,edge],d=[-half,edge];
  const l=[-gap,edge-.27],r=[gap,edge-.27];
  // Light recedes into the slot beneath each transfer bridge.
  for(let i=1;i<bands.length;i++)
    plane(a,b,hi+bands[i-1]*fh,hi+bands[i]*fh,well,Q,undefined,undefined,[.89,.94,.54,.46]);
  plane(l,a,base,top,reveal);
  plane(b,r,base,top,reveal);
  plane(left,l,base,head,rim);
  plane(r,right,base,head,rim);
  // Set the bridges behind the two window stacks. Their uppermost span
  // carries the gold diamond on a solid double-height panel.
  const lip=([u])=>[u,28];
  slab(a,b,lip(c),lip(d),base,.36);
  slab(a,b,lip(c),lip(d),top,.48);
  for(const f of floors){
    const y=hi+f*fh;
    if(f===28){
      // Two more beams are visible in the soffit beneath the emblem.
      for(const v of [.7,1.85])slab(lift(a,v),lift(b,v),lift(b,v+.48),lift(a,v+.48),y,.51);
      slab(lift(d,-.63),lift(c,-.63),c,d,y,.32);
    }else slab(a,b,c,d,y,.32);
    plane(left,d,y-.32,y,ivory);
    plane(c,right,y-.32,y,ivory);
    if(f===28)continue;
    // A smaller crossbeam spans the well between projecting bridges.
    const mid=y+fh*2;
    slab(lift(a,.38),lift(b,.38),lift(b,1.2),lift(a,1.2),mid,.43);
    slab(lift(d,-.1),lift(c,-.1),c,d,y+1.04,.075);
    plane([-half,edge-.03],[half,edge-.03],y,y+.965,iron,rail,uv(2.65,1));
  }
  plane(left,d,head,top,ivory);
  plane(c,right,head,top,ivory);
  // Tessellate the medallion into the pale panel. Overlapping flat decals
  // lose depth precision in the view from the school, 1.5 km away.
  const panel=([x,y,v=0])=>P([x,edge+v],head+fh+y);
  const block=(p,color)=>Q.quad(...p.map(panel),out,uv(1,1),color);
  const ring=(w,h,v=0)=>[[0,-h,v],[w,0,v],[0,h,v],[-w,0,v]];
  const corners=[[-half,-fh],[half,-fh],[half,fh],[-half,fh]];
  let outer=ring(1.94,2.1);
  const ends=ring(half,fh);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    block([ends[i],corners[j],outer[j],outer[i]],ivory);
    const k=Q.nv;
    for(const q of [corners[j],ends[j],outer[j]])Q.v(...panel(q),...out,q[0]/3,q[1]/3,...ivory);
    Q.tri(k,k+1,k+2);
  }
  for(const [w,h,v,color] of [[1.81,1.96,.14,'#8d6734'],[1.6,1.73,.14,'#f4ce84'],[1.5,1.62,.06,'#98713d']]){
    const inner=ring(w,h,v);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      block([outer[i],outer[j],inner[j],inner[i]],lin(color));
    }
    outer=inner;
  }
  // Simplified interlocking strokes inside the raised gold rim.
  const stamp=(x,y)=>[(x-y)*1.5,(x+y-1)*1.62,.06];
  const ink=[lin('#f6e5c2'),lin('#ad803e'),lin('#d7ac65')];
  const strips=[[0,.38,.57,.81],[.28,.4,.56,.75],[.42,.34,.49,.64],
    [.53,.28,.41,.57],[.66,.27,.44,.61],[.82,.34,.5,.71],[1,.42,.63,.76]];
  const stroke=([x,a,b,c])=>[0,a,b,c,1].map(y=>stamp(x,y));
  for(let i=1;i<strips.length;i++){
    const a=stroke(strips[i-1]),b=stroke(strips[i]);
    for(let j=0;j<4;j++){
      const color=j===1||(j===3&&i<4)?1:j===2&&i===3?2:0;
      block([a[j],b[j],b[j+1],a[j+1]],ink[color]);
    }
  }
  for(const s of [-1,1]){
    const end=s<0?-front[0].u:front.at(-1).u;
    const intervals=wing(half,end,wide);
    for(const [i,[u,v,type]] of intervals.entries()){
      const l=s<0?-v:u,r=s<0?-u:v;
      const x=at(l),z=at(r),width=r-l;
      const seed=wallSeed(bi,s+2,i),row=seed%4;
      // Keep the same room ID through every facet of a curved window.
      // V stays continuous when splitting at a ledge, so the lights and
      // curtains retain their per-floor positions at night.
      const window=(a,b,m,col,color,n=1,slot=0)=>{
        const id=slot?wallSeed(bi,s+2,i+slot):seed;
        for(let j=1;j<bands.length;j++){
          const f=bands[j-1],F=bands[j],light=wallSeed(id,j)%27*.01+.86;
          const dim=j===bands.length-1?.53:m===bay?.86:.74;
          plane(a,b,hi+f*fh,hi+F*fh,color,m,uv(n/4,(F-f)/4,col/4,(row+f-1)/4),id,
            [light,light,.93*light*dim,light*dim]);
        }
      };
      if(type==='balcony'){
        const mid=at((l+r)/2);
        window(x,mid,B,0,glassTint);
        window(mid,z,B,0,glassTint,1,5);
        const points=[x,lift(x,.82),lift(at(l+width*.23),1.46),
          lift(mid,1.66),lift(at(r-width*.23),1.46),lift(z,.82),z];
        for(let j=1;j<points.length;j++){
          const A=points[j-1],C=points[j],u=A[0],v=C[0];
          const side=u===v;
          for(let f=1;f<=30;f++){
            const y=hi+f*fh,h=f===30?.48:bands.includes(f)?.32:.235;
            if(!side)slab(at(u),at(v),C,A,y,h);
            else if(!bands.includes(f))plane(A,C,y-h,y,ivory);
            if(f===30)continue;
            // The close-up shows open rails and a few enclosed sections.
            // A corner keeps the same treatment as its adjoining gallery.
            const id=wallSeed(bi,s+2,2*f+(j>3?1:0));
            const open=id%9!==0,level=.75+(id%17)*.021;
            plane(A,C,y,y+1.04,open?iron:glassTint,open?rail:glass,uv(side?.65:1.35,1),
              undefined,[.68*level,.68*level,level,level]);
            if(open&&(j===3||j===4)&&id%7===2){
              // A small folded throw on the front rail, clear of the slab.
              const drape=t=>lift([u+t*(v-u),A[1]+t*(C[1]-A[1])],.058);
              const cloth=lin(['#989294','#e1d9c7','#847c7d','#a2abb1','#b88580'][id%5]);
              plane(drape(.21),drape(.72),y+.34,y+1.05,cloth,Q,undefined,undefined,[.7,.79,1,.92]);
            }
          }
        }
        const L=at(mid[0]-.083),R=at(mid[0]+.083),A=lift(L,1.69),C=lift(R,1.69);
        plane(L,A,base,top,shade);
        plane(A,C,base,top,ivory);
        plane(C,R,base,top,shade);
      }else{
        if(type==='bay'){
          // Fold each return between its two panes. Interpolating the
          // atlas coordinates avoids adding extra windows at the corners.
          const A=lift(at(l+.75),.79),C=lift(at(r-.75),.79);
          const J=lift(at(l+.24),.52),K=lift(at(r-.24),.52);
          const arc=(a,b,col)=>plane(a,b,base,top,curved,bay,uv(1/8,29/4,col/8,row/4),seed);
          arc(x,J,0);
          arc(J,A,1);
          window(A,C,bay,1,curved);
          arc(C,K,4);
          arc(K,z,5);
          for(let f=2;f<30;f++)if(!bands.includes(f)){
            const y=hi+f*fh;
            // This edge sits in front of the glass between the returns.
            slab(A,C,lift(C,.095),lift(A,.095),y,.17);
            plane(lift(J,.03),lift(A,.095),y-.17,y,ivory);
            plane(lift(C,.095),lift(K,.03),y-.17,y,ivory);
          }
        }else window(x,z,B,type==='window'?2:1,render,type==='windows'?2:1);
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

// The lower wing frames overlap a taller, open centre. In the closer lake
// view the inner piers continue the two bay stacks up to a shallow arch.
// See docs/yihu-crowns.md for the provisional split between the two designs.
export function lakeCanopy({p,top,name},box){
  const {front,P,at,dx,dz,wide}=yihuPlan(p);
  const cream='#a39f95',cap='#928e82',yaw=Math.atan2(dz,-dx);
  // Photo 1 shows the straighter centre over 12 and 13, and a shallow
  // arch over 8–11. Keep the previous high point of each roof unchanged.
  const arch=['8座','9座','10座','11座'].includes(name)||
    (!wide&&name!=='12座'&&name!=='13座');
  const rise=arch?(wide?1.13:1.67):0;
  const inner=3.9,outer=wide?12.42:11.52,peak=wide?5.08:6.49,height=peak-rise;
  // Soften the kinks of the map outline without straightening the wings.
  const point=(u,h,v)=>P([u,v+(at(u-1.2)[1]+at(u+1.2)[1]+2*at(u)[1])/4],top+h);
  const beam=([x,y,z],[X,Y,Z],w,d,color)=>{
    const l=Math.hypot(X-x,Z-z);
    box('plain',(x+X)/2,(y+Y-w)/2,(z+Z)/2,Math.hypot(l,Y-y)+.09,w,d,
      color,Math.atan2(z-Z,X-x),0,Math.atan2(Y-y,l));
  };
  function pier(u,h){
    // The recorded top includes a 1.4 m parapet. Carry every post
    // down to the roof slab inside it, including on the return wings.
    const posts=[-.48,.48].map(s=>P([u+s,at(u+s)[1]-.44],top));
    for(const [x,y,z] of posts)box('plain',x,y-1.4,z,.32,h+1.38,.55,cream,yaw);
    for(let i=1;i<h/1.65;i++){
      const [a,b]=posts.map(([x,y,z])=>[x,y+1.56*i-.16,z]);
      beam(a,b,.17,.88,cap);
    }
  }
  // Two continuous rails follow the same rise. Join them with short
  // transverse rafters, spaced independently of the digitised vertices.
  function screen(points){
    for(let i=1;i<points.length;i++){
      const [u,h]=points[i-1],[U,H]=points[i];
      beam(point(u,h,-.47),point(U,H,-.47),.49,1.04,'#6c6861');
      beam(point(u,h,1.15),point(U,H,1.15),.51,.86,cap);
      const count=Math.ceil((U-u)/(wide?1.27:1.13));
      const [x,y,z]=point(u,h,.34),[X,Y,Z]=point(U,H,.34);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        box('plain',x+(X-x)*t,y+(Y-y)*t-.16,z+(Z-z)*t,.21,.32,1.74,cream,yaw);
      }
    }
  }
  const high=[[0,peak]];
  for(const s of [-1,1]){
    const end=s<0?-front[0].u:front.at(-1).u;
    if(arch)for(const t of [1/3,2/3])high.push([s*t*inner,height+rise*(1-t*t)]);
    high.push([s*inner,height],[s*6.3,height],[s*10,height],[s*(outer+1.19),height]);
    pier(s*inner,height);
    pier(s*outer,height);
    pier(s*(end-1.46),2.45);
    screen([[s*(outer-.6),2.45],[s*(outer+2.5),2.45],[s*(end-5.05),2.45],
      [s*end,2.45]].sort((a,b)=>a[0]-b[0]));
  }
  screen(high.sort((a,b)=>a[0]-b[0]));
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
