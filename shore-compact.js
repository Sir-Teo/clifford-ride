// Replace only the matching road-facing terraces, entrance atrium and
// courtyard shell. The upper loggias of 5–7 are built with their entrances.
import {MeshStandardMaterial,SphereGeometry} from './lib/three.module.min.js';
import {lakeClub} from './lake-courts.js';
import {makeShore} from './shore.js';
import {northernSite} from './north-landmarks.js';
import {trimBox} from './detail.js';

export function shoreRings({D,tops}){
  if(!D?.shore)return [];
  const {sites,atrium}=D.shore;
  const key=p=>p.flat().map(v=>Math.round(v*100)).join(',');
  const plans=new Map([...sites.map(s=>[key(s.p),5]),[key(atrium.p),4],[key(lakeClub),2]]);
  const matches=tops.filter(t=>{const k=key(t.p);return plans.has(k)&&plans.get(k)===t.floors});
  return matches.length===plans.size&&new Set(matches.map(t=>key(t.p))).size===plans.size?matches:[];
}

// Thin curtain folds, partial blinds and a warm interior. Keep the
// existing wall seed so adjacent mullions stay in the same lit room.
function compactPanes({cv,tx,night,buf,mats}){
  const [c,g]=cv(192,128),[lamp,l]=cv(96,64);
  l.fillStyle='#000';l.fillRect(0,0,96,64);
  l.scale(.5,.5);
  for(let i=0;i<8;i++){
    const x=i%4*48,y=(i>>2)*64;
    const fade=g.createLinearGradient(x,y,x,y+64);
    fade.addColorStop(0,'#273638');fade.addColorStop(.32,'#6e8989');fade.addColorStop(1,'#314044');
    g.fillStyle=fade;g.fillRect(x,y,48,64);
    if(i===0||i===3||i===7){
      l.fillStyle=i===7?'#b99b75':'#fae6ba';
      l.fillRect(x+1,y+1,46,62);
    }
    if(i%3===0){
      for(let j=0;j<4+i;j++){
        g.fillStyle='#c5c9bdce';g.fillRect(x+1,y+1+4*j,46,3);
        l.fillStyle='#0005';l.fillRect(x+1,y+1+4*j,46,3);
      }
    }else for(const dir of [-1,1])for(let j=0;j<(i===2?2:6);j++){
      const u=x+23+dir*(22-j*2);
      g.fillStyle=j%2?'#cec8bcac':'#9d998dd6';g.fillRect(u,y,2,64);
      l.fillStyle='#0004';l.fillRect(u,y,2,64);
    }
  }
  const m=mats.shoreRooms=new MeshStandardMaterial({map:tx(c),roughness:.29,
    metalness:.22,emissive:0xffebd2,emissiveMap:tx(lamp),emissiveIntensity:0});
  night.push([m,.63]);
  return (mat,x,z)=>{
    if(mat!=='dquPane')return buf(mat,x,z);
    const b=buf('shoreRooms',x,z);
    return {quad(a,c,d,e,n,uv,colour,id){
      const i=id%8,u=i%4*.25,v=(i<4?.5:0);
      b.quad(a,c,d,e,n,[[u+.007,v+.01],[u+.243,v+.01],[u+.243,v+.49],[u+.007,v+.49]],[1,1,1]);
    }};
  };
}

export function compactShore(W){
  if(!shoreRings(W).length)return null;
  const {box,cyl}=northernSite(W),sphere=new SphereGeometry(1,6,3);
  // Reuse the close-detail cubes for thin trim and one low-poly globe
  // for the small flower heads. Keep architectural walls tiled.
  return makeShore({...W,compact:true,tops:[],towerTops:W.tops,cyl,buf:compactPanes(W),
    ball:(m,x,y,z,r,c,s=1)=>W.put(m,sphere,W.at(x,y,z,0,0,0,[r,r*s,r]),c),
    box:(m,x,y,z,w,h,d,...rest)=>box(m==='plain'&&trimBox(w,h,d)?'white':m,x,y,z,w,h,d,...rest)
  },W.D.shore);
}
