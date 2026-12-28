// Stainless bollards on the inner walk and temporary striped posts by
// the last dark saloon. See docs/haiqing-lane.md.
import {frondBed} from './haiqing-fronds.js';

// A taper against the inside of the 458 bend and the level strip
// below the outer bollards. Leave the kerb beside 459 untouched.
const apron=[
  [298.9,-617.93,-617.18],[302.84,-617.91,-617.18],
  [305.41,-618.85,-617.18],[307.95,-620.72,-617.18],
  [310.1,-622.32,-617.18],[311.2,-623.14,-617.18]
];
const taper=(z,i)=>{
  const [a,l,r]=apron[i-1],[b,L,R]=apron[i],t=(z-a)/(b-a);
  return [l+(L-l)*t,r+(R-r)*t];
};
export function apronLift(x,z){
  if(x< -623.14||x> -617.18||z<298.9||z>311.2)return 0;
  for(let i=1;i<apron.length;i++){
    if(z>apron[i][0])continue;
    const [l,r]=taper(z,i);
    return x>=l&&x<=r?.087:0;
  }
}

function approach({buf,ground,lin}){
  const pad=buf('pave',-619,307),col=lin('#bcb5a7');
  for(let i=1;i<apron.length;i++){
    const a=apron[i-1][0],b=apron[i][0];
    const pt=(u,v)=>{
      const z=a+v*(b-a),[l,r]=taper(z,i),x=l+u*(r-l);
      return [x,ground(x,z)+.087,z];
    };
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      const q=[pt(j/4,k/3),pt(j/4,(k+1)/3),pt((j+1)/4,(k+1)/3),pt((j+1)/4,k/3)];
      pad.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.79,z*.79]),col);
    }
  }
}

export function eastMouth(env){
  if(!env.D.eastLane)return [];
  const {buf,rng,cyl,ground,walls,box}=env;
  approach(env);
  for(const [x,z] of [[-618.21,307.26],[-618.17,309.24],[-618.14,310.07]]){
    const g=ground(x,z)+.087,dark='#3d3934',amber='#e3bb32';
    cyl('plain',x,g-.149,z,.197,.237,dark,10,.173);
    cyl('plain',x,g+.077,z,.159,.082,'#8b826d',10,.095);
    for(let i=0;i<6;i++)
      cyl('metal',x,g+.151+i*.12,z,.057,.121,i%2?dark:amber,10);
    cyl('metal',x,g+.866,z,.059,.043,amber,10,.027);
    walls.push([x-.165,z,x+.165,z]);
  }
  // Leave the two running strips and the line between them open.
  for(const t of [-1.62,1.62,2.35]){
    const x=-612.57+.122*t,z=312.13+t,g=ground(x,z)+.098;
    cyl('metal',x,g-.13,z,.052,1.001,'#aaa9a1',12);
    cyl('metal',x,g,z,.09,.046,'#73736a',12,.059);
    cyl('metal',x,g+.855,z,.054,.044,'#d4d4ce',12,.019);
    walls.push([x-.052,z,x+.052,z]);
  }
  // Short curved stone seat between the old trees behind the parking.
  const r=rng(457462),frond=frondBed(buf('dquFoliage',-609,306),ground,r);
  const pt=a=>[-609.1+Math.cos(a)*1.293,306.4+Math.sin(a)*1.293];
  for(let i=0;i<12;i++){
    const t=1.571/12,a=-.99+i*t;
    const [x,z]=pt(a+.5*t),g=ground(x,z);
    box('plain',x,g-.16,z,.172,.491,.321,'#a39683',-a-Math.PI*.5-t*.5);
    box('pave',x,g+.324,z,.196,.086,.443,'#c7b9a6',-a-Math.PI*.5-t*.5);
    walls.push([...pt(a),...pt(a+t)]);
  }
  for(const [x,z] of [[-610.5,303.1],[-610.4,304.1],[-609.78,305.3],
    [-609.3,306.1],[-608.8,306.9],[-608.3,305],[-609.6,307.5]])
    frond(x,z,.57+.52*r(),.747);
  return [[-606.43,.29,[.163,.081,.085]],[-605.44,.225,[.107,.108,.117]],
    [-604.38,.37,[.371,.373,.378]],[-603.33,.355,[.072,.062,.078]]]
    .map(([x,s,c])=>({k:5,x,z:308.7,s,c}));
}
