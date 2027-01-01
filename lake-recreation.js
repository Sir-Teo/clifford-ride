// Traced clearing outlines in tools/places.py, including the island hole
// in the exported water polygon. Dimensions of the fittings are estimates.
import {Buf} from './mesh-buffer.js';
import {fountainCourt} from './lake-fountain.js';
import {lakeLookout} from './lake-lookout.js';
import {ringFurniture} from './lake-ring-entry.js';
import {gardenEntry,gardenBridge,gardenApron,boothCycle} from './lake-garden-entry.js';
import {galleryFront,lakeGallery} from './lake-gallery.js';
import {lakeForecourt} from './lake-forecourt.js';
import {lakeAccess} from './lake-access.js';
import {southShore} from './lake-south.js';
import {northShore,lakeDirections} from './lake-north.js';
import {beach} from './lake-island.js';
export {beachWidth} from './lake-island.js';
import {lakePlaza} from './lake-plaza.js';
import {lakeMarina} from './lake-marina.js';
import {courtPaving,courtY} from './lake-court-plan.js';
import {lakeSites} from './estate-annexes.js';
import {segmentDistance} from './navigation.js';

const ivory='#f5ecd8',stone='#ad9778',wood='#885532';
// The small service hut is across the street, facing the basketball fence.
// The two blocks with a passage between them stand south of the court.
export function serviceBlock({box,solid,ground,hip,sign,buf,lin},x,z,w,d,yaw){
  const y=ground(x,z),p=(u,v,h,W,D,H,c,m='plain')=>box(m,x+u,y+h,z+v,W,H,D,c);
  const cream='#e9dfc0',dark='#544e40';
  solid(x,z,w,d,yaw);
  if(x>550){
    box('plain',x,y-.65,z,w,3.06,d,cream,yaw);
    box('plain',x,y+2.31,z,w+.6,.16,d+.8,ivory,yaw);
    for(const v of [-.96,.96]){
      const X=x-1.32+v*Math.sin(yaw),Z=z+v+1.32*Math.sin(yaw);
      box('plain',X,y+1.57,Z,.106,.6,1,dark,yaw);
      for(let i=0;i<3;i++)box('plain',X-.062,y+1.68+i*.16,Z,.06,.044,.97,'#857560',yaw);
    }
    hip(x,y+2.46,z,w+.86,d+.96,.99,yaw);
    return;
  }
  // Inset the leaves behind the east wall. The threshold clears even
  // the high end of the graded approach at the last southern door.
  const B=buf('plain',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  // The reveals are part of the shell. Keep even narrow faces on the
  // permanent mesh when nearby trim is culled at the street camera.
  const face=Buf.prototype.quad.bind(B);
  const a=w/2,b=d/2,r=a-.103,low=.27,high=2.29;
  const P=(u,v,h)=>[x+u,y+h,z+v];
  const panel=(u,v,U,V,l,h,c)=>{
    const len=Math.hypot(U-u,V-v);
    face(P(u,v,l),P(U,V,l),P(U,V,h),P(u,v,h),[(v-V)/len,0,(U-u)/len],uv,lin(c));
  };
  panel(-a,-b,-a,b,-.65,2.705,cream);
  panel(-a,b,a,b,-.65,2.705,cream);
  panel(a,-b,-a,-b,-.65,2.705,cream);
  panel(a,b,a,-b,-.65,low,cream);
  panel(a,b,a,-b,high,2.705,cream);
  let prev=-b;
  // Two ridges, overhanging red tiles and a cream fascia.
  for(const s of [-1,1]){
    box('tile',x+s*1.58,y+3.092,z,3.43,.115,d+.9,'#d7a789',0,0,-s*.35);
    p(s*3.13,0,2.405,.17,d+.96,.207,ivory);
  }
  for(const s of [-1,1]){
    const b=buf('plain',x,z),tint=lin(cream);
    const q=(u,h)=>b.v(x+u,y+h,z+s*d/2,0,0,s,0,0,...tint);
    b.tri(q(-s*w/2,2.705),q(s*w/2,2.705),q(0,3.71));
  }
  for(const v of [-2.12,0,2.12]){
    const l=v-.54,t=v+.54,paired=z<520&&v===0;
    panel(a,l,a,prev,low,high,cream);
    panel(r,l,a,l,low,high,cream);
    panel(a,t,r,t,low,high,cream);
    face(P(a,l,low),P(r,l,low),P(r,t,low),P(a,t,low),[0,1,0],uv,lin(stone));
    face(P(a,t,high),P(r,t,high),P(r,l,high),P(a,l,high),[0,-1,0],uv,lin(stone));
    panel(r,t,r,l,low,high,z>520&&v===0?'#473f34':'#d7caab');
    if(paired)panel(r+.004,.009,r+.004,-.009,low,high,dark);
    const L=v+(paired?-.122:.287),R=v+(paired?.122:.333),U=r+.078,H=paired?1.133:1.282;
    panel(U,R,U,L,1.09,H,dark);
    panel(U,L,r,L,1.09,H,dark);
    panel(r,R,U,R,1.09,H,dark);
    face(P(U,L,H),P(r,L,H),P(r,R,H),P(U,R,H),[0,1,0],uv,lin(dark));
    face(P(U,R,1.09),P(r,R,1.09),P(r,L,1.09),P(U,L,1.09),[0,-1,0],uv,lin(dark));
    prev=t;
    p(2.864,v-.81,1.83,.24,.149,.275,'#484538');
  }
  panel(a,b,a,prev,low,high,cream);
  if(z>520){
    const base=ground(535.23,523.71);
    for(const Z of [523.45,523.97])box('metal',535.2,base-.05,Z,.046,.96,.046,dark);
    box('plain',535.2,base+.75,523.71,.067,.34,.67,ivory);
    sign?.('WC',535.24,base+.92,523.71,Math.PI/2,.64,.326,
      {fg:'#18574b',bg:'#f0eddf',pixelsPerMetre:119,glow:0});
  }
}

// Both keys, the centre circle and near side of the chain-link fence
// can be seen across the road. Paint on the common plain buffer.
export function shoreCourt({buf,box,lin,ground,hoop,walls}){
  const y=courtY,X=527.7,Z=491.5,up=[0,1,0],green='#274a40',red='#ac6059';
  const paving=buf('pave',530,508);
  for(const [a,b,l,r] of courtPaving){
    const n=Math.ceil((b-a)/1.7),m=Math.ceil((r-l)/1.7);
    const point=(i,j)=>{
      const x=a+(b-a)*i/n,z=l+(r-l)*j/m;
      return [x,ground(x,z)+.116,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const q=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      paving.quad(...q,up,q.map(([x,,z])=>[x*.4,z*.4]),lin('#c1afa0'));
    }
  }
  const slab=(x,z,w,d,h,c)=>box('plain',x,y+h-.055,z,w,.055,d,c);
  box('plain',X,y-.26,Z,16,.26,30,'#a66159');
  slab(X,Z,14,27,.009,'#467c64');
  const line=(x,z,w,d)=>slab(x,z,w,d,.036,'#ede7cf');
  const q=buf('plain',X,Z);
  function arc(z,r,t0,s,n,fill=false){
    const at=(i,R,h=.034)=>[X+R*Math.cos(t0+s*i/n),y+h,z+R*Math.sin(t0+s*i/n)];
    const uv=[[0,0],[0,1],[1,1],[1,0]];
    for(let i=0;i<n;i++){
      q.quad(at(i,r),at(i+1,r),at(i+1,r+.078),at(i,r+.078),up,uv,lin('#eee8d8'));
      if(fill&&i%2===0)q.quad(at(i,r,.021),[X,y+.021,z],at(i+2,r,.021),at(i+1,r,.021),up,uv,lin(red));
    }
  }
  for(const s of [-1,1]){
    line(X+7*s,Z,.087,27);
    line(X,Z+s*13.5,14,.084);
    slab(X,Z+s*10.87,4.76,5.23,.02,red);
    line(X,Z+s*8.27,4.76,.085);
    for(const k of [-1,1])line(X+k*2.38,Z+s*10.87,.083,5.23);
    arc(Z+s*12.1,6.26,s===1?Math.PI:0,Math.PI,28);
    arc(Z+s*8.27,1.78,0,Math.PI*2,22);
    hoop?.(X,Z+s*14.12,s===1?Math.PI:0);
  }
  arc(Z,1.79,0,Math.PI*2,24,true);
  line(X,Z,14,.08);
  const mesh=buf('cultureMesh',X,Z);
  const runs=[[519.7,476.5,535.7,476.5],[519.7,506.5,530.03,506.5],
    [532.08,506.5,535.7,506.5],[519.7,476.5,519.7,506.5],[535.7,476.5,535.7,506.5]];
  for(const [a,b,c,d] of runs){
    const l=c-a,r=d-b,n=Math.ceil((l+r)/3.18),h=3.78;
    for(let i=0;i<=n;i++)box('metal',a+l*i/n,y,b+r*i/n,.078,h+.108,.078,green);
    for(const H of [.061,1.78,h])box('metal',a+l/2,y+H,b+r/2,l||.056,.048,r||.056,green);
    const u=(l+r)*3.5;
    mesh.quad([a,y,b],[c,y,d],[c,y+h,d],[a,y+h,b],[-r/(l+r),0,l/(l+r)],
      [[0,0],[u,0],[u,13],[0,13]],lin(green));
    walls.push([a,b,c,d]);
  }
  for(const z of [482,500]){
    box('metal',535.85,y-.17,z,.105,7.4,.105,green);
    box('metal',535.85,y+6.8,z,.102,.075,1.72,green);
    for(const v of [-.61,.61]){
      box('metal',535.8,y+6.56,z+v,.22,.4,.56,'#283837');
      box('plain',535.675,y+6.61,z+v,.042,.3,.461,'#bdc2af');
    }
  }
  // Two pale tiers inside the south-east corner, beside the path opening.
  for(let j=0;j<2;j++)box('plain',533.89,y,505.45+j*.47,2.53,.305+j*.338,.461,'#cbc8b8');
  walls.push([532.62,505.27,535.16,505.27]);
}

function buildings(site){
  const {inBld,roadGap,ground,box,solid,hip,sign}=site;
  for(const [x,z,w,d,yaw] of lakeSites){
    if(inBld(x,z)||roadGap(x,z)<Math.max(w,d)*.5)continue;
    if(x===530||x===554.9){serviceBlock(site,x,z,w,d,yaw);continue}
    const south=x===437.5;
    const y=ground(x,south?822.35:z),c=Math.cos(yaw),s=Math.sin(yaw);
    const part=(u,v,h,W,D,H,t,m='plain')=>box(m,x+u*c+v*s,y+h,z-u*s+v*c,W,H,D,t,yaw);
    part(0,0,south?-2.85:-1.65,w,d,south?6.55:5.35,'#f1e4cc');
    part(0,0,3.51,w+.36,d+.36,.2,wood);
    part(0,0,3.66,w+1.12,d+1.12,.19,ivory);
    solid(x,z,w,d,yaw);
    const n=Math.max(3,2*Math.floor(w/6)+1),bay=w/n;
    const gallery=x===534||x===555;
    if(gallery)galleryFront(part,x===534,d,sign,x,y,z,yaw);
    for(const side of gallery?[-1]:[-1,1])for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*bay,door=Math.abs(u)<.01&&!(south&&side<0);
      const span=Math.min(2.46,bay*.76),low=door?.02:.91;
      part(u,side*(d/2+.046),low,span+.21,.145,2.94-low,wood);
      part(u,side*(d/2+.128),low+.056,span,.045,2.76-low,'#8ea8a8','foyer');
      part(u,side*(d/2+.161),low,.07,.05,2.87-low,ivory,'metal');
      if(door)for(const q of [-.118,.118])part(q,side*(d/2+.196),.96,.034,.063,.55,wood,'metal');
      else part(u,side*(d/2+.11),low-.12,span+.31,.37,.15,ivory);
    }
    hip(x,y+3.82,z,w+2.4,d+2.4,3.4,yaw);
  }
}

export function lakeRecreation(site,level){
  const {patch,compact,speck}=site;
  const slab=(a,b,c,d,draw)=>patch(a,b,c,d,compact?7:16,(g,w,h)=>{
    draw(g,w,h);
    g.globalCompositeOperation='source-atop';
    speck(g,w,h,Math.round(w*h*3),.06);
    // Individual, sub-plank flecks keep the sand legible at riding height.
    const r=site.rng(1401);
    for(let i=0;i<w*h*(compact?10:38);i++){
      g.fillStyle=r()<.5?'rgba(65,43,24,.15)':'rgba(255,247,223,.2)';
      g.fillRect(r()*w,r()*h,.041+r()*.079,.041+r()*.061);
    }
  },.06);
  lakeMarina(site,level);
  gardenEntry(site);gardenBridge(site);gardenApron(site);boothCycle(site);
  beach(site,level);
  lakePlaza(site,level);
  buildings(site);
  if(site.hoop)shoreCourt(site);
  fountainCourt(site,level);
  northShore(site,level);
  lakeDirections(site);
  southShore(site,slab);
  lakeAccess(site);
  lakeForecourt(site);
  lakeGallery(site);
  ringFurniture(site);
  lakeLookout(site);
}

// Carry the promenade on a level retaining wall. The 12 m terrain grid
// projects into the water below the two banks before the bend at z=729
// and again at z=747. Pass just outside those ridges, then rejoin the
// traced edge. The wall ends before the doorway of the red shelter.
export function promenadeRail({ground,beam,V,box,buf,lin,roads},a,b,level,shore){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
  const n=Math.ceil(L/2.1),bank=buf('hedge',x,z),y=level+.61;
  function point(t){
    const Z=z+t*dz,k=Math.max(0,Math.min(1,(Z-703)/4,(746-Z)/16));
    const bend=Math.max(0,Math.min(1,(Z-742)/4,(753-Z)/3));
    return V(x+t*dx-3.6*k-1.76*bend,y,Z+2.85*k);
  }
  const at=(q,h)=>V(q.x,q.y+h,q.z);
  // Near the marina the path is only 2.6 m from the coping. Narrow the
  // planted slope there, leaving an unbroken margin by the paving.
  const walk=roads?.[713];
  function width(q){
    let w=5.2;
    if(walk)for(let j=1;j<walk.p.length;j++){
      const d=segmentDistance(q.x,q.z,walk.p[j-1],walk.p[j]);
      // Allow for the 20 cm transition onto the graded shoulder.
      w=Math.min(w,d-walk.w*.5-.42);
    }
    return Math.max(.41,w);
  }
  // Both strips at a corner must use exactly the same line inland.
  // Otherwise the last two strips leave a triangular gap at the bend.
  const start=shore?.indexOf(a)??-1;
  const row=(q,i)=>{
    let X=nx,Z=nz;
    if(start>0&&start+2<shore.length&&(i===0||i===n)){
      const j=start+(i===0?0:1),p=shore[j-1],r=shore[j+1];
      const len=Math.hypot(r[0]-p[0],r[1]-p[1]);
      X=(r[1]-p[1])/len;Z=(p[0]-r[0])/len;
    }
    const scale=(width(q)-.28)/4.92;
    return [.28,1.77,3.5,5.2].map(t=>{
      const d=.28+(t-.28)*scale,u=q.x+d*X,v=q.z+d*Z;
      // The old stone edging continues behind the dogleg. The narrow
      // terrace covers the coping until it rejoins the higher slope.
      const turn=Math.max(0,Math.min(1,(q.z-703)/3,(748-q.z)/4));
      return [u,Math.max(ground(u,v)+.041,level+.52-(.093-.089*turn)*d),v];
    });
  };
  let left=row(point(0),0);
  for(let i=0;i<n;i++){
    const A=point(i/n),B=point((i+1)/n);
    if(Math.hypot(A.x-562,A.z-795)<6.54)break;
    box('white',A.x,y-.065,A.z,.14,1.005,.14,ivory);
    if(Math.hypot(B.x-562,B.z-795)<6.54)break;
    // A square footing closes the wedge between two straight courses.
    const prev=i&&point((i-1)/n);
    if(!prev||Math.abs((A.x-prev.x)*(B.z-A.z)-(A.z-prev.z)*(B.x-A.x))>.025){
      const angle=Math.atan2(B.x-A.x,B.z-A.z);
      box('plain',A.x,level-.35,A.z,.826,.99,.826,stone,angle);
      box('plain',A.x,y+.012,A.z,.889,.105,.889,'#d4c9ad',angle);
    }
    beam('plain',at(A,-.46),at(B,-.46),.73,.95,stone);
    beam('plain',at(A,.031),at(B,.031),.79,.082,'#d4c9ad');
    for(const h of [.43,.88])beam('white',at(A,h),at(B,h),.083,.082,ivory);
    const right=row(B,i+1);
    for(let j=0;j<3;j++){
      const q=[right[j],right[j+1],left[j+1],left[j]];
      bank.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.9,z*.9]),lin('#87956c'));
    }
    left=right;
  }
}
