// Service courts facing 祈福大道. See docs/cuiyi-west.md.
// Coordinates along the five sides of each recess, north to south.
// Map data © OpenStreetMap contributors, ODbL.
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';

const courts=[
  [12,[-111.4,-270.6,-111.3,-268.1,-107.8,-268.1,-107.7,-260.5,-111.3,-260.5,-111.2,-258]],
  [12,[-111.3,-300.9,-111.4,-298.5,-107.8,-298.4,-107.9,-290.8,-111.4,-290.8,-111.4,-288.4]],
  [12,[-110.2,-331.4,-110.2,-328.9,-106.6,-329,-106.5,-321.3,-110.1,-321.3,-110.1,-318.8]],
  [12,[-111.9,-363.2,-111.9,-360.7,-108.3,-360.7,-108.4,-353.1,-112,-353.1,-112,-350.6]],
  [12,[-111.6,-392.9,-111.6,-390.4,-108.1,-390.4,-108,-382.8,-111.6,-382.8,-111.5,-380.3]],
  [2,[-112,-424.6,-112,-422.2,-108.4,-422.1,-108.5,-414.5,-112.1,-414.5,-112.1,-412.1]],
  [12,[-111.2,-487.5,-111.3,-485.1,-107.7,-485,-107.8,-477.4,-111.3,-477.4,-111.3,-475]],
  [12,[-111,-517.2,-111,-514.8,-107.4,-514.8,-107.4,-507.1,-110.9,-507.1,-110.9,-504.7]]
];

export function westCourt(p){
  if(p.length!==20)return;
  for(const [start,ring] of courts)
    if(ring.every((v,i)=>p[start+(i>>1)][i%2]===v))return start;
}

const chalk=[.804,.783,.73],stone=[.456,.434,.387],pipe=[.71,.683,.635];
const steel=[.208,.211,.181],dark=[.041,.049,.046],frame=[.071,.096,.091];
const glass=[[.089,.159,.159],[.139,.197,.189],[.121,.156,.156],[.078,.122,.111]];
const uv=[[0,0],[1,0],[1,1],[0,1]];
const paneUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];

export function westPanels(plan,{P,L,hi,top,floor,n,dx,dz,Q,course,panel,buf,cx,cz,bi,fits,env}){
  const side=plan.westCourt,metal=buf('metal',cx,cz);
  course(0,L,top+.54,top+.66,.16,stone);
  if(side===1||side===3){
    // The narrow returns read as plain render in the oblique views.
    for(let k=1;k<5;k++)panel(Q,.02,L-.02,hi+floor*k-.034,hi+floor*k,.018,stone);
    return;
  }
  const band=(x,w,y,h,d,c)=>course(x-w/2,x+w/2,y,y+h,d,c,true);
  const face=(x,w,y,h,d,c)=>panel(metal,x-w/2,x+w/2,y,y+h,d,c);
  const riser=(u,r,d)=>{
    // The hidden portion returns into the wall at the plinth.
    // Draw only the exposed half, with a coupling per floor.
    band(u,2*r+.042,hi-.142,.165,d+r+.021,stone);
    band(u,2*r+.025,top-.034,.128,d+r+.008,pipe);
    const point=(i,y)=>P(u+r*Math.sin(i*Math.PI/3),y,d+r*Math.cos(i*Math.PI/3));
    for(let i=-2;i<2;i++){
      const theta=(i+.5)*Math.PI/3,c=Math.cos(theta),s=Math.sin(theta);
      const N=[n[0]*c+dx*s,0,n[2]*c+dz*s];
      metal.quad(point(i,hi),point(i+1,hi),point(i+1,top),point(i,top),N,uv,pipe);
    }
    for(let f=0;f<5;f++){
      const y=hi+floor*f+.462;
      face(u,2.36*r,y,.087,d+r+.013,stone);
      face(u,2.4*r,y+.08,.029,d+r+.017,chalk);
    }
  };

  if(side!==2){
    // Outer piers, with the riser next to the inside corner. A dark
    // louvre, and one fan on top of its slot, appear at Eleventh.
    const south=side===4,u=south?.946:L-.946,r=south?.241:L-.241;
    riser(r,.063,.096);
    for(let f=0;f<5;f++){
      const y=hi+f*floor+1.163;
      const high=bi===90&&south&&f===3;
      const grille=bi===90&&!south&&f===3||bi===83&&!south&&f===1;
      const empty=bi===90&&!south&&f===0||bi===83&&south&&f===0;
      panel(Q,.023,L-.023,y+.709,y+.736,.018,stone);
      band(u,1.08,y-.093,.093,.537,stone);
      band(u,1.11,y+.731,.081,.549,pipe);
      face(u,1.11,y+.735,.032,.556,steel);
      face(u,.995,y,.724,.023,empty?stone:dark);
      if(grille||high){
        for(let j=0;j<8;j++)face(u,.852,y+.061+.081*j,.032,.149,steel);
      }
      if(!empty&&!grille){
        const Y=high?y+.812:y;
        fits.push([3,...P(u,Y+.35,.024),Math.atan2(-dz,dx),1,1,
          f===0||high?[.753,.72,.648]:[.883,.865,.813]]);
      }
      if(high){
        // The hose comes out of the corner and loops under the shelf.
        const U=u+.448;
        for(let k=0;k<10;k++){
          const pt=(i,R)=>P(U+R*Math.sin(i*Math.PI/10),y+.75+R*Math.cos(i*Math.PI/10),.184);
          metal.quad(pt(k,.348),pt(k,.311),pt(k+1,.311),pt(k+1,.348),n,uv,steel);
        }
      }
    }
    return;
  }

  // A wide central pair of panes flanked by two tall narrow lights.
  // The two grilles between the larger windows flank one slender pipe.
  const mid=L/2;
  riser(mid,.049,.088);
  for(const dir of [-1,1]){
    const u=mid+dir*2.076;
    riser(u,.063,.12);
    riser(u+dir*.163,.04,.075);
  }
  for(let f=0;f<5;f++){
    const y=hi+floor*f;
    for(const dir of [-1,1]){
      const u=mid+dir*.268;
      const d=mid+dir*2.075;
      face(u,.251,y+1.997,.281,.031,dark);
      for(let j=0;j<3;j++)face(u,.226,y+2.04+.081*j,.025,.043,steel);
      face(dir<0?d-.184:d+.184,.407,y+2.041,.065,.204,steel);
    }
    for(const [j,offset] of [-2.892,-1.185,1.185,2.892].entries()){
      const u=mid+offset,wide=j===1||j===2,w=wide?1.114:.609;
      const sill=y+(wide?.783:.757),head=y+2.383,l=u-w/2,r=u+w/2;
      const seed=wallSeed(bi,plan.edge,64*f+j);
      band(u,w+.133,sill-.087,.094,.19,stone);
      band(u,w+.143,head,.081,.18,chalk);
      face(u,w+.066,sill,head-sill,.048,frame);
      buf(apartmentGlass(env,seed),cx,cz).quad(P(l,sill+.034,.059),P(r,sill+.034,.059),
        P(r,head-.033,.059),P(l,head-.033,.059),n,paneUV,glass[seed%4],seed,[.71,.75,1,.9]);
      face(u,w,head-.392,.041,.076,frame);
      if(wide){
        face(u-.043,.036,sill,head-sill,.074,frame);
        // Short projecting white safety bars along the lower opening.
        for(const h of [.186,.371])face(u,w+.035,sill+h,.027,.18,pipe);
        for(const s of [-1,1])face(u+s*(w/2-.018),.034,sill,.405,.178,pipe);
      }else{
        const dir=j===0?-1:1,x=u+dir*.538;
        band(x,.207,head-.429,.19,.201,stone);
        face(x,.183,head-.406,.129,.213,dark);
      }
    }
  }
}
