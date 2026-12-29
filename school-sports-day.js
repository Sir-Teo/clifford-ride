// The 2019 sports day film shows blue folding canopies between the planters
// and a green court. Keep both the painted rectangle and the track clear.
import {Vector3} from './lib/three.module.min.js';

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

const digits={
  1:[[.13,.78,.4,1],[.4,1,.4,0],[.06,0,.72,0]],
  B:[[0,0,0,1],[0,1,.52,1],[.52,1,.65,.75],[.65,.75,.52,.52],[.52,.52,0,.52],[.52,.52,.68,.26],[.68,.26,.52,0],[.52,0,0,0]],
  2:[[0,.8,.16,1],[.16,1,.55,1],[.55,1,.68,.74],[.68,.74,0,0],[0,0,.68,0]]
};
function lettering(env,p,h,group){
  [...'11B'+group].forEach((key,i)=>{
    const q=(u,v)=>p((i*.99+u-1.83)*h,v*h);
    for(const [a,b,c,d] of digits[key])strut(env,q(a,b),q(c,d),.122*h,iron);
  });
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
    const n=(13*i+3*j+s+12)%9;
    if(n<4){
      const c=['#cc773d','#295067','#374053','#d3a338'][n];
      box('white',X+.05,y+.445,Z,.204,.311,.304,c);
      box('white',X+.066,y+.756,Z,.149,.056,.237,c);
      box('white',X-.077,y+.463,Z,.072,.162,.246,iron);
      box('white',X-.114,y+.585,Z,.011,.012,.214,c);
      for(const t of ends)strut(env,[X+.042,y+.807,Z+t*.068],[X+.042,y+.86,Z],.018,iron);
    }else if(n===5){
      box('plain',X,y+.445,Z,.32,.23,.397,'#c39a6a');
      box('white',X,y+.676,Z,.32,.006,.044,'#ebcc99');
      box('white',X-.162,y+.517,Z,.005,.09,.132,paper);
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
    if(i===0||i===3||i===4||i===6){
      box('white',x-rx-.012,y+1.91,z,.012,.23,.425,paper);
      lettering(env,(u,v)=>[x-rx-.023,y+1.976+v,z+u],.094,i<4?1:2);
    }
  });
  // The reverse of the orange class banner is visible looking south.
  box('white',x,y+.923,banner,2*legX,1.096,.013,'#eea765');
  for(const s of ends)lettering(env,(u,v)=>[x+.78+u,y+1.746+v,banner+.01*s],.18,2);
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
