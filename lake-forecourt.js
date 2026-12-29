// 环湖南路, opposite the end of 623. Only the approach visible in the
// May 2017 panoramas is paved. The canopy hides its far end.
import {shoreLamp} from './lake-access.js';
import {bakeGardenLight} from './garden-lighting.js';

const rows=[[846,500,504.2],[852,500,504.2],[856.4,499.8,504.4],
  [857.6,498.6,505.6],[858.3,492.2,510.1],[859.3,491.3,511.1],
  [863.6,491.3,511.1],[865.1,492.8,509.6]];
export function southFan(x,z,pad=.001){
  if(x<491.3-pad||x>511.1+pad||z<846-pad||z>865.1+pad)return false;
  let i=1;
  while(i<rows.length-1&&z>rows[i][0])i++;
  const [a,l,r]=rows[i-1],[b,L,R]=rows[i],t=Math.max(0,Math.min(1,(z-a)/(b-a)));
  return x>=l+(L-l)*t-pad&&x<=r+(R-r)*t+pad;
}
export const fanLift=z=>.114+.164*Math.max(0,Math.min(1,(z-859.3)/3.85));

export function fanPlants(items){
  for(const t of items){
    if(t.k>2||!southFan(t.x,t.z,.82))continue;
    // Keep the old trees in the beds on each side, including the
    // two tall palms at the outer corners. Reuse the verge shrubs.
    if(t.k===2){
      t.z=857.19;
      if(t.x>498&&t.x<505)t.x=513.5;
    }else if(t.k===1){
      if(t.z<860)t.x=497.2;
      else if(t.x<502){t.x-=1.95;t.z=t.x<491?862.9:851.6}
      else {t.x+=2.19;t.z=t.x>511?862.55:853.98}
    }else if(t.z>857)t.z=855.65;
    else t.x=499.07;
  }
}

export function lakeForecourt(site){
  const {ground,buf,lin,mats,box,solid,items}=site;
  const lights=[],lamp=shoreLamp(site,lights);
  lamp(493,857.1);
  lamp(505.3,853.9);
  lamp(510.37,857.1);
  const live=mats.lakePave&&mats.lakeDownlight;
  const mesh=buf(live?'lakePave':'pave',501,858),start=mesh.nv;
  const brick=lin('#d19e89'),edge=lin('#ad7d6c'),side=lin('#aa9486');
  const point=(x,z)=>[x,ground(x,z)+fanLift(z)+.01,z];
  const low=([x,,z])=>[x,ground(x,z)-.06,z];
  const row=([z,l,r])=>{
    const a=[l,l+.16];
    for(let j=1;j<12;j++)a.push(l+.16+(r-l-.32)*j/12);
    return [...a,r-.16,r].map(x=>point(x,z));
  };
  let p=row(rows[0]);
  for(let i=1;i<rows.length;i++){
    const q=row(rows[i]);
    for(let j=1;j<q.length;j++){
      const pts=[p[j-1],q[j-1],q[j],p[j]];
      mesh.quad(...pts,[0,1,0],pts.map(([x,,z])=>[(x+z)*.53,(z-x)*.53]),
        j===1||j===q.length-1?edge:brick);
    }
    for(const j of [0,q.length-1]){
      const a=j?p[j]:q[j],b=j?q[j]:p[j];
      mesh.quad(a,b,low(b),low(a),[j?1:-1,0,0],[[0,0],[1,0],[1,.3],[0,.3]],side);
    }
    p=q;
  }
  if(live)bakeGardenLight(mesh,lights,start);

  // Low hedge along the turn, tall ironwork above the cream wall.
  for(let j=0;j<10;j++){
    const x=504.99+j*.684,z=857.39-.9*Math.exp(-j);
    box('hedge',x,ground(x,z)-.09,z,.724,.625,.83,'#a7c15b');
  }
  for(let j=0;j<7;j++){
    const z=855.86-j*1.41;
    box('hedge',504.82,ground(504.82,z)-.1,z,.79,.66,1.48,'#869949');
  }
  solid(504.82,851.63,.77,9.85);
  solid(507.95,857.36,5.96,.72);
  const iron='#353934';
  for(let j=0;j<3;j++){
    const x=490.5+j*3.48,z=850.18,y=ground(x,z);
    box('plain',x,y-.36,z,3.48,1.63,.29,'#e6c993');
    box('plain',x,y+1.27,z,3.48,.13,.39,'#a57d55');
    for(let n=0;n<11;n++)
      box('metal',x+(n-5)*.306,y+1.4,z,.043,1.57,.044,iron);
    for(const h of [1.54,2.81])box('metal',x,y+h,z,3.48,.056,.06,iron);
    const u=x+1.74;
    box('plain',u,y-.48,z,.42,3.56,.46,'#d3af7d');
    box('plain',u,y+3.08,z,.57,.12,.55,'#a07b57');
  }
  solid(494,850.18,10.92,.5);
  // The row of two-wheelers stops short of the pedestrian opening.
  for(const [x,s] of [[495.6,.17],[496.8,.12],[497.97,.32]])
    items?.push({x,z:859.52,k:5,s,c:[.12,.14,.16]});
}
