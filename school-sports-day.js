// The 2019 sports day film shows blue folding canopies between the planters
// and a green court. Keep both the painted rectangle and the track clear.
import {Vector3} from './lib/three.module.min.js';
import {eventPrint,classUV} from './school-sports-panels.js';

const x=361.07,rx=1.34,rz=1.485,legX=1.278,legZ=1.426,row=.844;
const bays=[-488.5,-485.5,-482.5,-479.5,-472.5,-469.5,-466.5];
const bins=[-482.35,-469.1],ends=[-1,1],banner=bays.at(-1)+legZ;
const iron='#292f3d',rim='#98a6a4',paper='#f8f6ee';

export function shelterBlocks(block,x,z){
  block(x,z,rx*2,rz*2,true);
  for(const s of ends)for(const t of ends)block(x+s*legX,z+t*legZ,.103,.103);
}

// Only the cloth roof and cross braces are high enough to walk under.
// The two lines of seats leave the centre of each tent open.
export function sportsDayBlocks(block){
  for(const z of bays){
    shelterBlocks(block,x,z);
    for(const s of ends)block(x+s*row,z,.55,2.12);
  }
  block(x,banner,2*legX,.038);
  for(const z of bins)block(358.07,z,.374,.374);
}

export function shadeShelters(g){
  g.save();
  // Soft contact shade in the existing court texture.
  for(const [z,d] of [[-490,12],[-474,9]]){
    for(const r of [-.15,.16,.38]){
      g.fillStyle='rgba(12,26,51,.14)';
      g.fillRect(x-rx+r,z+r,2*(rx-r),d-2*r);
    }
  }
  g.restore();
}

function strut({beam},a,b,r,c=iron){
  beam('metal',new Vector3(...a),new Vector3(...b),r,r,c);
}

export function shelter(env,x,y,z,i){
  const {box,buf,lin,mats}=env;
  const blue=i%3===1?'#284eb8':'#2f53c7',eave=y+2.33;
  // The tensioned fabric dips between the four seams and the crown.
  // White is the double-sided vertex-colour material in both builders.
  const cloth=mats.white&&buf('white',x,z);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let k=0;k<4;k++){
    const [a,b]=corners[k],[c,d]=corners[(k+1)%4];
    const X=x+legX*a,Z=z+legZ*b;
    box('metal',X,y,Z,.036,2.30,.036,iron);
    box('metal',X,y,Z,.098,.023,.098,iron);
    for(const h of [1.21,1.99,2.23])box('metal',X,y+h,Z,.054,.068,.054,'#21232b');
    strut(env,[X,eave-.101,Z],[x,y+2.94,z],.028);
    const p=(t,h)=>[X+(c-a)*legX*t,eave-h,Z+(d-b)*legZ*t];
    for(let j=0;j<2;j++){
      strut(env,p(j/2,.047),p((j+1)/2,.304),.021);
      strut(env,p(j/2,.304),p((j+1)/2,.047),.021);
    }
    if(!cloth)continue;
    const edge=(t,r,h)=>[x+(a+(c-a)*t)*rx*r,eave+h,z+(b+(d-b)*t)*rz*r];
    const n=[(a+c)*.5,0,(b+d)*.5],uv=[[0,0],[1,0],[1,1],[0,1]];
    const seam=(t,r)=>edge(t,r,.71*(1-r)-r*(1-r)*(.30+.17*Math.sin(Math.PI*t)));
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6;
      for(const [l,r] of [[1,.62],[.62,.29],[.29,.045]]){
        const A=seam(u,l),B=seam(v,l),C=seam(v,r),D=seam(u,r);
        const normal=new Vector3(...D).sub(new Vector3(...A)).cross(new Vector3(...B).sub(new Vector3(...A))).normalize();
        const light=j%2?.88:.96;
        cloth.quad(A,B,C,D,normal.toArray(),uv,lin(blue),undefined,[light,.95,1,light]);
      }
      const hem=t=>edge(t,1,-.234-.022*Math.sin(Math.PI*t)-.007*Math.sin(5*Math.PI*t));
      cloth.quad(edge(u,1,0),edge(v,1,0),hem(v),hem(u),n,uv,lin(blue),undefined,[1,.94,.72,.84]);
    }
  }
  box('white',x,y+2.938,z,.135,.091,.144,blue);
}

function classDecor(env,y){
  const print=eventPrint(env),col=[.94,.94,.94];
  const patch=(p,n,l,t,w,h,shade)=>print.quad(p(0,0),p(1,0),p(1,1),p(0,1),n,
    [classUV(l,t),classUV(l+w,t),classUV(l+w,t+h),classUV(l,t+h)],col,undefined,shade);
  // White labels at the eaves, with a reversed impression seen from inside.
  for(const i of [0,3,4,6])
    patch((u,v)=>[x-rx-.02,y+2.14-.23*v,bays[i]+(u-.5)*.425],[-1,0,0],274,i<4?3:63,118,54);
  for(const s of ends)
    patch((u,v)=>[x+.78+(u-.5)*.706,y+1.993-.307*v,banner+.01*s],[0,0,s],398,3,118,54);

  // Side hanging one bay before the orange banner. Keep the folds
  // inside the row of seats, clear of the north-south aisle.
  const wave=u=>Math.sin(14*u);
  for(let j=0;j<12;j++){
    const p=(u,v)=>{
      const t=(j+u)/12;
      return [x-legX+.14*v+.034*wave(t)*(.5+v),y+2.244-v*(1.697+.034*wave(t)),bays[5]-.65+t*1.3];
    };
    const a=.86+.14*wave(j/12),b=.86+.14*wave((j+1)/12);
    patch(p,[-1,0,0],2+j*12,2,12,116,[a*.7,b*.7,b,a]);
  }

  // Two class placards rest across the hedge, on opposite sides of a tree.
  for(const s of ends){
    const z=-483+1.39*s,X=357.14,H=y+1.135;
    const tilt=.24,cs=Math.cos(tilt),sn=Math.sin(tilt);
    const face=(u,v)=>[X+v*cs,H+.014-v*sn,z-u],normal=[sn,cs,0];
    strut(env,[X,H-.031,z],[357.816,y+.806,z+.183*s],.04,s>0?'#9c6440':'#99cedb');
    env.box('white',X,H-.011,z,.451,.022,.792,s>0?'#843639':'#e5be54',0,0,-tilt);
    if(s<0){
      patch((u,v)=>face((u-.5)*.781,(v-.5)*.445),normal,397,62,120,56);
      continue;
    }
    for(let j=0;j<12;j++){
      const point=i=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)];
      const ring=[[0,0],point(2*j),point(2*j+1),point(2*j+2)];
      print.quad(...ring.map(([u,v])=>face(.27*u,.27*v)),normal,
        ring.map(([u,v])=>classUV(210+58*u,60+58*v)),col);
    }
  }
}

function seats(env,y,z,i){
  const {box,cyl}=env;
  for(const s of ends)for(let j=-1;j<=1;j++){
    const X=x+s*row,Z=z+j*.79;
    const plastic=(i+j+s)%3?'#cedbcc':'#eee8d2';
    // Sled feet, two uprights and separate moulded seat and back.
    for(const t of ends){
      const u=Z+t*.164;
      box('metal',X,y,u,.447,.031,.033,rim);
      box('metal',X+.029,y+.031,u,.036,.375,.032,rim);
      strut(env,[X+.029,y+.34,u],[X+.206,y+.66,u],.028,rim);
    }
    box('white',X,y+.401,Z,.416,.044,.446,plastic);
    box('white',X+.206,y+.625,Z,.041,.177,.438,plastic);
    // Flat zipper tape and shipping labels share the chair trim batch.
    const label=(d,h,w,H,c)=>{
      const p=(u,v)=>[X-d,y+h+v,Z+u];
      env.buf('white',X,Z).quad(p(-w/2,0),p(w/2,0),p(w/2,H),p(-w/2,H),
        [-1,0,0],[[0,0],[1,0],[1,1],[0,1]],env.lin(c));
    };
    const n=(13*i+3*j+s+12)%9;
    if(n<4){
      const c=['#cc773d','#295067','#374053','#d3a338'][n];
      box('white',X+.05,y+.445,Z,.204,.311,.304,c);
      box('white',X+.066,y+.756,Z,.149,.056,.237,c);
      box('white',X-.077,y+.463,Z,.072,.162,.246,iron);
      label(.118,.585,.214,.012,c);
      for(const t of ends)strut(env,[X+.042,y+.807,Z+t*.068],[X+.042,y+.86,Z],.018,iron);
    }else if(n===5){
      box('plain',X,y+.445,Z,.32,.23,.397,'#c39a6a');
      box('white',X,y+.676,Z,.32,.006,.044,'#ebcc99');
      label(.164,.517,.132,.09,paper);
      // BV1CJ41127ms 05:01.9–05:02.6. Two red tubs sit above the
      // carton by the aisle. Their contents and lettering are unclear.
      if(i===3)for(const t of ends){
        const u=X+.041*t,v=Z+.106*t;
        cyl('plain',u,y+.675,v,.056,.086,'#9f3541',7,.073);
        cyl('plain',u,y+.761,v,.077,.013,paper,7);
      }
    }else if(n===7){
      cyl('plain',X,y+.445,Z,.044,.198,'#86bac3',8);
      cyl('plain',X,y+.52,Z,.045,.063,paper,8);
      cyl('plain',X,y+.643,Z,.044,.034,'#86bac3',8,.021);
      cyl('plain',X,y+.677,Z,.022,.022,'#287493',8);
    }
  }
}

export function sportsDay(env,y){
  const {box,cyl}=env;
  bays.forEach((z,i)=>{
    shelter(env,x,y,z,i);
    seats(env,y,z,i);
    box('white',x-rx-.064,y+.008,z,.057,.005,3,paper);
  });
  // The reverse of the orange class banner is visible looking south.
  box('white',x,y+.923,banner,2*legX,1.096,.013,'#eea765');
  if(env.mats.sportsBoards)classDecor(env,y);
  for(let j=-3;j<=3;j++){
    const X=x+j*.341,h=1.216+.12*Math.sin(j*2.3);
    box('white',X,y+.942,banner,.345,h-.94,.019,paper);
    for(const s of ends){
      strut(env,[X+.08*s,y+h,banner],[X+.11*s,y+h+.084,banner],.073,paper);
      box('metal',X+.061*s,y+h-.083,banner,.023,.033,.024,iron);
    }
  }
  for(const z of bins){
    cyl('plain',358.07,y,z,.132,.453,'#4470ce',14,.181);
    cyl('plain',358.07,y+.446,z,.187,.043,'#6795df',14);
    cyl('plain',358.07,y+.489,z,.161,.005,'#222e49',14);
  }
}
