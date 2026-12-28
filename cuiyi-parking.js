// A short, unpainted angled bay on the south side of 绿怡十七街.
const left=-15.28,right=-4.11,lip=-551.31;
export const courtCut=(x,z)=>x>left-.6&&x<right+.48&&z> -558;
export const courtLift=(x,z)=>x>=left&&x<=right&&z>=-556.28&&z<=lip?.119:0;
export function courtBlocked(x,z,k){
  if(k>2||x< -30.2||x>6.75||z< -561||z> -550.75)return false;
  if(Math.abs(x+2.9)<1.12)return true;
  if(z< -556.8)return z> -559.7;
  return x>left-1&&x<right+.95;
}
export function courtCars({ground,buf,box,cyl,solid}){
  const lane=buf('lane',-12,-554),kerb=buf('kerb',-12,-554),up=[0,1,0];
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  for(let i=0;i<14;i++){
    const l=left+i*(right-left)/14,r=left+(i+1)*(right-left)/14;
    for(let j=0;j<6;j++){
      const a=-556.28+j*4.97/6,b=a+4.97/6;
      const q=[p(l,a,.119),p(l,b,.119),p(r,b,.119),p(r,a,.119)];
      lane.quad(...q,up,q.map(([x,,z])=>[x*.4,z*.4]),[.933,.913,.854]);
    }
    const q=[p(l,lip,.192),p(l,lip+.139,.192),p(r,lip+.139,.192),p(r,lip,.192)];
    kerb.quad(...q,up,q.map(([x,,z])=>[x*.6,z*.6]),[.68,.65,.57]);
    kerb.quad(q[0],q[3],p(r,lip,-.04),p(l,lip,-.04),[0,0,-1],[[0,.21],[.84,.21],[.84,0],[0,0]],[.49,.471,.411]);
  }
  // Return the curbs against the grass at both ends of the parking space.
  for(const x of [left,right])for(let i=0;i<6;i++){
    const z=lip-i*4.97/6,b=z-4.97/6;
    kerb.quad(p(x,z,.119),p(x,b,.119),p(x,b,-.075),p(x,z,-.075),
      [x===left?-1:1,0,0],[[0,.23],[.82,.23],[.82,0],[0,0]],[.49,.465,.43]);
  }
  // The grass passage between the paired ends has separate stepping
  // stones. The opposite side has a short run of larger uneven covers.
  for(const side of [-1,1]){
    for(let i=0;i<(side<0?4:25);i++){
      const z=side<0?-560.81-i*.52:-555.25+i*.51;
      const x=side<0?-3.08+.119*i:-2.75+.35*Math.sin(.262*i);
      box('plain',x,ground(x,z)-.09,z,.555,.164,.447,i%3?'#b1a489':'#c0b49a',Math.sin(i)*.054);
    }
    const x=side<0?-5.95:-1.58,z=side<0?-561.02:-553.2,y=ground(x,z);
    cyl('white',x,y-.076,z,.057,.867,'#dfdbce',8);
    for(const h of [.376,.696])cyl('white',x,y+h,z,.061,.107,'#b83828',8);
  }
  // Three wheeled bins. The open blue lid faces back towards the lawn.
  const colors=['#29597c','#427663','#45775f'];
  for(const [i,c] of colors.entries()){
    const x=-5.52+i*.638,z=-561.3,y=ground(x,z);
    box('white',x,y+.086,z,.528,.806,.535,c);
    box('white',x,y+.84,z,.574,.056,.563,c);
    box('white',x,y+.895,z,.497,.02,.487,'#162626');
    box('white',x,y+(i?.92:1.14),z-(i?0:.354),.562,.065,.578,c,0,i?0:1.27);
    box('white',x,y+.374,z+.271,.295,.277,.02,'#e4e1d7');
    for(const d of [-1,1]){
      box('white',x+d*.214,y,z-.201,.063,.166,.164,'#16211d');
      box('white',x+d*.061,y+.475,z+.29,.141,.045,.018,c,0,0,-.54*d);
    }
    solid(x,z,.56,.56);
  }
  const plan=[[-13.02,0,[.051,.034,.038]],[-9.79,5,[.027,.029,.035]],[-6.48,1,[.103,.087,.069]]]
    .map(([x,parkModel,c])=>({k:4,x,z:-553.85,s:-.463,parkModel,c}));
  // Retain the north tree line behind the revised kerb and away from
  // both entrances and the bins.
  for(const [x,z] of [[-27.7,-560.76],[-22.4,-562.19],[-11.21,-562],[-7.66,-561.82]]){
    plan.push({x,z,k:0,s:.86,crown:1,azimuth:x*2,stretch:.96,c:[.54,.59,.526]});
  }
  return plan;
}
