import {yueFringe} from './yue-banks.js';
// South-facing gardens along 绿怡南路. See also docs/qingyi-balconies.md.
// The numbered apartment doors are on the other side. See docs/qingyi-first.md.
export const firstBlocks=[298,300,301,302,327,329,330,332,333];
export const firstAddress=q=>q?.street==='青怡一街'&&q.side==='south'&&
  /^一街(?:[13579]|1[1357])栋$/.test(q.address)&&q.cx> -445&&q.cx< -210&&q.cz>51&&q.cz<65;
const ends=[[-236.6,69.3,-224.2,69.1],[-257.9,68.1,-238.1,68.1],
  [-279.7,68.1,-259.8,68.1],[-301.5,68.3,-281.7,68.3],
  [-343.3,69.6,-323.5,69.3],[-367.9,70,-344.4,69.8],[-402.1,69.8,-369.6,69.9],
  [-426.9,70,-403.5,69.7],[-451.7,70,-428.3,69.8]];
export const firstGarden=(x,z,X,Z)=>ends.some(([a,b,c,d])=>a===x&&b===z&&c===X&&d===Z);

const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],down=[0,-1,0],cream='#f4f1e8';
// Quadratic arc through the two ends and the middle of the three surveyed
// chords. The slightly recessed edge of each deck overlaps the wall.
function arc(points,t,d){
  const [[x,z],[u,v],[a,b],[X,Z]]=points;
  const h=u+a-(x+X)/2,k=v+b-(z+Z)/2;
  const dx=(1-t)*(h-x)+t*(X-h),dz=(1-t)*(k-z)+t*(Z-k),r=Math.hypot(dx,dz);
  return [x*(1-t)**2+2*t*(1-t)*h+X*t*t-d*dz/r,
          z*(1-t)**2+2*t*(1-t)*k+Z*t*t+d*dx/r];
}
function gallery(W,base,points,west){
  const {buf,box,lin,ground}=W;
  const [x,z]=points[1],Q=buf('plain',x,z),R=buf('flowerRail',x,z),M=buf('metal',x,z);
  const pale=lin(cream),lip=lin('#c1b7a6'),ink=lin('#32302e'),brass=lin('#efc77f');
  const point=(t,d,y)=>{
    const [x,z]=arc(points,west?t:.093+.814*t,d);
    return [x,base+y,z];
  };
  // Return the slab beyond the maximum bow so the inner edge meets
  // the flat wall along the entire span, including the shared pier.
  const panels=west?10:12,step=1/panels,back=west?-.55:-.19;
  for(let j=0;j<panels;j++){
    const t=j*step,T=t+step,A=point(t,1.08,0),B=point(T,1.08,0);
    const dx=B[0]-A[0],dz=B[2]-A[2],w=Math.hypot(dx,dz),n=[-dz/w,0,dx/w];
    const band=(y,Y,d,D,m,c,N=n,U=uv)=>m.quad(point(t,d,y),point(T,d,y),point(T,D,Y),point(t,D,Y),N,U,c);
    for(let i=1;i<=5;i++){
      const y=i*3.1;
      band(y-.215,y-.215,back,1.124,Q,lip,down);
      band(y-.215,y+.048,1.124,1.124,Q,pale);
      band(y+.048,y+.048,1.124,back,Q,pale,up);
      band(y-.132,y-.078,1.151,1.151,Q,lip);
      if(i===5)continue;
      band(y+.046,y+1.035,1.08,1.08,R,[.9,.9,.9],n,
        [[6*t,0],[6*T,0],[6*T,1],[6*t,1]]);
      band(y+1.018,y+1.062,1.095,1.095,M,ink);
      for(const f of [.3,.72]){
        const q=t+f*step;
        for(const h of [.57,.932])M.quad(point(q-.0038,1.115,y+h),point(q,1.115,y+h-.035),
          point(q+.0038,1.115,y+h),point(q,1.115,y+h+.035),n,uv,brass);
      }
    }
  }
  for(const t of [0,.5,1]){
    const shared=west&&t===.5;
    const [x,,z]=point(t,shared?.266:.47,0),[u,,v]=point(t,1.05,0);
    const yaw=Math.atan2(u-x,v-z);
    box('plain',x,base+3.09,z,.236,12.4,shared?1.686:1.206,cream,yaw);
    if(west&&t!==.5){
      const nx=Math.cos(yaw)*(t?1:-1),nz=-Math.sin(yaw)*(t?1:-1);
      for(let j=1;j<=5;j++){
        const y=j*3.1;
        Q.quad(point(t,back,y-.215),point(t,1.124,y-.215),point(t,1.124,y+.048),
          point(t,back,y+.048),[nx,0,nz],uv,pale);
      }
    }
  }
  // Small planters behind the first two runs of ironwork.
  for(const [t,floor,H] of [[.093,1,.72],[.21,1,.45],[.67,1,1.08],[.8,2,.55]]){
    const [x,y,z]=point(t,.752,3.1*floor+.044);
    box('plain',x,y,z,.325,.31,.325,'#a45735',t);
    box('plain',x,y+.26,z,.362,.06,.362,'#c88052',t);
    yueFringe(W,x,z,t*31,.35,H,false,y+.30-ground(x,z));
  }
  if(west){
    laundry(W,west,point,M,base);
    return;
  }
  // The slatted timber shade below the curved balcony turns with it.
  const wood='#55382e';
  for(let i=0;i<=15;i++){
    const t=i/15,[x,,z]=point(t,1.27,0),[X,,Z]=point(t,2.43,0);
    const angle=Math.atan2(X-x,Z-z);
    box('metal',x,base+2.695,z,.084,.147,2.61,wood,angle);
    if(i%5)continue;
    const bottom=ground(X,Z)-.09;
    box('metal',X,bottom,Z,.112,base+2.7-bottom,.112,wood,angle);
    if(i===15)break;
    const [a,,b]=point(t+1/3,2.43,0);
    box('metal',(X+a)/2,base+2.56,(Z+b)/2,Math.hypot(a-X,b-Z)+.12,.14,.127,wood,Math.atan2(Z-b,a-X));
  }
}

function enclosure({ground,box,walls,buf,lin},line,screen){
  const black=lin('#2d302e'),brass=lin('#c7a35f');
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[X,Z]=line[j],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
    const n=[-dz/L,0,dx/L],a=Math.atan2(-dz,dx),count=Math.ceil(L/3.5),w=L/count;
    const h=(u,v)=>[x+dx*u+n[0]*v,z+dz*u+n[2]*v];
    const p=(t,y)=>{const [u,v]=h(t,0);return [u,ground(u,v)+y,v]};
    walls.push([x,z,X,Z]);
    for(let i=0;i<=count;i++){
      const t=i/count;
      if(i||j===1){
        box('plain',...p(t,-.19),.31,2.775,.31,cream,a);
        box('plain',...p(t,2.56),.37,.086,.37,'#d3cbbb',a);
        box('plain',...p(t,2.646),.415,.086,.415,cream,a);
      }
      if(!i)continue;
      const u=(i-1)/count,[cx,cy,cz]=p(t-.5/count,0);
      box('plain',cx,cy-.34,cz,w+.02,1.27,.246,'#d2c9b8',a);
      box('plain',cx,cy+.914,cz,w+.02,.1,.282,'#eee8dc',a);
      // A pale screen behind the rail ends at the shared landing.
      // A short brown screen starts on the other side of the pier.
      if(screen){
        const A=h(u,-.047),B=h(t,-.047),material=buf('plain',cx,cz);
        const face=(s,y)=>[s[0],ground(...s)+y,s[1]];
        const brown=i>count*.5;
        material.quad(face(A,.93),face(B,.93),face(B,2.35),face(A,2.35),n,uv,
          lin(brown?'#73503d':'#d1cfc4'));
      }
      const R=buf('metal',cx,cz),bars=Math.round(w/.188);
      const rail=(s,T,y,Y,c)=>R.quad(p(s,y),p(T,y),p(T,Y),p(s,Y),n,uv,c);
      for(const y of [1.11,2.28,2.46])rail(u,t,y,y+.038,black);
      for(let k=1;k<bars;k++){
        const q=u+k/(count*bars);
        rail(q-.014/L,q+.014/L,.92,2.47,black);
        if(k%2)rail(q-.036/L,q+.036/L,1.49,1.56,brass);
      }
      const [U,V]=h(t-.5/count,.46);
      box('hedge',U,ground(U,V)-.12,V,w+.1,.81,.78,'#697e51',a);
    }
  }
}
export function firstRear(W,t){
  const {p,lo,qingyi:q}=t;
  if(!firstAddress(q))return;
  const i=p.findIndex((a,k)=>firstGarden(...a,...p[(k+1)%p.length]));
  if(i<0)return;
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
  const corner=q.shape==='angled',gap=corner?4.15:4.37;
  let line=[[x,z+gap],[X,Z+gap]];
  if(corner){
    const curve=[p[22],p[23],p[24],p[0]];
    gallery(W,lo,curve);
    line=[line[0],...[0,.25,.5,.75,1].map(t=>arc(curve,t,gap)),[-205,59.6]];
  }
  if(q.cx< -320)westernBay(W,t,p[i],p[(i+1)%p.length]);
  enclosure(W,line,q.address==='一街13栋');
}

// The long southern edges west of the booth have a single bowed slab
// shared between two flats. Cornice returns frame the outer windows.
function westernBay(W,t,[x,z],[X,Z]){
  const {lo:base,qingyi:q}=t,{box,buf,ground,lin}=W;
  const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,angle=Math.atan2(-dz,dx);
  const w=L/(L>30?8:6),mid=L/2;
  const pt=(s,d)=>[x+dx*s-dz*d,z+dz*s+dx*d];
  const edge=(s,y,d)=>{const [u,v]=pt(s,d);return [u,base+y,v]};
  const width=w+.144;
  // Feed the three chords to the same arc solver used at the east end.
  gallery(W,base,[-1,-1/3,1/3,1].map(k=>pt(mid+width*k,.49*(1-k*k))),q.address);
  for(const side of [-1,1]){
    const centre=side<0?.5*w:L-.5*w;
    box('plain',...edge(centre,8.959,.088),w-.14,.206,.492,'#d6cdbd',angle);
    box('plain',...edge(centre,9.165,.098),w-.232,.093,.414,cream,angle);
    for(const s of [-1,1])box('plain',...edge(centre+s*(w-.51)*.5,.02,.062),
      .174,8.94,.22,cream,angle);
  }
  const top=base+2.815;
  // Flat ground-floor covers on the street side of the enclosed gardens.
  // The projecting metal frames vary in span and infill along the row.
  const green=q.address==='一街11栋',slate=green?'#517560':'#787a72';
  const l=L>30?.41:mid-w-.43,r=green||L>30?L-.43:mid+w+.43;
  const n=Math.ceil((r-l)/1.58),pitch=(r-l)/n,depth=3.37;
  for(let i=0;i<=n;i++){
    const s=l+pitch*i;
    box('metal',...edge(s,2.725,depth/2),.067,.093,depth,slate,angle);
    if(i%3===0||i===n){
      const [u,v]=pt(s,depth-.044),y=ground(u,v)-.119;
      box('metal',u,y,v,.087,top-y,.093,slate,angle);
    }
  }
  box('metal',...edge((l+r)/2,2.704,depth),(r-l)+.08,.129,.096,slate,angle);
  const roof=buf('plain',x,z),colour=lin(green?'#90a589':'#c8c9bf');
  for(let i=0;i<n;i++){
    const a=l+i*pitch,b=a+pitch;
    const points=[edge(a,2.798,0),edge(b,2.798,0),edge(b,2.798,depth),edge(a,2.798,depth)];
    roof.quad(...points,up,uv,colour);
    roof.quad(...points.reverse(),down,uv,colour);
  }
}

// May 2017, viewed from the parking row. In each pair the number is
// the floor above the ground storey and the letter group is a palette.
const racks={
  '一街9栋':[[2,0,'wpw'],[2,1,'bwb'],[3,1,'rwb']],
  '一街11栋':[[1,0,'wbwwb'],[1,1,'bbr'],[3,0,'wbw']],
  '一街13栋':[[1,0,'bybw'],[1,1,'wbww'],[3,1,'bwpb']],
  '一街15栋':[[1,0,'bbw'],[2,1,'rbw']],
  '一街17栋':[[1,1,'brbw'],[2,1,'bbw']]
};
function laundry({buf,lin},address,point,M,base){
  const [x,,z]=point(.5,.8,0),C=buf('cloth',x,z);
  const dyes={w:'#e0e3e5',p:'#debeb6',r:'#aa313e',b:'#354460',y:'#cca333'};
  for(const [level,side,row] of racks[address]){
    const y=level*3.1+2.426,t=side*.5+.085,T=t+.33;
    const a=point(t,.687,y),b=point(T,.687,y);
    const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz),n=[-dz/w,0,dx/w];
    const at=(u,h,d=0)=>[a[0]+dx*u/w+d*n[0],base+y+h,a[2]+dz*u/w+d*n[2]];
    const silver=lin('#cccbc5');
    M.quad(at(0,0),at(w,0),at(w,.044),at(0,.044),n,uv,silver);
    for(const u of [.05,w-.05])M.quad(at(u,0),at(u+.033,0),at(u+.033,.48),at(u,.48),n,uv,silver);
    for(let j=0;j<row.length;j++){
      const u=w*(j+.5)/row.length,half=Math.min(.284,w*.46/row.length);
      const hem=-.682-.087*((j+side+level)%4),dye=lin(dyes[row[j]]);
      const p=(k,h)=>at(u+k*half,h,(k?0:.061)-h*.036);
      for(let k=-1;k<1;k++){
        const v=((level+j*3+side)%4)*.25+(k+1)*.125;
        C.quad(p(k,hem),p(k+1,hem),p(k+1,.017),p(k,.017),n,
          [[v+.001,.002],[v+.124,.002],[v+.124,.998],[v+.001,.998]],dye);
      }
    }
  }
}
