// 绿怡东路, South Road to Eleventh. All dimensions follow the original
// end edges, including the 10 cm taper in the projecting wings.
import {projectingRoom} from './luyi-ten-east.js';
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],pane=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const tile=[.819,.826,.812],soot=[.505,.501,.459],iron=[.035,.033,.031],light=[.391,.484,.483];
const tints=[[.043,.087,.077],[.068,.128,.109],[.101,.17,.156],[.161,.203,.182]];
const vents=new Map([
  [528,[0,2]],[553,[0,2]],[672,[0,2,1]],[733,[0,3]],[752,[0,3,0,2]],[777,[0,0,0,2]]
]);

// Hinge the sash at its jamb. Both faces of the sheet are visible in
// oblique views along 580. The frame turns with the reflection.
function leaf(m,point,u,sign,y,Y){
  const c=.803,s=.596,normal=[0,0,0];
  const at=(a,h,d)=>point(u+sign*a*c-d*sign*s,h,.145+a*s+d*c);
  function strip(a,b,h,H,d,col){
    const q=[at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d)];
    if(sign<0)q.reverse();
    m.quad(...q,normal,uv,col);
  }
  for(const side of [-1,1]){
    // Local +u points north. Use the actual edge direction for the normal.
    const a=at(0,y,0),b=at(.66,y,0);
    normal[0]=(a[2]-b[2])/.66*side*sign;
    normal[2]=(b[0]-a[0])/.66*side*sign;
    const l=side>0?0:.66,r=.66-l;
    strip(l,r,y,Y,0,iron);
    strip(l+(r-l)*.075,r-(r-l)*.075,y+.055,Y-.055,.016*side,side<0?[.067,.128,.124]:light);
  }
}

function endFace(W,{base,eastEnd,edges}){
  const {x,z,i,id}=eastEnd,{length:L,dx,dz}=edges[i];
  const {buf,box}=W,n=[-dz,0,dx],yaw=Math.atan2(-dz,dx);
  const point=(u,h,d)=>[x+dx*u-dz*d,base+h,z+dz*u+dx*d];
  const m=buf('metal',x,z),wall=buf('plain',x,z);
  const strip=(a,b,y,Y,d,col,B=m,seed)=>B.quad(point(a,y,d),point(b,y,d),point(b,Y,d),point(a,Y,d),
    n,seed===undefined?uv:pane,col,seed,seed===undefined?undefined:[.74,.81,1,.93]);
  const corner=i===3?1.37:L-1.37,a=corner-.684,b=corner+.684;
  strip(0,L,-.33,12.935,.033,tile,wall);
  // Pale string courses across the whole end face and damp lines
  // directly beneath them. Keep the top cap below the roof parapet.
  function course(y,d,h,tint){
    box('plain',...point(L/2,y,d/2),L+.036,h,d,tint,yaw);
    strip(.015,L-.015,y-.052,y,.051,soot);
  }
  for(let f=0;f<4;f++){
    const h=f*3.1,y=h+.613,Y=h+2.753,H=Y-.596;
    course(h+2.806,.159,.111,'#d8d5c9');
    if(f)course(h+.422,.173,.121,'#d1cebf');
    box('plain',...point(corner,h+.492,.096),1.502,.093,.201,'#bdb8ab',yaw);
    const seed=wallSeed(id,580,f),glass=buf(apartmentGlass(W,seed),x,z);
    const open=vents.get(id)?.[f]||0;
    const shade=id===504&&!f?[.479,.508,.497]:open?[.017,.031,.028]:id===806?[.071,.19,.165]:tints[seed%4];
    strip(a-.058,b+.058,y-.046,Y+.039,.072,iron);
    strip(a,b,y,Y,.092,shade,glass,seed);
    strip(a,b,H,Y-.56,.119,iron);
    strip(corner-.033,corner+.033,y,H,.119,iron);
    for(const bit of [1,2])if(open&bit)leaf(m,point,bit===1?a:b,bit===1?1:-1,y,H);
    if(!open&&(id===806||id===693||id===777||id===528||id===632))
      for(let j=0;j<10;j++){
        const u=a+(j+.5)*(b-a)/10;
        if(id!==806&&j>=3&&j<=6)continue;
        strip(u-.027,u+.027,y+.03,H,.106,id===806?[.119,.232,.208]:[.149,.183,.161]);
      }

    // Pale grilles one floor above the open leaves on Ninth, and a
    // darker ground-floor screen. Six glazed transom lights remain.
    if(id===733&&(f===2||f===0)||!f&&[500,613,632,777].includes(id)){
      const c=f?light:iron;
      for(let j=1;j<6;j++){
        const u=a+(b-a)*j/6;
        strip(u-.014,u+.014,y,Y,.139,c);
      }
      for(const v of [y+.24,y+.843,H-.221,Y-.216])strip(a,b,v,v+.029,.141,c);
    }
    if(id===644&&f===2)for(const offset of [-.342,.342]){
      // Round red paper on both panes. Lettering isn't legible.
      for(let j=-4;j<=4;j++){
        const w=Math.sqrt(20.25-j*j)*.033,v=y+.816+j*.033;
        strip(corner+offset-w,corner+offset+w,v,v+.033,.143,[.579,.067,.044]);
      }
    }
  }
  course(12.81,.249,.14,'#e2ded4');
  course(13.061,.313,.113,'#d3cfc3');
  // Downpipe by the service alley, returning into the wall below
  // coping level. Keep the garden strip behind the street lamps.
  const u=i===3?L-.096:.096;
  box('plain',...point(u,2.718,.098),.089,10.348,.115,'#d2cbb8',yaw);
  for(const y of [3.47,6.57,9.67,12.77])
    box('metal',...point(u,y,.124),.108,.05,.138,'#898473',yaw);
  // Stop short of the taper at Eleventh to keep its corner free.
  const width=L-(id===777?.563:.034);
  const [X,,Z]=point(width/2+.017,0,.321),lo=W.ground(X,Z);
  box('hedge',X,lo-.102,Z,width,.673,.537,'#768e49',yaw);
}

function screen(W,south,north){
  const {X,Z}=south.eastEnd,{x,z}=north.eastEnd;
  const length=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,x-X);
  // Make the screen deep enough to receive the ends of the two
  // existing rear garden rails and their 30 cm posts in full mode.
  const u=(x+X)/2+.062,v=(z+Z)/2,y=Math.min(north.base,south.base)-.825;
  const top=(north.base+south.base)/2+2.875;
  W.box('plain',u,y,v,length+.019,top-y,.447,'#dedfd8',a);
  W.box('plain',u,top,v,length+.047,.115,.548,'#beb8a7',a);
  W.solid(u,v,length,.447,a);
  W.box('hedge',u+.351,W.ground(u+.351,v)-.118,v,length+.048,.693,.325,'#708942',a);
}

export function eastEnds(W,rows){
  const ends=new Map();
  for(const t of rows)if(t?.eastEnd)ends.set(t.eastEnd.id,t);
  for(const t of ends.values()){
    endFace(W,t);
    // The last bay of 南路 has the same pair of end shelves as 十街.
    // Its south opening is seen in full from the yellow road strip.
    if(t.eastEnd.front!==undefined){
      const {dx,dz,length}=t.edges[t.eastEnd.front],{x,z}=t.eastEnd;
      const wing={x:x-length*dx,z:z-length*dz,dx,dz,nx:-dz,nz:dx};
      projectingRoom(W,{side:1,wing,length,base:t.base,curtain:true});
    }
    if(t.eastEnd.i!==3)continue;
    const neighbour=ends.get(t.eastEnd.partner);
    if(neighbour)screen(W,t,neighbour);
  }
}
