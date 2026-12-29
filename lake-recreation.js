// Traced clearing outlines in tools/places.py, including the island hole
// in the exported water polygon. Dimensions of the fittings are estimates.
import {fountainCourt} from './lake-fountain.js';
import {lakeLookout} from './lake-lookout.js';
import {ringFurniture} from './lake-ring-entry.js';
import {gardenEntry} from './lake-garden-entry.js';
import {galleryFront,lakeGallery} from './lake-gallery.js';
import {lakeForecourt} from './lake-forecourt.js';
import {lakeAccess} from './lake-access.js';
import {southShore} from './lake-south.js';
import {northShore} from './lake-north.js';
import {beach} from './lake-island.js';
export {beachWidth} from './lake-island.js';
import {lakePlaza} from './lake-plaza.js';
import {lakeMarina} from './lake-marina.js';
import {segmentDistance} from './navigation.js';

const ivory='#f5ecd8',stone='#ad9778',wood='#885532';
// Hip-roofed buildings around the existing clearings. Keep the windows
// narrower than their bays on the two small buildings by the promenade.
function buildings({inBld,roadGap,ground,box,solid,hip,sign}){
  for(const [x,z,w,d,yaw] of [[534,833,23,16,.18],[588,790,12,11,-.25],[555,824,9.5,13,.1],
    [437.5,819.5,6,6,0],[525,477,10,7,0]]){
    if(inBld(x,z)||roadGap(x,z)<Math.max(w,d)*.5)continue;
    const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
    const part=(u,v,h,W,D,H,t,m='plain')=>box(m,x+u*c+v*s,y+h,z-u*s+v*c,W,H,D,t,yaw);
    part(0,0,-1.65,w,d,5.35,'#f1e4cc');
    part(0,0,3.51,w+.36,d+.36,.2,wood);
    part(0,0,3.66,w+1.12,d+1.12,.19,ivory);
    solid(x,z,w,d,yaw);
    const n=Math.max(3,2*Math.floor(w/6)+1),bay=w/n;
    const gallery=x===534||x===555;
    if(gallery)galleryFront(part,x===534,d,sign,x,y,z,yaw);
    for(const side of gallery?[-1]:[-1,1])for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*bay,door=Math.abs(u)<.01;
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
  gardenEntry(site);
  beach(site,level);
  lakePlaza(site,level);
  buildings(site);
  fountainCourt(site,level);
  northShore(site,level);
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
