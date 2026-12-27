// The six compact footprints come from the four corrected buildings in
// architecture.js. The court infill and dining hall extension share walls.
import {ShapeUtils,Vector2,MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {hospitalCourtPart} from './hospital-court.js';
import {northernSite} from './north-landmarks.js';
import {trimBox} from './detail.js';

export function hospitalRings({D,tops}){
  if(!D?.hospitalNorth)return [];
  const blocks=tops.filter(t=>t.st===8);
  const rings=[];
  for(const [id,b] of D.buildings.entries()){
    if(!(id>=918&&id<=921)&&b[6]?.base!==918&&b[6]?.base!==919)continue;
    const [st,floors,,name,outline,,part]=b;
    const t=blocks.find(t=>t.st===st&&t.floors===floors&&(t.name||'')===name&&
      t.p.length*2===outline.length&&Math.abs(t.top-t.lo-part.height)<.012&&
      t.p.every(([x,z],i)=>Math.round(x*100)===Math.round(outline[2*i]*10)&&
        Math.round(z*100)===Math.round(outline[2*i+1]*10)));
    if(!t||id===919&&t.podium!==6)return [];
    rings.push({...t,id,hospitalCourt:hospitalCourtPart(id,part)});
  }
  return rings.length===6?rings:[];
}

// Two windows per bay with the same sampling bounds as the full hospital
// atlas. The glass in individual openings uses the first pane. Offsets vary
// the position of the curtains and the rooms lit behind each window.
function wardSheet({cv,tx,mats,rng,night}){
  const [sheet,g]=cv(256,256),[lights,h]=cv(128,128),r=rng(919);
  g.scale(.25,.25);h.scale(.125,.125);
  g.fillStyle='#fffdf4';g.fillRect(0,0,1024,1024);
  h.fillStyle='#000';h.fillRect(0,0,1024,1024);
  for(let y=58;y<1024;y+=256)for(let x=22;x<1024;x+=128){
    g.fillStyle='#c5c6c3';g.fillRect(x-5,y-6,98,129);
    const glass=g.createLinearGradient(x,y,x+18,y+116);
    glass.addColorStop(0,'#708ca1');glass.addColorStop(.56,'#364a54');glass.addColorStop(1,'#223039');
    g.fillStyle=glass;g.fillRect(x,y,88,116);
    const open=10+13*r();
    g.fillStyle='rgba(213,202,184,.37)';
    if(r()<.74)for(const u of [x,x+88-open])g.fillRect(u,y,open,116);
    if(r()<.53){
      h.fillStyle=r()<.68?'#ffda9d':'#ccdce6';h.fillRect(x,y,88,116);
      h.fillStyle='#7c6243';h.fillRect(x,y+80,88,36);
      h.fillStyle='#fff5d6';h.fillRect(x+25,y+9,36,9);
    }
    for(const p of [g,h]){
      p.fillStyle='#26343a';p.fillRect(x+42,y,4,116);p.fillRect(x,y+29,88,5);
    }
    g.fillStyle='#dad3c6';g.fillRect(x-7,y+116,102,8);
  }
  const map=tx(sheet),emissiveMap=tx(lights);
  for(const t of [map,emissiveMap])t.wrapS=t.wrapT=RepeatWrapping;
  const m=mats.hosp=new MeshStandardMaterial({map,emissiveMap,vertexColors:true,
    emissive:0xffffff,emissiveIntensity:0,roughness:.56});
  night.push([m,1.08]);
}

// Leave the north faces to the masonry, arches, fanlights and signs. This
// shell supplies the rear rooms, foundations, collision rings and flat roof.
export function compactHospitalShells(site){
  const rings=hospitalRings(site);
  if(!rings.length)return [];
  wardSheet(site);
  const {buf,ground,lin,walls}=site;
  for(const {p,id,top,lo,floors,hospitalCourt} of rings){
    const roof=buf('plain',...p[0]),start=roof.nv,cream=lin('#fcf8ef');
    for(const [x,z] of p)roof.v(x,top,z,0,1,0,x/4,z/4,...lin('#b9b4ac'));
    for(const tri of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))
      roof.tri(...tri.map(k=>start+k));
    for(const [i,[x,z]] of p.entries()){
      const [X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
      walls.push([x,z,X,Z]);
      if(hospitalCourt)continue;
      const n=[(z-Z)/L,0,(X-x)/L];
      const panel=(m,a,b,u,v,c)=>buf(m,x,z).quad([x,a,z],[X,a,Z],[X,b,Z],[x,b,z],n,
        [[0,0],[u,0],[u,v],[0,v]],c,undefined,[.75,.75,1,1]);
      panel('plain',Math.min(lo,ground(x,z),ground(X,Z))-1,lo,L/3,1,lin('#c0b7a3'));
      if(id===921&&(i<=14||i===23)||id===920&&i<=5||id===919&&(i>=16||[0,4,8,9].includes(i))){
        panel('plain',lo,top,L/3,floors,cream);
      }else{
        panel('hosp',lo,top-.72,Math.max(1,Math.round(L/5.4))/4,floors/4,cream);
        panel('plain',top-.72,top,L/3,.2,lin('#ab392b'));
      }
    }
  }
  return rings;
}

export function compactHospitalSite(site){
  const near=northernSite(site);
  const buf=(m,x,z)=>{
    const b=site.buf(m,x,z);
    if(m!=='hosp')return b;
    return {quad(a,c,d,e,n,uv,col,seed=0){
      const du=(seed&7)/8,dv=((seed>>4)&3)/4;
      b.quad(a,c,d,e,n,uv.map(([u,v])=>[u+du,v-dv]),col);
    }};
  };
  const box=(m,x,y,z,w,h,d,...rest)=>near.box(
    m==='plain'&&trimBox(w,h,d)?'white':m,x,y,z,w,h,d,...rest);
  const sign=(t,x,y,z,yaw,w,h,o)=>site.sign(t,x,y,z,yaw,w,h,
    {...o,pixelsPerMetre:Math.min(38,320/Math.max(w,h),Math.sqrt(20000/(w*h)))});
  // The paving immediately around the fountain has inlaid stones and
  // longitudinal ribs. Only this 14.4 x 24.8 m rectangle needs finer pixels.
  const fountainPatch=(a,b,c,d,px,...rest)=>site.patch(a,b,c,d,Math.min(px,17),...rest);
  return {...near,buf,box,sign,fountainPatch,tops:hospitalRings(site)};
}
